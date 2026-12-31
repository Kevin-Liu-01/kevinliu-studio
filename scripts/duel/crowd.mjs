// The spectators of the 3D battle, painted pixel by pixel the way the trainers are: big heads, a dark warm line round everything, three
// or four tones to a colour. Twelve people, each from the front, from three quarters and from behind, in eight poses. The picture holds
// no colours: every pixel says what it is (skin, hair, a shirt) and how lit it is, and src/duel/crowd.js dresses each spectator.
//   node scripts/duel/crowd.mjs            writes src/duel/crowd.png
//   node scripts/duel/crowd.mjs <out.png>  a sheet in colour, to look at
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const W = 40, H = 60, POSES = 8, VIEWS = 3, COLS = 16;
// what a pixel is; its value in the picture is this times 8, plus its tone
const NONE = 0, LINE = 1, SKIN = 2, HAIR = 3, TOP = 4, LEGS = 5, MARK = 6, CLOTH = 7, SHOE = 8, GLOW = 9, WOOD = 10, EYE = 11, MOUTH = 12, WHITE = 13, INK = 14;
/** @typedef {{ hair: string, hat?: string, top: string, face?: string, prop?: string, wide?: number, small?: boolean }} Look */
/** @type {Look[]} */
export const LOOKS = [
  { hair: 'short', top: 'stripe' }, { hair: 'bob', top: 'jacket' }, { hair: 'pony', top: 'hood' }, { hair: 'short', hat: 'cap', top: 'jersey', wide: 1 },
  { hair: 'short', hat: 'beanie', top: 'scarf' }, { hair: 'curls', top: 'tee', prop: 'stick' }, { hair: 'long', top: 'dress', prop: 'stick' }, { hair: 'balding', top: 'collar', face: 'beard', wide: 1 },
  { hair: 'spikes', hat: 'band', top: 'jersey', prop: 'finger' }, { hair: 'bun', top: 'jacket', face: 'glasses', prop: 'sign' }, { hair: 'short', hat: 'cap', top: 'stripe', prop: 'pennant', small: true }, { hair: 'wrap', top: 'jacket', prop: 'phone' },
];
// the poses: how far the body is lifted, where elbows and hands are (left and right as seen), and the face
const P = [
  { up: 0, l: [11.5, 36, 15, 41], r: [28.5, 36, 25, 41], face: 'calm' }, { up: -1, l: [11.5, 36, 15, 41], r: [28.5, 36, 25, 41], face: 'blink' },
  { up: 0, l: [10.5, 36, 14, 31], r: [29.5, 36, 26, 31], face: 'smile' }, { up: 0, l: [11.5, 36, 19, 31.5], r: [28.5, 36, 21.5, 31.5], face: 'smile' },
  { up: 1, l: [8.5, 25, 5.5, 14], r: [31.5, 25, 34.5, 14], face: 'shout' }, { up: 2, l: [9, 23, 10.5, 11], r: [31, 23, 29.5, 11], face: 'shout' },
  { up: 0, l: [11, 36, 14, 40], r: [31.5, 25, 31, 13], face: 'smile' }, { up: -1, l: [9, 32, 12.5, 24.5], r: [31, 32, 27.5, 24.5], face: 'gasp' },
];

