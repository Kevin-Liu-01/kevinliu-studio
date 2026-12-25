#!/usr/bin/env node
// `pnpm build`: every gate of docs/adr/0001-one-build-gate.md, run side by side instead of one after another
// (amendment 2026-12-03). The checks read the source and Astro writes dist/, so they share nothing: lint, the type
// checks, the tests, the lock check and the translation-source check run beside `astro build`, and the build fails
// when any step fails. Order is kept only where a step reads what another writes:
//   - `astro check --noSync` starts once `astro build` has written .astro/ (its "[types] Generated" line, or its end),
//     so the type check never reads a type file Astro is rewriting;
//   - the minifier, lastmod, the release guard and the Release script check follow Astro in turn, and lastmod (which
//     rewrites the checked-in lastmod.json) waits for every gate, as it did when the gates ran first.
// Each step's output prints whole when it ends, under a line with its name, time and result.
// Locally, a build whose inputs (scripts/lib/inputs.mjs: every file git sees, the installed packages, Node and the
// build's variables) and dist/ are what the last green build left is skipped. The star bake runs first, always. Never under CI or VERCEL, or with --force.
//   node scripts/build.mjs [--force]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { inputs, keyOf, distPrint } from './lib/inputs.mjs';
import { bake } from './stars.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const bin = (name) => path.join(ROOT, 'node_modules/.bin', name);
const node = (...args) => [process.execPath, ...args];
// a terminal colour code (Astro colours its log even into a pipe), dropped before a watched line is matched
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/** @typedef {{ name: string, cmd: string[], after?: string[], startOn?: [string, RegExp], env?: Record<string, string> }} Step */
/** @type {Step[]} */
const STEPS = [
  { name: 'astro build', cmd: [bin('astro'), 'build'] },
  { name: 'lint', cmd: [bin('oxlint'), '--deny-warnings', 'src', 'scripts', 'astro.config.mjs'] },
  // the .astro files are checked by @astrojs/check's own command on its own TypeScript 6 (.pnpmfile.cjs): `astro check`
  // refuses a project on TypeScript 7, and the project's tsc (7.1) checks src and the scripts itself
  { name: 'astro check', cmd: [bin('astro-check')], startOn: ['astro build', /\[types\] Generated/] },
  { name: 'tsc src', cmd: [bin('tsc'), '-p', 'tsconfig.json', '--noEmit'], startOn: ['astro build', /\[types\] Generated/] },
  { name: 'tsc scripts', cmd: [bin('tsc'), '-p', 'tsconfig.scripts.json'] },
  // the tests run while Astro writes dist/, so the ones that read dist/ skip it here (KL_DIST=building) and run again
  // over the finished dist/ once it is verified
  { name: 'test', cmd: node('--test', 'scripts/**/*.test.mjs'), env: { KL_DIST: 'building' } },
  { name: 'lock-check', cmd: node('scripts/lock-check.mjs') },
  { name: 'i18n check', cmd: node('scripts/i18n-extract.mjs', '--check') },
  { name: 'minify', cmd: node('scripts/minify-dist.mjs'), after: ['astro build'] },
  { name: 'lastmod', cmd: node('scripts/lastmod.mjs'), after: ['minify', 'lint', 'astro check', 'tsc src', 'tsc scripts', 'test', 'lock-check', 'i18n check'] },
  { name: 'verify-build', cmd: node('scripts/verify-build.mjs'), after: ['lastmod'] },
  { name: 'check-release', cmd: node('scripts/check-release.mjs', 'dist/index.html'), after: ['verify-build'] },
  { name: 'dist tests', cmd: node('--test', 'scripts/sw.prop.test.mjs', 'scripts/cache.prop.test.mjs', 'scripts/cards-filter.test.mjs', 'scripts/cards-grid.test.mjs', 'scripts/card-copy.test.mjs', 'scripts/bake-rule.test.mjs'), after: ['verify-build'] },
];

const t0 = performance.now();
const secs = (t) => ((t - t0) / 1000).toFixed(1);

