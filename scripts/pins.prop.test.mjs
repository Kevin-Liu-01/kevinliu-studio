// Invariant Y1: sync.lock.json's pins and head are scripts/sync.mjs PIN. lock-check reads both, so a hand edit of PIN
// (or of the lock's pins) without a sync fails the build at once instead of at the next sync. The real repo holds it;
// in a scratch copy of sync.mjs and the lock, any generated edit of one pin, the head, or a stage's name is caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lockProblems } from './lock-check.mjs';
import { property, int, pick, record, string } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SYNC = fs.readFileSync(path.join(ROOT, 'scripts/sync.mjs'), 'utf8');
const LOCK = JSON.parse(fs.readFileSync(path.join(ROOT, 'sync.lock.json'), 'utf8'));
const pinProblems = (problems) => problems.filter((p) => p.startsWith('sync.lock.json: pins'));

// a scratch repo: the real sync.mjs and the lock's pins and head, with no synced files (the real repo's files are
// lock-check's own job in pnpm build; hashing them here would cost the suite 0.4 s)
const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pins-prop-'));
test.after(() => fs.rmSync(repo, { recursive: true, force: true }));
fs.mkdirSync(path.join(repo, 'scripts'));
const scratch = ({ sync = SYNC, lock = { ...LOCK, stages: {} } } = {}) => {
  fs.writeFileSync(path.join(repo, 'scripts/sync.mjs'), sync);
  fs.writeFileSync(path.join(repo, 'sync.lock.json'), JSON.stringify(lock));
};
test('the lock\'s pins and head are scripts/sync.mjs PIN', () => {
  assert.ok(/^const PIN = \{[^}]*\};$/m.test(SYNC), 'sync.mjs declares PIN on one line');
  scratch();
  assert.deepEqual(lockProblems(repo).problems, []);
});
const STAGES = Object.keys(LOCK.pins);
const editCase = record({ where: pick(['PIN', 'lock pins', 'lock head', 'PIN stage name']), stage: int(0, STAGES.length - 1), sha: string('0123456789abcdef', { min: 8, max: 8 }) });
const catches = (problemsF) => ({ where, stage, sha }) => {
  const name = STAGES[stage], was = LOCK.pins[name];
  const to = sha === was ? sha.replace(/^./, (c) => (c === '0' ? '1' : '0')) : sha;
  if (where === 'PIN') scratch({ sync: SYNC.replace(`${name}: '${was}'`, `${name}: '${to}'`) });
  else if (where === 'PIN stage name') scratch({ sync: SYNC.replace(`${name}: '${was}'`, `${name}x: '${was}'`) });
  else if (where === 'lock pins') scratch({ lock: { ...LOCK, stages: {}, pins: { ...LOCK.pins, [name]: to } } });
  else scratch({ lock: { ...LOCK, stages: {}, head: LOCK.head.replace(was, to) } });
  if (!pinProblems(problemsF(repo).problems).length) throw new Error(`${where} ${name} -> ${to}: lock-check passed`);
  return true;
};
property('a hand edit of PIN, the lock\'s pins or its head fails lock-check', editCase, catches(lockProblems));

test('mutation control: the pin property fails on a lock-check that reads only the head', async () => {
  const headOnly = await mutant(path.join(import.meta.dirname, 'lock-check.mjs'), ['JSON.stringify(lock.pins) !== JSON.stringify(pin) || ', '']);
  refuted('a hand edit of PIN, the lock\'s pins or its head fails lock-check (control: head only)', editCase, catches(headOnly.lockProblems));
});
