// Properties of content addresses, cache rules and lastmod (bug class C14 in docs/bugs.md; invariants C2 and C3):
// - every year-cached ?v= the synced card code names (literals in public/ text, and the border and fx tokens
//   design/plan.gen.js composes at run time) is the sha-256 of the file it names, and a one-byte change to any of
//   those files is caught;
// - no address meets two Cache-Control rules in vercel.json, with or without ?v=, for every file public/ ships (and
//   dist/'s, when a build is there) and for generated addresses;
// - a page's lastmod fingerprint ignores generated script, style, link, comment, whitespace and ?v= edits, and moves
//   with a visible word, its JSON-LD or a picture's bytes.
// Each has a mutation control that must fail. Ported from ~/k7-rescue/hundredx-1203/inv/{vcheck,plan,routes}.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fingerprint } from './lastmod.mjs';
import { property, int, pick, oneOf, map, array, record, string } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUB = path.join(ROOT, 'public');
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
// a buffer's sha-256, once per buffer: the flip properties rehash only the one changed copy
const shas = new WeakMap();
const sha = (/** @type {Buffer} */ buf) => shas.get(buf) ?? shas.set(buf, createHash('sha256').update(buf).digest('hex')).get(buf);

// ---- C2: year-cached tokens name their bytes (vercel.json keeps /ex/borders and /ex/fx drawings named with ?v= a year)
const YEAR_SVG = (abs) => /^\/ex\/(?:borders|fx)\/.*\.svg$/.test(abs);
/** every literal "<path>?v=<hex>" in public's text files that names a year-cached drawing, resolved the way the card
 * code resolves it (against the naming file's folder, /ex/ or /ex/design/) */
function literalRefs() {
  const refs = [];
  for (const f of walk(PUB).filter((f) => /\.(js|css|json|html|svg)$/.test(f))) {
    const t = fs.readFileSync(f, 'utf8');
    if (!t.includes('?v=')) continue;
    const dir = '/' + path.relative(PUB, path.dirname(f)).split(path.sep).join('/');
    for (const m of t.matchAll(/([\w@./-]+\.(?:svg|webp|avif|png|jpg|css|js|woff2|json))\?v=([0-9a-f]+)/g)) {
      const ref = m[1], cands = ref.startsWith('/') ? [ref] : [dir, '/ex', '/ex/design'].map((b) => path.posix.normalize(path.posix.join(b, ref)));
      const hit = cands.find((c) => fs.existsSync(path.join(PUB, c)) && fs.statSync(path.join(PUB, c)).isFile());
      if (!hit) throw new Error(`${path.relative(PUB, f)} names ${ref}?v=${m[2]}, which public/ does not hold`);
      if (YEAR_SVG(hit)) refs.push({ from: path.relative(PUB, f), file: hit, v: m[2] });
    }
  }
  return refs;
}
/** every border and fx token plan.gen.js composes (bv, ov, tv, nv and fx.v), with the file under /ex/ it names */
function planRefs() {
  const g = /** @type {any} */ ({}), m = { exports: {} };
  g.globalThis = g;
  vm.runInNewContext(fs.readFileSync(path.join(PUB, 'ex/design/plan.gen.js'), 'utf8'), { module: m, exports: m.exports, globalThis: g });
  const P0 = Object.keys(m.exports).length ? /** @type {any} */ (m.exports) : g.DESIGN_PLAN, P = P0.PLAN ?? P0;
  const refs = [];
  for (const [id, c] of Object.entries(/** @type {Record<string, any>} */ (P.cards))) {
    if (c.fx?.layer && c.fx.v) refs.push({ from: `plan ${id} fx`, file: `/ex/fx/${id}/${c.fx.layer}`, v: c.fx.v });
    for (const [name, f] of Object.entries(c.frames ?? { primary: { dir: `borders/${id}/`, layers: c.layers } })) {
      const L = /** @type {any} */ (f).layers;
      if (!L) continue;
      const at = (fl) => `/ex/${fl.includes('/') ? fl : `${/** @type {any} */ (f).dir}${fl}`}`;
      for (const [layer, tok] of [['border', 'bv'], ['over', 'ov'], ['trim', 'tv'], ['band', 'nv']]) if (L[layer] && L[tok]) refs.push({ from: `plan ${id} ${name}.${layer}`, file: at(L[layer]), v: L[tok] });
    }
  }
  return refs.filter((r) => YEAR_SVG(r.file));
}
/** the references whose token is not the sha-256 prefix of the bytes `read` gives for their file */
const stale = (refs, read) => refs.filter((r) => !sha(read(r.file)).startsWith(r.v));
const LITERALS = literalRefs(), PLAN = planRefs();
const disk = new Map();
const readDisk = (/** @type {string} */ f) => disk.get(f) ?? disk.set(f, fs.readFileSync(path.join(PUB, f))).get(f);

