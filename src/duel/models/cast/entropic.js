// Entropic: the lab's mark on legs. A black tile with a gold rim wears a lab coat; its ivory face will not stay a square,
// one eye has drifted off with a block, and red marbles go round it. Behind: the marble hopper, a heat gauge and hot vents.
import { THREE, TAU, rbox, cyl, ball, tor, tube, lathe, slab, poly, fuse } from '../kit.js';
import { at, dye, print, wrap, decal, pad, word, sheet, MONO } from '../print.js';

const COAL = '#15101c', IVORY = '#ffe8bc', GOLD = '#f0b44c', AMBER = '#ff8a1f', RUBBER = '#ff7420', INKY = '#120c10', COAT = '#f4efe6', CORD = '#33283a';
/** The face's ivory, a little brighter than paint, so that it reads on black in any light. */
const bone = (/** @type {any} */ geo) => { const q = dye(geo, IVORY, 0.92), a = q.attributes.color.array; for (let i = 0; i < a.length; i++) a[i] *= 1.28; return q; };
/** Red glass with fire folded into it, unrolled for a ball. */
export function swirl(/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5a0a08'); g.addColorStop(0.45, '#a81a0c'); g.addColorStop(1, '#3a0508'); c.fillStyle = g; c.fillRect(x, y, w, h); c.lineCap = 'round';
  for (const [col, lw, q, a] of /** @type {[string, number, number, number][]} */ ([['#e8380f', 0.2, 0.3, 0.2], ['#ff8a1f', 0.11, 0.36, 0.2], ['#ffd873', 0.045, 0.4, 0.19], ['#d92a10', 0.13, 0.78, 0.12], ['#ffab3d', 0.05, 0.8, 0.12]])) { c.strokeStyle = col; c.lineWidth = h * lw; c.beginPath(); for (let i = -1; i <= 25; i++) { const u = i / 24; c.lineTo(x + u * w, y + h * (q + Math.sin(u * TAU) * a + Math.sin(u * TAU * 2 + 1) * 0.05)); } c.stroke(); }
  c.restore();
}
function paint(/** @type {any} */ c) {
  swirl(c, 0, 0, 512, 256);
  // the heat gauge
  c.save(); c.translate(640, 128); c.fillStyle = '#fff3df'; c.beginPath(); c.arc(0, 0, 128, 0, 7); c.fill(); const A = Math.PI * 0.8, B = Math.PI * 2.2, hot = ['#3fb6ff', '#3ed29a', '#ffd23d', '#ff8a1f', '#e02a1a']; hot.forEach((q, i) => { c.strokeStyle = q; c.lineWidth = 24; c.beginPath(); c.arc(0, 0, 92, A + ((B - A) * i) / 5, A + ((B - A) * (i + 1)) / 5 + 0.01); c.stroke(); });
  for (let i = 0; i <= 10; i++) { const a = A + ((B - A) * i) / 10; c.strokeStyle = INKY; c.lineWidth = i % 5 ? 4 : 8; c.beginPath(); c.moveTo(Math.cos(a) * 78, Math.sin(a) * 78); c.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); c.stroke(); } c.restore(); word(c, 'HEAT', 640, 222, 36, INKY, 800, 'center');
  // the badge
  pad(c, 768, 0, 256, 160, 0, '#fffaf0'); pad(c, 768, 0, 256, 46, 0, '#e02a1a'); word(c, 'LAB', 896, 36, 34, '#ffffff', 800, 'center'); word(c, 'ORDER', 896, 98, 40, INKY, 800, 'center'); word(c, '0 %', 896, 145, 42, '#e02a1a', 800, 'center', MONO);
  // the back of the coat, an eye
  pad(c, 512, 256, 384, 128, 0, COAT); word(c, 'LAB', 704, 356, 112, '#e0551a', 800, 'center');
  const e = c.createRadialGradient(960, 320, 8, 960, 320, 62); e.addColorStop(0, '#ffe08a'); e.addColorStop(0.55, '#ff9a1f'); e.addColorStop(1, '#9c2a08'); c.fillStyle = IVORY; c.fillRect(896, 256, 128, 128); c.fillStyle = INKY; c.beginPath(); c.arc(960, 320, 62, 0, 7); c.fill(); c.fillStyle = e; c.beginPath(); c.arc(960, 320, 54, 0, 7); c.fill(); c.fillStyle = INKY; c.beginPath(); c.arc(960, 320, 34, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(942, 300, 14, 0, 7); c.fill(); c.beginPath(); c.arc(978, 340, 7, 0, 7); c.fill();
  // a tape in warning stripes
  pad(c, 0, 256, 512, 64, 0, GOLD); c.save(); c.beginPath(); c.rect(0, 256, 512, 64); c.clip(); c.fillStyle = INKY; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 64, 320); c.lineTo(i * 64 + 64, 256); c.lineTo(i * 64 + 96, 256); c.lineTo(i * 64 + 32, 320); c.fill(); } c.restore();
  // the tile's face: a violet dark with the marbles' orbits on it
  const f = c.createLinearGradient(0, 512, 512, 1024); f.addColorStop(0, '#0f0b16'); f.addColorStop(0.6, '#191122'); f.addColorStop(1, '#3a1524'); c.fillStyle = f; c.fillRect(0, 512, 512, 512); c.save(); c.beginPath(); c.rect(0, 512, 512, 512); c.clip(); c.translate(300, 730); for (let i = 0; i < 9; i++) { c.strokeStyle = i % 3 ? 'rgba(255,120,40,.35)' : 'rgba(255,196,96,.75)'; c.lineWidth = i % 3 ? 3 : 5; c.beginPath(); c.ellipse(0, 0, 90 + i * 40, 40 + i * 24, -0.5, 0, 7); c.stroke(); } c.restore();
  // its back: a panel with seams, screws and names
  c.fillStyle = '#1b1524'; c.fillRect(512, 512, 512, 512); c.strokeStyle = '#3b3049'; c.lineWidth = 5; c.strokeRect(540, 540, 456, 456); c.beginPath(); c.moveTo(540, 826); c.lineTo(996, 826); c.stroke(); c.fillStyle = '#6b5a7d'; for (const [a, b] of [[562, 562], [974, 562], [562, 974], [974, 974]]) { c.beginPath(); c.arc(a ?? 0, b ?? 0, 9, 0, 7); c.fill(); }
}

