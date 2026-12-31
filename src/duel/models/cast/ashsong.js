// Ashsong: a giant otter with a boat turned over on its back, a log lashed along the keel with the drowned bell hung from it,
// and Nara standing on the planks in her red coat with the stick she knocks with. A move may lend Nara a pose of its own:
// `nara.userData.tap` lifts her stick (-1) and knocks (1); `duck` (0..1) lifts the boat's edge on `side` and brings her down under it.
import { THREE, TAU, rbox, cyl, ball, tor, tube, rod, lathe, poly, slab, fuse } from '../kit.js';
import { at, dye, print, wrap, decal, pad, word, sheet } from '../print.js';

const FUR = '#b0602f', SAND = '#e3a964', PALE = '#f6cf95', DARK = '#4a2320', INK = '#24130f', RIB = '#5c2a22', TEAL = '#1c8f8c', COAT = '#e0452c', GOLD = '#f2b13c', BONE = '#fff0cf';
const S1 = [-1, 1];
/** A tapered brush mark through three points. */
const mark = (/** @type {any} */ c, /** @type {number[]} */ [x0 = 0, y0 = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0], w = 12, ink = DARK) => { c.fillStyle = ink; const nx = y2 - y0, ny = x0 - x2, n = Math.hypot(nx, ny) || 1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1 + (nx / n) * w, y1 + (ny / n) * w, x2, y2); c.quadraticCurveTo(x1 - (nx / n) * w, y1 - (ny / n) * w, x0, y0); c.fill(); };
function paint(/** @type {any} */ c) {
  // the head, unrolled: its face at a quarter, its nape at three
  const g = c.createLinearGradient(0, 40, 0, 470); g.addColorStop(0, '#a9582c'); g.addColorStop(0.36, '#cf8a49'); g.addColorStop(0.62, SAND); g.addColorStop(1, '#c98146'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  c.fillStyle = PALE; c.beginPath(); c.ellipse(256, 372, 190, 74, 0, 0, 7); c.fill();
  // the dark cap that runs back off its brow, and the blaze between its eyes
  c.fillStyle = DARK; c.beginPath(); c.moveTo(226, 150); c.quadraticCurveTo(256, 196, 286, 150); c.quadraticCurveTo(360, 70, 512, 96); c.lineTo(1024, 96); c.lineTo(1024, 0); c.lineTo(0, 0); c.lineTo(0, 96); c.quadraticCurveTo(150, 70, 226, 150); c.fill();
  for (const s of S1) { const m = (/** @type {number[]} */ p, w = 12) => mark(c, p.map((v, i) => (i % 2 ? v : 256 + s * v)), w); m([20, 196, 44, 206, 74, 196], 9); m([132, 262, 178, 250, 236, 276], 15); m([142, 302, 186, 300, 240, 328], 13); m([150, 346, 190, 350, 232, 376], 11); m([196, 190, 222, 214, 238, 246], 12); }
  // the nape: bands down to its shoulders
  for (let i = 0; i < 6; i++) for (const s of S1) mark(c, [768 + s * 190, 160 + i * 52, 768 + s * 96, 128 + i * 54, 768 + s * 6, 158 + i * 52], 17);
  // planks: seven strakes, their butts and nails, tar, a patch, and salt where the water stood
  { const tone = ['#7d3b2b', '#93492f', '#84402d', '#9c5234', '#84402d', '#93492f', '#7d3b2b'], H = 384 / 7; tone.forEach((t, r) => { c.fillStyle = t; c.fillRect(0, 512 + r * H, 640, H); c.strokeStyle = 'rgba(48,18,14,.34)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = 512 + r * H + 9 + i * 12; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(200, y + Math.sin(r * 9 + i) * 9, 420, y - Math.cos(r * 5 + i * 2) * 9, 640, y); c.stroke(); } c.fillStyle = '#ffd9a0'; c.globalAlpha = 0.2; c.fillRect(0, 512 + r * H, 640, 5); c.globalAlpha = 1; c.fillStyle = '#2f120f'; c.fillRect(0, 512 + (r + 1) * H - 5, 640, 5);
    for (let i = 0; i < 4; i++) { const x = ((i * 172 + r * 97) % 640); c.fillStyle = '#2f120f'; c.fillRect(x, 512 + r * H, 5, H); for (const [u, v] of [[-12, 14], [-12, H - 18], [16, 14], [16, H - 18]]) { c.beginPath(); c.arc(x + (u ?? 0), 512 + r * H + (v ?? 0), 3.6, 0, 7); c.fill(); } } });
    for (const y of [512, 880]) for (let i = 0; i < 60; i++) { c.fillStyle = i % 3 ? '#cfe6d8' : '#8fc7bd'; c.globalAlpha = 0.75; c.beginPath(); c.arc((i * 73) % 640, y + (y > 600 ? 8 - ((i * 13) % 26) : 6 + ((i * 13) % 26)), 2 + (i % 4), 0, 7); c.fill(); } c.globalAlpha = 1;
    c.save(); c.translate(236, 640); c.rotate(-0.08); pad(c, -46, -28, 92, 56, 4, '#b9713c'); c.strokeStyle = '#2f120f'; c.lineWidth = 4; c.setLineDash([9, 6]); c.strokeRect(-40, -22, 80, 44); c.setLineDash([]); c.restore(); }
  // the stern board
  pad(c, 640, 512, 384, 160, 0, '#1f6f70'); c.strokeStyle = GOLD; c.lineWidth = 7; c.strokeRect(654, 526, 356, 132); word(c, 'ASHSONG', 832, 594, 62, BONE, 800, 'center');
  // tail and feet: rings on fur
  c.fillStyle = FUR; c.fillRect(640, 672, 192, 160); for (let i = 0; i < 4; i++) { mark(c, [640, 690 + i * 40, 736, 676 + i * 40, 832, 690 + i * 40], 11); }
  // an eye: cream, a brown ring, a big soft pupil
  c.fillStyle = '#fff4d6'; c.fillRect(832, 672, 160, 160); c.fillStyle = '#c4782f'; c.beginPath(); c.arc(912, 752, 47, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(912, 752, 34, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(896, 734, 14, 0, 7); c.fill(); c.beginPath(); c.arc(926, 768, 6, 0, 7); c.fill();
  // Nara's face, unrolled the same way
  c.fillStyle = '#f0b987'; c.fillRect(640, 832, 384, 192); for (const s of S1) { const x = 736 + s * 27; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, 934, 11, 13, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x - s, 936, 8, 11, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 3, 931, 3, 0, 7); c.fill(); mark(c, [x - 14, 915, x, 908, x + 14, 915 + s], 3, INK); c.fillStyle = '#e88460'; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(x + s * 14, 956, 10, 6, 0, 0, 7); c.fill(); c.globalAlpha = 1; } mark(c, [726, 966, 736, 974, 746, 966], 2.5, '#8a2f22');
}
const L = 2.5, HW = 0.98, HH = 0.84;
/** The boat's skin, keel up: `u` 0 at the stern to 1 at the bow, `v` from gunwale to gunwale over the keel. */
function skin(/** @type {number} */ u, /** @type {number} */ v, k = 1) {
  const w = HW * (u < 0.55 ? 0.8 + 0.2 * Math.sin((u / 0.55) * Math.PI * 0.5) : Math.sqrt(Math.max(0, 1 - ((u - 0.55) / 0.47) ** 2.6))), h = HH * (0.84 + 0.16 * Math.sin(u * Math.PI)) * (u > 0.72 ? 1 - ((u - 0.72) / 0.3) ** 2 * 0.42 : 1), a = (v - 0.5) * Math.PI, sx = Math.sin(a), cy = Math.cos(a);
  return [Math.sign(sx) * Math.abs(sx) ** 0.74 * w * k, Math.max(0, cy) ** 0.62 * h * k + (1 - k) * 0.1, (u - 0.5) * L];
}
function hull(inside = false) {
  const vs = /** @type {number[][]} */ ([]); for (let r = 0; r < 7; r++) for (let j = 0; j <= 4; j++) vs.push([(r + j / 4) / 7, r < 3 ? j / 4 : r > 3 ? 1 - j / 4 : 0.5 + 0.5 * Math.abs(j / 2 - 1)]);
  const N = 30, P = [], U = [], I = []; for (let i = 0; i <= N; i++) for (const [v = 0, lap = 0] of vs) { const [x = 0, y = 0, z = 0] = skin(i / N, v, (inside ? 0.94 : 1) - (inside ? 0 : lap * 0.034)); P.push(x, y, z); U.push(i / N, v); }
  const m = vs.length; for (let i = 0; i < N; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; if (inside) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** A webbed foot: a flat pad, four toes, a claw on each. */
const foot = (/** @type {number} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => [at(ball(0.2, 18).scale(1.15, 0.52, 1.25), x, y, z), ...[-1.5, -0.5, 0.5, 1.5].map((q) => at(ball(0.082, 12).scale(1, 0.75, 1.5), x + q * 0.105 + s * 0.02, y - 0.02, z + 0.24 - Math.abs(q) * 0.035, 0, q * 0.22))].map((g) => dye(g, SAND, 0.82));
const claws = (/** @type {number} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => [-1.5, -0.5, 0.5, 1.5].map((q) => dye(at(cyl(0.026, 0.1, 8, 0.004), x + q * 0.12 + s * 0.02, y - 0.03, z + 0.38 - Math.abs(q) * 0.035, 1.8), INK));

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), on = { vertexColors: true, map }, fur = k.mat('#ffffff', { ...on, rough: 0.7 }), wood = k.mat('#ffffff', { ...on, rough: 0.55 }), gloss = k.mat('#ffffff', { ...on, rough: 0.2, coat: 0.9 }), brass = k.mat('#ffffff', { vertexColors: true, rough: 0.3, metal: 0.85 }), glow = k.lit('#ffffff', 1.05, on);
  const put = (/** @type {any} */ to, /** @type {any} */ m, /** @type {any[]} */ ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === glow) o.castShadow = false; return o; };
  const FURS = [640, 672, 192, 160];

  // the body: long and low, a pale chest, big haunches
  const b = k.group(0, 0.62, 0, g);
  put(b, fur, dye(ball(1, 32).scale(0.8, 0.52, 1.2).translate(0, 0.08, -0.28), FUR, 0.62), dye(ball(0.62, 22).scale(1.0, 0.86, 0.8).translate(0, 0.02, 0.62), SAND, 0.75), dye(ball(0.44, 20).scale(1, 0.95, 0.6).translate(0, -0.08, 0.92), PALE, 0.8), ...S1.map((s) => dye(ball(0.44, 20).scale(0.78, 0.95, 1.12).translate(s * 0.7, -0.08, -0.98), SAND, 0.66)), ...[-0.24, 0, 0.24].map((x) => dye(at(cyl(0.085, 0.3, 8, 0.004), x, -0.32, 1.02 - Math.abs(x) * 0.4, Math.PI - 0.3), PALE)));
  // the boat: planks outside, dark inside, ribs over it, a rope rail, a tarred keel
  const boat = k.group(0, 0.22, -0.36, b);
  put(boat, wood, wrap(hull(), [0, 512, 640, 384]), dye(hull(true), '#2c110e'),
    ...[0.2, 0.5, 0.78].map((u) => dye(tube(Array.from({ length: 17 }, (_, i) => { const [x = 0, y = 0, z = 0] = skin(u, i / 16, 1.03); return [x, y, z + Math.sin(i * 1.9 + u * 9) * 0.02]; }), 0.055, 30), RIB, 0.8)),
    ...S1.map((s) => dye(tube(Array.from({ length: 13 }, (_, i) => { const [x = 0, y = 0, z = 0] = skin(i / 12.4, s < 0 ? 0 : 1, 1.02); return [x, y + 0.02, z]; }), 0.07, 40), '#6d3325')),
    dye(rbox(0.16, 0.15, L * 0.88, 0.05, 3).translate(0, HH + 0.05, -0.04), '#3a1a17'));
  // the stern board, seen from behind: its name in gold and teal
  { const out = Array.from({ length: 25 }, (_, i) => { const [x = 0, y = 0] = skin(0.0, i / 24, 1.0); return [x, y]; }), st = slab(poly(out.map(([x = 0, y = 0]) => [x, y]).reverse()), 0.09, 0.02, 2, 6); put(boat, wood, dye(st.translate(0, 0, -L / 2 - 0.02), '#7a3727', 0.75), at(decal(1.12, 0.46, [640, 512, 384, 160]), 0, 0.36, -L / 2 - 0.07, 0, Math.PI)); }
  // a deck board on the keel with torn sailcloth under it, where Nara stands; lashings
  put(boat, wood, dye(rbox(0.86, 0.09, 1.02, 0.03, 3).translate(0, HH + 0.17, 0.1), '#e8cf9c', 0.92), ...[-0.32, 0, 0.32].map((x) => dye(rbox(0.02, 0.02, 0.98, 0.006, 1).translate(x + 0.02, HH + 0.215, 0.1), '#8a6a42')), ...S1.flatMap((s) => Array.from({ length: 7 }, (_, i) => dye(at(rbox(0.05, 0.2 + ((i * 7) % 4) * 0.045, 0.17, 0.02, 2), s * 0.47, HH + 0.06 - ((i * 7) % 4) * 0.02, -0.36 + i * 0.152, 0, 0, s * 0.42), i % 2 ? '#a9c6c4' : '#86aeb0'))));
  put(boat, fur, ...[-0.3, 0.45].flatMap((z) => [0, 0.05].map((q) => { const u = (z + q) / L + 0.5; return dye(tube(Array.from({ length: 15 }, (_, i) => { const [x = 0, y = 0, zz = 0] = skin(u, i / 14, 1.045); return [x, Math.abs(x) < 0.5 ? Math.max(y, HH + 0.2 - Math.abs(x) * 0.1) : y, zz]; }), 0.024, 30), '#e9cf95', 1); })));
  // the log over the stern, and the bell from the drowned village hung under its end
  const log = k.group(0.1, HH + 0.14, -0.72, boat); log.rotation.set(0.34, 0.24, 0);
  put(log, wood, dye(at(cyl(0.12, 1.24, 14, 0.155), 0, 0.06, -0.36, Math.PI / 2 + Math.PI), '#7b3a2a', 0.7), dye(at(cyl(0.128, 0.03, 14, 0.128), 0, 0.06, -0.985, Math.PI / 2), PALE), dye(at(cyl(0.07, 0.034, 12), 0, 0.06, -0.988, Math.PI / 2), '#b9713c'), dye(rod([0.09, 0.1, -0.1], [0.34, 0.32, -0.2], 0.045, 8), '#7b3a2a')); put(log, fur, ...[-0.02, 0.05, -0.74].map((z) => dye(at(tor(0.165, 0.026, 22), 0, 0.06, z), '#e9cf95', 1)));
  const bell = k.group(0, -0.08, -0.74, log); put(bell, gloss, dye(lathe([[0, 0.02], [0.08, 0], [0.13, -0.05], [0.155, -0.16], [0.18, -0.26], [0.25, -0.33], [0.25, -0.36], [0.2, -0.35], [0, -0.3]], 26), '#f7b52e', 0.72), dye(at(tor(0.17, 0.014, 24), 0, -0.23, 0, Math.PI / 2), TEAL), dye(at(tor(0.045, 0.016, 16), 0, 0.05, 0), GOLD), dye(ball(0.06, 14).translate(0, -0.37, 0), RIB));

  // legs: a webbed foot at each corner
  const legs = [[-0.6, 0.66, 1], [0.6, 0.66, 1], [-0.74, -0.96, 0.9], [0.74, -0.96, 0.9]].map(([x = 0, z = 0, q = 1], i) => { const p = k.group(x, -0.12, z, b), s = Math.sign(x); put(p, fur, dye(tube([[0, 0.12, 0], [s * 0.1, -0.12, 0.04], [s * 0.1, -0.36, 0.1]], 0.2 * q, 14), i < 2 ? FUR : SAND, 0.75), dye(at(tor(0.19 * q, 0.03, 22), s * 0.1, -0.27, 0.08, Math.PI / 2 - 0.2), DARK), ...foot(s, s * 0.1, -0.41, 0.16)); put(p, gloss, ...claws(s, s * 0.1, -0.41, 0.16)); return { p, s, i }; });

  // the head: broad and flat, a long smile, heavy lids
  const h = k.group(0, 0.24, 1.02, b);
  put(h, fur, wrap(ball(1, 36).scale(0.8, 0.54, 0.66), [0, 0, 1024, 512]).translate(0, 0.14, 0.12), ...S1.map((s) => dye(ball(0.26, 26).scale(1.12, 0.78, 0.86).translate(s * 0.19, 0.03, 0.66), PALE, 0.86)), ...S1.flatMap((s) => [dye(ball(0.13, 18).scale(1, 1, 0.55).translate(s * 0.68, 0.46, -0.08), DARK), dye(ball(0.08, 14).scale(1, 1, 0.5).translate(s * 0.68, 0.46, 0.0), SAND)]), ...S1.map((s) => dye(ball(0.225, 24).scale(1, 0.92, 0.9).translate(s * 0.41, 0.47, 0.34), '#b86f3a', 0.8)));
  put(h, gloss, dye(ball(0.115, 20).scale(1.35, 0.8, 0.8).translate(0, 0.17, 0.84), INK), dye(ball(0.03, 10).scale(1.4, 0.6, 0.5).translate(-0.05, 0.215, 0.905), '#a98a7a'), ...S1.map((s) => dye(tube([[0, 0.09, 0.885], [s * 0.03, -0.05, 0.895], [s * 0.2, -0.13, 0.855], [s * 0.42, -0.08, 0.7], [s * 0.6, 0.06, 0.5]], 0.02, 30), INK, 1)), ...S1.flatMap((s) => [[0.16, 0.07], [0.26, 0.04], [0.21, -0.02], [0.31, -0.04]].map(([x = 0, y = 0]) => dye(ball(0.017, 8).translate(s * x, y, 0.665 + Math.sqrt(Math.max(0, 0.05 - (x - 0.19) ** 2 * 0.8)) ), DARK))));
  put(h, brass, ...S1.flatMap((s) => [0, 1, 2, 3].map((i) => dye(tube([[s * 0.27, 0.06 - i * 0.03, 0.84], [s * 0.56, 0.13 - i * 0.07, 0.9], [s * 0.88, 0.1 - i * 0.12, 0.72]], 0.0075, 12), BONE, 1))));
  const jaw = k.group(0, -0.13, 0.36, h); put(jaw, gloss, dye(ball(0.3, 24).scale(1.25, 0.42, 1.1).translate(0, -0.02, 0.14), '#8f2a22')); put(jaw, fur, dye(ball(0.31, 24).scale(1.32, 0.42, 1.1).translate(0, -0.075, 0.13), PALE, 0.8)); put(jaw, gloss, ...S1.map((s) => dye(at(cyl(0.028, 0.1, 10, 0.004), s * 0.13, 0.1, 0.43), '#fffaf0')), dye(ball(0.13, 16).scale(1, 0.3, 1.3).translate(0, 0.08, 0.26), '#e8776a'));
  // an eye is the front half of a ball with its picture laid flat over it
  const eyes = S1.map((s) => {
    const e = k.group(s * 0.43, 0.5, 0.43, h), eye = k.group(0, 0, 0, e), lens = new THREE.SphereGeometry(0.185, 26, 18, 0, Math.PI, 0, Math.PI); e.rotation.set(-0.04, s * 0.42, 0);
    k.mesh(print(lens, [832, 672, 160, 160], 0.4, 0.4), gloss, 0, 0, 0, eye).castShadow = false; return { e, eye, s };
  });
  const lids = eyes.map(({ e, s }) => { const up = k.group(0, 0, 0, e); put(up, fur, dye(new THREE.SphereGeometry(0.2, 24, 12, 0, TAU, 0, Math.PI / 2), '#a35d30', 0.9), dye(at(tor(0.2, 0.014, 30), 0, 0, 0, Math.PI / 2), INK)); return { up, s }; });

  // the tail: links that flatten into a paddle
  const tail = /** @type {any[]} */ ([]); { let p = k.group(0, 0.0, -1.36, b); for (let i = 0; i < 6; i++) { const w = 0.2 + Math.sin((i / 5) * 2.6) * 0.12, f = 0.17 - i * 0.021; put(p, fur, wrap(ball(1, 14).scale(w, Math.max(0.055, f), 0.21).translate(0, 0, -0.1), FURS, i % 2 ? 0.72 : 1)); tail.push(p); p = k.group(0, 0, -0.21, p); } }

  // Nara
  const n = k.group(0, HH + 0.44, -0.12, b); n.name = 'nara'; Object.assign(n.userData, { duck: 0, tap: 0, side: 1 });
  const nb = k.group(0, 0.3, 0, n), nl = S1.map((s) => { const p = k.group(s * 0.075, 0.32, 0, n); put(p, wood, dye(at(cyl(0.05, 0.2, 14, 0.06), 0, -0.1, 0), '#27404a', 0.8), dye(at(cyl(0.062, 0.13, 14, 0.07), 0, -0.225, 0), '#3d2019'), dye(at(rbox(0.12, 0.07, 0.2, 0.034, 3), 0, -0.285, 0.035), '#3d2019'), dye(at(tor(0.068, 0.014, 18), 0, -0.165, 0, Math.PI / 2), PALE)); return { p, s }; });
  put(nb, wood, dye(lathe([[0, 0], [0.215, 0], [0.225, 0.03], [0.14, 0.17], [0.15, 0.27], [0.12, 0.37], [0.06, 0.41], [0, 0.42]], 30).scale(1, 1, 0.82), COAT, 0.72), dye(at(tor(0.142, 0.022, 28).scale(1, 0.82, 1), 0, 0.17, 0, Math.PI / 2), RIB), dye(at(tor(0.095, 0.05, 24).scale(1, 0.9, 1), 0, 0.4, 0, Math.PI / 2), '#3f7f86'), dye(ball(0.13, 18).scale(1, 0.75, 0.6).translate(0, 0.33, -0.1), '#b93220'), ...[0.06, 0.24, 0.31].map((y) => dye(ball(0.016, 8).translate(0, y, y < 0.1 ? 0.165 : 0.125), GOLD)), dye(rbox(0.05, 0.05, 0.03, 0.01, 2).translate(0, 0.17, 0.125), GOLD));
  const nh = k.group(0, 0.43, 0, nb); put(nh, wood, wrap(ball(0.155, 30).scale(1, 1.02, 0.96), [640, 832, 384, 192]).translate(0, 0.13, 0)); put(nh, gloss, dye(new THREE.SphereGeometry(0.168, 22, 12, 0, TAU, 0, 1.28).rotateX(-0.42).translate(0, 0.135, -0.004), INK), dye(ball(0.165, 22).scale(1, 0.9, 0.7).translate(0, 0.13, -0.05), INK), dye(ball(0.078, 18).translate(0, 0.325, -0.05), INK), ...S1.map((s) => dye(tube([[s * 0.12, 0.23, 0.08], [s * 0.158, 0.13, 0.075], [s * 0.145, 0.03, 0.06]], 0.024, 10), INK)), ...[-0.06, 0, 0.055].map((x, i) => dye(at(cyl(0.034, 0.12, 8, 0.004), x, 0.235 - i * 0.004, 0.135, 2.7, 0, x * 5), INK)), dye(at(tor(0.052, 0.014, 18), 0, 0.29, -0.045, Math.PI / 2 - 0.2), COAT));
  const arm = (/** @type {number} */ s) => { const p = k.group(s * 0.135, 0.35, 0, nb); put(p, wood, dye(tube([[0, 0, 0], [s * 0.05, -0.09, 0.02], [s * 0.05, -0.19, 0.07]], 0.05, 10), COAT, 0.8), dye(at(tor(0.046, 0.016, 16), s * 0.05, -0.195, 0.072, Math.PI / 2 - 0.4), '#b93220'), dye(ball(0.046, 12).translate(s * 0.05, -0.235, 0.09), '#f0b987')); return p; }, la = arm(-1), ra = arm(1);
  const stick = k.group(0.05, -0.235, 0.09, ra); put(stick, wood, dye(rod([0, 0.34, 0], [0, -0.4, 0], 0.021, 8), '#6d3a22'), dye(ball(0.042, 12).translate(0, -0.4, 0), '#c98a4a'), dye(at(tor(0.026, 0.012, 12), 0, 0.2, 0, Math.PI / 2), '#e9cf95'), dye(ball(0.035, 10).translate(0, 0.35, 0), '#6d3a22'));

  const mix = (/** @type {number} */ a, /** @type {number} */ c, /** @type {number} */ q) => a + (c - a) * q;
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 60), breath = Math.sin(t * 1.7), run = Math.sin(t * 13) * a.go, blink = Math.sin(t * 0.83) > 0.985 ? 1 : 0, { duck, tap: knock, side } = n.userData, lift = Math.sin(Math.min(1, duck * 1.15) * Math.PI) * 0.34 + duck * 0.2;
    b.position.set(j * 0.04, 0.62 + breath * 0.014 - a.charge * 0.12 - a.hurt * 0.1 + Math.abs(run) * 0.09 + a.strike * 0.1 - duck * 0.05, a.strike * 0.12 - a.charge * 0.08); b.rotation.set(-a.strike * 0.2 + a.charge * 0.09 + a.go * 0.06 + a.hurt * 0.1, Math.sin(t * 0.6) * 0.03, j * 0.05 + breath * 0.008);
    boat.rotation.set(breath * 0.008 + knock * 0.02, 0, Math.sin(t * 1.7 + 0.8) * 0.012 + j * 0.03 + side * lift); boat.position.set(-side * lift * 0.25, 0.22 + breath * 0.014 + lift * 0.62, -0.36);
    for (const { p, s, i } of legs) { const f = i < 2; p.rotation.set((f ? -1 : 1) * run * s * 0.8 + (f ? -a.strike * 0.75 - a.charge * 0.16 : a.strike * 0.3) + a.hurt * (f ? 0.25 : -0.2), 0, s * (a.charge * 0.1 + a.hurt * 0.1)); p.position.y = -0.12 + Math.max(0, run * s * (f ? 1 : -1)) * 0.14 + (f ? a.strike * 0.12 : 0) + a.charge * 0.1; }
    h.rotation.set(-0.02 + breath * 0.02 + a.charge * 0.2 - a.strike * 0.16 + a.hurt * 0.22 - knock * 0.05, Math.sin(t * 0.7 + 0.4) * 0.1 * (1 - a.strike), Math.sin(t * 0.9) * 0.03 + j * 0.05); h.position.set(0, 0.24 + breath * 0.018 - a.charge * 0.08, 1.02 + a.strike * 0.12 - a.charge * 0.14);
    jaw.rotation.x = 0.03 + Math.max(a.strike * 0.62, a.hurt * 0.34) + Math.max(0, Math.sin(t * 0.5)) * 0.04;
    for (const { eye } of eyes) eye.rotation.set(0, Math.sin(t * 0.7 + 0.4) * 0.12, 0);
    for (const { up, s } of lids) up.rotation.set(-0.42 + Math.max(blink, a.hurt * 0.95) * 1.75 + a.charge * 0.42 - a.strike * 0.12, 0, s * (-0.18 - a.charge * 0.24 - a.strike * 0.2));
    tail.forEach((p, i) => { p.rotation.set((i ? 0.1 : -0.18) + Math.sin(t * 1.5 - i * 0.5) * 0.07 + a.charge * 0.1 - a.strike * 0.06, Math.sin(t * 1.3 - i * 0.55) * 0.12 + run * 0.1, 0); });
    bell.rotation.set(Math.sin(t * 2.1) * 0.12 - a.strike * 0.5 + run * 0.4 - 0.34, 0, Math.sin(t * 1.7 + 1) * 0.1 + j * 0.3 + knock * 0.22);
    // Nara: a wait on the deck, a knock on the boards, or down beside the otter with the boat's edge over her
    const hop = Math.sin(Math.min(1, duck) * Math.PI), low = Math.max(duck > 0.8 ? (duck - 0.8) * 5 : 0, a.hurt * 0.5), tap = Math.max(knock, a.strike), up = Math.max(a.charge * (1 - duck), Math.max(0, -knock));
    n.position.set(side * mix(0, 1.12, duck), mix(HH + 0.44 + breath * 0.014, -0.62, duck) + hop * 0.42, mix(-0.12, 0.16, duck)); n.rotation.set(0, Math.sin(t * 0.5) * 0.1 * (1 - duck) + side * duck * 1.1, j * 0.08);
    nb.position.y = 0.3 + Math.sin(t * 2) * 0.006 - low * 0.17; nb.rotation.set(-up * 0.16 + Math.max(0, tap) * 0.3 + low * 0.42 + a.go * 0.2, 0, 0); for (const { p, s } of nl) { p.rotation.set(low * (s > 0 ? -0.9 : 0.5) + hop * s * 0.5, 0, s * low * 0.2); p.position.y = 0.32 - low * 0.15; p.scale.y = 1 - low * 0.35; }
    nh.rotation.set(-low * 0.5 + breath * 0.02 - Math.max(0, tap) * 0.2, Math.sin(t * 0.8) * 0.16 * (1 - low), 0); la.rotation.set(-0.12 - low * 1.5 - a.go * 0.6 + Math.sin(t * 2) * 0.04, 0, -0.12 - up * 0.6 - hop * 0.8); ra.rotation.set(-0.34 - up * 1.75 + Math.max(0, tap) * 0.1 - low * 1.1, 0, 0.1 + up * 0.2); stick.rotation.set(0.3 + up * 0.5 - Math.max(0, tap) * 0.15 + low * 1.9, 0, -0.06);
  } };
}
