// The phone wall's static gate (docs/performance.md, Memory): on a touch screen a wall card costs one raster and no
// composited layer. scripts/memory/layers.mjs checks that in WebKit; this checks, without a browser, that the shipped
// CSS and the wall's boot still say so, so a sync or an edit that brings one back fails the build:
//   - no zoom outside @media (pointer: fine) (the 2x face rastered every layer inside it at 4x a phone's pixels);
//   - a will-change on a card or its face only in a state (lifted, turned, flipped, lit, the stage, the lens) or under a
//     fine pointer, never on a resting wall card;
//   - home.css drops every filter on every wall card under (pointer: coarse), and no shipped sheet of the cards declares
//     a transition (scripts/lib/still.mjs), so the pictures' arrival composites nothing;
//   - gallery.js makes no wall surface on a touch screen (no canvas, so nothing above it is composited), and a
//     touch-lifted card prints live from a pool of one that the drop releases whole.
// Masks are not checked: unlayered, WebKit paints a mask into the page's own raster (layers.mjs counts them).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { still } from './lib/still.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
// every rule of a stylesheet with the @media conditions around it
function rules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [], stack = [];
  let i = 0, start = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '{') {
      const head = css.slice(start, i).trim();
      if (head.startsWith('@')) { stack.push(head); start = i + 1; i++; continue; }
      const end = css.indexOf('}', i);
      out.push({ selector: head, body: css.slice(i + 1, end), media: [...stack] });
      i = end + 1; start = i; continue;
    }
    if (ch === '}') { stack.pop(); start = i + 1; }
    i++;
  }
  return out;
}
const SHEETS = ['public/ex/ui.css', 'public/ex/card.css', 'public/ex/rituals.css'];
const fine = (r) => r.media.some((m) => /\(pointer:\s*fine\)/.test(m));
const STATE = /\.(lift|turned|flipped|lit)\b|\.stage\b|\.ins-card\b|\.flyer\b|#lifted\b/;

test('no zoom reaches a wall card on a touch screen', () => {
  for (const f of SHEETS) for (const r of rules(read(f))) {
    if (/(^|[;\s])zoom\s*:/.test(r.body)) assert.ok(fine(r), `${f}: ${r.selector} sets zoom outside @media (pointer: fine)`);
  }
});

test('a will-change on a card or its face only in a state or under a fine pointer', () => {
  for (const f of SHEETS) for (const r of rules(read(f))) {
    if (!/will-change\s*:/.test(r.body)) continue;
    for (const sel of r.selector.split(/,(?![^(]*\))/)) {
      if (!/\.card\b|\.face\b/.test(sel)) continue;
      assert.ok(fine(r) || STATE.test(sel), `${f}: "${sel.trim()}" sets will-change on a resting card`);
    }
  }
});

test('home.css drops every filter and the tilt\'s layers on a touch screen wall card', () => {
  const coarse = rules(read('src/styles/home.css')).filter((r) => r.media.some((m) => /\(pointer:\s*coarse\)/.test(m)));
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket :is(.card, .card *)' && /filter:\s*none\s*!important/.test(r.body)), 'no coarse-pointer filter: none for every wall card');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card :is(.tw, .spec, .glare)' && /will-change:\s*auto\s*!important/.test(r.body) && /transform:\s*none\s*!important/.test(r.body)), 'no coarse-pointer rule taking the tilt\'s streaks and gloss off the layer tree');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card .body' && /transform-style:\s*flat\s*!important/.test(r.body)), 'no coarse-pointer flat body for a lifted wall card');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card canvas' && /will-change:\s*auto\s*!important/.test(r.body)), 'no coarse-pointer rule keeping a lifted card\'s live print off its own layer');
});

test('no sheet of the cards ships a transition or a View Transition opt-in', () => {
  const sheets = fs.readdirSync(new URL('../public/ex/', import.meta.url), { recursive: true }).filter((f) => String(f).endsWith('.css'));
  assert.ok(sheets.length >= 4, 'the cards\' sheets were not found');
  for (const f of sheets) assert.equal(still(read(`public/ex/${f}`)).removed, 0, `public/ex/${f} declares a transition (run pnpm sync)`);
});

test('a touch-lifted card prints live from a pool of one, released whole at the drop', () => {
  const js = read('public/ex/gallery.js');
  assert.match(js, /function liftLive\(c\) \{\n\s*if \(!Ground.available/, 'no shared live pool in gallery.js');
  assert.match(js, /freeLive\(\);\n\s*const s = Ground\.surface\(c\.id/, 'liftLive does not free the pool before it prints');
  assert.match(js, /Ground\.remove\(c\.id\);\n.*cv\.width = cv\.height = 0; cv\.style\.display = 'none'; cv\.style\.willChange = '';/, 'freeLive does not release the canvases whole');
  assert.match(js, /startDrag\(\) \{\n\s*st\.drag = true;\n\s*liftLive\(c\);/, 'the lift does not take the pool');
  assert.match(js, /rest\(c\);\n\s*dropLive\(c\);/, 'the drop does not give the pool back');
});

test('the wall makes a surface only for an engaged card, never for a row at boot', () => {
  const js = read('public/ex/gallery.js');
  const boot = js.slice(js.indexOf('function bootGround()'), js.indexOf('const booting = bootGround()'));
  assert.ok(boot.length > 200);
  assert.doesNotMatch(boot, /Ground\.surface\(c\.id/);
  assert.equal(js.split('Ground.surface(c.id').length - 1, 1);
  assert.doesNotMatch(js, /addEventListener\('touchmove'/);
  assert.match(read('public/ex/card.css'), /touch-action: pan-y/);
  assert.match(js, /if \(sheets.size > 4\) sheets.delete/);
  assert.doesNotMatch(js, /queue\.shift\(\); sheetOf/);
});

test('the printed subject stays with the face and the sleeve sits behind it through tilt', () => {
  const js = read('public/ex/rituals.js');
  const write = js.slice(js.indexOf('function write(p)'), js.indexOf('function aim(p,'));
  assert.match(write, /turn\(p.el, p.body,/);
  assert.doesNotMatch(write, /p\.(art|fx|glw)\b/);
  const css = read('src/styles/home.css');
  assert.match(css, /\.body > \.sleeve \{ z-index: -1;/);
  assert.match(css, /\.turned[^{}]*\.sleeve \{ transform: translateZ\(-1px\)/);
});

test('touch deals use the flat print path before any live card is copied', () => {
  const js = read('public/ex/rituals.js');
  const deal = js.slice(js.indexOf('function opening('), js.indexOf('const el = G.copyOf(id)'));
  assert.match(deal, /matchMedia\('\(pointer: coarse\)'\)\.matches\) \{\s*return stage\.openTouchPack/);
  assert.match(js, /swallow >= 0 && performance\.now\(\) - swallow < 800/);
  const pack = read('src/scripts/pack.js');
  assert.doesNotMatch(pack, /Ground\.|copyOf\(|getBoundingClientRect/);
  assert.match(pack, /anim\.cancel\(\)/);
  assert.match(pack, /well\.classList\.remove\('due'\)/);
});
