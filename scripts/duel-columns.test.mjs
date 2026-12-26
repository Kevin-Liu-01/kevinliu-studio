// The duel's rules (src/duel/rules.js): a round is deterministic, leaves its input alone, and every battle ends.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import * as R from '../src/duel/columns/rules.js';
import { FOE, SHOW, YOU } from '../src/duel/columns/slice.js';

const box = { module: { exports: /** @type {any} */ ({}) } };
vm.runInNewContext(readFileSync(new URL('../public/ex/fighters.js', import.meta.url), 'utf8'), { ...box, exports: box.module.exports });
/** @param {string} id */
const def = (id) => box.module.exports.FIGHTERS.find((/** @type {any} */ f) => f.id === id);
const deal = () => ({ you: YOU.map((id, i) => R.fresh(def(id), `y${i}`)), foe: FOE.map((id, i) => R.fresh(def(id), `f${i}`)) });
/** @param {any} o @param {() => number} rand */
const any = (o, rand) => { const a = [...R.lines(o)]; return /** @type {any} */ (a[Math.floor(rand() * a.length)]); };

test('every battle ends, every round is what its forecast said', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const rand = R.rng(seed); let { you, foe } = deal(), won = /** @type {string | null} */ (null), rounds = 0;
    while (!won) {
      const y = any(you, rand), f = any(foe, rand), before = JSON.stringify([y, f]);
      const a = R.play(y.line, f.line, y.plan, f.plan), b = R.play(y.line, f.line, y.plan, f.plan);
      assert.deepEqual(a, b); assert.equal(JSON.stringify([y, f]), before);
      for (const c of [...a.you, ...a.foe]) assert.ok(c.hp >= 0 && c.hp <= c.def.stats.hp && Number.isInteger(c.hp), `${c.def.id} ${c.hp}`);
      ({ you, foe } = a); won = a.over; assert.ok(++rounds < 40, `seed ${seed} never ends`);
    }
  }
});
test('every move of the slice has a film and a pose on disk', () => {
  for (const id of [...YOU, ...FOE]) {
    const show = /** @type {any} */ (SHOW)[id]; assert.equal(show.length, def(id).moves.length);
    for (const s of show) for (const p of [s.film, `/ex/media/${id}/${s.pose ? `alt/${s.pose}/` : ''}pop.webp`]) assert.ok(readFileSync(new URL(`../public${p}`, import.meta.url)).length > 0, p);
  }
});
