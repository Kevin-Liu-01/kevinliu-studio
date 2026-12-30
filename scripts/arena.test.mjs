import { bearing, frame } from './arena/actors.js';
import { elevation, facing, folder, projection } from '../src/battle/facing.js';
import * as people from './arena/people.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { existsSync, readFileSync } from 'node:fs';
import { signature, attacks, sheetMoves, specials } from '../src/battle/attacks.js';
import {
  size, cells, toNeutral, action, fireAt, shotTime, path, restCell,
  sheetRows, moveLength, moveCell, moveStart, loaded, impact,
} from '../src/battle/motion.js';
import {
  crossing, directions, gaitOf, readyCell, reserveOrder, stride, travelPoses, travelRows,
} from '../src/battle/travel.js';
import { approach, view, contactTime, repeatTime, meleeSteps } from '../src/battle/melee.js';
import { volley, progress, flightFrame, firingMotion } from '../src/battle/ranged.js';
import { attackCamera, knockoutLabelY, openingPath, switchPath, victoryPath } from '../src/battle/camera.js';
import { accentFor, impactClock, kickFrames } from '../src/battle/impact.js';
import { dealPath, exchangePath, lifeTone } from '../src/battle/mat.js';
import { playMark, playPath, revealPath } from '../src/battle/hand.js';
import { coach, gesture, throwTime } from '../src/battle/trainers.js';
import { bearings, homeBearing, looks, poses, sightline, switchFocus, watchFrames, watchPath } from '../src/battle/gaze.js';
import { openingCue } from '../src/battle/entrance.js';
import { maps, damageSteps } from '../src/battle/engine.js';
import { fieldEngine } from './lib/field-engine.mjs';

const bundle = (file) => import(new URL('../' + file, import.meta.url).href);
const { FIGHTERS } = await fieldEngine();
const { FORMS } = await bundle('public/battle/shared/forms.js');
const forms = FORMS['princeton-td'].forms;
const assets = (file) => readFileSync(new URL('../src/battle/' + file, import.meta.url));
const contacts = JSON.parse(assets('contacts.json').toString());
test('each playable project has both a lightweight table print and an inspection face', async () => {
  for (const { id } of FIGHTERS) {
    for (const [folder, width, height] of [
      ['small/', 189, 264],
      ['', 378, 528],
    ]) {
      const image = assets('prints/' + folder + id + '.webp');
      const meta = await sharp(image).metadata();
      assert.deepEqual([meta.width, meta.height], [width, height], id);
      if (folder) assert.ok(image.length < 32 * 1024, id);
    }
  }
});

test('ability command and banner have transparent subjects for every project', async () => {
  const { print } = await import('../src/battle/engine.js');
  for (const { id, ability } of FIGHTERS) {
    if (!ability) continue;
    for (const small of [true, false]) {
      const path = 'public' + print(id, small);
      const meta = await sharp(path).metadata();
      assert.ok(meta.width && meta.height && meta.hasAlpha, path);
    }
  }
});

test('each move has its own lightweight transparent effect print, including tower upgrades', async () => {
  const art = new Set();
  const keys = Object.entries(attacks).flatMap(([id, [, moves]]) => [...Object.keys(moves), ...(specials[id] ? [specials[id].split(' ')[0]] : [])].map((m) => id + '.' + m));
  for (const key of ['reset', ...keys]) {
    const bytes = assets('moves/' + key + '.webp');
    const image = await sharp(bytes).metadata();
    // a picture rendered in the card's scene (scripts/art/moves) carries half as many pixels again
    const size = existsSync(new URL('art/moves/' + key + '.webp', import.meta.url)) ? [360, 264] : [240, 176];
    assert.deepEqual([image.width, image.height, image.hasAlpha], [...size, true], key);
    assert.ok(bytes.length < 15 * 1024, key);
    const data = bytes.toString('base64');
    assert.ok(!art.has(data), key);
    art.add(data);
  }
});

test('moves on the same project remain visually distinct at thumbnail size', async () => {
  // Re-encoding a repeated pose defeats byte comparisons. Blur away the
  // fine detail and compare the large shapes and colors against a light UI.
  for (const [id, [, moves]] of Object.entries(attacks)) {
    const prints = new Map();
    for (const key of [...Object.keys(moves), ...(specials[id] ? [specials[id].split(' ')[0]] : [])]) {
      const pixels = await sharp(assets('moves/' + id + '.' + key + '.webp'))
        .resize(24, 18)
        .flatten({ background: '#fcfcfc' })
        .raw()
        .toBuffer();
      for (const [other, print] of prints) {
        const difference = pixels.reduce((sum, value, i) => sum + Math.abs(value - print[i]), 0);
        assert.ok(difference / pixels.length >= 10, id + ': ' + key + ' resembles ' + other);
      }
      prints.set(key, pixels);
    }
  }
});

