#!/usr/bin/env node
// Minifies the round code in the built site. public/ keeps the rounds' bytes as sync.lock.json records them, comments
// and all; Astro copies them to dist/ verbatim, so every visitor downloaded the comments too. This rewrites each
// stylesheet and script under dist/ (not dist/_astro, which Vite has already minified) with whitespace and syntax
// minified and names kept: no identifier is renamed, nothing is removed as unused, no syntax is lowered, and a module
// stays a module. A file is written only when it gets smaller (kit.js and the generated tables already are).
// On the wire (brotli 5, about Vercel's level): the round scripts 953 -> 755 KB, the round stylesheets 103 -> 57 KB;
// render-blocking CSS on the wall 57 -> 26 KB (docs/performance.md, 2026-11-26). scripts/minify-dist.test.mjs holds
// the contract.
// Last, it stamps dist/sw.js with the build id (buildId below; src/lib/sw.mjs), which it leaves unminified.
//   node scripts/minify-dist.mjs [dist]           runs in `pnpm build`, after astro build and before the guard
//   node scripts/minify-dist.mjs --stamp [dist]   stamps the worker again only (a local rehearsal of two deploys)
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import { why } from './lib/why.mjs';
import { OTHER } from '../src/i18n/locales.mjs';
import { contentHash } from '../src/lib/assets.ts';
import { BUILD_LINE } from '../src/lib/sw.mjs';
import { isPage } from './lib/pages.mjs';

/** @type {import('esbuild').TransformOptions} */
const JS = { loader: 'js', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, treeShaking: false, target: 'esnext', charset: 'utf8', legalComments: 'inline' };
/** @type {import('esbuild').TransformOptions} */
const CSS = { loader: 'css', minifyWhitespace: true, charset: 'utf8', legalComments: 'inline' };
const PHONE_MARK = 'kevinliu.studio phone memory';

/** One file's text, minified; `kind` is 'js' or 'css'. Throws when the text does not parse. */
export function minify(src, kind) {
  let out = transformSync(src, kind === 'css' ? CSS : JS).code;
  // the guard finds the phone memory patches (scripts/phone-memory.mjs) by their comment, which minifying drops; the
  // patched code itself is kept, so the marker goes back on the end
  if (src.includes(PHONE_MARK)) out += `/* ${PHONE_MARK} */\n`;
  return out;
}

