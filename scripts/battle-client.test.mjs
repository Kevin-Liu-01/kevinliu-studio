// Exercise the production rules including the frozen links. No copy of the engine in the client.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { badge, reach, tone } from '../src/battle/matchup.js';
import { address, beats, deal, DEFAULT, figure, forecast, logTurns, maps, playmats, print, settings } from '../src/battle/engine.js';

const source = (name) => import(new URL('../' + name, import.meta.url).href);
const engine = await source('vendor/battle/vendor/engine.js');
const { createRules } = await source('public/battle/shared/rules.js');
const { engineFor } = await source('public/battle/shared/engines.js');
const { t } = await source('public/battle/shared/strings.js');
const R = createRules(engine);

test('the gallery can restore both default teams when a player leaves', () => {
  const box = { module: { exports: /** @type {any} */ ({}) } };
  vm.runInNewContext(readFileSync(new URL('../public/ex/fighters.js', import.meta.url), 'utf8'), box);
  const { RULES, FIGHTERS } = box.module.exports;
  for (const team of [DEFAULT.team, DEFAULT.rival]) {
    const cost = team.reduce((sum, id) => sum + FIGHTERS.find((/** @type {any} */ f) => f.id === id).cost, 0);
    assert.equal(team.length, RULES.team.size);
    assert.ok(cost <= RULES.team.budget);
  }
});

test('every lead and every tower has art in both modes, including small reserves', () => {
  const check = (path) => assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path);
  for (const f of engine.FIGHTERS) {
    for (const move of f.moves)
      assert.ok(existsSync(new URL(`../src/battle/moves/${f.id}.${move.id}.webp`, import.meta.url)));
    for (const small of [true, false]) {
      check(print(f.id, small));
      for (const side of ['front', 'rear']) check(figure(f, side, !small));
    }
  }
  for (const form of Object.keys(R.forms['princeton-td'].forms)) {
    for (const level of [1, 2, 3, '4a', '4b']) {
      const f = { id: 'princeton-td', form, level };
      check(figure(f));
      check(figure(f, 'rear', true));
    }
  }
});

test('an aim does not roll the dice and a turn is presented once, in order', () => {
  const m = R.start(DEFAULT),
    me = m.active('player'),
    foe = m.active('rival');
  const before = structuredClone(m.state);
  const range = forecast(R.engine, me, foe, R.engine.moveOf(me, 0));
  assert.deepEqual(m.state, before);
  const events = m.act({ kind: 'move', index: 0 });
  const shots = beats(events);
  assert.equal(shots.length, 2);
  assert.deepEqual(shots.flat(), events.slice(1));
  assert.equal(range.lo, range.hi);
  assert.equal(range.hi, shots[0]?.find((e) => e.kind === 'hit').damage);
  assert.equal(range.floor, m.active('rival').hp);
});

test('the log puts recent turns first but keeps each action and its consequences together', () => {
  const m = R.start(DEFAULT);
  assert.deepEqual(logTurns(m.events), []);
  const first = m.act({ kind: 'move', index: 0 });
  const second = m.act({ kind: 'guard' });
  const snapshot = structuredClone(m.events);
  assert.deepEqual(logTurns(m.events), [
    { turn: 2, actions: beats(second) },
    { turn: 1, actions: beats(first) },
  ]);
  assert.deepEqual(m.events, snapshot);
});

test('the log pairs simultaneous end-of-turn knockouts with their own HP losses', () => {
  const ticks = ['player:0', 'rival:2'].map((fighter) => ({
    kind: 'status', change: 'tick', fighter, hp: [4, 0], turn: 7, act: 3,
  }));
  const outs = ticks.map(({ fighter }) => ({ kind: 'ko', fighter, turn: 7, act: 3 }));
  const next = { kind: 'switch', reason: 'replace', turn: 8, act: 0 };
  assert.deepEqual(logTurns([...ticks, ...outs, next]), [
    { turn: 8, actions: [[next]] },
    { turn: 7, actions: [[ticks[0], outs[0]], [ticks[1], outs[1]]] },
  ]);
});