test('all fielded moves including tower variants have a project effect', () => {
  const signatures = new Set();
  for (const { id, moves } of FIGHTERS) {
    for (const move of moves) {
      assert.ok(attacks[id][1][move.id], id + '/' + move.id);
      const recipe = signature(id, move.id);
      assert.ok(recipe.n > 0 && recipe.n <= 16);
      const code = JSON.stringify({ ...recipe, move: undefined });
      assert(!signatures.has(code), id + '/' + move.id);
      signatures.add(code);
    }
  }
  for (const tower of Object.values(/** @type {Record<string,any>} */ (forms))) {
    for (const m of Object.values(tower.moves).flat()) assert.ok(attacks['princeton-td'][1][m.id], m.id);
  }
});
test('each ability strikes with one of its card\'s own poses and a trail no move of that card uses', () => {
  for (const { id, moves, ability } of FIGHTERS) {
    if (!ability) continue;
    const recipe = signature(id, ability.id);
    assert.equal(specials[id].split(' ')[0], ability.id);
    assert.ok(moves.some((m) => m.id === recipe.move), id);
    assert.equal(recipe.melee, signature(id, recipe.move).melee, id + ' stands where its pose was drawn');
    for (const m of moves) {
      const other = signature(id, m.id);
      assert.notDeepEqual([recipe.path, recipe.icon, recipe.n], [other.path, other.icon, other.n], id + '/' + m.id);
    }
  }
});
const angles = Object.keys(bearing).flatMap((layout) => ['player', 'rival'].map((side) => [side, layout]));
test('move IDs select a full sequence for each project, tower form and upgrade', () => {
  for (const { id, moves } of FIGHTERS) {
    const keys = sheetMoves(id === 'princeton-td' ? 'td-lab' : id);
    for (const move of moves) assert.ok(keys.includes(move.id), id + '/' + move.id);
  }
  for (const [form, tower] of Object.entries(/** @type {Record<string,any>} */ (forms))) {
    const keys = sheetMoves('td-' + form);
    for (const move of Object.values(tower.moves).flat()) assert.ok(keys.includes(move.id), form + '/' + move.id);
    for (const move of ['wave-schedule', 'boss-wave']) assert.ok(keys.includes(move));
  }
  for (const role of ['cast', 'power']) {
    const clock = action(role, 0);
    const track = clock.map(([, cell]) => moveCell(cell, 3));
    const expected = path(moveStart(3), moveStart(4) - 1);
    assert.deepEqual([...new Set(track.filter(Boolean))], expected);
    assert.equal(track.at(-1), 0);
    assert.equal(moveCell(cells.draw[1], 3), moveStart(3) + loaded);
    assert.equal(moveCell(cells.release[1], 3), moveStart(3) + impact);
  }
});
test('the board selects the direction for its formation', () => {
  assert.equal(projection('arena', true, 0.85), 'tall');
  assert.equal(projection('arena', false, 1.18), 'diagonal');
  assert.equal(projection('arena', false, 1.7), 'wide');
  assert.equal(projection('mat', true, 0.75), 'mat');
  assert.equal(projection('mat', false, 1.21), 'tall');
  assert.equal(projection('mat', false, 1.6), 'diagonal');
});
test('every Arena sprite has complete idle, command, reaction and result rows', async () => {
  const ids = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? Object.keys(forms).map((k) => 'td-' + k) : [f.id]));
  assert.equal(ids.length, 41);
  for (const id of ids) {
    const dirs = Object.fromEntries(angles.map(([side, layout]) => [view(side, layout), folder(layout, side)]));
    const views = Object.values(dirs).map((dir) => assets('sheets/' + dir + id + '.webp'));
    const distinct = new Set(views.map((bytes) => bytes.toString('base64')));
    assert.equal(distinct.size, angles.length, id + ' needs a drawing for each projection');
    const travel = assets('travel/' + id + '.webp');
    assert.ok(gaitOf(id), id);
    const data = await checkFrames(travel, id, stride, travelRows);
    const resting = data.subarray(directions * stride * 160 * 128 * 4);
    for (const [i, [side, dir]] of Object.entries(dirs).entries()) {
      const pixels = await checkFrames(views[i], id, size, sheetRows(sheetMoves(id)), side);
      const [x, y, u, v] = contacts[id][side];
      for (const [cell, col, row] of [
        [0, x, y],
        [cells.release[1], u, v],
      ]) {
        const top = Math.floor(cell / size) * 128 + row;
        const left = (cell % size) * 160 + col;
        assert.ok(pixels[(top * size * 160 + left) * 4 + 3], id + ' ' + side + ' has a contact point over empty space');
      }
      // A lossless WebP may store different RGB values under transparent pixels.
      const start = async (image, column = 0) => {
        const data = await image
          .extract({ top: 0, left: 160 * column, width: 160, height: 128 })
          .ensureAlpha()
          .raw()
          .toBuffer();
        for (let i = 0; i < data.length; i += 4) if (!data[i + 3]) data.writeUInt32LE(0, i);
        return data;
      };
      const row = pixels.subarray(0, size * 160 * 128 * 4);
      const neutral = await start(sharp(row, { raw: { width: size * 160, height: 128, channels: 4 } }));
      if (!dir.startsWith('mat/')) {
        const strip = assets('portraits/' + dir + id + '.webp');
        const { width, height } = await sharp(strip).metadata();
        assert.deepEqual([width, height], [8 * 160, 128]);
        assert.ok(neutral.equals(await start(sharp(strip))), id + ' reserve');
      }
      const [team, layout] = side.split('-');
      const cell = readyCell(team, layout);
      assert.equal(Math.floor(cell / stride), directions);
      const landing = sharp(resting, { raw: { width: stride * 160, height: 128, channels: 4 } });
      assert.ok(neutral.equals(await start(landing, cell % stride)), id + ' landing ' + side);
    }
  }
});
async function checkFrames(bytes, id, columns, rows, angle = '') {
  const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, columns * 160);
  assert.equal(info.height, rows * 128);
  const opaque = new Uint32Array(columns * rows);
  // Vehicles turn their wheels without changing the silhouette.
  const colors = new Uint32Array(columns * rows);
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (!data[(x + y * info.width) * 4 + 3]) continue;
      const i = Math.floor(x / 160) + Math.floor(y / 128) * columns;
      // The renderer always clears one pixel. A second transparent pixel
      // proves the outline itself stays inside the cell.
      if (x % 160 < 2 || x % 160 > 157 || y % 128 < 2 || y % 128 > 125) {
        assert.fail('cropped frame ' + id + ' ' + angle + ' ' + i);
      }
      opaque[i] = (opaque[i] ?? 0) + 1;
      const color = data.readUInt32LE((x + y * info.width) * 4);
      colors[i] = Math.imul(colors[i] ^ color, 16777619) + (x % 160) + (y % 128) * 160;
    }
  assert.ok(
    opaque.every((count) => count > 400),
    id,
  );
  assert.ok(new Set(colors).size >= 6, id + ' should change pose');
  if (angle) {
    const sequences = new Set();
    const solid = (cel, x, y) => {
      const u = (cel % size) * 160 + Math.round(x);
      const v = Math.floor(cel / size) * 128 + Math.round(y);
      return data[(u + v * info.width) * 4 + 3];
    };
    for (const [slot, move] of sheetMoves(id).entries()) {
      const tag = id + '/' + move + ' ' + angle;
      const start = moveStart(slot);
      const sequence = colors.slice(start, start + moveLength);
      assert.ok(new Set(sequence).size >= 6, tag + ' needs a full gesture');
      assert.ok(!sequences.has(sequence.join()), tag + ' duplicates another animation');
      sequences.add(sequence.join());
      const recipe = signature(id.startsWith('td-') ? 'princeton-td' : id, move);
      if (recipe.melee) {
        const [x, y] = contacts[id][angle][4][move];
        assert.ok(solid(start + impact, x, y), tag + ' misses contact');
      } else {
        const ports = launches[id][angle].ports['move:' + move] || [];
        for (const [x, y] of ports) {
          const near = [-1, 0, 1];
          assert.ok(near.some((j) => near.some((k) => solid(start + loaded, x + j, y + k))), tag + ' fires off body');
        }
      }
    }
  }
  return data;
}
test('each portrait floor is smaller than its landscape original', async () => {
  for (const key of maps) {
    const preview = assets('locations/' + key + '.webp');
    const size = await sharp(preview).metadata();
    assert.deepEqual([size.width, size.height], [288, 160]);
    assert.ok(preview.length < 14 * 1024, key);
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

const launches = JSON.parse(assets('launches.json').toString());
test('all firing ports follow their joints and every approach angle hits a solid sprite pixel', () => {
  for (const [id, views] of Object.entries(launches)) {
    for (const [side, layout] of angles) {
      const { ports, edge } = views[view(side, layout)];
      const measured = {};
      const loaded = frame(id, cells.draw[1], side, measured, undefined, layout);
      const common = Object.fromEntries(Object.entries(ports).filter(([key]) => !key.startsWith('move:')));
      assert.deepEqual(common, measured, id + ' ' + side);
      for (const [x, y] of Object.values(common).flat()) {
        const at = Math.round(x) + Math.round(y) * 160;
        assert.ok(
          [-1, 0, 1].some((j) => [-1, 0, 1].some((k) => loaded[(at + j * 160 + k) * 4 + 3])),
          id + ' launch',
        );
      }
      const rest = frame(id, 0, side, undefined, undefined, layout);
      for (const [x, y] of edge) {
        assert.ok(rest[(y * 160 + x) * 4 + 3], id + ' impact');
      }
    }
  }
  assert.equal(launches['dedalus-terminal'].player.ports.salvo.length, 4);
  assert.ok(launches['claude-of-tanks'].player.ports.main[0][0] > 140);
});

test('a switch fills only the departing reserve’s spot, including on the return trip', () => {
  const start = reserveOrder(3, 0, []);
  assert.deepEqual(start, [1, 2]);
  const first = reserveOrder(3, 2, start);
  assert.deepEqual(first, [1, 0]);
  assert.deepEqual(reserveOrder(3, 2, first), first);
  assert.deepEqual(reserveOrder(3, 0, first), start);
  assert.deepEqual(reserveOrder(3, 1, first), [2, 0]);
});

function checkCourse(cell, dir, layout, a, b) {
  const yaw = (Math.floor(cell / stride) * 2 * Math.PI) / directions;
  const course = Math.atan2((b.y - a.y) / Math.sin(elevation(layout)), dir * (b.x - a.x));
  assert.ok(Math.cos(yaw - course) > Math.cos(0.22), `facing ${yaw} on course ${course}`);
}

test('turns follow the floor across the angle seam without skipping a stride', () => {
  for (const [side, layout] of angles) {
    const dir = side === 'player' ? 1 : -1;
    const track = Array.from({ length: 65 }, (_, i) => {
      const t = Math.min(1, Math.max(0, (i - 16) / 32));
      return { offset: i, x: -dir * t, y: 0.28 * t * (1 - t), progress: t };
    });
    const poses = travelPoses(track, { side, layout, id: 'loop', cycles: 2 });
    const rest = readyCell(side, layout);
    const angle = (cell) =>
      cell === rest ? facing('loop', side, layout) : (Math.floor(cell / stride) * 2 * Math.PI) / directions;
    let previous = rest;
    for (const { offset, cell } of poses) {
      assert.ok(Math.cos(angle(cell) - angle(previous)) > 0.85, 'turn takes a shortcut');
      if (offset > 18 && offset < 46) {
        checkCourse(cell, dir, layout, track[offset - 1], track[offset + 1]);
        assert.equal(cell % stride, Math.round(track[offset].progress * 2 * stride) % stride);
      }
      previous = cell;
    }
    assert.equal(previous, rest);
  }
});

test('a tight flying turn can cross zero twice without leaving the atlas or jumping a heading', () => {
  const { poses } = crossing({
    height: 700,
    lead: { x: 500, y: 350, width: 205 },
    bench: { x: 600, y: 390, width: 95 },
    gait: 'fly', other: 'fly', side: 'player', arriving: true,
  });
  let previous = -1;
  for (const { cell, offset } of poses.slice(1, -1)) {
    assert.ok(cell >= 0 && cell < directions * stride);
    assert.ok(offset > 0 && offset < 1);
    const row = Math.floor(cell / stride);
    const change = (row - previous + directions) % directions;
    assert.ok(change <= 1 || change === directions - 1);
    previous = row;
  }
});

test('on both sides switching paths meet at the marks with separate lanes and neutral poses', () => {
  for (const side of ['player', 'rival']) {
    const player = side === 'player';
    const options = {
      side,
      height: 540,
      lead: { x: 190, y: player ? 410 : 280, width: 220 },
      bench: { x: player ? 130 : 260, y: player ? 510 : 180, width: 100 },
    };
    for (const gait of ['run', 'fly', 'float', 'bound', 'drive', 'roll', 'scuttle']) {
      const other = gait === 'run' ? 'fly' : 'run';
      const back = crossing({ ...options, gait, other, arriving: false });
      const next = crossing({ ...options, gait: other, other: gait, arriving: true });
      assert.notEqual(back.high, next.high);
      assert.equal(back.body[0].transform, next.body.at(-1).transform);
      assert.equal(back.body.at(-1).transform, next.body[0].transform);
      const middle = (route) => parseFloat(route.body[24].transform.split('(')[1]);
      assert.ok(Math.abs(middle(back) - middle(next)) > 65, gait);
      for (const route of [back, next]) {
        assert.equal(route.poses[0].cell, readyCell(side));
        assert.equal(route.poses.at(-1).cell, readyCell(side));
        assert.ok(route.poses.every(({ cell }) => cell >= 0 && cell < stride * travelRows));
        assert.ok(route.body.every((k) => k.transform.endsWith(player ? 'scaleX(1)' : 'scaleX(-1)')));
        const foot = (i) => {
          const [x, y] = route.ground[i].transform.slice(12).split(',').map(parseFloat);
          return { x, y };
        };
        for (const i of [14, 24, 34]) {
          const frame = route.poses.findLast((p) => p.offset <= i / 48);
          checkCourse(frame.cell, player ? 1 : -1, 'wide', foot(i - 2), foot(i + 2));
        }
      }
    }
  }
});

test('dashes, slams and close attacks travel, while shells and support stay on the pad', () => {
  for (const { id, moves } of FIGHTERS)
    for (const move of moves) {
      const recipe = signature(id, move.id);
      if (!move.power || recipe.icon === 'shell') assert.equal(recipe.melee, false, move.id);
      if (['dash', 'track', 'slam'].includes(recipe.path) || ['swift-hands', 'inhibition'].includes(move.id))
        assert.ok(recipe.melee, move.id);
    }
});

test('each melee swing connects on its release frame and runs back to the original mark', () => {
  for (const layout of Object.keys(bearing))
    for (const dir of [1, -1]) {
      const portrait = layout === 'tall' || layout === 'mat';
      const width = portrait ? 380 : 1300;
      const player = { x: width * (portrait ? 0.46 : 0.35), y: portrait ? 420 : 490, width: portrait ? 235 : 460 };
      const rival = { x: width * (portrait ? 0.54 : 0.65), y: portrait ? 270 : 425, width: portrait ? 200 : 410 };
      for (const [id, target, moves, hits] of [
        ['agent-pets', 'jarhead', 'run-cycle', 3],
        ['jarhead', 'powerlifting', 'swift-hands', 1],
        ['powerlifting', 'agent-pets', 'primary-mark', 1],
        ['sandbox-arena', 'claude-of-tanks', 'side-by-side', 2],
        ['td-station', 'cotfly', 'centaur-stables', 3],
      ]) {
        const a = { ...(dir === 1 ? player : rival), id, layout },
          b = { ...(dir === 1 ? rival : player), id: target, layout };
        const plan = approach(
          a,
          b,
          dir,
          { width },
          signature(id === 'td-station' ? 'princeton-td' : id, moves),
          Number(hits),
        );
        const [x, y] = contacts[String(id)][view(dir === 1 ? 'player' : 'rival', layout)][4][moves];
        const steps = meleeSteps(plan, 6, true);
        assert.deepEqual(plan.sample(0), plan.sample(plan.duration));
        assert.equal(steps[0][1], 6);
        assert.equal(steps.at(-1)?.[1], 0);
        assert.ok(steps.every(([time], i) => time >= 0 && time <= 1 && (!i || time >= steps[i - 1][0])));
        for (const ms of [215, (plan.back + plan.home) / 2]) {
          const pose = steps.findLast(([t]) => t * plan.duration <= ms);
          assert.ok(pose?.[2]);
          checkCourse(pose[1], dir, layout, plan.sample(ms - 8), plan.sample(ms + 8));
        }
        assert.ok(meleeSteps(plan, 6, false).every(([, cell, travel]) => !travel && cell < size * size));
        for (let i = 0; i < Number(hits); i++) {
          const time = contactTime + i * repeatTime;
          const pose = plan.sample(time);
          const scale = (a.width * pose.scale) / 160;
          assert.ok(Math.abs(a.x + pose.x + dir * (x - 80) * scale - plan.impact.x) < 0.001);
          assert.ok(Math.abs(a.y + pose.y - (112 - y) * scale - plan.impact.y) < 0.001);
          assert.ok(Math.abs(pose.lift) + Math.abs(pose.tilt) < 0.001);
          assert.equal(steps.find(([p]) => p === time / plan.duration)?.[1], cells.release[1]);
          if (i) {
            const swing = steps.filter(([t]) => t * plan.duration > time - repeatTime + 1 && t * plan.duration <= time + 1);
            assert.ok(swing.some(([, cell]) => cell === cells.draw[1]), moves + ' must draw back before striking again');
            assert.ok(swing.every(([, cell, travel]) => !travel && cell >= cells.draw[1]));
            const reload = plan.sample(time - 88);
            assert.ok(dir * (pose.x - reload.x) > a.width * 0.01);
          }
        }
      }
    }
});

test('each rolled hit fires, recoils and reloads on the move sheet without a jump to idle', () => {
  const roster = FIGHTERS.map(({ id, moves, ability }) => ({
    id,
    model: id === 'princeton-td' ? 'td-mortar' : id,
    moves: ability ? [...moves, ability] : moves,
  }));
  for (const [form, tower] of Object.entries(/** @type {Record<string,any>} */ (forms))) {
    roster.push({ id: 'princeton-td', model: 'td-' + form, moves: Object.values(tower.moves).flat() });
  }
  for (const { id, model, moves } of roster) {
    for (const move of moves) {
      const recipe = signature(id, move.id);
      if (recipe.melee || !move.hits) continue;
      const slot = sheetMoves(model).indexOf(recipe.move);
      assert.ok(slot >= 0, move.id);
      for (let hits = move.hits.min; hits <= move.hits.max; hits++) {
        const a = { id: model, layout: 'mat', x: 40, y: 250, width: 235, height: 188 };
        const b = { ...a, id: 'jarhead', x: 90, y: 105 };
        const flight = volley(a, b, 'player', recipe, hits);
        const steps = action('cast', 6, flight);
        const frames = steps.map(([p, cell]) => [p * flight.duration, moveCell(cell, slot)]);
        const tag = move.id + ' × ' + hits;
        const start = moveStart(slot);
        assert.ok(frames.every(([t], i) => !i || t > frames[i - 1][0]), tag);
        assert.equal(frames.at(-1)?.[1], 0, tag);
        if (hits === 1) {
          assert.deepEqual(steps, action('cast', 6));
          continue;
        }
        const stroke = frames.filter(([, cel]) => cel >= start).map(([, cel]) => cel - start);
        assert.equal(stroke.filter((cell) => cell === impact).length, hits, tag);
        assert.equal(stroke.filter((cell) => cell === loaded).length, hits, tag);
        assert.ok(stroke.every((c, i) => !i || Math.abs(c - stroke[i - 1]) <= 1), tag);
        for (const dir of [-1, 1]) {
          const keys = firingMotion(flight, a.width, dir, dir === -1);
          const { x, y } = flight.brace;
          assert.ok(keys.every(({ offset }, i) => !i || offset > keys[i - 1].offset), tag);
          assert.equal(keys.filter((k) => k.tilt).length, hits, tag);
          for (const shot of flight.shots) {
            const still = keys.filter((k) => k.offset * flight.duration <= shot.launch + 0.001).at(-1);
            assert.ok(still && still.x === x && still.y === y && !still.tilt, tag);
            const pose = frames.findLast(([t]) => t <= shot.launch + 0.001);
            assert.equal(pose?.[1], start + loaded, tag);
          }
          for (const [i, { launch, clear, peak }] of flight.bursts.entries()) {
            const group = flight.shots.filter((s) => s.group === i);
            assert.equal(group[0].launch, launch, tag);
            assert.equal(group.at(-1)?.launch, clear, tag);
            const recoil = keys.find((k) => k.offset === peak / flight.duration);
            assert.ok(recoil && dir * (recoil.x - x) < 0, tag);
            assert.ok(frames.some(([t, cell]) => t > clear && t < launch + repeatTime && cell === start + impact), tag);
          }
        }
      }
    }
  }
});

test('every ranged move leaves a loaded joint and reaches the visible defender on its hit frame', () => {
  const roster = FIGHTERS.map(({ id, moves }) => ({ id, model: id === 'princeton-td' ? 'td-mortar' : id, moves }));
  for (const [form, tower] of Object.entries(/** @type {Record<string,any>} */ (forms)))
    roster.push({ id: 'princeton-td', model: 'td-' + form, moves: Object.values(tower.moves).flat() });

  for (const side of ['player', 'rival']) {
    const player = side === 'player';
    const target = player ? 'rival' : 'player';
    for (const layout of Object.keys(bearing)) {
      const portrait = layout === 'tall' || layout === 'mat';
      const near = portrait ? { x: 57, y: 252, width: 235, height: 188 } : { x: 225, y: 119, width: 450, height: 360 };
      const far = portrait ? { x: 103, y: 127, width: 205, height: 164 } : { x: 630, y: 108, width: 390, height: 312 };
      for (const id of ['jarhead', 'claude-of-tanks', 'sandbox-arena', 'agent-pets']) {
        const b = { id, layout, ...(player ? far : near) };
        const bytes = frame(id, 0, target, undefined, undefined, layout);
        const touches = ({ x, y }) => {
          const u = Math.round((player ? 1 - (x - b.x) / b.width : (x - b.x) / b.width) * 160);
          const v = Math.round(((y - b.y) * 128) / b.height);
          return u >= 0 && u < 160 && v >= 0 && v < 128 && !!bytes[(v * 160 + u) * 4 + 3];
        };
        for (const f of roster)
          for (const move of f.moves) {
            const recipe = signature(f.id, move.id);
            if (!move.power || recipe.melee) continue;
            const a = { id: f.model, layout, ...(player ? near : far) };
            const hits = move.hits?.max || 1;
            const v = volley(a, b, side, recipe, hits);
            const ports = launches[a.id][view(side, layout)].ports;
            const origins = ports['move:' + move.id];
            assert.ok(origins?.length, f.model + '/' + move.id);
            const cast = action('cast', 5, v);
            assert.equal(v.first, fireAt * shotTime);
            assert.equal(new Set(v.shots.map((s) => s.arrival)).size, hits);
            if (recipe.icon === 'shell') assert.equal(v.shots.length, hits);
            for (const shot of v.shots) {
              const tag = side + ' ' + f.model + ' ' + move.id + ' vs ' + id;
              const [x, y] = origins[shot.i % origins.length];
              const start = shot.at(progress(shot, shot.launch));
              assert.equal(cast.filter(([p]) => p * v.duration <= shot.launch).at(-1)[1], cells.draw[1], tag);
              assert.ok(Math.abs(start.x - a.x - v.brace.x - a.width * (player ? x / 160 : 1 - x / 160)) < 0.01, tag);
              assert.ok(Math.abs(start.y - a.y - v.brace.y - (a.height * y) / 128) < 0.01, tag);
              if (start.angle != null) {
                const p = shot.at(shot.straight || 0.00001);
                assert.ok(Math.abs(Math.sin(Math.atan2(p.y - start.y, p.x - start.x) - start.angle)) < 0.002, tag);
              }
              for (let i = 0; i < 9; i++) assert.ok(!touches(shot.at(i / 10)), tag + ' early at ' + i);
              assert.ok(touches(shot.at(progress(shot, shot.arrival))), tag);
            }
          }
      }
    }
  }
});

test('a volley presents contact once per rolled hit across uneven frame rates and speed changes', () => {
  const a = { id: 'td-lab', x: 35, y: 300, width: 235, height: 188 };
  const b = { id: 'cotfly', x: 100, y: 120, width: 208, height: 166 };
  const recipe = signature('princeton-td', 'chain-lightning');
  const v = volley(a, b, 'player', recipe, 7);
  for (const dt of [16.67, 33, 67, 105]) {
    const seen = [];
    for (let ms = 0; ms < v.duration; ms += dt) {
      const step = flightFrame(v, ms - dt, ms);
      if (step.hit !== undefined) {
        assert.equal(step.ms, v.arrivals[step.hit]);
        seen.push(step.hit);
      }
    }
    assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 6]);
  }
  const miss = volley(a, b, 'player', recipe, 1, true);
  assert.ok(Math.abs(miss.impact.x - b.x - b.width / 2) > b.width * 0.3);
});

test('individual losses reconcile exactly to the engine after mitigation, overkill and Relaunch', () => {
  for (let hits = 1; hits <= 7; hits++) {
    for (const [from, to] of [
      [340, 188],
      [328, 175],
      [28, 0],
      [5, 1],
      [1, 1],
      [1, 0],
    ]) {
      const hit = Object.freeze({ hits, damage: from - to, hp: Object.freeze([from, to]) });
      const steps = damageSteps(hit);
      assert.equal(steps.length, hits);
      let hp = from;
      for (const step of steps) {
        assert.ok(Number.isInteger(step.damage) && step.damage >= 0);
        hp -= step.damage;
        assert.equal(hp, step.hp);
        assert.ok(hp >= to);
      }
      assert.equal(hp, to);
      assert.equal(from - hp, hit.damage);
    }
  }
  assert.deepEqual(
    damageSteps({ hp: [31, 0], hits: 3 }).map((s) => s.damage),
    [10, 10, 11],
  );
});

test('melee contacts follow the same impact frame clock as ranged attacks', () => {
  const a = { id: 'agent-pets', x: 170, y: 412, width: 234 },
    b = { id: 'jarhead', x: 209, y: 261, width: 200 };
  const plan = approach(a, b, 1, { width: 380 }, signature(a.id, 'run-cycle'), 3);
  const at = plan.arrivals;
  assert.deepEqual(at, [contactTime, contactTime + repeatTime, contactTime + 2 * repeatTime]);
  for (const [i, ms] of at.entries()) {
    assert.deepEqual(flightFrame(plan, ms - 16, ms + 16), { ms, hit: i });
    assert.equal(flightFrame(plan, ms + 16, ms + 32).hit, undefined);
  }
});

test('each trainer follows the same charge out and back, with lift independent of the turn', () => {
  for (const rear of [false, true]) {
    const dir = rear ? 1 : -1;
    const eye = { x: 0, y: 70, floor: 150, height: 120, home: -dir * 22 };
    const near = { x: dir * 100, floor: 150, y: 110 };
    const far = { x: dir * 160, floor: 150 - dir * 135, y: 110 - dir * 135 };
    const air = sightline(eye, { ...near, y: 35 }, rear);
    assert.equal(air.yaw, sightline(eye, near, rear).yaw);
    assert.equal(air.pitch, -1);
    assert.equal(sightline(eye, near, rear).pitch, 1);
    const path = watchPath(eye, rear, [near, far, far, near, near], 1420);
    assert.ok(path.some(({ column }) => bearings[column] * dir < -44));
    assert.equal(bearings[path[0].column], eye.home);
    assert.equal(path[0].column, path.at(-1)?.column);
    const short = watchPath(eye, rear, [far, far], 240);
    assert.equal(bearings[short.at(-1)?.column], eye.home);
    assert.equal(short.at(-1)?.pitch, 0);
    for (const [i, key] of path.entries()) {
      if (i) assert.ok(Math.abs(key.column - path[i - 1].column) <= 1);
    }
    for (const name of ['cast', 'enter', 'throw']) {
      const poses = gesture(rear, name).map(([offset, cell]) => ({ offset, cell }));
      const frames = watchFrames(poses, path, rear);
      for (const { backgroundPosition, easing } of frames) {
        const [x, y] = backgroundPosition.split(' ').map(parseFloat);
        assert.equal(easing, 'step-end');
        assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
        assert.equal(y > 50, rear);
      }
    }
  }
});

test('trainers hand off at the crossing and watch a forced replacement from the start', () => {
  const lane = (x) => Array.from({ length: 21 }, (_, i) => ({ offset: i / 20, x, y: 120, floor: 170 }));
  const back = lane(20), incoming = lane(90);
  const watch = switchFocus(back, incoming, false);
  assert.equal(watch[0].x, 20);
  assert.ok(watch[10].x > 20 && watch[10].x < 90);
  assert.equal(watch[20].x, 90);
  assert.deepEqual(switchFocus(back, incoming, true), incoming);
});

test('trainer reactions sample the eight by four sheet without moving layout boxes', () => {
  const images = [{}, {}];
  const el = { firstElementChild: { children: images }, querySelector: () => null };
  for (const rear of [false, true]) {
    const cels = [];
    coach(el, rear, 'throw', throwTime, (node, frames) => {
      if (!images.includes(node)) return;
      for (const frame of frames) {
        assert.ok(!('left' in frame || 'top' in frame));
        if (frame.opacity) cels.push(frame.translate);
      }
    });
    assert.ok(cels.includes(rear ? '-87.5% -25%' : '-75% 0%'));
    assert.ok(cels.includes(rear ? '-62.5% -25%' : '-50% 0%'));
  }
});

test('trainer reactions recover to the right view and the final poses match their held cells', () => {
  for (const rear of [false, true]) {
    const idle = rear ? 12 : 0;
    const last = { hurt: idle, out: idle, crit: idle, win: 8, lose: 9, draw: 11, enter: idle, throw: idle };
    for (const [name, end] of Object.entries(last)) {
      const steps = gesture(rear, name);
      let previous = -1;
      for (const [offset, cell] of steps) {
        assert.ok(offset > previous && offset <= 0.92);
        assert.ok(Number.isInteger(cell) && cell >= 0 && cell < 16);
        previous = offset;
      }
      assert.equal(steps.at(-1)?.[1], end);
    }
    assert.ok(gesture(rear, 'crit').some(([, cell]) => cell === 8));
    assert.notDeepEqual(gesture(rear, 'hurt'), gesture(rear, 'out'));
    const hold = 4 * repeatTime;
    const brace = gesture(rear, 'hurt', hold);
    assert.ok(brace[1][0] * (430 + hold) < 20);
    assert.ok(brace[2][0] * (430 + hold) > hold);
  }
});

test('both rows exchange cards in table coordinates and lift the incoming print clear of the retiring one', () => {
  const active = { offsetWidth: 160, offsetLeft: 345, offsetTop: 294 };
  for (const dir of [1, -1]) {
    const reserve = { offsetWidth: 120, offsetLeft: 345 + dir * 285, offsetTop: 294 + dir * 35 };
    const { incoming, outgoing } = exchangePath(active, reserve, dir);
    assert.ok(
      incoming.stock[0].transform.startsWith(`translate3d(${dir * 285}px,${dir * 35}px,0px) rotate(0deg) scale(0.75)`),
    );
    assert.ok(
      outgoing.stock[0].transform.startsWith(
        `translate3d(${-dir * 285}px,${-dir * 35}px,0px) rotate(0deg) scale(${4 / 3})`,
      ),
    );
    const lift = (track) => Number(track[1].transform.split(',')[2].split('px')[0]);
    assert.ok(lift(incoming.stock) > lift(outgoing.stock) && lift(outgoing.stock) > 0);
    for (const { stock, shadow } of [incoming, outgoing]) {
      assert.equal(lift(shadow), 0);
      assert.equal(shadow[1].offset, stock[1].offset);
      assert.equal(stock.at(-1)?.transform, 'none');
    }
  }
});

test('normal attacks stay still and decisive hits zoom around the board centre in both modes', () => {
  for (const box of [
    { width: 1360, height: 610 },
    { width: 378, height: 540 },
  ]) {
    const { width, height } = box;
    const near = { id: 'agent-pets', x: width * 0.35, y: height * 0.715, width: height * 0.35 };
    const far = { id: 'jarhead', x: width * 0.65, y: height * 0.39, width: height * 0.31 };
    for (const dir of [1, -1]) {
      const [a, b] = dir === 1 ? [near, far] : [far, near];
      const melee = approach(a, b, dir, box, signature('agent-pets', 'run-cycle'), 3);
      const ranged = volley(
        { ...a, height: a.width * 0.8 },
        { ...b, height: b.width * 0.8 },
        dir === 1 ? 'player' : 'rival',
        signature('claude-of-tanks', 'column-fire'),
        5,
      );
      for (const timing of [melee, ranged])
        for (const arena of [false, true]) {
          assert.equal(attackCamera(box, timing, 1, arena), undefined);
          const accent = timing === melee ? 'crit' : 'ko';
          const view = attackCamera(box, { ...timing, accent }, 1, arena);
          assert.ok(view);
          const { duration, frames } = view;
          const { arrivals, duration: length } = timing;
          // No actor coordinates, movement samples, impact point, or projectile path.
          const clock = { arrivals, duration: length, accent };
          assert.deepEqual(attackCamera(box, clock, 1, arena)?.frames, frames);
          const peak = Math.max(...frames.map((f) => f.zoom));
          assert.ok(peak > 1 && peak <= 1.2);
          const fast = attackCamera(box, clock, 3, arena);
          assert.ok(fast && Math.max(...fast.frames.map((f) => f.zoom)) < peak);
          const lastHit = timing.arrivals.at(-1);
          assert.ok(lastHit != null && duration > lastHit && duration <= timing.duration);
          assert.equal(frames[0].offset, 0);
          assert.equal(frames.at(-1)?.offset, 1);
          assert.equal(frames[0].zoom, 1);
          assert.equal(frames.at(-1)?.zoom, 1);
          for (const [i, { x, y, offset, zoom }] of frames.entries()) {
            assert.equal(x, 0);
            assert.equal(y, 0);
            if (i) assert.ok(offset > frames[i - 1].offset);
            const ms = offset * duration;
            if (ms >= timing.arrivals[0] + 39 && ms <= lastHit + 80) assert.equal(zoom, peak);
            if (ms > lastHit + 80) assert.ok(zoom <= frames[i - 1].zoom);
          }
          const atPeak = frames.filter((frame) => frame.zoom === peak);
          assert.ok(atPeak[0].offset * duration < timing.arrivals[0] + 40);
          const release = atPeak.at(-1);
          assert.ok(release && release.offset * duration > lastHit);
        }
    }
  }
});

test('Arena tracks the chosen lane, including on centred ultrawide fields and forced replacements', () => {
  for (const [width, height, gutter] of [
    [375, 540, 0],
    [1800, 600, 210],
  ]) {
    const box = { left: 15, top: 72, width, height };
    const plane = { left: box.left + gutter, top: box.top };
    for (const side of ['player', 'rival']) {
      const dir = side === 'player' ? 1 : -1;
      const x = (u) => (dir > 0 ? u : 1 - u) * (width - 2 * gutter);
      const lead = { x: x(0.36), y: height * 0.7, width: height * 0.5 };
      const bench = { x: x(0.08), y: height * (dir > 0 ? 0.9 : 0.4), width: 110 };
      for (const gait of ['run', 'fly', 'down']) {
        const spec = { lead, bench, side, height };
        const a = crossing({ ...spec, arriving: false, gait, other: 'float' });
        const b = crossing({ ...spec, arriving: true, gait: 'float', other: gait });
        const track = switchPath(box, plane, a.focus, b.focus, 1);
        assert.equal(track[0].zoom, 1);
        assert.equal(track.at(-1).zoom, 1);
        assert.ok(track[24].zoom > 1.2 && dir * track[24].x > 0);
        for (const [i, frame] of track.entries()) {
          assert.equal(frame.offset, b.body[i].offset);
          assert.ok(Math.max(Math.abs(frame.x), Math.abs(frame.y)) <= (frame.zoom - 1) / 2 + 1e-8);
          if (i) assert.ok(Math.abs(frame.zoom - track[i - 1].zoom) < 0.03);
        }
      }
    }
  }
});

test('a critical combo slows once, with knockout taking precedence on its last contact', () => {
  assert.equal(accentFor(null, 0), undefined);
  assert.equal(accentFor({ hits: 1, crit: false, ko: false }, 0), undefined);
  assert.equal(accentFor({ crit: true }, 0), 'crit');
  for (const ko of [false, true]) {
    const hit = { hits: 4, crit: true, ko };
    assert.deepEqual(
      [0, 1, 2, 3].map((i) => accentFor(hit, i)),
      [undefined, undefined, undefined, ko ? 'ko' : 'crit'],
    );
  }
});

test('the slow motion curve agrees with the effects clock at all speeds and resumes at full speed', () => {
  for (const accent of ['crit', 'ko']) {
    const clock = impactClock(accent);
    assert.equal(clock.elapsed(-1), -1);
    assert.equal(clock.elapsed(0), 0);
    assert.ok(clock.elapsed(80) < 21);
    assert.equal(clock.elapsed(600), 600 - clock.extra);
    for (let t = 1; t <= 450; t++) {
      const dt = clock.elapsed(t) - clock.elapsed(t - 1);
      assert.ok(dt > 0 && dt <= 1);
    }
    for (const rate of [1, 1.5, 2, 3]) {
      let curve;
      const animation = {
        currentTime: 480 / rate,
        effect: {
          getTiming: () => ({ duration: 980 / rate, easing: 'linear' }),
          updateTiming: (opts) => {
            curve = opts;
          },
        },
      };
      clock.stretch(animation, rate);
      assert.ok(curve);
      assert.equal(Math.round(curve.duration * rate), 980 + clock.extra);
      for (const stop of curve.easing.slice(7, -1).split(',').slice(1, -1)) {
        const [y, x] = stop.split(' ').map(parseFloat);
        const t = (x * curve.duration * rate) / 100 - 480;
        assert.ok(Math.abs(y * 980 - 480 - clock.elapsed(t)) < 1e-6);
      }
    }
  }
});

test('both attack cameras land on the exact starting transform of the replacement', () => {
  for (const [width, height] of [
    [1360, 610],
    [378, 540],
  ])
    for (const dir of [1, -1]) {
      const side = dir === 1 ? 'rival' : 'player';
      const box = { width, height, left: 13, top: 77 };
      const a = { id: 'agent-pets', x: width * (0.5 - dir * 0.15), y: height * 0.65, width: height * 0.45 };
      const lead = { id: 'jarhead', x: width - a.x, y: height * 0.5, width: height * 0.39 };
      const bench = { x: width * (0.5 + dir * 0.38), y: height * 0.38, width: height * 0.2 };
      const plan = approach(a, lead, dir, box, signature('agent-pets', 'run-cycle'), 3);
      const knockout = { ...plan, accent: 'ko' };
      const held = attackCamera(box, knockout, 1, true, true)?.frames.at(-1);
      assert.ok(held);
      const lane = { lead, bench, height, side };
      const last = crossing({ ...lane, gait: 'down', other: 'fly', arriving: false });
      const next = crossing({ ...lane, gait: 'fly', other: 'down', arriving: true });
      const swap = switchPath(box, box, last.focus, next.focus, 1, held);
      assert.deepEqual(swap[0], { ...held, offset: 0 });
      assert.equal(swap.at(-1).zoom, 1);
      for (const arena of [false, true]) {
        const view = attackCamera(box, knockout, 1, arena, true);
        assert.ok(view);
        const { frames } = view;
        assert.ok(frames.every(({ x, y }) => x === 0 && y === 0));
        assert.equal(frames.at(-1)?.zoom, Math.max(...frames.map((f) => f.zoom)));
        assert.ok(frames.at(-1).zoom > 1);
      }
      const shake = kickFrames(box, dir, true, 1);
      for (const frame of shake) {
        const [x, y] = frame.translate.split(' ').map(parseFloat);
        assert.ok(Math.max(Math.abs(x), Math.abs(y)) <= ((Number(frame.scale) - 1) * Math.min(width, height)) / 2);
      }
      assert.equal(shake.at(-1)?.scale, '1');
    }
});

test('trainers have a view for each field and a stance that starts on the resting pose', async () => {
  const roster = JSON.parse(
    readFileSync(new URL('../public/battle/media/trainers/roster.json', import.meta.url)).toString(),
  );
  for (const { id } of roster.trainers) {
    const sheets = ['', 'tall/', 'diagonal/'].map((dir) => assets('people/' + dir + id + '.webp'));
    assert.equal(new Set(sheets.map((sheet) => sheet.toString('base64'))).size, 3, id);
    const original = await sharp(readFileSync(new URL(`../public/battle/media/trainers/${id}.png`, import.meta.url)))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const turns = assets('people/gaze/' + id + '.webp');
    assert.ok(turns.length < 72 * 1024);
    const { data, info } = await sharp(turns).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height], [96 * bearings.length, 128 * looks.length * 2]);
    for (const rear of [0, 1]) {
      // Head and shoulders turn independently above planted feet.
      const idle = rear * looks.length + looks.findIndex(([p, n]) => p === 0 && n === 0);
      const band = (column, top, height) => Buffer.concat(Array.from({ length: height }, (_, i) => {
        const start = ((idle * 128 + top + i) * info.width + column * 96) * 4;
        return data.subarray(start, start + 96 * 4);
      }));
      assert.notDeepEqual(band(2, 15, 20), band(8, 15, 20), id);
      assert.notDeepEqual(band(2, 40, 18), band(8, 40, 18), id);
      assert.deepEqual(band(2, 94, 34), band(8, 94, 34), id);
      // The release object and fingers must stay on their original marks.
      const cell = rear ? 15 : 6;
      const row = rear * looks.length + looks.findIndex(([p]) => p === 2);
      for (let y = 0; y < 128; y++) {
        const x = rear ? 74 : 0;
        const start = ((Math.floor(cell / 4) * 128 + y) * original.info.width + (cell % 4) * 96 + x) * 4;
        for (let j = 0; j < bearings.length; j++) {
          const at = ((row * 128 + y) * info.width + j * 96 + x) * 4;
          for (let i = 3; i < 22 * 4; i += 4) assert.equal(data[at + i], original.data[start + i], id);
        }
      }
    }
    for (const [index, sheet] of sheets.entries()) {
      assert.ok(sheet.length < 40 * 1024, id);
      const { width, height } = await sharp(sheet).metadata();
      assert.deepEqual([width, height], [people.columns * 96, people.rows * 128]);
      const cels = await Promise.all(
        Array.from({ length: people.columns * people.rows }, (_, i) =>
          sharp(sheet)
            .extract({ left: (i % people.columns) * 96, top: Math.floor(i / people.columns) * 128, width: 96, height: 128 })
            .ensureAlpha()
            .raw()
            .toBuffer(),
        ),
      );
      assert.ok(cels[0].equals(cels[16]) && cels[12].equals(cels[24]), id + ' starts its stance at rest');
      // Joining the tracking animation must not replace a head or move
      // the release hand. Compare the actual atlases, including alpha.
      for (const rear of [0, 1]) {
        const home = homeBearing(['wide', 'tall', 'diagonal'][index]) * (rear ? -1 : 1);
        const col = bearings.indexOf(home);
        for (const [pose, cell] of poses[rear].entries()) {
          const row = rear * looks.length + looks.findIndex(([p, n]) => p === pose && n === 0);
          const same = Array.from({ length: 128 }, (_, y) => {
            const start = ((row * 128 + y) * info.width + col * 96) * 4;
            return data.subarray(start, start + 96 * 4);
          });
          assert.ok(Buffer.concat(same).equals(cels[cell]), `${id} at ${home} degrees, cell ${cell}`);
        }
      }
      for (const row of [16, 24]) assert.ok(new Set(cels.slice(row, row + 8).map((c) => c.toString('base64'))).size > 3, id);
      // The turned pose must differ from the one that looks at the camera.
      const facing = (cell) =>
        cels[cell].some((value, i) => {
          const x = (i >> 2) % 96, y = Math.floor((i >> 2) / 96);
          const at = (((cell >> 2) * 128 + y) * original.info.width + (cell % 4) * 96 + x) * 4 + (i & 3);
          return cels[cell][(i & ~3) + 3] && value !== original.data[at];
        });
      assert.ok(facing(0), id + ' looks at the rival');
      if (index !== 1) assert.ok(facing(12), id + ' looks across the field');
    }
  }
});

