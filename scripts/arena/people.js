// Turns the trainers to face each other, from their own pixels.
//   node scripts/arena/people.js
//   node scripts/arena/people.js --gaze   (directional poses only)
// The drawings in public/battle/media/trainers look out at the camera. Each
// sheet written here holds the same sixteen poses with the head and shoulders
// turned down the field, then an eight-frame stance for either side.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bearings, poses, looks, homeBearing } from '../../src/battle/gaze.js';

const W = 96,
  H = 128;
export const columns = 8;
export const rows = 4;
const root = new URL('../../', import.meta.url);
const file = (path) => fileURLToPath(new URL(path, root));

// The drawings already include front, over-shoulder and back views. Keep
// each face on its own pixel grid. Register the head at the collar so
// raised hands and objects don't pull the face off its pivot.
// Pivots for cells 0,4,5,6,12,13,14,15 in native pixels, then the near eye.
const marks = {
  noor: [[49,40],[51,41],[46,44],[50,43],[48,41],[42,40],[42,44],[44,44],[48,29]],
  bram: [[48,41],[51,44],[43,45],[46,45],[47,38],[40,39],[54,43],[39,38],[48,31]],
  mae:  [[46,40],[48,39],[48,41],[49,41],[43,41],[48,42],[45,40],[43,44],[47,31]],
  sol:  [[45,38],[50,41],[54,41],[45,42],[43,39],[48,39],[42,39],[43,40],[47,30]],
  tavi: [[47,40],[51,42],[47,46],[38,47],[48,38],[46,41],[48,43],[51,45],[47,32]],
  iona: [[46,40],[52,41],[41,41],[46,41],[50,38],[49,37],[46,37],[38,37],[47,31]],
  oren: [[51,40],[47,46],[50,47],[50,45],[43,39],[49,39],[45,40],[44,39],[50,31]],
  coda: [[45,39],[45,41],[40,40],[54,41],[45,39],[42,38],[56,41],[38,38],[47,30]],
};
const slots = [0, 4, 5, 6, 12, 13, 14, 15];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const offset = (x, y) => (y * W + x) * 4;
const pixel = (buf, x, y) => buf.readUInt32LE(offset(x, y));
const plot = (buf, x, y, color) => buf.writeUInt32LE(color, offset(x, y));
const pivot = (id, i) => marks[id][slots.indexOf(i)];
const radius = (id) => id === 'noor' || id === 'mae' ? 15 : 13;

// Keep the outline of the jaw. The neck below and the moving arm to
// either side belong to the body, even when they touch the portrait.
function portrait(cels, id, cell) {
  const [cx, cy] = pivot(id, cell);
  const source = cels[cell];
  const result = [];
  for (let y = -28; y <= 0; y++) {
    const rx = Math.min(radius(id), 6 - 2 * y);
    for (let x = -rx; x <= rx; x++) {
      const color = pixel(source, cx + x, cy + y);
      if (color) result.push([x, y, color]);
    }
  }
  return result;
}

// Side silhouettes at the crossing. Offset the near cheek as one piece,
// then trace the brow, nose and jaw, using the trainer's own outline ink.
// Each row starts four pixels above the pupil. The fringe stays in front.
const profiles = {
  noor: [4, 38, '55545546554432'],
  bram: [5, 36, '45444456555543'],
  mae:  [5, 35, '4554445655443'],
  sol:  [4, 35, '5544445655432'],
  tavi: [4, 37, '4444445655432'],
  iona: [4, 35, '4444445655443'],
  oren: [5, 40, '54444456554543'],
  coda: [4, 35, '4444445655443'],
};

function profile(id, raw) {
  const source = Buffer.from(raw);
  const [eye, line] = marks[id][8];
  const [shift, left, contour] = profiles[id];
  const ink = pixel(raw, eye, line);
  for (let j = 0; j < contour.length; j++) {
    const y = line + j - 4;
    const edge = eye - shift - Number(contour[j]);
    for (let x = left; x < eye + 3; x++) {
      if (x < edge) plot(source, x, y, 0);
      else if (x === edge) plot(source, x, y, ink);
      else if (pixel(raw, x + shift, y)) plot(source, x, y, pixel(raw, x + shift, y));
    }
  }
  return source;
}

// The smallest turn moves the pupil within its socket, leaving the
// outline, white, shadow under the brow and individual skin tones intact.
function look(id, raw, yaw) {
  if (yaw === 0) return profile(id, raw);
  const source = Buffer.from(raw);
  const [x, y] = marks[id][8];
  const shift = yaw <= 22 ? -1 : yaw >= 88 ? 1 : 0;
  if (shift) {
    for (let v = y; v <= y + 1; v++)
      for (let u = x - 1; u <= x + 1; u++) plot(source, u, v, pixel(raw, u - shift, v));
  }
  return source;
}

// When a new silhouette covers only part of the fringe, a few isolated
// pixels can remain. Keep anything attached to the shoulders or either
// arm. Leave the two release lanes outside this mask untouched.
function trimPortrait(body, bottom) {
  const mask = new Uint8Array(W * (bottom + 1));
  const pending = [];
  for (let y = 0; y <= bottom; y++) {
    for (let x = 21; x <= W - 22; x++) {
      if (!pixel(body, x, y)) continue;
      const i = y * W + x;
      mask[i] = 1;
      if (x === 21 || x === W - 22 || y === bottom) pending.push(i);
    }
  }
  const adjacent = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1];
  while (pending.length) {
    const i = pending.pop();
    if (!mask[i]) continue;
    mask[i] = 0;
    for (const d of adjacent) if (mask[i + d]) pending.push(i + d);
  }
  for (let i = 0; i < mask.length; i++) if (mask[i]) body.writeUInt32LE(0, i * 4);
  return body;
}

