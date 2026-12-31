// The club's tiger as a lifter: the mark's own face raised into a roaring head, a back like a barn door in the club's singlet, a lever
// belt, and a loaded bar on its shoulders that both hands close round. It squats, stands, and rams the bar out in front of it.
import { THREE, TAU, FACE, rbox, cyl, ball, poly, slab, lathe, fuse, limb, sculpt, sd, eyes, rng } from '../kit.js';
import { at, dye, print, sheet, word, pad } from '../print.js';

const OR = '#ff7d1f', DEEP = '#d4560c', INK = '#15110e', BONE = '#fbf1df', RED = '#e2231a', STEEL = '#d5dce4';
const tor = (/** @type {number} */ r, /** @type {number} */ t, n = 32) => new THREE.TorusGeometry(r, t, 7, n), { ball: B, egg, bone, join, cut } = sd, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---- a two-bone limb: `u` and `l` (each drawn along +y) from A to B, the joint pushed toward `pole`
const D = V(), H = V(), X = V(), Z = V(), J = V(), M = new THREE.Matrix4();
function bend(/** @type {any} */ u, /** @type {any} */ l, /** @type {any} */ A, /** @type {any} */ B2, /** @type {any} */ pole, /** @type {number} */ L1, /** @type {number} */ L2) {
  D.subVectors(B2, A); const d = Math.max(0.05, Math.min(D.length(), L1 + L2 - 0.004)); D.normalize(); H.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  const c = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))); J.copy(A).addScaledVector(D, L1 * c).addScaledVector(H, L1 * Math.sqrt(1 - c * c));
  const lay = (/** @type {any} */ o, /** @type {any} */ from, /** @type {any} */ to) => { H.subVectors(to, from).normalize(); Z.copy(pole).addScaledVector(H, -pole.dot(H)).normalize(); X.crossVectors(H, Z); o.position.copy(from); o.quaternion.setFromRotationMatrix(M.makeBasis(X, H, Z)); };
  lay(u, A, J); lay(l, J, B2);
}
/** A closed hand round a bar that runs along y, `r` thick: the palm behind it (-z), `n` fingers of `f` wrapped to the front, the thumb across them. */
function fist(/** @type {number} */ r, /** @type {number} */ f, n = 3) {
  const q = r + f * 0.8, out = [at(ball(1, 16).scale(q + f * 0.75, f * n * 0.98, q * 0.95), 0, 0, -q * 0.62), new THREE.CapsuleGeometry(r + f * 0.35, f * n * 1.1, 4, 12)];
  for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * f * 1.72; out.push(at(new THREE.TorusGeometry(q, f, 10, 16, 4.1), 0, y, 0, Math.PI / 2, 2.6), at(ball(f, 10), Math.cos(2.6 - 4.1) * q, y, -Math.sin(2.6 - 4.1) * q)); }
  out.push(limb([[-q * 0.7, f * n * 0.55, -q * 0.7], [-q * 1.05, f * n * 0.75, q * 0.25], [-q * 0.3, f * n * 0.62, q * 1.1]], [f * 1.05, f, f * 0.8], 10, 9)); return fuse(out);
}