test('each trainer releases once on the throwing cel before following through empty-handed', () => {
  const rival = openingCue(false);
  assert.ok(openingCue(true).lead > rival.land + 536);
  for (const rear of [false, true]) {
    const { lead, toss, land } = openingCue(rear);
    const cells = gesture(rear, 'throw');
    assert.equal(cells[2][1], rear ? 15 : 6);
    assert.equal(cells[3][1], rear ? 13 : 4);
    assert.equal(lead + cells[2][0] * throwTime + 45, toss);
    assert.equal(lead + cells[3][0] * throwTime, toss);
    assert.ok(land > toss && land < lead + throwTime);
  }
});

test('Arena pans to both trainers and landing marks and hands off to the exact playable view', () => {
  for (const [width, height, phone] of [
    [1250, 564, 0],
    [824, 270, 0],
    [380, 540, 1],
    [400, 340, 1],
  ]) {
    const plane = Math.min(width, height * 2.3);
    const teams = [false, true].map((player) => ({
      player,
      ...openingCue(player),
      coachX: width / 2 + plane * (player ? -0.36 : 0.35),
      coachY: height * (phone && !player ? 0.5 : 0.57),
      coachHeight: height * (phone ? 0.26 : 0.41),
      x: width / 2 + plane * (player ? -1 : 1) * (phone ? 0.04 : 0.15),
      y: height * (phone ? (player ? 0.78 : 0.5) : player ? 0.75 : 0.66),
      width: height * (phone ? 0.45 : 0.78),
    }));
    const { frames, duration, sample } = openingPath({ width, height }, teams);
    const wide = { zoom: 1, x: 0, y: 0 };
    assert.deepEqual(frames[0], { ...wide, offset: 0 });
    assert.deepEqual(frames.at(-1), { ...wide, offset: 1 });
    assert.ok(duration > teams[1].land + 536);
    for (const { coachX, x, y, toss, land } of teams) {
      const close = sample(toss),
        arrival = sample(land);
      assert.ok(close.zoom > 1.7 && close.zoom > arrival.zoom);
      const trainer = 0.5 + close.x + (coachX / width - 0.5) * close.zoom;
      assert.ok(trainer > 0.2 && trainer < 0.8);
      const pad = 0.5 + arrival.x + (x / width - 0.5) * arrival.zoom;
      assert.ok(pad > 0.27 && pad < 0.73);
      const ground = 0.5 + arrival.y + (y / height - 0.5) * arrival.zoom;
      assert.ok(ground > 0.4 && ground < 0.92);
    }
    for (const [i, frame] of frames.entries()) {
      if (!i) continue;
      const before = frames[i - 1];
      assert.ok(frame.offset > before.offset);
      assert.ok(Math.abs(frame.zoom - before.zoom) < 0.1);
      assert.ok(Math.abs(frame.x - before.x) < 0.08);
      assert.ok(Math.abs(frame.y) <= (frame.zoom - 1) * 0.465 + 1e-6);
    }
  }
});

