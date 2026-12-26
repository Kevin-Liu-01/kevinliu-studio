// The contest cube: eight lacquered blocks round a lit solid, ringed by a protractor, over the test it was drawn on
import { THREE, TAU, FACE, rbox, cyl, ball, tor, rod, slab, fuse } from '../kit.js';

const SERIF = 'Georgia, "Times New Roman", serif';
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

const SIDE = [0, 0, 384, 384], GRID = [384, 0, 384, 384], TEST = [0, 384, 640, 512], RED = '#a81e2e', DARK = '#6d101f', CREAM = '#f7ecd9', INK = '#2a1216', GOLD = '#f0b04a';
// what is printed: the name, the 25 answer boxes, a page of the test with its figure, the pencils' stamp
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  const plate = (x) => { const q = c.createLinearGradient(x, 0, x + 384, 384); q.addColorStop(0, '#c62d3d'); q.addColorStop(1, '#8d1526'); c.fillStyle = q; c.fillRect(x, 0, 384, 384); c.strokeStyle = 'rgba(255,214,190,.55)'; c.lineWidth = 4; c.strokeRect(x + 20, 20, 344, 344); };
  plate(0); c.font = `900 124px ${FACE}`; c.textAlign = 'center'; c.fillStyle = '#5a0c19'; c.fillText('OMMC', 192, 242, 316); c.fillStyle = '#ffffff'; c.fillText('OMMC', 192, 236, 316); c.fillStyle = 'rgba(255,214,190,.5)'; for (let i = 0; i < 35; i++) c.fillRect(34 + i * 9.2, 326, 2, i % 5 ? 10 : 20);
  plate(384); for (let i = 0; i < 25; i++) { const x = 384 + 38 + (i % 5) * 63, y = 38 + Math.floor(i / 5) * 63; box(c, x, y, 55, 55, 9, CREAM); word(c, String(i + 1), x + 6, y + 15, 13, '#a81e2e', 700); word(c, ['17', '256', '3', '64', '9', '108', '20', '5', '42', '7', '12', '81'][(i * 5) % 12], x + 28, y + 42, 24, INK, 800, 'center'); }
  const [X, Y, W, H] = TEST; c.save(); c.translate(X, Y); c.fillStyle = CREAM; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(200,120,110,.25)'; c.lineWidth = 1; for (let i = 0; i < W; i += 20) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); } for (let i = 0; i < H; i += 20) { c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 4; const tri = [[110, 420], [530, 420], [390, 70]]; c.beginPath(); tri.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.stroke(); c.beginPath(); c.arc(320, 268, 260, 0, TAU); c.stroke(); c.strokeStyle = RED; c.beginPath(); c.arc(352, 309, 111, 0, TAU); c.stroke(); c.setLineDash([12, 9]); c.beginPath(); c.moveTo(390, 70); c.lineTo(390, 420); c.moveTo(110, 420); c.lineTo(445, 210); c.stroke(); c.setLineDash([]);
  [['A', 398, 58], ['B', 72, 446], ['C', 542, 446], ['H', 400, 446]].forEach(([s, x, y]) => word(c, String(s), Number(x), Number(y), 38, INK, 700, 'left', SERIF)); word(c, 'Problem 1', 24, 40, 28, RED, 800); word(c, 'f(x) = x² − x − 2', 24, 80, 27, INK, 600, 'left', SERIF); c.restore();
  c.fillStyle = '#d5d9df'; c.fillRect(0, 900, 1024, 60); for (let i = 0; i <= 100; i++) { c.fillStyle = '#2c3038'; c.fillRect(12 + i * 10, 900, 2, i % 10 ? (i % 5 ? 14 : 22) : 32); if (i % 10 === 0 && i < 100) word(c, String(i / 10), 18 + i * 10, 948, 20, '#2c3038', 700); }
  // a coloured pencil's stamp, and three answers
  c.fillStyle = '#ffffff'; c.fillRect(640, 384, 384, 512); ['17', '256', '3'].forEach((s, i) => { box(c, 644, 390 + i * 130, 200, 120, 0, CREAM); c.strokeStyle = RED; c.lineWidth = 6; c.strokeRect(654, 400 + i * 130, 180, 100); word(c, s, 744, 474 + i * 130, 66, INK, 900, 'center'); });
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}
/** The protractor's scale, drawn on its ring: a tick a degree, by tens and fives. */
function scale(r1) { const out = []; for (let i = 0; i < 180; i++) { const a = (i / 180) * TAU, n = i % 15 ? (i % 5 ? 0.028 : 0.05) : 0.085; for (const z of [0.021, -0.021]) { const q = new THREE.PlaneGeometry(i % 15 ? 0.007 : 0.014, n); if (z < 0) q.rotateY(Math.PI); out.push(dye(at(q, Math.cos(a) * (r1 - 0.012 - n / 2), Math.sin(a) * (r1 - 0.012 - n / 2), z, 0, 0, a - Math.PI / 2), i % 15 ? '#5a2a10' : DARK, 1)); } } return out; }

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; };
  const gloss = skin(k.mat('#ffffff', { ...on, rough: 0.18, coat: 1 })), matte = skin(k.mat('#ffffff', { ...on, rough: 0.7 })), brass = k.mat('#ffffff', { vertexColors: true, rough: 0.5, metal: 0.4, envMapIntensity: 0.6 }), core = k.mat('#ffb04a', { rough: 0.15, glow: 1.3, emissive: '#ff8a2e', flatShading: true });
  const put = (to, m, ...gs) => k.mesh(fuse(gs), m, 0, 0, 0, to);
  // the desk: a red board on brass feet, three tests on it, a steel rule, a rubber, three answers
  put(g, gloss, dye(at(rbox(2.3, 0.14, 1.62, 0.06, 4), 0, 0.15, 0), '#8d1526', 0.6), dye(at(rbox(0.3, 0.1, 0.17, 0.04, 3), 0.86, 0.33, 0.52, 0, 0.5), '#ffffff'), dye(at(rbox(0.17, 0.106, 0.176, 0.03, 2), 0.9, 0.33, 0.5, 0, 0.5), '#2f62c9'));
  put(g, matte, dye(at(rbox(1.62, 0.02, 1.3, 0.008, 1), 0.03, 0.232, -0.02, 0, 0.09), '#d9c7ab'), dye(at(rbox(1.62, 0.02, 1.3, 0.008, 1), -0.04, 0.252, 0, 0, -0.05), '#eadcc2'), dye(at(rbox(1.62, 0.02, 1.3, 0.008, 1), 0, 0.272, 0), CREAM), at(decal(1.6, 1.28, TEST), 0, 0.2835, 0, -Math.PI / 2), ...[0, 1, 2].flatMap((i) => { const r = 0.5 + i * 0.18, x = -1.0 + i * 0.02, y = 0.31 + i * 0.075; return [dye(at(rbox(0.36, 0.07, 0.23, 0.02, 2), x, y, -0.5, 0, r), CREAM), at(decal(0.34, 0.2, [648, 394 + i * 130, 192, 112]), 0, 0.0365, 0, -Math.PI / 2).rotateY(r).translate(x, y, -0.5), at(decal(0.32, 0.062, [656, 420 + i * 130, 176, 60]), 0, 0, 0.1165).rotateY(r).translate(x, y, -0.5)]; }));
  put(g, brass, ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [dye(at(ball(0.09, 16), x * 0.98, 0.075, z * 0.64), GOLD), dye(at(rbox(0.26, 0.16, 0.26, 0.05, 2), x * 1.05, 0.15, z * 0.71), GOLD)])), dye(at(rbox(1.9, 0.02, 0.17, 0.006, 1), 0, 0.296, 0.72, 0, 0.03), '#d5d9df'));
  const rule = put(g, matte, at(decal(1.86, 0.15, [0, 900, 1024, 60]), 0, 0, 0, -Math.PI / 2)); rule.position.set(0, 0.307, 0.72); rule.rotation.y = 0.03;
  // the stand: four brass fingers under the cube
  const stand = [0, 1, 2, 3].map((i) => { const q = (i / 4) * TAU + 0.785; return dye(rod([Math.cos(q) * 0.14, 0.34, Math.sin(q) * 0.14], [Math.cos(q) * 0.34, 0.6, Math.sin(q) * 0.34], 0.028, 10), GOLD); }); put(g, brass, ...stand, dye(at(cyl(0.24, 0.05, 32, 0.2), 0, 0.31, 0), GOLD));
  // the cube, cut in eight: each block has its three outer faces printed and a brass corner
  const cube = k.group(0, 1.34, 0, g), E = 1.22, h = E / 4, blocks = [];
  for (let i = 0; i < 8; i++) {
    const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1, sz = i & 4 ? 1 : -1, p = k.group(sx * h, sy * h, sz * h, cube), e = E / 2 - 0.012, f = 0.5 * E * 0.94, quad = (r, u, v) => { const q = f, half = [r[0] + (u > 0 ? r[2] / 2 : 0), r[1] + (v > 0 ? 0 : r[3] / 2), r[2] / 2, r[3] / 2]; return print(new THREE.PlaneGeometry(q, q), half, q, q); }, off = (E * 0.5 - f) / 2, z = e / 2 + 0.0035;
    const faces = [at(quad(SIDE, sx * sz, sy), -sx * off, -sy * off, sz * z, 0, sz > 0 ? 0 : Math.PI), at(quad(SIDE, -sz * sx, sy), 0, 0, 0, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2).translate(sx * z, -sy * off, -sz * off), at(quad(GRID, sx, -sz * sy), 0, 0, 0, sy > 0 ? -Math.PI / 2 : Math.PI / 2).translate(-sx * off, sy * z, -sz * off)];
    put(p, gloss, dye(rbox(e, e, e, 0.045, 3), sy > 0 ? RED : '#8d1526', 0.8), ...faces);
    // a brass corner outside, a dowel on each cut face
    put(p, brass, dye(at(rbox(0.13, 0.13, 0.13, 0.035, 2), sx * (h - 0.045), sy * (h - 0.045), sz * (h - 0.045)), GOLD), ...[[0, 1], [1, 2], [0, 2]].map(([u, v]) => { const q = [0, 0, 0], s = [sx, sy, sz], w = 3 - u - v, geo = at(cyl(0.028, 0.02, 6), 0, 0, 0, w === 2 ? Math.PI / 2 : 0, 0, w === 0 ? Math.PI / 2 : 0); q[w] = -s[w] * (e / 2 + 0.004); q[u] = s[u] * 0.14; q[v] = s[v] * 0.14; return dye(geo.translate(q[0], q[1], q[2]), GOLD); }));
    blocks.push([p, sx, sy, sz]);
  }
  const heart = k.mesh(new THREE.IcosahedronGeometry(0.34), core, 0, 0, 0, cube); heart.castShadow = false;
  // the protractor ring, and a finer one inside it
  const RO = 1.24, ann = new THREE.Shape(); ann.absarc(0, 0, RO, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, RO - 0.13, 0, TAU, true); ann.holes.push(hole);
  const ring = k.group(0, 1.34, 0, g); put(ring, brass, dye(slab(ann, 0.036, 0.006, 1, 40), GOLD, 1)); put(ring, matte, ...scale(RO)); put(ring, gloss, ...[0, 1, 2].map((i) => dye(at(ball(0.062, 16), Math.cos(i * 2.2 + 0.4) * (RO - 0.065), Math.sin(i * 2.2 + 0.4) * (RO - 0.065), 0), '#ffffff', 0.9)));
  const thin = k.group(0, 1.34, 0, g); put(thin, brass, dye(tor(1.07, 0.017, 88), '#ffe0a8'), dye(at(ball(0.05, 14), 1.07, 0, 0), '#ffe0a8'), dye(at(ball(0.035, 12), -1.07, 0, 0), '#ffe0a8'));
  // the compasses, stepping round the corner of the page
  const pair = k.group(-0.93, 0.28, 0.42, g), legs = [-1, 1].map((s) => { const p = k.group(0, 0.92, 0, pair); put(p, brass, dye(rod([0, 0, s * 0.018], [0, -0.62, s * 0.018], 0.026, 10), '#cfd4de'), dye(at(cyl(0.034, 0.1, 14), 0, -0.6, s * 0.018), GOLD), dye(at(new THREE.ConeGeometry(0.016, 0.24, 10), 0, -0.77, s * 0.018, Math.PI), s > 0 ? '#3a3034' : '#cfd4de'), dye(at(cyl(0.022, 0.05, 10), 0, -0.3, s * 0.018, 0, 0, Math.PI / 2), GOLD)); return p; });
  put(pair, brass, dye(at(cyl(0.075, 0.1, 24), 0, 0.92, 0, Math.PI / 2), GOLD), dye(at(cyl(0.03, 0.12, 8), 0, 0.92, 0, Math.PI / 2), '#cfd4de')); put(pair, gloss, dye(at(cyl(0.032, 0.18, 16, 0.024), 0, 1.07, 0), RED), dye(at(ball(0.033, 12), 0, 1.165, 0), RED));
  // a team of four: pencils that keep watch round the back, and fly
  const team = ['#e8b01f', '#2f62c9', '#1f9a62', '#e2571f'].map((hex, i) => { const p = k.group(0, 0, 0, g); put(p, gloss, dye(at(cyl(0.062, 0.62, 6), 0, 0, 0), hex, 0.9), dye(at(cyl(0.056, 0.1, 18), 0, -0.41, 0), '#ff8f9c')); put(p, matte, dye(at(new THREE.CylinderGeometry(0.02, 0.062, 0.14, 18), 0, 0.38, 0), '#f0d2a0', 1), dye(at(new THREE.ConeGeometry(0.021, 0.05, 12), 0, 0.475, 0), hex, 1)); put(p, brass, dye(at(cyl(0.063, 0.09, 18), 0, -0.34, 0), '#cfd4de')); return [p, i]; });
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 57), up = 1.34 + Math.sin(t * 1.3) * 0.025 + a.charge * 0.1, open = a.charge * 0.2 + a.hurt * 0.07 + Math.max(0, Math.sin(t * 0.8) - 0.75) * 0.12;
    cube.position.set(j * 0.03, up, a.strike * 0.42); cube.rotation.set(0.1 + a.go * 0.14 + Math.sin(t * 0.8) * 0.05 + a.strike * 0.3, Math.sin(t * 0.5) * 0.3 + a.charge * 1.57 - a.strike * 1.2, Math.sin(t * 0.63) * 0.04 + j * 0.07);
    for (let i = 0; i < 8; i++) { const [p, x, y, z] = blocks[i], q = h + open * (0.85 + (i % 3) * 0.12); p.position.set(x * q, y * q, z * q); p.rotation.set(a.hurt * y * 0.14, a.charge * x * y * 0.12, a.hurt * x * 0.14); }
    heart.rotation.set(t * 0.9, t * 1.2, 0); heart.scale.setScalar(0.8 + a.charge * 0.35 + Math.sin(t * 3) * 0.03); core.emissiveIntensity = 1.3 + a.charge * 0.7 - a.hurt * 0.8;
    ring.position.y = up; ring.rotation.set(-0.5 + Math.sin(t * 0.4) * 0.12 + a.charge * 0.8, 0.35 + Math.sin(t * 0.33) * 0.2 + a.charge * 2.4 + j * 0.05, t * 0.18 + a.charge * 2); thin.position.y = up; thin.rotation.set(1.25 + Math.sin(t * 0.5) * 0.14 - a.charge * 1.2, t * 0.5 + a.charge * 3, 0.3);
    // it walks: one point stays, the other comes past it
    const w = Math.sin(t * 1.6), gap = 0.2 + Math.abs(Math.cos(t * 0.8)) * 0.14 + a.charge * 0.2; for (let i = 0; i < 2; i++) legs[i].rotation.z = (i ? 1 : -1) * gap; pair.rotation.set(0, 0.5 + w * 0.45 + a.charge * 4, j * 0.12); pair.position.y = 0.27 - (1 - Math.cos(gap)) * 0.88;
    for (let n = 0; n < 4; n++) { const [p] = team[n], s = n - 1.5, q = Math.sin(t * 1.4 + n * 1.1) * 0.04; p.position.set(s * 0.62 * (1 + a.charge * 0.1) * (1 - a.strike * 0.35), 1.72 + (Math.abs(s) < 1 ? 0.42 : 0) + q + a.charge * 0.12 - a.strike * 0.5, -0.78 + a.strike * 1.75); p.rotation.set(-0.12 + a.strike * 1.65, t * 0.4 + n + a.charge * 8, -s * 0.24 * (1 - a.strike) + a.hurt * s * 0.4); }
  } };
}