test('every year-cached ?v= in public/ and in the card plan is its file\'s sha-256', () => {
  if (process.env.PROP_COUNTS) console.error(`literals ${LITERALS.length}, plan tokens ${PLAN.length}, shipped files ${SHIPPED.length}`);
  // 277 literals and 160 plan tokens at cards pin 1a7f7237; the floors keep an emptied list from passing
  assert.ok(LITERALS.length >= 200, `${LITERALS.length} literals`);
  assert.ok(PLAN.length >= 100, `${PLAN.length} plan tokens`);
  assert.deepEqual(stale(LITERALS, readDisk), []);
  assert.deepEqual(stale(PLAN, readDisk), []);
});
// one byte of one named file changed: the check names every reference to that file and nothing else
const flip = (refs) => record({ k: int(0, refs.length - 1), at: int(0, 1 << 20), bit: int(0, 7) });
const catchesFlip = (refs, check) => ({ k, at, bit }) => {
  const target = refs[k].file, buf = Buffer.from(readDisk(target));
  buf[at % buf.length] ^= 1 << bit;
  const read = (f) => (f === target ? buf : readDisk(f));
  const bad = check(refs, read).map((r) => r.file);
  if (!bad.length || bad.some((f) => f !== target)) throw new Error(`one byte of ${target} flipped: the check names ${JSON.stringify([...new Set(bad)])}`);
  return true;
};
property('a one-byte change to any file a year-cached literal names is caught', flip(LITERALS), catchesFlip(LITERALS, stale));
property('a one-byte change to any file a plan token names is caught', flip(PLAN), catchesFlip(PLAN, stale));

// ---- C3: no address meets two Cache-Control rules
const { routes } = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
/** every Cache-Control a request for `p` meets, with or without ?v= (the rules' conditions are on the query key v only) */
const cacheOf = (rs) => (p, v) => rs.filter((r) => {
  if (!r.continue || !r.headers?.['Cache-Control'] || !new RegExp(r.src).test(p)) return false;
  return (r.has ?? []).every((c) => c.type === 'query' && c.key === 'v' && v) && (r.missing ?? []).every((c) => c.type === 'query' && c.key === 'v' && !v);
}).map((r) => r.headers['Cache-Control']);
const cache = cacheOf(routes);
const SHIPPED = [...new Set([...walk(PUB).map((f) => '/' + path.relative(PUB, f).split(path.sep).join('/')),
  ...(process.env.KL_DIST === 'building' ? [] : walk(path.join(ROOT, 'dist'))).map((f) => '/' + path.relative(path.join(ROOT, 'dist'), f).split(path.sep).join('/'))])];
test('no file public/ (or a built dist/) ships meets two cache rules, with or without ?v=', () => {
  assert.ok(SHIPPED.length >= 3000, `${SHIPPED.length} files`);
  const doubles = SHIPPED.flatMap((p) => [false, true].flatMap((v) => (cache(p, v).length > 1 ? [`${p}${v ? '?v' : ''}: ${cache(p, v).join(' + ')}`] : [])));
  assert.deepEqual(doubles, []);
});
// generated addresses: the first segments the rules split on, any folders, any extension a rule names, either ?v=
const FIRST = ['_astro', 'fonts', 'ex', 'ex/borders', 'ex/fx', 'ex/design', 'battle', 'sound', 'og', 'share', 'es', 'ja', 'zh', 'cards', 'en', 'exx', 'borders', ''];
const EXTS = ['css', 'js', 'svg', 'webp', 'avif', 'png', 'jpg', 'mp4', 'webm', 'm4a', 'woff2', 'html', 'md', 'json', 'txt', 'svgz', 'CSS'];
const address = record({
  first: pick(FIRST), dirs: array(string('abcfx-_.', { min: 1, max: 6 }), { max: 3 }),
  name: oneOf(string('abcxyz-_@.', { min: 1, max: 8 }), pick(['gallery', 'battle-strings', 'border', 'fx', 'index'])), ext: pick(EXTS), v: pick([false, true]),
});
const pathOf = ({ first, dirs, name, ext }) => `/${[first, ...dirs, `${name}.${ext}`].filter(Boolean).join('/')}`;
const atMostOne = (c) => (a) => c(pathOf(a), a.v).length <= 1;
property('no generated address meets two cache rules', address, atMostOne(cache), { runs: 2000 });

// ---- C14 (lastmod): what a page prints, and only that, dates it
const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'lastmod-prop-'));
fs.mkdirSync(path.join(dist, 'ex/posters'), { recursive: true });
for (const [f, b] of [['ex/posters/a.webp', 'art a'], ['ex/posters/b.webp', 'art b'], ['og/a.jpg', 'share a']]) { fs.mkdirSync(path.dirname(path.join(dist, f)), { recursive: true }); fs.writeFileSync(path.join(dist, f), b); }
test.after(() => fs.rmSync(dist, { recursive: true, force: true }));

