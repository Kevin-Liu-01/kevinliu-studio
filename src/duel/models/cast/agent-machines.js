// Agent Machines as a gear titan: its chest is the worker's own gear with its face on it, four driven gears turn in its shoulders
// and hips, its forearms are server racks that end in fists, and green crystal, its saved files, stands along its back.
// `a.off` 0..1 shuts it down (Files Survive): the light goes out of it, the gears stop, and it hangs there.
import { THREE, TAU, FACE, rbox, cyl, tor, lathe, poly, slab, ball, fuse, limb, shard, sculpt, sd } from '../kit.js';
import { at, dye, print, decal, sheet, word, pad, MONO } from '../print.js';

const BLK = '#191f22', COAL = '#2a3338', BONE = '#eef1ee', ALU = '#c2cad2', GUN = '#69747d', GRN = '#35e07c', m = 0.052;
const FACE_R = [0, 0, 512, 512], ICONS = [[512, 0, 256, 256], [768, 0, 256, 256], [512, 256, 256, 256], [768, 256, 256, 256]], TERMS = [[0, 512, 512, 256], [512, 512, 512, 256]], RACK = [0, 768, 256, 244], NAME = [272, 768, 496, 120], MARK = [784, 768, 240, 240], FANL = [272, 900, 496, 112];

/** The outline of a gear of `n` teeth, all of one size so every pair fits, with a round hole. */
function teeth(/** @type {number} */ n, /** @type {number} */ bore) {
  const r = (m * n) / 2, ro = r + m * 0.92, ri = r - m * 1.12, a = TAU / n, p = /** @type {number[][]} */ ([]);
  for (let i = 0; i < n; i++) for (const [q = 0, e = 0] of [[-0.315, ri], [-0.235, r], [-0.13, ro], [0.13, ro], [0.235, r], [0.315, ri]]) p.push([Math.cos((i + q) * a) * e, Math.sin((i + q) * a) * e]);
  const s = poly(p), h = new THREE.Path(); h.absarc(0, 0, r * bore, 0, TAU, true); s.holes.push(h); return s;
}

