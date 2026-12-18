// One battle engine: every card the battle fields plays the stats and cost its face prints, and the battle's team budget
// is the wall's. The faces read public/ex/fighters.js (the cards' roster); the battle and the wall's team costs read
// vendor/battle/vendor/engine.js (battleRoster in src/lib/cards.ts). Both pins must name the same cards commit.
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

test("the battle's team budget is the wall's", () => {
  assert.equal(engine.RULES.team.budget, RULES.team.budget);
});