test('the last knockout leads into one pan that frames both winners on either side', () => {
  for (const [width, height] of [
    [1280, 560],
    [379, 541],
    [824, 272],
  ]) {
    const phone = width < height;
    const box = { width, height, left: 14, top: 68 };
    for (const dir of [-1, 1]) {
      const make = (x, y, w, h) => ({
        left: box.left + width * (0.5 + dir * x) - w / 2,
        right: box.left + width * (0.5 + dir * x) + w / 2,
        bottom: box.top + height * y,
        height: h,
        width: w,
      });
      const trainer = make(0.36, 0.78, phone ? width * 0.28 : height * 0.31, height * (phone ? 0.26 : 0.41));
      const actor = make(phone ? 0.04 : 0.15, 0.83, phone ? width * 0.62 : height * 0.78, height * (phone ? 0.35 : 0.62));
      const clock = { arrivals: [450], duration: 980, accent: 'ko' };
      const held = attackCamera(box, clock, 1, true, true)?.frames.at(-1);
      assert.ok(held);
      const { frames } = victoryPath(box, trainer, actor, held);
      assert.deepEqual(frames[0], { ...held, offset: 0 });
      const end = frames[frames.length - 1];
      assert.ok(end.zoom > 1);
      for (const target of [trainer, actor]) {
        const project = (x) => 0.5 + end.x + ((x - box.left) / width - 0.5) * end.zoom;
        assert.ok(project(target.left) > 0 && project(target.right) < 1);
      }
      for (let i = 1; i < frames.length; i++) {
        assert.ok(frames[i].offset > frames[i - 1].offset);
        assert.ok((frames[i].x - frames[i - 1].x) * dir <= 0);
      }
    }
  }
});

