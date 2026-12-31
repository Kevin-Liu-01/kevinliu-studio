// The cup as a champion: a fluted gold trophy for a chest, its lid the helm over a face in shadow, its handles for shoulders, laurels
// for wings. It carries a judge's gavel and a coin as a shield, and wears 1, 2 and 3 and a skirt of team tokens.
import { THREE, TAU, rbox, cyl, ball, tube, poly, slab, lathe, fuse, limb, eyes, sm } from '../kit.js';
import { at, dye, print, sheet, word, pad, MONO } from '../print.js';

const NUMS = [65, 13, 28, 50, 45, 4, 69, 57, 49, 8, 46, 21, 53, 51, 19, 32], ORG = '#f2691c', RUST = '#a83a10', COAL = '#2a2723', CREAM = '#ffe9cf', GOLD = '#ffb325', LEAF = '#a8c832', NIGHT = '#17150e';
const tor = (/** @type {number} */ r, /** @type {number} */ t, n = 36) => new THREE.TorusGeometry(r, t, 8, n), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), tone = (/** @type {number} */ i) => (i < 5 ? ORG : i < 8 ? RUST : i < 13 ? COAL : CREAM), TOKEN = (/** @type {number} */ i) => [(i % 8) * 128, (i >> 3) * 128, 128, 128], STEP = (/** @type {number} */ i) => [i * 256, 256, 256, 256];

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

