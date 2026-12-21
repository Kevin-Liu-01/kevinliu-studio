// The duel's fighters, given volume. For each card the engine fights with, the character's cut-out goes through a
// monocular depth model (Depth Anything V2 Small, Apache-2.0, run here through ONNX), and the result is shaped into a
// relief the stage can build a solid from: depth inside the silhouette, swollen toward its middle so flat marks still
// read round, falling to nothing at the edge.
//
// Writes src/duel/fighters/<id>.png: a grey depth in R, G and B (white is near) and the solid part of the silhouette
// (alpha over 200 of 255) in alpha, at most
// 320 px on the long side, in the cut-out's own proportions; and src/duel/fighters/index.json with each one's size and
// source. Run here: `npm install` once, then `node depth.mjs [id ...]`.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { pipeline, RawImage } from '@huggingface/transformers';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'src/duel/fighters');
const SIDE = 320;
// panels the box test misses: Turboslide's slide stands tilted in its box
const PANELS = new Set(['turboslide']);
// the cut-out the stage shows: the card room's where it has one, else the broadcast's (as Duel.astro picks)
const BROADCAST = new Set(['turboslide', 'agent-machines']);
const figureOf = (id) => {
  const ex = path.join(ROOT, `public/ex/media/${id}/object.webp`);
  return !BROADCAST.has(id) && fs.existsSync(ex) ? ex : path.join(ROOT, `public/battle/r3/broadcast/media/${id}/object.webp`);
};

const { FIGHTERS } = await import(path.join(ROOT, 'vendor/battle/vendor/engine.js'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : FIGHTERS.map((f) => f.id);
fs.mkdirSync(OUT, { recursive: true });
const depth = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'fp32' });

// distance in px from each inside pixel to the nearest outside one (two-pass chamfer)
function distance(mask, w, h) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = mask[i] ? 1e9 : 0;
  const a = 1, b = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a); else v = Math.min(v, a);
    if (y > 0) v = Math.min(v, d[i - w] + a, x > 0 ? d[i - w - 1] + b : b, x < w - 1 ? d[i - w + 1] + b : b); else v = Math.min(v, a);
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!d[i]) continue;
    let v = d[i];
    if (x < w - 1) v = Math.min(v, d[i + 1] + a); else v = Math.min(v, a);
    if (y < h - 1) v = Math.min(v, d[i + w] + a, x < w - 1 ? d[i + w + 1] + b : b, x > 0 ? d[i + w - 1] + b : b); else v = Math.min(v, a);
    d[i] = v;
  }
  return d;
}

const index = fs.existsSync(path.join(OUT, 'index.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8')) : {};
for (const id of ids) {
  const src = figureOf(id);
  // the silhouette at working size, trimmed to its box
  const trimmed = await sharp(src).ensureAlpha().trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const { width: tw, height: th } = trimmed.info;
  const k = SIDE / Math.max(tw, th);
  const w = Math.max(8, Math.round(tw * k)), h = Math.max(8, Math.round(th * k));
  const rgba = await sharp(trimmed.data).resize(w, h, { fit: 'fill' }).raw().toBuffer();
  // the model sees the cut-out on mid grey, at its own working size
  const flat = await sharp(trimmed.data).flatten({ background: '#808080' }).resize(518, 518, { fit: 'contain', background: '#808080' }).raw().toBuffer();
  const out = await depth(new RawImage(new Uint8ClampedArray(flat), 518, 518, 3));
  // the model's map back onto the silhouette's box (it was letterboxed into 518 square)
  const s = 518 / Math.max(w, h), ox = (518 - w * s) / 2, oy = (518 - h * s) / 2;
  const dm = out.predicted_depth ?? out.depth;
  const D = dm.data, dw = dm.width ?? dm.dims?.at(-1), dh = dm.height ?? dm.dims?.at(-2);
  // the solid part: alpha over 200, so a cut-out's soft drop shadow is not the figure (the stage casts its own); but a
  // figure that is mostly see-through (Katagami's letter) is all of what it shows
  let seen = 0, solidPx = 0;
  for (let i = 0; i < w * h; i++) { const a = rgba[i * 4 + 3]; if (a > 24) seen++; if (a > 200) solidPx++; }
  const glass = solidPx < seen * 0.5;
  const cutAt = glass ? 24 : 200;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = rgba[i * 4 + 3] > cutAt ? 1 : 0;
  // a figure that fills its box is a panel (a slide, a screen): the model reads its picture as hills, so it gets
  // mostly the swell
  let inBox = 0; for (let i = 0; i < w * h; i++) inBox += mask[i];
  const panel = inBox > w * h * 0.8 || PANELS.has(id);
  const weight = panel ? 0.15 : 0.62;
  const dist = distance(mask, w, h);
  let maxDist = 0; for (const v of dist) maxDist = Math.max(maxDist, v);
  const raw = new Float32Array(w * h);
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!mask[i]) continue;
    const u = Math.min(dw - 1, Math.round(((ox + (x + 0.5) * s) / 518) * dw)), v = Math.min(dh - 1, Math.round(((oy + (y + 0.5) * s) / 518) * dh));
    raw[i] = D[v * dw + u]; lo = Math.min(lo, raw[i]); hi = Math.max(hi, raw[i]);
  }
  const span = hi - lo || 1;
  const px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue;
    const model = (raw[i] - lo) / span;                     // 0 far .. 1 near, inside the figure
    const swell = Math.sqrt(Math.min(1, dist[i] / (maxDist || 1)));  // a pillow toward the middle
    const edge = Math.min(1, dist[i] / 6);                   // nothing at the very edge
    const z = Math.max(0, Math.min(1, (weight * model + (1 - weight) * swell) * (0.35 + 0.65 * edge)));
    const g = Math.round(z * 255);
    px[i * 4] = g; px[i * 4 + 1] = g; px[i * 4 + 2] = g; px[i * 4 + 3] = 255;
  }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(OUT, `${id}.png`));
  // where the trimmed box sits in the full cut-out, so the stage can crop the colour to match
  const meta = await sharp(src).metadata();
  const box = await sharp(src).ensureAlpha().trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  index[id] = { w, h, src: path.relative(ROOT, src), full: [meta.width, meta.height], crop: [-(box.info.trimOffsetLeft ?? 0), -(box.info.trimOffsetTop ?? 0), tw, th], cut: glass ? 0.1 : 0.5, ...(panel ? { panel: true } : {}) };
  console.log(id, `${w}x${h}`, glass ? 'glass' : '', panel ? 'panel' : '');
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(Object.fromEntries(Object.entries(index).sort()), null, 1) + '\n');
