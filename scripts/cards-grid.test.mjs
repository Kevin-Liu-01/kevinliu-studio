// The /cards poster grid, over the built pages (views/Cards.astro, styles/cards.css). Each poster item is a grid whose
// one track has a minimum of 0, so the row under a poster (the year, then the site and source as 32 px glyph keys since
// redesign A round 5; before it, a domain cut with an ellipsis) can never widen the item past its column: with an auto track that row's min-content set the track, and the 63:88
// poster grew with it, up to 169 px past its column on a phone (review 2, craft-2-1). Measured in a browser by
// build-a/tools; this reads the stylesheets /cards links, as the browser would.
// (Not while the build's own Astro step is writing dist/: scripts/build.mjs reruns this over the finished dist/.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');
const ready = fs.existsSync(path.join(DIST, 'cards.html')) && process.env.KL_DIST !== 'building';
const PAGES = ['cards.html', 'es/cards.html', 'ja/cards.html'].filter((f) => fs.existsSync(path.join(DIST, f)));

/** the rules of every same-origin stylesheet and inline style the page loads, in order */
const cssOf = (/** @type {string} */ html) => {
  let css = '';
  for (const m of html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="(\/[^"?]+)[^"]*"/g)) {
    const file = path.join(DIST, /** @type {string} */ (m[1]));
    if (fs.existsSync(file)) css += fs.readFileSync(file, 'utf8');
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1];
  return css;
};

/** the declarations of every rule whose selector is exactly `sel`, last one winning */
const decls = (/** @type {string} */ css, /** @type {string} */ sel) => {
  /** @type {Record<string, string>} */
  const out = {};
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!(/** @type {string} */ (m[1])).split(',').some((s) => s.trim() === sel)) continue;
    for (const d of (/** @type {string} */ (m[2])).split(';')) {
      const i = d.indexOf(':');
      if (i > 0) out[d.slice(0, i).trim()] = d.slice(i + 1).trim();
    }
  }
  return out;
};

test('every poster item on /cards is one track with a zero minimum, so nothing in it widens the poster', { skip: !ready && 'dist/ not built' }, () => {
  assert.ok(PAGES.length, 'no /cards page in dist/');
  for (const page of PAGES) {
    const css = cssOf(fs.readFileSync(path.join(DIST, page), 'utf8'));
    const li = decls(css, '.posters li');
    assert.equal(li.display, 'grid', `${page}: .posters li is not a grid`);
    assert.match(li['grid-template-columns'] ?? '', /^minmax\(0,\s*1fr\)$/, `${page}: .posters li has no minmax(0, 1fr) track`);
    for (const sel of ['.posters .t', '.posters .go']) assert.equal(decls(css, sel)['min-width'], '0', `${page}: ${sel} can grow to its min-content`);
    const key = decls(css, '.posters .go a');
    assert.match(key.width ?? '', /^\d+px$/, `${page}: the site and source keys are not fixed glyph keys`);
  }
});