// ---- fur is painted flat and laid on: a sculpted body takes one picture from the front and one from behind, a limb takes a roll of stripes
const TORSO = [-0.88, -0.4, 0.88, 1.24], SKULL = [-0.66, -0.62, 0.66, 0.74];
/** Lay the sheet's `front` on every face that looks forward and `back` on the rest, over the box [x0, y0, x1, y1]. */
function drape(/** @type {any} */ g0, /** @type {number[]} */ front, /** @type {number[]} */ back, /** @type {number[]} */ [x0 = 0, y0 = 0, x1 = 1, y1 = 1]) {
  const g = g0.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i += 3) { const f = n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2) > 0, [x = 0, y = 0, w = 0, h = 0] = f ? front : back; for (let j = i; j < i + 3; j++) { const q = Math.min(0.995, Math.max(0.005, (p.getX(j) - x0) / (x1 - x0))); u.setXY(j, (x + (f ? q : 1 - q) * w) / 1024, 1 - (y + (1 - Math.min(0.995, Math.max(0.005, (p.getY(j) - y0) / (y1 - y0)))) * h) / 1024); } }
  return g;
}
/** Roll stripes round a limb drawn up y, `L` long. */
function roll(/** @type {any} */ g0, /** @type {number} */ L, spin = 0, foot = 0.8) {
  const g = dye(g0, '#ffffff', foot), p = g.attributes.position, u = g.attributes.uv, q = [0, 0, 0];
  for (let i = 0; i < p.count; i += 3) { for (let j = 0; j < 3; j++) q[j] = (Math.atan2(p.getX(i + j), p.getZ(i + j)) / TAU + 1.5 + spin) % 1; const hi = Math.max(...q); for (let j = 0; j < 3; j++) { let a = q[j] ?? 0; if (hi - a > 0.5) a += 1; u.setXY(i + j, (4 + a * 124) / 1024, 1 - (516 + Math.min(0.99, Math.max(0.01, p.getY(i + j) / L)) * 244) / 1024); } }
  return g;
}
/** A stripe: a blade of ink from a to b, `w` thick in the middle, bowed by `k`. */
function blade(/** @type {any} */ c, /** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ w, k = 0, fill = INK) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; c.fillStyle = fill; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * (k + w), my + ny * (k + w), x1, y1); c.quadraticCurveTo(mx + nx * (k - w), my + ny * (k - w), x0, y0); c.fill(); }
function paint(/** @type {any} */ c) {
  // the body, front and back
  for (const b of [0, 1]) {
    c.save(); c.translate(b * 512, 0); c.beginPath(); c.rect(0, 0, 512, 512); c.clip(); pad(c, 0, 0, 512, 512, 0, OR); const X = (/** @type {number} */ x) => ((x + 0.88) / 1.76) * 512, Y = (/** @type {number} */ y) => ((1.24 - y) / 1.64) * 512;
    if (!b) { c.fillStyle = BONE; c.beginPath(); c.ellipse(X(0), Y(0.86), 70, 92, 0, 0, TAU); c.fill(); }
    for (const s of [-1, 1]) { [[0.86, 0.94, 0.5, 0.88, 9], [0.88, 0.8, 0.46, 0.78, 10], [0.88, 0.66, 0.5, 0.68, 9], [0.86, 0.5, 0.4, 0.58, 9], [0.8, 0.34, 0.36, 0.44, 9], [0.4, 1.12, 0.12, 1.0, 8], [0.5, 1.02, 0.2, 0.9, 7]].forEach(([x0 = 0, y0 = 0, x1 = 0, y1 = 0, w = 0]) => blade(c, X(s * x0), Y(y0), X(s * x1), Y(y1), w, s * 8)); }
    // the singlet: straps, a scooped neck, orange piping
    const cloth = () => { c.beginPath(); c.moveTo(X(-0.5), Y(-0.4)); c.lineTo(X(-0.52), Y(0.4)); c.quadraticCurveTo(X(-0.42), Y(0.62), X(-0.36), Y(1.24)); c.lineTo(X(-0.2), Y(1.24)); if (b) c.quadraticCurveTo(X(0), Y(0.6), X(0.2), Y(1.24)); else c.bezierCurveTo(X(-0.22), Y(0.66), X(0.22), Y(0.66), X(0.2), Y(1.24)); c.lineTo(X(0.36), Y(1.24)); c.quadraticCurveTo(X(0.42), Y(0.62), X(0.52), Y(0.4)); c.lineTo(X(0.5), Y(-0.4)); c.closePath(); }; cloth(); c.fillStyle = INK; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.stroke(); c.strokeStyle = OR; c.lineWidth = 6; c.stroke();
    const line = (/** @type {string} */ s, /** @type {number} */ y, /** @type {number} */ px, /** @type {number} */ wide, /** @type {string} */ f) => { c.save(); c.font = `900 ${px}px ${FACE}`; c.translate(256, Y(y)); c.scale(wide / c.measureText(s).width, 1); word(c, s, 0, 0, px, f, 900, 'center', FACE); c.restore(); };
    line('PRINCETON', b ? 0.6 : 0.54, 50, 222, BONE); pad(c, 148, Y(b ? 0.575 : 0.515), 216, 6, 0, RED); line('POWERLIFTING', b ? 0.46 : 0.405, 36, 220, OR); c.restore();
  }
  // a roll of stripes, printed twice over for the seam
  c.save(); c.beginPath(); c.rect(0, 512, 256, 256); c.clip(); pad(c, 0, 512, 256, 256, 0, OR); for (let i = 0; i < 6; i++) for (let r = -1; r < 3; r++) { const y = 530 + i * 44; blade(c, r * 124 + 4 + (i % 2) * 62, y - 8, r * 124 + 92 + (i % 2) * 62, y + 8, 8, 12); } c.restore();
  // the mark's face, front and back
  for (const b of [0, 1]) {
    c.save(); c.translate(256 + b * 384, 512); c.beginPath(); c.rect(0, 0, 384, 384); c.clip(); pad(c, 0, 0, 384, 384, 0, OR); const X = (/** @type {number} */ x) => ((x + 0.66) / 1.32) * 384, Y = (/** @type {number} */ y) => ((0.74 - y) / 1.36) * 384;
    const patch = (/** @type {number[][]} */ p, /** @type {string} */ f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x = 0, y = 0]) => c.lineTo(X(x), Y(y))); c.closePath(); c.fill(); };
    for (const s of [-1, 1]) {
      if (!b) {
        patch([[s * 0.24, 0.0], [s * 0.66, 0.12], [s * 0.66, -0.62], [s * 0.1, -0.62], [s * 0.2, -0.3]], BONE); patch([[0, -0.02], [s * 0.12, 0.02], [s * 0.3, -0.12], [s * 0.26, -0.36], [0, -0.36]], BONE); patch([[s * 0.09, 0.22], [s * 0.36, 0.34], [s * 0.42, 0.27], [s * 0.2, 0.2]], BONE);
        // ink round the eye, down the nose, and the cheek's three bars
        patch([[s * 0.05, 0.06], [s * 0.11, 0.17], [s * 0.4, 0.26], [s * 0.47, 0.2], [s * 0.36, 0.05], [s * 0.18, 0.0]], INK); blade(c, X(s * 0.05), Y(0.12), X(s * 0.17), Y(-0.16), 6, s * 6); blade(c, X(s * 0.3), Y(0.0), X(s * 0.64), Y(0.1), 7, s * -4); blade(c, X(s * 0.3), Y(-0.12), X(s * 0.66), Y(-0.08), 9, s * -4); blade(c, X(s * 0.3), Y(-0.26), X(s * 0.62), Y(-0.28), 9, 0); blade(c, X(s * 0.26), Y(-0.4), X(s * 0.52), Y(-0.5), 8, 0); for (let i = 0; i < 3; i++) for (let q = 0; q < 2; q++) { c.fillStyle = INK; c.beginPath(); c.arc(X(s * (0.13 + q * 0.055)), Y(-0.13 - i * 0.04), 2.6, 0, TAU); c.fill(); }
      } else for (let i = 0; i < 5; i++) blade(c, X(s * 0.6), Y(0.36 - i * 0.2), X(s * 0.12), Y(0.4 - i * 0.2), 10, s * 8);
      blade(c, X(s * 0.03), Y(0.34), X(s * 0.36), Y(0.42), 9, s * -10); blade(c, X(s * 0.03), Y(0.47), X(s * 0.32), Y(0.58), 9, s * -10); blade(c, X(s * 0.04), Y(0.6), X(s * 0.22), Y(0.72), 8, s * -6); blade(c, X(s * 0.44), Y(0.32), X(s * 0.62), Y(0.42), 7, 0);
    } blade(c, X(0), Y(0.28), X(0), Y(0.72), 7); c.restore();
  }
  // a plate's face, read all the way round
  c.save(); c.translate(134, 890); c.beginPath(); c.arc(0, 0, 122, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; for (const r of [116, 58]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * TAU) / 4); word(c, i % 2 ? 'P' : '25 KG', 0, -72, i % 2 ? 46 : 40, INK, 900, 'center', FACE); c.restore(); } c.restore();
  pad(c, 270, 904, 520, 112, 0, '#3a1f0e'); c.strokeStyle = OR; c.lineWidth = 6; c.strokeRect(278, 912, 504, 96); word(c, 'PRINCETON', 530, 988, 76, OR, 900, 'center', FACE);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), VC = { vertexColors: true, map }, fur = k.mat('#ffffff', { ...VC, rough: 0.5, coat: 0.18 }), gloss = k.mat('#ffffff', { ...VC, rough: 0.26, coat: 0.8, side: THREE.DoubleSide }), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.2, metal: 0.92 }), hot = k.energy('#ff6a14', 1.0), R = rng(5);
  const put = (/** @type {any} */ to, /** @type {any} */ m, /** @type {any[]} */ ...gs) => k.mesh(fuse(gs), m, 0, 0, 0, to), HIP = 0.86, body = k.group(0, HIP, 0, g), shade = (/** @type {number} */ _x, /** @type {number} */ _y, /** @type {number} */ _z, /** @type {number} */ _a, /** @type {number} */ ny) => (ny < -0.35 ? '#b9b2ae' : ny < 0 ? '#e2dcd8' : '#ffffff');

  // ---- the body: chest, back and traps built up in one piece
  const trunk = (/** @type {number} */ x0, /** @type {number} */ y, /** @type {number} */ z) => { const x = Math.abs(x0); let d = egg(x, y, z, 0, 0.0, 0, 0.35, 0.22, 0.27); d = join(d, egg(x, y, z, 0, 0.24, 0.04, 0.38, 0.32, 0.3), 0.16); d = join(d, egg(x, y, z, 0, 0.62, 0, 0.5, 0.33, 0.31), 0.16); d = join(d, egg(x, y, z, 0.21, 0.66, 0.23, 0.24, 0.17, 0.12), 0.05); d = join(d, bone(x, y, z, 0.44, 0.66, -0.08, 0.26, 0.24, -0.04, 0.17, 0.12), 0.1); d = join(d, bone(x, y, z, 0.1, 1.04, -0.04, 0.5, 0.86, -0.04, 0.17, 0.17), 0.1); d = join(d, B(x, y, z, 0.62, 0.78, 0, 0.215), 0.07); d = join(d, bone(x, y, z, 0, 0.86, 0.0, 0, 1.08, 0.12, 0.26, 0.24), 0.1); d = join(d, egg(x, y, z, 0.17, -0.06, -0.16, 0.2, 0.2, 0.18), 0.05); return cut(d, bone(x, y, z, 0, 0.3, -0.42, 0, 0.8, -0.44, 0.1, 0.11), 0.12); };
  k.mesh(drape(sculpt([-0.92, -0.38, -0.54], [0.92, 1.4, 0.54], 0.05, trunk, shade), [0, 0, 512, 512], [512, 0, 512, 512], TORSO), fur, 0, 0, 0, body);
  // the belt, its lever, the name on it behind
  const hoop = (/** @type {number} */ r, /** @type {number} */ h) => lathe([[r - 0.03, -h], [r + 0.03, -h * 0.85], [r + 0.035, 0], [r + 0.03, h * 0.85], [r - 0.03, h]], 44).scale(1.06, 1, 0.86);
  put(body, gloss, dye(at(hoop(0.395, 0.125), 0, 0.22, 0.02), '#3a1f0e', 0.8), ...[-0.1, 0.1].map((y) => dye(at(tor(0.428, 0.012, 44), 0, 0, 0, Math.PI / 2).scale(1.06, 1, 0.86).translate(0, 0.22 + y, 0.02), OR, 1)), print(new THREE.CylinderGeometry(0.44, 0.44, 0.17, 20, 1, true, -0.62, 1.24), [270, 904, 520, 112], 0.58, 0.17).scale(1.06, 1, 0.86).rotateY(Math.PI).translate(0, 0.22, 0.02));
  put(body, steel, dye(at(rbox(0.24, 0.19, 0.05, 0.02, 2), 0, 0.22, 0.4), STEEL, 0.9), dye(at(rbox(0.07, 0.24, 0.05, 0.02, 2), 0.035, 0.22, 0.435, 0, 0, 0.14), '#9aa5b2', 0.9), ...[-1, 1].flatMap((s) => [0.16, 0.28].map((y) => dye(at(ball(0.02, 8), s * 0.17, y, 0.4), '#ffffff', 1))));

  // ---- the head: the mark, in the round; its ruff cut into blades like the drawing's edge
  const head = k.group(0, 1.2, 0.18, body), skull = (/** @type {number} */ x0, /** @type {number} */ y, /** @type {number} */ z) => { const x = Math.abs(x0); let d = egg(x, y, z, 0, 0.08, 0, 0.46, 0.42, 0.4); d = join(d, egg(x, y, z, 0.27, -0.12, 0.14, 0.22, 0.2, 0.22), 0.12); d = join(d, egg(x, y, z, 0.11, -0.13, 0.42, 0.15, 0.12, 0.16), 0.07); d = join(d, bone(x, y, z, 0, 0.24, 0.34, 0, 0.0, 0.52, 0.12, 0.09), 0.08); d = join(d, bone(x, y, z, 0.08, 0.2, 0.38, 0.34, 0.27, 0.28, 0.06, 0.06), 0.06); d = join(d, egg(x, y, z, 0.35, 0.46, -0.04, 0.16, 0.19, 0.08), 0.05); d = cut(d, egg(x, y, z, 0.35, 0.47, 0.06, 0.09, 0.12, 0.08), 0.03); return cut(d, egg(x, y, z, 0, -0.31, 0.36, 0.22, 0.13, 0.32), 0.03); };
  k.mesh(drape(sculpt([-0.62, -0.46, -0.5], [0.62, 0.78, 0.68], 0.042, skull, (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ _a, /** @type {number} */ ny) => (egg(Math.abs(x), y, z, 0, -0.31, 0.36, 0.22, 0.13, 0.32) < 0.02 ? '#7a1512' : egg(Math.abs(x), y, z, 0.35, 0.47, 0.06, 0.09, 0.12, 0.08) < 0.02 ? '#5a2a18' : ny < -0.4 ? '#c4bcb6' : '#ffffff')), [256, 512, 384, 384], [640, 512, 384, 384], SKULL), fur, 0, 0, 0, head);
  const tuft = (/** @type {number} */ q, /** @type {number} */ r, /** @type {number} */ h, /** @type {number} */ w, /** @type {number} */ z, /** @type {string} */ hex, back = -0.25) => dye(at(limb([[0, 0, 0], [0, h * 0.45, 0.02], [h * 0.1 * Math.sign(q), h, back * h]], [w * 0.8, w, 0.004], 8, 7, 0.36), 0, 0, 0, 0, 0, -q).translate(Math.sin(q) * r, Math.cos(q) * r + 0.02, z), hex, 0.82);
  put(head, fur, ...[-1, 1].flatMap((s) => [[0.95, 0.44, 0.24, 0.1], [1.3, 0.44, 0.28, 0.11], [1.62, 0.44, 0.32, 0.12], [1.95, 0.44, 0.34, 0.12], [2.28, 0.42, 0.34, 0.12], [2.62, 0.38, 0.28, 0.11]].flatMap(([q = 0, r = 0, h = 0, w = 0], i) => [tuft(s * q, r, h * 1.22, w * 1.35, -0.05, INK), tuft(s * q, r, h, w, 0.03, i < 2 ? OR : BONE), tuft(s * (q + 0.16), r - 0.02, h * 1.08, w * 1.2, -0.2, i % 2 ? INK : DEEP, -0.5)])));
  // nose, fangs, whiskers, brows
  const tooth = (/** @type {number} */ h, /** @type {number} */ r) => limb([[0, 0, 0], [0, h * 0.5, 0.012], [0, h, -0.02]], [r, r * 0.75, 0.003], 7, 8);
  put(head, gloss, dye(at(slab(poly([[-0.1, 0.05, 0.03], [0.1, 0.05, 0.03], [0.08, -0.02, 0.02], [0, -0.075, 0.03], [-0.08, -0.02, 0.02]]), 0.08, 0.03, 3, 5), 0, -0.01, 0.6, -0.35), INK, 1), ...[-1, 1].flatMap((s) => [dye(at(tooth(0.2, 0.045), 0, 0, 0, Math.PI).translate(s * 0.14, -0.17, 0.51), '#fff8e8', 1), ...[0.075, 0.025].map((x) => dye(at(tooth(0.07, 0.026), 0, 0, 0, Math.PI).translate(s * x, -0.2, 0.555), '#fff8e8', 1)), ...[0, 1, 2].map((i) => dye(limb([[s * 0.2, -0.12 - i * 0.035, 0.5], [s * 0.42, -0.08 - i * 0.07, 0.5], [s * 0.66, -0.1 - i * 0.11, 0.36]], [0.009, 0.007, 0.002], 8, 5), '#ffffff', 1)), dye(limb([[s * 0.06, 0.17, 0.5], [s * 0.2, 0.24, 0.46], [s * 0.4, 0.33, 0.3]], [0.03, 0.055, 0.012], 12, 8), INK, 1)]));
  const jaw = k.group(0, -0.24, 0.16, head); put(jaw, gloss, dye(at(ball(1, 18).scale(0.2, 0.085, 0.24), 0, -0.05, 0.2), BONE, 0.8), dye(at(ball(1, 14).scale(0.15, 0.04, 0.2), 0, 0.005, 0.2), '#8c1a16', 1), dye(at(ball(1, 14).scale(0.095, 0.035, 0.19), 0, 0.035, 0.24), '#ff6a6a', 0.9), ...[-1, 1].flatMap((s) => [dye(at(tooth(0.14, 0.036), s * 0.12, 0, 0.36), '#fff8e8', 1), dye(at(tooth(0.055, 0.024), s * 0.045, 0, 0.4), '#fff8e8', 1), dye(at(limb([[0, 0, 0], [0, -0.1, 0.03], [0, -0.2, 0]], [0.05, 0.06, 0.004], 8, 7, 0.5), s * 0.06, -0.08, 0.32), BONE, 1)]));
  const face = eyes(k, { iris: '#ffb21a', white: '#fffbe6', lid: INK, gap: 0.21, w: 0.1, h: 0.085, slant: 0.42, turn: 0.42, depth: 0.55 }); face.g.position.set(0, 0.13, 0.37); head.add(face.g);

  // ---- the tail
  const tail = k.group(0, 0.0, -0.3, body), TL = 1.25, whip = fuse(roll(limb([[0, 0, 0], [0, TL * 0.5, 0], [0, TL, 0]], [0.1, 0.085, 0.08, 0.095, 0.03], 40, 12), TL, 0, 1)), wp = whip.attributes.position, w0 = wp.array.slice(), wn = whip.attributes.normal, n0 = wn.array.slice(), wc = whip.attributes.color; for (let i = 0; i < wc.count; i++) if ((w0[i * 3 + 1] ?? 0) > TL * 0.86) { wc.setXYZ(i, 0.1, 0.08, 0.07); } k.mesh(whip, fur, 0, 0, 0, tail).frustumCulled = false; const TS = 14, spine = Array.from({ length: TS + 2 }, () => [0, 0, 0]);

  // ---- arms and legs
  const L1 = 0.42, L2 = 0.4, arms = [-1, 1].map((s) => { const u = k.group(0, 0, 0, body), l = k.group(0, 0, 0, body); k.mesh(fuse(roll(fuse(limb([[0, -0.04, 0], [0, 0.16, 0.01], [0, 0.3, 0], [0, L1, 0]], [0.18, 0.2, 0.165, 0.135], 14, 16), at(ball(1, 14).scale(0.13, 0.17, 0.12), 0, 0.2, -0.1), at(ball(0.137, 14), 0, L1, 0)), L1, s * 0.1, 0.95)), fur, 0, 0, 0, u); k.mesh(fuse(roll(limb([[0, 0, 0], [0, 0.12, 0.01], [0, 0.26, 0], [0, L2, 0]], [0.14, 0.168, 0.13, 0.1], 14, 16), L2, 0.2, 0.95), dye(at(lathe([[0.1, -0.08], [0.135, -0.07], [0.13, 0.07], [0.1, 0.08]], 20), 0, L2 - 0.08, 0), RED, 1), ...[-0.03, 0.03].map((y) => dye(at(tor(0.13, 0.012, 20), 0, L2 - 0.08 + y, 0, Math.PI / 2), BONE, 1))), fur, 0, 0, 0, l); return { s, u, l, root: V(s * 0.63, 0.79, 0), pole: V(s * 0.5, -1, -0.15), to: V() }; });
  const T1 = 0.42, T2 = 0.4, legs = [-1, 1].map((s) => { const u = k.group(0, 0, 0, g), l = k.group(0, 0, 0, g), foot = k.group(0, 0, 0, g);
    k.mesh(fuse(roll(fuse(limb([[0, -0.06, 0], [0, 0.14, 0.03], [0, 0.3, 0.02], [0, T1, 0]], [0.22, 0.245, 0.2, 0.15], 14, 16), at(ball(0.152, 14), 0, T1, 0)), T1, 0.3, 0.95), dye(at(lathe([[0.2, -0.13], [0.262, -0.1], [0.268, 0.03], [0.255, 0.07], [0.2, 0.075]], 24), 0, 0.09, 0.015), INK, 1), dye(at(tor(0.258, 0.014, 24), 0, 0.16, 0.015, Math.PI / 2), RED, 1)), fur, 0, 0, 0, u);
    k.mesh(fuse(dye(limb([[0, -0.1, 0.01], [0, 0, 0.02], [0, 0.11, 0]], [0.155, 0.175, 0.15], 10, 16), INK, 1), dye(at(tor(0.156, 0.013, 24), 0, 0.1, 0, Math.PI / 2), RED, 1), roll(fuse(limb([[0, 0.04, 0], [0, 0.18, -0.03], [0, T2, 0]], [0.14, 0.165, 0.1], 12, 16)), T2, 0.1, 0.95), dye(at(lathe([[0.1, -0.05], [0.125, -0.04], [0.12, 0.05], [0.09, 0.06]], 18), 0, T2 - 0.05, 0), BONE, 1)), fur, 0, 0, 0, l);
    put(foot, gloss, dye(at(limb([[0, 0.12, -0.14], [0, 0.13, 0.02], [0, 0.1, 0.2], [0, 0.085, 0.33]], [0.1, 0.13, 0.12, 0.075], 16, 14, 1), 0, 0, 0), RED, 0.8), dye(at(cyl(0.125, 0.14, 18, 0.115), 0, 0.2, -0.05), RED, 1), dye(at(rbox(0.26, 0.05, 0.56, 0.024, 2), 0, 0.027, 0.08), BONE, 1), dye(at(rbox(0.23, 0.08, 0.18, 0.02, 2), 0, 0.055, -0.1), '#b97f45', 1), ...[0.05, 0.16].map((z) => dye(at(rbox(0.268, 0.035, 0.06, 0.015, 2), 0, 0.235 - z * 0.35, z, 0.35), BONE, 1)));
    return { s, u, l, foot, hip: V(s * 0.24, -0.06, 0), a: V(), b: V(), pole: V(s * 0.75, 0.05, 1) }; });

  // ---- the bar, along its own y, five plates an end; the hands are its children
  const bar = k.group(0, 0, 0, body), GRIP = 0.82, disc = (/** @type {number} */ r, /** @type {number} */ d) => lathe([[0.05, -d / 2], [r * 0.42, -d / 2], [r * 0.46, -d * 0.28], [r * 0.82, -d * 0.28], [r * 0.87, -d / 2], [r * 0.98, -d / 2], [r, -d * 0.34], [r, d * 0.34], [r * 0.98, d / 2], [r * 0.87, d / 2], [r * 0.82, d * 0.28], [r * 0.46, d * 0.28], [r * 0.42, d / 2], [0.05, d / 2]], 34);
  put(bar, steel, dye(at(cyl(0.034, 2.2, 14), 0, 0, 0), STEEL, 1), ...[-1, 1].flatMap((s) => [dye(at(cyl(0.052, 0.52, 16), 0, s * 1.27, 0), STEEL, 1), dye(at(cyl(0.075, 0.05, 18), 0, s * 1.03, 0), '#9aa5b2', 1), dye(at(cyl(0.085, 0.07, 18), 0, s * 1.475, 0), '#8f9aa8', 1), dye(at(rbox(0.05, 0.05, 0.16, 0.015, 2), 0, s * 1.475, 0.1), '#ffffff', 1), ...Array.from({ length: 9 }, (_, i) => dye(at(tor(0.036, 0.005, 14), 0, s * (0.55 + i * 0.06), 0, Math.PI / 2), '#8f9aa8', 1))]));
  put(bar, hot, ...[-1, 1].flatMap((s) => [at(tor(0.445, 0.014, 44), 0, s * 1.16, 0, Math.PI / 2), at(tor(0.435, 0.012, 44), 0, s * 1.257, 0, Math.PI / 2)])).castShadow = false;
  put(bar, gloss, ...[-1, 1].flatMap((s) => /** @type {any[]} */ ([[RED, 0.44, 0.1, 1.11], ['#2f6fe0', 0.44, 0.09, 1.21], ['#ffc81e', 0.4, 0.075, 1.3], ['#27a34a', 0.33, 0.06, 1.37], ['#f4f1ea', 0.26, 0.05, 1.425]]).map(([h, r, d, y]) => dye(at(disc(r, d), 0, s * y, 0), h, 1))));
  put(bar, fur, ...[-1, 1].map((s) => { const o = print(new THREE.RingGeometry(0.1, 0.225, 32), [12, 768, 244, 244], 0.47, 0.47); return o.rotateX(s > 0 ? -Math.PI / 2 : Math.PI / 2).translate(0, s * 1.454, 0); }), ...[-1, 1].map((s) => { const o = print(new THREE.RingGeometry(0.2, 0.37, 36), [12, 768, 244, 244], 0.8, 0.8); return o.rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(0, s * 1.052, 0); }));
  const hands = [1, -1].map((s) => { const h = k.group(0, s * GRIP, 0, bar), claw = (/** @type {number} */ i) => dye(at(limb([[0, 0, 0], [0, 0.045, 0.01], [0, 0.085, -0.015]], [0.02, 0.016, 0.002], 6, 6), 0, 0, 0, 1.9, 0.4).translate(0.075, (i - 1.5) * 0.09, 0.055), INK, 1); k.mesh(fuse(dye(fist(0.036, 0.052, 4), OR, 1), dye(at(rbox(0.17, 0.26, 0.05, 0.025, 2), 0, 0, -0.115), BONE, 1), ...[0, 1, 2, 3].map(claw)), fur, 0, 0, 0, h); return h; }), WRIST = 0.14;

  // ---- chalk
  const N = 46, dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), k.mat('#fff6ea', { rough: 1, glow: 0.25 }), N), fly = Array.from({ length: N }, () => [R() * TAU, R(), 0.2 + R() * 1.1, 0.5 + R() * 0.8, 0.008 + R() * 0.016]), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), S = V(); dust.frustumCulled = false; dust.castShadow = false; body.add(dust);

  // rest, wound up, struck, hurt: the bar's place, its yaw and its tilt
  const POSE = [[0, 1.0, -0.27, 0.0, 0.05], [0, 0.99, -0.29, 0, -0.04], [0, 1.02, 0.72, 0.0, 0.02], [0.05, 0.94, -0.28, 0.12, 0.24]], w = { c: 0, s: 0, h: 0, r: 0 }, E = new THREE.Matrix4(); let last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)), e = 1 - Math.exp(-dt * 26); last = t; w.c += (a.charge - w.c) * e; w.s += (a.strike - w.s) * Math.min(1, e * 1.4); w.h += (a.hurt - w.h) * Math.min(1, e * 2); w.r += (a.go - w.r) * e;
    const { c, s, h, r } = w, run = Math.min(1, Math.abs(r)), br = Math.sin(t * 2.4), sh = Math.sin(t * 48) * (h + c * 0.35), hop = Math.abs(Math.sin(t * 9)) * run, mix = (/** @type {number} */ i) => { const [q = 0, x = 0, y = 0, z = 0] = [POSE[0]?.[i], POSE[1]?.[i], POSE[2]?.[i], POSE[3]?.[i]]; return q + (x - q) * c + (y - q) * s + (z - q) * h; };
    // it breathes under the load; the squat is the wind up; it stands into the strike
    const dip = Math.max(0, Math.sin(t * 0.8) - 0.4) * 0.12 * (1 - c) * (1 - s); body.position.set(sh * 0.02, HIP - 0.1 - dip + br * 0.01 - c * 0.3 - h * 0.12 + s * 0.04 + hop * 0.07, -c * 0.16 + s * 0.2 - h * 0.12); body.rotation.set(0.14 + c * 0.24 + s * 0.12 - h * 0.12 + r * 0.12, 0.16 - c * 0.16 - s * 0.16 + Math.sin(t * 0.7) * 0.03 + h * 0.2, 0.02 + br * 0.008 + h * 0.12); body.updateMatrix();
    const roar = Math.max(s, c * 0.55, Math.max(0, Math.sin(t * 0.8 - 0.9)) ** 6 * 0.8); head.rotation.set(-0.16 - c * 0.36 - s * 0.02 - h * 0.1 - roar * 0.1, -0.12 + Math.sin(t * 0.55) * 0.14 * (1 - c), sh * 0.05 + h * 0.2); head.scale.set(1 + br * 0.004, 1, 1); jaw.rotation.x = 0.22 + roar * 0.38 + h * 0.25 + br * 0.03; face.look(t, a);
    // the tail hooks up behind and lashes, bent along its own length
    { for (let i = 0; i <= TS; i++) { const v = i / TS, q = -2.0 + v * 2.5 + Math.sin(t * 1.5 - v * 3) * 0.35 * v + c * 0.4 - s * 0.35, l = TL / TS, p = spine[i], n = spine[i + 1]; if (p) p[2] = q; if (p && n) { n[0] = (p[0] ?? 0) + Math.cos(q) * l; n[1] = (p[1] ?? 0) + Math.sin(q) * l; } }
      for (let i = 0; i < wp.count; i++) { const y = w0[i * 3 + 1] ?? 0, z = w0[i * 3 + 2] ?? 0, v = Math.min(0.9999, Math.max(0, y / TL)) * TS, j = Math.floor(v), f = v - j, [ay = 0, az = 0, q = 0] = spine[j] ?? [], [by = 0, bz = 0] = spine[j + 1] ?? []; wp.setXYZ(i, (w0[i * 3] ?? 0) + Math.sin(t * 1.9 - (y / TL) * 3) * 0.2 * (y / TL), ay + (by - ay) * f + Math.cos(q + 1.57) * z, az + (bz - az) * f + Math.sin(q + 1.57) * z); const ny = n0[i * 3 + 1] ?? 0, nz = n0[i * 3 + 2] ?? 0; wn.setXYZ(i, n0[i * 3] ?? 0, Math.cos(q) * ny + Math.cos(q + 1.57) * nz, Math.sin(q) * ny + Math.sin(q + 1.57) * nz); } wp.needsUpdate = wn.needsUpdate = true; }
    hot.emissiveIntensity = 0.7 + c * 1.6 + s * 1.3 + br * 0.08;
    // the bar goes over the head on its way out, never through it
    bar.position.set(mix(0), mix(1) + Math.sin(Math.min(1, s) * Math.PI) * 0.55 + br * 0.008, mix(2)); bar.rotation.set(0, mix(3), Math.PI / 2 + mix(4) + Math.sin(t * 1.2) * 0.012); bar.updateMatrix();
    arms.forEach((m, i) => { const hnd = hands[i]; if (!hnd) return; const y = i ? -GRIP : GRIP; P.copy(m.root).applyMatrix4(E.copy(bar.matrix).invert()); const turn = Math.atan2(-P.x, -P.z); hnd.rotation.y = turn; m.to.set(-Math.sin(turn) * WRIST, y, -Math.cos(turn) * WRIST).applyMatrix4(bar.matrix); bend(m.u, m.l, m.root, m.to, m.pole, L1, L2); });
    legs.forEach((l) => { const f = l.s > 0 ? 1 : 0, q = t * 9 + (f ? 0 : Math.PI), sw = Math.sin(q), li = Math.max(0, Math.cos(q)); l.foot.position.set(l.s * (0.46 + c * 0.05), li * 0.2 * run, (f ? 0.14 + s * 0.24 : -0.1 - s * 0.16) * (1 - run) + sw * 0.36 * run); l.foot.rotation.set((f ? 0 : s * 0.25) - run * sw * 0.4, l.s * 0.5, 0); l.a.copy(l.hip).applyMatrix4(body.matrix); l.b.set(0, 0.28, -0.05).applyEuler(l.foot.rotation).add(l.foot.position); bend(l.u, l.l, l.a, l.b, l.pole, T1, T2); });
    for (let i = 0; i < N; i++) { const [q = 0, y = 0, d = 0, v = 1, z = 0.01] = fly[i] ?? [], u = (y + t * 0.16 * v) % 1, side = i % 2 ? 1 : -1, out = 0.12 + u * d * 0.5 + s * 0.3; P.set(side * GRIP + Math.cos(q + t * 0.3) * out, 0.9 + (u - 0.25) * 0.95 + s * 0.15, bar.position.z + Math.sin(q + t * 0.3) * out); const kk = z * Math.sin(u * Math.PI) * (1.3 + c + s * 1.6); dust.setMatrixAt(i, W.compose(P, Q, S.set(kk, kk, kk))); } dust.instanceMatrix.needsUpdate = true;
  } };
}
