#!/usr/bin/env node
// Turns each post's render into the two pictures the site serves, src/blog/<id>/art.webp (whole, 2400 x 1067) and
// poster.webp (its middle, 1200 x 800: tiles and phones). A render is a 2880 x 1280 PNG with no ground, so the post's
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
  if (w !== 2880 || h !== 1280) throw new Error(`${id}: ${w} x ${h}, not 2880 x 1280`);
  const { data } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // the title stands over the top edge: nothing solid may touch it, and the last of the floor's shadow fades out there
  let top = 0;
  const FADE = 90;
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
  const art = await save('art', whole.clone().resize(2400, 1067)), poster = await save('poster', whole.clone().extract({ left: 480, top: 0, width: 1920, height: 1280 }).resize(1200, 800));
  console.log(`${id} ${art} KB, ${poster} KB`);
};
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(one));
