import test from 'node:test';
import assert from 'node:assert/strict';
import { kitArt } from '../src/battle/kit-art.js';
import { kitEffect } from '../src/battle/engine.js';

const { ITEMS } = await import(new URL('../vendor/battle/vendor/engine.js', import.meta.url).href);

test('each kit item has distinct local artwork', () => {
  const pictures = ITEMS.map(({ id }) => kitArt(id));
  assert.equal(new Set(pictures).size, ITEMS.length);
  for (const svg of pictures) assert.match(svg, /^<svg [^>]*><path /);
});

test('kit previews cap heals and boosts at the recipient’s limits', () => {
  const fighter = { hp: 227, maxHp: 333, stages: { atk: 2, def: 0, spd: -1 } };
  assert.deepEqual(kitEffect('code-snippet', fighter), { hp: 20 });
  assert.deepEqual(kitEffect('api-key', fighter), { hp: 50 });
  assert.deepEqual(kitEffect('server-patch', fighter), { hp: 106 });
  assert.deepEqual(kitEffect('system-restore', fighter), { hp: 106 });
  assert.deepEqual(kitEffect('overclock', fighter), { stat: 'atk', gain: 1 });
  assert.deepEqual(kitEffect('firewall', fighter), { stat: 'def', gain: 2 });
  assert.deepEqual(kitEffect('turbo-mode', fighter), { stat: 'spd', gain: 2 });
  assert.deepEqual(kitEffect('debugger', fighter), { cure: true });
  assert.deepEqual(kitEffect('rollback', { ...fighter, hp: 0 }), { hp: 167 });
  assert.equal(fighter.hp, 227);
  assert.equal(fighter.stages.atk, 2);
});