// the no-op gate. lastmod.json is an input the build itself may rewrite, so it is left out of the comparison that
// decides whether the inputs held still while the build ran (an edit made meanwhile leaves no stamp)
const DIST = path.join(ROOT, 'dist');
const STAMP = path.join(ROOT, 'node_modules/.cache/build/stamp.json');
const OWN = ['lastmod.json'];
// the star bake comes first (scripts/stars.mjs): each card's GitHub star count, read fresh by every build and written
// to src/lib/stars.gen.mjs, so a changed count is a changed input below. STARS=off keeps the last counts (no network)
await bake({ offline: process.env.STARS === 'off' });
const full = Boolean(process.env.CI || process.env.VERCEL || process.argv.includes('--force'));
const before = full ? null : inputs(ROOT);
if (before) {
  /** @type {{ key?: string, dist?: string, at?: string }} */
  let stamp = {};
  try { stamp = JSON.parse(fs.readFileSync(STAMP, 'utf8')); } catch { /* no green build recorded */ }
  if (stamp.key === keyOf(before) && stamp.dist && stamp.dist === distPrint(DIST)) {
    console.log(`build: nothing changed since the green build of ${stamp.at}, dist/ kept (${secs(performance.now())} s; pnpm build --force builds anyway)`);
    process.exit(0);
  }
}
fs.rmSync(STAMP, { force: true });
/** @type {Map<string, Promise<boolean>>} */
const done = new Map();
/** @type {Map<string, (line: string) => void>} */
const watchers = new Map();
let failed = false;

/** @param {Step} s */
function run(s) {
  return new Promise((resolve) => {
    const start = performance.now();
    const out = [];
    const child = spawn(s.cmd[0], s.cmd.slice(1), { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...s.env } });
    let partial = '';
    const take = (/** @type {Buffer} */ b) => {
      out.push(b);
      const watch = watchers.get(s.name);
      if (!watch) return;
      const lines = (partial + b.toString('utf8')).split('\n');
      partial = lines.pop() ?? '';
      lines.forEach((line) => watch(line.replace(ANSI, '')));
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    const end = (/** @type {number | null} */ code, /** @type {string} */ why) => {
      const ok = code === 0;
      if (!ok) failed = true;
      const text = Buffer.concat(out).toString('utf8').replace(/\n*$/, '\n');
      process.stdout.write(`\n── ${s.name}: ${ok ? 'ok' : `FAILED (${why})`} in ${((performance.now() - start) / 1000).toFixed(1)} s, done at ${secs(performance.now())} s\n${text}`);
      resolve(ok);
    };
    child.on('error', (e) => end(null, e.message));
    child.on('close', (code, signal) => end(code, signal ? `signal ${signal}` : `exit ${code}`));
  });
}

// a step starts when everything it follows has passed (and never after a failure), or, with startOn, when the named
// step prints the line, or ends, whichever is first. Steps are set going in list order within one tick, so a watcher
// is in place before the step it watches prints anything
for (const s of STEPS) {
  const go = async () => {
    for (const a of s.after ?? []) {
      const dep = done.get(a);
      if (!dep) throw new Error(`build.mjs: ${s.name} follows ${a}, which is not an earlier step`);
      if (!(await dep)) return false;
    }
    if (s.startOn) {
      const [name, re] = s.startOn;
      const dep = done.get(name);
      if (!dep) throw new Error(`build.mjs: ${s.name} starts on ${name}, which is not an earlier step`);
      /** @type {Promise<void>} */
      const seen = new Promise((resolve) => watchers.set(name, (line) => { if (re.test(line)) resolve(); }));
      await Promise.race([seen, dep]);
    }
    if (failed && s.after) return false;
    return run(s);
  };
  done.set(s.name, go());
}

const results = await Promise.all(done.values());
const bad = results.filter((ok) => !ok).length;
if (results.every(Boolean)) {
  const after = before && inputs(ROOT);
  if (before && after && keyOf(before, OWN) === keyOf(after, OWN)) {
    fs.mkdirSync(path.dirname(STAMP), { recursive: true });
    fs.writeFileSync(STAMP, JSON.stringify({ key: keyOf(after), dist: distPrint(DIST), at: new Date().toISOString() }));
  }
  console.log(`\nbuild: ${STEPS.length} steps pass in ${secs(performance.now())} s`);
} else {
  console.error(`\nbuild: FAILED (${bad} of ${STEPS.length} steps failed or did not run) in ${secs(performance.now())} s`);
  process.exit(1);
}
