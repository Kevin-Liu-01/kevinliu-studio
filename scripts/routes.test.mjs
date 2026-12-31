// Every page's aliases reach it, read from vercel.json through the route emulator (lib/route-emulator.mjs) without a
// deployment. The pages are the site's: 42 in each of the 8 languages (home, /cards, /about, /launches, /photography, the two battle pages and
// the 35 cards from public/ex/fighters.js), and the blog in English only (/blog and a page for each folder in src/blog), with their Markdown twins and the 404s, as the build writes them. Each
// page's clean address serves it, and its .html, trailing-slash, /index and /en spellings reach it in one redirect.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { CODES, OTHER, lp } from '../src/i18n/locales.mjs';
import { route, land } from './lib/route-emulator.mjs';
import { property, array, pick, oneOf, map, string, record, bool } from './lib/prop.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const { routes } = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));

// the card ids, read from the synced fighters.js the way src/lib/cards.ts reads it
const IDS = (() => {
  const module = { exports: {} }, g = /** @type {any} */ ({});
  g.globalThis = g;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public/ex/fighters.js'), 'utf8'), { module, exports: module.exports, globalThis: g, console });
  const out = /** @type {any} */ (Object.keys(module.exports).length ? module.exports : g);
  return /** @type {string[]} */ (out.FIGHTERS.map((/** @type {{ id: string }} */ f) => f.id));
})();
const ENGLISH = ['/', '/about', '/launches', '/photography', '/cards', '/battle', '/battle/arena', ...IDS.map((id) => `/cards/${id}`)];
const POSTS = fs.readdirSync(path.join(ROOT, 'src/blog'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `/blog/${e.name}`);
const BLOG = ['/blog', ...POSTS];
const PAGES = [...CODES.flatMap((c) => ENGLISH.map((p) => lp(c, p))), ...BLOG];
// what the build writes for a page: its HTML and its twin (a language home's twin sits in the folder named like it)
const html = (/** @type {string} */ u) => (u === '/' ? '/index.html' : `${u}.html`);
const twin = (/** @type {string} */ u) => (u === '/' ? '/index.md' : OTHER.includes(u.slice(1)) ? `${u}/index.md` : `${u}.md`);
const FILES = new Set([...PAGES.flatMap((u) => [html(u), twin(u)]), '/404.html', ...OTHER.map((c) => `/${c}/404.html`)]);

/** @param {string} u */
const aliases = (u) => [
  ['.html', html(u)],
  ['trailing /', u === '/' ? null : `${u}/`],
  ['/index', u === '/' ? '/index' : `${u}/index`],
  ['/en', !ENGLISH.includes(u) && !BLOG.includes(u) ? null : u === '/' ? '/en' : `/en${u}`],
].filter(([, a]) => a !== null);

test('the page set is 336 pages and 344 files that are pages, 35 cards in each language, and the blog', () => {
  assert.equal(IDS.length, 35);
  assert.equal(PAGES.length, 336 + BLOG.length);
  assert.equal([...FILES].filter((f) => f.endsWith('.html')).length, 344 + BLOG.length);
});

test('every clean address serves its own page with 200', () => {
  const bad = PAGES.filter((u) => { const a = route(routes, FILES, { path: u }); return a.status !== 200 || a.file !== html(u); });
  assert.deepEqual(bad, []);
});

test('every alias of every page reaches that page in one redirect at most', () => {
  const bad = [];
  let n = 0;
  for (const u of PAGES) for (const [kind, a] of aliases(u)) {
    n++;
    const r = land(routes, FILES, { path: String(a) });
    if (r.status !== 200 || r.file !== html(u) || r.hops > 1) bad.push(`${kind} ${a} -> ${r.status} ${r.file ?? r.location} in ${r.hops}`);
  }
  assert.equal(n, 336 * 3 - 1 + 42 + BLOG.length * 4); // the home has no trailing-slash spelling; /en spells the 42 English pages
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} of ${n} aliases miss`);
});

test('a blog address under a language, the old /writing addresses and a guessed feed reach the blog', () => {
  for (const [from, to] of [['/es/blog', '/blog'], ['/ja/blog/kill-localhost-processes', '/blog/kill-localhost-processes'], ['/writing', '/blog'], ['/writing/seven-localhosts-later', '/blog']]) {
    const r = land(routes, FILES, { path: from });
    assert.deepEqual([r.status, r.file, r.hops], [200, html(to), 1], from);
  }
  for (const f of ['/rss.xml', '/feed.xml', '/blog/feed']) assert.equal(land(routes, new Set([...FILES, '/blog.xml']), { path: f }).file, '/blog.xml', f);
});

test('a client that prefers Markdown gets every page\'s twin, with Vary: Accept', () => {
  for (const u of PAGES) {
    const r = route(routes, FILES, { path: u, headers: { accept: 'text/markdown' } });
    assert.equal(r.file, twin(u), u);
    assert.match(r.headers.Vary ?? '', /Accept/, u);
  }
});

// the rounds' HTML fragments under /ex/ (the deck's turned face, which gallery.js fetches) are files, not pages: served
// where they are, never redirected to a clean address that would cost the fetch a hop
test('a fragment under /ex/ is served as itself, with no redirect', () => {
  const frag = '/ex/media/previous-site/card.html';
  const r = land(routes, new Set([...FILES, frag]), { path: frag });
  assert.equal(r.status, 200);
  assert.equal(r.file, frag);
  assert.equal(r.hops, 0);
});

// /en/<any path> answers what <any path> answers, one redirect later: a page, a file, or the 404
// (no empty segment: a path with // is not an address anyone links to)
const SEG = oneOf(pick(['cards', 'about', 'battle', 'arena', 'es', 'ja', 'en', 'index', 'index.html', 'elo', 'llms.txt', 'og', 'home.jpg', 'x.md']), string('abz09-_.', { min: 1, max: 6 }), pick(IDS));
const PATH = map(record({ segs: array(SEG, { max: 4 }), slash: bool() }), ({ segs, slash }) => `/${segs.join('/')}${slash && segs.length ? '/' : ''}`);
property('/en/<path> lands where <path> lands, in one more redirect', PATH, (p) => {
  const en = land(routes, FILES, { path: p === '/' ? '/en' : `/en${p}` }), plain = land(routes, FILES, { path: p });
  assert.equal(en.status, plain.status);
  assert.equal(en.file, plain.file);
  assert.equal(en.location, plain.location);
  assert.ok(en.hops <= plain.hops + 1, `${en.hops} hops against ${plain.hops}`);
});
