// Base.astro's fit() (inside MODE_SWITCH) against the one-box-at-a-time model it replaced: every machine form that
// overflows its box steps down half a pixel until it first fits or reaches the floor, and is marked data-over if it
// still overflows there. fit() steps all boxes in lockstep (all writes, then all reads) for fewer layouts; the result
// must be the same size for every box. Overflow is not monotonic in the size (a line breaks differently: the Machine
// header's name at 390 px overflows at 14 and 13 px and fits at 13.5 and 12.5), so a search in halves lands elsewhere
// (review of 2026-12-11). Generated pages give each box its own overflow profile.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { KEY } from '../src/lib/state.mjs';
import { property, bool, pick, array, record } from './lib/prop.mjs';
import { refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = fs.readFileSync(path.join(ROOT, 'src/layouts/Base.astro'), 'utf8');
const m = /^const MODE_SWITCH = (.*);$/m.exec(BASE);
if (!m) throw new Error('no const MODE_SWITCH');
const MODE_SWITCH = new Function('KEY', `return ${m[1]};`)(KEY);
const fitOf = (src) => {
  const a = src.indexOf('function fit(){'), b = src.indexOf("}if(document.documentElement.dataset.mode==='machine')", a);
  assert.ok(a >= 0 && b > a, 'fit() not found in MODE_SWITCH');
  return src.slice(a, b + 1);
};

const STEP = 0.5;
/** a machine form: its size at rest, and for each half pixel below it whether its text overflows */
const boxGen = record({ hi: pick([11, 12, 13, 14, 16, 18]), over: array(bool(), { min: 24, max: 24 }), visible: pick([true, true, true, false]), open: pick([false, false, false, false, true]) });
const pageGen = record({ width: pick([390, 730, 1440]), boxes: array(boxGen, { min: 1, max: 8 }) });

function run(fitSrc, c) {
  const els = c.boxes.map((b) => {
    const overAt = (s) => b.over[Math.round((b.hi - s) / STEP)] ?? true;
    const e = {
      b, style: { fontSize: 'preset', bottom: 'preset' }, attrs: { 'data-over': '' },
      get size() { return this.style.fontSize && this.style.fontSize !== 'preset' ? parseFloat(this.style.fontSize) : b.hi; },
      querySelector: (s) => (b.open && s === 'details[open]' ? {} : null),
      removeAttribute(k) { delete this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = String(v); },
      checkVisibility: () => b.visible,
      parentElement: { classList: { contains: () => false } },
      clientHeight: 100, clientWidth: 100, scrollWidth: 100,
      get scrollHeight() { return overAt(this.size) ? 103 : 100; },
      overAt,
    };
    return e;
  });
  const document = {
    documentElement: { dataset: { mode: 'machine' } }, body: {},
    querySelectorAll: (sel) => (sel === '.sw > .mx, .sl > .mx, .fm, .rec' ? els : []),
  };
  const getComputedStyle = (e) => ({ fontSize: `${e.size}px` });
  new Function('document', 'getComputedStyle', 'innerWidth', `${fitSrc};fit();`)(document, getComputedStyle, c.width);
  return els;
}

/** the model: one box at a time, from its size at rest down in half pixels to the first that fits or the floor */
const fits = (fitSrc) => (c) => {
  const floor = c.width < 640 ? 9 : 10;
  for (const e of run(fitSrc, c)) {
    if (e.b.open) { assert.equal(e.style.fontSize, 'preset', 'a box with an open details is left alone'); continue; }
    let s = e.b.hi;
    if (e.b.visible) while (e.overAt(s) && s > floor) s -= STEP;
    assert.equal(e.size, s, `size of a box at rest ${e.b.hi} (floor ${floor})`);
    assert.equal('data-over' in e.attrs, e.b.visible && e.overAt(s), 'data-over where it still overflows at the floor');
  }
  return true;
};

const FIT = fitOf(MODE_SWITCH);
property('fit() gives every machine form the size the one-box-at-a-time scan gives it', pageGen, fits(FIT), { runs: 400 });
const swap = (src, from, to) => { assert.equal(src.split(from).length, 2, from); return src.replace(from, to); };
refuted('fit() equals the scan (control: a whole-pixel step)', pageGen, fits(swap(FIT, 'x.s-=0.5', 'x.s-=1')));
refuted('fit() equals the scan (control: no stop at the first fit)', pageGen, fits(swap(FIT, 'return x.o&&x.s>floor', 'return x.s>floor')));

// The model steps each box on its own; fit() steps them in lockstep. The two agree only while a box's size never moves
// another box, so every box fit() reads must take its size from its place, not its text: machine.css sets each one
// absolute at inset 0 or at the card's width and aspect ratio, and clips what overflows (the overflow fit() measures)
const MACHINE = fs.readFileSync(path.join(ROOT, 'src/styles/machine.css'), 'utf8');
const ruleOf = (sel) => {
  const i = MACHINE.indexOf(`:root[data-mode='machine'] ${sel} {`);
  assert.ok(i >= 0, `machine.css has no rule for ${sel}`);
  return MACHINE.slice(i, MACHINE.indexOf('}', i));
};
for (const sel of ['.sw > .mx', '.sl > li.mx', '.foot > .fm', ':is(.deck, .pack) > .rec']) {
  assert.match(ruleOf(sel), /position: absolute; inset: 0;/, `${sel} is not absolute at inset 0: fit()'s lockstep assumes independent boxes`);
}
for (const sel of ['.wall > .pocket > .rec', '.cardpage .stand > .rec']) {
  const r = ruleOf(sel);
  assert.match(r, /width: var\(--card\)/, `${sel} does not take the card's width`);
  assert.match(r, /aspect-ratio: 63 \/ 88/, `${sel} does not take the card's aspect ratio`);
}
for (const sel of ['.sw > .mx', '.sl > li.mx', '.foot > .fm', '.rec']) assert.match(ruleOf(sel), /overflow: hidden/, `${sel} does not clip its overflow`);
