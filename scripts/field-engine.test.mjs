import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
import { fieldEngine, additions } from './lib/field-engine.mjs';
import { ABILITIES } from './lib/abilities.mjs';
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

test('site editions play their own traits and use whole health points', () => {
  const shell = start('ashsong');
  const otter = shell.sides.player.team[0];
  otter.hp = otter.maxHp / 2;
  const next = E.submitTurn(shell, move(0), guard);
  assert.equal(next.state.sides.player.team[0].stages.def, 1);
  assert.equal(next.events.find(e => e.kind === 'hit').hits, 3);

  const trait = (/** @type {string} */ id) => E.traitOf(E.fighterDef(id));
  assert.equal(trait('emberfold').immune('burn'), true);
  assert.equal(trait('emberfold').immune('poison'), false);
  assert.equal(trait('fieldwork').spread(.92), 1);
  for (let seed = 1; seed <= 20; seed++) {
    const turn = E.submitTurn(start('entropic', seed), move(0), guard);
    assert.ok(turn.events.find(e => e.kind === 'hit').hits >= 2);
  }

  const draft = start('fieldwork');
  draft.sides.player.team[0].hp = 100;
  const undo = E.submitTurn(draft, move(3), guard).state;
  assert.equal(undo.sides.player.team[0].hp, 160);
  undo.sides.player.team[0].charge = E.ABILITY_CHARGE;
  undo.sides.player.team[1].hp = 10;
  const handoff = E.submitTurn(undo, move(E.ABILITY), guard).state;
  assert.equal(handoff.sides.player.team[1].hp, 55);
});

test('a match with all four site editions survives a shared replay', () => {
  const m = R.start({ team: ['ashsong', 'entropic', 'fieldwork'], rival: ['emberfold', 'cotfly', 'elo'], seed: 18 });
  for (let i = 0; i < 150 && m.phase !== 'over'; i++) m.step();
  assert.equal(m.phase, 'over');
  const replay = R.start(R.parseHash(R.toHash({ ...m.record(), stamp: true })));
  assert.deepEqual(replay.state, m.state);
});

test('complete mixed teams replay identically with and without tower upgrades', () => {
  for (const sixth of ['agent-pets', 'princeton-td']) {
    for (const seed of [1, 7, 30]) {
      const m = R.start({ team: ['redline', 'shirushi', 'aurematica'], rival: ['lootbox-simulator', 'hackprinceton', sixth], seed });
      for (let i = 0; i < 150 && m.phase !== 'over'; i++) m.step();
      assert.equal(m.phase, 'over');
      const hash = R.toHash({ ...m.record(), forms: !!m.forms, stamp: true });
      assert.match(hash, /&v=4\b/);
      const replay = R.start(R.parseHash(hash));
      assert.deepEqual(replay.state, m.state);
    }
  }
});

// Recorded on the engine as it was before the abilities (99414078). An ability is a new command, so none of these change.
const before = [
  [
    '#team=claude-of-tanks,agent-pets,bday-land&rival=jarhead,elo,cotfly&seed=30&log=m1/m4~m1/m4~m2/isr1~m4/m2~isr1/m3~m2/m4~m3/isp1~m1/m2~m4/m2~m2/m3~isp1/m2~m4/m4~rr3~m2/m1~m2/m2~rp2~m1/m4~rr2~m3/m2~m2/m2&v=4',
    'e85755a826707324'
  ],
  [
    '#team=princeton-td,loop,podium&rival=redline,shirushi,lootbox-simulator&seed=7&log=b6/m3~m2/m3~rr3~m2/m3~rr2~b5/m1~rp2~m3/m2&forms=1&v=4',
    '249fb9ba11bf41e2'
  ],
  [
    '#team=relay,mailroom,redline&rival=princeton-td,atlas,sigil-ui&seed=11&log=m1/u~m2/m2~rr3~m1/m3~isr1/irb1~m2/m1~m1/isr3~m2/m3~isp1/m2~m1/m1~rp3~m2/m2~rr2~m3/m2~m3/m3~rp2~m1/m2~rr1~m2/u&forms=1&v=4',
    'b24711771d96d9f6'
  ]
];
test('battles recorded before the abilities replay to the same state', () => {
  const team = (side) => side.team.map((f) => [f.id, f.hp, f.pp.slice(0, 4), f.status, f.stages]);
  for (const [hash, digest] of before) {
    const { state: s } = R.start(R.parseHash(hash));
    const seen = JSON.stringify([s.turn, s.winner, s.rng, team(s.sides.player), team(s.sides.rival)]);
    assert.equal(createHash('sha256').update(seen).digest('hex').slice(0, 16), digest, hash);
  }
});