test('both victory cheers hit the trainer jump peaks and finish on the results cel', () => {
  for (const source of [0, 7, restCell.tired, restCell.guard]) {
    const steps = action('win', source);
    assert.deepEqual(steps[0], [0, source]);
    assert.deepEqual(steps.at(-1), [1, restCell.won]);
    for (const peak of [0.33, 0.67]) {
      assert.ok(steps.some(([t, c]) => Math.abs(t - peak) < 1e-6 && c === restCell.won));
    }
  }
});

test('the floating KO label clears the health bar through the last close-up', () => {
  const box = { width: 1250, height: 564 };
  const header = 92;
  const frames = [
    { offset: 0.4, zoom: 1.28, y: -0.025 },
    { offset: 0.8, zoom: 1.23, y: 0.035 },
  ];
  const label = knockoutLabelY(box, header, { frames, duration: 1000 }, 400);
  const top = label - 26 - 0.86 * 0.041 * box.width;
  for (const { zoom, y } of frames) {
    const projected = (top - box.height / 2) * zoom + (0.5 + y) * box.height;
    assert.ok(projected > header + 20);
  }
});

test('mat HP thresholds follow the current card, including the last hit of a volley', () => {
  assert.deepEqual([335, 168, 167, 84, 83, 1, 0].map((hp) => lifeTone(hp, 335)),
    ['full', 'full', 'half', 'half', 'low', 'low', 'out']);
  const volley = damageSteps({ hp: [75, 0], hits: 3 });
  assert.deepEqual(volley.map(({ hp }) => lifeTone(hp, 100)), ['half', 'low', 'out']);
});

