// The release guard's memo (lib/memo.mjs) only ever returns what the same code made from the same bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { memo, fingerprint, sha256 } from './memo.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'memo-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

test('a value comes back only under its own key and fingerprint', () => {
  const file = path.join(dir, 'm.json');
  let made = 0;
  const make = () => { made++; return ['hit']; };
  const a = memo(file, 'p1');
  assert.deepEqual(a.get(`x\0${sha256('one')}`, make), ['hit']);
  a.save();
  const b = memo(file, 'p1');
  assert.deepEqual(b.get(`x\0${sha256('one')}`, () => assert.fail('remembered')), ['hit']);
  b.get(`x\0${sha256('two')}`, make);
  assert.equal(made, 2, 'other bytes are worked out');
  assert.equal(b.hits, 1);
  assert.equal(b.misses, 1);
  b.save();
  const c = memo(file, 'p2');
  c.get(`x\0${sha256('one')}`, make);
  assert.equal(made, 3, 'another fingerprint is worked out again');
});

test('a memo keeps only what its last run used, and a broken file is no memo', () => {
  const file = path.join(dir, 'k.json');
  const a = memo(file, 'p');
  a.get('old', () => 1);
  a.save();
  const b = memo(file, 'p');
  b.get('new', () => 2);
  b.save();
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).entries, { new: 2 });
  fs.writeFileSync(file, '{not json');
  assert.equal(memo(file, 'p').get('new', () => 3), 3);
});

test('the fingerprint follows every relative import, static and dynamic', () => {
  const w = (f, s) => fs.writeFileSync(path.join(dir, f), s);
  w('a.mjs', "import { b } from './b.mjs';\nexport const a = () => import('./c.mjs');\n");
  w('b.mjs', "export { c } from './c.mjs';\nexport const b = 1;\n");
  w('c.mjs', 'export const c = 1;\n');
  const before = fingerprint([path.join(dir, 'a.mjs')]);
  assert.equal(fingerprint([path.join(dir, 'a.mjs')]), before);
  w('c.mjs', 'export const c = 2;\n');
  assert.notEqual(fingerprint([path.join(dir, 'a.mjs')]), before, 'a module two imports away changed');
});
