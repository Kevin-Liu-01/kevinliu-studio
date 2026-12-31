#!/usr/bin/env node
// Turns each post's render into the three pictures the site serves, src/blog/<id>/art.webp (whole, 2400 x 1067) and
// poster.webp and tile.webp (its middle, 1200 x 800 and 640 x 427: tiles and phones). A render is a 2400 x 1067 PNG with no ground, so the post's
// own color shows through; the scenes and the Blender kit are kept outside this repository (docs/blog.md).
//   node scripts/blog-art.mjs <folder of <id>.png> [id ...]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const [from = '', ...only] = process.argv.slice(2);
const ids = only.length ? only : fs.readdirSync(path.join(ROOT, 'src/blog'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const one = async (/** @type {string} */ id) => {
  const file = path.join(from, `${id}.png`);
  const { width: w, height: h } = await sharp(file).metadata();
  if (w !== 2400 || h !== 1067) throw new Error(`${id}: ${w} x ${h}, not 2400 x 1067`);
  const { data } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // the title stands over the top edge: nothing solid may touch it, and the last of the floor's shadow fades out there
  let top = 0;
  const FADE = 75;
  for (let y = 0; y < FADE; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4 + 3, a = data[i] ?? 0;
    if (y < 8) top = Math.max(top, a);
    if (a < 60) data[i] = Math.round((a * y) / FADE);
  }
  if (top > 120) throw new Error(`${id}: something is cut by the top edge`);
  const whole = sharp(data, { raw: { width: w, height: h, channels: 4 } });
  const save = async (/** @type {string} */ name, /** @type {import('sharp').Sharp} */ picture) => {
    const out = path.join(ROOT, `src/blog/${id}/${name}.webp`);
    fs.writeFileSync(out, await picture.webp({ quality: 80, alphaQuality: 80, effort: 5 }).toBuffer());
    return Math.round(fs.statSync(out).size / 1024);
  };
  const middle = await whole.clone().extract({ left: 400, top: 0, width: 1600, height: 1067 }).png({ compressionLevel: 1 }).toBuffer();
  console.log(id, await save('art', whole.clone()), await save('poster', sharp(middle).resize(1200, 800)), await save('tile', sharp(middle).resize(640, 427)), 'KB');
};
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(one));