/** Paint one spectator into `out` (W by H, one byte a pixel). View 0 looks at you, 1 looks past your right, 2 has its back to you. */
function person(/** @type {Look} */ k, /** @type {number} */ view, /** @type {number} */ pose) {
  const g = new Uint8Array(W * H), p = /** @type {typeof P[number]} */ (P[pose]), back = view === 2, side = view === 1, lift = p.up, at = (/** @type {number} */ x, /** @type {number} */ y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : g[y * W + x] ?? 0);
  const small = k.small ? 5 : 0, wide = (k.wide ?? 0) - (side ? 1 : 0), top = small - lift;
  /** Fill what `inside` says, lit from the upper left; where it lies over something else its far edge is drawn dark. */
  const part = (/** @type {number} */ mat, /** @type {(x: number, y: number) => boolean} */ inside, tone = 0, flat = false) => {
    const px = /** @type {number[][]} */ ([]); let x0 = 99, x1 = -1, y0 = 99, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x + 0.5, y + 0.5)) { px.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const was = g.slice(), mine = new Set(px.map(([x = 0, y = 0]) => y * W + x));
    for (const [x = 0, y = 0] of px) {
      const u = x1 > x0 ? (x - x0) / (x1 - x0) : 0.5, v = y1 > y0 ? (y - y0) / (y1 - y0) : 0.5, l = 1 - (u * 0.62 + v * 0.55); let s = flat ? 2 : l > 0.72 ? 3 : l > 0.3 ? 2 : 1; s = Math.max(0, Math.min(3, s + tone));
      const over = (/** @type {number} */ dx, /** @type {number} */ dy) => { const n = (y + dy) * W + x + dx; return !mine.has(n) && (was[n] ?? 0) > 15; };
      if (!flat && (over(1, 0) || over(0, 1))) s = 0;
      g[y * W + x] = mat * 8 + s;
    }
  };
  const dot = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ mat, s = 2) => { const X = Math.round(x), Y = Math.round(y); if (X >= 0 && Y >= 0 && X < W && Y < H) g[Y * W + X] = mat * 8 + s; };
  const box = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ mat, s = 2) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, mat, s); };
  const oval = (/** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ rx, /** @type {number} */ ry) => (/** @type {number} */ x, /** @type {number} */ y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const limb = (/** @type {number} */ ax, /** @type {number} */ ay, /** @type {number} */ bx, /** @type {number} */ by, /** @type {number} */ r) => (/** @type {number} */ x, /** @type {number} */ y) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= r; };
  const hx = 20 + (side ? 1 : 0), hy = 20 + top, f = side ? 3 : 0, neck = 28 + top, hip = 43 + (small ? 1 : 0);

  // ---- behind: long hair, a hood, the far arm
  if (k.hair === 'long' && !back) part(HAIR, (x, y) => x > hx - 9.5 && x < hx + (side ? 5 : 9.5) && y > hy && y < hy + 17 - Math.abs(x - hx) * 0.25, -1);
  if (k.hair === 'pony' && !back) part(HAIR, limb(hx - (side ? 8 : 7.5), hy - 2, hx - (side ? 11.5 : 10.5), hy + 8, 2.6), -1);
  if (k.top === 'hood' && !back) part(TOP, oval(20, neck + 0.5, 8.5, 4), -1);
  /** One arm: sleeve, forearm, hand, and what the hand holds. */
  const arm = (/** @type {'l' | 'r'} */ s) => {
    const [ex = 0, ey = 0, ax = 0, ay = 0] = p[s], sg = k.prop === 'sign' ? [s === 'l' ? 9 : 31, 24, s === 'l' ? 12 : 28, 14] : null, dir = s === 'l' ? -1 : 1, sx = 20 + dir * (6 + wide) + (side ? (s === 'l' ? 1 : 0) : 0), sy = neck + 3, [EX = 0, EY = 0, HX = 0, HY = 0] = sg ?? [ex + (side ? 1 : 0), ey + top + lift, ax + (side ? 1.5 : 0), ay + top + lift - (pose > 3 && pose < 7 ? lift : 0)];
    const bare = k.top === 'tee' || k.top === 'stripe' || k.top === 'jersey', far = side && s === 'r' ? -1 : 0;
    const hold = k.prop && k.prop !== 'sign' && s === 'r' ? k.prop : ''; let [X, Y, U, Q] = [EX, EY, HX, HY];
    if (hold === 'phone' && pose < 4) { X = 29; Y = neck + 7; U = 26; Q = neck - 3; }
    if (hold && hold !== 'phone' && pose < 2) { X = 29.5; Y = neck + 9; U = 30; Q = neck + 3; }
    if (hold === 'stick') { for (let i = 1; i < 11; i++) { const lean = pose === 5 ? -0.25 : pose === 4 || pose === 6 ? 0.3 : 0.1; dot(U + lean * i, Q - i, i < 3 ? WOOD : GLOW, i < 3 ? 1 : 2); dot(U + 1 + lean * i, Q - i, i < 3 ? WOOD : GLOW, i < 3 ? 2 : 3); } }
    if (hold === 'pennant') { for (let i = -2; i < 13; i++) dot(U, Q - i, WOOD, 2); const w = pose % 2; part(MARK, (x, y) => { const d = x - U - 0.5; return d > 0 && d < 9 && Math.abs(y - (Q - 9 + Math.sin(d * 0.8 + w * 2.4) * 0.9)) < 3.4 * (1 - d / 9.4); }); }
    if (hold === 'finger') { part(MARK, (x, y) => Math.abs(x - U) < 3.6 && y > Q - 5 && y < Q + 2.4); part(MARK, limb(U - 0.6, Q - 4, U - 0.6, Q - 10, 1.5)); }
    part(TOP, limb(sx, sy, X, Y, bare ? 2.6 : 2.5), far); part(bare ? SKIN : TOP, limb(X, Y, U, Q, bare ? 1.6 : 2), far); part(SKIN, oval(U, Q, 2.2, 2.2), far);
    if (hold === 'phone') { box(U - 1, Q - 4, 4, 6, INK, 1); box(U, Q - 3, 2, 4, back ? INK : EYE, 3); }
  };
  if (back || side) arm('r'); if (back) arm('l');

  // ---- legs and shoes
  for (const e of [-1, 1]) { const x = 20 + e * (3.1 + wide * 0.4) + (side ? e * -0.4 : 0); part(k.top === 'dress' ? SKIN : LEGS, (X, Y) => Math.abs(X - x) < 2.7 && Y > hip - 1 && Y < 56, side && e > 0 ? -1 : 0); part(SHOE, (X, Y) => Math.abs(X - x - (side ? 1 : 0)) < 3.2 && Y >= 55 && Y < 58.2); }
  // ---- the body, and what it wears
  const sh = 7 + wide, wa = 5.6 + wide, body = (/** @type {number} */ x, /** @type {number} */ y) => { const t = (y - neck) / (hip - neck), w = t < 0.18 ? sh * (0.62 + t * 2.1) : sh + (wa - sh) * Math.min(1, t * 1.2) + (k.top === 'dress' ? t * t * 5 : k.top === 'jacket' ? t * 1.2 : 0); return y >= neck && y < hip + (k.top === 'dress' ? 5 : 1.4) && Math.abs(x - 20) <= w; };
  part(TOP, body);
  const on = (/** @type {number} */ mat, /** @type {(x: number, y: number) => boolean} */ q, t = 0) => part(mat, (x, y) => body(x, y) && q(x, y), t), mid = 20 + f * 0.7;
  if (k.top === 'stripe') for (const y of [5, 9]) on(CLOTH, (_, Y) => Y > neck + y && Y < neck + y + 2);
  if (!back) {
    if (k.top === 'jacket') { on(CLOTH, (x, y) => Math.abs(x - mid) < 2.6 + (y - neck) * 0.05); for (let y = neck + 2; y < hip; y++) { dot(mid - 3.4, y, TOP, 0); dot(mid + 2.6, y, TOP, 0); } }
    if (k.top === 'jersey') { box(mid - 2, neck + 6, 1, 6, MARK, 3); box(mid - 1, neck + 6, 2, 1, MARK, 3); box(mid - 1, neck + 11, 2, 1, MARK, 2); box(mid + 1, neck + 6, 1, 6, MARK, 2); }
    if (k.top === 'collar') { for (let i = 0; i < 4; i++) { dot(mid - 3 + i, neck + 1 + i, CLOTH, 3); dot(mid + 2 - i, neck + 1 + i, CLOTH, 2); } for (const y of [7, 10]) dot(mid, neck + y, CLOTH, 3); }
    if (k.top === 'tee') { box(mid - 2, neck + 6, 4, 4, MARK, 2); box(mid - 1, neck + 7, 2, 2, MARK, 3); }
    if (k.top === 'hood') { for (const y of [3, 4, 5, 6]) { dot(mid - 3, neck + y, CLOTH, 2); dot(mid + 2, neck + y, CLOTH, 2); } on(TOP, (x, y) => y > hip - 5 && y < hip - 1 && Math.abs(x - mid) < 4.5, -1); }
    if (k.top === 'dress') on(MARK, (_, y) => y > neck + 9 && y < neck + 11);
  }
  // ---- the head
  if (!back) part(SKIN, (x, y) => Math.abs(x - hx) < 2.4 && y > neck - 3 && y < neck + 1.6, -1);
  if (back && k.hair === 'balding') part(SKIN, (x, y) => oval(hx, hy, 7.6, 8)(x, y) || (Math.abs(x - hx) < 2.6 && y > hy && y < neck + 1.4));
  if (k.hair === 'curls') part(HAIR, (x, y) => { const a = Math.atan2(y - hy + 2, x - hx); return Math.hypot((x - hx) / 1.05, y - hy + 2) < 10 + Math.sin(a * 9) * 0.8; }, -1);
  if (!back) {
    part(SKIN, (x, y) => oval(hx, hy, 7.2, 7.6)(x, y) && !(y > hy + 5.5 && Math.abs(x - hx - f * 0.6) > 4.4)); if (!side) { box(hx - 8, hy, 1, 3, SKIN, 2); box(hx + 7, hy, 1, 3, SKIN, 1); }
  }
  if (k.top === 'scarf') { part(MARK, (x, y) => Math.abs(x - 20) < 7 && y > neck - 1.8 && y < neck + 2.6); if (!back) part(MARK, (x, y) => Math.abs(x - 16) < 2 && y > neck + 1 && y < neck + 9); for (let i = 0; i < 6; i++) dot(14 + i * 2.4, neck + (i % 2), CLOTH, 2); }
  // ---- the face
  if (!back) {
    const ex = [hx - 3.6 + f, hx + 2.6 + f * 0.75], ey = hy + 0.6, wideEyed = p.face === 'gasp', shut = p.face === 'blink' || p.face === 'shout';
    for (const [i, x] of ex.entries()) { const w = side && i ? 1 : 2; if (shut) { box(x - 0.5, ey + 1, w + 0.6, 1, EYE, 0); if (p.face === 'shout') dot(x + (i ? w : -1) * 0.6, ey + 2, EYE, 0); } else { box(x, ey - (wideEyed ? 1 : 0), w, wideEyed ? 4 : 3, EYE, 1); dot(x, ey - (wideEyed ? 1 : 0), WHITE, 3); } box(x - 0.4, ey - (wideEyed ? 3 : 2), w + (side && i ? 0 : 1), 1, HAIR, 0); }
    const mx = hx - 0.6 + f, my = hy + 4.6; if (p.face === 'shout') { box(mx - 1, my - 1, 4, 3, MOUTH, 1); box(mx - 1, my - 1, 4, 1, WHITE, 3); } else if (p.face === 'gasp') box(mx, my - 1, 2, 3, MOUTH, 0); else if (p.face === 'smile') { box(mx - 1, my, 4, 1, MOUTH, 1); dot(mx, my + 1, MOUTH, 2); dot(mx + 1, my + 1, MOUTH, 2); } else box(mx - 0.5, my - 0.4, 3, 1, SKIN, 0);
    dot(hx - 5 + f, hy + 4, SKIN, 4); dot(hx + 4 + f * 0.6, hy + 4, SKIN, 4);
    if (k.face === 'beard') { part(HAIR, (x, y) => oval(hx, hy, 7.4, 8)(x, y) && y > hy + 3 && !(Math.abs(x - mx - 1) < 2.4 && Math.abs(y - my - 0.5) < 1.4)); if (p.face === 'shout') box(mx - 1, my - 1, 4, 3, MOUTH, 1); else box(mx - 0.5, my, 3, 1, MOUTH, 1); }
    if (k.face === 'glasses') { for (const [i, x] of ex.entries()) { const w = side && i ? 2 : 4; box(x - 1, ey - 1, w, 1, INK, 2); box(x - 1, ey, w, 3, WHITE, 1); if (!shut) box(x, ey + 0.6, Math.min(2, w), 2, EYE, 1); else box(x - 0.5, ey + 1, w - 1, 1, EYE, 0); } dot(hx + f, ey, INK, 2); dot(hx + f - 1, ey, INK, 2); }
  }
  // ---- hair
  const cap = (/** @type {number} */ d, /** @type {number} */ r) => (/** @type {number} */ x, /** @type {number} */ y) => oval(hx, hy - 0.6, 8 + r, 8.6 + r)(x, y) && (back ? y < hy + d + 4.5 : y < hy - 2.6 + (side ? (x < hx - 3 ? d + 1.5 : 0) : Math.abs(x - hx) > 5.6 ? d : 0) + Math.sin(x * 1.7) * 0.9);
  if (k.hair === 'short' || k.hair === 'pony' || k.hair === 'bun') part(HAIR, cap(4, 0));
  if (k.hair === 'bob') part(HAIR, (x, y) => (back ? oval(hx, hy, 9, 9.4)(x, y) && y < hy + 8 : cap(3, 0.8)(x, y) || (y > hy - 3 && y < hy + 7 && (x < hx - (side ? 3.4 : 6) || (!side && x > hx + 6)) && Math.abs(x - hx) < 9)));
  if (k.hair === 'long') part(HAIR, (x, y) => (back ? (oval(hx, hy, 8.8, 9.4)(x, y) || (Math.abs(x - hx) < 8 && y > hy && y < hy + 17)) : cap(4, 0.6)(x, y) || (y > hy - 3 && y < hy + 12 && x < hx - (side ? 4 : 6) && x > hx - 9) || (!side && y > hy - 3 && y < hy + 12 && x > hx + 6 && x < hx + 9)));
  if (k.hair === 'pony' && back) part(HAIR, limb(hx, hy, hx + 2, hy + 13, 3)); if (k.hair === 'pony') box(hx - (back ? 1 : side ? 8 : 9), hy + (back ? 1 : -3), 3, 2, MARK, 2);
  if (k.hair === 'bun') part(HAIR, oval(hx - (side ? 3 : 0), hy - 10, 4, 3.6));
  if (k.hair === 'curls') { if (back) part(HAIR, oval(hx, hy - 1, 9.8, 9.4)); else part(HAIR, (x, y) => oval(hx, hy - 3, 9.6, 8)(x, y) && y < hy - 2.4 + Math.sin(x * 2.1) * 1.2); for (const [x, y] of [[-5, -8], [0, -10], [4, -7], [-2, -6], [6, -4]]) dot(hx + (x ?? 0), hy + (y ?? 0), HAIR, 3); }
  if (k.hair === 'balding') part(HAIR, (x, y) => oval(hx, hy, 8, 8)(x, y) && y < hy + 3 && (back ? y > hy - 4 : y > hy - 3 && (x < hx - (side ? 4.6 : 6) || (!side && x > hx + 6))));
  if (k.hair === 'balding' && back) part(SKIN, (x, y) => oval(hx, hy, 7, 7.8)(x, y) && y < hy - 3);
  if (k.hair === 'spikes') part(HAIR, (x, y) => { const a = Math.atan2(y - hy, x - hx), r = Math.hypot(x - hx, y - hy); return r < 8.4 + Math.max(0, Math.sin(a * 8 + 1)) * 3.4 && (back ? y < hy + 6 : y < hy - 2 + (side && x < hx - 3 ? 4 : 0) - Math.sin(x * 1.9)); });
  if (k.hair === 'wrap') { part(CLOTH, (x, y) => oval(hx, hy + 0.4, 9, 9.4)(x, y) && (back || !oval(hx + f * 0.8, hy + 1, 5.8, 6.4)(x, y))); part(CLOTH, (x, y) => Math.abs(x - 20) < 7.4 && y > neck - 1 && y < neck + 4); }
  // ---- what is on the head
  if (k.hat === 'cap') { part(MARK, (x, y) => oval(hx, hy - 1.6, 8.4, 8.4)(x, y) && y < hy - 3); if (!back) part(MARK, (x, y) => y > hy - 4.4 && y < hy - 1.8 && x > hx - (side ? 1 : 6.5) && x < hx + (side ? 12 : 6.5), -1); dot(hx, hy - 10, MARK, 3); }
  if (k.hat === 'beanie') { part(MARK, (x, y) => oval(hx, hy - 2, 8.6, 9)(x, y) && y < hy - 3); part(CLOTH, (x, y) => Math.abs(x - hx) < 8.8 && y > hy - 5.4 && y < hy - 2.2); part(CLOTH, oval(hx, hy - 11.4, 2.6, 2.4)); }
  if (k.hat === 'band') { part(MARK, (x, y) => Math.abs(x - hx) < 7.8 && y > hy - 4 && y < hy - 1.8); if (side || back) { dot(hx - 9, hy - 2, MARK, 2); dot(hx - 10, hy - 1, MARK, 1); } }
  // ---- in front: the near arms, a board
  if (!back) { arm('l'); if (!side) arm('r'); }
  if (k.prop === 'sign') { const s = [0, 0, 1, -1, 1, -1, 1, 0][pose] ?? 0; part(CLOTH, (x, y) => { const Y = y + (x - 20) * 0.07 * s; return x > 4 && x < 36 && Y > 1 && Y < 14; }); if (!back) { const c = (/** @type {number} */ x, /** @type {number} */ y) => { const a = Math.abs(x - 20.5), Y = y - 7 + (x - 20) * 0.07 * s; return (Math.hypot(a - 2, Y + 1.2) < 2.4) || (Y > -0.8 && a + Y < 4.6); }; part(MARK, c); for (const x of [8, 9, 10, 11, 29, 30, 31, 32]) { dot(x, 6 - (x - 20) * 0.07 * s, INK, 1); if (x % 4 < 3) dot(x, 9 - (x - 20) * 0.07 * s, INK, 2); } } }
  // ---- the line round the whole of it
  const out = g.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!at(x, y)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + (dx ?? 0), y + (dy ?? 0)); if (n > 15 && n >> 3 !== GLOW) { out[y * W + x] = LINE * 8 + 1; break; } }
  return out;
}

