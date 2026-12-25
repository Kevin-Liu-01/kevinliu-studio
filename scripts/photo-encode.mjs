#!/usr/bin/env node
// The photographs of /photography, made once and checked in: public/photography/<frame>-{900,1600}.avif and
// <frame>-2560.webp, each number the picture's long edge. The 2560 px files are the Aurematica repository's WebP masters
// byte for byte (AVIF saved a fifth of them for a second lossy pass; the camera's JPEGs are in neither repository).
// Each file is named by its camera frame alone, since those masters are named for the people in them. Metadata is not
// carried over. Kevin's own portrait, beside the contact form, is me-{640,1280}.avif. Files already there are kept.
//   node scripts/photo-encode.mjs <path to Aurematica/public/media/photography>
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const from = process.argv[2];
if (!from) throw new Error('usage: node scripts/photo-encode.mjs <path to Aurematica/public/media/photography>');
const out = path.resolve(import.meta.dirname, '../public/photography');
fs.mkdirSync(out, { recursive: true });
sharp.concurrency(1);

/** @type {[string, string, number, number][]} source, file, width and height of its box */
const jobs = [];
for (const f of fs.readdirSync(path.join(from, 'gallery')).filter((x) => x.endsWith('-2560.webp'))) {
  const frame = /-(\d{4})-2560\.webp$/.exec(f)?.[1];
  if (!frame) throw new Error(`no frame number in ${f}`);
  fs.copyFileSync(path.join(from, 'gallery', f), path.join(out, `${frame}-2560.webp`));
  for (const edge of [900, 1600]) jobs.push([path.join(from, 'gallery', f), `${frame}-${edge}.avif`, edge, edge]);
}
for (const w of [640, 1280]) jobs.push([path.join(from, 'portrait-kevin-1600.webp'), `me-${w}.avif`, w, w * 2]);

const todo = jobs.filter(([, name]) => !fs.existsSync(path.join(out, name)));
const worker = async () => {
  for (let j = todo.pop(); j; j = todo.pop()) {
    const [src, name, width, height] = j;
    await sharp(src).resize({ width, height, fit: 'inside', withoutEnlargement: true }).avif({ quality: 55, effort: 2 }).toFile(path.join(out, name));
  }
};
await Promise.all(Array.from({ length: 3 }, worker));
console.log(`${fs.readdirSync(out).length} files in public/photography`);
