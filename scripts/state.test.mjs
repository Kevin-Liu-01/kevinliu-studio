// The page's rule for whether sound is wanted (src/lib/state.mjs SOUND_WANTED, run by the header, the card page and the
// wall's idle warm-up) says what the synced player says (public/sound/sound.js preference()) in every case: the saved
// value null, 'on', 'off' or anything else, or storage that throws, with and without reduced motion. Both run under
// node:vm against the same fake storage and media query; sound.js's two functions are read from the synced file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { KEY, SOUND_WANTED } from '../src/lib/state.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOUND = fs.readFileSync(path.join(ROOT, 'public/sound/sound.js'), 'utf8');
const line = (/** @type {RegExp} */ re) => { const m = SOUND.match(re); assert.ok(m, `sound.js no longer has ${re}`); return m[0]; };
const PREFERENCE = [line(/^const KEY = .*$/m), line(/^function saved\(\) \{.*\}$/m), line(/^function preference\(\) \{.*\}$/m), 'preference()'].join('\n');

/** @param {string | null | Error} stored @param {boolean} reduced */
function world(stored, reduced) {
  const read = [];
  const localStorage = { getItem(/** @type {string} */ k) { read.push(k); if (stored instanceof Error) throw stored; return stored; } };
  const matchMedia = (/** @type {string} */ q) => ({ matches: reduced && q === '(prefers-reduced-motion: reduce)', addEventListener() {} });
  const g = /** @type {any} */ ({ localStorage, matchMedia, reducedQ: matchMedia('(prefers-reduced-motion: reduce)') });
  g.self = g; g.window = g;
  return { g, read };
}

const CASES = [null, 'on', 'off', 'x', '', 'ON', new Error('SecurityError')].flatMap((stored) => [false, true].map((reduced) => /** @type {const} */ ([stored, reduced])));

test('SOUND_WANTED equals sound.js preference() in every stored value x reduced motion case, storage throwing too', () => {
  const disagree = [];
  for (const [stored, reduced] of CASES) {
    const page = world(stored, reduced), player = world(stored, reduced);
    const want = vm.runInNewContext(SOUND_WANTED, page.g), pref = vm.runInNewContext(PREFERENCE, player.g);
    assert.equal(typeof want, 'boolean');
    assert.deepEqual(page.read, [KEY.sound]);
    if (want !== pref) disagree.push(`${stored instanceof Error ? 'throws' : JSON.stringify(stored)}, reduced ${reduced}: page ${want}, sound.js ${pref}`);
  }
  assert.equal(CASES.length, 14);
  assert.deepEqual(disagree, []);
});

test('sound defaults off under reduced motion and on otherwise, and a choice wins over both', () => {
  const want = (/** @type {string | null} */ s, /** @type {boolean} */ r) => vm.runInNewContext(SOUND_WANTED, world(s, r).g);
  assert.deepEqual([want(null, false), want(null, true), want('on', true), want('off', false)], [true, false, true, false]);
});
