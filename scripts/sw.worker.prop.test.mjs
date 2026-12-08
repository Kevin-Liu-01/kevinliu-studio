// The shipped service worker (src/lib/sw.mjs, the text dist/sw.js carries) run in node:vm against a fake network,
// Cache Storage and clock, over generated sequences of visits, prefetches, file loads, deploys, clock steps and cache
// faults. A model of what the cache must hold says, at every step, what the worker may answer:
// - a page comes from the cache only while it is younger than STALE and the cache holds the latest copy the network
//   gave; after that, and on every miss, the network's answer is the answer; an older copy only when the network fails;
// - a page the network answered 404, 410 or a redirect for is never served from the cache again;
// - a cache that throws on every call (quota, eviction, WebKit's UnknownError) never fails a request the network can
//   answer: the answer is the network's;
// - a page that no longer registers the worker (a rollback past it, SW=off) removes the worker and every kl- cache;
// - a ?v= file comes from the cache only with bytes that hash to its token;
// - a page's copies are one per path, whatever its query;
// and, apart: a picture is never the worker's, install takes over at once, activate never claims a page (WebKit decodes a claimed page's pictures again
// for every use: 336 MB against 181 on the phone wall, 12-04), deletes only the old kl- caches and keeps the open
// pages, a worker a newer one replaced never makes its deleted caches again, and planted changes fail these checks.
// The cases are drawn from scripts/lib/prop.mjs's generator (PROP_RUNS, PROP_SEED); the worker is async, so the loop is
// this file's own and a failure prints its seed and steps instead of a shrunk case.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { worker, STALE, MARK } from '../src/lib/sw.mjs';
import { rng, hash, pick, record, array, oneOf, map, int } from './lib/prop.mjs';
import { mutant } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://www.kevinliu.studio';
const sha10 = (/** @type {string} */ s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const REJECT = 'REJECTED';

// ---- the fake world -------------------------------------------------------------------------------------------------

/** A network answer as the worker sees it: a basic response (or an opaque redirect), cloneable, read once per copy. */
function answer(/** @type {{ status: number, body: string, type?: string, redirected?: boolean, html?: boolean }} */ a) {
  const make = () => ({
    status: a.status, statusText: '', type: a.type ?? 'basic', redirected: a.redirected ?? false, body: a.body,
    headers: new Headers(a.html === false ? { 'content-type': 'text/javascript' } : { 'content-type': 'text/html; charset=utf-8', 'content-encoding': 'br', vary: 'Accept' }),
    clone: make, text: async () => a.body, arrayBuffer: async () => new TextEncoder().encode(a.body).buffer,
  });
  return make();
}

/** Cache Storage with insertion-ordered entries and a switch that makes every call reject. */
function cacheStorage() {
  /** @type {Map<string, Map<string, { body: ArrayBuffer, status: number, headers: [string, string][] }>>} */
  const store = new Map();
  const state = { faults: false };
  const guard = () => { if (state.faults) throw new Error('UnknownError'); };
  const keyOf = (/** @type {any} */ r) => (typeof r === 'string' ? r : r.url);
  const out = (/** @type {{ body: ArrayBuffer, status: number, headers: [string, string][] }} */ e) => new Response(e.body, { status: e.status, headers: e.headers });
  const cache = (/** @type {string} */ name) => ({
    async match(/** @type {any} */ r) { guard(); const e = store.get(name)?.get(keyOf(r)); return e && out(e); },
    async put(/** @type {any} */ r, /** @type {Response} */ res) {
      guard();
      const body = await res.arrayBuffer(), m = store.get(name);
      if (!m) return; // deleted meanwhile: the put lands nowhere
      m.delete(keyOf(r)); m.set(keyOf(r), { body, status: res.status, headers: [...res.headers] });
    },
    async delete(/** @type {any} */ r) { guard(); return store.get(name)?.delete(keyOf(r)) ?? false; },
    async keys() { guard(); return [...(store.get(name)?.keys() ?? [])].map((url) => ({ url })); },
  });
  const api = {
    async open(/** @type {string} */ n) { guard(); if (!store.has(n)) store.set(n, new Map()); return cache(n); },
    async has(/** @type {string} */ n) { guard(); return store.has(n); },
    async delete(/** @type {string} */ n) { guard(); return store.delete(n); },
    async keys() { guard(); return [...store.keys()]; },
    async match(/** @type {any} */ r, /** @type {{ cacheName?: string }} */ o = {}) {
      guard();
      for (const [n, m] of store) if (!o.cacheName || o.cacheName === n) { const e = m.get(keyOf(r)); if (e) return out(e); }
      return undefined;
    },
  };
  return { api, store, state };
}

/** One worker in its own realm over a shared world. */
function boot(/** @type {string} */ src, /** @type {any} */ world) {
  /** @type {Record<string, Function>} */
  const on = {};
  const g = /** @type {any} */ ({
    addEventListener: (/** @type {string} */ t, /** @type {Function} */ f) => { on[t] = f; },
    location: { origin: SITE }, URL, Headers, Response, TextEncoder, crypto: globalThis.crypto,
    Date: { now: () => world.now },
    caches: world.caches.api,
    fetch: (/** @type {any} */ r) => world.fetch(typeof r === 'string' ? r : r.url, typeof r === 'string' ? 'cors' : r.mode),
    skipWaiting: () => { world.skipped++; return Promise.resolve(); },
    registration: { unregister: async () => { world.unregistered = true; return true; } },
    clients: { claim: async () => { world.claimed++; }, matchAll: async () => world.windows.map((url) => ({ url })) },
  });
  g.self = g;
  vm.runInNewContext(src, g);
  /** an event with waitUntil, settled with everything it extended */
  const settle = async (/** @type {Promise<unknown>[]} */ pending) => { while (pending.length) await Promise.allSettled(pending.splice(0)); };
  return {
    async install() { const p = []; on.install?.({ waitUntil: (/** @type {Promise<unknown>} */ x) => p.push(x) }); await settle(p); },
    async activate() { const p = []; on.activate?.({ waitUntil: (/** @type {Promise<unknown>} */ x) => p.push(x) }); await settle(p); },
    /** @returns {Promise<string>} the body answered, REJECTED, or UNHANDLED */
    async fetch(/** @type {string} */ url, /** @type {'navigate' | 'cors' | 'no-cors'} */ mode, /** @type {Record<string, string>} */ headers = {}, destination = mode === 'navigate' ? 'document' : '') {
      /** @type {any} */
      let res = null;
      const p = /** @type {Promise<unknown>[]} */ ([]);
      on.fetch({ request: { url, mode, destination, method: 'GET', headers: new Headers(headers) }, respondWith: (/** @type {Promise<any>} */ x) => { res = Promise.resolve(x); }, waitUntil: (/** @type {Promise<unknown>} */ x) => p.push(x) });
      if (!res) { await settle(p); return 'UNHANDLED'; }
      let body;
      try { const r = await res; body = r.type === 'opaqueredirect' ? 'OPAQUE' : `${r.status}:${await r.text()}`; } catch { body = REJECT; }
      await settle(p);
      return body;
    },
  };
}

// ---- the generated steps --------------------------------------------------------------------------------------------

const PATHS = ['/', '/cards', '/cards/elo', '/ja/about'];
const FILES = ['/ex/ui.css', '/ex/markup.js'];
const KIND = pick(['ok', 'ok', 'ok', 'ok', 'ok', '404', '410', 'redirect', '500', 'down', 'nomark']);
const NAV = map(record({ path: pick(PATHS), query: pick(['', '', '?utm_source=x', '?fbclid=abc']), kind: KIND }), (s) => ({ op: 'nav', ...s }));
const TICK = map(pick([1000, 60_000, STALE - 1000, STALE, STALE + 60_000, 86_400_000]), (ms) => ({ op: 'tick', ms }));
const FILE = map(record({ path: pick(FILES), token: pick(['served', 'served', 'first']), kind: pick(['ok', 'ok', 'ok', '404', 'down']) }), (s) => ({ op: 'file', ...s }));
// navigations three times as often as the rest; a cache fault (on or off) as often as a deploy
const STEPS = /** @type {import('./lib/prop.mjs').Gen<any>[]} */ ([
  NAV, NAV, NAV, TICK, TICK, FILE, FILE,
  map(record({ path: pick(PATHS), kind: KIND }), (s) => ({ op: 'warm', query: '', ...s })),
  map(int(0, 1), (on) => ({ op: on ? 'faults on' : 'faults off' })),
  map(int(0, 0), () => ({ op: 'deploy' })),
]);
const STEP = oneOf(...STEPS);
const SCENARIO = array(STEP, { min: 1, max: 24 });

/**
 * Runs one scenario on a worker's source; returns the first step the model rejects, or null.
 * @param {string} src @param {any[]} steps
 */
async function play(src, steps) {
  const world = /** @type {any} */ ({ now: 1_700_000_000_000, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0, answer: null });
  let deploy = 0;
  const fileBytes = (/** @type {string} */ f) => `file ${f} deploy ${deploy}`;
  world.fetch = async (/** @type {string} */ url, /** @type {string} */ mode) => {
    const a = world.answer;
    if (!a || a.kind === 'down') throw new TypeError('Failed to fetch');
    return a.res(mode);
  };
  const w = boot(src, world);
  await w.install();
  await w.activate();
  // the model: the page copy the cache must hold per path, whether the worker's caches exist, and the files it holds
  /** @type {Map<string, { body: string, at: number }>} */
  const pages = new Map();
  /** @type {Map<string, string>} */
  const files = new Map();
  let exist = true, faults = false;
  const PAGES = [...world.caches.store.keys()].find((k) => k.startsWith('kl-pages-'));
  if (!PAGES) return 'activate made no kl-pages- cache';
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i], where = `step ${i + 1} ${JSON.stringify(s)}`;
    if (s.op === 'tick') { world.now += s.ms; continue; }
    if (s.op === 'faults on' || s.op === 'faults off') { faults = world.caches.state.faults = s.op === 'faults on'; continue; }
    if (s.op === 'deploy') { deploy++; continue; }
    if (s.op === 'file') {
      // 'first' is the token of the bytes the first deploy served: after a deploy the host answers it with new bytes
      const bytes = fileBytes(s.path), v = sha10(s.token === 'served' ? bytes : `file ${s.path} deploy 0`);
      const url = `${SITE}${s.path}?v=${v}`;
      world.answer = { kind: s.kind, res: () => answer({ status: s.kind === '404' ? 404 : 200, body: s.kind === '404' ? 'missing' : bytes, html: false }) };
      const got = await w.fetch(url, 'cors');
      const hit = !faults && exist ? files.get(url) : undefined;
      const want = hit !== undefined ? `200:${hit}` : s.kind === 'down' ? REJECT : s.kind === '404' ? '404:missing' : `200:${bytes}`;
      if (got !== want) return `${where}: answered ${got}, the model says ${want}`;
      if (got.startsWith('200:') && got.slice(4) !== bytes && sha10(got.slice(4)) !== v) return `${where}: a cached file whose bytes do not hash to its token`;
      if (hit === undefined && !faults && exist && s.kind === 'ok' && sha10(bytes) === v) files.set(url, bytes);
      continue;
    }
    // a page: a navigation or a prefetch
    const body = `<html>${s.kind === 'nomark' ? '' : MARK} ${s.path} deploy ${deploy} step ${i + 1}</html>`;
    const nav = s.op === 'nav';
    world.answer = {
      kind: s.kind,
      res: (/** @type {string} */ mode) => {
        if (s.kind === 'redirect') return mode === 'navigate' ? { ...answer({ status: 0, body: '' }), type: 'opaqueredirect', clone() { return this; } } : answer({ status: 200, body: `moved ${body}`, redirected: true });
        if (s.kind === '404' || s.kind === '410' || s.kind === '500') return answer({ status: Number(s.kind), body: `${s.kind} ${body}` });
        return answer({ status: 200, body });
      },
    };
    const got = await w.fetch(`${SITE}${s.path}${s.query}`, nav ? 'navigate' : 'cors');
    const hit = !faults && exist ? pages.get(s.path) : undefined;
    const net = s.kind === 'down' ? REJECT : s.kind === 'redirect' ? (nav ? 'OPAQUE' : `200:moved ${body}`) : ['404', '410', '500'].includes(s.kind) ? `${s.kind}:${s.kind} ${body}` : `200:${body}`;
    let want;
    if (nav && hit && world.now - hit.at < STALE) want = `200:${hit.body}`;
    else if (nav && s.kind === 'down' && hit) want = `200:${hit.body}`;
    else want = net;
    if (got !== want) return `${where}: answered ${got.slice(0, 90)}, the model says ${want.slice(0, 90)}`;
    if (!faults && got === REJECT && s.kind !== 'down') return `${where}: a request the network answers failed`;
    // what the answer teaches
    if (s.kind === 'nomark') {
      if (!world.unregistered) return `${where}: a page without the register script left the worker registered`;
      if (!faults) { exist = false; pages.clear(); files.clear(); }
    } else if (!faults && exist) {
      if (s.kind === 'ok') pages.set(s.path, { body, at: world.now });
      else if (s.kind === '404' || s.kind === '410' || s.kind === 'redirect') pages.delete(s.path);
    }
    // one copy per path, whatever the query
    const held = [...(world.caches.store.get(PAGES)?.keys() ?? [])];
    if (held.some((k) => new URL(k).search)) return `${where}: a page is kept under its query (${held.join(', ')})`;
    if (!exist && [...world.caches.store.keys()].some((k) => k.startsWith('kl-'))) return `${where}: the worker left but its caches remain`;
  }
  return null;
}

