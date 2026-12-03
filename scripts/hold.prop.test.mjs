// Home.astro's HOLD under node:vm (bug class C6 in docs/bugs.md): the wall is held hidden (data-hold) until the
// pictures of the cards on screen decode, and 1 s after the script at most, whatever the observer does. Before this
// test the cap ran only once the IntersectionObserver's first callback came, and an observer with nothing to observe
// never calls back, so a wall without pockets would have stayed hidden for good.
// Over generated walls (0 to 4 pockets, each on screen or not, with pictures that decode or never do), views, and
// observers (none, one that never calls back, one that does): before the cap the page is held exactly while an
// on-screen picture is still decoding, and after it the page always shows. Promises are a synchronous stand-in, so
// each case runs to its end inside the property.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { SOUND_WANTED } from '../src/lib/state.mjs';
import { property, int, bool, pick, array, record } from './lib/prop.mjs';
import { refuted } from './lib/mutant.mjs';

const HOME = fs.readFileSync(path.resolve(import.meta.dirname, '../src/views/Home.astro'), 'utf8');
const m = /^const HOLD = (.*);$/m.exec(HOME);
if (!m) throw new Error('no const HOLD in Home.astro');
const HOLD = /** @type {string} */ (new Function('SOUND_WANTED', `return ${m[1]};`)(SOUND_WANTED));

/** a promise that settles synchronously, so a case needs no event loop */
class P {
  /** @param {(res: (v?: any) => void, rej: (e?: any) => void) => void} ex */
  constructor(ex) {
    /** @type {0 | 1 | 2} */ this.s = 0; /** @type {any} */ this.v = undefined; /** @type {(() => void)[]} */ this.cbs = [];
    const settle = (/** @type {1 | 2} */ s) => (/** @type {any} */ v) => { if (this.s) return; this.s = s; this.v = v; this.cbs.splice(0).forEach((f) => f()); };
    ex(settle(1), settle(2));
  }
  /** @param {((v: any) => any) | null} [ok] @param {((e: any) => any) | null} [bad] */
  // oxlint-disable-next-line unicorn/no-thenable -- the stand-in for the page's Promise, which the script calls .then on
  then(ok, bad) {
    return new P((res, rej) => {
      const run = () => { try { if (this.s === 1) res(ok ? ok(this.v) : this.v); else if (bad) res(bad(this.v)); else rej(this.v); } catch (e) { rej(e); } };
      if (this.s) run(); else this.cbs.push(run);
    });
  }
  /** @param {(e: any) => any} f */
  catch(f) { return this.then(null, f); }
  /** @param {P[]} xs */
  static all(xs) { return new P((res) => { let n = xs.length; const out = /** @type {any[]} */ ([]); if (!n) res(out); xs.forEach((x, i) => x.then((v) => { out[i] = v; if (--n === 0) res(out); })); }); }
  /** @param {P[]} xs */
  static race(xs) { return new P((res) => xs.forEach((x) => x.then(res))); }
}

/** @typedef {{ machine: boolean, io: 'none' | 'never' | 'calls', pockets: { on: boolean, pictures: number, decodes: boolean }[] }} Wall */
/** @type {import('./lib/prop.mjs').Gen<Wall>} */
const wall = record({
  machine: bool(),
  io: pick(/** @type {const} */ (['none', 'never', 'calls'])),
  pockets: array(record({ on: bool(), pictures: int(0, 2), decodes: bool() }), { max: 4 }),
});

/** Runs `script` on the wall; returns whether the page is held just before the 1 s cap and just after it. */
function run(/** @type {string} */ script, /** @type {Wall} */ w) {
  const d = { dataset: /** @type {Record<string, string>} */ ({ hold: '', ...(w.machine ? { mode: 'machine' } : {}) }) };
  const pockets = w.pockets.map((p) => ({
    p, attrs: new Set(['data-far', 'data-skip']),
    removeAttribute(/** @type {string} */ a) { this.attrs.delete(a); }, toggleAttribute() {},
    querySelectorAll: () => Array.from({ length: p.pictures }, () => ({ decode: () => new P((res) => { if (p.decodes) res(); }) })),
    querySelector: () => null, getBoundingClientRect: () => ({ width: 100 }),
  }));
  /** @type {{ at: number, f: () => void }[]} */ const timers = [];
  /** @type {{ cb: (es: any[]) => void, seen: any[] }[]} */ const observers = [];
  const ctx = /** @type {any} */ ({
    Promise: P, Map, document: { documentElement: d, baseURI: 'https://x/', querySelectorAll: (/** @type {string} */ s) => (s === '.wall > .pocket' ? pockets : []) },
    setTimeout: (/** @type {() => void} */ f, /** @type {number} */ at = 0) => timers.push({ f, at }),
    addEventListener() {}, matchMedia: () => ({ matches: false }), navigator: {}, devicePixelRatio: 2,
  });
  ctx.self = ctx;
  if (w.io !== 'none') ctx.IntersectionObserver = class { constructor(/** @type {(es: any[]) => void} */ cb) { this.o = { cb, seen: /** @type {any[]} */ ([]) }; observers.push(this.o); } observe(/** @type {any} */ t) { this.o.seen.push(t); } disconnect() {} };
  vm.runInNewContext(script, ctx);
  // the first layout: the first observer reports every pocket it watches, unless it never calls back or watches none
  const first = observers[0];
  if (w.io === 'calls' && first?.seen.length) first.cb(first.seen.map((t) => ({ target: t, boundingClientRect: { width: 100 }, intersectionRect: { height: t.p.on ? 10 : 0 } })));
  const before = 'hold' in d.dataset;
  for (const t of timers.filter((t) => t.at <= 1000)) t.f();
  return { before, after: 'hold' in d.dataset };
}

/** held before the cap exactly while an on-screen picture decodes; never held after it */
const holdsRight = (/** @type {string} */ script) => (/** @type {Wall} */ w) => {
  const r = run(script, w);
  const waits = !w.machine && w.io !== 'none' && (w.io === 'never' || !w.pockets.length || w.pockets.some((p) => p.on && p.pictures > 0 && !p.decodes));
  assert.equal(r.before, waits, 'held before the cap');
  assert.equal(r.after, false, 'held after the cap');
};

property('the wall shows once its pictures decode, and after 1 s whatever the observer does', wall, holdsRight(HOLD), { runs: 500 });

// the planted change is the script before this test: the cap starts only in the observer's first callback
test('mutation control: the hold property fails on the planted change', () => {
  const cap = 'setTimeout(show,1000);', wait = 'Promise.all(imgs).then(show)';
  for (const s of [cap, wait]) assert.equal(HOLD.split(s).length, 2, `HOLD has ${s} once`);
  const late = HOLD.replace(cap, '').replace(wait, `${cap}${wait}`);
  refuted('the wall shows once its pictures decode, and after 1 s whatever the observer does (control: cap waits on the observer)', wall, holdsRight(late), { runs: 500 });
});