// what is printed: sixteen team tokens, the three places, the matrix of reviews, the plate
function paint(/** @type {any} */ c) {
  NUMS.forEach((n, i) => { const [x = 0, y = 0] = TOKEN(i); pad(c, x, y, 128, 128, 0, tone(i)); c.strokeStyle = i > 12 ? 'rgba(168,58,16,.7)' : 'rgba(255,235,210,.65)'; c.lineWidth = 5; c.beginPath(); c.arc(x + 64, y + 64, 52, 0, TAU); c.stroke(); word(c, String(n), x + 64, y + 87, 66, i > 12 ? RUST : CREAM, 900, 'center'); });
  [['1', '3 points', '#ff9d14', '#4a1a04'], ['2', '2 points', '#b9b6aa', '#2a2723'], ['3', '1 point', '#c4642a', '#2c0f04']].forEach(([n = '', s = '', bg = '', fg = ''], i) => { const [x = 0, y = 0] = STEP(i); pad(c, x, y, 256, 256, 0, bg); c.strokeStyle = fg; c.lineWidth = 7; c.beginPath(); c.arc(x + 128, y + 128, 108, 0, TAU); c.stroke(); word(c, n, x + 128, y + 174, 168, fg, 900, 'center'); word(c, s, x + 128, y + 210, 30, fg, 800, 'center'); });
  pad(c, 0, 512, 512, 384, 0, NIGHT); word(c, 'Status matrix', 28, 572, 52, '#ffffff', 800); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const n = (x * 5 + y * 3 + ((x * y) % 4)) % 4; pad(c, 28 + x * 51, 600 + y * 48, 42, 38, 8, /** @type {string} */ (['#3a3324', '#8a3a12', '#d95c16', '#ffb325'][n])); } word(c, 'brighter with each review', 28, 878, 30, '#ff9a5c', 600);
  pad(c, 512, 512, 512, 128, 0, '#3a2404'); c.strokeStyle = GOLD; c.lineWidth = 8; c.strokeRect(524, 524, 488, 104); word(c, 'TOP THREE', 768, 602, 76, '#ffe08a', 900, 'center');
  pad(c, 512, 640, 512, 128, 0, NIGHT); word(c, 'PODIUM', 768, 734, 92, GOLD, 900, 'center'); word(c, '', 0, 0, 10, '#fff', 400, 'left', MONO);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), VC = { vertexColors: true, map }, gloss = k.mat('#ffffff', { ...VC, rough: 0.24, coat: 0.9 }), gold = k.mat('#ffffff', { ...VC, rough: 0.17, metal: 0.8, coat: 0.6, emissive: '#8a4a00', emissiveIntensity: 0.45 }), foil = k.foil('#ffffff', { ...VC, rough: 0.24, metal: 0.55, side: THREE.DoubleSide }), core = k.energy('#ff7a1c', 1.1);
  const put = (/** @type {any} */ to, /** @type {any} */ m, /** @type {any[]} */ ...gs) => k.mesh(fuse(gs), m, 0, 0, 0, to), HIP = 0.92, body = k.group(0, HIP, 0, g);
  /** a team's token, its number on both faces */
  const chip = (/** @type {number} */ r, /** @type {number[]} */ rect, /** @type {string} */ hex, d = 0.07) => fuse(dye(at(cyl(r, d, 28), 0, 0, 0, Math.PI / 2), hex, 0.85), dye(new THREE.TorusGeometry(r * 0.97, d * 0.42, 6, 26), hex, 1), ...[0, 1].map((i) => print(new THREE.CircleGeometry(r * 0.9, 24), rect, r * 1.8, r * 1.8).translate(0, 0, d / 2 + 0.004).rotateY(i * Math.PI)));

  // ---- the chest: the cup, fluted as on the card, black between its waist and its foot
  const bowl = lathe([[0, -0.06], [0.33, -0.08], [0.37, -0.04], [0.34, 0.02], [0.24, 0.06], [0.2, 0.12], [0.25, 0.17], [0.25, 0.21], [0.2, 0.26], [0.33, 0.35], [0.5, 0.55], [0.585, 0.76], [0.6, 0.81], [0.635, 0.835], [0.635, 0.87], [0.605, 0.895], [0.63, 0.98], [0.7, 1.06], [0.735, 1.08], [0.74, 1.115], [0.71, 1.14], [0.66, 1.1], [0.5, 0.86], [0, 0.8]], 72), bp = bowl.attributes.position;
  for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), x = bp.getX(i), z = bp.getZ(i); if (y > 0.3 && y < 0.8 && Math.hypot(x, z) > 0.2) { const s = 1 + Math.abs(Math.cos(Math.atan2(z, x) * 9)) * 0.1 * sm(0.3, 0.42, y) * sm(0.8, 0.7, y); bp.setX(i, x * s); bp.setZ(i, z * s); } } bowl.scale(1, 1, 0.84); bowl.computeVertexNormals();
  const star = (/** @type {number} */ r) => poly(Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * TAU + TAU / 4, s = i % 2 ? r * 0.44 : r; return [Math.cos(q) * s, Math.sin(q) * s, 0.008]; }));
  put(body, gold, dye(bowl, GOLD, 0.62), ...[-1, 1].flatMap((s) => [dye(tube([[s * 0.68, 1.0, 0], [s * 0.86, 1.26, -0.02], [s * 1.12, 1.33, -0.05], [s * 1.3, 1.12, -0.06], [s * 1.22, 0.78, -0.05], [s * 0.92, 0.5, 0], [s * 0.56, 0.4, 0.02]], 0.078, 44), GOLD, 0.72), dye(at(ball(0.13, 16), s * 0.54, 0.4, 0.02), GOLD, 0.8), dye(at(tor(0.105, 0.045, 24), s * 1.14, 1.36, -0.05), GOLD, 1), dye(at(ball(0.08, 14), s * 1.14, 1.36, -0.05), GOLD, 1)]), ...Array.from({ length: 28 }, (_, i) => dye(at(ball(0.026, 8), Math.cos((i / 28) * TAU) * 0.64, 0.852, Math.sin((i / 28) * TAU) * 0.54), '#ffe08a', 1)));
  // its place on its chest, the matrix on its back, the plate on its belt
  put(body, gloss, at(chip(0.27, STEP(0), '#ffc23a', 0.1), 0, 0.72, 0.56, 0.16), print(slab(poly([[-0.36, -0.24, 0.05], [0.36, -0.24, 0.05], [0.42, 0.24, 0.05], [-0.42, 0.24, 0.05]]), 0.06, 0.02, 3, 5), [0, 512, 512, 384], 0.82, 0.5).rotateX(0.2).rotateY(Math.PI).translate(0, 0.62, -0.55), dye(at(ball(1, 18).scale(0.3, 0.16, 0.25), 0, -0.1, 0), NIGHT, 0.8), print(slab(poly([[-0.24, -0.1, 0.03], [0.24, -0.1, 0.03], [0.28, 0.07, 0.03], [-0.28, 0.07, 0.03]]), 0.07, 0.02, 3, 4), [512, 512, 512, 128], 0.56, 0.2).translate(0, -0.02, 0.36), dye(at(cyl(0.2, 0.3, 18, 0.16), 0, 1.06, -0.02), NIGHT, 1));
  // a skirt of tokens
  const skirt = k.group(0, -0.04, 0, body); put(skirt, gloss, ...Array.from({ length: 11 }, (_, i) => { const q = ((i + 0.5) / 11) * TAU, n = (i * 5) % 16; return at(chip(0.135, TOKEN(n), tone(n), 0.045), 0, -0.13, 0.05, -0.38).rotateY(q).translate(Math.sin(q) * 0.31, 0, Math.cos(q) * 0.26); }));
  // the places it wears on its shoulders
  put(body, gloss, ...[-1, 1].map((s) => at(chip(0.27, STEP(s < 0 ? 1 : 2), s < 0 ? '#d6d3c8' : '#d97a3a', 0.11), 0, 0, 0.17, -0.12, s * 0.62).translate(s * 0.8, 1.0, 0.02))); put(body, gold, ...[-1, 1].map((s) => dye(at(ball(0.25, 20), s * 0.8, 1.0, 0.02), GOLD, 0.6)));

  // ---- the head: the lid for a helm, a face in its shadow, laurels round it, a medal ribbon for a plume
  const head = k.group(0, 1.28, 0.03, body); put(head, gloss, dye(at(ball(1, 22).scale(0.29, 0.3, 0.28), 0, 0.04, 0), '#120f08', 1));
  put(head, gold, dye(at(lathe([[0.3, 0.12], [0.4, 0.11], [0.43, 0.14], [0.42, 0.19], [0.37, 0.24], [0.35, 0.32], [0.26, 0.45], [0.12, 0.53], [0.06, 0.56], [0.055, 0.61], [0.1, 0.66], [0.075, 0.72], [0, 0.75]], 48), 0, 0, 0), GOLD, 0.72), ...[1, -1].map((s) => dye(at(slab(poly([[-0.16, 0.16, 0.03], [0.14, 0.16, 0.03], [0.17, -0.06, 0.05], [0.03, -0.27, 0.05], [-0.13, -0.12, 0.05]]), 0.05, 0.02, 3, 4), 0, 0, 0, 0, s * 1.05).translate(s * 0.29, 0.02, 0.12), GOLD, 0.65)), dye(at(slab(poly([[-0.05, 0.16, 0.02], [0.05, 0.16, 0.02], [0.025, -0.1, 0.02], [-0.025, -0.1, 0.02]]), 0.06, 0.02, 3, 4), 0, 0.02, 0.33), GOLD, 0.9), dye(at(slab(star(0.13), 0.07, 0.02, 2, 3), 0, 0.27, 0.4, -0.2), '#fff0a8', 1), ...[1, -1].map((s) => dye(limb([[s * 0.035, 0.085, 0.35], [s * 0.15, 0.14, 0.33], [s * 0.28, 0.2, 0.22]], [0.018, 0.034, 0.01], 9, 7), GOLD, 1)));
  const face = eyes(k, { iris: '#ff6a14', white: '#ffe9a0', lid: '#120f08', gap: 0.135, w: 0.1, h: 0.088, slant: 0.5, turn: 0.25, depth: 0.5 }); face.g.position.set(0, 0.03, 0.27); head.add(face.g);
  const leaf = (/** @type {number} */ h, /** @type {number} */ w) => limb([[0, 0, 0], [0, h * 0.42, h * 0.1], [0, h, -h * 0.05]], [w * 0.2, w, 0.004], 7, 6, 0.26);
  put(head, foil, ...[1, -1].flatMap((s) => Array.from({ length: 8 }, (_, i) => { const q = s * (0.42 + i * 0.32); return dye(at(leaf(0.25, 0.062), 0, 0, 0, -0.5, 0, 0).rotateZ(-s * 0.7).rotateY(q).translate(Math.sin(q) * 0.42, 0.17 + (i % 2) * 0.05, Math.cos(q) * 0.42), i % 2 ? LEAF : '#d8e04a', 0.8); })));
  const plume = [-1, 0, 1].map((s) => { const o = k.group(0, 0.66, -0.04, head); put(o, foil, dye(limb([[0, 0, 0], [s * 0.08, 0.16, -0.16], [s * 0.2, 0.06, -0.44], [s * 0.3, -0.2, -0.62], [s * 0.36, -0.56 + Math.abs(s) * 0.1, -0.72]], [0.03, 0.08, 0.1, 0.09, 0.02], 28, 8, 0.2), s ? ORG : CREAM, 0.8)); return o; });

  // ---- laurels for wings: a stem each and leaves in pairs, gold at the tips
  const wings = [-1, 1].map((s) => { const o = k.group(s * 0.3, 0.78, -0.44, body), N = 15, c = new THREE.CatmullRomCurve3([[0, 0, 0], [s * 0.42, 0.26, -0.2], [s * 0.86, 0.72, -0.26], [s * 0.98, 1.26, -0.2], [s * 0.78, 1.72, -0.1]].map(([x, y, z]) => V(x, y, z))), all = [dye(new THREE.TubeGeometry(c, 30, 0.034, 8), '#8a6a14', 1)], p = V(), q = V();
    for (let i = 0; i < N; i++) { const u = 0.1 + (i / (N - 1)) * 0.9; c.getPointAt(u, p); c.getTangentAt(u, q); const a = Math.atan2(-q.x, q.y), h = 0.5 - Math.abs(u - 0.45) * 0.34; for (const e of i === N - 1 ? [0] : [-1, 1]) all.push(dye(at(leaf(h, 0.105), 0, 0, 0, -0.12, 0, a + e * (0.85 - u * 0.25)).translate(p.x, p.y, p.z + e * 0.03), i % 3 === 0 ? '#e4e858' : i % 3 === 1 ? LEAF : '#7da324', 0.7)); if (i % 4 === 1) all.push(dye(at(ball(0.055, 10), p.x, p.y, p.z + 0.07), ORG, 1)); }
    put(o, foil, ...all); return o; });

  // ---- arms, legs: black mail under gold plate
  const L1 = 0.5, L2 = 0.47, arms = [-1, 1].map((s) => { const u = k.group(0, 0, 0, body), l = k.group(0, 0, 0, body); put(u, gloss, dye(limb([[0, 0, 0], [0, 0.22, 0.01], [0, L1, 0]], [0.13, 0.155, 0.115], 12, 14), COAL, 1), dye(at(tor(0.15, 0.03, 20), 0, 0.3, 0, Math.PI / 2), ORG, 1), dye(at(ball(0.125, 16), 0, L1, 0), COAL, 1)); put(l, gold, dye(lathe([[0.11, 0.06], [0.185, 0.07], [0.2, 0.12], [0.155, L2 - 0.12], [0.185, L2 - 0.06], [0.18, L2 - 0.02], [0.11, L2]], 22), GOLD, 0.8), dye(at(limb([[0, 0, 0], [0, 0.1, 0.05], [0, 0.26, 0.04]], [0.07, 0.06, 0.005], 8, 8), 0, 0.02, 0.1, 0.5), GOLD, 1)); return { s, u, l, root: V(s * 0.8, 0.98, 0.02), pole: V(s * 0.75, -0.65, -0.5), to: V() }; });
  const T1 = 0.42, T2 = 0.42, legs = [-1, 1].map((s) => { const u = k.group(0, 0, 0, g), l = k.group(0, 0, 0, g), foot = k.group(0, 0, 0, g);
    put(u, gloss, dye(limb([[0, -0.04, 0], [0, 0.16, 0.01], [0, T1, 0]], [0.17, 0.2, 0.135], 12, 14), COAL, 1), dye(at(ball(0.14, 14), 0, T1, 0), COAL, 1)); put(l, gold, dye(at(ball(1, 16).scale(0.145, 0.155, 0.1), 0, 0, 0.1), GOLD, 0.9), dye(lathe([[0.13, 0.05], [0.175, 0.07], [0.2, 0.16], [0.14, T2 - 0.08], [0.17, T2 - 0.03], [0.12, T2]], 22), GOLD, 0.72));
    put(foot, gold, dye(at(ball(1, 18).scale(0.17, 0.13, 0.2), 0, 0.13, 0), GOLD, 0.7), ...[0, 1, 2].map((i) => dye(at(ball(1, 16).scale(0.165 - i * 0.02, 0.1 - i * 0.018, 0.13), 0, 0.08 - i * 0.008, 0.13 + i * 0.095), GOLD, 0.7 + i * 0.1)), dye(at(rbox(0.32, 0.05, 0.62, 0.024, 2), 0, 0.027, 0.1), COAL, 1));
    return { s, u, l, foot, hip: V(s * 0.24, -0.08, 0), a: V(), b: V(), pole: V(s * 0.4, 0.1, 1) }; });

  // ---- the judge's gavel
  const gavel = k.group(0, 0, 0, body), hr = k.group(0, 0, 0, gavel), GY = 1.06; put(gavel, gloss, dye(at(lathe([[0, -0.5], [0.06, -0.48], [0.075, -0.4], [0.05, -0.3], [0.05, 0.3], [0.075, 0.5], [0.05, 0.62], [0.06, GY], [0, GY]], 18), 0, 0, 0), '#7a2a0c', 0.8), dye(at(lathe([[0, -0.46], [0.27, -0.46], [0.3, -0.42], [0.3, -0.28], [0.22, -0.2], [0.21, 0.2], [0.3, 0.28], [0.3, 0.42], [0.27, 0.46], [0, 0.46]], 32), 0, 0, 0, Math.PI / 2).translate(0, GY, 0), '#7a2a0c', 0.7), ...[1, -1].map((s) => print(rbox(0.34, 0.14, 0.02, 0.008, 1), [512, 640, 512, 128], 0.34, 0.14).rotateY(s * Math.PI / 2).translate(s * 0.212, GY, 0)));
  put(gavel, gold, ...[-0.44, -0.27, 0.27, 0.44].map((z) => dye(at(tor(0.295, 0.035, 32), 0, GY, z), GOLD, 0.9)), ...[1, -1].map((s) => dye(at(slab(star(0.2), 0.05, 0.015, 2, 3), 0, 0, 0.475).rotateY(s > 0 ? 0 : Math.PI).translate(0, GY, 0), '#ffe08a', 1)), dye(at(ball(0.09, 14), 0, -0.52, 0), GOLD, 1), dye(at(tor(0.07, 0.022, 18), 0, 0.52, 0, Math.PI / 2), GOLD, 1), dye(at(tor(0.06, 0.02, 18), 0, -0.24, 0, Math.PI / 2), GOLD, 1));
  // ---- the coin it holds by a bar behind it
  const coin = k.group(0, 0, 0, body), hl = k.group(0, 0, 0, coin), CR = 0.56; put(coin, gloss, at(chip(CR, TOKEN(0), ORG, 0.12), 0, 0, 0.2), ...Array.from({ length: 12 }, (_, i) => dye(at(rbox(0.15, 0.07, 0.135, 0.02, 2), 0, CR, 0.2).rotateZ((i / 12) * TAU), i % 2 ? CREAM : ORG, 1)), dye(at(cyl(0.045, 0.42, 14), 0, 0, 0), COAL, 1), ...[1, -1].map((s) => dye(at(rbox(0.09, 0.07, 0.17, 0.02, 2), 0, s * 0.2, 0.08), COAL, 1)));
  for (const [h, q] of /** @type {any[]} */ ([[hr, 0.05], [hl, 0.045]])) put(h, gloss, dye(fist(q, 0.062), COAL, 1), dye(at(rbox(0.16, 0.22, 0.05, 0.02, 2), 0, 0, -0.155), GOLD, 1)); const WRIST = 0.17;

  // ---- tokens still to be handed out, in orbit; the light under the lip
  const ring = k.group(0, 0.55, 0, body); put(ring, gloss, ...Array.from({ length: 7 }, (_, i) => { const n = (i * 7 + 2) % 16, q = (i / 7) * TAU; return at(chip(0.1 + (i % 3) * 0.022, TOKEN(n), tone(n), 0.045), 0, 0, 0, i * 0.7, i).translate(Math.cos(q) * 1.42, Math.sin(i * 2.4) * 0.3, Math.sin(q) * 1.1); }));
  put(body, core, at(tor(0.665, 0.018, 60), 0, 0, 0, Math.PI / 2).scale(1, 1, 0.84).translate(0, 0.985, 0), at(tor(0.23, 0.02, 40), 0, 0, 0, Math.PI / 2).scale(1, 1, 0.84).translate(0, 0.115, 0), at(ball(0.085, 14), 0, 0, 0).scale(1, 0.8, 1).translate(0, 1.99, 0.03)).castShadow = false;

  // rest, wound up, struck, hurt: the gavel's grip and lean, then the coin's
  const POSE = [[-1.02, 0.5, 0.52, -0.42, 0.25, 0.42], [-0.86, 1.36, -0.08, -1.0, 0.4, 0.3], [-0.42, 0.5, 0.82, 1.5, 0.1, 0.08], [-1.15, 0.28, 0.4, 0.3, 0, 0.8]], HOLD = [[0.92, 0.6, 0.66, -0.08, 0.35, 0.12], [0.62, 0.72, 0.82, -0.1, 0.05, -0.1], [1.24, 0.46, 0.2, -0.1, 1.0, 0.2], [0.28, 0.98, 0.74, -0.35, -0.1, 0.3]], w = { c: 0, s: 0, h: 0, r: 0 }, P = V(), Q = new THREE.Matrix4(); let last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)), e = 1 - Math.exp(-dt * 26); last = t; w.c += (a.charge - w.c) * e; w.s += (a.strike - w.s) * Math.min(1, e * 1.4); w.h += (a.hurt - w.h) * Math.min(1, e * 2); w.r += (a.go - w.r) * e;
    const { c, s, h, r } = w, run = Math.min(1, Math.abs(r)), br = Math.sin(t * 2.2), sh = Math.sin(t * 46) * h, hop = Math.abs(Math.sin(t * 10)) * run, mix = (/** @type {number[][]} */ p, /** @type {number} */ i) => { const [q = 0, x = 0, y = 0, z = 0] = [p[0]?.[i], p[1]?.[i], p[2]?.[i], p[3]?.[i]]; return q + (x - q) * c + (y - q) * s + (z - q) * h; };
    body.position.set(sh * 0.03, HIP - 0.06 + br * 0.012 - c * 0.1 - s * 0.14 - h * 0.05 + hop * 0.08, s * 0.24 - c * 0.12 - h * 0.14); body.rotation.set(0.04 - c * 0.18 + s * 0.36 - h * 0.3 + r * 0.16, 0.26 - c * 0.55 + s * 0.2 + Math.sin(t * 0.7) * 0.04, 0.03 + Math.sin(t * 1.1) * 0.015 + h * 0.12); body.updateMatrix();
    face.look(t, a); head.rotation.set(-0.05 + s * -0.2 + c * 0.16 + h * 0.3, -0.16 + c * 0.45 - s * 0.12 + Math.sin(t * 0.6) * 0.12, -0.04 + sh * 0.1); head.position.y = 1.28 + br * 0.012; core.emissiveIntensity = 1.0 + br * 0.12 + c * 0.9 + s * 0.6;
    plume.forEach((o, i) => { o.rotation.set(Math.sin(t * 2.4 + i) * 0.09 - s * 0.45 + c * 0.2 - run * 0.4, Math.sin(t * 1.7 + i * 1.6) * 0.14, Math.sin(t * 2.1 + i) * 0.08); });
    wings.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.set(-s * 0.4 + c * 0.18, q * (-0.32 + Math.sin(t * 1.5) * 0.07 + c * 0.4 - s * 0.35), q * (Math.sin(t * 1.5 + 0.5) * 0.05 + c * 0.16 - s * 0.42 - h * 0.35)); }); skirt.rotation.set(-s * 0.12, Math.sin(t * 1.3) * 0.05, br * 0.02); skirt.scale.setScalar(1 + s * 0.06 + hop * 0.06);
    ring.rotation.y = t * 0.5; ring.position.y = 0.55 + br * 0.04; ring.scale.setScalar(1 - c * 0.12 + s * 0.22);
    gavel.position.set(mix(POSE, 0), mix(POSE, 1) + br * 0.02, mix(POSE, 2)); gavel.rotation.set(mix(POSE, 3) + br * 0.03 + r * 0.14, mix(POSE, 4), mix(POSE, 5)); coin.position.set(mix(HOLD, 0), mix(HOLD, 1) + Math.sin(t * 2.2 - 0.6) * 0.02, mix(HOLD, 2)); coin.rotation.set(mix(HOLD, 3), mix(HOLD, 4) + Math.sin(t * 1.1) * 0.05, mix(HOLD, 5)); gavel.updateMatrix(); coin.updateMatrix();
    arms.forEach((m, i) => { const it = i ? coin : gavel, hnd = i ? hl : hr; P.copy(m.root).applyMatrix4(Q.copy(it.matrix).invert()); const turn = Math.atan2(-P.x, -P.z); hnd.rotation.y = turn; m.to.set(-Math.sin(turn) * WRIST, 0, -Math.cos(turn) * WRIST).applyMatrix4(it.matrix); bend(m.u, m.l, m.root, m.to, m.pole, L1, L2); });
    legs.forEach((l) => { const f = l.s > 0 ? 1 : 0, q = t * 10 + (f ? 0 : Math.PI), sw = Math.sin(q), li = Math.max(0, Math.cos(q)); l.foot.position.set(l.s * (0.36 + c * 0.06), li * 0.24 * run + (f ? c * 0.1 : 0), (f ? 0.26 + s * 0.3 : -0.24 - s * 0.16) * (1 - run) + sw * 0.46 * run - h * 0.08); l.foot.rotation.set((f ? -c * 0.2 : s * 0.4) - run * sw * 0.5, l.s * 0.34, 0); l.a.copy(l.hip).applyMatrix4(body.matrix); l.b.set(0, 0.17, 0).applyEuler(l.foot.rotation).add(l.foot.position); bend(l.u, l.l, l.a, l.b, l.pole, T1, T2); });
  } };
}