/** What is printed on it: the face plate, the four parts it runs, two terminals, the racks and the mark. */
function paint(/** @type {any} */ c) {
  c.fillStyle = '#0d1012'; c.fillRect(0, 0, 1024, 512); c.save(); c.translate(256, 256); for (let i = 0; i < 72; i++) { c.save(); c.rotate((i / 72) * TAU); c.fillStyle = i % 6 ? '#3b454c' : '#a5b0b9'; c.fillRect(-1.5, -243, 3, i % 6 ? 9 : 16); c.restore(); }
  c.strokeStyle = '#1e262a'; c.lineWidth = 2; for (let q = -200; q <= 200; q += 25) { const e = Math.sqrt(Math.max(0, 212 ** 2 - q * q)); c.beginPath(); c.moveTo(q, -e); c.lineTo(q, e); c.moveTo(-e, q); c.lineTo(e, q); c.stroke(); } c.strokeStyle = '#eef1ee'; c.setLineDash([5, 7]); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 220, 0, TAU); c.stroke(); c.setLineDash([]); word(c, 'Your worker', 0, 142, 50, '#f4f7f5', 800, 'center'); word(c, 'running', 12, 178, 27, GRN, 600, 'center', MONO); c.beginPath(); c.arc(-60, 169, 7, 0, TAU); c.fill(); c.restore();
  ['Models', 'Runtime', 'Tools', 'Sandbox'].forEach((q, i) => { const [x = 0, y = 0] = ICONS[i] ?? []; c.save(); c.translate(x + 128, y + 128); c.strokeStyle = '#eef1ee'; c.setLineDash([4, 6]); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.stroke(); c.setLineDash([]); word(c, q, 0, 60, 43, '#f4f7f5', 800, 'center'); c.translate(0, -30); c.lineWidth = 10; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = GRN; c.beginPath();
    if (i === 3) { for (const [u = 0, v = 0] of [[0, -40], [36, -20], [36, 20], [0, 40], [-36, 20], [-36, -20]]) c.lineTo(u, v); c.closePath(); c.moveTo(-36, -20); c.lineTo(0, 0); c.lineTo(36, -20); c.moveTo(0, 0); c.lineTo(0, 40); } else if (i === 2) { c.arc(-18, -18, 20, 0.9, 5.4); c.moveTo(-4, -4); c.lineTo(32, 32); c.moveTo(30, -34); c.lineTo(-32, 32); } else if (i === 1) { c.rect(-42, -32, 84, 64); c.moveTo(-22, -10); c.lineTo(-8, 3); c.lineTo(-22, 16); c.moveTo(4, 16); c.lineTo(22, 16); } else for (const [u = 0, v = 0] of [[-34, -24], [-34, 24], [34, -24], [34, 24]]) { c.moveTo(0, 0); c.lineTo(u, v); c.moveTo(u + 6, v); c.arc(u, v, 6, 0, TAU); } c.stroke(); c.restore(); });
  ['Claude Code', 'Codex'].forEach((q, i) => { const x = i * 512, y = 512; c.fillStyle = '#07120c'; c.fillRect(x, y, 512, 256); c.fillStyle = '#123322'; c.fillRect(x, y, 512, 58); word(c, q, x + 28, y + 41, 36, '#ddffe9'); c.fillStyle = GRN; c.beginPath(); c.arc(x + 474, y + 29, 10, 0, TAU); c.fill(); ['$ start machine', '  files restored', '$ run task'].forEach((w, j) => word(c, w, x + 28, y + 108 + j * 46, 36, w[0] === '$' ? '#ddffe9' : GRN, 600, 'left', MONO)); c.fillStyle = '#ddffe9'; c.fillRect(x + 28, y + 218, 20, 26); });
  c.fillStyle = '#0d1012'; c.fillRect(0, 768, 268, 256); for (let u = 0; u < 5; u++) { const y = 776 + u * 47; pad(c, 8, y, 240, 40, 6, '#242d32'); for (let i = 0; i < 9; i++) { c.fillStyle = '#0d1012'; c.fillRect(20 + i * 12, y + 8, 6, 24); } pad(c, 138, y + 8, 44, 24, 4, '#0d1012'); for (let i = 0; i < 4; i++) { c.fillStyle = (u * 3 + i * 5) % 7 < 4 ? GRN : '#1d4a31'; c.fillRect(194 + (i % 2) * 24, y + 9 + (i >> 1) * 13, 16, 8); } }
  c.fillStyle = '#0d1012'; c.fillRect(268, 768, 756, 256); word(c, 'Agent Machines', 520, 848, 62, '#f4f7f5', 800, 'center'); pad(c, 284, 912, 472, 88, 12, '#123322'); word(c, 'files kept', 306, 970, 46, '#ddffe9', 700, 'left', MONO); word(c, '6 of 6', 738, 970, 46, GRN, 700, 'right', MONO);
  // the mark: a diamond of pixels
  c.save(); c.translate(790, 774); const G0 = '#a9a5b8', P = [[1, 0, 2, 1, G0], [0, 1, 1, 2, G0], [3, 1, 1, 2, G0], [1, 3, 2, 1, G0], [1, 1, 1, 1, '#ffffff'], [2, 2, 1, 1, '#ffffff'], [3, 0, 1, 1, '#ffffff'], [0, 3, 1, 1, '#ffffff']]; for (const [x, y, w, h, f] of P) { c.fillStyle = f; c.fillRect(Number(x) * 57, Number(y) * 57, Number(w) * 57, Number(h) * 57); } c.restore();
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), map = sheet(k, paint), VC = { vertexColors: true };
  const skin = k.mat('#ffffff', { ...VC, map, rough: 0.34, coat: 0.7 }), steel = k.mat('#ffffff', { ...VC, rough: 0.28, metal: 0.88 }), scr = k.mat('#ffffff', { ...VC, map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.55, rough: 0.28 }), core = k.energy(GRN, 1.25), ice = k.crystal('#2be07e', { glow: 0.5 }), lamp = k.lit('#d9ffe9', 1);
  const put = (/** @type {any} */ mt, /** @type {any} */ parent, /** @type {any[]} */ ...gs) => k.mesh(fuse(...gs), mt, 0, 0, 0, parent), bolt = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, r = 0.022) => dye(at(cyl(r, 0.022, 6), x, y, z, Math.PI / 2), ALU, 1);

  // ---- the hull: a broad back and shoulders, a narrow waist
  const body = k.group(0, 0.98, 0, all), CY = 0.6;
  const hull = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const X = Math.abs(x); let d = sd.box(X, y, z, 0, 0.92, -0.12, 0.72, 0.34, 0.3, 0.24); d = sd.join(d, sd.egg(X, y, z, 0, 0.5, -0.08, 0.56, 0.6, 0.36), 0.2); d = sd.join(d, sd.egg(X, y, z, 0.42, 1.18, -0.2, 0.36, 0.26, 0.3), 0.18); d = sd.join(d, sd.bone(X, y, z, 0, 0.05, -0.04, 0, -0.18, -0.02, 0.36, 0.33), 0.14); return sd.cut(d, sd.box(X, y, z, 0, 0.62, -0.62, 0.3, 0.42, 0.2, 0.1), 0.05); };
  put(skin, body, sculpt([-1.05, -0.62, -0.68], [1.05, 1.56, 0.46], 0.07, hull, (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ _x, /** @type {number} */ ny) => (Math.abs(y - 0.03) < 0.05 ? GUN : ny > 0.72 && y > 1.2 ? COAL : Math.abs(Math.abs(x) - 0.36) < 0.025 && z < 0 ? '#0a0d0f' : BLK)),
    // enamel over the shoulders, down the spine and round the waist
    ...[1, -1].flatMap((s) => [dye(at(rbox(0.6, 0.12, 0.62, 0.05, 2), s * 0.62, 1.44, -0.16, 0.12, 0, -s * 0.26), BONE, 0.9), dye(at(rbox(0.16, 0.62, 0.1, 0.04, 2), s * 0.62, 0.72, -0.44, 0, 0, s * 0.12), BONE, 0.85), dye(at(rbox(0.3, 0.2, 0.44, 0.06, 2), s * 0.34, -0.2, -0.02, 0, 0, s * 0.18), BONE, 0.85)]), dye(at(rbox(0.44, 0.24, 0.2, 0.06, 2), 0, -0.22, 0.26), BONE, 0.85), dye(at(rbox(0.36, 0.22, 0.16, 0.05, 2), 0, -0.26, -0.34), BONE, 0.85), dye(at(rbox(0.74, 0.2, 0.2, 0.04, 2), 0, 0.05, -0.5, -0.16), BLK, 1), dye(at(rbox(0.64, 0.17, 0.2, 0.04, 2), 0, -0.1, -0.46, -0.28), BLK, 1), dye(at(rbox(0.36, 0.36, 0.16, 0.05, 2), 0, 1.13, -0.51, -0.12), BLK, 1),
    // power from the motor over each shoulder
    ...[1, -1].flatMap((s) => [dye(limb([[s * 0.3, 0.36, -0.54], [s * 0.6, 0.28, -0.78], [s * 0.94, 0.7, -0.6], [s * 0.96, 1.16, -0.24]], [0.05, 0.05], 26, 9), '#1f9a55', 0.9), dye(limb([[s * 0.38, 0.3, -0.5], [s * 0.56, 0.02, -0.7], [s * 0.64, -0.2, -0.4], [s * 0.42, -0.24, -0.1]], [0.04, 0.04], 22, 9), '#1f9a55', 0.9)]));
  put(steel, body, ...[1, -1].flatMap((s) => [dye(at(cyl(0.15, 0.42, 18), s * 0.94, 1.12, -0.06, 0, 0, Math.PI / 2), GUN, 1), ...[-0.4, -0.18, 0.06].map((z) => bolt(s * 0.62, 1.3, z)), dye(at(tor(0.065, 0.02, 14), s * 0.95, 1.14, -0.26, 0.4), ALU, 1), dye(at(lathe([[0.09, 0], [0.085, 0.42], [0.12, 0.44], [0.12, 0.52], [0.075, 0.52]], 18), s * 0.36, 1.28, -0.42, -0.42, 0, -s * 0.2), GUN, 0.7)]), dye(at(tor(0.4, 0.045, 40), 0, CY, -0.57), '#eef3f5', 1), dye(at(cyl(0.42, 0.26, 36), 0, CY, 0.18, Math.PI / 2), COAL, 1), ...Array.from({ length: 12 }, (_, i) => dye(at(rbox(0.05, 0.3, 0.05, 0.012, 1), Math.cos((i / 12) * TAU) * 0.36, CY + Math.sin((i / 12) * TAU) * 0.36, -0.5, 0, 0, (i / 12) * TAU), GUN, 1)));
  // the chimneys and the seams burn green
  const vents = put(core, body, ...[1, -1].flatMap((s) => [at(cyl(0.07, 0.03, 14), s * 0.46, 1.74, -0.61, -0.42, 0, -s * 0.2), at(rbox(0.026, 0.44, 0.04, 0.01, 1), s * 0.735, 0.72, -0.43, 0, 0, s * 0.12), at(rbox(0.3, 0.03, 0.5, 0.012, 1), s * 0.6, 1.37, -0.14, 0.12, 0, -s * 0.26)]), at(tor(0.46, 0.025, 44), 0, CY, 0.3)); vents.castShadow = false;
  // saved files, grown into crystal along its back
  put(ice, body, ...[[0, 0.98, -0.34, -0.42, 0], [0.26, 0.72, -0.4, -0.5, -0.32], [-0.27, 0.8, -0.38, -0.46, 0.34], [0.12, 0.5, -0.56, -0.95, -0.16], [-0.14, 0.46, -0.56, -1.0, 0.2], [0.72, 0.5, -0.28, -0.4, -0.7], [-0.72, 0.56, -0.28, -0.4, 0.66], [0.86, 0.34, -0.16, -0.2, -1.0], [-0.88, 0.32, -0.12, -0.1, 1.05]].map(([x = 0, h = 0.4, z = 0, rx = 0, rz = 0]) => at(shard(0.07 + h * 0.12, h, 5), x, 1.36 - Math.abs(x) * 0.02, z, rx, 0, rz)));

  // ---- the gears: the worker drives the four
  const Z = 0.42, G = [[0, CY, 28, 0], ...[0.72, Math.PI - 0.72, -0.95, Math.PI + 0.95].map((f, i) => { const n = i < 2 ? 14 : 12, d = (m / 2) * (28 + n); return [Math.cos(f) * d, CY + Math.sin(f) * d, n, f]; })];
  const wheels = G.map(([x = 0, y = 0, n = 1], i) => { const w = k.group(x, y, Z, body), r = (m * n) / 2, d = i ? 0.2 : 0.3, N = i ? 6 : 14; put(skin, w, dye(slab(teeth(n, 0.8), d, 0.014, 1, 24), '#ffffff', 0.94), dye(at(tor(r * 0.79, 0.022, 48), 0, 0, d / 2 - 0.01), BLK, 1), dye(at(cyl(r * 0.8, d - 0.07, 44), 0, 0, 0, Math.PI / 2), BLK, 1), ...Array.from({ length: N }, (_, j) => dye(at(cyl(0.014, d + 0.02, 6), Math.cos((j / N) * TAU) * r * 0.875, Math.sin((j / N) * TAU) * r * 0.875, 0, Math.PI / 2), GUN, 1))); return w; });
  put(scr, body, at(print(new THREE.CircleGeometry(0.57, 44), FACE_R, 1.14, 1.14), 0, CY, Z + 0.121), ...G.slice(1).map(([x = 0, y = 0, n = 1], i) => at(print(new THREE.CircleGeometry((m * n) / 2 * 0.76, 36), ICONS[i] ?? [], m * n * 0.76, m * n * 0.76), x, y, Z + 0.071)), at(decal(0.66, 0.16, NAME), 0, 0.05, -0.606, 0.16, Math.PI), at(decal(0.56, 0.127, FANL), 0, -0.1, -0.572, 0.28, Math.PI), at(decal(0.27, 0.27, MARK), 0, 1.13, -0.6, 0.12, Math.PI));
  const fan = k.group(0, CY, -0.5, body); put(steel, fan, dye(at(cyl(0.07, 0.1, 16), 0, 0, 0, Math.PI / 2), ALU, 1), ...Array.from({ length: 7 }, (_, i) => dye(at(rbox(0.12, 0.27, 0.02, 0.008, 1).rotateY(0.6).translate(0, 0.19, 0), 0, 0, 0, 0, 0, (i / 7) * TAU), GUN, 1)));
  // the face, in pixels: a brow, two eyes, a set jaw
  const px = 0.05, look = k.group(0, CY + 0.12, Z + 0.135, body), dots = (/** @type {number[][]} */ l) => fuse(l.map(([x = 0, y = 0]) => rbox(px * 0.9, px * 0.9, 0.04, 0.007, 1).translate(x * px, y * px, 0)));
  const sight = [-1, 1].map((s) => { const o = k.group(s * 0.2, 0.06, 0, look); k.mesh(dots([[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [s, 1], [0, 1], [s, 2], [s * 2, 2], [s * 2, 1], [s * 2, 0]]), lamp, 0, 0, 0, o).castShadow = false; return o; }), jaw = k.group(0, -0.16, 0, look); k.mesh(dots([[-3, 0.6], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0.6]]), lamp, 0, 0, 0, jaw).castShadow = false;

  // ---- arms: a joint, a terminal for a shoulder plate, a rack for a forearm, and a fist
  const arms = [1, -1].map((s, i) => {
    const up = k.group(s * 1.12, 1.12, -0.04, body), low = k.group(s * 0.08, -0.62, 0, up);
    put(skin, up, dye(ball(0.24, 20), COAL, 0.9), dye(limb([[0, -0.05, 0], [s * 0.06, -0.3, -0.03], [s * 0.08, -0.62, 0]], [0.19, 0.16, 0.17], 16, 12), BLK, 0.9), dye(at(rbox(0.72, 0.42, 0.1, 0.05, 2), s * 0.12, 0.2, 0.16, -0.5, s * 0.34, -s * 0.2), BONE, 0.9), dye(at(rbox(0.6, 0.14, 0.34, 0.05, 2), s * 0.12, 0.34, -0.08, 0.1, s * 0.1, -s * 0.24), BONE, 0.9), dye(at(rbox(0.16, 0.36, 0.3, 0.05, 2), s * 0.25, -0.3, 0, 0, 0, s * 0.1), BONE, 0.85));
    put(scr, up, at(print(at(new THREE.PlaneGeometry(0.62, 0.32), 0, 0, 0), TERMS[i] ?? [], 0.62, 0.32), s * 0.12, 0.2, 0.16, 0, 0, 0).translate(-s * 0.12, -0.2, -0.108).rotateX(-0.5).rotateY(s * 0.34).rotateZ(-s * 0.2).translate(s * 0.12, 0.2, 0.16));
    // the rack
    const post = [-1, 1].flatMap((a) => [-1, 1].map((b) => dye(at(rbox(0.09, 0.74, 0.09, 0.025, 2), a * 0.235, -0.46, b * 0.225), BONE, 0.88)));
    // the fist: knuckles down, the back of the hand to the front
    const fing = [-1.5, -0.5, 0.5, 1.5].flatMap((q) => { const x = q * 0.122, l = Math.abs(q) > 1 ? 0.92 : 1; return [dye(at(rbox(0.112, 0.16, 0.3 * l, 0.045, 2), x, -1.24, 0.0), BONE, 0.9), dye(at(rbox(0.106, 0.24, 0.13, 0.04, 2), x, -1.11, -0.2 * l), COAL, 0.95), dye(at(rbox(0.1, 0.12, 0.16, 0.04, 2), x, -1.0, -0.13), BLK, 0.95), dye(at(ball(0.062, 10), x, -1.2, 0.16 * l), GUN, 1)]; });
    const fist = [dye(at(rbox(0.46, 0.34, 0.3, 0.09, 3), 0, -1.04, 0.05), COAL, 0.95), dye(at(rbox(0.38, 0.24, 0.05, 0.03, 2), 0, -1.03, 0.2), BONE, 0.95), dye(at(rbox(0.13, 0.13, 0.3, 0.05, 2), -s * 0.26, -1.0, -0.04, 0.5), BONE, 0.9), dye(at(rbox(0.26, 0.11, 0.12, 0.045, 2), -s * 0.16, -1.1, -0.285, 0, 0, s * 0.35), BONE, 0.9), ...fing].map((q) => q.translate(0, 0.88, 0).scale(1.26, 1.2, 1.26).translate(0, -0.88, 0));
    put(skin, low, dye(at(rbox(0.46, 0.68, 0.44, 0.03, 2), 0, -0.46, 0), BLK, 0.95), ...post, dye(at(rbox(0.6, 0.12, 0.58, 0.05, 2), 0, -0.1, 0), BONE, 0.9), dye(at(rbox(0.56, 0.1, 0.54, 0.04, 2), 0, -0.84, 0), BONE, 0.9), dye(at(ball(0.2, 16), 0, 0, 0), COAL, 0.9), ...fist, dye(limb([[s * 0.24, -0.02, -0.16], [s * 0.4, -0.3, -0.2], [s * 0.36, -0.7, -0.12], [s * 0.2, -0.92, -0.1]], [0.035, 0.035], 18, 8), '#1f9a55', 1));
    put(scr, low, ...[0, 1, 2, 3].map((q) => at(decal(q % 2 ? 0.36 : 0.38, 0.62, RACK), 0, 0, 0.2235 + (q % 2 ? 0.01 : 0)).rotateY((q * Math.PI) / 2).translate(0, -0.46, 0)));
    put(core, low, at(rbox(0.5, 0.035, 0.48, 0.012, 1), 0, -0.905, 0), at(rbox(0.505, 0.03, 0.485, 0.012, 1), 0, -0.17, 0)).castShadow = false; return { up, low, s };
  });

  // ---- legs: short, thick, planted; the left one a step ahead
  const legs = [1, -1].map((s) => {
    const l = k.group(s * 0.44, 0.86, -0.02, all), f = s > 0 ? 0.24 : -0.14, x = s * 0.16;
    put(skin, l, dye(ball(0.23, 18), COAL, 0.9), dye(limb([[0, 0, 0], [x * 0.7, -0.22, f * 0.7 + 0.08], [x, -0.42, f + 0.02], [x, -0.66, f]], [0.23, 0.22, 0.19, 0.2], 18, 12), BLK, 0.85), dye(at(rbox(0.38, 0.34, 0.16, 0.06, 2), x * 0.6, -0.16, f * 0.5 + 0.22, -0.2), BONE, 0.88), dye(at(rbox(0.42, 0.42, 0.4, 0.07, 2), x, -0.58, f), BONE, 0.85), dye(at(rbox(0.3, 0.3, 0.06, 0.03, 2), x, -0.55, f + 0.2), BLK, 1), dye(at(rbox(0.56, 0.17, 0.62, 0.07, 2), x, -0.775, f + 0.07), COAL, 0.8), ...[-0.18, 0, 0.18].map((q) => dye(at(rbox(0.165, 0.14, 0.22, 0.05, 2), x + q, -0.79, f + 0.42), BONE, 0.85)), dye(at(rbox(0.3, 0.12, 0.14, 0.04, 2), x, -0.8, f - 0.28), BONE, 0.85));
    put(steel, l, dye(at(cyl(0.1, 0.46, 14), x, -0.36, f + 0.03, 0, 0, Math.PI / 2), GUN, 1), ...[-1, 1].flatMap((q) => [dye(at(cyl(0.035, 0.3, 10), x + q * 0.13, -0.42, f - 0.21), ALU, 1), bolt(x + q * 0.11, -0.46, f + 0.236, 0.018), bolt(x + q * 0.11, -0.65, f + 0.236, 0.018)]));
    put(core, l, ...[0, 1, 2].map((q) => at(rbox(0.2, 0.024, 0.02, 0.008, 1), x, -0.48 - q * 0.07, f + 0.236))).castShadow = false; return l;
  });

  // ---- sparks of data drawn into its back
  const bits = new THREE.InstancedMesh(rbox(0.07, 0.07, 0.07, 0.012, 1), k.lit(GRN, 1.15), 18), q = new THREE.Object3D(); bits.frustumCulled = false; g.add(bits);
  let turn = 0, last = 0;
  return { g, tick(t, a) {
    const off = a.off ?? 0, on = 1 - off, dt = Math.min(0.1, Math.max(0, t - last)), c = a.charge, s = a.strike, h = a.hurt, br = Math.sin(t * 1.5) * on, go = a.go ?? 0; last = t; turn += dt * (0.3 + c * 2.4 + s * 4 + Math.abs(go) * 0.8) * on * (h > 0.4 ? -0.6 : 1);
    G.forEach(([, , n = 1, f = 0], i) => { const w = wheels[i]; w.rotation.z = i ? f + Math.PI + (f - turn) * (28 / n) - Math.PI / n : turn; w.position.z = Z + (i ? s * 0.05 : s * 0.1 + br * 0.006); }); fan.rotation.z = -turn * 2.5;
    all.position.set(Math.sin(t * 42) * h * 0.03, -c * 0.06 - off * 0.05, s * 0.18 - c * 0.1); all.rotation.x = go * 0.12 - h * 0.14;
    body.position.y = 0.98 + br * 0.014 - c * 0.05 - off * 0.09; body.rotation.set(0.05 + c * 0.08 + s * 0.2 - h * 0.22 + off * 0.36, -0.16 + br * 0.02 - c * 0.42 + s * 0.75, 0.035 - c * 0.05 - off * 0.05);
    // the right fist is up in front of it, the left hangs ready; a charge draws the right one back, a blow drives it out
    arms.forEach(({ up, low, s: S }, i) => { const w = Math.sin(t * 1.5 + i * 1.3) * 0.03 * on, run = Math.sin(t * 9 + i * Math.PI) * go * 0.45; if (i) { up.rotation.set((-0.5 + w + c * 1.15 - s * 1.0) * on + run + h * 0.4, 0, -0.32 - c * 0.3 + s * 0.24 + off * 0.24); low.rotation.set((-1.5 - c * 0.4 + s * 1.28 + w * 2) * on - 0.1, 0, 0.18 * on); } else { up.rotation.set((0.1 - w - c * 0.7 + s * 0.7) * on + run + h * 0.3, 0, 0.3 + c * 0.2 + s * 0.15 - off * 0.22); low.rotation.set((-0.55 - c * 1.0 + s * 0.1 + w * 2) * on - 0.08, 0, -S * 0.14 * on); } });
    legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i ? 0 : Math.PI)) * go * 0.6 + (i ? s * 0.16 : -s * 0.12); });
    const lid = Math.min(t % 4.1 > 3.98 ? 0.12 : 1, 1 - h * 0.7, 1 - c * 0.25, Math.max(0.06, 1 - off * 1.4)); look.position.x = Math.round(Math.sin(t * 0.7) * 1.4) * px * 0.4 * (1 - c) * on; look.position.z = Z + 0.135 + s * 0.1; sight.forEach((e, i) => { e.scale.y = lid; e.rotation.z = (i ? 1 : -1) * (c * 0.12 + s * 0.12 - h * 0.35); }); jaw.scale.set(1 + s * 0.2 - off * 0.3, 1 + s * 2.2 - h * 1.6, 1);
    const dark = Math.max(0.03, 1 - off * 1.05); lamp.color.setRGB(0.85 - c * 0.35, 1, 0.91 - c * 0.3).multiplyScalar((1.0 + c * 0.5 + s * 0.4 - h * 0.4) * dark); core.emissiveIntensity = (1.05 + br * 0.15 + c * 1.1 + s * 0.9 - h * 0.5) * dark; ice.emissiveIntensity = (0.45 + c * 0.9 + s * 0.6) * (0.3 + dark * 0.7); scr.emissiveIntensity = (0.55 + c * 0.35) * dark; skin.color.setScalar(1 - off * 0.45);
    for (let i = 0; i < 18; i++) { const p = (t * (0.16 + c * 0.5) + i / 18) % 1, e = i * 2.4, r = 0.5 + ((i * 7) % 5) * 0.12 + (1 - p) * 0.3; q.position.set(Math.cos(e + t * 0.4) * r * 1.4, 1.2 + p * 1.9, -0.45 + Math.sin(e + t * 0.4) * r * 0.5); q.rotation.set(t + i, t * 0.8, 0); q.scale.setScalar(Math.max(0.001, Math.sin(p * Math.PI) * (0.5 + ((i * 3) % 4) * 0.2) * (1 + c * 0.5) * on)); q.updateMatrix(); bits.setMatrixAt(i, q.matrix); } bits.instanceMatrix.needsUpdate = true;
  } };
}
