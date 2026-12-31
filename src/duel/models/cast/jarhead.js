// Jarhead: the blue one, off his keyboard and in the air. A smooth ball of dithered pixels with a crest of crystal, two arms of
// his own, a pointer as long as he is in his right fist, and the keys of his keyboard worn round him as a belt of armour.
import { THREE, TAU, rbox, cyl, tor, ball, poly, slab, fuse, limb, shard, sculpt, sd } from '../kit.js';
import { at, dye, print, sheet, word, pad, MONO } from '../print.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], RAMP = ['#1420b8', '#1b34ee', '#1f57ff', '#1f86ff', '#27a5ff', '#5fd0ff'], KEY = '#1d2a46', SKIN = '#2a72ff';
const CAPS = ['J', 'A', 'R', 'H', 'E', 'A', 'D', 'esc', 'type', 'click', 'press', 'done', 'yes', 'fn'], cell = (/** @type {number} */ i) => [(i % 4) * 256, Math.floor(i / 4) * 192, 256, 192], NAME = [512, 576, 512, 192];

/** His skin, unrolled: light falls from over his left eye and breaks into dots on the way down. */
function pelt(/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) {
  const im = c.createImageData(W, H), rgb = RAMP.map((h) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16)));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = ((x + 0.5) / W) * TAU, q = ((y + 0.5) / H) * Math.PI, X = -Math.cos(p) * Math.sin(q), Y = Math.cos(q), Z = Math.sin(p) * Math.sin(q), l = Math.max(X * -0.42 + Y * 0.74 + Z * 0.5, (X * 0.5 + Y * 0.6 - Z * 0.6) * 0.86) * 0.54 + 0.36 + Math.sin(X * 5 + Y * 3) * Math.sin(Z * 4 - Y * 5) * 0.05;
    const v = Math.max(0, Math.min(RAMP.length - 1.001, l * (RAMP.length - 1))), i = Math.floor(v); im.data.set([...(rgb[v - i > ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16 ? i + 1 : i] ?? []), 255], (y * W + x) * 4);
  }
  c.putImageData(im, 0, 0);
}
/** A key with its legend on the face that looks along +z. */
function cap(/** @type {number} */ i, w = 0.3, h = 0.27, tone = KEY) {
  const q = rbox(w, h, 0.2, 0.05, 2), p = q.attributes.position; for (let j = 0; j < p.count; j++) if (p.getZ(j) > 0) { p.setX(j, p.getX(j) * 0.82); p.setY(j, p.getY(j) * 0.82); }
  return [dye(q, tone, 0.8), at(print(new THREE.PlaneGeometry(w * 0.68, h * 0.68), cell(i), w * 0.68, h * 0.68), 0, 0, 0.102)];
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void, hover: number }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 1.1, 0, g), R = 0.86, VC = { vertexColors: true };
  const map = sheet(k, (/** @type {any} */ c) => { CAPS.forEach((s, i) => { const [x = 0, y = 0] = cell(i), y0 = i === 12; pad(c, x, y, 256, 192, 0, y0 ? '#1fc4f4' : i < 7 ? KEY : '#33405c'); word(c, s, x + 128, y + (s.length > 1 ? 118 : 148), s.length > 1 ? (s.length > 4 ? 74 : 84) : 148, y0 ? '#04131f' : '#eaf6ff', 800, 'center'); }); pad(c, 512, 576, 512, 192, 0, '#0f1830'); word(c, 'Jarhead', 768, 666, 100, '#ffffff', 800, 'center'); word(c, 'listening', 768, 730, 52, '#5fe6ff', 600, 'center', MONO); });
  const pelts = k.tex(224, 112, pelt, { pixel: true }), jelly = k.mat('#ffffff', { map: pelts, rough: 0.24, coat: 0.6 }), flesh = k.mat('#ffffff', { ...VC, rough: 0.26, coat: 0.6 }), keys = k.mat('#ffffff', { ...VC, map, rough: 0.36, coat: 0.5 }), ink = k.mat('#070a16', { rough: 0.08, coat: 1 }), ice = k.crystal('#38bdff', { glow: 0.5 }), glow = k.energy('#3fd4ff', 1.15), lamp = k.lit('#ffffff', 0.98);
  const put = (/** @type {any} */ m, /** @type {any} */ parent, /** @type {any[]} */ ...gs) => k.mesh(fuse(...gs), m, 0, 0, 0, parent);

  // ---- him
  const him = k.group(0, 0, 0, all), ballG = new THREE.SphereGeometry(R, 64, 44); { const p = ballG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R, w = 1 + 0.05 * (1 - y) * (1 - y * y); p.setXYZ(i, p.getX(i) * w, p.getY(i) * 1.02, p.getZ(i) * w); } ballG.computeVertexNormals(); }
  k.mesh(ballG, jelly, 0, 0, 0, him);
  // the crest: what he hears with, blown back
  const crest = k.group(0, 0.74, -0.02, him); put(ice, crest, ...[[0, 0.04, 1.08, -0.86, 0, 0.17], [-0.2, 0, 0.82, -0.8, 0.42, 0.14], [0.2, 0, 0.84, -0.86, -0.4, 0.14], [0.02, -0.12, 0.84, -1.3, 0.05, 0.15], [-0.22, -0.16, 0.6, -1.36, 0.4, 0.12], [0.24, -0.16, 0.6, -1.36, -0.4, 0.12], [0.02, 0.05, 0.42, -0.36, 0.1, 0.09]].map(([x = 0, y = 0, h = 0.5, rx = 0, rz = 0, r = 0.1]) => at(shard(r, h, 6), x, y, 0, rx, 0, rz)));
  // the face: tall black eyes with a star in each, brows that mean it, half a grin
  const on = (/** @type {number} */ a, /** @type {number} */ e, r = R) => { const o = k.group(Math.sin(a) * Math.cos(e) * r * 1.03, Math.sin(e) * r * 1.02, Math.cos(a) * Math.cos(e) * r * 1.03, him); o.rotation.set(-e, a, 0, 'YXZ'); return o; };
  const star = poly(Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.022 : 0.075, q = (i / 8) * TAU; return [Math.sin(q) * r, Math.cos(q) * r]; }));
  const sight = [-1, 1].map((s) => { const e = on(s * 0.34 - 0.04, 0.13, R * 0.985); k.mesh(ball(1, 24).scale(0.125, 0.205, 0.07), ink, 0, 0, 0, e); const l = put(lamp, e, slab(star, 0.012, 0).translate(-0.03, 0.085, 0.066), at(ball(0.02, 8).scale(1, 1, 0.4), 0.042, -0.09, 0.062)); l.castShadow = false; return e; });
  const brows = [-1, 1].map((s) => { const e = on(s * 0.36 - 0.04, 0.42, R * 0.99); put(flesh, e, dye(limb([[-0.15, 0, 0], [0, 0.035, 0.025], [0.15, 0, 0]], [0.025, 0.062, 0.025], 14, 8), '#0a1170', 1)); return e; });
  const mouth = on(-0.03, -0.2, R * 1.0), lip = poly([[-0.2, 0.05, 0.03], [0.2, 0.07, 0.03], [0.13, -0.09, 0.08], [-0.05, -0.12, 0.1]]); k.mesh(slab(lip, 0.05, 0.012, 2, 8), ink, 0, 0, 0, mouth); put(flesh, mouth, dye(at(ball(1, 14).scale(0.085, 0.04, 0.02), 0.02, -0.062, 0.02), '#ff6f7d', 1), dye(at(rbox(0.28, 0.04, 0.02, 0.01, 1), 0, 0.034, 0.018, 0, 0, 0.05), '#ffffff', 1));

  // ---- the belt: his own name in keys, and what he does with them
  const belt = k.group(0, -0.36, 0, all), orbit = k.group(0, 0, 0, belt), N = CAPS.length; belt.rotation.set(0.14, 0, -0.16);
  put(keys, orbit, ...CAPS.flatMap((_, i) => { const q = (i / N) * TAU; return cap(i, 0.37, 0.32, i === 12 ? '#149fd0' : i < 7 ? KEY : '#33405c').map((o) => o.rotateX(0.24).translate(0, 0, R * 1.085).rotateY(q)); }));
  put(glow, orbit, at(tor(R * 1.0, 0.03, 72), 0, 0.15, 0, Math.PI / 2), at(tor(R * 0.93, 0.03, 72), 0, -0.17, 0, Math.PI / 2)).castShadow = false;

  // ---- on his back: the voice he answers to
  const pack = k.group(0, 0.2, -0.8, him); pack.rotation.set(0.24, Math.PI, 0, 'YXZ'); pack.rotation.set(0.24, 0, 0); put(keys, pack, dye(at(rbox(0.86, 0.6, 0.2, 0.1, 3), 0, 0.04, 0), KEY, 0.8), dye(at(rbox(0.74, 0.3, 0.04, 0.02, 2), 0, 0.14, -0.1), '#0a1022', 1), at(print(new THREE.PlaneGeometry(0.46, 0.17), NAME, 0.46, 0.17), 0, -0.13, -0.104, 0, Math.PI));
  const BN = 9, bars = new THREE.InstancedMesh(rbox(0.045, 0.22, 0.03, 0.012, 1), k.lit('#5fe6ff', 1.1), BN), M = new THREE.Object3D(); bars.frustumCulled = false; pack.add(bars);

  // ---- hands. Each is made round a rod that stands on y, its arm coming from behind (-z); the fingers close over the front
  const FN = [-0.146, -0.05, 0.05, 0.146], on2 = (/** @type {number} */ q, /** @type {number} */ r) => [Math.cos(q) * r, Math.sin(q) * r], DEG = Math.PI / 180;
  const way = (/** @type {number} */ s, /** @type {number[]} */ qs, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ x, /** @type {number} */ Y, /** @type {number} */ z, /** @type {number} */ w) => { let d = 9; for (let i = 1; i < qs.length; i++) { const [ax = 0, az = 0] = on2((qs[i - 1] ?? 0) * DEG, r), [bx = 0, bz = 0] = on2((qs[i] ?? 0) * DEG, r); d = Math.min(d, sd.bone(x, Y, z, ax * s, y, az, bx * s, y, bz, w, w)); } return d; };
  const palm = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => sd.join(sd.box(x, y, z, 0, 0, -0.15, 0.12, 0.17, 0.08, 0.075), sd.bone(x, y, z, 0, 0, -0.2, 0, 0, -0.34, 0.12, 0.105), 0.09);
  const grip = (/** @type {number} */ s) => (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { let d = palm(x, y, z); FN.forEach((f) => { d = sd.join(d, way(s, [205, 170, 125, 80, 40], f, 0.142, x, y, z, 0.058), 0.022); }); return sd.join(d, sd.join(way(s, [-60, -10, 35], 0.16, 0.16, x, y, z, 0.06), sd.bone(x, y, z, s * 0.13, 0.17, 0.09, s * 0.02, 0.13, 0.2, 0.06, 0.05), 0.03), 0.03); };
  const point = (/** @type {number} */ s) => (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { let d = palm(x, y, z); d = sd.join(d, sd.box(x, y, z, 0, -0.04, 0.0, 0.1, 0.13, 0.1, 0.07), 0.05); FN.slice(0, 3).forEach((f) => { d = sd.join(d, way(s, [190, 150, 100, 50], f, 0.13, x, y, z, 0.058), 0.022); }); d = sd.join(d, sd.bone(x, y, z, 0, 0.13, -0.1, s * 0.01, 0.15, 0.4, 0.068, 0.054), 0.03); return sd.join(d, sd.bone(x, y, z, s * 0.12, 0.08, -0.08, s * 0.2, 0.27, 0.06, 0.06, 0.05), 0.04); };
  const tone = (/** @type {number} */ _x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ _n, /** @type {number} */ ny) => (z < -0.27 ? '#1b34ee' : ny > 0.45 ? '#46b6ff' : ny < -0.5 ? '#1d3df2' : SKIN);
  const cuff = () => [dye(at(cyl(0.13, 0.13, 20, 0.165), 0, 0, -0.33, Math.PI / 2), KEY, 0.9), dye(at(tor(0.16, 0.022, 26), 0, 0, -0.27), '#5fe6ff', 1), dye(at(tor(0.13, 0.022, 26), 0, 0, -0.39), '#5fe6ff', 1)];
  const arms = [-1, 1].map((s) => {
    const a = k.group(s * 0.8, -0.02, 0.12, all), h = k.group(s * 0.5, s < 0 ? -0.02 : 0.04, 0.42, a); h.rotation.order = 'YXZ';
    put(flesh, a, dye(limb([[-s * 0.14, 0, 0], [s * 0.2, -0.17, -0.14], [s * 0.45, -0.17, -0.15], [s * 0.5, s < 0 ? -0.03 : 0.03, 0.12]], [0.15, 0.13, 0.115, 0.1], 24, 12), SKIN, 0.8)); put(flesh, h, sculpt([-0.29, -0.3, -0.4], [0.29, 0.36, s < 0 ? 0.28 : 0.52], 0.035, s < 0 ? grip(1) : point(-1), tone), ...cuff()); return { a, h };
  });

  // ---- the pointer, held by its shaft
  const sword = k.group(0, 0, 0, arms[0]?.h), blade = [[0, 1.98, 0.03], [0.5, 0.78, 0.06], [0.155, 0.9, 0.03], [0.155, 0.4, 0.03], [-0.155, 0.4, 0.03], [-0.155, 0.9, 0.03], [-0.5, 0.78, 0.06]], small = blade.map(([x = 0, y = 0, r = 0]) => [x * 0.76, y > 1.5 ? y - 0.17 : y > 0.85 ? y + 0.045 : y > 0.6 ? y + 0.06 : y + 0.06, r]);
  put(k.foil('#eaf4ff', { rough: 0.16, metal: 0.55 }), sword, slab(poly(small), 0.17, 0.05, 3, 6)); put(keys, sword, dye(slab(poly(blade), 0.1, 0.04, 2, 6), '#0a1022', 1), dye(at(cyl(0.066, 0.9, 14), 0, 0.05, 0), '#0f1830', 1), ...[-0.3, -0.24, 0.24, 0.3].map((y) => dye(at(tor(0.068, 0.016, 16), 0, y, 0, Math.PI / 2), '#5fe6ff', 1)), dye(at(rbox(0.42, 0.1, 0.17, 0.04, 2), 0, 0.4, 0), KEY, 1), ...cap(12, 0.25, 0.22, '#149fd0').map((o) => at(o, 0, -0.45, 0, Math.PI / 2)));
  const edge = put(glow, sword, slab(poly(blade.map(([x = 0, y = 0, r = 0]) => [x * 1.09, y > 1.5 ? y + 0.06 : y > 0.7 ? y - 0.03 : y, r])), 0.045, 0.02, 1, 6)); edge.castShadow = false;

  // ---- the pixels he sheds
  const PN = 34, bits = new THREE.InstancedMesh(rbox(0.1, 0.1, 0.1, 0.018, 1), k.mat('#ffffff', { rough: 0.25, coat: 0.6 }), PN), C = new THREE.Color(); bits.frustumCulled = false; bits.castShadow = true; g.add(bits); for (let i = 0; i < PN; i++) bits.setColorAt(i, C.set(RAMP[1 + (i % 5)] ?? SKIN));

  return { g, hover: 0.42, tick(t, a) {
    const c = a.charge, s = a.strike, h = a.hurt, go = a.go ?? 0, br = Math.sin(t * 1.9), sh = Math.sin(t * 40) * h;
    all.position.set(sh * 0.04, 1.1 + Math.sin(t * 1.4) * 0.05 - c * 0.1, s * 0.3 - c * 0.14); all.rotation.set(-0.04 - c * 0.2 + s * 0.42 - h * 0.36 + go * 0.3, 0.16 - c * 0.45 + s * 0.5, 0.1 + Math.sin(t * 1.1) * 0.03 + c * 0.08 - s * 0.2 + sh * 0.08);
    him.scale.set(1 + br * 0.012 + c * 0.05 - s * 0.05, 1 - br * 0.014 - c * 0.08 + s * 0.06 - h * 0.1, 1 + br * 0.012 + c * 0.03 + s * 0.05); orbit.rotation.y = 0.35 + t * 0.12 + c * 0.5; belt.scale.setScalar(1 + c * 0.05 + h * 0.05); crest.rotation.set(-c * 0.24 - go * 0.2 + s * 0.12 + br * 0.03, 0, Math.sin(t * 1.3) * 0.05);
    const wink = Math.pow(Math.max(0, Math.sin(t * 0.85 + 1)), 110), lid = Math.max(0.08, 1 - wink - h * 0.8 - c * 0.18); for (const e of sight) e.scale.set(1 + h * 0.25, lid, 1); brows.forEach((e, i) => { const q = i ? 1 : -1; e.rotation.z = q * (0.32 + c * 0.24 + s * 0.2 - h * 0.75); }); mouth.scale.set(0.9 + s * 0.3 - h * 0.3, 0.7 + s * 0.8 + c * 0.1 - h * 0.35, 1); mouth.rotation.z = 0.08;
    // the sword arm: carried up and out, drawn back over the shoulder, brought down
    const [r, l] = arms; if (r && l) { r.a.rotation.set(-0.12 + br * 0.04 - c * 0.85 + s * 1.05 + h * 0.3, 0.1 + c * 0.3 - s * 0.62, -0.12 + c * 0.25 - s * 0.2); r.h.rotation.set(0.42 - c * 0.75 + s * 0.85 + br * 0.03, -0.2 - s * 0.2, 0.44 - c * 0.1 - s * 0.5); l.a.rotation.set(0.05 - br * 0.05 - c * 0.35 - s * 0.1 + h * 0.4, -0.35 + c * 0.7 + s * 1.0, 0.1 + c * 0.35 - h * 0.4); l.h.rotation.set(-0.1 - c * 0.5, -0.2 + s * 0.3, -0.1); }
    ice.emissiveIntensity = 0.45 + c * 0.9 + s * 0.6; glow.emissiveIntensity = 1.0 + br * 0.12 + c * 1.0 + s * 0.8 - h * 0.6;
    for (let i = 0; i < BN; i++) { const v = 0.12 + (0.35 + c * 0.5 + s * 0.4) * Math.abs(Math.sin(t * (2.4 + c * 5) + i * 1.3) * Math.cos(t * 1.3 + i * 0.7)) * (1 - Math.abs(i - 4) * 0.12); M.position.set((i - 4) * 0.074, 0.14, -0.125); M.rotation.set(0, 0, 0); M.scale.set(1, Math.max(0.12, v * 1.7), 1); M.updateMatrix(); bars.setMatrixAt(i, M.matrix); } bars.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < PN; i++) { const p = (t * (0.13 + go * 0.2) + i / PN) % 1, q = i * 2.4 + p * 1.6, w = 0.62 * (1 - p) + 0.1, e = Math.floor(p * 26) / 26; M.position.set(Math.cos(q) * w + 0.1 * Math.sin(t + i), 0.48 - e * 0.55, -0.1 + Math.sin(q) * w * 0.8 - e * e * (0.75 + go * 1.2)); M.rotation.set(0, 0, 0); M.scale.setScalar(Math.max(0.001, (1 - p) * Math.min(1, p * 6) * (1.35 - (i % 3) * 0.3))); M.updateMatrix(); bits.setMatrixAt(i, M.matrix); } bits.instanceMatrix.needsUpdate = true;
  } };
}
