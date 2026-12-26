// The cup on its steps: laurels, numbered team tokens, a judge's pin hopping five tables, the status matrix on the back
import { THREE, TAU, FACE, rbox, cyl, ball, tor, tube, poly, slab, lathe, rng, fuse, sm } from '../kit.js';

const MONO = '"Katagami Mono", Menlo, monospace';
const S = 1024;
/** Turn a solid, then move it. */
const at = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); return geo.translate(x, y, z); };
/** Dye a solid one colour, darker towards its foot. Its uv sits on the sheet's blank corner, so it can join printed parts. */
function dye(geo, hex, foot = 0.8) {
  const p = geo.attributes.position.array, n = p.length / 3, q = new THREE.Color(hex), c = new Float32Array(p.length); let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < p.length; i += 3) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }
  const d = (1 - foot) / (hi - lo || 1), e = foot - lo * d;
  for (let i = 0; i < p.length; i += 3) { const s = e + p[i + 1] * d; c[i] = q.r * s; c[i + 1] = q.g * s; c[i + 2] = q.b * s; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(4 / S), 2));
  return geo;
}
/** Print the sheet's rectangle [x, y, w, h] (pixels) over a solid's front, `gw` by `gh`. */
function print(geo, [x, y, w, h], gw, gh) {
  const p = geo.attributes.position, n = p.count, u = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { u[i * 2] = (x + (p.getX(i) / gw + 0.5) * w) / S; u[i * 2 + 1] = 1 - (y + (0.5 - p.getY(i) / gh) * h) / S; }
  geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  return geo;
}
const decal = (w, h, r) => print(new THREE.PlaneGeometry(w, h), r, w, h);
/** One line of type. */
function word(c, s, x, y, px, fill, weight = 700, align = 'left', face = FACE) { c.font = `${weight} ${px}px ${face}`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, x, y); }
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

