// A paper crane reading with its tail: seven marked-up sheets fanned behind it, four lacquered inks to stand on
import { THREE, TAU, FACE, rbox, cyl, ball, tor, slab, poly, rod, fuse, sm } from '../kit.js';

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
/** One line of type. */
function word(c, s, x, y, px, fill, weight = 700, align = 'left', face = FACE) { c.font = `${weight} ${px}px ${face}`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, x, y); }
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

const CELL = (i) => [(i % 4) * 256, Math.floor(i / 4) * 340, 256, 340], INKS = ['#3fc23a', '#f26a1b', '#f7b04a', '#1a1614'];
// what is printed: seven pages of one paper, each marked by a reader, and the cloth on their backs
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  const TOP = ['#f26a1b', '#3fae38', '#e0a11f', '#d2432a', '#2f8f7a', '#f26a1b', '#3fae38'];
  const page = (i, draw) => { const [x, y, w, h] = CELL(i); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, w, h); box(c, 0, 0, w, 24, 0, TOP[i]); word(c, String(i + 1), w - 14, 330, 20, '#a08c6c', 700, 'right', SERIF); draw(); c.restore(); };
  const text = (y, n, x = 24, w = 208) => { for (let r = 0; r < n; r++) box(c, x, y + r * 13, r === n - 1 ? w * 0.6 : w - ((r * 13) % 9), 5, 2, '#b3a68e'); }, mark = (x, y, w, h, hex) => { c.globalAlpha = 0.75; box(c, x, y, w, h, 3, hex); c.globalAlpha = 1; };
  page(0, () => { mark(26, 40, 204, 62, '#ffe14a'); word(c, 'Attention Is', 128, 66, 30, '#2a1c12', 700, 'center', SERIF); word(c, 'All You Need', 128, 96, 30, '#2a1c12', 700, 'center', SERIF); word(c, 'Abstract', 128, 138, 20, '#2a1c12', 700, 'center', SERIF); mark(20, 163, 216, 30, '#8ff07a'); mark(20, 228, 150, 17, '#ffb35c'); text(154, 12); });
  page(1, () => { word(c, 'Figure 1', 24, 60, 24, '#2a1c12', 700, 'left', SERIF); [['#f26a1b', 24, 80], ['#3fae38', 136, 80], ['#e0a11f', 24, 164], ['#2f8f7a', 136, 164]].forEach(([h, x, y]) => { box(c, Number(x), Number(y), 96, 56, 8, String(h)); box(c, Number(x) + 14, Number(y) + 24, 68, 8, 4, '#ffffff'); }); c.strokeStyle = '#2a1c12'; c.lineWidth = 4; for (const x of [72, 184]) { c.beginPath(); c.moveTo(x, 138); c.lineTo(x, 162); c.stroke(); } text(244, 6); });
  page(2, () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const v = Math.exp(-((x - y) ** 2) / 3) * 0.8 + ((x * 7 + y * 5) % 9) * 0.03; c.fillStyle = `rgb(${255 - v * 45},${240 - v * 150},${215 - v * 190})`; c.fillRect(24 + x * 23.2, 44 + y * 23.2, 21, 21); } text(268, 4); });
  page(3, () => { word(c, 'QKᵀ', 142, 92, 40, '#2a1c12', 700, 'center', SERIF); c.fillStyle = '#2a1c12'; c.fillRect(92, 106, 100, 4); word(c, '√d', 142, 144, 38, '#2a1c12', 700, 'center', SERIF); word(c, 'V', 214, 120, 40, '#2a1c12', 700, 'center', SERIF); word(c, 'σ', 52, 122, 48, '#2a1c12', 700, 'center', SERIF); mark(20, 44, 216, 116, '#8ff07a'); text(186, 10); });
  page(4, () => { word(c, 'Table 2', 24, 60, 24, '#2a1c12', 700, 'left', SERIF); for (let r = 0; r < 8; r++) { if (r % 2) box(c, 20, 74 + r * 28, 216, 28, 0, '#efe2c6'); for (let q = 0; q < 3; q++) box(c, 28 + q * 74, 84 + r * 28, r ? 30 + ((r * 13 + q * 7) % 26) : 56, 8, 3, r ? '#8c7d63' : '#2a1c12'); } mark(20, 158, 216, 28, '#ffe14a'); });
  page(5, () => { text(44, 6); box(c, 70, 128, 150, 136, 4, '#ffe14a'); c.strokeStyle = '#2a1c12'; c.lineWidth = 5; c.lineCap = 'round'; [[92, 160, 196], [92, 186, 180], [92, 212, 200]].forEach(([x, y, e]) => { c.beginPath(); c.moveTo(x, y); for (let q = x; q < e; q += 13) c.quadraticCurveTo(q + 4, y - 11, q + 13, y); c.stroke(); }); text(280, 3); });
  page(6, () => { word(c, 'References', 24, 60, 26, '#2a1c12', 700, 'left', SERIF); for (let r = 0; r < 7; r++) { box(c, 24, 78 + r * 34, 22, 22, 5, r % 3 === 1 ? '#ead9b8' : '#3fae38'); if (r % 3 !== 1) { c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(29, 89 + r * 34); c.lineTo(34, 94 + r * 34); c.lineTo(42, 83 + r * 34); c.stroke(); } box(c, 58, 80 + r * 34, 170, 6, 2, '#b3a68e'); box(c, 58, 92 + r * 34, 120, 6, 2, '#b3a68e'); } });
  // the back of a sheet: brown cloth, a stitched edge
  c.fillStyle = '#4a2114'; c.fillRect(768, 340, 256, 340); c.fillStyle = 'rgba(255,190,130,.07)'; for (let i = 0; i < 340; i += 4) c.fillRect(768, 340 + i, 256, 1.5); for (let i = 0; i < 256; i += 4) c.fillRect(768 + i, 340, 1.5, 340); c.strokeStyle = '#f2a05c'; c.lineWidth = 4; c.setLineDash([12, 8]); c.strokeRect(784, 356, 224, 308); c.setLineDash([]); [[866, 480], [926, 480], [866, 540], [926, 540]].forEach(([x, y], i) => { c.fillStyle = i === 3 ? '#120e0c' : INKS[i]; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.fill(); });
  // the crane's own paper, pale lines of print over orange, and its white inside
  c.fillStyle = '#f0601a'; c.fillRect(0, 684, 384, 320); c.fillStyle = 'rgba(255,226,190,.34)'; for (let i = 0; i < 18; i++) c.fillRect(20 + (i % 5) * 9, 700 + i * 17, 300 - ((i * 37) % 90), 5);
  c.fillStyle = '#fff1dc'; c.fillRect(392, 684, 384, 320); c.fillStyle = '#e6d0ae'; for (let i = 0; i < 18; i++) c.fillRect(412, 700 + i * 17, 330 - ((i * 53) % 120), 4);
  word(c, 'SEVENFOLD', 900, 750, 38, '#f26a1b', 800, 'center');
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}
const OUT = [0, 684, 384, 320], IN = [392, 684, 384, 320];
/** Folded paper: flat faces with a front and a back, each printed. */
function folds(faces, thick = 0.012) {
  const P = [], N = [], U = [], c = [], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  for (const [pts, front = OUT, back = IN, tint = 1] of faces) for (let i = 1; i < pts.length - 1; i++) {
    const tri = [pts[0], pts[i], pts[i + 1]]; A.fromArray(tri[1]).sub(D.fromArray(tri[0])); B.fromArray(tri[2]).sub(D); A.cross(B).normalize();
    for (const s of [1, -1]) for (const q of s > 0 ? tri : [tri[0], tri[2], tri[1]]) { P.push(q[0] + A.x * thick * s * 0.5, q[1] + A.y * thick * s * 0.5, q[2] + A.z * thick * s * 0.5); N.push(A.x * s, A.y * s, A.z * s); const r = s > 0 ? front : back; U.push((r[0] + 30 + ((q[0] + q[2] * 0.4 + 1.4) / 2.8) * (r[2] - 60)) / S, 1 - (r[1] + 30 + ((1.6 - q[1]) / 1.8) * (r[3] - 60)) / S); c.push(tint, tint, tint); }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', c, 3]]) g.setAttribute(String(n), new THREE.BufferAttribute(new Float32Array(/** @type {number[]} */ (a)), Number(z))); return g;
}
const flipX = (f) => f.map(([pts, ...r]) => [pts.map(([x, y, z]) => [-x, y, z]).reverse(), ...r]);

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; };
  const paper = skin(k.mat('#ffffff', { ...on, rough: 0.72 })), gloss = skin(k.mat('#ffffff', { ...on, rough: 0.14, coat: 1 })), brass = k.mat('#ffffff', { vertexColors: true, rough: 0.24, metal: 0.9 }), beamM = k.lit('#b6ff8a', 1.7), GOLD = '#f2b84a';
  const put = (to, m, ...gs) => k.mesh(fuse(gs), m, 0, 0, 0, to);
  // the four inks, laid as the mark is; the orange one carries the asterisk, the rest a view of the project each: search, chat, drafts
  const flat = (geo, hex, x = 0, z = 0, ry = 0) => dye(at(geo, x, 0.232, z, 0, ry), hex, 1), lay = (geo) => geo.rotateX(-Math.PI / 2), MARK = [
    () => [flat(tor(0.14, 0.03, 32).rotateX(Math.PI / 2), '#103d12', -0.04, -0.05), flat(rbox(0.2, 0.05, 0.065, 0.02, 2), '#103d12', 0.13, 0.13, -Math.PI / 4)],
    () => [0, 1, 2].map((q) => flat(rbox(0.46, 0.05, 0.1, 0.02, 2), '#1a1614', 0, 0, (q / 3) * Math.PI)),
    () => [flat(lay(slab(poly([[-0.2, -0.1, 0.07], [-0.1, -0.1, 0.01], [-0.12, -0.2, 0.01], [0.0, -0.1, 0.01], [0.2, -0.1, 0.07], [0.2, 0.15, 0.07], [-0.2, 0.15, 0.07]]), 0.05, 0.012, 2, 6)), '#5b3208'), ...[-1, 0, 1].map((q) => flat(ball(0.028, 10), '#fff1dc', q * 0.09, -0.02))],
    () => [flat(lay(slab(poly([[-0.14, -0.2, 0.03], [0.14, -0.2, 0.03], [0.14, 0.2, 0.03], [-0.14, 0.2, 0.03]]), 0.05, 0.012, 2, 4)), '#fff1dc'), ...[-0.1, -0.02, 0.06].map((z, q) => flat(rbox(q === 2 ? 0.12 : 0.19, 0.03, 0.03, 0.008, 1).translate(0, 0.02, 0), '#f26a1b', q === 2 ? -0.035 : 0, z))]];
  const spots = [[-0.52, -0.46], [0.52, -0.46], [-0.52, 0.52], [0.52, 0.52]].map(([x, z], i) => {
    const p = k.group(x, 0, z, g), star = MARK[i]();
    put(p, gloss, dye(new THREE.LatheGeometry([[0, 0], [0.44, 0], [0.5, 0.04], [0.51, 0.12], [0.47, 0.19], [0.4, 0.215], [0, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)), 56), INKS[i], 0.55), ...star); put(p, brass, dye(at(tor(0.505, 0.016, 56), 0, 0.055, 0, Math.PI / 2), GOLD), dye(at(tor(0.36, 0.008, 48), 0, 0.216, 0, Math.PI / 2), GOLD)); return p;
  });
  // the seven sheets, bent a little, on one brass pin
  const bend = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * 0.24 + Math.max(0, p.getY(i)) ** 2 * 0.1); geo.computeVertexNormals(); return geo; }, PW = 0.84, PH = 1.115;
  const tail = k.group(0, 0.62, -0.5, g), sheets = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const p = k.group(0, 0, 0, tail), q = k.group(0, 1.06, 0, p), grid = () => new THREE.PlaneGeometry(PW, PH, 8, 8), face = bend(print(grid(), CELL([5, 3, 1, 0, 2, 4, 6][i]), PW, PH)).translate(0, 0, 0.012), rear = print(grid(), [768, 340, 256, 340], PW, PH), ip = rear.index.array; for (let j = 0; j < ip.length; j += 3) { const s = ip[j]; ip[j] = ip[j + 1]; ip[j + 1] = s; } bend(rear).translate(0, 0, -0.012);
    put(q, paper, face, rear, dye(bend(new THREE.BoxGeometry(PW, PH, 0.022, 8, 8, 1)), '#ead9bb'), dye(at(rbox(0.13, 0.2, 0.03, 0.012, 1), (i - 3) * 0.08, PH / 2 + 0.04, 0.09), INKS[[1, 0, 2][i % 3]])); put(p, brass, dye(rod([0, 0.02, 0], [0, 0.56, -0.012], 0.024, 8), GOLD)); return [p, q];
  });
  put(tail, gloss, dye(at(cyl(0.2, 0.1, 40), 0, 0, 0.12, Math.PI / 2), INKS[1]), ...[0, 1, 2].map((q) => dye(at(rbox(0.26, 0.055, 0.04, 0.015, 1), 0, 0, 0.185, 0, 0, (q / 3) * Math.PI), '#1a1614')), dye(at(cyl(0.17, 0.06, 36), 0, 0, -0.1, Math.PI / 2), '#1a1614')); put(tail, brass, dye(at(tor(0.2, 0.02, 40), 0, 0, 0.17), GOLD), dye(at(ball(0.07, 16), 0, 0, -0.13), GOLD), dye(rod([0, -0.48, -0.02], [0, -0.1, -0.02], 0.045, 14), GOLD), dye(at(cyl(0.2, 0.05, 28), 0, -0.42, -0.02), GOLD));
  const beam = k.mesh(at(rbox(0.9, 0.026, 0.03, 0.01, 1), 0, 0, 0.1), beamM, 0, 0, 0, sheets[3][1]); beam.castShadow = false;
  // the crane, folded from a printed page
  const bird = k.group(0, 0.22, 0.3, g), SHADE = 0.78, body = [[[[0, 0.02, 0.34], [0.2, 0.36, 0], [0, 0.5, 0.36]]], [[[0, 0.02, 0.34], [0, 0, -0.32], [0.2, 0.36, 0]], OUT, IN, SHADE], [[[0, 0, -0.32], [0, 0.5, -0.34], [0.2, 0.36, 0]], OUT, IN, 0.9], [[[0, 0.5, 0.36], [0.2, 0.36, 0], [0, 0.62, 0]], IN, IN]];
  put(bird, paper, folds([...body, ...flipX(body)]), folds([[[[0, 0.06, -0.28], [0.06, 0.42, -0.3], [0, 0.84, -0.46]]], [[[0, 0.84, -0.46], [-0.06, 0.42, -0.3], [0, 0.06, -0.28]], OUT, IN, SHADE], [[[0, 0.84, -0.46], [0.06, 0.42, -0.3], [-0.06, 0.42, -0.3]], IN]]));
  bird.scale.setScalar(1.18);
  const neck = k.group(0, 0.2, 0.26, bird), nk = [[[[0, -0.14, 0.06], [0.085, 0.14, 0.02], [0.03, 0.92, 0.42]]], [[[0, -0.14, 0.06], [0.03, 0.92, 0.42], [-0.03, 0.92, 0.42], [-0.085, 0.14, 0.02]].reverse(), OUT, IN, 1.05], [[[0.085, 0.14, 0.02], [-0.085, 0.14, 0.02], [-0.03, 0.9, 0.34], [0.03, 0.9, 0.34]], IN, IN], [[[0.085, 0.14, 0.02], [0.03, 0.9, 0.34], [0.03, 0.92, 0.42]], OUT, IN, SHADE]]; put(neck, paper, folds([...nk, ...flipX([nk[0], nk[3]])]));
  const headG = k.group(0, 0.92, 0.38, neck), hd = [[[[0.07, 0.1, 0], [0, 0.0, 0.42], [0, 0.16, 0.04]], OUT, IN, 1.05], [[[0.07, 0.1, 0], [0.03, -0.05, 0.02], [0, 0.0, 0.42]], OUT, IN, 0.85], [[[0.07, 0.1, 0], [0, 0.16, 0.04], [0, 0.06, -0.1]], OUT, IN, 0.9], [[[0.07, 0.1, 0], [0, 0.06, -0.1], [0.03, -0.05, 0.02]], OUT, IN, SHADE]]; put(headG, paper, folds([...hd, ...flipX(hd)]));
  put(headG, gloss, ...[-1, 1].map((s) => dye(at(ball(0.026, 12), s * 0.05, 0.085, 0.1), '#1a1614', 1))); put(headG, brass, ...[-1, 1].flatMap((s) => [dye(at(tor(0.062, 0.009, 26), s * 0.078, 0.085, 0.13, 0, s * 0.5), GOLD), dye(rod([s * 0.13, 0.095, 0.1], [s * 0.05, 0.1, -0.07], 0.006, 6), GOLD)]), dye(rod([-0.025, 0.1, 0.16], [0.025, 0.1, 0.16], 0.008, 6), GOLD));
  const wing = [[[[0, 0, 0.3], [1.0, 0.34, 0.12], [0.62, 0.2, -0.12], [0, 0, 0.0]], OUT, IN, 1.05], [[[0, 0, 0.0], [0.62, 0.2, -0.12], [1.0, 0.34, 0.12], [0.72, 0.1, -0.42], [0, -0.02, -0.3]], OUT, IN, 0.88]];
  const wings = [1, -1].map((s) => { const p = k.group(s * 0.03, 0.52, 0.02, bird); put(p, paper, folds(s > 0 ? wing.map(([q, ...r]) => [q, ...r]) : flipX(wing))); return p; });
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 56), br = Math.sin(t * 1.5);
    // the tail opens like a hand of cards
    for (let i = 0; i < 7; i++) { const [p, q] = sheets[i], n = i - 3; p.rotation.z = -n * (0.33 + a.charge * 0.05 - a.hurt * 0.12 + br * 0.006) + j * 0.02 * n; p.position.z = -Math.abs(n) * (0.058 + a.strike * 0.05) + n * 0.014; q.position.y = 1.06 + Math.sin(t * 1.4 - i * 0.6) * 0.015 + a.charge * 0.1 + a.strike * 0.06; q.rotation.set(a.strike * 0.35 - a.charge * 0.1, Math.sin(t * 1.1 - i * 0.7) * 0.05 + a.strike * n * 0.03, 0); }
    tail.rotation.x = -0.05 + a.strike * 0.16 + j * 0.04; beam.position.y = Math.sin(t * (1.4 + a.charge * 3)) * 0.42; beam.scale.y = 1 + a.charge * 2.5;
    for (let i = 0; i < 4; i++) { const p = spots[i]; p.position.y = Math.max(0, Math.sin(t * 2.2 - i * 1.4)) * 0.03 + a.charge * (0.06 + (i % 2) * 0.05); p.rotation.y = t * 0.15 * (i % 2 ? 1 : -1) + a.charge * 2; p.rotation.z = j * 0.08; }
    // it reads: down a line, back up, and once in a while a look about
    const look = sm(0.72, 0.8, (t * 0.16) % 1) * sm(1, 0.92, (t * 0.16) % 1); neck.rotation.set(0.05 + br * 0.03 - a.charge * 0.34 + a.strike * 0.62 + j * 0.1, look * 0.4, 0); headG.rotation.set(0.2 + Math.sin(t * 2.3) * 0.07 * (1 - look) - a.charge * 0.1 - a.strike * 0.75 + a.hurt * 0.4, Math.sin(t * 1.15) * 0.22 + look * 0.5, 0);
    bird.position.set(0, 0.24 + br * 0.015 + a.charge * 0.24 + a.strike * 0.1, 0.3 + a.strike * 0.4); bird.rotation.set(-a.charge * 0.14 + a.strike * 0.2 + j * 0.05, 0, j * 0.06);
    const flap = Math.sin(t * 1.5 + 0.4) * 0.07 + a.charge * (0.5 + Math.sin(t * 16) * 0.22) - a.strike * 0.45 - a.hurt * 0.4 + a.go * Math.sin(t * 20) * 0.2; wings[0].rotation.z = flap; wings[1].rotation.z = -flap;
  } };
}
