// Turns the trainers to face each other, from their own pixels.
//   node scripts/arena/people.js
//   node scripts/arena/people.js --gaze   (directional poses only)
// The drawings in public/battle/media/trainers look out at the camera. Each
// sheet written here holds the same sixteen poses with the head and shoulders
// turned down the field, then an eight-frame stance for either side.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bearings, poses, looks } from '../../src/battle/gaze.js';

const W = 96,
  H = 128;
export const columns = 8;
export const rows = 4;
const root = new URL('../../', import.meta.url);
const file = (path) => fileURLToPath(new URL(path, root));

// Shoulders shift by a share of their width, heads turn in radians. The tall
// field runs away from the camera, which the drawings already look along.
const heading = {
  wide: { torso: 0.17, head: 0.44 },
  diagonal: { torso: 0.12, head: 0.31 },
  tall: { torso: 0.06, head: 0.16 },
};

// Drawn looking over the other shoulder. These take the idle head instead.
const away = { bram: [10, 11] };

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const solid = (cel, x, y) => x >= 0 && x < W && y >= 0 && y < H && cel[(y * W + x) * 4 + 3] > 0;
const put = (to, x, y, from, u, v) => from.copy(to, (y * W + x) * 4, (v * W + u) * 4, (v * W + u) * 4 + 4);

// The span of touching pixels that crosses a column, or the nearest one.
function span(cel, y, middle) {
  let best;
  for (let x = 0, start = -1; x <= W; x++) {
    if (solid(cel, x, y)) {
      if (start < 0) start = x;
    } else if (start >= 0) {
      const gap = Math.max(start - middle, middle - x + 1, 0);
      if (!best || gap < best[2]) best = [start, x - 1, gap];
      start = -1;
    }
  }
  return best;
}

// Slide the idle head over a pose until the pixels agree.
function findHead(ref, box, cel, rear) {
  let best = Infinity,
    found = box;
  for (let dy = -14; dy <= (rear ? 12 : 50); dy++)
    for (let dx = -26; dx <= 26; dx++) {
      let error = (dx * dx + dy * dy) * 20;
      for (let y = box.y; y < box.y + box.h; y++)
        for (let x = box.x; x < box.x + box.w; x++) {
          const here = solid(ref, x, y),
            there = solid(cel, x + dx, y + dy);
          if (here !== there) error += 30000;
          else if (here)
            for (let k = 0; k < 3; k++)
              error += (ref[(y * W + x) * 4 + k] - cel[((y + dy) * W + x + dx) * 4 + k]) ** 2;
        }
      if (error < best) {
        best = error;
        found = { ...box, x: box.x + dx, y: box.y + dy };
      }
    }
  return found;
}

function idleHead(cel, top, height) {
  const h = Math.round(height * 0.2);
  let low = W,
    high = 0;
  for (let y = top; y < top + h * 0.8; y++)
    for (let x = 0; x < W; x++)
      if (solid(cel, x, y)) {
        low = Math.min(low, x);
        high = Math.max(high, x);
      }
  return { x: low, y: top, w: high - low + 1, h };
}

// Turn a pose to its right, which is the left of the picture.
function turn(cel, head, feet, { torso, head: yaw }) {
  const out = Buffer.from(cel);
  const middle = head.x + head.w / 2 - 0.5;
  const chin = head.y + head.h + 1;
  const hip = Math.round(chin + (feet - chin) * 0.38);
  // The scalp is one smooth solid. Neighbouring rows share an axis, and what
  // comes round from behind repeats the hair instead of smearing its edge.
  const spans = Array.from({ length: H }, (_, y) => {
    const s = span(cel, y, middle);
    return s && [Math.max(s[0], head.x - 2), Math.min(s[1], head.x + head.w + 1)];
  });
  for (let y = head.y; y < chin; y++) {
    if (!spans[y]) continue;
    const near = spans.slice(Math.max(head.y, y - 4), Math.min(chin, y + 5)).filter(Boolean);
    const axis = near.reduce((sum, [l, r]) => sum + (l + r) / 2, 0) / near.length;
    const radius = near.reduce((sum, [l, r]) => sum + (r - l + 1) / 2, 0) / near.length;
    const [low, high] = spans[y];
    for (let x = low + 1; x < high; x++) {
      const limit = 0.4 * Math.PI;
      let angle = Math.asin(clamp((x - axis) / radius, -1, 1)) + yaw;
      if (angle > limit) angle = 2 * limit - angle;
      put(out, x, y, cel, clamp(Math.round(axis + Math.sin(angle) * radius), low + 1, high - 1), y);
    }
  }
  // Shoulders swing between fixed outlines, so an outstretched arm stays put.
  for (let y = chin; y < hip; y++) {
    const s = span(cel, y, middle);
    if (!s) continue;
    const low = Math.max(s[0], Math.round(middle - head.w * 0.8));
    const high = Math.min(s[1], Math.round(middle + head.w * 0.8));
    const axis = (low + high) / 2,
      radius = (high - low) / 2;
    const amount = torso * Math.min(1, (hip - y) / 9);
    for (let x = low + 1; x < high; x++) {
      const u = (x - axis) / radius;
      put(out, x, y, cel, Math.round(axis + radius * (u + amount * (1 - u * u))), y);
    }
  }
  return out;
}