// A stylesheet or script kept for a year (vercel.json): /ex, /sound and /battle css and js, and each language's
// gallery.js, records.js and battle-strings.js. Its ?v= must name the bytes served, which are the minified ones.
export const YEAR_CODE = new RegExp(`^/(?:frames/preview\\.css|(?:ex|sound|battle)/.*\\.(?:css|js)|(?:${OTHER.join('|')})/(?:gallery|records|battle-strings)\\.js)$`);
// a ?v= reference in a page's text: the address, after a quote, bracket, space or comma, and its token
const REF = /(?<=["'(\s,])((?:\/|\.\.?\/|[\w-]+\/)?[\w@./-]*\.(?:css|m?js))\?v=([0-9a-f]{6,})/g;
/** Every ?v= reference to year-kept code in a page, resolved against its <base> (or its folder) */
export function codeRefs(/** @type {string} */ html, /** @type {string} */ page) {
  const base = html.match(/<base href="([^"]+)"/)?.[1] ?? page.replace(/[^/]*$/, '');
  return [...html.matchAll(REF)].map((m) => ({ at: m.index ?? 0, ref: m[0], v: m[2], abs: new URL(m[1], `https://x${base}`).pathname })).filter((r) => YEAR_CODE.test(r.abs));
}

/**
 * Names each year-kept stylesheet and script by the bytes dist serves: the build hashed public/'s bytes (or the
 * generated text) before this file minified them, so every page's token is rewritten to the minified file's hash.
 * Only pages name such code (verify-build fails if a stylesheet or script does), so pages are the only files read.
 * @returns {{ pages: number, refs: number, rewritten: number }}
 */
export function readdress(/** @type {string} */ dist, /** @type {string[]} */ pages) {
  const hashOf = new Map();
  let refs = 0, rewritten = 0;
  for (const file of pages) {
    const page = '/' + path.relative(dist, file).split(path.sep).join('/');
    const html = fs.readFileSync(file, 'utf8');
    let out = '', from = 0;
    for (const r of codeRefs(html, page)) {
      const f = path.join(dist, r.abs);
      if (!fs.existsSync(f)) continue; // verify-build names a missing file
      refs++;
      if (!hashOf.has(r.abs)) hashOf.set(r.abs, contentHash(fs.readFileSync(f)));
      const v = hashOf.get(r.abs);
      if (v === r.v) continue;
      out += html.slice(from, r.at) + r.ref.slice(0, -r.v.length) + v;
      from = r.at + r.ref.length;
      rewritten++;
    }
    if (from) fs.writeFileSync(file, out + html.slice(from));
  }
  return { pages: pages.length, refs, rewritten };
}

// The icon sprite Base.astro inlines on every page (src/lib/cards.ts) holds every glyph the site draws. Only the wall's
// markup.js draws glyphs at run time; a page that does not load it keeps the symbols its own markup names and those they
// name in turn, and drops the rest (redesign A round 5: about 1.5 KB on the wire of a card page)
const SPRITE = /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" class="sprite"[^>]*>([\s\S]*?)<\/svg>/;
const NAMED = /href="#([\w-]+)"/g;
/** A page's html with its sprite cut to the symbols the page draws (unchanged on a page that loads markup.js) */
export function pruneSprite(/** @type {string} */ html) {
  const m = html.match(SPRITE);
  if (!m || m.index === undefined || /\bmarkup\.js\b/.test(html)) return html;
  const rest = html.slice(0, m.index) + html.slice(m.index + m[0].length);
  const byId = new Map([...m[1].matchAll(/<symbol id="([\w-]+)"[\s\S]*?<\/symbol>/g)].map((x) => [x[1], x[0]]));
  const keep = new Set(), todo = [...rest.matchAll(NAMED)].map((x) => x[1]);
  while (todo.length) {
    const id = /** @type {string} */ (todo.pop());
    if (keep.has(id) || !byId.has(id)) continue;
    keep.add(id);
    for (const x of /** @type {string} */ (byId.get(id)).matchAll(NAMED)) todo.push(x[1]);
  }
  const open = m[0].slice(0, m[0].indexOf('>') + 1);
  const sprite = keep.size ? `${open}${[...byId].filter(([id]) => keep.has(id)).map(([, s]) => s).join('')}</svg>` : '';
  return html.slice(0, m.index) + sprite + html.slice(m.index + m[0].length);
}

// The 3D battle's code comes in about ten files that name one another, so a browser would find the second row only once the
// first had come. Its page names them all.
const MODULE = /<script type="module" src="([^"?]+)"><\/script>/g, IMPORT = /(?:\bfrom|\bimport)"\.\/([\w@.~-]+\.js)"/g;
/** A page's html with every file its module scripts import, and those import in turn, asked for at once. */
export function namesImports(/** @type {string} */ html, /** @type {(src: string) => string} */ read) {
  if (!/<main[^>]* class="duel"/.test(html)) return html;
  const own = [...html.matchAll(MODULE)].map((m) => String(m[1])), seen = new Set(own), todo = [...own];
  while (todo.length) { const at = /** @type {string} */ (todo.pop()); for (const m of read(at).matchAll(IMPORT)) { const f = at.replace(/[^/]*$/, String(m[1])); if (!seen.has(f)) { seen.add(f); todo.push(f); } } }
  const links = [...seen].filter((f) => !own.includes(f) && !html.includes(`rel="modulepreload" href="${f}"`)).map((f) => `<link rel="modulepreload" href="${f}">`).join('');
  return html.replace('</head>', () => `${links}</head>`);
}

