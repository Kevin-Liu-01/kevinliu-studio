// Compares two load.mjs runs route by route: the median of each metric in both, and whether they agree within a
// tolerance (docs/performance.md, "The perf harness"). Use it to show a measurement repeats before trusting a change.
//   node scripts/perf/compare.mjs <a.jsonl> <b.jsonl> [--keys=fcp,lcp,live] [--tol=0.10]
// Exit 1 when any median differs by more than the tolerance of the smaller one.
import fs from 'node:fs';
import { median, arg } from './lib.mjs';

const [A, B] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const KEYS = arg('keys', 'fcp,lcp,live').split(','), TOL = +arg('tol', 0.1);
const read = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => !r.err);
const a = read(A), b = read(B);
let bad = 0;
console.log(['route', 'metric', 'n', 'median a', 'median b', 'diff'].join('\t'));
for (const route of new Set(a.map((r) => r.route))) {
  for (const k of KEYS) {
    const ma = median(a.filter((r) => r.route === route).map((r) => r[k])), mb = median(b.filter((r) => r.route === route).map((r) => r[k]));
    if (ma == null || mb == null) continue;
    const diff = Math.abs(ma - mb) / Math.min(ma, mb);
    if (diff > TOL) bad++;
    console.log([route, k, `${a.filter((r) => r.route === route).length}/${b.filter((r) => r.route === route).length}`, Math.round(ma), Math.round(mb), `${(diff * 100).toFixed(1)}%${diff > TOL ? ' OVER' : ''}`].join('\t'));
  }
}
console.log(bad ? `${bad} medians differ by more than ${TOL * 100}%` : `every median within ${TOL * 100}%`);
process.exitCode = bad ? 1 : 0;