/** Runs PROP_RUNS (default 200) scenarios on a source; the first failure, with its seed and steps, or null. */
async function scenarios(/** @type {string} */ name, /** @type {string} */ src, runs = 200) {
  const asked = Number(process.env.PROP_RUNS) || 0;
  const n = process.env.PROP_SEED && asked ? asked : Math.max(asked, runs);
  const base = Number(process.env.PROP_SEED || hash(name)) >>> 0;
  for (let i = 0; i < n; i++) {
    const seed = (base + i) >>> 0, next = rng(seed);
    const steps = SCENARIO((k) => next() % k);
    const why = await play(src, steps);
    if (why) return `"${name}" failed on case ${i + 1} of ${n}, seed ${seed}: ${why}\n  steps: ${JSON.stringify(steps)}\n  replay: PROP_SEED=${seed} PROP_RUNS=1 node --test scripts/sw.worker.prop.test.mjs`;
  }
  return null;
}

const NAME = 'the shipped worker answers every generated sequence as the cache model says';
test(NAME, async () => {
  const why = await scenarios(NAME, worker('0123456789ab'));
  assert.equal(why, null);
});

test('install takes over at once; activate never claims, deletes only old kl- caches and keeps the open pages', async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [`${SITE}/cards?utm_source=x`, `${SITE}/battle`, 'https://other.example/'], unregistered: false, skipped: 0, claimed: 0 });
  for (const n of ['kl-pages-old', 'kl-files-old', 'someone-else']) await world.caches.api.open(n);
  const fetched = /** @type {string[]} */ ([]);
  world.fetch = async (/** @type {string} */ url) => { fetched.push(url); return answer({ status: 200, body: `<html>${MARK} ${url}</html>` }); };
  const w = boot(worker('0123456789ab'), world);
  await w.install();
  assert.equal(world.skipped, 1, 'install calls skipWaiting');
  await w.activate();
  assert.equal(world.claimed, 0, 'activate never claims a page it did not load (WebKit would decode its pictures again for every use)');
  assert.deepEqual([...world.caches.store.keys()].sort(), ['kl-files-0123456789ab', 'kl-pages-0123456789ab', 'someone-else']);
  assert.deepEqual(fetched, [`${SITE}/cards?utm_source=x`], 'only the open page that is a page is kept, and only once');
  assert.deepEqual([...world.caches.store.get('kl-pages-0123456789ab').keys()], [`${SITE}/cards`]);
});