const C = 0.42, cell = (/** @type {number} */ i, /** @type {number} */ j) => [(i - 1) * C, (j - 1) * C];
// the blocks that will not stay: their cell in the square, where they drift to, how they turn, their size
/** @type {[number, number, number, number, number, number, number][]} */
const LOOSE = [[0, 2, 0.02, 0.05, 0.03, 0.06, 0.96], [1, 2, 0.05, 0.16, 0.12, 0.34, 0.86], [2, 2, 0.36, 0.42, 0.2, 0.62, 0.72], [1, 1, 0.03, 0.05, 0.05, 0.2, 0.8], [2, 1, 0.13, 0.07, 0.13, -0.17, 1]];
/** @type {[number, number, number, number, number, number][]} */
const CHIPS = [[0.66, 0.66, 0.98, 0.72, 0.0, 0.27], [0.6, 0.74, 0.74, 1.12, -0.12, 0.2], [0.74, 0.6, 1.1, 1.0, 0.1, 0.15]];

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), on = { vertexColors: true, map }, gloss = k.mat('#ffffff', { ...on, rough: 0.2, coat: 1 }), cloth = k.mat('#ffffff', { ...on, rough: 0.8 }), gold = k.mat('#ffffff', { vertexColors: true, rough: 0.24, metal: 0.9 }), lit = k.lit('#ffffff', 1.12, on);
  const glassy = k.mat('#ffffff', { ...on, rough: 0.05, coat: 1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.32 }), glass = k.mat('#ffe9d0', { rough: 0.05, transparent: true, opacity: 0.34, depthWrite: false });
  const put = (/** @type {any} */ to, /** @type {any} */ m, /** @type {any[]} */ ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit || m === glass) o.castShadow = false; return o; };
  const marble = (/** @type {number} */ r, n = 24) => wrap(ball(r, n), [0, 0, 512, 256]);
  // legs: charcoal, in amber rubber boots
  const legs = [-1, 1].map((s) => { const p = k.group(s * 0.23, 0.52, 0, g); put(p, cloth, dye(at(cyl(0.155, 0.34, 22, 0.19), 0, -0.13, 0), CORD, 0.7)); put(p, gloss, dye(at(cyl(0.18, 0.2, 24), 0, -0.3, 0), RUBBER, 0.85), dye(at(tor(0.175, 0.035, 26), 0, -0.21, 0, Math.PI / 2), '#ffb066', 1), dye(at(ball(0.21, 22).scale(0.95, 0.66, 1.4), 0, -0.4, 0.1), RUBBER, 0.8), dye(at(rbox(0.4, 0.08, 0.6, 0.04, 3), 0, -0.48, 0.1), INKY)); return { p, s }; });
  // the coat: open at the neck over a dark shirt, two pockets, gold buttons, a badge, a thermometer
  const b = k.group(0, 0.5, 0, g);
  put(b, cloth, dye(at(lathe([[0, 0], [0.5, 0], [0.53, 0.04], [0.5, 0.2], [0.44, 0.42], [0.38, 0.58], [0.22, 0.66], [0, 0.68]], 44).scale(1, 1, 0.84), 0, -0.08, 0), COAT, 0.8), dye(at(tor(0.5, 0.03, 44).scale(1, 0.84, 1), 0, -0.05, 0, Math.PI / 2), '#d9cfbf'), ...[-1, 1].flatMap((s) => [dye(at(rbox(0.22, 0.17, 0.05, 0.03, 3), s * 0.27, 0.1, 0.36, -0.12, s * 0.55), '#e6dccb', 0.9), dye(at(slab(poly([[0, 0.3, 0.02], [s * 0.2, 0.22, 0.03], [s * 0.17, 0.05, 0.03], [s * 0.02, -0.12, 0.01]]), 0.05, 0.012, 2, 6), s * 0.02, 0.34, 0.35, -0.24, s * 0.22), '#ffffff', 0.92)]), dye(at(slab(poly([[-0.13, 0.17], [0.13, 0.17], [0, -0.16]]), 0.04, 0.008, 1, 2), 0, 0.42, 0.345, -0.26), CORD));
  put(b, gloss, dye(at(slab(poly([[-0.045, 0.1], [0.045, 0.1], [0.065, -0.12], [0, -0.18], [-0.065, -0.12]]), 0.05, 0.012, 2, 2), 0, 0.42, 0.385, -0.26), '#e02a1a', 0.85), at(decal(0.25, 0.156, [768, 0, 256, 160]), 0.25, 0.32, 0.392, -0.24, 0.5), dye(at(cyl(0.026, 0.24, 12), -0.3, 0.27, 0.365, -0.2, 0, 0.12), '#ffffff'), dye(at(cyl(0.012, 0.2, 8), -0.302, 0.28, 0.388, -0.2, 0, 0.12), '#e02a1a', 1), dye(at(ball(0.036, 14), -0.312, 0.4, 0.34), '#e02a1a', 1));
  put(b, gold, ...[0, 1, 2].map((i) => dye(at(cyl(0.032, 0.03, 16), 0, 0.17 - i * 0.1, 0.418 + i * 0.008, Math.PI / 2), GOLD)), dye(at(rbox(0.34, 0.06, 0.03, 0.012, 2), 0, 0.1, -0.425), GOLD));
  { const q = new THREE.CylinderGeometry(0.42, 0.47, 0.26, 20, 1, true, Math.PI - 0.56, 1.12), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) { u.setXY(i, (512 + u.getX(i) * 384) / 1024, 1 - (256 + (1 - u.getY(i)) * 128) / 1024); p.setZ(i, p.getZ(i) * 0.86); } q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(u.count * 3).fill(0.94), 3)); k.mesh(q, cloth, 0, 0.3, -0.004, b); }

  // the head: a tile whose top corner has come away
  const h = k.group(0, 0.6, 0, b), o = k.group(0, 0.84, 0, h), W = 0.81;
  const out = (/** @type {number} */ d) => poly([[-W - d, -W - d, 0.24], [W + d, -W - d, 0.24], [W + d, 0.5 + d, 0.07], [0.72 + d, 0.5 + d, 0.03], [0.72 + d, 0.63 + d, 0.03], [0.58 + d, 0.63 + d, 0.03], [0.58 + d, W + d, 0.05], [-W - d, W + d, 0.24]]);
  put(o, gloss, dye(slab(out(0), 0.4, 0.06, 4, 14), COAL, 0.8));
  put(o, gold, dye(slab(out(0.035), 0.15, 0.03, 3, 14), GOLD, 0.85), dye(at(cyl(0.07, 0.3, 20), -0.48, 0.92, -0.02), GOLD), dye(at(tor(0.075, 0.022, 20), -0.48, 1.06, -0.02, Math.PI / 2), '#ffd98a'));
  put(o, gloss, at(print(new THREE.ShapeGeometry(out(-0.075), 10), [0, 512, 512, 512], 1.62, 1.62), 0, 0, 0.202), at(print(new THREE.ShapeGeometry(poly([[-0.735, -0.735, 0.19], [0.735, -0.735, 0.19], [0.735, 0.735, 0.19], [-0.5, 0.735, 0.03], [-0.5, 0.56, 0.03], [-0.735, 0.56, 0.03]]), 10), [512, 512, 512, 512], 1.62, 1.62), 0, 0, -0.202, 0, Math.PI));
  // the part of the face that still holds: a column, a jaw
  const q = C / 2, e = C * 1.5; put(o, gloss, bone(at(slab(poly([[-e, -e, 0.06], [e, -e, 0.06], [e, -q, 0.05], [-q, -q, 0.02], [-q, q, 0.05], [-e, q, 0.05]]), 0.2, 0.035, 3, 6), 0, 0, 0.24)));
  const eye = (/** @type {any} */ to, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r) => { const p = k.group(x, y, z, to); put(p, lit, print(ball(r, 22).scale(1, 1, 0.42), [896, 256, 128, 128], r * 2.1, r * 2.1)); return p; };
  const brow = (/** @type {any} */ to, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r) => { const p = k.group(x, y, z, to); put(p, gloss, dye(rbox(0.27, 0.06, 0.06, 0.025, 2), INKY, 1)); p.rotation.z = r; return p; };
  const calm = eye(o, -C, 0.01, 0.345, 0.15), browA = brow(o, -C, 0.225, 0.35, 0.02);
  const smile = k.group(0.02, -C, 0.345, o); put(smile, gloss, dye(tube([[-0.24, 0.05, 0], [-0.13, -0.035, 0.012], [0, 0.01, 0.014], [0.12, -0.045, 0.012], [0.25, 0.075, 0]], 0.02, 26), INKY, 1));
  const yell = k.group(0.02, -C, 0.335, o); put(yell, gloss, dye(ball(0.15, 20).scale(1.35, 0.85, 0.22), INKY, 1), dye(at(ball(0.09, 16).scale(1.3, 0.55, 0.3), 0, -0.05, 0.02), '#e02a1a', 1), dye(at(rbox(0.2, 0.05, 0.04, 0.012, 2), 0, 0.075, 0.02), '#ffffff', 1));
  const blocks = LOOSE.map(([i, j, dx, dy, dz, r, s], n) => { const [x = 0, y = 0] = cell(i, j), p = k.group(x, y, 0.24, o); put(p, gloss, bone(rbox(C - 0.015, C - 0.015, 0.2, 0.035, 3))); return { p, x, y, dx, dy, dz, r, s, n }; });
  const odd = eye(blocks[4]?.p, 0, 0, 0.105, 0.118), browB = brow(blocks[4]?.p, 0.01, 0.2, 0.1, -0.24);
  // black chips off the corner, and crumbs of the face
  const chips = CHIPS.map(([x, y, a, c, z, s], n) => { const p = k.group(x, y, 0, o); put(p, gloss, dye(rbox(s, s, s, 0.03, 2), COAL, 0.9), dye(rbox(s + 0.025, s + 0.025, s * 0.34, 0.03, 2), GOLD)); return { p, x, y, a, c, z, n }; });
  const crumbs = [[0.62, 1.14, 0.2, 0.1], [0.98, 0.42, 0.3, 0.12], [0.3, 1.02, 0.22, 0.09]].map(([x = 0, y = 0, z = 0, s = 0]) => { const p = k.group(x, y, z, o); put(p, gloss, bone(rbox(s, s, s, 0.02, 2))); return { p, x, y, z }; });

  // behind: a glass hopper of marbles and its chute, a gauge, vents that glow
  const back = k.group(0, 0, -0.2, o); put(back, gold, dye(at(tor(0.36, 0.05, 46), -0.24, 0.27, -0.03), GOLD), dye(at(tor(0.21, 0.035, 36), 0.47, -0.02, -0.03), GOLD), dye(tube([[-0.24, -0.06, -0.05], [-0.24, -0.16, -0.1], [-0.42, -0.2, -0.13], [-0.72, -0.19, -0.1], [-0.88, -0.1, 0.02]], 0.075, 34), GOLD), dye(at(tor(0.085, 0.025, 22), -0.88, -0.1, 0.02, 0, 0.9), '#ffd98a'));
  put(back, gloss, dye(at(cyl(0.35, 0.02, 40), -0.24, 0.27, -0.012, Math.PI / 2), '#2a0d10'), at(decal(0.36, 0.36, [512, 0, 256, 256]).translate(0, 0, 0), 0.47, -0.02, -0.022, 0, Math.PI), at(decal(1.2, 0.09, [0, 256, 512, 64]), 0, -0.27, -0.012, 0, Math.PI));
  put(back, glassy, ...[[-0.24, 0.05], [-0.4, 0.1], [-0.08, 0.1], [-0.32, 0.2], [-0.15, 0.22], [-0.47, 0.25], [0.0, 0.26], [-0.25, 0.34], [-0.4, 0.38], [-0.09, 0.39]].map(([x = 0, y = 0], i) => marble(0.078 + (i % 3) * 0.008, 14).rotateX(i * 1.3).rotateZ(i).translate(x, y, -0.07))); put(back, glass, at(ball(0.35, 28).scale(1, 1, 0.42), -0.24, 0.27, -0.04));
  put(back, lit, ...[0, 1, 2, 3].map((i) => dye(at(rbox(0.94, 0.04, 0.02, 0.01, 1), 0, -0.4 - i * 0.075, -0.012), i % 2 ? '#ff7a1c' : '#ffb347', 1))); const needle = k.group(0.47, -0.02, -0.05, back); put(needle, gloss, dye(rbox(0.03, 0.16, 0.015, 0.006, 1).translate(0, 0.06, 0), '#e02a1a', 1), dye(at(cyl(0.032, 0.03, 16), 0, 0, 0, Math.PI / 2), INKY));

  // arms: white sleeves, rubber gloves
  const arm = (/** @type {number} */ s) => { const p = k.group(s * 0.4, 0.46, 0.02, b), a = k.group(s * 0.17, -0.2, 0.02, p); put(p, cloth, dye(tube([[0, 0, 0], [s * 0.1, -0.08, 0], [s * 0.17, -0.2, 0.02]], 0.125, 12), COAT, 0.85), dye(at(ball(0.13, 18), 0, 0, 0), COAT), dye(at(ball(0.125, 16), s * 0.17, -0.2, 0.02), COAT, 0.9)); put(a, cloth, dye(tube([[0, 0, 0], [0, -0.02, 0.12], [0, -0.02, 0.2]], 0.12, 10), COAT, 0.88)); put(a, gloss, dye(at(cyl(0.125, 0.12, 24, 0.145), 0, -0.02, 0.24, Math.PI / 2), RUBBER, 0.9), dye(at(tor(0.14, 0.028, 26), 0, -0.02, 0.19), '#ffb066', 1), dye(at(ball(0.15, 20).scale(1.05, 0.86, 1), 0, -0.02, 0.37), RUBBER, 0.85), ...[-1, 0, 1].map((j) => dye(tube([[j * 0.085, 0, 0.45], [j * 0.1, 0.01, 0.54], [j * 0.1, 0.055, 0.6]], 0.047, 8), RUBBER, 0.95)), ...[-1, 0, 1].map((j) => dye(at(ball(0.047, 10), j * 0.1, 0.055, 0.6), RUBBER)), dye(tube([[-s * 0.11, 0.03, 0.34], [-s * 0.18, 0.09, 0.4], [-s * 0.17, 0.15, 0.45]], 0.048, 8), RUBBER, 0.95), dye(at(ball(0.048, 10), -s * 0.17, 0.15, 0.45), RUBBER)); return { p, a }; };
  const L = arm(-1), R = arm(1);
  // the flask, always about to boil over
  const flask = k.group(0, 0.07, 0.44, L.a); flask.scale.setScalar(1.12); put(flask, glassy, wrap(lathe([[0, 0.015], [0.18, 0.02], [0.19, 0.05], [0.115, 0.2], [0, 0.2]], 28), [0, 40, 512, 90])); put(flask, glass, lathe([[0, 0], [0.2, 0], [0.215, 0.04], [0.06, 0.32], [0.055, 0.46], [0.08, 0.48]], 30)); put(flask, gold, dye(at(tor(0.075, 0.018, 22), 0, 0.48, 0, Math.PI / 2), GOLD)); const bub = [0, 1, 2].map((i) => { const p = k.group(0, 0, 0, flask); put(p, lit, dye(ball(0.032 + i * 0.008, 10), i % 2 ? '#ffd873' : AMBER, 1)); return p; });
  // the marbles, each on its own ring
  const orb = [[0.98, 0.17, 0, 0.55, 0.16], [1.04, 0.105, 1.5, 0.8, -0.3], [0.94, 0.14, 2.9, -0.62, 0.34], [1.02, 0.075, 4.1, 0.95, -0.12], [0.98, 0.12, 5.1, -0.75, -0.42]].map(([r = 1, s = 0.1, a = 0, v = 1, tilt = 0]) => { const p = k.group(0, 0, 0, h); put(p, glassy, marble(s, 26)); return { p, r, a, v, tilt }; });

  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 58), breath = Math.sin(t * 2.2), run = Math.sin(t * 16) * a.go, blink = Math.sin(t * 0.93) > 0.985 ? 0.06 : 1, wink = Math.sin(t * 1.31 + 2) > 0.985 ? 0.06 : 1, ord = a.charge * (1 - a.strike), hot = 0.3 + Math.sin(t * 1.3) * 0.04 + a.charge * 0.62 + a.strike * 0.5;
    b.position.set(j * 0.04, 0.5 + breath * 0.012 - a.charge * 0.09 - a.hurt * 0.07 + Math.abs(run) * 0.09, a.strike * 0.14); b.rotation.set(0.02 + a.go * 0.22 - a.charge * 0.05 + a.strike * 0.14 - a.hurt * 0.2, Math.sin(t * 0.8) * 0.04 - a.charge * 0.2 + a.strike * 0.18, j * 0.04 + run * 0.05);
    for (const { p, s } of legs) { p.rotation.set(-run * s * 0.95 + s * (a.charge * 0.16 + a.strike * 0.28), s * 0.2, 0); p.position.y = 0.52 + Math.max(0, run * s) * 0.12; }
    h.rotation.set(-a.go * 0.16 - a.charge * 0.05 - a.strike * 0.04 + a.hurt * 0.2, Math.sin(t * 0.8 + 0.6) * 0.08, Math.sin(t * 1.1) * 0.035 + a.charge * 0.02 + j * 0.05 + a.hurt * 0.1); h.position.y = 0.6 + breath * 0.012;
    // order when it winds up: the face shuts into a square. Out they go when it strikes; they sag when it is hurt
    for (const { p, x, y, dx, dy, dz, r, s, n } of blocks) { const far = n === 4 ? 0.35 : 1, w = Math.sin(t * (1.1 + n * 0.17) + n * 2), free = (1 - ord) * (1 + a.strike * 1.1 * far), fly = a.strike * far; p.position.set(x + dx * free + fly * (0.12 + n * 0.05) + w * 0.012 * (1 - ord) + j * 0.03, y + (dy + w * 0.028) * free + fly * 0.12 - a.hurt * (0.06 + (n % 3) * 0.05), 0.24 + dz * free + fly * (0.2 + (n % 2) * 0.16) - a.go * 0.02 * n); p.rotation.set(fly * (n % 2 ? 1.1 : -0.8), fly * 0.7 + w * 0.05 * (1 - ord), (r + w * 0.05) * free + a.hurt * (n % 2 ? 0.3 : -0.25)); p.scale.setScalar(s + (1 - s) * ord); }
    for (const { p, x, y, a: fx, c, z, n } of chips) { const w = Math.sin(t * (0.9 + n * 0.2) + n * 1.7), free = 1 - ord, s = 1 + a.strike * 0.5; p.position.set(x + (fx - x) * free * s, y + (c - y) * free * s + w * 0.04 * free - a.hurt * 0.14, z * free * s - a.go * 0.12); p.rotation.set((t * 0.35 + n) * free, (t * 0.5 + n * 2) * free, n * 0.5 * free); }
    for (const [n, { p, x, y, z }] of crumbs.entries()) { const free = 1 - ord * 0.75, s = 1 + a.strike * 0.6; p.position.set(x * (0.55 + 0.45 * free) * s, (y * (0.6 + 0.4 * free) + Math.sin(t * 1.4 + n * 2) * 0.05) * s, z + a.strike * 0.3); p.rotation.set(t * (0.6 + n * 0.2), t * 0.8 + n, n); p.scale.setScalar(0.35 + 0.65 * free); }
    // the two eyes never quite agree on where to look
    calm.scale.set(1, Math.max(0.08, blink - a.hurt * 0.75), 1); calm.position.x = -C + Math.sin(t * 0.6) * 0.022 + a.charge * 0.02; odd.scale.set(1, Math.max(0.08, wink - a.hurt * 0.4), 1); odd.position.set(Math.sin(t * 0.83 + 2) * 0.042 * (1 - ord), Math.cos(t * 0.67) * 0.034 * (1 - ord), 0.105); browA.rotation.z = 0.02 - a.charge * 0.3 - a.strike * 0.34 + a.hurt * 0.3; browA.position.y = 0.225 - a.charge * 0.035; browB.rotation.z = -0.24 + a.charge * 0.54 + a.strike * 0.6 - a.hurt * 0.2; browB.position.y = 0.2 + breath * 0.008 - a.charge * 0.03;
    const open = Math.max(a.strike, a.hurt * 0.7); smile.scale.setScalar(open > 0.25 ? 0.001 : 1); yell.scale.setScalar(open > 0.25 ? 0.55 + open * 0.55 : 0.001);
    needle.rotation.z = 2.0 - Math.min(1, hot) * 4.0 + Math.sin(t * 21) * 0.03;
    for (const [n, { p, r, a: a0, v, tilt }] of orb.entries()) { const q1 = a0 + t * v + a.charge * v * 3 + a.strike * Math.sign(v) * 0.9, rr = r * (1 - a.charge * 0.14 + a.strike * 0.3); p.position.set(Math.cos(q1) * rr, 0.86 - Math.sin(q1) * (0.86 + tilt * 0.3) + Math.cos(q1) * 0.16 + Math.sin(t * 1.3 + n) * 0.03 - a.hurt * 0.2, Math.sin(q1) * rr * 0.78 - a.go * 0.15); p.rotation.set(t * v * 1.6, n, t * 0.7); }
    L.p.rotation.set(-0.1 + breath * 0.03 + run * 0.35, 0, -0.5 - a.charge * 0.15); L.a.rotation.set(-0.12 + breath * 0.04 - a.charge * 0.35 - run * 0.2, 0.1, 0.05); flask.rotation.set(0.22 - breath * 0.06 + a.charge * 0.4 - a.strike * 0.2, 0, 0.5 + Math.sin(t * 2.4) * 0.07 + run * 0.25);
    bub.forEach((p, i) => { const u = (t * (0.5 + a.charge) + i / 3) % 1; p.position.set(Math.sin(t * 5 + i * 2) * 0.03, 0.12 + u * 0.56, 0); p.scale.setScalar(u > 0.85 ? (1 - u) / 0.15 : 0.4 + u * 0.7); });
    R.p.rotation.set(0.05 - breath * 0.04 - run * 0.95 + a.charge * 0.85 - a.strike * 1.45 + a.hurt * 0.3, 0, 0.2 + a.charge * 0.45); R.a.rotation.set(-0.55 + Math.sin(t * 2.7) * 0.07 - a.charge * 0.9 + a.strike * 0.5, -0.1, Math.sin(t * 1.9) * 0.12);
  } };
}
