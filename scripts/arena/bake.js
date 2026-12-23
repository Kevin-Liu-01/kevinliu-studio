// node scripts/arena/bake.js [id ...]  — all modelling and rasterization happens here, never in a tab.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { fieldEngine } from '../lib/field-engine.mjs';
import { FORMS } from '../../public/battle/shared/forms.js';
import { cells, size, moveStart, loaded, impact, sheetRows } from '../../src/battle/motion.js';
import { sheetMoves, signature } from '../../src/battle/attacks.js';
import { stride, travelRows } from '../../src/battle/travel.js';
import { bearing, frame, travelFrame } from './actors.js';
import { folder, view as viewKey } from '../../src/battle/facing.js';
import { W, H } from './pixel.js';
const { FIGHTERS } = await fieldEngine();
const target = fileURLToPath(new URL('../../src/battle/sheets/', import.meta.url));
fs.mkdirSync(target, { recursive: true });
// Pick a solid leading edge near the torso, ignoring narrow aerials, tips
// and stray particles. Angled or hollow shapes may have gaps even in a
// dense patch, so test the exact strike pixel as well.
function contactPoint(bytes) {
  let best = -Infinity,
    point;
  for (let y = 35; y <= 94; y++) {
    for (let x = W - 5; x > W / 2; x--) {
      if (!bytes[(y * W + x) * 4 + 3]) continue;
      let solid = 0;
      for (let j = -4; j <= 4; j++) for (let i = -7; i <= 0; i++) if (bytes[((y + j) * W + x + i) * 4 + 3]) solid++;
      if (solid < 60 || !bytes[(y * W + x - 2) * 4 + 3]) continue;
      const score = x - Math.abs(y - 66) * 0.42;
      if (score > best) {
        best = score;
        point = [x - 2, y];
      }
      break;
    }
  }
  if (!point) throw Error('No contact point');
  return point;
}
// Pick an opaque point on the incoming side of the body from sixteen angles.
// Baking these avoids a canvas readback or a collision scan on a phone.
function silhouette(bytes) {
  const solid = (x, y) => !!bytes[(y * W + x) * 4 + 3];
  let sum = 0,
    count = 0;
  for (let y = 0; y < H; y++)
    for (let x = 60; x < 100; x++)
      if (solid(x, y)) {
        sum += y;
        count++;
      }
  const cy = Math.round(sum / count);
  // Support points give the flight a tangent plane to approach. Discard
  // isolated effects and prefer a central point on long, flat edges.
  const boundary = [];
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      if (!solid(x, y)) continue;
      let density = 0;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (solid(x + k, y + j)) density++;
      if (density >= 14 && density < 25) boundary.push([x, y]);
    }
  const edge = Array.from({ length: 16 }, (_, i) => {
    const u = Math.cos((i * Math.PI) / 8),
      v = Math.sin((i * Math.PI) / 8);
    let best = -Infinity,
      point;
    for (const [x, y] of boundary) {
      const along = (x - 80) * u + (y - cy) * v;
      const across = (x - 80) * v - (y - cy) * u;
      const score = along - Math.abs(across) * 0.1;
      if (score > best) {
        best = score;
        point = [x, y];
      }
    }
    if (!point) throw Error('No silhouette');
    return point;
  });
  return { cy, edge };
}
const travelOnly = process.argv.includes('--travel');
const combatOnly = process.argv.includes('--combat-only');
const filter = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const forms = Object.keys(FORMS['princeton-td'].forms);
const all = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? forms.map((k) => 'td-' + k) : [f.id]));
const ids = filter.length ? filter : all;
const angles = ['rival', 'player'];
const layouts = Object.keys(bearing);
const views = layouts.flatMap((layout) => angles.map((side) => ({ side, layout })));
const key = ({ side, layout }) => viewKey(side, layout);
const place = (dir, id, { side, layout }) => {
  const path = dir + folder(layout, side);
  fs.mkdirSync(path, { recursive: true });
  return path + id + '.webp';
};
if (!travelOnly && !combatOnly) {
  const contacts = {},
    launches = {};
  for (const id of all) {
    contacts[id] = {};
    launches[id] = {};
    for (const view of views) {
      const { side, layout } = view;
      const rest = frame(id, 0, side, undefined, undefined, layout);
      const ports = {};
      frame(id, cells.draw[1], side, ports, undefined, layout);
      const strike = frame(id, cells.release[1], side, undefined, undefined, layout);
      launches[id][key(view)] = { ...silhouette(rest), ports };
      const reach = {};
      for (const [slot, move] of sheetMoves(id).entries()) {
        const recipe = signature(id.startsWith('td-') ? 'princeton-td' : id, move);
        if (recipe.melee) {
          reach[move] = contactPoint(frame(id, moveStart(slot) + impact, side, undefined, undefined, layout));
        } else {
          const emitters = {};
          frame(id, moveStart(slot) + loaded, side, emitters, undefined, layout);
          const origins = emitters[recipe.path] || emitters.main;
          if (origins) ports['move:' + move] = origins;
        }
      }
      contacts[id][key(view)] = [...contactPoint(rest), ...contactPoint(strike), reach];
    }
  }
  fs.writeFileSync(target + '../launches.json', JSON.stringify(launches) + '\n');
  fs.writeFileSync(target + '../contacts.json', JSON.stringify(contacts) + '\n');
  if (process.argv.includes('--contacts')) process.exit(0);
}
async function sheet(file, cols, rows, cel) {
  const tile = Buffer.alloc(W * H * 4 * cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const data = cel(i);
    for (let y = 0; y < H; y++) {
      const dest = ((Math.floor(i / cols) * H + y) * cols * W + (i % cols) * W) * 4;
      data.copy(tile, dest, y * W * 4, (y + 1) * W * 4);
    }
  }
  await sharp(tile, { raw: { width: W * cols, height: H * rows, channels: 4 } })
    .webp({ lossless: true, effort: rows > size && rows !== travelRows ? 4 : 5 })
    .toFile(file);
}
const travelDir = target + '../travel/';
fs.mkdirSync(travelDir, { recursive: true });
if (!combatOnly)
  for (const id of ids) {
    await sheet(travelDir + id + '.webp', stride, travelRows, (i) => travelFrame(id, i));
    console.log('travel', id);
  }
if (travelOnly) process.exit(0);
for (const id of ids) {
  for (const view of views)
    await sheet(place(target, id, view), size, sheetRows(sheetMoves(id)), (i) =>
      frame(id, i, view.side, undefined, undefined, view.layout),
    );
  console.log('sheets', id);
}
if (combatOnly) process.exit(0);
// One compact, native-resolution idle strip per angle. Only the four reserves
// are requested. Use every other idle cel and omit all of the combat poses.
const small = target + '../portraits/';
// Mat reserves are card faces.
const reserves = views.filter(({ layout }) => layout !== 'mat');
for (const id of ids)
  for (const view of reserves)
    await sheet(place(small, id, view), size, 1, (i) => frame(id, i * 2, view.side, undefined, undefined, view.layout));

if (!process.argv.includes('--sprites-only')) await import('./locations.js');
