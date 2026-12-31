// Properties of language paths and Markdown negotiation (bug class C15 and invariant I2 in docs/bugs.md):
// - split(lp(c, p)) gives back {code: c, path: p} for all 8 languages and every route the site has, and for generated
//   paths whose first segment is not a language code (no English route's first segment is one);
// - vercel.json sends Vary: Accept on exactly the addresses one of its Accept rewrites can answer, in every language;
// - every language list vercel.json writes out is locales.mjs OTHER.
// Each has a mutation control that must fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CODES, OTHER, DEFAULT, lp, split, englishOnly } from '../src/i18n/locales.mjs';
import { fighters } from '../src/lib/cards.ts';
import { property, int, pick, oneOf, map, array, record, string } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const { routes } = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const IDS = fighters.map((f) => f.id);

// every route the site builds in English (src/pages), card pages and share images expanded; each language has the same
// paths under its code (robots.txt and the share images are English only, which split and lp do not need to know)
const PAGES = ['/', '/about', '/launches', '/photography', '/cards', '/battle', '/battle/classic', '/404', ...IDS.map((id) => `/cards/${id}`)];
// the blog is in English only: lp gives it one address in every language (locales.mjs englishOnly)
const BLOG = ['/blog', '/blog/ordered-dithering'];
const FILES = ['/llms.txt', '/llms-full.txt', '/robots.txt', '/gallery.js', '/records.js', '/battle-strings.js', '/index.md',
  ...PAGES.filter((p) => p !== '/' && p !== '/404').map((p) => `${p}.md`), ...['home', 'about', 'launches', 'photography', 'cards', 'battle', 'arena', '404', ...IDS].map((n) => `/share/${n}.jpg`)];
const ROUTES = [...PAGES, ...FILES];

const roundTrips = (lpf, splitf) => ({ c, p }) => {
  const got = splitf(lpf(c, p));
  if (got.code !== c || got.path !== p) throw new Error(`lp(${c}, ${p}) = ${lpf(c, p)}, split gives ${JSON.stringify(got)}`);
  return true;
};
test('an English-only page has one address in every language', () => {
  for (const p of BLOG) for (const c of CODES) { assert.ok(englishOnly(p)); assert.equal(lp(c, p), p); varyExact(routes)({ c: DEFAULT, p }); assert.ok(negotiated(routes)(p)); }
  for (const p of ROUTES) assert.ok(!englishOnly(p), p);
});
test('split(lp(c, p)) is {c, p} for every language and every route, and no English route opens on a language code', () => {
  assert.equal(CODES.length, 8);
  for (const p of ROUTES) assert.ok(!OTHER.includes(p.split('/')[1] ?? ''), p);
  for (const c of CODES) for (const p of ROUTES) roundTrips(lp, split)({ c, p });
});
// generated paths: first segments near a language code (longer, shorter, upper case, a region), then anything
const NEAR = ['esx', 'e', 'jaa', 'zh-cn', 'ES', 'En', 'pt_br', 'kor', 'fr2', 'd', 'cards', 'about', 'battle', 'x', 'esp', 'dee'];
const seg = string('abcdefghijklmnopqrstuvwxyz0123456789-_.', { min: 1, max: 8 });
const genPath = map(record({ first: oneOf(pick(NEAR), seg), rest: array(oneOf(seg, pick([...OTHER, ...IDS])), { max: 3 }), slash: int(0, 3) }),
  ({ first, rest, slash }) => `/${[first, ...rest].join('/')}${slash === 0 ? '/' : ''}`);
const anyRoute = record({ c: pick(CODES), p: oneOf(pick(ROUTES), genPath) });
const safe = (fn) => (x) => (OTHER.includes(x.p.split('/')[1] ?? '') ? true : fn(x));
property('split(lp(c, p)) is {c, p} for generated paths', anyRoute, safe(roundTrips(lp, split)), { runs: 2000 });

