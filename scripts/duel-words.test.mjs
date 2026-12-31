// The battle's counted words come out with their number (they were blank: the count never reached the player's strings).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('every counted phrase the 3D battle asks for exists, and its count is handed on', () => {
  const read = (/** @type {string} */ f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), labels = read('../src/i18n/battle-labels.json'), words = { ...read('../src/i18n/en/battle.json'), ...labels }, ui = read('../src/i18n/en/ui.json').battle, deck = readFileSync(new URL('../src/duel/deck.js', import.meta.url), 'utf8'), own = readFileSync(new URL('../src/duel/words.js', import.meta.url), 'utf8');
  const asked = [...deck.matchAll(/N\.battle\('([\w.]+)', \{([^}]*)\}(, [\w.]+)?\)/g)]; assert.ok(asked.length > 2);
  for (const [, key = '', , count] of asked) if (key.startsWith('ability.')) assert.ok(ui[key === 'ability.name' ? 'ability' : key.replace(/\.(.)/, (/** @type {string} */ _, /** @type {string} */ c) => c.toUpperCase())], `${key} has no words`); else if (!(key in words)) { assert.ok(`${key}.other` in words, `${key} has no words`); assert.ok(count, `${key} is counted and is asked for without a count`); }
  assert.match(own, /export const battle = .*shared\(key, \{ \.\.\.vars, n \}, n\)/);
});
