// Properties of the signature's pen geometry (src/lib/pen.ts; bug class C24, B101 = 18e8a39): for the real kl mark and
// for generated M/L/Z outlines and fractions 0 <= a <= b <= 1, the pen line is finite with widths in (0, 6]; penRuns
// covers exactly the polyline from a to b (total run length equal to the polyline's, 1e-6) with no run under MIN units
// but the last; and passOffsets gives every run keyframe offsets 0 <= u0 <= u1 <= r0 <= r1 <= 1, in writing order,
// ending at 1. Each has a mutation control that must fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { penLine, penRuns, passOffsets } from '../src/lib/pen.ts';
import { property, int, pick, oneOf, map, array, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const MIN = 4;
const KL = /** @type {string} */ (/ d="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, 'public/favicon.svg'), 'utf8'))?.[1]);

/** @param {{ x: number, y: number, w: number }[]} line @param {number} a @param {number} b */
const span = (line, a, b) => {
  const i0 = Math.round(a * (line.length - 1)), i1 = Math.round(b * (line.length - 1));
  let len = 0;
  for (let i = Math.max(1, i0 + 1); i <= i1; i++) len += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
  return { steps: Math.max(0, i1 - Math.max(0, i0)), len };
};
const coversSpan = (runsF) => ({ line, a, b }) => {
  const runs = runsF(line, a, b), want = span(line, a, b);
  const len = runs.reduce((s, r) => s + r.len, 0), steps = runs.reduce((s, r) => s + (r.d.match(/L/g)?.length ?? 0), 0);
  if (Math.abs(len - want.len) > 1e-6 * Math.max(1, want.len)) throw new Error(`runs total ${len}, the polyline ${want.len}`);
  if (steps !== want.steps) throw new Error(`runs draw ${steps} steps, the polyline has ${want.steps}`);
  runs.forEach((r, i) => {
    if (!/^M-?\d+\.\d -?\d+\.\d(L-?\d+\.\d -?\d+\.\d)+$/.test(r.d)) throw new Error(`run ${i}: path ${r.d.slice(0, 40)}`);
    if (i < runs.length - 1 && r.len < MIN) throw new Error(`run ${i} of ${runs.length} is ${r.len.toFixed(2)} units, under ${MIN}`);
    if (!(r.w > 0 && Number.isFinite(r.w))) throw new Error(`run ${i}: width ${r.w}`);
  });
  return true;
};
const ordered = (offsetsF) => ({ lens, undraw, redraw }) => {
  const os = offsetsF(lens, (/** @type {number} */ l) => l, undraw, redraw);
  /** @type {(typeof os)[number] | null} */
  let prev = null;
  for (const [i, o] of os.entries()) {
    const ks = [0, o.u0, o.u1, o.r0, o.r1, 1];
    if (ks.some((k, j) => !(k >= 0 && k <= 1) || (j && k < ks[j - 1]))) throw new Error(`run ${i}: keyframe offsets ${ks.join(', ')} are not in order inside [0, 1]`);
    if (prev && (o.u0 !== prev.u1 || o.r0 !== prev.r1)) throw new Error(`run ${i} does not start where run ${i - 1} ends`);
    prev = o;
  }
  const last = os.at(-1);
  if (last && Math.abs(last.r1 - 1) > 1e-9) throw new Error(`the last run ends at ${last.r1}, not 1`);
  return true;
};

// the real mark: its pen line, and runs and offsets for fractions on a grid
const REAL = penLine(KL);
test('the kl mark: the pen line is finite, every span is covered, every pass is in order', () => {
  assert.ok(REAL.length > 50, `${REAL.length} pen points`);
  for (const p of REAL) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && p.w > 0 && p.w <= 6, JSON.stringify(p));
  for (let a = 0; a <= 20; a++) for (let b = a; b <= 20; b++) coversSpan(penRuns)({ line: REAL, a: a / 20, b: b / 20 });
  ordered(passOffsets)({ lens: penRuns(REAL).map((r) => r.len), undraw: 700, redraw: 900 });
});

// generated outlines: a closed polygon of 3 to 16 points on a 0..120 grid, written as M x y L x y ... Z
const outline = map(array(record({ x: int(0, 120), y: int(0, 120) }), { min: 3, max: 16 }), (ps) => `M${ps.map((p) => `${p.x} ${p.y}`).join('L')}Z`);
const fraction = map(int(0, 1000), (n) => n / 1000);
const outlineCase = map(record({ d: outline, a: fraction, b: fraction }), ({ d, a, b }) => ({ d, a: Math.min(a, b), b: Math.max(a, b) }));
property('pen lines of generated outlines are finite, and their runs cover the span', outlineCase, ({ d, a, b }) => {
  const line = penLine(d);
  for (const p of line) if (!(Number.isFinite(p.x) && Number.isFinite(p.y) && p.w > 0 && p.w <= 6)) throw new Error(`pen point ${JSON.stringify(p)}`);
  return coversSpan(penRuns)({ line, a, b });
});
// generated pen lines (any points and widths) cover the span too: penRuns does not need a real outline
// a walk of short steps (as the real line's 1.5-unit samples are) with long jumps now and then, and widths that change
const step = record({ dx: map(int(-30, 30), (n) => n / 10), dy: map(int(-30, 30), (n) => n / 10), jump: int(0, 9), w: map(int(3, 60), (n) => n / 10) });
const walk = map(array(step, { max: 40 }), (steps) => {
  let x = 0, y = 0;
  return steps.map(({ dx, dy, jump, w }) => { x += jump ? dx : dx * 40; y += jump ? dy : dy * 40; return { x, y, w }; });
});
const lineCase = map(record({ line: walk, a: fraction, b: fraction }), ({ line, a, b }) => ({ line, a: Math.min(a, b), b: Math.max(a, b) }));
property('penRuns covers any span of any pen line, with no short run but the last', lineCase, coversSpan(penRuns), { runs: 1000 });
// lengths of every scale, many of them, which is where summed fractions overshoot 1
const lens = array(oneOf(map(int(1, 1000), (n) => n / 7), map(int(1, 9), (n) => n * 1e-3 / 3), map(int(1, 50), (n) => n / 3)), { min: 1, max: 60 });
const passCase = record({ lens, undraw: pick([700, 1, 1000, 333]), redraw: pick([900, 1, 2000, 777]) });
property('every run of a pass has its keyframe offsets in order, and the pass ends at 1', passCase, ordered(passOffsets), { runs: 1000 });

test('mutation controls: every pen property fails on its planted change', async () => {
  const PEN = path.join(ROOT, 'src/lib/pen.ts');
  // short runs never merged (the WebKit round-cap dots 18e8a39 fixed)
  const noMerge = await mutant(PEN, ['if (run && run.w !== w && run.len < MIN)', 'if (run && run.w !== w && run.len < 0)']);
  refuted('penRuns covers any span of any pen line, with no short run but the last (control: short runs kept)', lineCase, coversSpan(noMerge.penRuns), { runs: 1000 });
  // the first step of each span dropped
  const offByOne = await mutant(PEN, ['for (let i = i0 + 1; i <= i1; i++)', 'for (let i = i0 + 2; i <= i1; i++)']);
  refuted('penRuns covers any span of any pen line (control: first step dropped)', lineCase, coversSpan(offByOne.penRuns), { runs: 1000 });
  // 18e8a39 reverted: summed fractions unclamped
  const unclamped = await mutant(PEN, ['const end = Math.min(1, at + lenOf(item) / total);', 'const end = at + lenOf(item) / total;']);
  refuted('every run of a pass has its keyframe offsets in order (control: unclamped)', passCase, ordered(unclamped.passOffsets), { runs: 1000 });
});