const cells = LOOKS.length * VIEWS * POSES, rows = Math.ceil(cells / COLS), SW = COLS * W, SH = rows * H, sheet = new Uint8Array(SW * SH);
LOOKS.forEach((k, i) => { for (let v = 0; v < VIEWS; v++) for (let p = 0; p < POSES; p++) { const n = (i * VIEWS + v) * POSES + p, x = (n % COLS) * W, y = Math.floor(n / COLS) * H, c = person(k, v, p); for (let j = 0; j < H; j++) sheet.set(c.subarray(j * W, (j + 1) * W), (y + j) * SW + x); } });
const look = process.argv[2];
if (!look) {
  const file = fileURLToPath(new URL('../../src/duel/crowd.png', import.meta.url)), r = await sharp(Buffer.from(sheet), { raw: { width: SW, height: SH, channels: 1 } }).toColourspace('b-w').png({ compressionLevel: 9 }).toFile(file); console.log(`${file}: ${SW} by ${SH}, ${r.size} bytes`);
} else {
  const T = [[214, 84, 60], [58, 96, 170], [232, 182, 66], [60, 150, 130], [150, 90, 190], [235, 225, 205]], HR = [[52, 36, 40], [120, 74, 44], [224, 190, 120], [190, 80, 60], [205, 205, 215]], SK = [[245, 205, 170], [214, 158, 116], [160, 104, 72], [110, 68, 50]], up = 3;
  const px = Buffer.alloc(SW * SH * 4); for (let i = 0; i < sheet.length; i++) { const v = sheet[i] ?? 0, m = v >> 3, s = v & 7, who = Math.floor((Math.floor(Math.floor(i / SW) / H) * COLS + Math.floor((i % SW) / W)) / (POSES * VIEWS)); if (!m) continue; const t = T[who % T.length] ?? [0, 0, 0], c = { [LINE]: [42, 24, 36], [SKIN]: SK[who % SK.length], [HAIR]: HR[who % HR.length], [TOP]: t, [LEGS]: [64, 66, 96], [MARK]: T[(who + 2) % T.length], [CLOTH]: [236, 230, 218], [SHOE]: [74, 52, 56], [GLOW]: [140, 255, 230], [WOOD]: [120, 84, 60], [EYE]: [58, 38, 60], [MOUTH]: [160, 60, 66], [WHITE]: [255, 255, 255], [INK]: [44, 44, 66] }[m] ?? [255, 0, 255], k = [0.5, 0.74, 1, 1.16, 1][s] ?? 1; px.set([...c.map((/** @type {number} */ q, /** @type {number} */ j) => Math.min(255, q * k + (s < 2 ? [6, 0, 14][j] ?? 0 : 0) + (s === 4 ? [16, -34, -20][j] ?? 0 : 0))), 255], i * 4); }
  await sharp(px, { raw: { width: SW, height: SH, channels: 4 } }).extract({ left: 0, top: 0, width: SW, height: Math.min(SH, H * 18) }).resize(SW * up, null, { kernel: 'nearest' }).flatten({ background: '#7f98b4' }).png().toFile(look);
}
void NONE;
