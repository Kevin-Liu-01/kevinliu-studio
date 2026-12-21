// node scripts/arena/bake.js [id ...]  — all modelling and rasterization happens here, never in a tab.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FIGHTERS } from '../../vendor/battle/vendor/engine.js';
import { FORMS } from '../../public/battle/shared/forms.js';
import { frame } from './actors.js';
import { W, H } from './pixel.js';
const target = fileURLToPath(new URL('../../src/battle/sheets/', import.meta.url));
fs.mkdirSync(target, { recursive: true });
const filter = process.argv.slice(2);
const forms = Object.keys(FORMS['princeton-td'].forms);
const all = FIGHTERS.flatMap((f) => (f.id === 'princeton-td' ? forms.map((k) => 'td-' + k) : [f.id]));
const ids = filter.length ? filter : all;
for (const id of ids) {
  const tile = Buffer.alloc(W * H * 4 * 24);
  for (let i = 0; i < 24; i++) {
    const data = frame(id, i);
    for (let y = 0; y < H; y++) {
      const dest = ((Math.floor(i / 6) * H + y) * 6 * W + (i % 6) * W) * 4;
      data.copy(tile, dest, y * W * 4, (y + 1) * W * 4);
    }
  }
  const result = await sharp(tile, { raw: { width: W * 6, height: H * 4, channels: 4 } })
    .webp({ lossless: true, effort: 5 })
    .toFile(target + id + '.webp');
  console.log(id, Math.round(result.size / 1024) + ' KiB');
}
// A separate contact sheet keeps every reserve visible without loading its 24 poses.
const cells = await Promise.all(
  all.sort().map(async (id, i) => ({
    input: await sharp(frame(id, 0), { raw: { width: W, height: H, channels: 4 } })
      .extract({ left: 20, top: 4, width: 120, height: 120 })
      .resize(80, 80)
      .png()
      .toBuffer(),
    left: (i % 8) * 80,
    top: Math.floor(i / 8) * 80,
  })),
);
await sharp({ create: { width: 640, height: 320, channels: 4, background: '#00000000' } })
  .composite(cells)
  .webp({ quality: 87 })
  .toFile(target + '../portraits.webp');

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
