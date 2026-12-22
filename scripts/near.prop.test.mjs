// Home.astro's NEAR under node:vm (bug class C6 in docs/bugs.md; redesign A fix 1, speed-1-6): the wall is never held.
// BRIEF section 3, mechanism 4, deletes the hold: the page paints with its HTML and each card shows its print preview
// (ARRIVE) until its pictures land. NEAR lets the first screen near at parse without measuring (the first FIRST_SCREEN
// pockets on a fine pointer, TOUCH_FIRST on a touch screen) and from then an observer keeps data-skip on the pockets
// more than eight screens away. Over generated walls (0 to 30 pockets, each in that range or not), pointers, views and
// observers (none, one that never calls back, one that does): nothing ever sets data-hold, the first screen is near
// before the first frame, and once the observer reports, every pocket is skipped exactly when it is out of range.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { property, bool, pick, array, record } from './lib/prop.mjs';
import { refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const HOME = fs.readFileSync(path.join(ROOT, 'src/views/Home.astro'), 'utf8');
const SITE_CSS = ['site', 'home'].map((sheet) => fs.readFileSync(path.join(ROOT, `src/styles/${sheet}.css`), 'utf8')).join('\n');
const num = (/** @type {string} */ k) => { const m = new RegExp(`^const ${k} = (\\d+);$`, 'm').exec(HOME); if (!m) throw new Error(`no const ${k} in Home.astro`); return +(m[1] ?? 0); };
const FIRST_SCREEN = num('FIRST_SCREEN'), TOUCH_FIRST = num('TOUCH_FIRST');
const m = /^const NEAR = (.*);$/m.exec(HOME);
if (!m) throw new Error('no const NEAR in Home.astro');
const NEAR = /** @type {string} */ (new Function('FIRST_SCREEN', 'TOUCH_FIRST', `return ${m[1]};`)(FIRST_SCREEN, TOUCH_FIRST));

/** @typedef {{ machine: boolean, coarse: boolean, io: 'none' | 'never' | 'calls', pockets: boolean[] }} Wall */
/** @type {import('./lib/prop.mjs').Gen<Wall>} */
const wall = record({
  machine: bool(),
  coarse: bool(),
  io: pick(/** @type {const} */ (['none', 'never', 'calls'])),
  pockets: array(bool(), { max: 30 }),
});

function run(/** @type {string} */ script, /** @type {Wall} */ w) {
  const d = { dataset: /** @type {Record<string, string>} */ (w.machine ? { mode: 'machine' } : {}) };
  const pockets = w.pockets.map((inRange) => ({
    inRange, attrs: new Set(['data-far', 'data-skip']),
    removeAttribute(/** @type {string} */ a) { this.attrs.delete(a); },
    toggleAttribute(/** @type {string} */ a, /** @type {boolean} */ on) { if (on) this.attrs.add(a); else this.attrs.delete(a); },
    querySelector: () => null, getBoundingClientRect: () => ({ width: 100 }),
  }));
  /** @type {{ cb: (es: any[]) => void, seen: any[] }[]} */ const observers = [];
  const ctx = /** @type {any} */ ({
    Map, document: { documentElement: d, baseURI: 'https://x/', querySelectorAll: (/** @type {string} */ s) => (s === '.wall > .pocket' ? pockets : []) },
    setTimeout() {}, addEventListener() {}, matchMedia: (/** @type {string} */ q) => ({ matches: q.includes('coarse') && w.coarse }), navigator: {}, devicePixelRatio: 2,
  });
  ctx.self = ctx;
  if (w.io !== 'none') ctx.IntersectionObserver = class { constructor(/** @type {(es: any[]) => void} */ cb) { this.o = { cb, seen: /** @type {any[]} */ ([]) }; observers.push(this.o); } observe(/** @type {any} */ t) { this.o.seen.push(t); } disconnect() {} };
  vm.runInNewContext(script, ctx);
  const atParse = pockets.map((p) => p.attrs.has('data-far') || p.attrs.has('data-skip'));
  const held = 'hold' in d.dataset;
  const o = observers[0];
  if (w.io === 'calls' && o) o.cb(o.seen.map((t) => ({ target: t, isIntersecting: t.inRange, boundingClientRect: { width: 100 } })));
  return { held, atParse, skipped: pockets.map((p) => p.attrs.has('data-skip')) };
}

const right = (/** @type {string} */ script) => (/** @type {Wall} */ w) => {
  const r = run(script, w);
  assert.equal(r.held, false, 'the page is never held');
  const n = w.coarse ? TOUCH_FIRST : FIRST_SCREEN;
  r.atParse.forEach((farOrSkipped, i) => assert.equal(farOrSkipped, i >= n, `pocket ${i} at parse`));
  if (w.io === 'calls') r.skipped.forEach((s, i) => assert.equal(s, !w.pockets[i], `pocket ${i} once observed`));
};

test('the home page sets no hold and the site has no rule that hides it', () => {
  assert.ok(!HOME.includes('dataset.hold') && !HOME.includes('data-hold'), 'Home.astro sets no data-hold');
  assert.ok(!/\[data-hold\]/.test(SITE_CSS), 'the wall styles hide nothing under data-hold');
});

property('the wall is never held, its first screen is near at parse, and the observer skips exactly the far pockets', wall, right(NEAR), { runs: 500 });

test('mutation controls: the property fails on a restored hold and on a first screen left far', () => {
  const start = '(function(d){';
  assert.equal(NEAR.split(start).length, 2, 'NEAR opens once');
  refuted('control: a restored hold', wall, right(NEAR.replace(start, `${start}d.dataset.hold="";`)), { runs: 500 });
  refuted('control: the first screen left far', wall, right(NEAR.replace(/for\(var k=0;k<n&&k<ps\.length;k\+\+\)/, 'for(var k=0;k<0;k++)')), { runs: 500 });
});
