import { frame } from './arena/actors.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { signature, attacks } from '../src/battle/attacks.js';
import { size, cells, toNeutral, action, fireAt, path, restCell } from '../src/battle/motion.js';
import { maps } from '../src/battle/engine.js';

const bundle = (file) => import(new URL('../' + file, import.meta.url).href);
const { FIGHTERS } = await bundle('vendor/battle/vendor/engine.js');
const { FORMS } = await bundle('public/battle/shared/forms.js');
const forms = FORMS['princeton-td'].forms;
const assets = (file) => readFileSync(new URL('../src/battle/' + file, import.meta.url));
test('all fielded moves including tower variants have a project effect', () => {
  const signatures = new Set();
  for (const { id, moves } of FIGHTERS) {
    for (const move of moves) {
      assert.ok(attacks[id][1][move.id], id + '/' + move.id);
      const recipe = signature(id, move.id);
      assert.ok(recipe.n > 0 && recipe.n <= 16);
      const code = JSON.stringify(recipe);
      assert(!signatures.has(code), id + '/' + move.id);
      signatures.add(code);
    }
  }
  for (const tower of Object.values(/** @type {Record<string,any>} */ (forms))) {
    for (const m of Object.values(tower.moves).flat()) assert.ok(attacks['princeton-td'][1][m.id], m.id);
  }
});
test('every Arena sprite has complete idle, command, reaction and result rows', async () => {
  const ids = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? Object.keys(forms).map((k) => 'td-' + k) : [f.id]));
  assert.equal(ids.length, 32);
  for (const id of ids) {
    const views = ['', 'rear/'].map((dir) => assets('sheets/' + dir + id + '.webp'));
    assert.ok(!views[0].equals(views[1]), id + ' must have a distinct rear view');
    for (const dir of ['', 'rear/']) {
      const strip = assets('portraits/' + dir + id + '.webp');
      const { width, height } = await sharp(strip).metadata();
      assert.deepEqual([width, height], [8 * 160, 128]);
    }
    for (const bytes of views) {
      const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(info.width, size * 160);
      assert.equal(info.height, size * 128);
      const opaque = new Uint32Array(size * size);
      for (let y = 0; y < info.height; y++)
        for (let x = 0; x < info.width; x++) {
          if (!data[(x + y * info.width) * 4 + 3]) continue;
          if (x % 160 === 0 || x % 160 === 159 || y % 128 === 0 || y % 128 === 127) assert.fail('cropped frame ' + id);
          const i = Math.floor(x / 160) + Math.floor(y / 128) * size;
          opaque[i] = (opaque[i] ?? 0) + 1;
        }
      assert.ok(
        opaque.every((count) => count > 400),
        id,
      );
      assert.ok(new Set(opaque).size >= 6, id + ' should change pose');
    }
  }
});
test('each portrait floor is smaller than its landscape original', async () => {
  for (const key of maps) {
    const bytes = assets('mobile/' + key + '.webp');
    assert.ok(
      bytes.length < readFileSync(new URL('../public/battle/assets/maps/' + key + '.webp', import.meta.url)).length,
    );
    const { width, height } = await sharp(bytes).metadata();
    assert.equal(width, 840);
    assert.equal(height, 800);
  }
});

test('gesture handoffs start on the visible pose and end at rest or on the floor', () => {
  for (const cell of [...path(...cells.idle), ...Object.values(restCell)]) {
    assert.equal(toNeutral(cell)[0], cell);
    assert.equal(toNeutral(cell).at(-1), 0);
    for (const name of ['cast', 'guard', 'enter', 'support', 'hurt', 'out']) {
      const frames = action(name, cell);
      assert.deepEqual(frames[0], [0, cell]);
      assert.equal(frames.at(-1)[1], name === 'out' ? restCell.down : 0);
      let previous = 0;
      for (const [time, index] of frames) {
        assert.ok(time >= previous && time <= 1);
        assert.ok(Number.isInteger(index) && index >= 0 && index < size * size);
        previous = time;
      }
    }
  }
});

test('the full salvo leaves the loaded barrel before recoil, at its projected tip', () => {
  const muzzle = JSON.parse(assets('muzzle.json').toString());
  const loaded = cells.draw[1];
  const cast = action('cast', 5);
  for (const time of [fireAt, fireAt + 0.04]) {
    assert.equal(cast.filter(([offset]) => offset <= time).at(-1)[1], loaded);
  }
  for (const side of ['player', 'rival']) {
    let measured;
    frame('claude-of-tanks', loaded, side, ([x, y], [u, v]) => {
      measured = { x: x / 160, y: y / 128, angle: Math.atan2(y - v, x - u) };
    });
    assert.deepEqual(muzzle[side], measured);
  }
});