test('a worker that a newer one replaced never makes its deleted caches again', async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async (/** @type {string} */ url) => answer({ status: 200, body: url.includes('?v=') ? 'bytes' : `<html>${MARK}</html>`, html: !url.includes('?v=') });
  const old = boot(worker('aaaaaaaaaaaa'), world);
  await old.install(); await old.activate();
  const next = boot(worker('bbbbbbbbbbbb'), world);
  await next.install(); await next.activate();
  // the old worker still answers a page it controls
  await old.fetch(`${SITE}/cards`, 'navigate');
  await old.fetch(`${SITE}/ex/ui.css?v=${sha10('bytes')}`, 'cors');
  assert.deepEqual([...world.caches.store.keys()].sort(), ['kl-files-bbbbbbbbbbbb', 'kl-pages-bbbbbbbbbbbb']);
});

test('a picture is never the worker\'s, whatever its address; the files around it still are', async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async () => answer({ status: 200, body: 'bytes', html: false });
  const w = boot(worker('0123456789ab'), world);
  await w.install(); await w.activate();
  for (const u of ['/ex/icons/frost.webp', `/ex/design/bake/rims.webp?v=${sha10('bytes')}`, '/_astro/a.svg', '/ex/posters/elo.webp'])
    for (const mode of /** @type {const} */ (['no-cors', 'cors'])) assert.equal(await w.fetch(`${SITE}${u}`, mode, {}, 'image'), 'UNHANDLED', `${u} (${mode})`);
  assert.equal(await w.fetch(`${SITE}/ex/ui.css?v=${sha10('bytes')}`, 'cors', {}, 'style'), '200:bytes');
  assert.equal(await w.fetch(`${SITE}/ex/markup.js`, 'cors', {}, 'script'), '200:bytes');
});