// Give a pose the idle head. From behind, the face is out of sight, and someone
// watching a rival across the field looks over the shoulder: mirror it there.
function borrow(cel, head, front, face, mirror) {
  const out = Buffer.from(cel);
  const middle = head.x + head.w / 2 - 0.5;
  for (let y = head.y - 6; y < head.y + head.h; y++) {
    const s = span(cel, y, middle);
    if (!s) continue;
    // Loose tips of the old hair stand apart from it. A raised hand is wider.
    for (let x = Math.max(0, head.x - 3); x <= head.x + head.w + 2; x++) {
      const tip = span(cel, y, x);
      const own = x >= s[0] && x <= s[1];
      if (own || (tip && tip[2] === 0 && tip[1] - tip[0] < (y < head.y + 4 ? 8 : 3))) out.fill(0, (y * W + x) * 4, (y * W + x + 1) * 4);
    }
  }
  for (let y = 0; y < face.h; y++)
    for (let x = 0; x < face.w; x++) {
      const u = mirror ? face.x + face.w - 1 - x : face.x + x,
        v = face.y + y;
      const at = Math.round(middle - face.w / 2 + 0.5) + x;
      if (solid(front, u, v)) put(out, at, head.y + y, front, u, v);
    }
  return out;
}

// One breath: the chest rises a pixel, the head follows a beat later.
/** @type {[number, number][]} */
const breath = [
  [0, 0],
  [0, 0],
  [1, 0],
  [1, 1],
  [1, 1],
  [1, 1],
  [0, 1],
  [0, 0],
];
function breathe(cel, head, feet, [chest, crown]) {
  const out = Buffer.alloc(cel.length);
  const chin = head.y + head.h + 1;
  const hip = Math.round(chin + (feet - chin) * 0.38);
  for (let y = 0; y < H; y++) {
    const rise = (at) => (at < chin ? crown : at < hip ? chest : 0);
    const from = clamp(y + rise(y + rise(y)), 0, H - 1);
    cel.copy(out, y * W * 4, from * W * 4, (from + 1) * W * 4);
  }
  return out;
}

// Register the near eye on each original front portrait. Keep individual
// skin and iris colours, including the trainers with one eye behind a fringe.
const eyes = {
  noor: [48, 29], bram: [46, 31], mae: [47, 31], sol: [47, 30],
  tavi: [46, 32], iona: [47, 31], oren: [49, 31], coda: [47, 30],
};

function glance(cels, heads, id, yaw, nod, rear) {
  const back = yaw < -22;
  const i = back ? 12 : 0;
  const face = heads[i];
  const source = Buffer.from(cels[i]);
  if (!back) {
    const [x, y] = eyes[id];
    const iris = yaw >= 88 ? 1 : yaw < 44 ? -1 : 0;
    const ink = source.readUInt32LE(((y - 1) * W + x) * 4);
    const white = source.readUInt32LE((y * W + x + 2) * 4);
    for (let d = -1; d <= 1; d++) {
      source.writeUInt32LE(d === iris ? ink : white, (y * W + x + d) * 4);
    }
  }
  const rotation = back ? (yaw + 82) / 104 : clamp((72 - yaw) / 119, -0.22, 0.68);
  const middle = face.x + (face.w - 1) / 2;
  // A nod shifts the brow and cheek against the hairline, strongest at
  // the eyes. Leave both the hair silhouette and the collar intact.
  const pitched = Buffer.from(source);
  for (let y = face.y; y < face.y + face.h; y++) {
    const h = (y - face.y) / face.h;
    const v = y - Math.round(nod * Math.sin(Math.PI * h) * 1.45);
    const row = span(source, y, middle);
    if (!row || row[1] - row[0] < 3) continue;
    const axis = (row[0] + row[1]) / 2;
    const radius = (row[1] - row[0]) / 2;
    for (let x = row[0] + 1; x < row[1]; x++) {
      // Rotate face detail across each section without stretching a
      // single hair pixel into a stripe at the far edge.
      const u = (x - axis) / radius;
      const at = Math.round(axis + radius * ((u + rotation) / (1 + rotation * u)));
      if (solid(source, at, v)) put(pitched, x, y, source, at, v);
    }
  }
  return { head: pitched, face, mirror: rear !== back };
}

