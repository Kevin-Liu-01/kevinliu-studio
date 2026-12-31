// Every card the wall prints fights in the 3D battle as itself: its own model, its own four moves, and a still of each one
// for the picture behind its key (docs/duel.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fieldEngine } from './lib/field-engine.mjs';

const E = await fieldEngine(), at = (/** @type {string} */ path) => new URL(`../src/duel/${path}`, import.meta.url);

test('every fighter has its own model, four moves of its own and a still of each', () => {
  assert.ok(E.FIGHTERS.length >= 35);
  for (const { id, moves } of E.FIGHTERS) {
    assert.ok(existsSync(at(`models/cast/${id}.js`)), `${id} stands as its flat card: it has no model`);
    assert.ok(existsSync(at(`moves/cast/${id}.js`)), `${id} has no moves of its own`);
    const src = readFileSync(at(`moves/cast/${id}.js`), 'utf8');
    for (const m of moves) {
      assert.match(src, new RegExp(`(?:async ['"]?|\\n\\s*['"]?)${m.id}['"]?\\s*(?:\\(|:)`), `${id} plays ${m.id} as its discipline's plain attack`);
      assert.ok(existsSync(at(`previews/${id}.${m.id}.webp`)), `${id}.${m.id} has no still: node scripts/duel/previews.mjs`);
    }
  }
});

test('no model, move or still is left from a card that is gone', () => {
  const ids = new Set(E.FIGHTERS.map((/** @type {any} */ f) => f.id)), moves = new Set(E.FIGHTERS.flatMap((/** @type {any} */ f) => f.moves.map((/** @type {any} */ m) => `${f.id}.${m.id}`)));
  for (const dir of ['models/cast', 'moves/cast']) for (const f of readdirSync(at(dir))) assert.ok(ids.has(f.replace(/\.js$/, '')), `${dir}/${f}`);
  for (const f of readdirSync(at('previews'))) assert.ok(moves.has(f.replace(/\.webp$/, '')), `previews/${f}`);
});
