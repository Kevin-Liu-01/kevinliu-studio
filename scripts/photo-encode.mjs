#!/usr/bin/env node
// The photographs of /photography, made once and checked in: public/photography/<frame>-{900,1600}.avif and
// <frame>-2560.webp, each number the picture's long edge. The source is Kevin's folder of the shoots, the camera's own
// JPEGs named IMG_<frame>.JPG in one folder a person; the folder stays on his machine. Each file here is named by its frame
// alone, since those folders are named for the people in them, and metadata is not carried over. It makes what
// src/lib/photography.ts lists and is not there yet; files already there are kept (the first 93 masters came from the
// Aurematica repository, made from the same JPEGs, and Kevin's portrait beside the form, me-{640,1280}.avif, with them).
//   node scripts/photo-encode.mjs <path to the folder of shoots>
// The class work (vis210-<title>) comes from the finished Photoshop files in the class folder, KLiu_<Title>_<month-day-year>
// under Midterm and KevinLiu_<title>_<month-day-year> under Final, the latest date where a picture has two:
//   node scripts/photo-encode.mjs --class <path to the class folder>      (macOS: sips reads a .psd, sharp does not)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { PHOTOS, ROOMS, SERIES, photoSize } from '../src/lib/photography.ts';

const isClass = process.argv[2] === '--class';
const from = process.argv[isClass ? 3 : 2];
if (!from) throw new Error('usage: node scripts/photo-encode.mjs [--class] <path to the folder>');
const out = path.resolve(import.meta.dirname, '../public/photography');
fs.mkdirSync(out, { recursive: true });
sharp.concurrency(1);

/** @type {Map<string, string>} frame, path */
const camera = new Map();
for (const f of fs.readdirSync(from, { recursive: true, encoding: 'utf8' })) {
  const frame = isClass ? null : /IMG_(\d{4})\.jpe?g$/i.exec(f)?.[1];
  if (frame) camera.set(frame, path.join(from, f));
}
if (isClass) {
  const plain = (/** @type {string} */ x) => x.toLowerCase().replace(/[^a-z]/g, '');
  const psd = fs.readdirSync(from, { recursive: true, encoding: 'utf8' }).flatMap((f) => {
    const m = /^(Midterm|Final)\/.*\/(?:KLiu|KevinLiu)_(.+)_(\d+)-(\d+)-(\d+)_\d+x\d+\.psd$/.exec(f);
    return m ? [{ file: path.join(from, f), series: m[1] === 'Final' ? 'masks' : 'midterm', title: plain(m[2] ?? ''), day: Number(m[5]) * 1e4 + Number(m[3]) * 100 + Number(m[4]) }] : [];
  }).sort((a, b) => a.day - b.day);
  for (const room of ROOMS) for (const [i, series] of (SERIES[room.id] ?? []).entries()) for (const p of (room.sets[i] ?? []).flat()) {
    const src = psd.findLast((x) => x.series === series && x.title === plain(p.frame.replace(/^vis210-/, '')));
    if (src) camera.set(p.frame, src.file);
  }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'photo-'));

const has = (/** @type {string} */ name) => fs.existsSync(path.join(out, name));
const todo = PHOTOS.filter((p) => (p.title !== null) === isClass).map((p) => p.frame).filter((f) => !['-900.avif', '-1600.avif', '-2560.webp'].every((e) => has(f + e)));
const made = todo.length;
const worker = async () => {
  for (let frame = todo.pop(); frame; frame = todo.pop()) {
    const master = path.join(out, `${frame}-2560.webp`);
    if (!fs.existsSync(master)) {
      const src = camera.get(frame);
      if (!src) throw new Error(`no source for ${frame} under ${from}`);
      if (isClass) {
        const flat = path.join(tmp, `${frame}.tif`), photo = PHOTOS.find((p) => p.frame === frame);
        if (!photo) throw new Error(frame);
        execFileSync('sips', ['-s', 'format', 'tiff', src, '--out', flat], { stdio: 'ignore' });
        const [width, height] = photoSize(photo);
        await sharp(flat).flatten().resize({ width, height, fit: 'cover' }).webp({ quality: 84 }).toFile(master);
        fs.rmSync(flat);
      } else await sharp(src).rotate().resize({ width: 2560, height: 2560, fit: 'inside' }).webp({ quality: 82 }).toFile(master);
    }
    for (const edge of [900, 1600]) {
      if (has(`${frame}-${edge}.avif`)) continue;
      await sharp(master).resize({ width: edge, height: edge, fit: 'inside' }).avif({ quality: 55, effort: 2 }).toFile(path.join(out, `${frame}-${edge}.avif`));
    }
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
fs.rmSync(tmp, { recursive: true });
console.log(`${made} photographs made; ${fs.readdirSync(out).length} files in public/photography`);
