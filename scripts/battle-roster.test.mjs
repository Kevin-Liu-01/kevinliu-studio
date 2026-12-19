// One battle engine: every card the battle fields plays the stats and cost its face prints, and the battle's team budget
// is the wall's. The faces read public/ex/fighters.js (the cards' roster); the battle and the wall's team costs read
// vendor/battle/vendor/engine.js (battleRoster in src/lib/cards.ts). The battle must be built from the cards' roster and
// words (the CARDS_COMMIT the engine records; scripts/sync.mjs compares it with PIN.cards) and the cards' printed move
// numbers from the battle's balance.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
// fighters.js is a classic script (an ES module here, so a require would see no exports): run it in its own context.
const wall = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'public/ex/fighters.js'), 'utf8'), wall);
const { RULES, FIGHTERS } = wall;
// The engine is synced round code outside the type check, so it loads by URL and is read as untyped data.
const engine = await import(pathToFileURL(path.join(ROOT, 'vendor/battle/vendor/engine.js')).href);

test('every fielded card plays the stats and cost its face prints', () => {
  const off = [];
  for (const e of engine.FIGHTERS) {
    const f = FIGHTERS.find((x) => x.id === e.id);
    assert.ok(f, `${e.id}: the battle fields a card the wall does not print`);
    for (const k of ['hp', 'atk', 'def', 'spd']) if (e.stats[k] !== f.stats[k]) off.push(`${e.id} ${k} plays ${e.stats[k]}, prints ${f.stats[k]}`);
    if (e.cost !== f.cost) off.push(`${e.id} cost plays ${e.cost}, prints ${f.cost}`);
  }
  assert.deepEqual(off, [], 'the battle pin and the cards pin were built from different rosters: re-pin them to one cards commit');
});

test('every fielded move prints the power, accuracy and uses the battle plays', () => {
  // the face's numbers come from r4/ex roster/battle-roster.json, built from the battle's balance.overrides.json: a
  // retune the cards were not rebuilt for shows here
  const off = [];
  for (const e of engine.FIGHTERS) {
    const f = FIGHTERS.find((x) => x.id === e.id);
    if (!f) continue;
    for (const m of e.moves) {
      const p = f.moves.find((x) => x.name.toLowerCase() === m.name.toLowerCase());
      if (!p) { off.push(`${e.id} "${m.name}": the face prints no move of that name`); continue; }
      for (const [k, at] of [['power', 'power'], ['accuracy', 'accuracy'], ['pp', 'uses']]) {
        if (JSON.stringify(m[k] ?? null) !== JSON.stringify(p[at] ?? null)) off.push(`${e.id} "${m.name}" ${at} plays ${m[k]}, prints ${p[at]}`);
      }
    }
  }
  assert.deepEqual(off, [], "the cards pin's battle-roster.json is stale for the battle pin's balance: rebuild it (r4/ex roster/tools/build-battle.mjs) and re-pin");
});

test('the battle records the cards commit it was built from', () => {
  // scripts/sync.mjs checks that commit's roster and words against PIN.cards, where the rounds' git can answer
  assert.match(String(engine.CARDS_COMMIT), /^[0-9a-f]{40}$/, 'vendor/battle/vendor/engine.js exports no CARDS_COMMIT: pin a battle built by build-data --cards');
});

test("the battle's team budget is the wall's", () => {
  assert.equal(engine.RULES.team.budget, RULES.team.budget);
});
