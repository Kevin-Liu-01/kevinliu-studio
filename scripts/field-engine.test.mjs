import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fieldEngine, additions } from './lib/field-engine.mjs';
import { damageSteps } from '../src/battle/engine.js';

const { createRules } = await import(new URL('../public/battle/shared/rules.js', import.meta.url).href);
const E = await fieldEngine();
const R = createRules(E);
const wall = {};
runInNewContext(readFileSync('public/ex/fighters.js', 'utf8'), wall);
const move = (index) => ({ kind: 'move', index });
const guard = { kind: 'guard' };
const start = (id, seed = 30) =>
  E.createBattle([id, 'elo', 'bday-land'], ['agent-pets', 'cotfly', 'relay'], { seed }).state;

test('all gallery projects are playable and their new moves carry the printed mechanics', () => {
  assert.equal(E.FIGHTERS.length, wall.FIGHTERS.length);
  for (const card of wall.FIGHTERS) {
    const def = E.fighterDef(card.id);
    assert.equal(def.cost, card.cost);
    if (!additions.includes(card.id)) continue;
    assert.deepEqual(def.stats, { ...card.stats });
    assert.equal(def.trait.name, card.trait.name);
    assert.equal(def.moves.length, 4);
    for (const [index, m] of def.moves.entries()) {
      const { uses, face: _face, receipt: _receipt, ...printed } = card.moves[index];
      assert.deepEqual(m, { ...structuredClone(printed), id: m.id, pp: uses });
      const state = start(card.id);
      state.sides.player.team[0].hp -= 60;
      const { events } = E.submitTurn(state, move(index), guard);
      const action = events.find((e) => e.kind === 'move');
      assert.equal(action.move.id, m.id);
      assert.deepEqual(action.pp, [m.pp, m.pp - 1]);
      if (m.selfEffect) {
        const effect = events.find((e) => e.kind === 'effect');
        assert.equal(effect.effect, m.selfEffect.type);
        assert.equal(effect.amount, m.selfEffect.amount);
      } else {
        const hit = events.find((e) => e.kind === 'hit');
        assert.ok(hit?.damage > 0, m.name);
        if (m.hits) {
          assert.ok(hit.hits >= m.hits.min && hit.hits <= m.hits.max);
          assert.equal(damageSteps(hit).length, hit.hits);
        }
      }
    }
  }
});

test('Whole File bypasses both defenses and reports the right passive', () => {
  const state = start('redline');
  const play = () => E.submitTurn(state, move(0), guard).events;
  const damage = (events) => events.find((e) => e.kind === 'hit').damage;
  const normal = damage(play());
  state.sides.rival.team[0].barrier = 0.4;
  state.sides.rival.team[0].stages.def = 2;
  const defended = play();
  assert.equal(normal, damage(defended));
  assert.ok(defended.some((e) => e.trait === 'Whole File'));
});

test('switching preserves the stored style and inventory without curing conditions', () => {
  for (const id of ['shirushi', 'lootbox-simulator']) {
    const state = start(id);
    const lead = state.sides.player.team[0];
    lead.stages = { atk: 2, def: 1, spd: -1 };
    lead.status = 'poison';
    lead.statusTurns = 3;
    const r = E.submitTurn(state, { kind: 'switch', to: 1 }, guard);
    assert.deepEqual(r.state.sides.player.team[0].stages, lead.stages);
    assert.equal(r.state.sides.player.team[0].status, 'poison');
    assert.ok(r.events.some((e) => e.trait === E.fighterDef(id).trait.name));
  }
});

test('five fixed frames have no damage spread and Next Season caps after two active turns', () => {
  const { events } = E.submitTurn(start('aurematica'), move(0), guard);
  const hit = events.find((e) => e.kind === 'hit');
  assert.equal(hit.hits, 5);
  assert.equal(hit.receipt.spread, 1);
  let state = start('hackprinceton');
  for (const atk of [1, 2, 2]) {
    state = E.submitTurn(state, guard, guard).state;
    assert.equal(state.sides.player.team[0].stages.atk, atk);
  }
});

test('complete mixed teams replay identically with and without tower upgrades', () => {
  for (const sixth of ['agent-pets', 'princeton-td']) {
    for (const seed of [1, 7, 30]) {
      const m = R.start({ team: additions.slice(0, 3), rival: [...additions.slice(3), sixth], seed });
      for (let i = 0; i < 150 && m.phase !== 'over'; i++) m.step();
      assert.equal(m.phase, 'over');
      const hash = R.toHash({ ...m.record(), forms: !!m.forms, stamp: true });
      assert.match(hash, /&v=4\b/);
      const replay = R.start(R.parseHash(hash));
      assert.deepEqual(replay.state, m.state);
    }
  }
});
