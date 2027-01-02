// The gallery's Pack, Play and team slots deal a rival from the whole roster, including projects with no counts yet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const load = (/** @type {string} */ file) => {
  const module = { exports: /** @type {any} */ ({}) };
  vm.runInNewContext(readFileSync(new URL('../public/ex/' + file, import.meta.url), 'utf8'), { module, exports: module.exports, require });
  return module.exports;
};
const { RULES, FIGHTERS } = load('fighters.js');
const Engine = load('engine.js');
const ids = FIGHTERS.map((/** @type {any} */ f) => f.id);

test('every rank is a share of the measured fighters', () => {
  const derived = Engine.derive(RULES, FIGHTERS);
  assert.deepEqual(Object.keys(derived), [...ids]);
  for (const id of ids) for (const rank of Object.values(derived[id].rank)) assert.ok(Number(rank) >= 0 && Number(rank) <= 1, id);
});

test('a fighter without every count has no rank and moves nobody else\'s', () => {
  const measured = FIGHTERS.filter((/** @type {any} */ f) => Object.keys(Engine.derive(RULES, FIGHTERS)[f.id].rank).length);
  const alone = Engine.derive(RULES, measured), all = Engine.derive(RULES, FIGHTERS);
  assert.ok(measured.length < FIGHTERS.length);
  for (const { id } of measured) assert.deepEqual(all[id].rank, alone[id].rank, id);
});

test('a rival hand is dealt within the rules against any fighter', () => {
  for (const [seed, id] of ids.entries()) {
    const hand = Engine.rivalHand(RULES, FIGHTERS, [id], seed + 1);
    assert.ok(Engine.validTeam(RULES, FIGHTERS, hand), `${id}: ${hand}`);
    assert.ok(!hand.includes(id));
  }
});
