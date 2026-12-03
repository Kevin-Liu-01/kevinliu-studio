// The property harness tests itself: the generator is stable, shrinking finds the smallest case, and a planted failure
// prints its seed, its shrunk case and a replay command that reproduces it. These pin exact seeds and cases, so they
// ignore PROP_SEED and PROP_RUNS (which would otherwise apply to every property in this process).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { rng, hash, forAll, int, pick, oneOf, map, array, string, record } from './prop.mjs';

delete process.env.PROP_SEED;
delete process.env.PROP_RUNS;
const ROOT = path.resolve(import.meta.dirname, '../..');
const FIXTURE = 'scripts/lib/prop.fixture.mjs';
/** @param {() => void} f */
const failure = (f) => {
  try { f(); } catch (e) { return e instanceof Error ? e.message : String(e); }
  assert.fail('the property did not fail');
};
/** Runs the planted fixture in its own process, with `env` added and the caller's PROP_* removed. */
const runFixture = (/** @type {Record<string, string>} */ env = {}, /** @type {string[]} */ args = []) => {
  const rest = { ...process.env };
  for (const k of ['PROP_SEED', 'PROP_RUNS', 'NODE_TEST_CONTEXT']) delete rest[k]; // NODE_TEST_CONTEXT makes it a sub-runner
  try {
    execFileSync(process.execPath, ['--test', ...args, FIXTURE], { cwd: ROOT, env: { ...rest, ...env }, encoding: 'utf8', stdio: 'pipe' });
  } catch (e) {
    const out = /** @type {{ status: number, stdout: string }} */ (e);
    return { status: out.status, out: out.stdout.replace(/\(\d+(\.\d+)?ms\)|duration_ms [\d.]+/g, '') };
  }
  assert.fail('the planted property passed');
};

test('sfc32 and the name hash are fixed, so every default seed means the same cases on every machine', () => {
  const next = rng(1);
  assert.deepEqual([next(), next(), next()], [4211584103, 2815966088, 4104533337]);
  assert.equal(hash('planted: no element reaches 990'), 3085235367);
  assert.notDeepEqual([rng(1)()], [rng(2)()]);
});

test('shrinking reaches the smallest failing case for ints, strings, records, map and oneOf', () => {
  const m = (/** @type {string} */ s) => s.split('\n').find((l) => l.includes('shrunk ('))?.replace(/^.*\): /, '');
  assert.equal(m(failure(() => forAll('int', int(10, 100000), (x) => x < 777, { runs: 500 }))), '777');
  assert.equal(m(failure(() => forAll('string', string('abcxyz'), (s) => !s.includes('y')))), "'y'");
  assert.equal(m(failure(() => forAll('pair', record({ a: int(0, 50), b: pick(['p', 'q', 'r']) }), (v) => v.a < 7 || v.b !== 'r'))), "{ a: 7, b: 'r' }");
  assert.equal(m(failure(() => forAll('mapped', map(array(int(0, 9)), (xs) => xs.length), (n) => n < 3))), '3');
  assert.equal(m(failure(() => forAll('either', oneOf(int(0, 5), map(int(0, 5), (x) => -x)), (x) => x > -2))), '-2');
  assert.match(failure(() => forAll('throws', int(0, 9), (x) => { if (x > 4) throw new Error(`too big: ${x}`); })), /shrunk error: too big: 5\n/);
});

test('a passing property passes, and PROP_RUNS sets how many cases run', () => {
  let n = 0;
  forAll('counts', int(0, 9), () => { n++; });
  assert.equal(n, 200);
  n = 0;
  process.env.PROP_RUNS = '37';
  try { forAll('counts', int(0, 9), () => { n++; }); } finally { delete process.env.PROP_RUNS; }
  assert.equal(n, 37);
});

test('PROP_RUNS never lowers a test\'s own count, and with PROP_SEED it is exact', () => {
  let n = 0;
  forAll('own', int(0, 9), () => { n++; }, { runs: 500 });
  assert.equal(n, 500);
  n = 0;
  process.env.PROP_RUNS = '200';
  try { forAll('own', int(0, 9), () => { n++; }, { runs: 500 }); } finally { delete process.env.PROP_RUNS; }
  assert.equal(n, 500, 'PROP_RUNS=200 is plain pnpm test');
  n = 0;
  process.env.PROP_RUNS = '700';
  try { forAll('own', int(0, 9), () => { n++; }, { runs: 500 }); } finally { delete process.env.PROP_RUNS; }
  assert.equal(n, 700);
  n = 0;
  process.env.PROP_RUNS = '3';
  process.env.PROP_SEED = '5';
  try { forAll('own', int(0, 9), () => { n++; }, { runs: 500 }); } finally { delete process.env.PROP_RUNS; delete process.env.PROP_SEED; }
  assert.equal(n, 3, 'a replay runs exactly the cases it asks for');
});

test('one seed prints one failure, word for word, and the printed seed replays it as case 1', () => {
  const p = (/** @type {number[]} */ xs) => xs.every((x) => x < 990);
  const a = failure(() => forAll('same', array(int(0, 1000)), p, { file: FIXTURE }));
  assert.equal(failure(() => forAll('same', array(int(0, 1000)), p, { file: FIXTURE })), a);
  const seed = a.match(/seed: (\d+)/)?.[1];
  process.env.PROP_SEED = String(seed);
  process.env.PROP_RUNS = '1';
  let b;
  try { b = failure(() => forAll('same', array(int(0, 1000)), p, { file: FIXTURE })); } finally { delete process.env.PROP_SEED; delete process.env.PROP_RUNS; }
  assert.equal(b.replace(/case \d+ of \d+/, ''), a.replace(/case \d+ of \d+/, ''));
  assert.match(b, /case 1 of 1/);
});

test('the planted failure prints the seed, the shrunk case and a replay command that reproduces it', () => {
  const first = runFixture();
  assert.equal(first.status, 1);
  assert.match(first.out, /failed on case 5 of 200\n\s+seed: 3085235371\n\s+shrunk \(\d+ steps\): \[ 990 \]\n/);
  assert.deepEqual(runFixture(), first, 'two runs with one seed print the same output');
  const replay = first.out.match(/replay: PROP_SEED=(\d+) PROP_RUNS=1 node --test --test-name-pattern='([^']+)' (\S+)/);
  assert.ok(replay, 'the failure names its replay command');
  assert.equal(replay[3], FIXTURE);
  const again = runFixture({ PROP_SEED: replay[1], PROP_RUNS: '1' }, [`--test-name-pattern=${replay[2]}`]);
  assert.match(again.out, /failed on case 1 of 1\n\s+seed: 3085235371\n\s+shrunk \(\d+ steps\): \[ 990 \]\n/);
});
