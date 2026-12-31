// Every card the wall prints fights in the 3D battle as itself: its own model, its own four moves, and a still of each one
// for the picture behind its key (docs/duel.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fieldEngine } from './lib/field-engine.mjs';
import { GLYPHS, OF } from '../src/duel/glyphs.js';
// @ts-ignore the round's own file
import { FORMS } from '../public/battle/shared/forms.js';

const E = await fieldEngine();
/** Everything a card can play: its moves, its ability, and what each of Princeton TD's towers fires. */
const TOWERS = /** @type {{ id: string }[]} */ (Object.values(FORMS['princeton-td'].forms).flatMap((/** @type {any} */ t) => Object.values(t.moves).flat()));
const plays = (/** @type {any} */ f) => [...new Map([...f.moves, ...(f.id === 'princeton-td' ? TOWERS : f.ability ? [f.ability] : [])].map((m) => [m.id, m])).values()];
const at = (/** @type {string} */ path) => new URL(`../src/duel/${path}`, import.meta.url);

test('the towers and the abilities are counted', () => { assert.ok(new Set(TOWERS.map((m) => m.id)).size >= 40); assert.ok(E.FIGHTERS.filter((/** @type {any} */ f) => f.ability).length >= 34); });

test('every fighter has its own model, moves and ability of its own, an icon and a still of each', () => {
  assert.ok(E.FIGHTERS.length >= 35);
  /** @type {string[]} */ const missing = [];
  for (const f of E.FIGHTERS) {
    const { id } = f;
    if (!(existsSync(at(`models/cast/${id}.js`)))) missing.push(`${id} stands as its flat card: it has no model`);
    if (!(existsSync(at(`moves/cast/${id}.js`)))) missing.push(`${id} has no moves of its own`);
    const src = readFileSync(at(`moves/cast/${id}.js`), 'utf8');
    for (const m of plays(f)) {
      if (!((OF[`${id}.${m.id}`] ?? '') in GLYPHS)) missing.push(`${m.id} has no icon in glyphs.js`);
      if (!new RegExp(`(?:async ['"]?|\\n\\s*['"]?)${m.id}['"]?\\s*(?:\\(|:)`).test(src)) missing.push(`${id} plays ${m.id} as its discipline's plain attack`);
      if (!(existsSync(at(`previews/${id}.${m.id}.webp`)))) missing.push(`${id}.${m.id} has no still: node scripts/duel/previews.mjs`);
    }
  }
  assert.deepEqual(missing, []);
});

test('no model, move or still is left from a card that is gone', () => {
  const ids = new Set(E.FIGHTERS.map((/** @type {any} */ f) => f.id)), moves = new Set(E.FIGHTERS.flatMap((/** @type {any} */ f) => plays(f).map((m) => `${f.id}.${m.id}`)));
  for (const dir of ['models/cast', 'moves/cast']) for (const f of readdirSync(at(dir))) assert.ok(ids.has(f.replace(/\.js$/, '')), `${dir}/${f}`);
  for (const f of readdirSync(at('previews'))) assert.ok(moves.has(f.replace(/\.webp$/, '')), `previews/${f}`);
});
