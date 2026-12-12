// The phone wall's static gate (docs/performance.md, Memory): on a touch screen a wall card costs one raster and no
// composited layer. scripts/memory/layers.mjs checks that in WebKit; this checks, without a browser, that the shipped
// CSS and the wall's boot still say so, so a sync or an edit that brings one back fails the build:
//   - no zoom outside @media (pointer: fine) (the 2x face rastered every layer inside it at 4x a phone's pixels);
//   - a will-change on a card or its face only in a state (lifted, turned, flipped, lit, the stage, the lens) or under a
//     fine pointer, never on a resting wall card;
//   - site.css drops every filter on every wall card under (pointer: coarse), and no shipped sheet of the cards declares
//     a transition that takes time (only step-start, the compositor's instant one), so the pictures' arrival composites
//     nothing and every answer shows on the next paint;
//   - gallery.js makes no wall surface on a touch screen (no canvas, so nothing above it is composited), and a
//     touch-lifted card prints live from a pool of one that the drop releases whole.
// Masks are not checked: unlayered, WebKit paints a mask into the page's own raster (layers.mjs counts them).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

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

test('site.css drops every filter and the tilt\'s layers on a touch screen wall card', () => {
  const coarse = rules(read('src/styles/site.css')).filter((r) => r.media.some((m) => /\(pointer:\s*coarse\)/.test(m)));
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket :is(.card, .card *)' && /filter:\s*none\s*!important/.test(r.body)), 'no coarse-pointer filter: none for every wall card');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card :is(.tw, .spec, .glare)' && /will-change:\s*auto\s*!important/.test(r.body) && /transform:\s*none\s*!important/.test(r.body)), 'no coarse-pointer rule taking the tilt\'s streaks and gloss off the layer tree');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card .body' && /transform-style:\s*flat\s*!important/.test(r.body)), 'no coarse-pointer flat body for a lifted wall card');
  assert.ok(coarse.some((r) => r.selector === '.wall > .pocket .card canvas' && /will-change:\s*auto\s*!important/.test(r.body)), 'no coarse-pointer rule keeping a lifted card\'s live print off its own layer');
  // the pictures ARRIVE reveals (card.css's opacity 0 until data-in) arrive with no transition: the cards' step-start
  // rule run at arrival composites the glow, the face and the cards over it (phone layers gate, fix3)
  const arrive = rules(read('public/ex/card.css')).find((r) => /:root\[data-arrive\] \.card:not\(\[data-in\]\) :is\(/.test(r.selector) && /opacity:\s*0/.test(r.body));
  assert.ok(arrive, 'card.css no longer hides arriving pictures by an :is() list; update this test');
  const list = arrive.selector.slice(arrive.selector.indexOf(':is('));
  assert.ok(coarse.some((r) => r.selector === `.wall > .pocket .card ${list}` && /transition:\s*none\s*!important/.test(r.body)), `no coarse-pointer rule taking the transition off arriving pictures (${list})`);
});

// A transition item takes no time when it steps at its start with no delay (step-start, steps(1, start) or
// steps(1, jump-start)): the value shows in the frame it is written, and the property rides the compositor (rituals.css)
const INSTANT = /\b(step-start|steps\(\s*1\s*,\s*(jump-)?start\s*\))/;
const items = (v) => v.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
const timed = (item) => !(INSTANT.test(item) && (item.match(/-?[\d.]+m?s\b/g) ?? []).length <= 1);
test('no sheet of the cards ships a transition that takes time or a View Transition opt-in', () => {
  const sheets = fs.readdirSync(new URL('../public/ex/', import.meta.url), { recursive: true }).filter((f) => String(f).endsWith('.css'));
  assert.ok(sheets.length >= 4, 'the cards\' sheets were not found');
  let instant = 0;
  for (const f of sheets) {
    const css = read(`public/ex/${f}`).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(css, /@view-transition\b/, `public/ex/${f} opts into View Transitions`);
    for (const [, prop, value] of css.matchAll(/(?:^|[;{\s])(transition(?:-[a-z]+)?)\s*:\s*([^;}]*)/g)) {
      if (prop === 'transition-property' || /^(none|initial|unset)\b/.test(value.trim())) continue;
      assert.equal(prop, 'transition', `public/ex/${f}: ${prop}: ${value.trim()} (a longhand; write the shorthand with step-start)`);
      for (const item of items(value)) { assert.ok(!timed(item), `public/ex/${f}: the transition item "${item}" takes time`); instant++; }
    }
  }
  // the step-start compositor rules (rituals.css): without them Chrome's Layerize over a tilt cost about 4.5x (fix3 P1)
  assert.ok(instant >= 3, `${instant} step-start transition items in the cards' sheets, expected 3 or more`);
});

test('the instant-transition check fails a timed item and passes the compositor\'s step-start', () => {
  for (const t of ['opacity 150ms var(--ease)', 'transform 250ms step-start 40ms', 'transform 250ms steps(4, start)', 'scale 90ms']) assert.ok(timed(t), t);
  for (const t of ['transform 250ms step-start', 'opacity 250ms steps(1, jump-start)']) assert.ok(!timed(t), t);
});

test('a touch-lifted card prints live from a pool of one, released whole at the drop', () => {
  const js = read('public/ex/gallery.js');
  assert.match(js, /function liftLive\(c\) \{\n\s*if \(!matchMedia\('\(pointer: coarse\)'\)\.matches/, 'no coarse-pointer liftLive in gallery.js');
  assert.match(js, /freeLive\(\);\n\s*const s = Ground\.surface\(c\.id/, 'liftLive does not free the pool before it prints');
  assert.match(js, /Ground\.remove\(c\.id\);\n.*cv\.width = cv\.height = 0; cv\.style\.display = 'none'; cv\.style\.willChange = '';/, 'freeLive does not release the canvases whole');
  assert.match(js, /startDrag\(\) \{\n\s*st\.drag = true;\n\s*liftLive\(c\);/, 'the lift does not take the pool');
  assert.match(js, /rest\(c\);\n\s*dropLive\(c\);/, 'the drop does not give the pool back');
});

test('the wall makes no ground surface for its cards on a touch screen', () => {
  const js = read('public/ex/gallery.js');
  const loops = js.split('\n').filter((l) => l.includes('for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas'));
  assert.equal(loops.length, 1, 'the wall surface loop moved: re-check scripts/phone-memory.mjs');
  assert.match(loops[0], /^\s*if \(!matchMedia\('\(pointer: coarse\)'\)\.matches\) for \(/, 'the wall surface loop is not guarded to a fine pointer');
});
