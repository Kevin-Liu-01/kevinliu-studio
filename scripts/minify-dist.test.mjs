// The build's minifier (scripts/minify-dist.mjs) only shortens: it renames nothing, removes nothing as unused, lowers
// no syntax and keeps a module a module, so round code runs the same minified as the rounds wrote it.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { minify, readdress, codeRefs, pruneSprite, namesImports } from './minify-dist.mjs';

test('a classic script keeps its globals, names and unused code', () => {
  const src = `// a comment\nconst FIGHTERS = [{ id: 'a' }];\nvar unused = 2;\nfunction card(f) { return f.id + 'é'; }\n(function () { 'use strict'; globalThis.got = card(FIGHTERS[0]) + card.name; })();\n`;
  const out = minify(src, 'js');
  assert.ok(out.length < src.length);
  assert.ok(!out.includes('a comment'));
  for (const name of ['FIGHTERS', 'unused', 'function card', 'use strict', 'é']) assert.ok(out.includes(name), name);
  const ctx = vm.createContext({});
  vm.runInContext(out, ctx);
  assert.equal(ctx.got, 'aécard');
});

test('a module stays a module, import.meta and all', () => {
  const out = minify(`import { a } from './a.js';\nexport const b = a + 1;\nconst url = new URL('../x/', import.meta.url);\nexport default class Board { prepare() { return url; } }\n`, 'js');
  assert.match(out, /^import\{a\}from"\.\/a\.js";/);
  for (const s of ['export const b', 'import.meta.url', 'class Board', 'prepare()']) assert.ok(out.includes(s), s);
});

test('newer syntax is not lowered', () => {
  const out = minify('const x = a?.b ?? c; class K { #p = 1; static { K.n = 1; } }\n', 'js');
  for (const s of ['?.', '??', '#p', 'static{']) assert.ok(out.includes(s), s);
});

test('the phone memory marker survives', () => {
  const out = minify('let x = 1; // kevinliu.studio phone memory: a patch\n', 'js');
  assert.ok(out.includes('kevinliu.studio phone memory'));
});

test('a stylesheet loses only whitespace and comments', () => {
  const out = minify('/* the card */\n.card {\n  --card: calc(100% - 2px);\n  grid-template-areas: "a b" "c d";\n}\n', 'css');
  assert.equal(out, '.card{--card: calc(100% - 2px);grid-template-areas:"a b" "c d"}\n');
});

test('text that does not parse fails loudly', () => {
  assert.throws(() => minify('const = ;', 'js'));
});

test('a page names year-kept code by the served bytes, and nothing else it names changes', () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'readdress-'));
  const put = (/** @type {string} */ p, /** @type {string} */ t) => { fs.mkdirSync(path.dirname(path.join(dist, p)), { recursive: true }); fs.writeFileSync(path.join(dist, p), t); };
  const h = (/** @type {string} */ p) => createHash('sha256').update(fs.readFileSync(path.join(dist, p))).digest('hex').slice(0, 10);
  put('ex/ui.css', '.a{}'); put('sound/sound.js', 'x()'); put('es/gallery.js', 'y()'); put('ex/design/lit/a.svg', '<svg/>'); put('fonts/f.woff2', 'w');
  const page = '<html><head><base href="/ex/"><link rel="stylesheet" href="ui.css?v=0000000000"><script src="/es/gallery.js?v=1111111111"></script></head>'
    + '<body data-player="/sound/sound.js?v=2222222222"><img src="design/lit/a.svg?v=3333333333"><link href="/fonts/f.woff2?v=4444444444">'
    + '<script>import("/sound/sound.js?v=2222222222")</script><a href="https://www.kevinliu.studio/ex/ui.css?v=5555555555">x</a></body></html>';
  put('es.html', page);
  const r = readdress(dist, [path.join(dist, 'es.html')]);
  const out = fs.readFileSync(path.join(dist, 'es.html'), 'utf8');
  assert.deepEqual(r, { pages: 1, refs: 4, rewritten: 4 });
  assert.equal(out, page.replace('0000000000', h('ex/ui.css')).replace('1111111111', h('es/gallery.js')).replaceAll('2222222222', h('sound/sound.js')));
  assert.deepEqual(codeRefs(out, '/es.html').map((x) => [x.abs, x.v === h(x.abs.slice(1))]), [['/ex/ui.css', true], ['/es/gallery.js', true], ['/sound/sound.js', true], ['/sound/sound.js', true]]);
  // a second pass finds every address already right
  assert.deepEqual(readdress(dist, [path.join(dist, 'es.html')]), { pages: 1, refs: 4, rewritten: 0 });
  fs.rmSync(dist, { recursive: true });
});

test('a page without the wall scripts keeps only the sprite symbols it names, and theirs', () => {
  const sprite = '<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">\n  <symbol id="i-a" viewBox="0 0 24 24"><path d="M0 0"/></symbol>\n  <symbol id="i-b" viewBox="0 0 24 24"><use href="#i-c"/></symbol>\n  <symbol id="i-c" viewBox="0 0 24 24"><path d="M1 1"/></symbol>\n  <symbol id="i-d" viewBox="0 0 24 24"><path d="M2 2"/></symbol></svg>';
  const page = (body) => `<body>${body}${sprite}<script>1</script></body>`;
  const out = pruneSprite(page('<svg><use href="#i-b"/></svg>'));
  assert.ok(out.includes('id="i-b"') && out.includes('id="i-c"'));
  assert.ok(!out.includes('id="i-a"') && !out.includes('id="i-d"'));
  assert.ok(out.endsWith('</svg><script>1</script></body>'));
  assert.equal(pruneSprite(page('<p>none</p>')), '<body><p>none</p><script>1</script></body>');
  const wall = page('<script type="module" src="markup.js?v=1"></script>');
  assert.equal(pruneSprite(wall), wall);
});

test('the 3D battle names every file its code imports, once, and no other page changes', () => {
  const code = { '/_astro/a.js': 'import{x}from"./b.js";import"./c.js";import("./later.js")', '/_astro/b.js': 'import{y}from"./d.js";export{x}', '/_astro/c.js': 'export{z}from"./b.js"', '/_astro/d.js': '' };
  const page = (/** @type {string} */ main) => `<head><link rel="modulepreload" href="/_astro/d.js"></head><body>${main}<script type="module" src="/_astro/a.js"></script></body>`, read = (/** @type {string} */ f) => /** @type {Record<string, string>} */ (code)[f] ?? assert.fail(`${f} was read`);
  const out = namesImports(page('<main id="main" class="duel">'), read);
  assert.deepEqual([...out.matchAll(/modulepreload" href="([^"]+)"/g)].map((m) => m[1]).sort(), ['/_astro/b.js', '/_astro/c.js', '/_astro/d.js']);
  assert.equal(namesImports(page('<main>'), read), page('<main>'));
});