test('a page cache keeps at most KEEP pages, the least recently fetched going first', async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async (/** @type {string} */ url) => answer({ status: 200, body: `<html>${MARK} ${url}</html>` });
  const w = boot(worker('0123456789ab'), world);
  await w.install(); await w.activate();
  for (let i = 0; i < 60; i++) await w.fetch(`${SITE}/cards/c${i}`, 'navigate');
  const held = [...world.caches.store.get('kl-pages-0123456789ab').keys()];
  assert.equal(held.length, 48);
  assert.equal(held[0], `${SITE}/cards/c12`);
});

// planted changes the scenarios must catch
const CONTROLS = /** @type {[string, [string, string]][]} */ ([
  ['any age served', ['if(hit&&Date.now()-(Number(hit.headers.get("x-kl-at"))||0)<STALE)', 'if(hit)']],
  ['a cache fault fails the page', ['async function get(name,url){try{return await caches.match(url,{cacheName:name,ignoreVary:true})}catch(err){}}', 'async function get(name,url){return caches.match(url,{cacheName:name,ignoreVary:true})}']],
  ['a gone page kept', ['if(r.status===404||r.status===410||r.redirected||r.type==="opaqueredirect")return drop(key);', '']],
  ['the worker stays after a rollback', ['if(!text.includes(MARK))return leave();', '']],
  ['a page kept under its query', ['return u.origin+u.pathname};', 'return u.href};']],
  ['a ?v= file kept without its hash', ['if(!hex(await crypto.subtle.digest("SHA-256",b)).startsWith(v)&&!hex(await crypto.subtle.digest("SHA-1",b)).startsWith(v))return;', '']],
]);
for (const [what, edit] of CONTROLS) {
  test(`control: ${what} is caught`, async () => {
    const m = await mutant(path.join(ROOT, 'src/lib/sw.mjs'), edit);
    const why = await scenarios(NAME, m.worker('0123456789ab'));
    if (process.env.PROP_CONTROLS) console.error(`control ${what}: ${why}`);
    assert.ok(why, `the scenarios held on the planted change (${what}), so they cannot catch it`);
  });
}

