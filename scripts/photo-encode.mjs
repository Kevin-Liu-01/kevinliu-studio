#!/usr/bin/env node
// The photographs of /photography, made once and checked in: public/photography/<frame>-{900,1600}.avif and
// <frame>-2560.webp, each number the picture's long edge. The source is Kevin's folder of the shoots, the camera's own
// JPEGs named IMG_<frame>.JPG in one folder a person; the folder stays on his machine. Each file here is named by its frame
// alone, since those folders are named for the people in them, and metadata is not carried over. It makes what
// src/lib/photography.ts lists and is not there yet; files already there are kept (the first 93 masters came from the
// Aurematica repository, made from the same JPEGs, and Kevin's portrait beside the form, me-{640,1280}.avif, with them).
//   node scripts/photo-encode.mjs <path to the folder of shoots>
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PHOTOS } from '../src/lib/photography.ts';

const from = process.argv[2];
if (!from) throw new Error('usage: node scripts/photo-encode.mjs <path to the folder of shoots>');
const out = path.resolve(import.meta.dirname, '../public/photography');
fs.mkdirSync(out, { recursive: true });
sharp.concurrency(1);

/** @type {Map<string, string>} frame, path */
const camera = new Map();
for (const f of fs.readdirSync(from, { recursive: true, encoding: 'utf8' })) {
  const frame = /IMG_(\d{4})\.jpe?g$/i.exec(f)?.[1];
  if (frame) camera.set(frame, path.join(from, f));
}

const has = (/** @type {string} */ name) => fs.existsSync(path.join(out, name));
const todo = PHOTOS.map((p) => p.frame).filter((f) => !['-900.avif', '-1600.avif', '-2560.webp'].every((e) => has(f + e)));
const made = todo.length;
const worker = async () => {
  for (let frame = todo.pop(); frame; frame = todo.pop()) {
    const master = path.join(out, `${frame}-2560.webp`);
    if (!fs.existsSync(master)) {
      const src = camera.get(frame);
      if (!src) throw new Error(`no IMG_${frame}.JPG under ${from}`);
      await sharp(src).rotate().resize({ width: 2560, height: 2560, fit: 'inside' }).webp({ quality: 82 }).toFile(master);
    }
    for (const edge of [900, 1600]) {
      if (has(`${frame}-${edge}.avif`)) continue;
      await sharp(master).resize({ width: edge, height: edge, fit: 'inside' }).avif({ quality: 55, effort: 2 }).toFile(path.join(out, `${frame}-${edge}.avif`));
    }
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`${made} photographs made; ${fs.readdirSync(out).length} files in public/photography`);