const TOKEN = (i) => [(i % 8) * 128, Math.floor(i / 8) * 128, 128, 128], NUMS = [65, 13, 28, 50, 45, 4, 69, 57, 49, 8, 46, 21, 53, 51, 19, 32], ORG = '#f2691c', RUST = '#a83a10', COAL = '#2e2b28', CREAM = '#ffe9cf', OLIVE = '#2c2a14', GOLD = '#ffac24';
const tone = (i) => (i < 5 ? ORG : i < 8 ? RUST : i < 13 ? COAL : CREAM);
// what is printed: sixteen tokens, the three step fronts, the matrix's header, five tables, the engraved plate
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  NUMS.forEach((n, i) => { const [x, y] = TOKEN(i); c.fillStyle = tone(i); c.fillRect(x, y, 128, 128); c.strokeStyle = i > 12 ? 'rgba(168,58,16,.6)' : 'rgba(255,235,210,.5)'; c.lineWidth = 4; c.beginPath(); c.arc(x + 64, y + 64, 50, 0, TAU); c.stroke(); word(c, String(n), x + 64, y + 86, 60, i > 12 ? RUST : CREAM, 900, 'center'); });
  [['1', '3 points', '#e98a00', '#fff6dc'], ['2', '2 points', '#8f8a7a', '#ffffff'], ['3', '1 point', '#b0561c', '#fff0e0']].forEach(([n, s, bg, fg], i) => { const x = i * 320; const q = c.createLinearGradient(x, 256, x, 512); q.addColorStop(0, bg); q.addColorStop(1, '#3a2a08'); c.fillStyle = q; c.fillRect(x, 256, 320, 256); c.strokeStyle = 'rgba(255,240,200,.6)'; c.lineWidth = 5; c.strokeRect(x + 14, 270, 292, 228); word(c, n, x + 160, 420, 170, fg, 900, 'center'); word(c, s, x + 160, 474, 36, fg, 700, 'center'); });
  c.fillStyle = '#1c1a0e'; c.fillRect(0, 512, 1024, 110); word(c, 'Status matrix', 30, 586, 58, '#ffffff', 800); word(c, 'brighter with each review', 994, 584, 36, '#ff9a5c', 600, 'right');
  for (let i = 0; i < 5; i++) { const x = i * 160; box(c, x, 630, 160, 160, 0, '#fff3dc'); c.strokeStyle = ORG; c.lineWidth = 8; c.strokeRect(x + 10, 640, 140, 140); word(c, String(41 + i), x + 80, 738, 74, '#3a2a08', 900, 'center'); word(c, 'table', x + 80, 672, 22, ORG, 700, 'center', MONO); }
  c.fillStyle = '#8a5a08'; c.fillRect(0, 800, 640, 150); c.strokeStyle = '#ffe08a'; c.lineWidth = 5; c.strokeRect(12, 812, 616, 126); word(c, 'TOP THREE', 320, 878, 66, '#fff0b8', 900, 'center'); word(c, 'ranked by average', 320, 920, 32, '#ffe08a', 600, 'center');
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; }, HP = Math.PI / 2, R = rng(31), O = new THREE.Object3D(), C = new THREE.Color();
  const gloss = skin(k.mat('#ffffff', { ...on, rough: 0.2, coat: 1 })), matte = skin(k.mat('#ffffff', { ...on, rough: 0.6 })), gold = k.mat('#ffb12e', { rough: 0.16, metal: 0.92, coat: 0.7, glow: 0.12, emissive: '#ff7a00' }), trim = k.mat('#ffffff', { vertexColors: true, rough: 0.25, metal: 0.9 }), lit = k.lit('#ffffff', 1.15, { ...on, map: sheet });
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  // the steps: lacquered boxes with carpet, gold lips, a printed front each
  const STEP = [[0, 0.82, 1.0], [-0.98, 0.56, 0.92], [0.98, 0.4, 0.92]];
  put(g, gloss, ...STEP.map(([x, h, w]) => dye(at(rbox(w, h - 0.02, 0.98, 0.05, 3), x, h / 2 + 0.03, 0), OLIVE, 0.6)), dye(at(rbox(3.06, 0.08, 1.16, 0.03, 2), 0, 0.04, 0), '#1a190c'), ...STEP.map(([x, h, w], i) => at(decal(Math.min(w * 0.78, h * 1.34), Math.min(0.62, h * 0.82), [320 * i, 256, 320, 256]), x, h / 2 + 0.02, 0.4915)));
  put(g, matte, ...STEP.map(([x, h, w]) => dye(at(rbox(w - 0.1, 0.03, 0.88, 0.012, 1), x, h + 0.035, 0), '#b3261a', 1)), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => dye(at(rbox(0.014, 0.03, 0.6, 0.005, 1), s * 1.442, (s < 0 ? 0.2 : 0.14) + i * 0.09, 0), '#12110a'))));
  put(g, trim, ...STEP.flatMap(([x, h, w]) => [0.5, -0.5].map((z) => dye(at(rbox(w + 0.03, 0.05, 0.05, 0.018, 2), x, h + 0.02, z * 0.98), GOLD))), ...STEP.flatMap(([x, h, w]) => [-1, 1].map((s) => dye(at(rbox(0.045, 0.05, 1.0, 0.018, 2), x + s * w * 0.5, h + 0.02, 0), GOLD))), dye(at(rbox(3.08, 0.02, 1.18, 0.008, 1), 0, 0.075, 0), GOLD));
  // the cup: black plinth and plate, fluted bowl, rolled lip, scrolled handles
  const cup = k.group(0, 0.87, 0, g);
  put(cup, gloss, dye(at(rbox(0.78, 0.1, 0.66, 0.035, 3), 0, 0.05, 0), '#1a190c'), dye(at(rbox(0.64, 0.17, 0.52, 0.03, 3), 0, 0.17, 0), '#26240f', 0.7), ...[0, 1].map((i) => at(decal(0.5, 0.117, [0, 800, 640, 150]), 0, 0, 0.2615).rotateY(i * Math.PI).translate(0, 0.17, 0)));
  const bowl = lathe([[0, 0.25], [0.27, 0.25], [0.28, 0.28], [0.22, 0.31], [0.12, 0.36], [0.075, 0.42], [0.115, 0.46], [0.115, 0.485], [0.07, 0.53], [0.09, 0.58], [0.2, 0.63], [0.33, 0.72], [0.43, 0.86], [0.485, 1.02], [0.505, 1.06], [0.515, 1.1], [0.505, 1.13], [0.53, 1.26], [0.56, 1.38], [0.605, 1.42], [0.61, 1.45], [0.585, 1.465], [0.55, 1.44], [0.5, 1.2], [0.4, 0.86], [0, 0.72]], 96), bp = bowl.attributes.position;
  for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z); if (y > 0.59 && y < 1.03 && r > 0.1) { const s = 1 + Math.abs(Math.cos(Math.atan2(z, x) * 9)) * 0.1 * sm(0.59, 0.68, y) * sm(1.04, 0.96, y); bp.setX(i, x * s); bp.setZ(i, z * s); } } bowl.computeVertexNormals();
  const star = (r) => poly(Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * 0.44 : r, a = (i / 10) * TAU + HP; return [Math.cos(a) * q, Math.sin(a) * q]; }));
  const handles = [-1, 1].flatMap((s) => [tube([[s * 0.52, 1.27, 0], [s * 0.72, 1.4, 0], [s * 0.96, 1.34, 0], [s * 1.0, 1.1, 0], [s * 0.84, 0.88, 0], [s * 0.6, 0.76, 0], [s * 0.38, 0.76, 0]], 0.052, 44), at(tor(0.07, 0.032, 24), s * 0.99, 1.36, 0), at(ball(0.05, 16), s * 0.99, 1.36, 0), at(ball(0.062, 16), s * 0.4, 0.76, 0)]);
  const strip = (q) => { q.deleteAttribute('uv'); return q; }; k.mesh(fuse(...[bowl, ...handles, ...[0, 1].map((i) => at(slab(star(0.17), 0.08, 0.02, 3), 0, 1.25, 0.535, -0.1).rotateY(i * Math.PI)), ...Array.from({ length: 24 }, (_, i) => at(ball(0.02, 8), Math.cos((i / 24) * TAU) * 0.516, 1.095, Math.sin((i / 24) * TAU) * 0.516))].map(strip)), gold, 0, 0, 0, cup);
  // laurels rising either side
  const leafS = new THREE.Shape(); leafS.moveTo(0, 0); leafS.quadraticCurveTo(0.075, 0.1, 0, 0.27); leafS.quadraticCurveTo(-0.075, 0.1, 0, 0); const leaf = dye(slab(leafS, 0.03, 0.012, 2, 8, -0.006), '#ffffff', 0.7), NL = 13, laurel = [-1, 1].map((s) => { const p = k.group(s * 0.08, 0.98, -0.26, g), o = new THREE.InstancedMesh(leaf, trim, NL * 2); for (let i = 0; i < NL * 2; i++) { const n = Math.floor(i / 2) / (NL - 1), a = -HP + 0.3 + n * 2.25, x = Math.cos(a) * 1.02, y = 0.86 + Math.sin(a) * 0.98, in1 = i % 2 ? 1 : -1; O.position.set(s * x, y, in1 * 0.02); O.rotation.set(in1 * 0.25, 0, s * (a + in1 * 0.62)); O.scale.setScalar(1.12 - n * 0.35); O.updateMatrix(); o.setMatrixAt(i, O.matrix); o.setColorAt(i, C.set(i % 2 ? '#7f9a2c' : '#a9b93a')); } o.castShadow = true; p.add(o); put(p, trim, dye(tube(Array.from({ length: 12 }, (_, i) => { const a = -HP + 0.2 + (i / 11) * 2.35; return [s * Math.cos(a) * 1.02, 0.86 + Math.sin(a) * 0.98, 0]; }), 0.018, 30), '#8a6a1c')); return p; });
  // tokens: heaps by the steps, their numbers up
  const coin = (i, r, x, y, z, rx, ry, rz) => { const n = i % 16; return [dye(cyl(r, 0.07, 30).rotateX(HP), tone(n), 0.7), dye(tor(r - 0.006, 0.022, 30), tone(n), 0.8), ...[0, 1].map((s) => at(print(new THREE.CircleGeometry(r * 0.9, 28), TOKEN(n), r * 1.9, r * 1.9), 0, 0, 0.0365).rotateY(s * Math.PI))].map((q) => at(q, x, y, z, rx, ry, rz)); };
  const heap = [[0, 0.24, -1.2, 0.86, 0.16, -0.32, 0.3, 0], [1, 0.19, -0.78, 0.8, -0.14, -0.3, 0.15, 0.3], [9, 0.16, -1.02, 0.775, 0.3, -0.5, -0.2, 0.2], [13, 0.12, -0.72, 0.735, 0.22, -0.5, 0, -0.3], [2, 0.21, 1.22, 0.65, 0.12, -0.34, -0.3, 0], [8, 0.18, 0.86, 0.62, -0.12, -0.3, 0.1, -0.2], [3, 0.15, 1.0, 0.6, 0.3, -0.5, 0.2, 0.15], [14, 0.11, 1.32, 0.56, 0.32, -0.6, -0.3, 0], [10, 0.17, -1.2, 0.75, -0.3, -0.25, 0.5, 0.4], [4, 0.17, 1.24, 0.6, -0.3, -0.2, -0.5, -0.4], [5, 0.13, -1.3, 0.72, 0.38, -0.9, 0.2, 0.5], [6, 0.13, 0.74, 0.55, 0.3, -0.7, 0, 0]];
  const l = put(g, gloss, ...heap.slice(0, 4).concat(heap.slice(8, 9), heap.slice(10, 11)).flatMap(([i, r, ...q]) => coin(i, r, ...q))), r = put(g, gloss, ...heap.slice(4, 8).concat(heap.slice(9, 10), heap.slice(11)).flatMap(([i, r2, ...q]) => coin(i, r2, ...q)));
  // the judge's round: five tables on a strip in front, and the pin that visits them
  put(g, matte, dye(at(rbox(1.98, 0.05, 0.42, 0.02, 2), 0, 0.026, 0.86), '#1a190c'), ...[0, 1, 2, 3, 4].map((i) => at(decal(0.34, 0.34, [i * 160, 630, 160, 160]), -0.76 + i * 0.38, 0.0525, 0.86, -HP)));
  const pin = k.group(0, 0, 0.86, g); put(pin, gloss, dye(lathe([[0, 0], [0.035, 0.08], [0.1, 0.2], [0.125, 0.29], [0.1, 0.375], [0.05, 0.41], [0, 0.415]], 28), '#ffffff', 0.7), dye(at(ball(0.055, 16), 0, 0.29, 0.085), ORG), dye(at(ball(0.055, 16), 0, 0.29, -0.085), ORG));
  // the back: every team a dot, gray till judged
  put(g, gloss, dye(at(rbox(2.86, 0.52, 0.07, 0.04, 3), 0, 0.36, -0.54), '#1c1a0e')); put(g, matte, at(decal(1.6, 0.13, [0, 520, 1024, 84]), 0.55, 0.53, -0.5765, 0, Math.PI)); put(g, trim, ...[-1, 1].flatMap((s) => [0.16, 0.56].map((y) => dye(at(cyl(0.022, 0.02, 6), s * 1.37, y, -0.576, HP), GOLD))));
  const NX = 24, ND = NX * 4, dots = new THREE.InstancedMesh(dye(at(cyl(0.036, 0.02, 14), 0, 0, 0, HP), '#ffffff', 1), lit, ND), seen = Array.from({ length: ND }, () => R()); dots.frustumCulled = false; for (let i = 0; i < ND; i++) { O.position.set(1.265 - (i % NX) * 0.11, 0.425 - Math.floor(i / NX) * 0.083, -0.58); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); dots.setMatrixAt(i, O.matrix); dots.setColorAt(i, C.set('#5c594c')); } g.add(dots);
  const GRAY = new THREE.Color('#5c594c'), SEEN = ['#7a3413', '#b84a12', '#ff6a1a', '#ffb070'].map((h) => new THREE.Color(h));
  // tokens tossed out of the cup
  const NT = 9, toss = [0, 1, 2].map((n) => { const o = new THREE.InstancedMesh(fuse(...coin([0, 9, 13][n], 0.115, 0, 0, 0, 0, 0, 0)), gloss, NT / 3); o.frustumCulled = false; o.castShadow = true; g.add(o); return o; });
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 58), beat = Math.max(0, Math.sin(t * 1.6));
    cup.position.set(j * 0.03, 0.87 + beat * 0.025 + a.charge * 0.2 + a.strike * 0.12, a.strike * 0.3); cup.rotation.set(a.strike * 0.5 + a.go * 0.08 - a.charge * 0.08, Math.sin(t * 0.7) * 0.32 + a.charge * 5.2, Math.sin(t * 1.3) * 0.015 + j * 0.12); gold.emissiveIntensity = 0.12 + a.charge * 0.3;
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; laurel[i].rotation.set(-0.06, 0, -s * (0.02 + Math.sin(t * 1.1) * 0.02 + a.charge * 0.12 - a.strike * 0.1 + a.hurt * 0.12)); laurel[i].scale.setScalar(1 + a.charge * 0.05); }
    l.position.y = a.charge * 0.1 + Math.abs(j) * 0.06; r.position.y = a.charge * 0.13 + Math.abs(j) * 0.05; l.rotation.z = j * 0.02;
    // the pin: a table a second, then back in one trip
    const w = (t * (0.9 + a.charge)) % 6, n = Math.floor(w), f = sm(0.45, 1, w - n), x0 = Math.min(4, n), x1 = n < 4 ? n + 1 : n === 4 ? 4 : 0, x = x0 + (x1 - x0) * f, hop = Math.sin(f * Math.PI) * (n === 5 ? 0.3 : 0.16) * (n === 4 ? 0.4 : 1); pin.position.set(-0.76 + x * 0.38, 0.055 + hop, 0.86 + a.strike * 0.3); pin.rotation.y = t * 1.2; pin.scale.set(1, 1 - (f < 0.02 ? 0.06 * Math.sin((w - n) * 12) : 0), 1);
    // reviews come in, the least reviewed first; then a new round
    const full = (t * 0.11 + a.charge * 0.8) % 1.25; for (let i = 0; i < ND; i++) { const v = full * 4 - seen[i] * 0.95; dots.setColorAt(i, v < 0 || a.hurt * Math.sin(i * 7.3) > 0.4 ? GRAY : SEEN[Math.min(3, Math.floor(v))]); } dots.instanceColor.needsUpdate = true;
    for (let i = 0; i < NT; i++) { const v = (t * (0.3 + a.charge * 0.5) + i / NT) % 1, q = i * 2.4, s = Math.min(1, v * 7, (1 - v) * 7) * (0.85 + (i % 3) * 0.12); O.position.set(Math.cos(q) * v * 1.15, 2.3 + Math.sin(Math.min(1, v * 1.25) * Math.PI) * 0.42 - v * v * 1.1 + cup.position.y - 0.87, Math.sin(q) * v * 0.55 + a.strike * (0.5 + v)); O.rotation.set(t * 2.4 + i, t * 1.9 + i * 2, 0); O.scale.setScalar(Math.max(0.001, s)); O.updateMatrix(); toss[i % 3].setMatrixAt(Math.floor(i / 3), O.matrix); }
    for (let i = 0; i < 3; i++) toss[i].instanceMatrix.needsUpdate = true;
  } };
}