test('a played move leaves the displayed pose, lands flat and returns to its exact slot', () => {
  for (const width of [57, 82, 128]) {
    const mark = playMark(width, -58, 72, width < 100);
    for (const dir of [-1, 1]) {
      const home = { x: dir * width * 1.4, y: 210, angle: dir * 8, scale: 1 };
      const drag = { x: dir * 90, y: -40, angle: -dir * 6, scale: 1.05 };
      const back = playPath(home, mark, width, true);
      for (const start of [home, drag]) {
        const out = playPath(start, mark, width, false);
        assert.equal(out.card[0].transform,
          `translate3d(${start.x}px,${start.y}px,0px) rotate(${start.angle}deg) scale(${start.scale}) rotateY(0deg)`);
        assert.equal(out.card.at(-1)?.transform, back.card[0].transform);
        assert.equal(out.shadow.at(-1)?.transform, back.shadow[0].transform);
        assert.equal(out.tilt.at(-1)?.transform, 'var(--view)');
        assert.equal(out.tilt[0].transform, back.tilt.at(-1)?.transform);
        assert.notEqual(out.shadow[1].transform, out.card[1].transform);
        assert.equal(out.shadow.at(-1)?.opacity, 1);
        assert.equal(back.shadow.at(-1)?.opacity, 0);
        if (start === home) assert.equal(back.card.at(-1)?.transform, out.card[0].transform);
      }
    }
  }
});

