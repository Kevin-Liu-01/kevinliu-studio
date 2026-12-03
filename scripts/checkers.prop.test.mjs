// Checks that cannot pass vacuously (bug class C22 in docs/bugs.md): each build checker passes on a clean input and
// fails on every planted mutation.
// - lock-check (scripts/lock-check.mjs lockProblems) over a scratch repo with generated synced files: clean passes,
//   and any one generated change (a flipped byte, a file deleted, a stray file, a length that no longer matches, a lock
//   key outside the synced folders) is named;
// - check-release (scripts/check-release.mjs) on a page carrying Release.astro's script: clean passes, and each planted
//   change to the script fails it.
// verify-build needs a built dist; its controls are scripts/controls.mjs, run after a build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lockProblems, SYNCED } from './lock-check.mjs';
import { OTHER } from '../src/i18n/locales.mjs';
import { property, int, pick, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const sha = (b) => createHash('sha256').update(b).digest('hex');

// ---- lock-check: a scratch repo of 24 synced files across the six folders, and its lock
const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-prop-'));
test.after(() => fs.rmSync(repo, { recursive: true, force: true }));
const FILES = Array.from({ length: 24 }, (_, i) => `${SYNCED[i % SYNCED.length]}/${['', 'media/', 'a/b/'][i % 3]}f${i}.${['js', 'css', 'webp', 'json'][i % 4]}`);
const write = (rel, buf) => { fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true }); fs.writeFileSync(path.join(repo, rel), buf); };
const list = {};
FILES.forEach((rel, i) => {
  const buf = Buffer.from(`file ${i} `.repeat(1 + i));
  write(rel, buf);
  list[rel] = { bytes: buf.length, sha256: sha(buf) };
});
// the sync's PIN, which the lock's pins and head must equal (lock-check reads scripts/sync.mjs)
write('scripts/sync.mjs', "const PIN = { cards: 'aaaa1111', battle: 'bbbb2222' };\n");
const LOCK = { rounds: 'x', head: 'aaaa1111 + bbbb2222', pins: { cards: 'aaaa1111', battle: 'bbbb2222' }, synced: null, stages: { cards: { list: Object.fromEntries(Object.entries(list).slice(0, 12)) }, battle: { list: Object.fromEntries(Object.entries(list).slice(12)) } } };
const writeLock = (lock) => fs.writeFileSync(path.join(repo, 'sync.lock.json'), JSON.stringify(lock));
writeLock(LOCK);

test('lock-check passes the scratch repo as written', () => assert.deepEqual(lockProblems(repo), { problems: [], listed: 24 }));
const change = record({ kind: pick(['flip', 'delete', 'stray', 'bytes', 'unsafe', 'truncate']), k: int(0, 23), at: int(0, 4095), bit: int(0, 7), dir: int(0, SYNCED.length - 1) });
/** applies one change to the scratch repo, runs the check, restores the repo; the check must name the change */
const namesChange = (problemsF) => ({ kind, k, at, bit, dir }) => {
  const rel = FILES[k], abs = path.join(repo, rel), before = fs.readFileSync(abs);
  let want = rel;
  try {
    if (kind === 'flip') { const b = Buffer.from(before); b[at % b.length] ^= 1 << bit; fs.writeFileSync(abs, b); }
    else if (kind === 'truncate') fs.writeFileSync(abs, before.subarray(0, at % before.length));
    else if (kind === 'delete') fs.rmSync(abs);
    else if (kind === 'stray') { want = `${SYNCED[dir]}/stray-${k}.tmp`; write(want, 'left behind'); }
    else if (kind === 'bytes') writeLock({ ...LOCK, stages: { ...LOCK.stages, cards: { list: { ...LOCK.stages.cards.list, ...(k < 12 ? { [rel]: { ...list[rel], bytes: list[rel].bytes + 1 + bit } } : {}) } }, battle: { list: { ...LOCK.stages.battle.list, ...(k >= 12 ? { [rel]: { ...list[rel], bytes: list[rel].bytes + 1 + bit } } : {}) } } } });
    else { want = ['../x', 'src/x.js', '/etc/x', `${SYNCED[dir]}/../x`, `${SYNCED[dir]}x/a`][bit % 5]; writeLock({ ...LOCK, stages: { ...LOCK.stages, sound: { list: { [want]: { bytes: 1, sha256: 'x' } } } } }); }
    const { problems } = problemsF(repo);
    if (!problems.some((p) => p.startsWith(`${want}:`))) throw new Error(`${kind} ${want}: lock-check says ${JSON.stringify(problems)}`);
    return true;
  } finally {
    fs.writeFileSync(abs, before);
    if (kind === 'stray') fs.rmSync(path.join(repo, want));
    writeLock(LOCK);
  }
};
property('lock-check names any one change to the synced folders or the lock', change, namesChange(lockProblems));

// ---- check-release: a page with Release.astro's script, clean and with each planted change
const RELEASE_SRC = fs.readFileSync(path.join(ROOT, 'src/components/Release.astro'), 'utf8');
const constOf = (name, scope) => new Function(...Object.keys(scope), `return ${/** @type {RegExpExecArray} */ (new RegExp(`^const ${name} = (.*);$`, 'm').exec(RELEASE_SRC))[1]};`)(...Object.values(scope));
const RELEASE = constOf('RELEASE', { WALL: constOf('WALL', { OTHER }) });
const releaseRun = (script) => {
  const f = path.join(repo, `page-${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(f, `<!doctype html><html><head>${script === null ? '' : `<script>${script}</script>`}</head><body></body></html>`);
  try { return spawnSync(process.execPath, [path.join(import.meta.dirname, 'check-release.mjs'), f], { encoding: 'utf8' }).status; } finally { fs.rmSync(f); }
};
const swap = (from, to) => { assert.equal(RELEASE.split(from).length, 2, from); return RELEASE.replace(from, to); };
test('check-release passes the real script and fails each planted change', () => {
  assert.equal(releaseRun(RELEASE), 0, 'the real script');
  const PLANTED = {
    'the walls in other languages': swap(OTHER.join('|'), 'xx'),
    'a restore that is not from the cache': swap('addEventListener("pageshow",function(e){if(!e.persisted)return;', 'addEventListener("pageshow",function(e){'),
    'no reload': swap('location.reload()', 'void 0'),
    'an empty team written': swap('if(t&&t.you.length&&', 'if(t&&'),
    'rival and you swapped': swap('"#you="+t.you.join(",")+"&rival="+t.rival.join(",")', '"#you="+t.rival.join(",")+"&rival="+t.you.join(",")'),
    'no script': null,
  };
  for (const [what, script] of Object.entries(PLANTED)) assert.equal(releaseRun(script), 1, what);
});

test('mutation controls: every checker property fails on its planted change', async () => {
  // lock-check that compares sizes only: a flipped byte keeps the size
  const sizes = await mutant(path.join(import.meta.dirname, 'lock-check.mjs'), ['buf.length !== rec.bytes || sha(buf) !== rec.sha256', 'buf.length !== rec.bytes']);
  refuted('lock-check names any one change to the synced folders or the lock (control: sizes only)', change, namesChange(sizes.lockProblems));
});
