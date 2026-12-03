// The no-op gate's key (lib/inputs.mjs) moves with every file git sees and with nothing it ignores, and dist/'s print
// moves with any edit there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inputs, keyOf, distPrint } from './inputs.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'inputs-'));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); };
const git = (...a) => execFileSync('git', ['-c', 'commit.gpgsign=false', ...a], { cwd: root, stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
const key = () => { const m = inputs(root); assert.ok(m); return keyOf(m); };

test('every file git sees moves the key, and an ignored one does not', () => {
  git('init', '-q');
  w('.gitignore', 'dist/\nnode_modules/\n');
  w('src/a.ts', 'one');
  git('add', '-A');
  git('commit', '-qm', 'x');
  const k0 = key();
  assert.equal(key(), k0, 'the same tree, the same key');
  w('src/a.ts', 'two');
  const k1 = key();
  assert.notEqual(k1, k0, 'an edit to a tracked file');
  git('add', 'src/a.ts');
  assert.equal(key(), k1, 'staging the edit changes nothing the build reads');
  w('src/a.ts', 'one');
  assert.equal(key(), k0, 'undoing it gives the first key back');
  w('src/new.ts', 'x');
  assert.notEqual(key(), k0, 'an untracked file');
  fs.rmSync(path.join(root, 'src/new.ts'));
  fs.rmSync(path.join(root, 'src/a.ts'));
  assert.notEqual(key(), k0, 'a deleted file');
  w('src/a.ts', 'one');
  w('dist/x.html', 'built');
  w('node_modules/y/index.js', 'dep');
  assert.equal(key(), k0, 'ignored files are not inputs');
  w('node_modules/.pnpm/lock.yaml', 'packages: {}');
  assert.notEqual(key(), k0, 'but the installed packages are');
  fs.rmSync(path.join(root, 'node_modules'), { recursive: true });
  w('.env.local', 'A=1');
  assert.notEqual(key(), k0, 'and the root .env files');
  fs.rmSync(path.join(root, '.env.local'));
  process.env.PROP_RUNS = '7';
  try { assert.notEqual(key(), k0, 'and the variables the build reads'); } finally { delete process.env.PROP_RUNS; }
  assert.equal(keyOf(/** @type {Map<string, string>} */ (inputs(root)), ['src/a.ts']), keyOf(new Map([...(inputs(root) ?? [])].filter(([p]) => p !== 'src/a.ts'))));
});

test('dist/ is printed by its files, and no dist/ is null', () => {
  const dist = path.join(root, 'dist');
  w('dist/x.html', 'built');
  const p0 = distPrint(dist);
  assert.equal(distPrint(dist), p0);
  w('dist/x.html', 'built!');
  assert.notEqual(distPrint(dist), p0, 'an edited file');
  fs.utimesSync(path.join(dist, 'x.html'), new Date(0), new Date(0));
  const p1 = distPrint(dist);
  fs.utimesSync(path.join(dist, 'x.html'), new Date(), new Date());
  assert.notEqual(distPrint(dist), p1, 'a touched file');
  fs.rmSync(dist, { recursive: true });
  assert.equal(distPrint(dist), null);
  assert.equal(inputs(path.join(os.tmpdir(), 'no-such-tree-' + process.pid)), null, 'no work tree, no key');
});