test('every card but Princeton TD has one ability, a true feature with a name of its own', () => {
  const names = wall.FIGHTERS.flatMap((f) => f.moves.map((m) => m.name));
  for (const card of wall.FIGHTERS) {
    const { ability } = E.fighterDef(card.id);
    if (card.id === 'princeton-td') {
      assert.equal(ability, undefined);
      continue;
    }
    assert.ok(card.special.some((s) => s.feature === ABILITIES[card.id].receipt), card.id);
    assert.ok(!names.includes(ability.name), ability.name);
    names.push(ability.name);
    assert.equal(ability.pp, 1);
    assert.ok(ability.feature.length <= 110 && !/[\u2013\u2014]/.test(ability.feature), card.id);
  }
});

test('an ability charges for one turn in play, keeps its charge on the bench and is spent once', () => {
  for (const id of Object.keys(ABILITIES)) {
    const rivals = ['agent-pets', 'cotfly', 'relay'].map((x) => (x === id ? 'atlas' : x));
    const mates = ['elo', 'bday-land'].map((x) => (x === id ? 'hackprinceton' : x));
    let { state } = E.createBattle([id, ...mates], rivals, { seed: 30 });
    const use = move(E.ABILITY);
    const legal = () => E.legalActions(state, 'player').some((a) => a.kind === 'move' && a.index === E.ABILITY);
    assert.ok(!legal(), id);
    assert.ok(E.validateAction(state, 'player', use).length, id);
    state = E.submitTurn(state, guard, guard).state;
    assert.ok(legal(), id);
    state = E.submitTurn(state, { kind: 'switch', to: 1 }, guard).state;
    state = E.submitTurn(state, { kind: 'switch', to: 0 }, guard).state;
    assert.ok(legal(), id);
    state.sides.player.team[0].hp = 40;
    const { events, state: after } = E.submitTurn(state, use, guard);
    const def = E.fighterDef(id).ability;
    assert.equal(events.find((e) => e.kind === 'move').move.id, def.id);
    assert.equal(events.some((e) => e.kind === 'hit' || e.kind === 'miss'), def.power > 0, id);
    state = after;
    assert.ok(!legal(), id);
    assert.ok(E.validateAction(state, 'player', use).length, id);
  }
});

test('each extra effect does what its line says', () => {
  const ready = (id) => {
    const s = start(id);
    const me = s.sides.player.team[0], foe = s.sides.rival.team[0];
    me.charge = E.ABILITY_CHARGE;
    return { s, me, foe, play: () => E.submitTurn(s, move(E.ABILITY), guard) };
  };
  let b = ready('jarhead');
  Object.assign(b.me, { hp: 20, status: 'poison', statusTurns: 2 });
  let me = b.play().state.sides.player.team[0];
  assert.deepEqual([me.hp, me.status, me.stages.atk], [110, null, 1]);
  b = ready('turboslide');
  assert.equal(b.play().state.sides.player.team[0].stages.spd, 1);
  b = ready('loop');
  b.me.pp = b.me.pp.map((n, i) => (i < 4 ? 0 : n));
  me = b.play().state.sides.player.team[0];
  assert.deepEqual(me.pp, [...E.fighterDef('loop').moves.map((m) => Math.min(3, m.pp)), 0]);
  b = ready('mailroom');
  b.foe.hp = b.foe.maxHp = 900;
  b.foe.stages.atk = 2;
  b.foe.stages.spd = -1;
  const foe = b.play().state.sides.rival.team[0];
  assert.deepEqual([foe.barrier, foe.stages.atk, foe.stages.spd], [0, 0, -1]);
  b = ready('sigil-ui');
  b.foe.hp = b.foe.maxHp = 900;
  assert.equal(b.play().state.sides.rival.team[0].stages.atk, -1);
  const s = E.createBattle(['bday-land', 'elo', 'atlas'], ['agent-pets', 'cotfly', 'relay'], { seed: 30 }).state;
  s.sides.player.team[0].charge = E.ABILITY_CHARGE;
  s.sides.player.team[1].hp = 10;
  s.sides.player.team[2].hp = 0;
  const { team } = E.submitTurn(s, move(E.ABILITY), guard).state.sides.player;
  assert.deepEqual([team[1].hp, team[2].hp], [60, 0]);
});

test('a battle that uses abilities is replayed from its link', () => {
  let played = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const m = R.start({ team: ['claude-of-tanks', 'agent-pets', 'bday-land'], rival: ['princeton-td', 'atlas', 'sigil-ui'], seed });
    for (let i = 0; i < 150 && m.phase !== 'over'; i++) m.step();
    const hash = R.toHash({ ...m.record(), forms: !!m.forms, stamp: true });
    if (/m5/.test(hash)) played++;
    assert.deepEqual(R.start(R.parseHash(hash)).state, m.state);
  }
  assert.ok(played > 6, 'the rival and Auto use abilities');
});