test('rival backs slide clear, flip once and retrace the reveal into the same slot', () => {
  for (const angle of [-9, -3, 3, 9]) {
    const hand = { x: -angle * 5, y: -224, scale: .55, angle };
    const mat = { x: 12, y: 14, scale: .66, angle: 5 };
    const out = revealPath(hand, mat, 80, false);
    const back = revealPath(hand, mat, 80, true);
    for (const path of [out, back]) {
      assert.equal(path.card[0].offset, 0);
      assert.equal(path.card.at(-1)?.offset, 1);
      assert.ok(path.card.every((frame, i) => !i || frame.offset > path.card[i - 1].offset));
      assert.equal(path.card.filter((frame) => frame.transform.includes('rotateY(90deg)')).length, 1);
    }
    assert.match(out.card[0].transform, /rotateY\(180deg\)/);
    assert.match(out.card.at(-1)?.transform, /rotateY\(0deg\)/);
    assert.deepEqual(out.card.map(f => f.transform), back.card.reverse().map(f => f.transform));
    assert.equal(out.shadow.at(-1)?.opacity, 1);
    assert.equal(back.shadow.at(-1)?.opacity, 0);
  }
});

test('landscape moves clear the health display and the rival card', () => {
  for (const [width, left, right] of [[108, -45, 68], [128, -88, 117], [58, -35, 50]]) {
    const mark = playMark(width, left, right, false);
    const radians = Math.abs(mark.angle) * Math.PI / 180;
    const radius = width * mark.scale * (Math.cos(radians) + 1.25 * Math.sin(radians)) / 2;
    assert.ok(mark.x - radius > left);
    assert.ok(mark.x + radius < right);
  }
});

test('a deal lifts from each deck, turns once and settles at the exact fan angle or card well', () => {
  for (const dir of [1, -1]) for (const hand of [true, false]) {
    const angle = hand ? dir * 16 : 0;
    const flip = !hand || dir === 1;
    const path = dealPath({ x: dir * 200, y: -120, scale: 0.5, angle, pitch: hand ? 32 : 0, width: 110, dir, flip, hand });
    assert.equal(path[0].transform,
      `translate3d(${dir * 200}px,-120px,0px) rotate(0deg) scale(0.5) rotateX(${hand ? 32 : 0}deg) rotateY(${flip ? dir * 180 : 0}deg)`);
    assert.equal(path.at(-1)?.transform,
      `translate3d(0px,0px,0px) rotate(${angle}deg) scale(1) rotateX(0deg) rotateY(0deg)`);
    let turn = 180, offset = -1;
    for (const frame of path) {
      const roll = Math.abs(Number(/rotateY\((-?[\d.]+)deg/.exec(frame.transform)?.[1]));
      assert.ok(frame.offset > offset && roll <= turn);
      if (!flip) assert.equal(roll, 0);
      turn = roll;
      offset = frame.offset;
    }
  }
});
