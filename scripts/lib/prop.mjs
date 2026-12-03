// Seeded property tests for node:test, with no dependency. A generator is a function of `d`, where `d(n)` draws an
// integer in [0, n). forAll records every draw, so shrinking works on the draw list (delete runs of draws, lower each
// toward 0) and every generator, map and oneOf included, shrinks for free: ints go to their low end, arrays and
// strings lose elements, picks move to the list's first entry.
//
// Seeds: each test's default seed is a hash of its name, so `pnpm test` is the same on every run. A test runs its own
// `runs` count (200 when it names none); PROP_RUNS raises every count to at least that many and never lowers a test's
// own, so `PROP_RUNS=200` is plain `pnpm test`. PROP_SEED overrides every seed, and with it PROP_RUNS is exact: case i
// runs on seed + i, so a failure's printed seed with PROP_RUNS=1 replays exactly that case. A property fails when it
// throws or returns false. Properties are synchronous.
import test from 'node:test';
import { inspect } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** sfc32, seeded from one 32-bit integer. @param {number} seed @returns {() => number} a uint32 per call */
export function rng(seed) {
  let a = 0x9e3779b9, b = 0x243f6a88, c = 0xb7e15162, d = seed >>> 0;
  const next = () => {
    d = (d + 1) | 0;
    const t = (((a + b) | 0) + d) | 0;
    a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 15; i++) next();
  return next;
}
/** FNV-1a: the default seed of a test, from its name. @param {string} s */
export const hash = (s) => [...s].reduce((h, ch) => Math.imul(h ^ (ch.codePointAt(0) ?? 0), 0x01000193) >>> 0, 0x811c9dc5);

/** @template T @typedef {(d: (n: number) => number) => T} Gen */
/** @param {number} lo @param {number} hi inclusive; hi - lo < 2^32 @returns {Gen<number>} */
export const int = (lo, hi) => (d) => lo + d(hi - lo + 1);
/** @returns {Gen<boolean>} */
export const bool = () => (d) => d(2) === 1;
/** @template T @param {readonly T[]} xs @returns {Gen<T>} */
export const pick = (xs) => (d) => xs[d(xs.length)];
/** @template T @param {...Gen<T>} gs @returns {Gen<T>} */
export const oneOf = (...gs) => (d) => gs[d(gs.length)](d);
/** @template T, U @param {Gen<T>} g @param {(v: T) => U} f @returns {Gen<U>} */
export const map = (g, f) => (d) => f(g(d));
/** Each element past `min` costs a "more" draw (7 in 8), so deleting a draw pair drops an element.
 * @template T @param {Gen<T>} g @returns {Gen<T[]>} */
export const array = (g, { min = 0, max = 24 } = {}) => (d) => {
  const out = [];
  while (out.length < min || (out.length < max && d(8) !== 0)) out.push(g(d));
  return out;
};
/** @param {string} alphabet @returns {Gen<string>} */
export const string = (alphabet, opts = {}) => map(array(pick([...alphabet]), opts), (cs) => cs.join(''));
/** @template {Record<string, Gen<any>>} R @param {R} gs @returns {Gen<{ [K in keyof R]: ReturnType<R[K]> }>} */
export const record = (gs) => (d) => /** @type {any} */ (Object.fromEntries(Object.entries(gs).map(([k, g]) => [k, g(d)])));

/** Replays `draws` (then 0s); returns the value and the draws it used. @param {Gen<any>} gen @param {number[]} draws */
function replay(gen, draws) {
  const used = [];
  const value = gen((n) => { const v = Math.min(draws[used.length] ?? 0, n - 1); used.push(v); return v; });
  return { value, used };
}
/** @param {(v: any) => unknown} prop @param {any} v @returns {string | null} why it failed, or null */
function check(prop, v) {
  try { return prop(v) === false ? 'returned false' : null; } catch (e) { return e instanceof Error ? e.message : String(e); }
}
/** Shortlex: fewer draws, or as many and lower at the first difference. Only a smaller case counts as a shrink step. */
const smaller = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
  if (a.length !== b.length) return a.length < b.length;
  const i = a.findIndex((v, k) => v !== b[k]);
  return i >= 0 && a[i] < b[i];
};
/** The first test file on the stack, as the replay command's path. */
const caller = () => {
  const here = fileURLToPath(import.meta.url);
  for (const m of (new Error().stack ?? '').matchAll(/file:\/\/[^\s)]+?(?=:\d+:\d+)/g)) {
    const f = fileURLToPath(m[0]);
    if (f !== here) return path.relative(process.cwd(), f);
  }
  return '<file>';
};

