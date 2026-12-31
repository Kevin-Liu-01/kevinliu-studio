// Relay as a sentinel knight. The app's tile is its chest and its face: the two halves of the mark are a visor, and what looks out
// between them is its one eye. It fights with two pointers, one for each model in a run, held in gauntlets; the keys of a run's steps
// turn round its waist as a ring blade, and the runs it has watched hang behind it as a cloak.
import { THREE, TAU, rbox, cyl, ball, tor, poly, slab, holed, fuse, limb, shard } from '../kit.js';
import { at, dye, print, decal, sheet, word, pad, MONO } from '../print.js';

const NIGHT = '#281a40', INK = '#1a1029', PLUM = '#4d3376', LIL = '#a884f3', PALE = '#f6ebdc', GOLD = '#f2ab2c', SIL = '#d9d2ea';
const BACK = [0, 0, 512, 384], PLAY = [512, 0, 512, 384], ICON = [[0, 384, 128, 128], [128, 384, 128, 128], [256, 384, 128, 128]], TAGS = [[0, 520, 512, 112], [512, 520, 512, 112]], NAME = [400, 388, 612, 120];

/** Printed on it: the browser an agent works in, a run played back, the icons of a step, both models' names, the cloak of runs. */
function paint(/** @type {any} */ c) {
  const bar = (/** @type {number} */ x, /** @type {string} */ s) => { c.fillStyle = '#cdbfe4'; c.fillRect(x, 0, 512, 384); c.fillStyle = '#33214f'; c.fillRect(x, 0, 512, 48); ['#f0606a', GOLD, '#5fd08a'].forEach((q, n) => { c.fillStyle = q; c.beginPath(); c.arc(x + 24 + n * 24, 24, 8, 0, TAU); c.fill(); }); word(c, s, x + 108, 33, 26, '#ffffff'); };
  const icon = (/** @type {number} */ i, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#ffffff'; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (i === 0) { c.moveTo(34, 66); c.lineTo(56, 88); c.lineTo(94, 42); } else if (i === 1) { c.moveTo(36, 64); c.lineTo(92, 64); } else { c.moveTo(48, 42); c.lineTo(48, 86); c.moveTo(80, 42); c.lineTo(80, 86); } c.stroke(); c.restore(); };
  bar(0, 'Live browser'); c.fillStyle = PLUM; c.fillRect(0, 48, 140, 336); ['# general', '# launch', '# design', '# support'].forEach((s, i) => { if (i === 1) pad(c, 8, 104, 124, 38, 8, '#7a55b8'); word(c, s, 18, 88 + i * 42, 22, '#ffffff', i === 1 ? 700 : 500); }); [[LIL, 190], [GOLD, 150], ['#5fd08a', 220]].forEach(([q, w], i) => { const y = 68 + i * 70; pad(c, 158, y, 46, 46, 10, String(q)); pad(c, 218, y + 4, 90, 13, 5, '#33214f'); pad(c, 218, y + 26, Number(w), 11, 5, '#c9bcdc'); }); pad(c, 158, 296, 336, 68, 12, LIL); pad(c, 163, 301, 326, 58, 9, '#ffffff'); word(c, 'Doc is ready', 180, 340, 28, '#33214f', 600);
  bar(512, 'Replay'); ['open #launch', 'type message', 'click Send', 'check state'].forEach((s, i) => { const y = 60 + i * 58; pad(c, 532, y, 472, 48, 10, i === 2 ? '#fbe6bd' : '#efe7f8'); word(c, String(i + 1), 552, y + 34, 26, '#8b74b0', 700, 'left', MONO); word(c, s, 586, y + 34, 28, '#33214f'); }); pad(c, 532, 312, 472, 16, 8, '#d8c9ec'); pad(c, 532, 312, 320, 16, 8, '#7a4dd8'); word(c, '3 / 4', 768, 364, 28, '#33214f', 700, 'center', MONO);
  [PLUM, '#c07f14', '#7a55b8'].forEach((q, i) => { c.fillStyle = q; c.fillRect(i * 128, 384, 128, 128); icon(i, i * 128, 384, 1); }); c.fillStyle = INK; c.fillRect(384, 384, 640, 128); word(c, 'Relay', 420, 480, 104, '#ffffff', 800); word(c, 'every run', 700, 440, 46, LIL, 700); word(c, 'graded', 700, 490, 46, LIL, 700);
  [['Model A', '#8a5cf0'], ['Model B', '#e79a17']].forEach(([s, q], i) => { c.fillStyle = String(q); c.fillRect(i * 512, 512, 512, 128); word(c, String(s), i * 512 + 256, 606, 92, '#ffffff', 800, 'center'); });
  c.fillStyle = '#5b3a94'; c.fillRect(0, 640, 1024, 372); for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { const i = (x * 5 + y * 3) % 11 === 0 ? 1 : (x * 3 + y * 7) % 13 === 0 ? 2 : 0; pad(c, 10 + x * 78, 650 + y * 73, 68, 63, 14, i === 1 ? '#c07f14' : i ? '#8f6bd6' : '#432a6e'); icon(i, 10 + x * 78 + 2, 650 + y * 73, 0.5); }
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), map = sheet(k, paint), VC = { vertexColors: true };
  const gloss = k.mat('#ffffff', { ...VC, map, rough: 0.24, coat: 0.7 }), steel = k.mat('#ffffff', { ...VC, rough: 0.24, metal: 0.9 }), scr = k.mat('#ffffff', { ...VC, map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.3, rough: 0.75 }), ice = k.crystal('#a06bff', { glow: 0.55 }), core = k.energy('#b98cff', 1.3), opal = k.foil('#efe4ff', { rough: 0.2, metal: 0.55 });
  const put = (/** @type {any} */ m, /** @type {any} */ parent, /** @type {any[]} */ ...gs) => k.mesh(fuse(...gs), m, 0, 0, 0, parent), sq = (/** @type {number} */ r, /** @type {number} */ q) => [[-r, -r, q], [r, -r, q], [r, r, q], [-r, r, q]];

  // ---- the tile: a breastplate with a lit well, a gorget, a waist under it, the live browser on its back
  const body = k.group(0, 1.78, 0, all), W = 0.6;
  put(gloss, body, dye(slab(poly(sq(W, 0.22)), 0.46, 0.09, 6, 12), NIGHT, 0.8), dye(at(slab(holed(poly(sq(W - 0.07, 0.17)), /** @type {any} */ (poly(sq(W - 0.12, 0.13), THREE.Path))), 0.05, 0.014, 2, 10), 0, 0, 0.232), PLUM, 1), dye(at(rbox(0.98, 0.78, 0.07, 0.05, 2), 0, 0.02, -0.24), INK, 1),
    dye(limb([[0, -0.52, 0], [0, -0.72, 0], [0, -0.92, 0.01]], [0.3, 0.2, 0.25], 14, 14), INK, 1), ...[-1, 1].flatMap((s) => [dye(at(slab(poly([[0, 0, 0.05], [0.34, -0.02, 0.05], [0.28, -0.42, 0.04], [0.08, -0.56, 0.03]]), 0.07, 0.025, 2, 5), s > 0 ? 0.03 : -0.37, -0.84, 0.23, -0.2, 0, 0), s > 0 ? PALE : LIL, 0.85), dye(at(rbox(0.1, 0.44, 0.4, 0.05, 2), s * 0.33, -1.0, 0, 0, 0, s * 0.3), PLUM, 0.8), dye(at(rbox(0.09, 0.5, 0.3, 0.035, 2), s * (W + 0.02), 0, 0), PLUM, 0.8)]), dye(at(rbox(0.5, 0.12, 0.42, 0.05, 2), 0, -0.86, 0), PLUM, 1), at(decal(0.56, 0.11, NAME), 0, -0.44, 0.262));
  put(scr, body, at(decal(0.88, 0.66, BACK), 0, 0.02, -0.277, 0, Math.PI)); put(steel, body, ...[-1, 1].flatMap((s) => [dye(at(cyl(0.12, 0.3, 18), s * (W + 0.12), 0.32, 0, 0, 0, Math.PI / 2), SIL, 1), ...[-1, 1].map((q) => dye(at(cyl(0.026, 0.03, 6), s * 0.46, q * 0.46, 0.262, Math.PI / 2), SIL, 1))]), dye(at(tor(0.235, 0.02, 30), 0, -0.6, 0, Math.PI / 2), SIL, 1), dye(at(tor(0.225, 0.02, 30), 0, -0.73, 0, Math.PI / 2), SIL, 1));
  // the crest on its brow
  const crest = put(ice, body, ...[[0, 0.62, -0.62, 0], [0.15, 0.5, -0.66, -0.3], [-0.15, 0.5, -0.66, 0.3], [0.3, 0.38, -0.72, -0.6], [-0.3, 0.38, -0.72, 0.6], [0, 0.42, -1.1, 0]].map(([x = 0, h = 0.4, rx = 0, rz = 0], i) => at(shard(0.05 + h * 0.11, h, 5), x, W - 0.06, i > 4 ? -0.2 : -0.04, rx, 0, rz)));
  // the visor: the mark, its two halves
  const half = () => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.08); s.lineTo(-0.5, 0.2); s.bezierCurveTo(-0.5, 0.42, -0.36, 0.55, -0.14, 0.55); s.lineTo(0.44, 0.55); s.lineTo(0.12, 0.23); s.lineTo(-0.15, 0.23); s.lineTo(-0.15, -0.08); s.closePath(); return slab(s, 0.2, 0.045, 4, 12).scale(0.8, 0.8, 1); };
  const visor = k.group(0, 0.04, 0.32, body), h1 = put(gloss, visor, dye(half(), '#fff3e2', 0.92)), h2 = put(gloss, visor, dye(half().rotateZ(Math.PI), LIL, 0.85));
  // the eye
  const eye = k.group(0, 0.04, 0.25, body); k.mesh(ball(1, 26).scale(0.185, 0.185, 0.1), k.mat('#0b0714', { rough: 0.06, coat: 1 }), 0, 0, 0, eye); const iris = k.group(0, 0, 0.09, eye); put(core, iris, at(tor(0.095, 0.024, 30)), at(cyl(0.04, 0.03, 18), 0, 0, 0, Math.PI / 2)).castShadow = false;

  // ---- the ring blade: sixteen steps of a run, an edge between every two
  const belt = k.group(0, 1.02, 0, all), ring = k.group(0, 0, 0, belt), NK = 16, RR = 0.92; belt.rotation.set(0.16, 0, -0.14);
  put(gloss, ring, ...Array.from({ length: NK }, (_, i) => { const q = (i / NK) * TAU, n = i % 7 === 3 ? 1 : i % 9 === 5 ? 2 : 0; return [dye(rbox(0.29, 0.27, 0.13, 0.06, 2), ['#5a3b8c', '#d08a16', '#8a66d2'][n] ?? PLUM, 0.85), at(decal(0.2, 0.2, ICON[n] ?? []), 0, 0, 0.067)].map((o) => o.translate(0, 0, RR).rotateY(q)); }).flat());
  put(steel, ring, dye(at(tor(RR - 0.05, 0.035, 72), 0, 0, 0, Math.PI / 2), SIL, 1), ...Array.from({ length: NK }, (_, i) => dye(slab(poly([[-0.05, 0], [0.05, 0], [0.13, 0.25, 0.01]]), 0.03, 0.012, 1, 2).rotateX(Math.PI / 2).translate(0, 0, RR + 0.02).rotateY(((i + 0.5) / NK) * TAU), SIL, 1)));

  // ---- a gauntlet closed on a grip that runs along z, its wrist above it; then the pointer in it
  const fist = (/** @type {number} */ s) => { const out = [dye(at(rbox(0.2, 0.13, 0.34, 0.05, 2), 0, 0.12, 0), PLUM, 0.9), dye(at(rbox(0.15, 0.04, 0.3, 0.02, 2), 0, 0.17, 0), PALE, 1)]; for (let f = 0; f < 4; f++) { const z = (f - 1.5) * 0.083; for (const [q = 0, r = 0, l = 0] of [[10, 0.105, 0.12], [-55, 0.11, 0.1], [-118, 0.108, 0.1], [-172, 0.1, 0.085]]) { const e = ((s > 0 ? q : 180 - q) * Math.PI) / 180; out.push(dye(at(rbox(0.06, l, 0.076, 0.022, 2), Math.cos(e) * r, Math.sin(e) * r, z, 0, 0, e), q > -60 ? PALE : SIL, 1)); } } out.push(dye(at(rbox(0.062, 0.17, 0.085, 0.028, 2), -s * 0.112, 0.045, 0.2, 0.5, 0, s * 0.25), PALE, 1), dye(at(rbox(0.12, 0.062, 0.08, 0.028, 2), -s * 0.05, -0.06, 0.225, 0, 0, s * 0.5), PALE, 1)); return out; };
  const edgeOf = [[0, 1.95, 0.02], [0.44, 0.86, 0.05], [0.135, 0.97, 0.03], [0.12, 0.3, 0.03], [-0.12, 0.3, 0.03], [-0.135, 0.97, 0.03], [-0.44, 0.86, 0.05]], face = edgeOf.map(([x = 0, y = 0, r = 0]) => [x * 0.78, y > 1.5 ? y - 0.15 : y > 0.9 ? y + 0.035 : y > 0.5 ? y + 0.055 : y + 0.04, r]);
  const blade = (/** @type {any} */ to, /** @type {number} */ i) => { const b = k.group(0, -0.5, 0, to), hex = i ? '#f0a21f' : '#8a5cf0', lay = (/** @type {any} */ o) => o.rotateY(0.5).rotateX(Math.PI / 2); put(gloss, b, ...[dye(slab(poly(edgeOf), 0.09, 0.035, 2, 4), '#ffffff', 1), dye(slab(poly(face), 0.15, 0.035, 3, 4), hex, 0.95), dye(at(cyl(0.05, 0.62, 12), 0, 0, 0), INK, 1), ...[-0.2, -0.27].map((y) => dye(at(tor(0.052, 0.014, 14), 0, y, 0, Math.PI / 2), SIL, 1)), dye(at(ball(0.075, 12), 0, -0.33, 0), hex, 1), dye(at(rbox(0.4, 0.08, 0.15, 0.03, 2), 0, 0.27, 0), PALE, 1), ...[0, 1].map((q) => at(decal(0.6, 0.13, TAGS[i] ?? []), 0, 0, 0.078, 0, q * Math.PI).rotateZ(Math.PI / 2).translate(0, 1.0, 0))].map(lay)); return b; };

  // ---- the arms: half the mark on each shoulder
  const arms = [-1, 1].map((s, i) => {
    const up = k.group(s * (W + 0.24), 0.32, 0, body), low = k.group(s * 0.04, -0.46, 0, up);
    put(gloss, up, dye(ball(0.17, 16), PLUM, 0.9), dye(limb([[0, 0, 0], [s * 0.05, -0.24, 0], [s * 0.04, -0.46, 0]], [0.13, 0.12, 0.11], 12, 10), INK, 1), dye(at(rbox(0.2, 0.26, 0.24, 0.06, 2), s * 0.05, -0.24, 0), PLUM, 0.85)); put(opal, up, at(half().scale(0.86, 0.86, 1.5).rotateY(s > 0 ? Math.PI : 0), s * 0.02, 0.0, 0, 0, s * 0.18, -s * 0.12).translate(s * 0.08, 0.02, 0), at(rbox(0.3, 0.12, 0.34, 0.05, 2), s * 0.06, 0.2, 0, 0, 0, -s * 0.3));
    put(gloss, low, dye(ball(0.13, 14), PLUM, 1), dye(limb([[0, 0, 0], [0, -0.2, 0], [0, -0.36, 0]], [0.1, 0.12, 0.09], 12, 10), INK, 1), dye(at(rbox(0.23, 0.3, 0.26, 0.07, 3), 0, -0.21, 0), i ? '#d9c6f7' : '#7d57cf', 0.85), dye(at(slab(poly([[-0.1, -0.14, 0.03], [0.1, -0.14, 0.03], [0.07, 0.18, 0.03], [0, 0.32, 0.02], [-0.07, 0.18, 0.03]]), 0.05, 0.018, 2, 4), 0, -0.2, -0.15), PALE, 1), ...fist(-s).map((o) => o.translate(0, -0.5, 0))); return { up, low, b: blade(low, i) };
  });

  // ---- the legs: a fencer's, the left one well forward
  const legs = [1, -1].map((s) => {
    const l = k.group(s * 0.2, 0.98, 0, all), A = s > 0 ? [[0, 0, 0], [0.13, -0.36, 0.34], [0.14, -0.8, 0.3]] : [[0, 0, 0], [-0.17, -0.4, 0.02], [-0.32, -0.78, -0.42]], [, K = [], F = []] = A, [kx = 0, ky = 0, kz = 0] = K, [fx = 0, fy = 0, fz = 0] = F;
    put(gloss, l, dye(ball(0.17, 16), PLUM, 1), dye(limb([[0, 0, 0], [kx * 0.55, ky * 0.45, kz * 0.6 + 0.02], [kx, ky, kz]], [0.17, 0.165, 0.1], 14, 12), NIGHT, 0.9), dye(limb([[kx, ky, kz], [kx + (fx - kx) * 0.4, ky + (fy - ky) * 0.4, kz + (fz - kz) * 0.4 - 0.05], [fx, fy, fz]], [0.1, 0.13, 0.075], 14, 12), PLUM, 0.85), dye(at(slab(poly([[-0.1, -0.12, 0.03], [0.1, -0.12, 0.03], [0.12, 0.08, 0.05], [0, 0.22, 0.02], [-0.12, 0.08, 0.05]]), 0.12, 0.035, 3, 5), kx, ky, kz + 0.1, -0.15), s > 0 ? PALE : LIL, 1),
      dye(at(limb([[0, 0.03, -0.12], [0, 0.03, 0.04], [0, -0.03, 0.22], [0, -0.05, 0.4]], [0.085, 0.105, 0.085, 0.02], 16, 10, 1), fx, fy - 0.08, fz, s > 0 ? 0 : 0.12), PALE, 0.85), dye(at(rbox(0.17, 0.06, 0.36, 0.028, 2), fx, fy - 0.15, fz + 0.06, s > 0 ? 0 : 0.12), INK, 1));
    put(steel, l, dye(at(tor(0.105, 0.02, 20), fx, fy + 0.04, fz, Math.PI / 2), SIL, 1), dye(at(cyl(0.05, 0.26, 12), kx, ky, kz, 0, 0, Math.PI / 2), SIL, 1), dye(limb([[fx, fy + 0.0, fz - 0.1], [fx, fy + 0.05, fz - 0.24], [fx, fy + 0.14, fz - 0.34]], [0.03, 0.02, 0.004], 8, 6), SIL, 1)); return l;
  });

  // ---- the cloak of finished runs
  const CX = 10, CY = 10, cloak = k.group(0, -0.44, -0.27, body), pg = new THREE.PlaneGeometry(1.18, 1.34, CX, CY), cp = pg.attributes.position, c0 = cp.array.slice(), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.003 + uv.getX(i) * 0.381, 1 - (640 + (1 - uv.getY(i)) * 370) / 1024);
  k.mesh(pg, k.mat('#ffffff', { map, rough: 0.55, side: THREE.DoubleSide }), 0, 0, 0, cloak); cloak.scale.setScalar(0.86);

  let turn = 0, last = 0;
  return { g, tick(t, a) {
    const c = a.charge, s = a.strike, h = a.hurt, go = a.go ?? 0, dt = Math.min(0.1, Math.max(0, t - last)), br = Math.sin(t * 1.7), sh = Math.sin(t * 41) * h; last = t; turn += dt * (0.35 + c * 4 + s * 9 + Math.abs(go) * 2) * (1 - h * 0.8); ring.rotation.y = turn; belt.rotation.set(0.16 - s * 0.1 + h * 0.2, 0, -0.14 + Math.sin(t * 0.9) * 0.03); belt.scale.setScalar(1 + c * 0.05 + s * 0.16); belt.position.y = 1.02 + br * 0.012 - c * 0.06;
    all.position.set(sh * 0.03, -c * 0.07 - s * 0.04, s * 0.3 - c * 0.14); all.rotation.set(-c * 0.06 + s * 0.12 - h * 0.18 + go * 0.18, 0, 0);
    body.position.set(0, 1.78 + br * 0.014, s * 0.12 - c * 0.05); body.rotation.set(0.04 - c * 0.1 + s * 0.22 - h * 0.18, -0.32 - c * 0.5 + s * 0.85, 0.05 - c * 0.04 + s * 0.06);
    // the right blade is up over the shoulder, the left out in front; it winds back and cuts across with both
    const [r, l] = arms; if (r && l) { r.up.rotation.set(-0.72 + br * 0.03 - c * 1.0 - s * 0.25 + h * 0.5, 0, -0.62 - c * 0.2 + s * 0.3); r.low.rotation.set(-1.35 - c * 0.35 + s * 1.05, 0, 0.1 - s * 0.2); l.up.rotation.set(-0.35 - br * 0.03 + c * 0.75 - s * 0.7 + h * 0.4, 0, 0.42 + c * 0.45 + s * 0.2); l.low.rotation.set(-1.0 + c * 0.1 + s * 0.55, 0, -0.3 + c * 0.5 - s * 0.35); r.b.rotation.set(0.32 - c * 0.4 + s * 0.85, 0, 0); l.b.rotation.set(0.55 + c * 0.2 + s * 0.4, 0, 0); }
    legs.forEach((q, i) => { q.rotation.x = Math.sin(t * 13 + i * Math.PI) * go * 0.7 + (i ? s * 0.28 + c * 0.05 : -s * 0.22 + c * 0.1); });
    // the visor opens to look, shuts when it is hit
    const op = 0.012 + Math.max(0, Math.sin(t * 0.8)) * 0.012 + c * 0.055 + s * 0.09 - h * 0.05; h1.position.set(-op, op, 0); h2.position.set(op, -op, 0); visor.rotation.z = c * 0.14 - s * 0.3; const wink = Math.pow(Math.max(0, Math.sin(t * 0.9)), 90); iris.position.set(Math.sin(t * 0.75) * 0.035 * (1 - c), Math.sin(t * 0.52 + 1) * 0.025 * (1 - c), 0.09); iris.scale.set(1 + c * 0.3 + s * 0.3, Math.max(0.1, 1 - wink - h * 0.8), 1);
    core.emissiveIntensity = 1.2 + br * 0.1 + c * 1.2 + s * 1.0 - h * 0.6; ice.emissiveIntensity = 0.5 + c * 0.9 + s * 0.6; crest.rotation.x = -c * 0.08 + s * 0.05;
    for (let i = 0; i < cp.count; i++) { const x = c0[i * 3] ?? 0, y = (c0[i * 3 + 1] ?? 0) - 0.67, d = -y / 1.34; cp.setXYZ(i, x * (0.78 + d * 0.5) + Math.sin(t * 1.4 + d * 3) * 0.05 * d, y * (1 - s * 0.12 - go * 0.2), -d * (0.34 + c * 0.1 + s * 0.4 + go * 0.75) - Math.abs(x) * 0.1 * d + Math.sin(t * 2.2 + d * 5 + x * 3.5) * 0.06 * d + Math.cos(x * 9 + t) * 0.035 * d); } cp.needsUpdate = true; pg.computeVertexNormals();
  } };
}