function looking(id, cels, heads, feet) {
  return poses.flatMap((sequence, side) =>
    looks.flatMap(([pose, nod]) => bearings.map((yaw) => {
      const i = sequence[pose];
      const rear = side === 1;
      const { head, face, mirror } = glance(cels, heads, id, yaw, nod, rear);
      const neck = heads[i];
      const amount = Math.sin(((rear ? 1 : -1) * yaw * Math.PI) / 180);
      const dir = rear ? 1 : -1;
      const body = turn(cels[i], neck, feet(i), { torso: -dir * (0.12 + 0.27 * amount), head: 0 });
      // Swing about the belt, preserving the feet and the hand on release.
      const out = Buffer.alloc(body.length);
      const lean = dir * (amount * 3 + nod);
      const chin = neck.y + neck.h;
      for (let y = 0; y < H; y++) {
        const f = clamp(1 - (y - chin) / 38, 0, 1);
        for (let x = 0; x < W; x++) {
          const weight = clamp(1 - Math.max(0, Math.abs(x - neck.x - neck.w / 2) - 14) / 15, 0, 1);
          if (pose === 2 && Math.abs(x - W / 2) > 24) {
            put(out, x, y, cels[i], x, y);
            continue;
          }
          const u = clamp(x - Math.round(f * lean * weight), 0, W - 1);
          put(out, x, y, body, u, y);
        }
      }
      const at = { ...neck, x: neck.x + Math.round(lean) };
      return borrow(out, at, head, face, mirror);
    })),
  );
}

export async function people(id, cast, layout) {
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
  const box = (i) => {
    const [, y, , h] = cast.cells[i];
    return { top: y - (i >> 2) * H, height: h };
  };
  const idle = [0, 12].map((i) => idleHead(cels[i], box(i).top, box(i).height));
  const heads = cels.map((cel, i) => findHead(cels[i < 12 ? 0 : 12], idle[i < 12 ? 0 : 1], cel, i > 11));
  const feet = (i) => box(i).top + box(i).height;
  if (layout === 'gaze') return looking(id, cels, heads, feet);
  const to = heading[layout];
  const poses = cels.map((cel, i) => {
    if (i > 11) {
      // On the diagonal the near trainer still shows the back of their
      // head, with the shoulders and hair turning into the throw.
      if (layout !== 'diagonal') return cel;
      return turn(cel, heads[i], feet(i), { torso: -to.torso, head: -to.head - (i === 14 ? 0.14 : 0) });
    }
    // A cheer is shared with the viewer, so the face turns only half as far.
    return turn(cel, heads[i], feet(i), { ...to, head: to.head * (i === 8 ? 0.5 : 1) });
  });
  for (const i of away[id] ?? []) poses[i] = borrow(poses[i], heads[i], poses[0], heads[0], false);
  if (layout === 'wide') {
    const profile = turn(cels[0], heads[0], feet(0), { torso: 0, head: id === 'coda' ? 0.8 : 0.6 });
    for (let i = 12; i < 16; i++) poses[i] = borrow(cels[i], heads[i], profile, heads[0], true);
  }
  for (const i of [0, 12]) for (const step of breath) poses.push(breathe(poses[i], heads[i], feet(i), step));
  return poses;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { trainers } = JSON.parse(readFileSync(file('public/battle/media/trainers/roster.json'), 'utf8'));
  const layouts = process.argv.includes('--gaze') ? ['gaze'] : [...Object.keys(heading), 'gaze'];
  for (const layout of layouts) {
    const cols = layout === 'gaze' ? bearings.length : columns;
    const folder = `src/battle/people/${layout === 'wide' ? '' : layout + '/'}`;
    mkdirSync(file(folder), { recursive: true });
    for (const cast of trainers) {
      const poses = await people(cast.id, cast, layout);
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