const word = string('abcdefghijklmnopqrstuvwxyz', { min: 1, max: 9 });
const words = map(array(word, { min: 1, max: 6 }), (xs) => xs.join(' '));
const hexTok = string('0123456789abcdef', { min: 6, max: 12 });
// a page's parts: what it prints, and what it carries that prints nothing
const PRINTS = ['p', 'h2', 'li', 'jsonld', 'img'];
const HIDDEN = ['script', 'module', 'style', 'link', 'comment', 'space', 'asset'];
// what a hidden edit may insert (whitespace and an asset link only change in place: a new run between two tags, or a
// new <a>, is something the page prints)
const INSERT = ['script', 'module', 'style', 'link', 'comment'];
const part = (kinds) => record({ kind: pick(kinds), text: words, v: hexTok, pic: pick(['posters/a.webp', 'posters/b.webp']) });
const render = ({ kind, text, v, pic }) => ({
  p: `<p>${text}</p>`, h2: `<h2 class="t">${text}</h2>`, li: `<li><a href="/cards/${text.split(' ')[0]}">${text}</a></li>`,
  jsonld: `<script type="application/ld+json">{"name":"${text}"}</script>`, img: `<img src="${pic}" alt="${text}">`,
  script: `<script>var ${text.split(' ')[0]}=1;</script>`, module: `<script type="module" src="/ex/x.js?v=${v}"></script>`, style: `<style>.${text.split(' ')[0]}{color:red}</style>`,
  link: `<link rel="stylesheet" href="/_astro/${text.split(' ')[0]}.${v}.css">`, comment: `<!-- ${text} -->`, space: ' '.repeat(1 + (v.length % 3)) + '\n', asset: `<a href="ui.css?v=${v}">`,
})[kind];
const page = (parts) => `<html><head><base href="/ex/"><meta property="og:image" content="https://www.kevinliu.studio/og/a.jpg"></head><body>${parts.map(render).join('')}</body></html>`;
const pageCase = record({ parts: array(part([...PRINTS, ...HIDDEN]), { min: 1, max: 10 }), at: int(0, 10), extra: part(INSERT), edit: int(0, 10), replacement: part(HIDDEN) });
// the same page after one hidden edit: insert a script, style, link or comment, or rewrite a hidden part in place
const hiddenEdit = ({ parts, at, extra, edit, replacement }) => {
  const xs = parts.slice();
  const hidden = xs.flatMap((p, i) => (HIDDEN.includes(p.kind) ? [i] : []));
  if (hidden.length && edit % 2) { const i = hidden[edit % hidden.length]; xs[i] = { ...replacement, kind: xs[i].kind }; }
  else xs.splice(at % (xs.length + 1), 0, extra);
  return xs;
};
const ignoresHidden = (fp) => (c) => fp(page(c.parts), dist) === fp(page(hiddenEdit(c)), dist);
property('lastmod ignores script, style, link, comment, whitespace and ?v= edits', pageCase, ignoresHidden(fingerprint));
// a visible change: one more letter in a printed word, or the other picture
const visibleCase = record({ parts: array(part(PRINTS), { min: 1, max: 8 }), k: int(0, 7) });
const movesWithText = (fp) => ({ parts, k }) => {
  const xs = parts.slice(), i = k % xs.length, p = xs[i];
  xs[i] = p.kind === 'img' && k % 2 ? { ...p, pic: p.pic === 'posters/a.webp' ? 'posters/b.webp' : 'posters/a.webp' } : { ...p, text: `${p.text}q` };
  return fp(page(parts), dist) !== fp(page(xs), dist);
};
property('lastmod moves with a visible word, the JSON-LD or a picture', visibleCase, movesWithText(fingerprint));

// ---- mutation controls
const LASTMOD = path.join(import.meta.dirname, 'lastmod.mjs');
const keepsComments = await mutant(LASTMOD, [".replace(/<!--[\\s\\S]*?-->/g, '')", '']);
const dropsLd = await mutant(LASTMOD, ['<script\\b(?![^>]*application\\/ld\\+json)[^>]*>', '<script\\b[^>]*>']);
test('mutation controls: every cache and lastmod property fails on its planted change', () => {
  // a check that compares one hex digit misses a changed file one time in 16; one that compares sizes always does
  refuted('a one-byte change to any file a year-cached literal names is caught (control: one hex digit)', flip(LITERALS), catchesFlip(LITERALS, (refs, read) => refs.filter((r) => sha(read(r.file))[0] !== r.v[0])));
  refuted('a one-byte change to any file a plan token names is caught (control: compares the length)', flip(PLAN), catchesFlip(PLAN, (refs, read) => refs.filter((r) => read(r.file).length !== readDisk(r.file).length)));
  // the drawings' day rule without its "not a borders or fx drawing" guard
  const loose = routes.map((r) => (typeof r.src === 'string' && r.src.startsWith('^/(?!ex/(?:borders|fx)/') ? { ...r, src: r.src.replace('(?!ex/(?:borders|fx)/.*\\.svg$)', '') } : r));
  assert.notDeepEqual(loose, routes);
  refuted('no generated address meets two cache rules (control: day rule unguarded)', address, atMostOne(cacheOf(loose)), { runs: 2000 });
  refuted('lastmod ignores script, style, link, comment, whitespace and ?v= edits (control: comments kept)', pageCase, ignoresHidden(keepsComments.fingerprint));
  refuted('lastmod moves with a visible word, the JSON-LD or a picture (control: JSON-LD dropped)', visibleCase, movesWithText(dropsLd.fingerprint));
});
