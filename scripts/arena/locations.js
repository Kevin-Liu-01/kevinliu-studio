// node scripts/arena/locations.js — derive the picker and phone sizes together.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// The portrait layout shows only the center of each floor. Encode that viewport
// here so a phone needn't download or decode the wings of every landscape.
const mapsDir = fileURLToPath(new URL('../../public/battle/assets/maps/', import.meta.url));
const outDir = fileURLToPath(new URL('../../src/battle/mobile/', import.meta.url));
const previews = fileURLToPath(new URL('../../src/battle/locations/', import.meta.url));
for (const dir of [outDir, previews]) fs.mkdirSync(dir, { recursive: true });
for (const map of fs.readdirSync(mapsDir).filter((file) => file.endsWith('.webp'))) {
  await sharp(mapsDir + map)
    .resize(288, 160, { fit: 'cover' })
    .webp({ quality: 74, effort: 5 })
    .toFile(previews + map);
  await sharp(mapsDir + map)
    .resize(840, 800, { fit: 'cover' })
    .webp({ quality: 80, effort: 5 })
    .toFile(outDir + map);
}
