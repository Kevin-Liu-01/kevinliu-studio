// The battle's beat (src/duel/pace.js): a machine is fed the gaps it would see, and the picture has to settle on a rate it holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pacer } from '../src/duel/pace.js';
/** Play `secs` on a screen of `hz` where a picture at sharpness 1.75 takes `cost` ms and pixels are most of it. */
function run(/** @type {{ hz: number, cost: number, secs?: number, cap?: number }} */ { hz, cost, secs = 40, cap = 1.75 }) {
  const p = pacer({ cap }), beat = 1000 / hz; let t = 0, last = 0, busy = 0; const gaps = /** @type {number[]} */ ([]); for (let i = 0; i < 40; i++) p.hear(beat);
  while (t < secs * 1000) { t += beat; if (t < busy - 0.01 || !p.due(t)) continue; const gap = t - last; last = t; busy = t + cost * (0.3 + 0.7 * (p.sharp / 1.75) ** 2); p.took(gap); gaps.push(gap); }
  const end = gaps.slice(-200); return { every: p.every, sharp: p.sharp, swing: Math.max(...end) - Math.min(...end), gap: end[100] ?? 0 };
}
test('a fast screen on a fast machine gets every picture at full sharpness', () => { const r = run({ hz: 120, cost: 7 }); assert.deepEqual([r.every, r.sharp], [1, 1.75]); assert.ok(r.swing < 1); });
test('a little over budget: a little less sharp, still 120', () => { const r = run({ hz: 120, cost: 9.4 }); assert.deepEqual([r.every, r.sharp], [1, 1.5]); assert.ok(r.swing < 1); });
test('well over budget: an even 60, sharp again', () => { const r = run({ hz: 120, cost: 13 }); assert.deepEqual([r.every, r.sharp], [2, 1.75]); assert.ok(r.swing < 1 && Math.abs(r.gap - 1000 / 60) < 0.5); });
test('a plain screen: full sharpness if it holds, fewer pixels if it does not', () => { assert.deepEqual([run({ hz: 60, cost: 12 }).every, run({ hz: 60, cost: 12 }).sharp], [1, 1.75]); const slow = run({ hz: 60, cost: 24 }); assert.equal(slow.every, 1); assert.ok(slow.sharp < 1.5 && slow.swing < 1); });
test('it never goes under its floor, and never climbs back', () => { const p = pacer({ cap: 1.75 }); let low = 9; for (let i = 0; i < 4000; i++) { p.took(i < 2000 ? 60 : 16.7); assert.ok(p.sharp <= low); low = p.sharp; } assert.equal(low, 1); });
