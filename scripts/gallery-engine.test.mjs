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

test('every fighter gets a rank for every stat, with or without its counts', () => {
  const derived = Engine.derive(RULES, FIGHTERS);
  assert.deepEqual(Object.keys(derived), [...ids]);
  for (const id of ids) for (const rank of Object.values(derived[id].rank)) assert.ok(Number(rank) >= 0 && Number(rank) <= 1, id);
});

test('a fighter without counts ranks no higher than any other', () => {
  const [first, ...rest] = FIGHTERS;
  const derived = Engine.derive(RULES, [{ ...first, facts: {} }, ...rest]);
  for (const [fact, rank] of Object.entries(derived[first.id].rank)) for (const f of rest) assert.ok(rank <= derived[f.id].rank[fact], `${f.id} ${fact}`);
});

test('a rival hand is dealt within the rules against any fighter', () => {
  for (const [seed, id] of ids.entries()) {
    const hand = Engine.rivalHand(RULES, FIGHTERS, [id], seed + 1);
    assert.ok(Engine.validTeam(RULES, FIGHTERS, hand), `${id}: ${hand}`);
    assert.ok(!hand.includes(id));
  }
});