function castView(id, cels, i, yaw, nod = 0) {
  const rear = i >= 12;
  const dir = rear ? 1 : -1;
  const [cx, cy] = pivot(id, i);
  const depth = Math.sin(yaw * Math.PI / 180);
  const reach = Math.cos(yaw * Math.PI / 180);
  const lean = Math.round(dir * (reach * 3 - 0.9) + depth);
  const body = Buffer.from(cels[i]);
  // Retain the actual drawing from the collar down. Turn at the belt
  // and leave both feet and the fingertip on their original marks.
  for (let y = 0; y < cy + 33; y++) {
    const weight = clamp(1 - (y - cy) / 33, 0, 1);
    for (let x = 22; x < W - 22; x++) {
      const dx = x - cx;
      const u = x - Math.round(lean * weight * clamp((25 - Math.abs(dx)) / 10, 0, 1));
      const cut = y < cy - 2 && Math.abs(u - cx) <= Math.min(radius(id) + 1, 5 + 2 * (cy - y));
      if (cut && (i === 5 || i === 14)) {
        // A raised hand, book or paintbrush can enter the portrait box.
        // Preserve the entire detached section on that scanline.
        let arm = false;
        for (let t = x; t !== cx; t += Math.sign(cx - x)) {
          if (!pixel(cels[i], t, y)) { arm = true; break; }
        }
        if (arm) continue;
      }
      plot(body, x, y, cut ? 0 : pixel(cels[i], u, y));
    }
  }

  // Never put a forward-facing portrait on the back of a jacket.
  // When a runner passes the trainer the head stops in profile and the
  // shoulder follows through. At full depth use the turned-away drawing.
  const angle = rear ? Math.min(0, yaw) : Math.max(0, yaw);
  const back = angle < 0;
  const source = back ? (angle <= -66 ? 13 : 12) : 0;
  const faces = back ? cels : [look(id, cels[0], angle)];
  const mirror = rear !== back ? -1 : 1;
  const turn = Math.round(dir * (reach * 2 - 1));
  for (const [x, y, color] of portrait(faces, id, source)) {
    // Two integer shear steps keep the nod bijective on the pixel grid.
    const dx = x * mirror;
    const v = cy + y + Math.round(nod * (1 + dir * dx / 9));
    const u = cx + lean + turn + dx - Math.round(nod * dir * (v - cy + 8) / 9);
    if ((i !== 6 && i !== 15) || (u >= 22 && u < W - 22)) plot(body, u, v, color);
  }
  return trimPortrait(body, cy + 5);
}

function looking(id, cels) {
  return poses.flatMap((sequence) =>
    looks.flatMap(([pose, nod]) => bearings.map((yaw) => castView(id, cels, sequence[pose], yaw, nod))),
  );
}

// One breath, with the collar and head moving in whole pixels.
/** @type {[number, number][]} */
const breath = [[0, 0], [0, 0], [1, 0], [1, 1], [1, 1], [1, 1], [0, 1], [0, 0]];
function breathe(cel, chin, [chest, crown]) {
  const out = Buffer.alloc(cel.length);
  for (let y = 0; y < H; y++) {
    const from = y + (y < chin ? crown : y < chin + 30 ? chest : 0);
    cel.copy(out, offset(0, y), offset(0, from), offset(0, from + 1));
  }
  return out;
}

export async function people(id, layout) {
  const sheet = file(`public/battle/media/trainers/${id}.png`);
  const cels = await Promise.all(
    Array.from({ length: 16 }, (_, i) =>
      sharp(sheet)
        .extract({ left: (i % 4) * W, top: (i >> 2) * H, width: W, height: H })
        .ensureAlpha()
        .raw()
        .toBuffer(),
    ),
  );
  if (layout === 'gaze') return looking(id, cels);
  const yaw = homeBearing(layout);
  const frames = cels.map((cel, i) => {
    if (slots.includes(i)) return castView(id, cels, i, i < 12 ? yaw : -yaw);
    // These two originals celebrate toward the right. Keep the expression
    // and posture together as the arm pumps and the trainer turns back.
    if (id === 'bram' && (i === 10 || i === 11)) {
      const pose = Buffer.alloc(cel.length);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) plot(pose, W - 1 - x, y, pixel(cel, x, y));
      return pose;
    }
    return cel;
  });
  for (const i of [0, 12])
    for (const step of breath) frames.push(breathe(frames[i], pivot(id, i)[1], step));
  return frames;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { trainers } = JSON.parse(readFileSync(file('public/battle/media/trainers/roster.json'), 'utf8'));
  const layouts = process.argv.includes('--gaze') ? ['gaze'] : ['wide', 'diagonal', 'tall', 'gaze'];
  for (const layout of layouts) {
    const cols = layout === 'gaze' ? bearings.length : columns;
    const folder = `src/battle/people/${layout === 'wide' ? '' : layout + '/'}`;
    mkdirSync(file(folder), { recursive: true });
    for (const cast of trainers) {
      const poses = await people(cast.id, layout);
      const image = sharp({
        create: { width: cols * W, height: (poses.length / cols) * H, channels: 4, background: '#0000' },
      }).composite(
        poses.map((input, i) => ({
          input,
          raw: { width: W, height: H, channels: 4 },
          left: (i % cols) * W,
          top: Math.floor(i / cols) * H,
        })),
      );
      await image.webp({ lossless: true, effort: 6 }).toFile(file(folder + cast.id + '.webp'));
    }
  }
}
