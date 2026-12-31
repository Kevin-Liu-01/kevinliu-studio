// The service worker's routing (src/lib/sw.mjs), over generated addresses and over the built site:
// - a battle page or battle module (any language) and anything from another site are never handled (network only);
// - a navigation to a page is stale-while-revalidate, a fetch of a page (a prefetch) is kept for it; a content-addressed
//   file (?v=, /_astro/) is cache first; nothing else is handled;
// - every address vercel.json keeps a year (`immutable`, through the route emulator) that is not the battle's is cache
//   first, so the worker never holds a file longer than the host already lets a browser;
// - the worker's shipped text routes every case as the module does (it runs the function's own source);
// and, over dist/ when a build is there, every page is stale-while-revalidate, every ?v= a page names is cache first, and
// every file under /battle/ is network only. A mutation control (battle not excluded) must fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { strategy, worker, KILL, register } from '../src/lib/sw.mjs';
import { OTHER } from '../src/i18n/locales.mjs';
import { route } from './lib/route-emulator.mjs';
import { property, bool, pick, oneOf, map, array, string, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const { routes } = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const SITE = 'https://www.kevinliu.studio';

// the oracle, written apart from the worker: after an optional language, the first segment is battle, or starts
// battle. or battle- (battle.md, battle-strings.js)
const battle = (/** @type {string} */ p) => {
  const segs = p.split('/').slice(1);
  const first = OTHER.includes(segs[0]) && segs.length > 1 ? segs[1] : segs[0];
  return first === 'battle' || /^battle[.-]/.test(first ?? '');
};

const SEG = oneOf(
  pick(['battle', 'arena', 'cards', 'ex', 'sound', 'fonts', '_astro', 'og', 'share', 'design', 'borders', 'fx', 'battle-strings.js', 'battle.md', 'battles', 'combat', 'gallery.js', 'about', 'index']),
  string('abcdefghijklmnopqrstuvwxyz0123456789-_.@', { min: 1, max: 10 }),
);
const EXT = pick(['', '', '.js', '.css', '.webp', '.svg', '.woff2', '.html', '.md', '.json', '.m4a', '.webm', '.txt']);
const QUERY = oneOf(pick(['', '', '?a=1', '?v', '?v=']), map(string('0123456789abcdef', { min: 6, max: 12 }), (h) => `?v=${h}`), map(string('0123456789abcdef', { min: 6, max: 12 }), (h) => `?x=1&v=${h}`));
const ADDRESS = map(record({
  lang: pick(['', '', ...OTHER, 'en', 'xx']),
  segs: array(SEG, { min: 0, max: 4 }),
  ext: EXT,
  query: QUERY,
  origin: pick([SITE, SITE, SITE, 'https://kevinliu.studio', 'https://cdn.example.com', 'http://www.kevinliu.studio']),
  navigate: bool(),
}), (a) => {
  const p = `/${[a.lang, ...a.segs].filter(Boolean).join('/')}${a.segs.length ? a.ext : ''}`;
  return { href: `${a.origin}${p}${a.query}`, navigate: a.navigate };
});

// The labelled oracle: each address is built from what it is, so the answer it must get is known by construction and
// never recomputed from the address the way strategy() reads it.
//   kind 'away'   another origin (or http, or the apex)                         network
//   kind 'battle' a battle page, twin, module or language's battle-strings.js   network
//   kind 'page'   a path with no extension                                      page (navigation) or warm (fetch)
//   kind 'coded'  a file with a ?v= token, or any file under /_astro/           file (never on a navigation)
//   kind 'plain'  a file without one                                            network
const PLAIN_SEG = oneOf(pick(['arena', 'cards', 'ex', 'sound', 'fonts', 'og', 'share', 'design', 'borders', 'fx', 'about', 'index', 'combat', 'battles-old']), map(string('acdefghijklmnopqrstuvwxyz0123456789-_', { min: 1, max: 8 }), (s) => `x${s}`));
const LANG = pick(['', '', ...OTHER]);
const TOKEN = map(string('0123456789abcdef', { min: 6, max: 12 }), (h) => h);
const LABELLED = oneOf(
  map(record({ o: pick(['https://cdn.example.com', 'http://www.kevinliu.studio', 'https://kevinliu.studio']), segs: array(PLAIN_SEG, { min: 0, max: 3 }), ext: EXT, nav: bool() }),
    (a) => ({ href: `${a.o}/${a.segs.join('/')}${a.segs.length ? a.ext : ''}`, navigate: a.nav, want: 'network', kind: 'away' })),
  map(record({ lang: LANG, head: pick(['battle', 'battle.md', 'battle-strings.js', 'battle/classic', 'battle/classic.md', 'battle/shared/kit.js', 'battle/vendor/broadcast/x.css']), q: QUERY, nav: bool() }),
    (a) => ({ href: `${SITE}/${a.lang ? `${a.lang}/` : ''}${a.head}${a.q}`, navigate: a.nav, want: 'network', kind: 'battle' })),
  map(record({ lang: LANG, segs: array(PLAIN_SEG, { min: 0, max: 3 }), q: pick(['', '?utm_source=x', '?fbclid=abc', '?v=0123456789']), nav: bool() }),
    (a) => ({ href: `${SITE}/${[a.lang, ...a.segs].filter(Boolean).join('/')}${a.q}`, navigate: a.nav, want: a.nav ? 'page' : 'warm', kind: 'page' })),
  map(record({ lang: LANG, segs: array(PLAIN_SEG, { min: 1, max: 3 }), ext: pick(['.js', '.css', '.svg', '.woff2', '.webp', '.json']), v: TOKEN, astro: bool(), nav: bool() }),
    (a) => ({ href: `${SITE}/${a.astro ? '_astro/' : a.lang ? `${a.lang}/` : ''}${a.segs.join('/')}${a.ext}${a.astro ? '' : `?v=${a.v}`}`, navigate: a.nav, want: a.nav ? 'network' : 'file', kind: 'coded' })),
  map(record({ lang: LANG, segs: array(PLAIN_SEG, { min: 1, max: 3 }), ext: pick(['.js', '.css', '.svg', '.woff2', '.webp', '.json', '.md', '.txt', '.m4a']), q: pick(['', '?a=1', '?vv=1']), nav: bool() }),
    (a) => ({ href: `${SITE}/${[a.lang, ...a.segs].filter(Boolean).join('/')}${a.ext}${a.q}`, navigate: a.nav, want: 'network', kind: 'plain' })),
);
const routesRight = (/** @type {typeof strategy} */ f) => (/** @type {{ href: string, navigate: boolean, want: string, kind: string }} */ c) => {
  const got = f(c.href, SITE, c.navigate);
  if (got !== c.want) throw new Error(`${c.kind}: ${c.navigate ? 'navigation to ' : ''}${c.href}: ${got}, expected ${c.want}`);
  return true;
};
// and over arbitrary addresses, the safety half alone: a battle or another site's address is never handled, and only a
// content-addressed file is ever kept cache first
const safe = (/** @type {typeof strategy} */ f) => (/** @type {{ href: string, navigate: boolean }} */ c) => {
  const u = new URL(c.href), got = f(c.href, SITE, c.navigate);
  if ((u.origin !== SITE || battle(u.pathname)) && got !== 'network') throw new Error(`${c.href}: ${got}, a battle or another site's address must go to the network`);
  if (got === 'file' && !(u.pathname.startsWith('/_astro/') || u.searchParams.has('v'))) throw new Error(`${c.href}: cache first without a content address`);
  return true;
};

property('the worker routes each kind of address as its label says: battle and other sites network, pages SWR, coded files cache first', LABELLED, routesRight(strategy), { runs: 3000 });
property('over arbitrary addresses, no battle or foreign request is handled and only coded files are cache first', ADDRESS, safe(strategy), { runs: 3000 });

// every address vercel.json keeps a year is cache first, unless it is the battle's
const YEAR_FILE = map(record({
  base: pick(['/_astro/', '/fonts/', '/ex/', '/ex/borders/a/', '/ex/fx/b/', '/sound/', '/battle/shared/', '/battle/vendor/broadcast/', ...OTHER.map((c) => `/${c}/`)]),
  name: pick(['gallery.js', 'battle-strings.js', 'ui.css', 'card.css', 'kit.js', 'katagami-round-site.woff2', 'border.svg', 'fx.svg', 'a.webp', 'x.png']),
  v: pick(['', '0123456789', 'abcdef01']),
}), (a) => ({ path: `${a.base}${a.name}`, v: a.v }));
property('every address vercel.json keeps a year, outside the battle, is cache first', YEAR_FILE, ({ path: p, v }) => {
  const a = route(routes, new Set([p]), { path: p, query: v ? { v } : {} });
  const year = a.cacheControl.some((c) => /immutable/.test(c) && /max-age=31536000/.test(c));
  const got = strategy(`${SITE}${p}${v ? `?v=${v}` : ''}`, SITE, false);
  if (year && !battle(p) && got !== 'file') throw new Error(`${p}?v=${v} is kept a year by vercel.json but the worker sends it to the ${got}`);
  if (battle(p) && got !== 'network') throw new Error(`${p}: a battle file, routed ${got}`);
  return true;
}, { runs: 1000 });

// the shipped text: the worker source run in a sandbox routes as the module does, and the kill switch only deletes
// this site's caches and unregisters
/** the worker's own strategy, out of its source run in node:vm */
const shipped = (/** @type {string} */ src) => {
  const g = /** @type {any} */ ({ addEventListener() {}, location: { origin: SITE }, URL, caches: {} });
  g.self = g;
  vm.runInNewContext(`${src};this.__strategy=strategy`, g);
  return /** @type {typeof strategy} */ (g.__strategy);
};
property('the worker as shipped routes every address as the module does', oneOf(LABELLED, map(ADDRESS, (c) => ({ ...c, want: strategy(c.href, SITE, c.navigate), kind: 'module' }))), routesRight(shipped(worker('0123456789ab'))), { runs: 1000 });

test('the kill switch deletes this site\'s caches only and unregisters; pages switched off unregister', async () => {
  const deleted = /** @type {string[]} */ ([]), on = /** @type {Record<string, Function>} */ ({});
  let unregistered = 0, waited = /** @type {Promise<unknown> | null} */ (null);
  const g = /** @type {any} */ ({
    addEventListener: (/** @type {string} */ t, /** @type {Function} */ f) => { on[t] = f; },
    skipWaiting() {},
    registration: { unregister: async () => { unregistered++; } },
    caches: { keys: async () => ['kl-pages-a', 'kl-files-a', 'other-app'], delete: async (/** @type {string} */ k) => { deleted.push(k); return true; } },
  });
  g.self = g;
  vm.runInNewContext(KILL, g);
  on.activate({ waitUntil: (/** @type {Promise<unknown>} */ p) => { waited = p; } });
  await waited;
  assert.deepEqual(deleted.sort(), ['kl-files-a', 'kl-pages-a']);
  assert.equal(unregistered, 1);
  assert.ok(!register(false).includes('.register('), 'switched off, a page never registers');
  assert.ok(register(true).includes('register("/sw.js")'));
});

// the built site, when there is one
// (not while the build's own Astro step is writing it: scripts/build.mjs reruns this over the finished dist/)
const PAGES = fs.existsSync(DIST) && process.env.KL_DIST !== 'building' ? (() => {
  const walk = (/** @type {string} */ d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  return walk(DIST).map((f) => '/' + path.relative(DIST, f).split(path.sep).join('/'));
})() : null;
test('over dist: pages SWR (battle pages network), every ?v= a page names cache first, /battle/ files network', { skip: !PAGES && 'no dist/' }, () => {
  const files = /** @type {string[]} */ (PAGES);
  let pages = 0, refs = 0, battles = 0;
  for (const f of files) {
    if (f.startsWith('/battle/')) { battles++; assert.equal(strategy(`${SITE}${f}?v=0123456789`, SITE, false), 'network', f); }
    if (!f.endsWith('.html') || /(^|\/)404\.html$/.test(f)) continue;
    const clean = f === '/index.html' ? '/' : f.replace(/(\/index)?\.html$/, '');
    pages++;
    assert.equal(strategy(`${SITE}${clean}`, SITE, true), battle(clean) ? 'network' : 'page', clean);
    const html = fs.readFileSync(path.join(DIST, f), 'utf8');
    const base = /<base href="([^"]*)"/.exec(html)?.[1] ?? clean;
    for (const m of html.matchAll(/(?<=["'(\s,])((?:\/|\.\.?\/|[\w-]+\/)?[\w@./-]*\.(?:css|m?js|woff2|svg))\?v=([0-9a-f]{6,})/g)) {
      const u = new URL(`${m[1]}?v=${m[2]}`, new URL(base, SITE));
      refs++;
      assert.equal(strategy(u.href, SITE, false), battle(u.pathname) ? 'network' : 'file', `${f}: ${u.pathname}`);
    }
  }
  assert.ok(pages >= 240 && refs > 1000 && battles > 100, `${pages} pages, ${refs} references, ${battles} battle files`);
});

test('control: a worker that does not exclude the battle is caught', async () => {
  const loose = await mutant(path.join(ROOT, 'src/lib/sw.mjs'), ['if (u.origin !== origin || BATTLE.test(u.pathname)) return', 'if (u.origin !== origin) return']);
  refuted('the worker routes each kind as labelled (control: battle cached)', LABELLED, routesRight(loose.strategy), { runs: 3000 });
  refuted('no battle or foreign request is handled (control: battle cached)', ADDRESS, safe(loose.strategy), { runs: 3000 });
});
