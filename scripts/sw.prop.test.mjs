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

/** what the routing must answer, from the oracle */
const expected = (/** @type {{ href: string, navigate: boolean }} */ c) => {
  const u = new URL(c.href);
  if (u.origin !== SITE || battle(u.pathname)) return 'network';
  if (!/\.\w+$/.test(u.pathname)) return c.navigate ? 'page' : 'warm';
  if (c.navigate) return 'network';
  return u.pathname.startsWith('/_astro/') || u.searchParams.has('v') ? 'file' : 'network';
};
const routesRight = (/** @type {typeof strategy} */ f) => (/** @type {{ href: string, navigate: boolean }} */ c) => {
  const got = f(c.href, SITE, c.navigate), want = expected(c);
  if (got !== want) throw new Error(`${c.navigate ? 'navigation to ' : ''}${c.href}: ${got}, expected ${want}`);
  return true;
};

property('the worker leaves battle and other sites to the network, pages are SWR, ?v= files cache first', ADDRESS, routesRight(strategy), { runs: 3000 });

// every address vercel.json keeps a year is cache first, unless it is the battle's
const YEAR_FILE = map(record({
  base: pick(['/_astro/', '/fonts/', '/ex/', '/ex/borders/a/', '/ex/fx/b/', '/sound/', '/battle/shared/', '/battle/vendor/broadcast/', ...OTHER.map((c) => `/${c}/`)]),
  name: pick(['gallery.js', 'battle-strings.js', 'ui.css', 'card.css', 'kit.js', 'katagami-sans-site.woff2', 'border.svg', 'fx.svg', 'a.webp', 'x.png']),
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
property('the worker as shipped routes every address as the module does', ADDRESS, routesRight(shipped(worker('test'))), { runs: 1000 });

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
const PAGES = fs.existsSync(DIST) ? (() => {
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
  refuted('the worker leaves battle and other sites to the network, pages are SWR, ?v= files cache first (control: battle cached)', ADDRESS, routesRight(loose.strategy), { runs: 3000 });
});