// ---- Vary: Accept exactly where an Accept rewrite can answer
const varyRoutes = (rs) => rs.filter((r) => r.headers && Object.keys(r.headers).some((k) => k.toLowerCase() === 'vary'));
const rewrites = (rs) => rs.filter((r) => typeof r.dest === 'string' && r.has?.some((h) => h.type === 'header' && h.key === 'accept'));
const varies = (rs) => (p) => varyRoutes(rs).some((r) => new RegExp(r.src).test(p));
const negotiated = (rs) => (p) => rewrites(rs).some((r) => new RegExp(r.src).test(p));
const varyExact = (rs) => ({ c, p }) => {
  const at = lp(c, p);
  if (varies(rs)(at) !== negotiated(rs)(at)) throw new Error(`${at}: Vary ${varies(rs)(at)}, negotiated ${negotiated(rs)(at)}`);
  return true;
};
test('Vary: Accept is on every page in every language, and only there', () => {
  assert.equal(varyRoutes(routes).length, 1);
  assert.equal(rewrites(routes).length, 4);
  for (const c of CODES) for (const p of ROUTES) {
    varyExact(routes)({ c, p });
    // a page that is not the 404 is negotiated, and nothing else is
    assert.equal(negotiated(routes)(lp(c, p)), PAGES.includes(p) && p !== '/404', lp(c, p));
  }
});
property('Vary: Accept is exactly where an Accept rewrite can answer, on generated paths', anyRoute, varyExact(routes), { runs: 2000 });

// ---- I2: every language alternation vercel.json writes is OTHER
const groups = (src) => [...src.matchAll(/\((?:\?:)?([^()]*\|[^()]*)\)/g)].map((m) => m[1].split('|'));
const isLangs = (alts) => alts.every((a) => /^[a-z]{2}$/.test(a));
const same = (alts) => [...alts].sort().join() === [...OTHER].sort().join();
/** every language list in the routes that is not OTHER, as "src: list" */
const langLists = (rs, ok = same) => {
  const lists = rs.flatMap((r) => groups(r.src ?? '').filter(isLangs).map((alts) => ({ src: r.src, alts })));
  if (lists.length < 9) return [`only ${lists.length} language lists`];
  return lists.filter(({ alts }) => !ok(alts)).map(({ src, alts }) => `${src}: ${alts.join('|')}`);
};
test('every language list in vercel.json is locales.mjs OTHER', () => assert.deepEqual(langLists(routes), []));
// any one list with a language dropped, added or swapped is caught
const listEdit = record({ k: int(0, 64), how: pick(['drop', 'add', 'swap']), lang: pick([...OTHER, 'it', 'nl']) });
const editLists = (rs, { k, how, lang }) => {
  const at = rs.flatMap((r, i) => groups(r.src ?? '').filter(isLangs).map((alts) => ({ i, alts })));
  const { i, alts } = at[k % at.length];
  const next = how === 'drop' ? alts.filter((a, j) => j !== (k % alts.length)) : how === 'add' ? [...alts, OTHER.includes(lang) ? 'it' : lang] : alts.map((a, j) => (j === k % alts.length ? (OTHER.includes(lang) ? 'nl' : lang) : a));
  return rs.map((r, j) => (j === i ? { ...r, src: r.src.replace(alts.join('|'), next.join('|')) } : r));
};
property('a language list edited in any one place is caught', listEdit, (e) => langLists(editLists(routes, e)).length > 0);

// ---- mutation controls
const LOCALES = path.join(ROOT, 'src/i18n/locales.mjs');
test('mutation controls: every locale and negotiation property fails on its planted change', async () => {
  // split without its "a whole segment" lookahead: /esx reads as Spanish
  const loose = await mutant(LOCALES, ['(?=\\/|$)', '']);
  refuted('split(lp(c, p)) is {c, p} for generated paths (control: no segment end)', anyRoute, safe(roundTrips(loose.lp, loose.split)), { runs: 2000 });
  // the Vary rule without the arena: /battle/classic is negotiated but its cache is not told
  const noArena = routes.map((r) => (varyRoutes(routes).includes(r) ? { ...r, src: r.src.replace('battle|battle/classic|', 'battle|') } : r));
  assert.notDeepEqual(noArena, routes);
  refuted('Vary: Accept is exactly where an Accept rewrite can answer (control: arena dropped)', anyRoute, varyExact(noArena), { runs: 2000 });
  // a language-list check that counts the languages: a swapped one keeps the count
  refuted('a language list edited in any one place is caught (control: counts only)', listEdit, (e) => langLists(editLists(routes, e), (alts) => alts.length === OTHER.length).length > 0);
  assert.equal(DEFAULT, 'en');
});
