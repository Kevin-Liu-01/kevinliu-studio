// node scripts/arena/bake.js [id ...]  — all modelling and rasterization happens here, never in a tab.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FIGHTERS } from '../../vendor/battle/vendor/engine.js';
import { FORMS } from '../../public/battle/shared/forms.js';
import { cells, size } from '../../src/battle/motion.js';
import { stride, travelRows } from '../../src/battle/travel.js';
import { frame, travelFrame } from './actors.js';
import { W, H } from './pixel.js';
const target = fileURLToPath(new URL('../../src/battle/sheets/', import.meta.url));
fs.mkdirSync(target + 'rear/', { recursive: true });
// Pick a solid leading edge near the torso, ignoring narrow aerials, tips
// and stray particles. The two camera angles project different silhouettes.
function contactPoint(bytes) {
  let best = -Infinity,
    point;
  for (let y = 35; y <= 94; y++) {
    for (let x = W - 5; x > W / 2; x--) {
      if (!bytes[(y * W + x) * 4 + 3]) continue;
      let solid = 0;
      for (let j = -4; j <= 4; j++) for (let i = -7; i <= 0; i++) if (bytes[((y + j) * W + x + i) * 4 + 3]) solid++;
      if (solid < 60) continue;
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
  let cy = Math.round(sum / count);
  // For hollow rigs choose the nearest solid row to the center of mass.
  for (let d = 0; d < 48; d++) {
    const row = [cy - d, cy + d].find((y) => solid(80, y) && solid(77, y) && solid(83, y));
    if (row !== undefined) {
      cy = row;
      break;
    }
  }
  const edge = Array.from({ length: 16 }, (_, i) => {
    const angle = (Math.PI * i) / 8;
    for (let r = 64; r >= 0; r--) {
      const x = Math.round(80 + r * Math.cos(angle)),
        y = Math.round(cy + r * Math.sin(angle));
      if (!solid(x, y)) continue;
      let density = 0;
      for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) if (solid(x + k, y + j)) density++;
      if (density >= 31 || r === 0) return r;
    }
    throw Error('No solid center');
  });
  return { cy, edge };
}
const travelOnly = process.argv.includes('--travel');
const filter = process.argv.slice(2).filter((arg) => arg !== '--travel');
const forms = Object.keys(FORMS['princeton-td'].forms);
const all = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? forms.map((k) => 'td-' + k) : [f.id]));
const ids = filter.length ? filter : all;
const angles = ['rival', 'player'];
if (!travelOnly) {
  const contacts = {},
    launches = {};
  for (const id of all) {
    contacts[id] = {};
    launches[id] = {};
    for (const side of angles) {
      const rest = frame(id, 0, side);
      const ports = {};
      frame(id, cells.draw[1], side, ports);
      launches[id][side] = { ...silhouette(rest), ports };
      contacts[id][side] = [...contactPoint(rest), ...contactPoint(frame(id, cells.release[1], side))];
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
    .webp({ lossless: true, effort: 5 })
    .toFile(file);
}
const travelDir = target + '../travel/';
fs.mkdirSync(travelDir + 'rear/', { recursive: true });
for (const id of ids)
  for (const side of angles) {
    const file = (side === 'player' ? 'rear/' : '') + id + '.webp';
    await sheet(travelDir + file, stride, travelRows, (i) => travelFrame(id, i, side));
    console.log('travel', file);
  }
if (travelOnly) process.exit(0);
for (const id of ids)
  for (const side of angles) {
    const file = target + (side === 'player' ? 'rear/' : '') + id + '.webp';
    await sheet(file, size, size, (i) => frame(id, i, side));
    console.log(side, id);
  }
// One compact, native-resolution idle strip per angle. Only the four reserves
// are requested. Use every other idle cel and omit all of the combat poses.
const small = target + '../portraits/';
fs.mkdirSync(small + 'rear/', { recursive: true });
for (const id of ids)
  for (const side of angles) {
    const file = (side === 'player' ? 'rear/' : '') + id + '.webp';
    await sheet(small + file, size, 1, (i) => frame(id, i * 2, side));
  }

// The portrait layout shows only the center of each floor. Encode that viewport
// here so a phone needn't download or decode the wings of every landscape.
const mapsDir = fileURLToPath(new URL('../../public/battle/assets/maps/', import.meta.url));
const outDir = fileURLToPath(new URL('../../src/battle/mobile/', import.meta.url));
fs.mkdirSync(outDir, { recursive: true });
for (const map of fs.readdirSync(mapsDir).filter((file) => file.endsWith('.webp'))) {
  await sharp(mapsDir + map)
    .resize(840, 800, { fit: 'cover' })
    .webp({ quality: 80, effort: 5 })
    .toFile(outDir + map);
}
