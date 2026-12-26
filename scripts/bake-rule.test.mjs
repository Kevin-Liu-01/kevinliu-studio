// The rim bake reaches every page that prints it (12-21). A baked rim (`.rim[data-bake]`, design/card.js) paints only
// its strips' atlas, named by --bkl and its rungs (--bk480 ...): inline on a card with its own atlas, or once in the
// page's head by a `.rim[data-bake]{...}` rule for the set's shared one (lib/cards.ts bakeRule, Base.astro). On
// 26103aed every rim folded into the shared atlas and the site never printed that rule, so the wall's default frames
// went blank while every other frame (live SVG) still looked right. This fails a page that has a baked rim with no
// --bkl in reach, and an atlas a page names that dist/ does not have.
// (Not while the build's own Astro step is writing dist/: scripts/build.mjs reruns this over the finished dist/.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { contentHash } from '../src/lib/assets.ts';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');
const ready = fs.existsSync(path.join(DIST, 'index.html')) && process.env.KL_DIST !== 'building';

/**
 * What is wrong with one page's baked rims: a rim with no --bkl inline or by rule, and every atlas url the page names
 * for them (resolved against its <base>) that `has` says is missing.
 * @param {string} html
 * @param {(file: string) => boolean} has a path under dist/, without its query
 * @param {string} at the page's own path, e.g. /index.html
 */
export function bakeProblems(html, has, at = '/index.html') {
  /** @type {string[]} */
  const out = [];
  const rims = [...html.matchAll(/<i class="rim"[^>]*\sdata-bake="\d+"[^>]*>/g)].map((m) => m[0]);
  if (!rims.length) return out;
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => /** @type {string} */ (m[1])).join('');
  const rule = [...styles.matchAll(/\.rim\[data-bake\]\{([^}]*)\}/g)].map((m) => /** @type {string} */ (m[1])).find((d) => /--bkl:url\(/.test(d));
  const bare = rims.filter((r) => !/style="[^"]*--bkl:url\(/.test(r));
  if (bare.length && !rule) out.push(`${at}: ${bare.length} baked rim(s) with no --bkl inline or by a .rim[data-bake] rule`);
  const base = (html.match(/<base href="([^"]+)"/) || [])[1] || path.posix.dirname(at) + '/';
  const urls = new Set();
  for (const text of [rule || '', ...rims]) for (const m of text.matchAll(/--bk(?:l|\d+):url\(([^)]+)\)/g)) urls.add(m[1]);
  for (const u of urls) {
    const file = new URL(/** @type {string} */ (u), `https://x${base}`).pathname;
    if (!has(file)) out.push(`${at}: names ${u}, which dist/ does not have (${file})`);
  }
  return out;
}

test('a baked rim with nothing naming its atlas fails', () => {
  const rim = '<i class="rim" data-k="border" data-bake="600" data-rk="ab"><i class="bk"></i></i>';
  const yes = () => true;
  assert.equal(bakeProblems(`<base href="/ex/">${rim}`, yes).length, 1);
  assert.deepEqual(bakeProblems(`<base href="/ex/"><style>a{}.rim[data-bake]{--bkl:url(design/bake/rims.webp?v=1)}</style>${rim}`, yes), []);
  assert.deepEqual(bakeProblems(`<base href="/ex/"><i class="rim" data-bake="600" style="--bkl:url(design/bake/a.webp?v=1)"></i>`, yes), []);
  assert.deepEqual(bakeProblems('<i class="rim"><i class="spec"></i></i>', yes), [], 'a page with no baked rim needs no rule');
});

test('an atlas a page names must be in dist/, read against its base', () => {
  const html = '<base href="/ex/"><style>.rim[data-bake]{--bkl:url(design/bake/rims.webp?v=1);--bk480:url(design/bake/rims-480.webp?v=2)}</style><i class="rim" data-bake="600"></i>';
  /** @type {string[]} */
  const asked = [];
  const out = bakeProblems(html, (f) => (asked.push(f), f !== '/ex/design/bake/rims-480.webp'));
  assert.deepEqual(asked.sort(), ['/ex/design/bake/rims-480.webp', '/ex/design/bake/rims.webp']);
  assert.equal(out.length, 1);
  assert.match(/** @type {string} */ (out[0]), /rims-480/);
});

test('every built page that prints a baked rim names atlases dist/ has', { skip: !ready && 'no finished dist/' }, () => {
  /** @type {string[]} */
  const pages = [];
  const walk = (/** @type {string} */ d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'ex' && e.name !== '_astro') walk(f); } else if (e.name.endsWith('.html')) pages.push(f); } };
  walk(DIST);
  const has = (/** @type {string} */ f) => fs.existsSync(path.join(DIST, f));
  let baked = 0;
  /** @type {string[]} */
  const problems = [];
  for (const f of pages) {
    const html = fs.readFileSync(f, 'utf8');
    if (html.includes('data-bake="')) baked++;
    problems.push(...bakeProblems(html, has, '/' + path.relative(DIST, f)));
  }
  assert.ok(baked > 0, 'no built page prints a baked rim: the check would pass on nothing');
  assert.deepEqual(problems, []);
});

test('every wall frame has its own local first strip and a versioned image shared with its card page', { skip: !ready }, () => {
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.match(html, /href="\/frames\/preview\.css\?v=[0-9a-f]+"/);
  assert.match(fs.readFileSync(path.join(DIST, 'frames/preview.css'), 'utf8'), /data:image\/avif;base64,/);
  const frames = [...html.matchAll(/--bk:url\((\/frames\/([\w-]+)\.webp)\?v=([a-f0-9]+)\);--origin:[^"]+"><img ([^>]+)><i class="bk" [^>]*--ay:0(?:\.0+)?cqw/g)];
  assert.equal(frames.length, 31);
  let bytes = 0;
  for (const [i, match] of frames.entries()) {
    const [, file = '', id, hash, loader = ''] = match;
    const image = fs.readFileSync(path.join(DIST, file));
    assert.equal(contentHash(image), hash);
    assert.ok(loader.includes(`src="${file}?v=${hash}"`));
    assert.equal(loader.includes('loading="lazy"'), i >= 2);
    const card = fs.readFileSync(path.join(DIST, `cards/${id}.html`), 'utf8');
    assert.ok(card.includes(`--bk:url(${file}?v=${hash});--first:url(data:image/webp;base64,`));
    if (i < 5) bytes += image.length;
  }
  assert.ok(bytes < 120 * 1024, `first five frames use ${bytes} bytes`);
});