test('each selectable mat has art and old or unknown links open on the default cloth', () => {
  for (const mat of playmats)
    assert.ok(existsSync(new URL(`../src/battle/mats/${mat}.svg`, import.meta.url)));
  const base = settings('', 'mat', DEFAULT.seed);
  assert.equal(base.mat, playmats[0]);
  assert.equal(settings('#mat=../bad', 'mat', DEFAULT.seed).mat, base.mat);
  assert.ok(!address(R, R.start(DEFAULT), base).includes('&mat='));
});

test('the same team visits all six locations before repeating, and a named map always wins', () => {
  let previous = '';
  const seen = new Set();
  for (let i = 0; i < maps.length; i++) {
    previous = settings('', 'arena', DEFAULT.seed, previous).map;
    seen.add(previous);
    assert.equal(settings('#map=archive', 'arena', DEFAULT.seed, previous).map, 'archive');
    assert.equal(settings('#log=m1/m4', 'arena', DEFAULT.seed, previous).map, 'observatory');
  }
  assert.deepEqual(seen, new Set(maps));
  assert.equal(settings('', 'arena', DEFAULT.seed, previous).map, 'terrace');
});

test('tower actions and the match survive changing stages, reloading and finishing', () => {
  const m = R.start({ ...DEFAULT, team: ['princeton-td', 'katagami', 'bday-land'] });
  m.act({ kind: 'build', form: 'cannon' });
  for (let turn = 0; turn < 100; turn++) {
    const mode = turn % 2 ? 'mat' : 'arena';
    const mat = playmats[turn % playmats.length];
    const cfg = settings(`#map=terrace&leaders=sol,noor&mat=${mat}`, mode, 30);
    assert.equal(cfg.mat, mat);
    const hash = address(R, m, cfg);
    const restored = settings(hash, 'mat', 30);
    assert.deepEqual(restored, { ...cfg, resume: m.phase !== 'over' });
    const { match, warning } = deal(R, hash, undefined, t);
    assert.equal(warning, '');
    assert.deepEqual(match.record(), m.record());
    assert.deepEqual(match.state, m.state);
    if (m.phase === 'over') return;
    m.step();
  }
  assert.fail('turn limit');
});

test('an explicit opt-out of towers survives reloading a fresh hand', () => {
  const match = R.start({ ...DEFAULT, team: ['princeton-td', 'katagami', 'bday-land'], forms: false });
  const hash = address(R, match, settings('', 'mat', 30));
  assert.equal(R.parseHash(hash).forms, false);
  assert.deepEqual(deal(R, hash, undefined, t).match.state, match.state);
});

test('bad links fall back safely and an unstamped replay uses its own engine', async () => {
  const invalid = deal(R, '#team=invalid', undefined, t);
  assert.ok(invalid.warning);
  assert.deepEqual(invalid.match.team, DEFAULT.team);
  const invalidLog = deal(R, `#team=${DEFAULT.rival.join(',')}&log=broken`, undefined, t);
  assert.ok(invalidLog.warning);
  assert.deepEqual(invalidLog.match.team, DEFAULT.rival);
  const cfg = settings('#map=../no&leaders=x,y&mode=any', 'arena', 30);
  assert.equal(cfg.map, 'observatory');
  assert.equal(cfg.mode, 'arena');
  assert.deepEqual(cfg.leaders, ['oren', 'bram']);
  const v1 = await engineFor('#log=m1/m4', engine);
  assert.equal(v1.frozen, true);
  const old = deal(createRules(v1.engine), '#log=m1/m4', undefined, t);
  assert.equal(old.warning, '');
  assert.equal(old.match.record().log, 'm1/m4');
});

test('a matchup names a clear advantage only, and an even pair of disciplines stays quiet', () => {
  const { engine } = globalThis.bcKit.showdown;
  const t = (key) => key;
  assert.equal(tone(1.5), 'up');
  assert.equal(tone(0.67), 'down');
  // Strong against one discipline and resisted by the other is 1.005.
  assert.equal(tone(1.5 * 0.67), '');
  assert.equal(badge(t, 1), '');
  assert.match(badge(t, 1.5), /data-ring="up".*ring\.up.*×1\.5/s);
  const tank = { id: 'claude-of-tanks' };
  assert.equal(tone(reach(engine, tank, tank)), 'up');
});
