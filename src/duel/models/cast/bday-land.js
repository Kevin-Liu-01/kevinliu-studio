// The birthday blob as the festival's champion: a pink drop of a body on short strong legs, a foil party hat that burns at its tip, a
// crest of lit candles down its back, the island's name in pennants round its belt, and the big striped mallet in its fists.
import { THREE, TAU, rng, cyl, ball, fuse, limb, sculpt, sd, eyes, lathe, slab, poly } from '../kit.js';
import { at, dye, print, sheet, word, pad } from '../print.js';

const PINK = '#ff4b98', DEEP = '#c4176a', PALE = '#ffa9cd', INK = '#5c1038', CREAM = '#fff3dc', SUN = '#ffc928', SKY = '#3eb0f7', LIME = '#8fdc4a', RED = '#f0344a', GRAPE = '#6a3fd8', PARTY = [PINK, SUN, SKY, LIME, '#a86bff', '#ff8a3c'];
const { ball: B, egg, join, cut } = sd;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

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

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), R = rng(8);
  const ink = sheet(k, (c) => {
    'BDAYLAND'.split('').forEach((s, i) => { const x = (i % 4) * 128, y = (i >> 2) * 128; pad(c, x, y, 128, 128, 0, /** @type {string} */ ([SUN, SKY, LIME, '#ff8a3c'][(i + (i >> 2)) % 4])); word(c, s, x + 64, y + 84, 88, INK, 900, 'center'); });
    // the belt's plate: a cake with one candle, and the site's name
    pad(c, 512, 0, 512, 256, 0, '#ffdf7a'); pad(c, 528, 16, 480, 224, 40, '#7a2bd0'); word(c, 'bday.land', 768, 190, 82, '#fff3dc', 900, 'center'); pad(c, 688, 76, 160, 44, 10, PINK); pad(c, 688, 66, 160, 22, 11, '#ffffff'); for (const q of [710, 762, 814]) { pad(c, q, 38, 12, 30, 3, SUN); }
    // the mallet's stripes, one turn, and a star for its faces
    pad(c, 0, 256, 1024, 256, 0, RED); for (let i = 0; i < 8; i++) { c.fillStyle = CREAM; c.beginPath(); c.moveTo(i * 128, 256); c.lineTo(i * 128 + 64, 256); c.lineTo(i * 128 + 128, 512); c.lineTo(i * 128 + 64, 512); c.fill(); }
    // the hat's stripes
    pad(c, 0, 512, 512, 384, 0, SUN); c.fillStyle = '#ff7a2e'; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(0, 512 + i * 96); c.lineTo(512, 512 + (i + 4) * 96); c.lineTo(512, 560 + (i + 4) * 96); c.lineTo(0, 560 + i * 96); c.fill(); } c.clearRect(0, 0, 0, 0); pad(c, 0, 896, 512, 100, 0, '#ffffff');
    pad(c, 512, 512, 256, 256, 0, SUN); c.fillStyle = RED; c.beginPath(); for (let i = 0; i < 10; i++) { const q = (i / 10) * TAU - TAU / 4, r = i % 2 ? 50 : 112; c.lineTo(640 + Math.cos(q) * r, 648 + Math.sin(q) * r); } c.fill();
  });
  const candy = k.mat('#ffffff', { vertexColors: true, map: ink, rough: 0.3, coat: 0.75 }), foil = k.foil('#ffffff', { vertexColors: true, map: ink, rough: 0.25, metal: 0.55, side: THREE.DoubleSide }), fire = k.energy('#ffb030', 1.05), cloth = k.mat('#ffffff', { vertexColors: true, map: ink, rough: 0.6, side: THREE.DoubleSide });

  // ---- the body: one soft drop with a mouth cut in it
  const HIP = 0.66, body = k.group(0, HIP, 0, all), mouth = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => Math.max(egg(x, y, z, 0.02, 1.3, 0.58, 0.29, 0.26, 0.24), y - 1.32 + x * 0.12);
  const drop = (/** @type {number} */ x, /** @type {number} */ y0, /** @type {number} */ z) => { const y = y0 + HIP, q = Math.abs(x); let d = egg(q, y, z, 0, 1.02, 0, 0.7, 0.54, 0.6); d = join(d, egg(q, y, z, 0, 1.52, 0.03, 0.5, 0.48, 0.46), 0.42); d = join(d, B(q, y, z, 0.6, 1.18, -0.02, 0.19), 0.2); d = join(d, B(q, y, z, 0.3, 1.36, 0.36, 0.13), 0.14); d = join(d, egg(q, y, z, 0.28, 0.68, 0, 0.28, 0.24, 0.32), 0.16); return cut(d, mouth(x, y, z), 0.05); };
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const tone = (/** @type {number} */ x, /** @type {number} */ y0, /** @type {number} */ z, /** @type {number} */ _nx, /** @type {number} */ ny) => { const y = y0 + HIP; if (mouth(x, y, z) < 0.022) return '#8c0f3c'; const belly = z > 0 ? Math.max(0, 1 - Math.hypot(x / 0.56, (y - 0.98) / 0.34) ** 2) : 0, ch = z > 0.2 ? Math.max(0, 1 - Math.hypot((Math.abs(x) - 0.41) / 0.15, (y - 1.35) / 0.1) ** 2) : 0; return c1.set(PINK).lerp(c2.set(DEEP), Math.min(1, Math.max(0, 0.75 - (y - 0.55) * 0.9) + Math.max(0, -ny * 0.4))).lerp(c2.set(PALE), Math.min(1, Math.max(belly * 0.7, ch * 1.3) + Math.max(0, y - 1.55) * 0.5)); };
  k.mesh(sculpt([-0.92, -0.34, -0.78], [0.92, 1.42, 0.78], 0.052, drop, tone), candy, 0, 0, 0, body);
  // teeth, a tongue, brows: a grin that means it
  const jaw = k.group(0.02, 1.3 - HIP, 0.4, body); jaw.rotation.z = -0.1;
  k.mesh(fuse(dye(at(new THREE.CapsuleGeometry(0.036, 0.3, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 0.7), 0, -0.02, 0.05), '#ffffff', 1), dye(at(ball(0.13, 14).scale(1.15, 0.6, 0.7), 0.02, -0.19, 0.03), '#ff7f9c', 0.9)), candy, 0, 0, 0, jaw);
  const face = eyes(k, { iris: '#22a8ff', white: '#ffffff', lid: '#e02c80', gap: 0.215, w: 0.128, h: 0.17, slant: 0.24, turn: 0.42, depth: 0.5 }); face.g.position.set(0, 1.59 - HIP, 0.415); body.add(face.g);
  const brows = k.group(0, 1.785 - HIP, 0.4, body); k.mesh(fuse([1, -1].map((s) => dye(limb([[s * 0.06, -0.055, 0.07], [s * 0.2, 0.025, 0.045], [s * 0.35, 0.03, -0.07]], [0.022, 0.042, 0.014], 12, 8), INK, 1))), candy, 0, 0, 0, brows);

  // ---- the champion's belt: a gold plate, and pennants that spell the island's name
  const round = (/** @type {number} */ r, /** @type {number} */ h) => lathe([[r - 0.02, -h], [r + 0.035, -h * 0.8], [r + 0.045, 0], [r + 0.03, h * 0.8], [r - 0.03, h]], 48).scale(1, 1, 0.87);
  k.mesh(fuse(dye(at(round(0.69, 0.1), 0, 0.85 - HIP, 0), GRAPE, 0.8), ...[1, -1].map((s) => dye(at(new THREE.TorusGeometry(0.715, 0.022, 8, 56), 0, 0, 0, Math.PI / 2).scale(1, 1, 0.87).translate(0, 0.85 - HIP + s * 0.09, 0), SUN, 1)), print(slab(poly([[-0.3, -0.13, 0.08], [0, -0.2, 0.1], [0.3, -0.13, 0.08], [0.33, 0.12, 0.08], [-0.33, 0.12, 0.08]]), 0.08, 0.025, 3, 6), [512, 0, 512, 256], 0.68, 0.33).rotateX(0.05).translate(0, 0.855 - HIP, 0.655),
    // tied behind in a bow
    ...[1, -1].flatMap((s) => [dye(at(new THREE.TorusGeometry(0.15, 0.055, 10, 22).scale(1.15, 0.72, 1.1), s * 0.2, 0.9 - HIP, -0.72, 0, s * 0.35, s * 0.3), SUN, 0.85), dye(limb([[s * 0.03, 0.86 - HIP, -0.72], [s * 0.16, 0.66 - HIP, -0.8], [s * 0.2, 0.42 - HIP, -0.78]], [0.03, 0.07, 0.09], 12, 8, 0.25), SUN, 0.8)]), dye(at(ball(0.085, 12), 0, 0.88 - HIP, -0.73), '#ff8a3c', 1)), candy, 0, 0, 0, body);
  const flag = (/** @type {number} */ i) => { const s = new THREE.Shape([[-0.115, 0], [0.115, 0], [0, -0.27]].map(([x, y]) => new THREE.Vector2(x, y))), f = new THREE.ShapeGeometry(s).toNonIndexed(), u = f.attributes.uv, p = f.attributes.position; for (let j = 0; j < 3; j++) u.setXY(j, ((i % 4) * 128 + 64 + p.getX(j) * 500) / 1024, 1 - ((i >> 2) * 128 + 4 - p.getY(j) * 440) / 1024); f.setAttribute('color', new THREE.BufferAttribute(new Float32Array(9).fill(1), 3)); return f.rotateX(-0.42); };
  const skirt = k.group(0, 0.78 - HIP, 0, body), hang = (/** @type {number} */ mid) => 'BDAYLAND'.split('').map((_, i) => { const q = mid + (i - 3.5) * 0.34; return flag(i).rotateY(q).translate(Math.sin(q) * 0.72, 0, Math.cos(q) * 0.63); }); k.mesh(fuse(hang(0), hang(Math.PI)), cloth, 0, 0, 0, skirt);

  // ---- the hat: foil, its brim a ring of cream, its tip alight, ribbons flying off it
  const hat = k.group(0.06, 1.9 - HIP, -0.04, body), cone = new THREE.ConeGeometry(0.36, 0.78, 36, 1, true).translate(0, 0.39, 0), cu = cone.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setXY(i, (cu.getX(i) * 508 + 2) / 1024, 1 - (512 + (1 - cu.getY(i)) * 380) / 1024); const cg = cone.toNonIndexed(); cg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count * 3).fill(1), 3));
  k.mesh(cg, foil, 0, 0, 0, hat); k.mesh(fuse(Array.from({ length: 16 }, (_, i) => dye(at(ball(0.07, 9), Math.cos((i / 16) * TAU) * 0.35, 0.02, Math.sin((i / 16) * TAU) * 0.35), i % 2 ? '#ffffff' : '#ffc6dd', 0.85))), candy, 0, 0, 0, hat);
  const ribs = [SKY, SUN, '#a86bff'].map((h, i) => { const o = k.group(0, 0.74, 0, hat), s = i - 1; k.mesh(dye(limb([[0, 0, 0], [s * 0.12, 0.1, -0.16], [s * 0.2, -0.04, -0.36], [s * 0.34, 0.06, -0.54], [s * 0.42, -0.12, -0.72]], [0.02, 0.05, 0.055, 0.05, 0.012], 26, 6, 0.22), h, 1), candy, 0, 0, 0, o); return o; });

  // ---- a crest of candles from its crown down its back
  const wicks = /** @type {any[]} */ ([]), wax = /** @type {any[]} */ ([]);
  [[1.74, -0.36, 0.42, -0.62], [1.5, -0.47, 0.44, -0.86], [1.24, -0.57, 0.38, -1.08], [1.0, -0.6, 0.3, -1.3]].forEach(([y = 0, z = 0, h = 0.4, tilt = 0], i) => { const r = 0.062 - i * 0.005, c = /** @type {string} */ ([SKY, SUN, LIME, '#a86bff'][i]), one = [dye(at(cyl(r, h, 14), 0, h / 2, 0), '#ffffff', 0.95), dye(at(ball(r * 1.5, 12).scale(1, 0.7, 1), 0, 0, 0), CREAM, 1)]; for (let j = 0; j < 4; j++) one.push(dye(at(new THREE.TorusGeometry(r, 0.016, 6, 16), 0, 0.07 + j * h * 0.22, 0, Math.PI / 2 + 0.45), c, 1)); wax.push(...one.map((q) => q.rotateX(tilt).translate(0, y - HIP, z))); wicks.push([V(0, y - HIP + Math.cos(tilt) * (h + 0.02), z + Math.sin(tilt) * (h + 0.02)), 0.72 - i * 0.07]); });
  k.mesh(fuse(wax), candy, 0, 0, 0, body);
  const flame = () => lathe([[0.001, 0], [0.09, 0.05], [0.115, 0.13], [0.085, 0.26], [0.035, 0.38], [0.001, 0.5]], 12), lights = new THREE.InstancedMesh(flame(), fire, wicks.length + 1), halo = new THREE.InstancedMesh(flame().scale(1.32, 1.2, 1.32).translate(0, -0.03, 0), k.lit('#ff5a1c', 1, { side: THREE.BackSide }), wicks.length + 1), lit = V(), S = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(), W = new THREE.Matrix4(); halo.instanceMatrix = lights.instanceMatrix; lights.frustumCulled = halo.frustumCulled = false; body.add(lights, halo);

  // ---- limbs: soft, thick, banded at the wrist, in champion's boots
  const L1 = 0.47, L2 = 0.47, up = () => dye(limb([[0, -0.04, 0], [0, 0.2, 0.02], [0, L1, 0]], [0.17, 0.215, 0.15], 14, 14), PINK, 1), fore = () => fuse(dye(limb([[0, 0, 0], [0, 0.18, 0], [0, L2, 0]], [0.155, 0.205, 0.13], 14, 14), PINK, 1), dye(at(lathe([[0.15, -0.07], [0.19, -0.045], [0.19, 0.045], [0.15, 0.07]], 20), 0, L2 - 0.1, 0), SUN, 1), dye(at(lathe([[0.17, -0.018], [0.2, 0], [0.17, 0.018]], 20), 0, L2 - 0.1, 0), RED, 1));
  const arms = [-1, 1].map((s) => ({ s, u: k.mesh(up(), candy, 0, 0, 0, body), l: k.mesh(fore(), candy, 0, 0, 0, body), root: V(s * 0.66, 1.2 - HIP, -0.02), pole: V(s * 0.9, -0.55, -0.45), to: V() }));
  const T1 = 0.3, T2 = 0.32, legs = [-1, 1].map((s) => { const foot = k.group(0, 0, 0, all); k.mesh(fuse(dye(at(ball(0.2, 18).scale(0.92, 0.72, 1.35), 0, 0.12, 0.08), GRAPE, 0.75), dye(at(cyl(0.15, 0.2, 18, 0.175), 0, 0.24, -0.02), GRAPE, 1), dye(at(lathe([[0.16, -0.035], [0.205, 0], [0.16, 0.035]], 20), 0, 0.33, -0.02), SUN, 1), dye(at(new THREE.CylinderGeometry(0.17, 0.18, 0.05, 18).scale(1, 1, 1.42), 0, 0.028, 0.08), CREAM, 1), ...[0, 1, 2].map((i) => dye(at(new THREE.CapsuleGeometry(0.016, 0.13, 3, 6).rotateZ(Math.PI / 2), 0, 0.25 - i * 0.045, 0.16 + i * 0.05), SUN, 1))), candy, 0, 0, 0, foot); return { s, foot, u: k.mesh(dye(limb([[0, -0.05, 0], [0, 0.14, 0], [0, T1, 0]], [0.21, 0.21, 0.165], 12, 14), PINK, 1), candy, 0, 0, 0, all), l: k.mesh(dye(limb([[0, 0, 0], [0, 0.15, 0], [0, T2, 0]], [0.165, 0.17, 0.13], 12, 14), PINK, 1), candy, 0, 0, 0, all), hip: V(s * 0.3, 0.66 - HIP, 0), a: V(), b: V(), pole: V(s * 0.35, 0.1, 1) }; });

  // ---- the mallet: held where its grip is wound, its faces foil with a star
  const mallet = k.group(0, 0, 0, body), GRIP = [0, -0.36]; {
    const barrel = cyl(0.33, 0.7, 36), bu = barrel.attributes.uv; const bg = barrel.toNonIndexed(), u = bg.attributes.uv; void bu; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), 1 - (256 + u.getY(i) * 256) / 1024); bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(u.count * 3).fill(1), 3)); bg.rotateX(Math.PI / 2).translate(0, 1.22, 0);
    const rod = [dye(at(cyl(0.052, 1.7, 14), 0, 0.33, 0), '#fff0d2', 1), dye(at(ball(0.1, 14), 0, -0.56, 0), SUN, 1)]; for (let i = 0; i < 9; i++) rod.push(dye(at(new THREE.TorusGeometry(0.054, 0.016, 6, 14), 0, 0.22 + i * 0.075, 0, Math.PI / 2 + 0.4), i % 2 ? RED : '#ff8a3c', 1)); k.mesh(fuse(bg, rod), candy, 0, 0, 0, mallet);
    const caps = [1, -1].flatMap((s) => [dye(at(lathe([[0.001, 0.07], [0.27, 0.06], [0.36, 0.03], [0.385, -0.03], [0.36, -0.09], [0.32, -0.1]], 36), 0, 1.22, s * 0.38, s * Math.PI / 2), SUN, 1), print(slab(poly(Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * TAU + TAU / 4, r = i % 2 ? 0.1 : 0.22; return [Math.cos(q) * r, Math.sin(q) * r, 0.02]; })), 0.05, 0.015, 2, 4), [600, 610, 80, 80], 0.5, 0.5).rotateY(s > 0 ? 0 : Math.PI).translate(0, 1.22, s * 0.465)]); k.mesh(fuse(caps), foil, 0, 0, 0, mallet);
  }
  const hands = GRIP.map((y) => { const h = k.group(0, y, 0, mallet); k.mesh(dye(fist(0.055, 0.075), PINK, 1), candy, 0, 0, 0, h); return h; }), WRIST = 0.2, free = V(), held = V(), fq = new THREE.Quaternion(), hq = new THREE.Quaternion(); const [hr, hl] = hands; body.attach(hl);

  // ---- confetti that never comes down
  const N = 34, bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.012, 0.062), k.mat('#ffffff', { rough: 0.35, side: THREE.DoubleSide }), N), orbit = Array.from({ length: N }, () => [R() * TAU, 0.3 + R() * 2.2, 0.95 + R() * 0.4, 0.5 + R(), R() * 6]); bits.frustumCulled = false; const C = new THREE.Color(); for (let i = 0; i < N; i++) bits.setColorAt(i, C.set(/** @type {string} */ (PARTY[i % 6]))); g.add(bits);

  // rest, wound up, struck, hurt: where the mallet's grip is and how it leans
  const POSE = [[-0.86, 0.5, 0.5, -0.2, 0.1, 0.36], [-0.72, 1.26, 0.0, -0.95, 0.35, 0.42], [-0.1, 0.42, 0.86, 1.55, 0.12, 0.05], [-0.95, 0.32, 0.4, 0.35, 0, 0.75]], w = { c: 0, s: 0, h: 0, r: 0 }; let last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)), e = 1 - Math.exp(-dt * 26); last = t; w.c += (a.charge - w.c) * e; w.s += (a.strike - w.s) * Math.min(1, e * 1.4); w.h += (a.hurt - w.h) * Math.min(1, e * 2); w.r += (a.go - w.r) * e;
    const { c, s, h, r } = w, run = Math.min(1, Math.abs(r)), beat = Math.sin(t * 3.1), hop = Math.abs(Math.sin(t * 13)) * run, sh = Math.sin(t * 46) * h;
    // the drop: it bounces from the knees, coils, throws itself into the blow
    body.position.set(0.05 + s * 0.04 + sh * 0.03, HIP - 0.035 + beat * 0.02 - c * 0.1 - s * 0.1 + hop * 0.12, -c * 0.14 + s * 0.24 - h * 0.12); body.scale.set(1 + c * 0.05 - beat * 0.008 + s * 0.02, 1 - c * 0.06 + beat * 0.012 - h * 0.05, 1 + c * 0.05 - beat * 0.008);
    body.rotation.set(0.05 - c * 0.24 + s * 0.38 - h * 0.34 + run * 0.2, 0.2 - c * 0.5 + s * 0.24 + Math.sin(t * 0.8) * 0.05, 0.07 + Math.sin(t * 1.55) * 0.025 - c * 0.08 + h * 0.16); body.updateMatrix();
    face.look(t, a); brows.position.y = 1.785 - HIP - c * 0.03 + h * 0.05 + (Math.sin(t * 0.6) > 0.9 ? 0.03 : 0); jaw.scale.set(1 + s * 0.08, 1 + s * 0.25 + c * 0.1 + Math.max(0, beat) * 0.06, 1); hat.rotation.set(-0.12 + s * 0.3 - h * 0.35 - c * 0.12, 0, -0.16 + beat * 0.035 + sh * 0.1);
    for (let i = 0; i < 3; i++) { const o = ribs[i]; o.rotation.set(Math.sin(t * 2.6 + i) * 0.16 - s * 0.9 + c * 0.4 - run * 0.3, Math.sin(t * 1.9 + i * 2) * 0.2, Math.sin(t * 2.2 + i * 1.7) * 0.14); } skirt.rotation.set(-s * 0.1 + c * 0.06, Math.sin(t * 1.6) * 0.03, Math.sin(t * 3.1 + 0.8) * 0.03); skirt.scale.setScalar(1 + s * 0.05 + hop * 0.04);
    // the mallet, then the hands on it, then the arms to the hands
    const P = (/** @type {number} */ i) => { const [q = 0, x = 0, y = 0, z = 0] = [POSE[0]?.[i], POSE[1]?.[i], POSE[2]?.[i], POSE[3]?.[i]]; return q + (x - q) * c + (y - q) * s + (z - q) * h; };
    mallet.position.set(P(0), P(1) + beat * 0.025, P(2)); mallet.rotation.set(P(3) + Math.sin(t * 3.1 - 0.5) * 0.05 + r * 0.12, P(4), P(5) + Math.sin(t * 1.55) * 0.03); mallet.updateMatrix();
    const [ar, al] = arms; if (!ar || !al) return;
    for (const [m, hnd, gy] of /** @type {any[]} */ ([[ar, hr, GRIP[0]], [al, hl, GRIP[1]]])) {
      lit.copy(m.root).applyMatrix4(W.copy(mallet.matrix).invert()); const turn = Math.atan2(-lit.x, -lit.z);
      if (m === ar) { hnd.rotation.y = turn; m.to.set(-Math.sin(turn) * WRIST, gy, -Math.cos(turn) * WRIST).applyMatrix4(mallet.matrix); } else {
        // the left fist guards, swings, or closes on the shaft
        const two = Math.min(1, s * 1.5 + c); held.set(0, gy, 0).applyMatrix4(mallet.matrix); hq.setFromEuler(E.set(0, turn, 0)); hq.premultiply(mallet.quaternion); free.set(0.78 - h * 0.1, 0.62 + beat * 0.03 + h * 0.35, 0.56 - r * 0.25 - h * 0.3); fq.setFromEuler(E.set(0.9, -0.5, -0.5 - h * 0.6)); hnd.position.lerpVectors(free, held, two); hnd.quaternion.copy(fq).slerp(hq, two); m.to.set(0, 0, -WRIST).applyQuaternion(hnd.quaternion).add(hnd.position); }
      bend(m.u, m.l, m.root, m.to, m.pole, L1, L2);
    }
    // feet planted apart, the front one driven in as it strikes
    legs.forEach((l) => { const f = l.s > 0 ? 1 : 0, q = t * 13 + (f ? 0 : Math.PI), sw = Math.sin(q), li = Math.max(0, Math.cos(q)); l.foot.position.set(l.s * (0.34 + c * 0.05), li * 0.22 * run + (f ? c * 0.16 : h * 0.1), (f ? 0.2 + c * 0.05 + s * 0.3 : -0.16 - s * 0.14) * (1 - run) + sw * 0.4 * run); l.foot.rotation.set((f ? -c * 0.3 : s * 0.35) - run * sw * 0.5, l.s * 0.3, 0); l.a.copy(l.hip).applyMatrix4(body.matrix); l.b.set(0, 0.3, -0.02).applyEuler(l.foot.rotation).add(l.foot.position); bend(l.u, l.l, l.a, l.b, l.pole, T1, T2); });
    // every flame leans with it and grows as it winds up
    fire.emissiveIntensity = 1.05 + c * 0.5 + s * 0.4; for (let i = 0; i <= wicks.length; i++) { const top = i === wicks.length; let k1 = 1.05; if (top) { hat.updateMatrix(); lit.set(0, 0.74, 0).applyMatrix4(hat.matrix); } else { const [p, z] = wicks[i]; lit.copy(p); k1 = z; } k1 *= (1 + c * 0.6 + s * 0.7 - h * 0.5) * (1 + Math.sin(t * 15 + i * 2.3) * 0.1); lights.setMatrixAt(i, W.compose(lit, Q.setFromEuler(E.set(-body.rotation.x - 0.12 - run * 0.7 + s * 0.3, 0, -body.rotation.z + Math.sin(t * 9 + i * 2) * 0.1)), S.set(k1, k1 * (1.05 + Math.sin(t * 21 + i) * 0.14), k1))); } lights.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < N; i++) { const [q = 0, y = 0, d = 1, v = 1, o = 0] = orbit[i] ?? [], z = q + t * v * 0.5; lit.set(Math.cos(z) * d * (1 + s * 0.3), 0.25 + ((y + t * 0.12 * v) % 2.3), Math.sin(z) * d * (1 + s * 0.3)); const kk = 0.75 + c * 0.45; bits.setMatrixAt(i, W.compose(lit, Q.setFromEuler(E.set(t * v * 2.2 + o, t * v + o, o)), S.set(kk, kk, kk))); } bits.instanceMatrix.needsUpdate = true;
  } };
}
