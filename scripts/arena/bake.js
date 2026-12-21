// node scripts/arena/bake.js [id ...]  — all modelling and rasterization happens here, never in a tab.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FIGHTERS } from '../../vendor/battle/vendor/engine.js';
import { FORMS } from '../../public/battle/shared/forms.js';
import { cells, size } from '../../src/battle/motion.js';
import { frame } from './actors.js';
import { W, H } from './pixel.js';
const target = fileURLToPath(new URL('../../src/battle/sheets/', import.meta.url));
fs.mkdirSync(target + 'rear/', { recursive: true });
const filter = process.argv.slice(2);
const forms = Object.keys(FORMS['princeton-td'].forms);
const all = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? forms.map((k) => 'td-' + k) : [f.id]));
const ids = filter.length ? filter : all;
const angles = ['rival', 'player'];
const barrels = {};
for (const id of ids)
  for (const side of angles) {
    const tile = Buffer.alloc(W * H * 4 * size * size);
    for (let i = 0; i < size * size; i++) {
      const data = frame(
        id,
        i,
        side,
        i === cells.draw[1]
          ? ([x, y], [u, v]) => {
              barrels[side] = { x: x / W, y: y / H, angle: Math.atan2(y - v, x - u) };
            }
          : undefined,
      );
      for (let y = 0; y < H; y++) {
        const dest = ((Math.floor(i / size) * H + y) * size * W + (i % size) * W) * 4;
        data.copy(tile, dest, y * W * 4, (y + 1) * W * 4);
      }
    }
    const result = await sharp(tile, { raw: { width: W * size, height: H * size, channels: 4 } })
      .webp({ lossless: true, effort: 5 })
      .toFile(target + (side === 'player' ? 'rear/' : '') + id + '.webp');
    console.log(side, id, Math.round(result.size / 1024) + ' KiB');
  }
if (barrels.player) fs.writeFileSync(target + '../muzzle.json', JSON.stringify(barrels) + '\n');
// One compact, native-resolution idle strip per angle. Only the four reserves
// are requested. Use every other idle cel and omit all of the combat poses.
const small = target + '../portraits/';
fs.mkdirSync(small + 'rear/', { recursive: true });
for (const id of ids)
  for (const side of angles) {
    const file = (side === 'player' ? 'rear/' : '') + id + '.webp';
    const strip = Buffer.alloc(W * H * 4 * size);
    for (let i = 0; i < size; i++) {
      const cel = frame(id, i * 2, side);
      for (let y = 0; y < H; y++) cel.copy(strip, (y * size + i) * W * 4, y * W * 4, (y + 1) * W * 4);
    }
    await sharp(strip, { raw: { width: W * size, height: H, channels: 4 } })
      .webp({ lossless: true, effort: 5 })
      .toFile(small + file);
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