test('control: a replaced worker that opens its caches to write is caught', async () => {
  const m = await mutant(path.join(ROOT, 'src/lib/sw.mjs'), ['if(!(await caches.has(name)))return;', '']);
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async (/** @type {string} */ url) => answer({ status: 200, body: `<html>${MARK} ${url}</html>` });
  const old = boot(m.worker('aaaaaaaaaaaa'), world);
  await old.install(); await old.activate();
  const next = boot(m.worker('bbbbbbbbbbbb'), world);
  await next.install(); await next.activate();
  await old.fetch(`${SITE}/cards`, 'navigate');
  assert.ok(world.caches.store.has('kl-pages-aaaaaaaaaaaa'), 'without the guard the old worker makes its cache again');
});

// WebKit skips its HTTP cache for a request a worker leaves alone (12-03: 3.4 MB of the wall's pictures again on a
// second visit), so the worker forwards every other same-origin GET through its own fetch; another site's requests, a
// Range request (a video) and any navigation it does not serve stay the browser's
test("the worker forwards this site's other GETs and leaves another site's, Range requests and battle navigations alone", async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async (/** @type {string} */ url) => answer({ status: 200, body: `net ${url}`, html: false });
  const w = boot(worker('0123456789ab'), world);
  await w.install(); await w.activate();
  assert.equal(await w.fetch(`${SITE}/ex/posters/elo.webp`, 'cors'), `200:net ${SITE}/ex/posters/elo.webp`);
  assert.equal(await w.fetch(`${SITE}/battle/shared/kit.js`, 'cors'), `200:net ${SITE}/battle/shared/kit.js`);
  assert.equal(await w.fetch('https://cdn.example.com/x.js', 'cors'), 'UNHANDLED');
  assert.equal(await w.fetch(`${SITE}/ex/media/elo.mp4`, 'cors', { range: 'bytes=0-' }), 'UNHANDLED');
  assert.equal(await w.fetch(`${SITE}/battle`, 'navigate'), 'UNHANDLED');
  assert.equal(await w.fetch(`${SITE}/cards.md`, 'navigate'), 'UNHANDLED');
});

// a token is a prefix of the bytes' sha-256 (the site's, 10 hex) or sha-1 (the rounds' rim bake, 12 hex); a version
// token that names no bytes (the effect drawings') is never kept
test('a ?v= file is kept for a sha-256 or sha-1 token of its bytes, never for a token that names no bytes', async () => {
  const world = /** @type {any} */ ({ now: 0, caches: cacheStorage(), windows: [], unregistered: false, skipped: 0, claimed: 0 });
  world.fetch = async () => answer({ status: 200, body: 'rim atlas', html: false });
  const w = boot(worker('0123456789ab'), world);
  await w.install(); await w.activate();
  const sha1 = crypto.createHash('sha1').update('rim atlas').digest('hex').slice(0, 12);
  for (const v of [sha10('rim atlas'), sha1, '5ad7cb3a']) await w.fetch(`${SITE}/ex/design/x.webp?v=${v}`, 'cors');
  assert.deepEqual([...world.caches.store.get('kl-files-0123456789ab').keys()], [`${SITE}/ex/design/x.webp?v=${sha10('rim atlas')}`, `${SITE}/ex/design/x.webp?v=${sha1}`]);
});