/**
 * Runs `prop` on generated cases; on a failure, shrinks it and throws with the seed, the shrunk case and the replay.
 * @template T @param {string} name the test's name @param {Gen<T>} gen @param {(v: T) => unknown} prop
 * @param {{ runs?: number, seed?: number, file?: string, shrink?: boolean }} [opts] `shrink: false` reports the first
 * failing case as found (a mutation control only needs to know that one fails)
 */
export function forAll(name, gen, prop, opts = {}) {
  const env = process.env;
  const asked = Number(env.PROP_RUNS) || 0;
  const runs = env.PROP_SEED && asked ? asked : Math.max(asked, opts.runs ?? 0) || 200;
  const base = Number(env.PROP_SEED || (opts.seed ?? hash(name))) >>> 0;
  for (let i = 0; i < runs; i++) {
    const seed = (base + i) >>> 0, next = rng(seed), draws = [];
    const value = gen((n) => { const v = next() % n; draws.push(v); return v; });
    const error = check(prop, value);
    if (error === null) continue;
    let best = { draws, value, error }, steps = 0, tries = 0;
    const attempt = (/** @type {number[]} */ cand) => {
      if (steps >= 500 || ++tries > 20000) return false;
      const r = replay(gen, cand);
      if (!smaller(r.used, best.draws)) return false;
      const e = check(prop, r.value);
      if (e === null) return false;
      best = { draws: r.used, value: r.value, error: e }; steps++;
      return true;
    };
    for (let improved = opts.shrink !== false; improved && steps < 500 && tries <= 20000;) {
      improved = false;
      for (const size of [8, 4, 2, 1])
        for (let at = best.draws.length - size; at >= 0; at--)
          if (attempt([...best.draws.slice(0, at), ...best.draws.slice(at + size)])) improved = true;
      for (let at = 0; at < best.draws.length; at++)
        for (let lo = 0, hi = best.draws[at]; lo < hi;) {
          const mid = (lo + hi) >>> 1, cand = best.draws.slice();
          cand[at] = mid;
          if (attempt(cand)) { improved = true; hi = Math.min(mid, best.draws[at] ?? 0); } else lo = mid + 1;
        }
    }
    const show = (/** @type {unknown} */ v) => inspect(v, { depth: 8, compact: true, breakLength: Infinity, maxArrayLength: 200, maxStringLength: 2000 });
    const quote = (/** @type {string} */ s) => `'${s.replaceAll("'", `'\\''`)}'`;
    const pattern = '^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$';
    throw new Error([
      `property "${name}" failed on case ${i + 1} of ${runs}`,
      `  seed: ${seed}`,
      `  shrunk (${steps} steps): ${show(best.value)}`,
      `  shrunk error: ${best.error}`,
      `  original: ${show(value)}`,
      `  replay: PROP_SEED=${seed} PROP_RUNS=1 node --test --test-name-pattern=${quote(pattern)} ${opts.file ?? caller()}`,
    ].join('\n'));
  }
}

/**
 * A node:test test named as the property, so the printed replay pattern selects it; the file is read at registration.
 * @template T @param {string} name @param {Gen<T>} gen @param {(v: T) => unknown} prop @param {{ runs?: number, seed?: number }} [opts]
 */
export function property(name, gen, prop, opts = {}) {
  const file = caller();
  test(name, () => forAll(name, gen, prop, { file, ...opts }));
}