/** Every page of dist, as paths under it (lib/pages.mjs: not the rounds' fragments under /ex/). */
export const pagesOf = (/** @type {string} */ dist) => (function all(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(dir, e.name)) : isPage(path.relative(dist, path.join(dir, e.name)).split(path.sep).join('/')) ? [path.join(dir, e.name)] : [])); })(dist);

/**
 * The build id: the first 12 hex of the sha-256 over every page's path and bytes, in path order. Pages name every
 * content-addressed file they load, so a deploy that changes what any page shows or loads changes the id, and a rebuild
 * of the same pages keeps it (no new worker for nothing).
 */
export function buildId(/** @type {string} */ dist, pages = pagesOf(dist)) {
  const h = crypto.createHash('sha256');
  for (const p of pages.map((f) => path.relative(dist, f).split(path.sep).join('/')).sort()) h.update(`${p}\0`).update(fs.readFileSync(path.join(dist, p))).update('\0');
  return h.digest('hex').slice(0, 12);
}

/** Writes the build id into dist/sw.js (the kill switch has no id). @returns {string | null} the id written */
export function stamp(/** @type {string} */ dist, pages = pagesOf(dist)) {
  const f = path.join(dist, 'sw.js');
  if (!fs.existsSync(f)) return null;
  const src = fs.readFileSync(f, 'utf8');
  if (!BUILD_LINE.test(src)) return null;
  const id = buildId(dist, pages);
  fs.writeFileSync(f, src.replace(BUILD_LINE, `const BUILD="${id}";`));
  return id;
}

function run(dist) {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return p === path.join(dist, '_astro') ? [] : walk(p);
    // the worker stays as written: minify-dist stamps its BUILD line below
    return /\.(m?js|css)$/.test(e.name) && p !== path.join(dist, 'sw.js') ? [p] : [];
  });
  let before = 0, after = 0, written = 0;
  const failed = [];
  for (const file of walk(dist)) {
    const src = fs.readFileSync(file, 'utf8');
    let out;
    try { out = minify(src, file.endsWith('.css') ? 'css' : 'js'); }
    catch (e) { failed.push(`${path.relative(dist, file)}: ${why(e).split('\n')[0]}`); continue; }
    const a = Buffer.byteLength(src), b = Buffer.byteLength(out);
    before += a;
    if (b < a) { fs.writeFileSync(file, out); after += b; written++; } else after += a;
  }
  if (failed.length) { console.error(`minify-dist: ${failed.length} file(s) did not parse:\n  ${failed.join('\n  ')}`); process.exit(1); }
  console.log(`minify-dist: ${written} files minified, ${(before / 1048576).toFixed(2)} -> ${(after / 1048576).toFixed(2)} MB before compression`);
  const pages = pagesOf(dist);
  let cut = 0;
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8'), cutTo = pruneSprite(html), out = namesImports(cutTo, (src) => fs.readFileSync(path.join(dist, src), 'utf8'));
    if (out !== html) { fs.writeFileSync(file, out); cut += Buffer.byteLength(html) - Buffer.byteLength(cutTo); }
  }
  console.log(`minify-dist: the icon sprite cut to each page's own glyphs, ${(cut / 1048576).toFixed(2)} MB before compression`);
  const a = readdress(dist, pages);
  console.log(`minify-dist: ${a.rewritten} of ${a.refs} year-kept code addresses in ${a.pages} pages renamed to the served bytes`);
  const id = stamp(dist, pages);
  console.log(`minify-dist: ${id ? `sw.js stamped with build ${id}` : 'no worker to stamp (SW=off or none)'}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), dist = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'dist');
  if (args.includes('--stamp')) console.log(`minify-dist: sw.js stamped with build ${stamp(dist)}`);
  else run(dist);
}
