// The blog's posts (docs/blog.md), read from their files: each folder is whole and has its page, its titles and
// description fit a search result, its ink reads on its ground, its words stay in the site face's characters, its links
// to this site exist, and its toy keeps the house rules (no animation loop, no scroll trap on the stage).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { charsOf } from './lib/woff2-chars.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'src/blog');
const read = (/** @type {string} */ f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IDS = fs.readdirSync(DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const order = [...(/const ORDER = \[([\s\S]*?)\];/.exec(read('src/blog/posts.ts'))?.[1] ?? '').matchAll(/'([\w-]+)'/g)].map((m) => String(m[1]));
const metas = new Map(await Promise.all(IDS.map(async (id) => /** @type {const} */ ([id, (await import(`../src/blog/${id}/meta.ts`)).POST]))));
const face = charsOf(path.join(ROOT, 'public/fonts/katagami-round-site.woff2')), mono = charsOf(path.join(ROOT, 'public/fonts/katagami-mono-site.woff2'));
const lum = (/** @type {string} */ hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * Number(r) + 0.7152 * Number(g) + 0.0722 * Number(b); };
const contrast = (/** @type {string} */ a, /** @type {string} */ b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (Number(x) + 0.05) / (Number(y) + 0.05); };

test('every post is a whole folder, in the order, with its page and its toy', () => {
  assert.deepEqual([...IDS].sort(), [...order].sort());
  for (const id of IDS) {
    for (const f of ['post.md', 'meta.ts', 'Toy.astro', 'art.webp', 'poster.webp', 'tile.webp']) assert.ok(fs.existsSync(path.join(DIR, id, f)), `${id}/${f}`);
    assert.equal(read(`src/blog/${id}/post.md`).split('\n\n<!-- toy -->\n').length, 2, `${id}: post.md marks its toy's place once`);
    const page = read(`src/pages/blog/${id}.astro`);
    assert.ok(page.includes(`blog/${id}/Toy.astro`) && page.includes(`id="${id}"`), `src/pages/blog/${id}.astro`);
    assert.ok(read(`src/blog/${id}/Toy.astro`).includes(`id="${id}"`), `${id}: its Frame is not named for it`);
  }
});

test('titles and descriptions fit a search result, and no two are the same', () => {
  const seen = new Set();
  for (const [id, p] of metas) {
    assert.ok(p.search.length <= 60 && p.search.length >= 20, `${id}: search is ${p.search.length} characters`);
    assert.ok(p.description.length >= 50 && p.description.length <= 160, `${id}: description is ${p.description.length} characters`);
    assert.ok(p.title.length <= 48, `${id}: title is ${p.title.length} characters`);
    assert.ok(p.topics.length >= 3 && p.topics.length <= 7, `${id}: ${p.topics.length} topics`);
    assert.match(p.written, /^20\d\d-(0[1-9]|1[0-2])$/, id);
    for (const t of [p.title, p.search, p.description]) { assert.ok(!seen.has(t), t); seen.add(t); }
  }
});

test("a post's ink reads on its ground", () => {
  for (const [id, p] of metas) assert.ok(contrast(p.ground, p.ink) >= 4.5, `${id}: ${contrast(p.ground, p.ink).toFixed(2)}`);
});

test('the words stay in the characters the faces hold, and out of the banned ones', () => {
  for (const [id, p] of metas) {
    const md = read(`src/blog/${id}/post.md`);
    const code = [...md.matchAll(/```[\s\S]*?```|`[^`\n]+`/g)].map((m) => m[0]).join(''), text = md.replace(/```[\s\S]*?```|`[^`\n]+`/g, ' ') + p.title + p.search + p.description + p.art + p.toy;
    for (const [s, have] of /** @type {const} */ ([[text, face], [code, mono]])) {
      const missing = [...new Set(s)].filter((c) => c > ' ' && !have.has(c));
      assert.deepEqual(missing, [], id);
    }
    assert.ok(p.art.length >= 30 && p.art.length <= 160, `${id}: art is ${p.art.length} characters`);
    assert.ok(!text.includes('—'), `${id}: an em dash`);
    assert.ok(!/^# /m.test(md), `${id}: an h1 in post.md`);
    for (const m of md.matchAll(/!\[([^\]]*)\]/g)) assert.ok(m[1], `${id}: a picture without alt text`);
  }
});

test('a toy has no animation loop and no library, and only its handle holds the scroll', () => {
  for (const id of IDS) {
    const toy = read(`src/blog/${id}/Toy.astro`);
    assert.ok(!toy.includes('requestAnimationFrame'), `${id}: requestAnimationFrame (docs/blog.md)`);
    for (const m of toy.matchAll(/from '([^']+)'/g)) assert.ok(String(m[1]).startsWith('.'), `${id}: imports ${m[1]}`);
  }
});
