// The sigil: four lacquered keys round an opal eye, held over the one design file they are all cut from
import { THREE, TAU, FACE, rbox, cyl, ball, tor, poly, holed, slab, tube, rod, gearShape, fuse, sm } from '../kit.js';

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

// what is printed: the design file, six components, their backs, the four groups of style values, the eye
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  c.fillStyle = '#0d1030'; c.fillRect(0, 0, 768, 200); box(c, 0, 0, 768, 40, 0, '#1c2154'); word(c, 'DESIGN.md', 22, 29, 24, '#ffffff', 700, 'left', MONO); word(c, '519 values', 746, 29, 22, '#9aa3ff', 600, 'right', MONO);
  [['color.accent', '#6d74ff', '#6d74ff'], ['color.ink', '#14151b', '#c8ccf0'], ['radius.card', '12px', '#ffb35c'], ['space.gap', '16px', '#5fe0b0']].forEach(([a, b, h], i) => { const y = 78 + i * 34; word(c, String(i + 1), 22, y, 22, '#4c5393', 500, 'left', MONO); word(c, a, 60, y, 24, '#c8ccf0', 500, 'left', MONO); word(c, b, 270, y, 24, h, 700, 'left', MONO); });
  [['font.display', 'bold', '#ff8fc0'], ['font.mono', 'on', '#c8ccf0'], ['motion.press', '120ms', '#ffb35c'], ['shadow.lift', 'soft', '#5fe0b0']].forEach(([a, b, h], i) => { const y = 78 + i * 34; word(c, a, 420, y, 24, '#c8ccf0', 500, 'left', MONO); word(c, b, 630, y, 24, h, 700, 'left', MONO); });
  const cards = [[0, 200], [256, 200], [512, 200], [0, 456], [256, 456], [512, 456]], tone = ['#12142b', '#fdfdff', '#15110f', '#e9fbf6', '#fff3d6', '#f0eeff'];
  cards.forEach(([x, y], i) => { c.fillStyle = tone[i]; c.fillRect(x, y, 256, 256); });
  const line = (x, y, ys, hex, w = 7) => { c.strokeStyle = hex; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); ys.forEach((q, i) => c.lineTo(x + (i * 208) / (ys.length - 1), y + q)); c.stroke(); };
  c.strokeStyle = '#2b2f5c'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(24, 290 + i * 40); c.lineTo(232, 290 + i * 40); c.stroke(); }
  word(c, 'Sessions', 24, 246, 28, '#c8ccf0'); line(24, 280, [90, 60, 74, 30, 52, 12, 40], '#b07bff'); line(24, 310, [70, 80, 54, 66, 40, 58, 30], '#4cc9ff', 5);
  word(c, 'Revenue', 280, 246, 28, '#7a7f9c'); word(c, '$4.2k', 278, 328, 68, '#14151b', 800); word(c, '+8%', 280, 392, 38, '#1c9c63', 700); box(c, 280, 414, 208, 16, 8, '#e4e6f4'); box(c, 280, 414, 140, 16, 8, '#1c9c63');
  word(c, 'Latency', 536, 246, 28, '#d9c8ba'); word(c, '42ms', 534, 326, 70, '#ffffff', 800); line(536, 350, [10, 14, 8, 30, 26, 44, 40], '#ff9b45');
  c.lineWidth = 32; c.strokeStyle = '#bdeee2'; c.beginPath(); c.arc(128, 584, 78, 0, TAU); c.stroke(); c.strokeStyle = '#12a594'; c.beginPath(); c.arc(128, 584, 78, -1.57, 2.7); c.stroke(); word(c, '68%', 128, 600, 48, '#0d4a44', 800, 'center');
  word(c, 'Rating', 280, 506, 28, '#8a6a20'); for (let i = 0; i < 5; i++) { c.fillStyle = i < 4 ? '#f5a300' : '#ecd9a4'; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 9 : 21, a = (j / 10) * TAU - 1.57; c.lineTo(302 + i * 41 + Math.cos(a) * r, 556 + Math.sin(a) * r); } c.fill(); } box(c, 280, 610, 208, 62, 31, '#14151b'); word(c, 'Submit', 384, 652, 32, '#ffffff', 700, 'center');
  word(c, 'Layout', 536, 506, 28, '#5b61b8'); box(c, 536, 528, 208, 62, 31, '#d9d6fb'); box(c, 540, 532, 102, 54, 27, '#ffffff'); word(c, 'Grid', 591, 570, 28, '#14151b', 700, 'center'); word(c, 'List', 692, 570, 28, '#7a7fb0', 700, 'center'); [0, 1, 2].forEach((i) => box(c, 536 + i * 72, 612, 64, 72, 12, ['#6d74ff', '#e23d9a', '#ff9b45'][i]));
  // the back of a component: its name in code
  ['Chart', 'Stat', 'Latency', 'Donut', 'Rating', 'Switch'].forEach((n, i) => { const x = 768 + (i % 2) * 128, y = Math.floor(i / 2) * 128; c.fillStyle = '#2a2f66'; c.fillRect(x, y, 128, 128); c.strokeStyle = '#5b63c9'; c.lineWidth = 3; c.strokeRect(x + 9, y + 9, 110, 110); word(c, `<${n}/>`, x + 64, y + 70, 20, '#dfe2ff', 700, 'center', MONO); });
  // the four groups, on the back of the keys
  [['color', ['#6d74ff', '#e23d9a', '#ff9b45', '#12a594']], ['type', ['#c8ccf0', '#9aa3ff', '#6d74ff', '#4c5393']], ['space', ['#5fe0b0', '#38b98a', '#1f8f69', '#14634a']], ['motion', ['#ffd36b', '#ffb35c', '#ff8f4d', '#e2622b']]].forEach(([n, h], i) => {
    const x = i * 192, y = 712; c.fillStyle = '#1b1e3c'; c.fillRect(x, y, 192, 192); c.strokeStyle = '#434a8c'; c.lineWidth = 3; c.strokeRect(x + 10, y + 10, 172, 172); word(c, String(n), x + 24, y + 52, 32, '#ffffff', 700, 'left', MONO);
    /** @type {string[]} */ (h).forEach((q, j) => { if (i === 0) box(c, x + 24 + j * 37, y + 78, 32, 82, 6, q); else if (i === 1) word(c, 'Aa', x + 24 + j * 38, y + 150, 20 + j * 7, q, 800); else if (i === 2) box(c, x + 24, y + 74 + j * 24, 36 + j * 36, 16, 4, q); else { c.strokeStyle = q; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 24, y + 160 - j * 6); c.bezierCurveTo(x + 60 + j * 16, y + 160, x + 90 - j * 12, y + 76, x + 166, y + 76 + j * 8); c.stroke(); } });
  });
  // the eye: opal tiles about a dark pupil
  const [ex, ey] = [896, 512]; c.fillStyle = '#d9d4ff'; c.fillRect(768, 384, 256, 256); for (let r = 7; r >= 1; r--) for (let i = 0; i < 20; i++) { const a = ((i + (r % 2) * 0.5) / 20) * TAU; c.fillStyle = `hsl(${225 + ((i * 37 + r * 53) % 120)} 90% ${62 + ((i * 17 + r * 29) % 26)}%)`; c.beginPath(); c.moveTo(ex, ey); c.arc(ex, ey, 26 + r * 15, a, a + TAU / 20 - 0.03); c.fill(); }
  c.fillStyle = '#0d1030'; c.beginPath(); c.arc(ex, ey, 40, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - 16, ey - 18, 13, 0, TAU); c.fill();
  // the plate on the back of the base
  c.fillStyle = '#151837'; c.fillRect(0, 912, 768, 100); word(c, 'SIGIL UI', 24, 972, 46, '#ffffff', 800); word(c, '44 looks, one file', 24, 1002, 22, '#9aa3ff', 600); for (let i = 0; i < 44; i++) box(c, 300 + (i % 22) * 20, 936 + Math.floor(i / 22) * 30, 15, 22, 4, `hsl(${i * 8.2} 85% 62%)`);
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; };
  const matte = skin(k.mat('#ffffff', { ...on, rough: 0.6 })), gloss = skin(k.mat('#ffffff', { ...on, rough: 0.2, coat: 1 })), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.26, metal: 0.9 }), lit = k.lit('#ffffff', 1.12, { ...on, map: sheet }), accent = k.mat('#6d74ff', { rough: 0.2, coat: 1, glow: 0.3 });
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  // the base: the design file in a drawer, seven lamps for the doctor's checks, sliders on its deck
  put(g, gloss, dye(at(rbox(1.98, 0.42, 1.02, 0.1, 4), 0, 0.28, 0), '#262a5e', 0.6), dye(at(rbox(1.66, 0.08, 0.78, 0.04, 2), 0, 0.51, 0), '#393f8a'), ...[-0.78, 0.78].flatMap((x) => [-0.36, 0.36].map((z) => dye(at(cyl(0.1, 0.09, 20, 0.12), x, 0.045, z), '#14151b'))), ...[-0.62, 0.62].map((x) => dye(at(rbox(0.16, 0.62, 0.2, 0.05, 2), x * 1.5, 0.7, -0.18, 0, 0, -Math.sign(x) * 0.1), '#262a5e')));
  put(g, matte, at(decal(1.62, 0.21, [0, 912, 768, 100]), 0, 0.28, -0.512, 0, Math.PI), ...[0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((s) => dye(at(rbox(0.02, 0.24, 0.05, 0.008, 1), s * 0.988, 0.28, -0.28 + i * 0.14), '#0d0f26'))));
  put(g, lit, at(decal(1.62, 0.33, [0, 0, 768, 200]), 0, 0.28, 0.514), ...[-1, 1].map((s) => dye(at(rbox(0.012, 0.012, 0.92, 0.005, 1), s * 0.995, 0.11, 0), '#8f97ff', 1)));
  put(g, steel, ...[-1, 1].flatMap((s) => [dye(tube([[s * 0.92, 0.5, -0.18], [s * 1.08, 0.85, -0.2], [s * 1.12, 1.2, -0.18], [s * 1.02, 1.62, -0.14]], 0.05, 20), '#aeb4cc'), dye(at(cyl(0.12, 0.16, 24), s * 1.04, 1.62, -0.14, 0, 0, Math.PI / 2), '#d7dbea'), ...[-0.2, 0.2].map((z) => dye(at(cyl(0.025, 0.02, 10), s * 0.72, 0.545, z), '#d7dbea'))]), dye(at(tor(1.03, 0.045, 72), 0, 1.62, -0.16), '#c3c8dc'), dye(at(tor(0.93, 0.02, 60), 0, 1.62, -0.16), '#7f86a8'));
  const seven = new THREE.InstancedMesh(dye(ball(0.042, 14), '#ffffff', 1), lit, 7), M = new THREE.Matrix4(), C = new THREE.Color(); seven.frustumCulled = false; for (let i = 0; i < 7; i++) { seven.setMatrixAt(i, M.makeTranslation(-0.54 + i * 0.18, 0.562, 0.3)); seven.setColorAt(i, C.set('#5fe0b0')); } g.add(seven);
  const pass = ['#3df0a0', '#3df0a0', '#3df0a0', '#ffb01f', '#3df0a0', '#ff4d5e', '#3df0a0'].map((h) => new THREE.Color(h)), off = new THREE.Color('#2a2f5c');
  // the 44 looks, a dial of chips round the frame
  const dial = k.group(0, 1.62, -0.16, g), looks = Array.from({ length: 44 }, (_, i) => new THREE.Color().setHSL(((i * 8.2) / 360 + 0.65) % 1, 0.85, 0.6)), chips = new THREE.InstancedMesh(rbox(0.09, 0.13, 0.07, 0.02, 1), k.mat('#ffffff', { rough: 0.3 }), 44), O = new THREE.Object3D();
  looks.forEach((h, i) => { const a = (i / 44) * TAU + Math.PI / 2; O.position.set(Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0); O.rotation.z = a - Math.PI / 2; O.updateMatrix(); chips.setMatrixAt(i, O.matrix); chips.setColorAt(i, h); }); chips.castShadow = true; dial.add(chips);
  put(g, gloss, dye(at(poly3(0.09, 0.12), 0, 2.84, -0.1), '#e23d9a'), dye(at(rbox(0.2, 0.06, 0.2, 0.02, 2), 0, 2.96, -0.16), '#262a5e'), dye(tube([[0, 2.95, -0.24], [0, 2.86, -0.36], [0, 2.7, -0.3], [0, 2.63, -0.2]], 0.026, 16), '#262a5e'));
  // the sigil itself
  const c = k.group(0, 1.62, 0.12, g), L = (r, n, q) => [[-r, -r, q], [r, -r, q], [r, n, q * 0.8], [n, n, q * 0.8], [n, r, q * 0.8], [-r, r, q]];
  const rim = (geo) => { const p = geo.attributes.position, q = geo.attributes.color; for (let i = 0; i < p.count; i++) { C.setHSL((0.6 + 0.32 * sm(-0.7, 0.7, p.getX(i) * 0.7 + p.getY(i))) % 1, 0.95, 0.68); q.setXYZ(i, C.r, C.g, C.b); } return geo; };
  const hub = k.group(0, 0, -0.2, c); put(hub, steel, dye(slab(gearShape(28, 0.34, 0.39, 0.12), 0.1, 0.012, 2, 6), '#9aa0bd'), dye(at(tor(0.24, 0.03, 40), 0, 0, -0.06), '#e4e7f2'), ...[0, 1, 2, 3].map((i) => dye(at(cyl(0.035, 0.05, 12), Math.cos(i * 1.571 + 0.785) * 0.24, Math.sin(i * 1.571 + 0.785) * 0.24, -0.07, Math.PI / 2), '#5b6184')));
  const keys = [0, 1, 2, 3].map((i) => {
    const p = k.group(0, 0, 0, c), q = k.group(-0.5, -0.5, 0, p); p.rotation.z = (i * Math.PI) / 2;
    // printed and dressed upright, whichever way the key is turned
    const up = (geo) => geo.rotateZ((-i * Math.PI) / 2), parts = [dye(at(slab(poly(L(0.47, 0.2, 0.1)), 0.22, 0.035, 3, 6), 0, 0, -0.05), '#e4e1f4', 0.7), dye(up(at(rbox(0.72, 0.72, 0.05, 0.05, 2), 0, 0, -0.17)), '#1b1e3c')];
    parts.push(up(at(decal(0.62, 0.62, [i * 192, 712, 192, 192]), 0, 0, -0.197, 0, Math.PI)));
    if (i !== 1) parts.push(dye(at(slab(poly(L(0.41, 0.15, 0.06)), 0.24, 0.05, 5, 6), 0, 0, 0.04), '#15161f', 0.75));
    // a control on each face: a switch, a slider, a tick
    if (i === 0) parts.push(up(dye(at(rbox(0.4, 0.2, 0.05, 0.1, 4), -0.04, -0.1, 0.16), '#3a3f86')));
    if (i === 2) parts.push(up(dye(at(rbox(0.46, 0.045, 0.04, 0.02, 2), 0, 0.1, 0.165), '#4a4f7c')), up(dye(at(rbox(0.26, 0.05, 0.05, 0.02, 2), -0.1, 0.1, 0.166), '#ff9b45')));
    if (i === 3) parts.push(up(dye(at(rbox(0.3, 0.3, 0.05, 0.07, 3), -0.06, 0.08, 0.16), '#12a594')), up(dye(at(slab(poly([[-0.1, 0.0], [-0.06, 0.045], [-0.02, 0.0], [0.08, 0.1], [0.12, 0.055], [-0.02, -0.09]]), 0.03, 0.006, 1), -0.07, 0.07, 0.195), '#ffffff')));
    if (i === 1) for (let m = 0; m < 4; m++) parts.push(up(dye(at(slab(poly(L(0.075, 0.028, 0.02)), 0.04, 0.01, 2, 3).translate(-0.087, -0.087, 0).rotateZ((m * Math.PI) / 2), 0.05, -0.08, 0.19), m === 1 ? '#15161f' : '#ffffff', 1)));
    put(q, gloss, ...parts);
    if (i === 1) { const o = k.mesh(slab(poly(L(0.41, 0.15, 0.06)), 0.26, 0.055, 5, 6), accent, 0, 0, 0.05, q); o.position.z = 0.05; }
    put(q, lit, rim(dye(at(slab(holed(poly(L(0.445, 0.178, 0.08)), poly(L(0.425, 0.162, 0.07), THREE.Path)), 0.03, 0.004, 1, 6), 0, 0, 0.07), '#ffffff', 1)));
    put(q, steel, dye(rod([0.12, 0.12, -0.2], [0.42, 0.42, -0.2], 0.035, 12), '#d7dbea'), ...[[-0.3, -0.3], [0.28, -0.3], [-0.3, 0.28]].map(([x, y]) => dye(at(cyl(0.03, 0.03, 6), x, y, -0.2, Math.PI / 2), '#aeb4cc')));
    return q;
  });
  const knob = k.mesh(dye(ball(0.085, 20).scale(1, 1, 0.6), '#ffffff'), gloss, 0, -0.1, 0.2, keys[0]), thumb = k.mesh(dye(at(cyl(0.065, 0.07, 24), 0, 0, 0, Math.PI / 2), '#ffffff'), gloss, 0, 0, 0.2, keys[2]);
  // the eye
  const eye = k.group(0, 0, 0.06, c), opal = skin(k.mat('#ffffff', { ...on, rough: 0.05, coat: 1, emissive: '#ffffff', glow: 0.45 })); opal.emissiveMap = sheet; k.mesh(print(ball(0.2, 32), [768, 384, 256, 256], 0.4, 0.4), opal, 0, 0, 0, eye);
  put(c, steel, dye(at(tor(0.235, 0.035, 8), 0, 0, 0.05, 0, 0, Math.PI / 8), '#eceefa'), dye(at(cyl(0.22, 0.2, 8), 0, 0, -0.08, Math.PI / 2, 0, Math.PI / 8), '#6c7296'));
  // components on goosenecks
  const SPOT = [[-1.16, 2.42, -0.42, 0.66, 0.14, 0], [-1.3, 1.22, 0.16, 0.62, 0.1, 1], [1.16, 2.42, -0.42, 0.66, -0.14, 2], [1.36, 1.76, -0.26, 0.58, -0.08, 3], [-1.36, 1.8, -0.3, 0.52, -0.1, 4], [1.26, 1.1, 0.2, 0.56, 0.1, 5]], CELL = [[0, 200], [256, 200], [512, 200], [0, 456], [256, 456], [512, 456]], EDGE = ['#7a4dff', '#1c9c63', '#ff7a2e', '#12a594', '#f5a300', '#e23d9a'];
  const cards = SPOT.map(([x, y, z, w, r, i]) => { const p = k.group(x, y, z, g); put(p, matte, dye(rbox(w, w, 0.06, 0.05, 3), EDGE[i]), at(decal(w * 0.9, w * 0.9, [...CELL[i], 256, 256]), 0, 0, 0.0315), at(decal(w * 0.84, w * 0.84, [768 + (i % 2) * 128, Math.floor(i / 2) * 128, 128, 128]), 0, 0, -0.0315, 0, Math.PI)); p.rotation.z = r; return p; });
  put(g, steel, ...SPOT.map(([x, y, z]) => dye(tube([[x * 0.45, 0.42, -0.34], [x * 0.75, 0.42 + (y - 0.42) * 0.35, -0.5], [x * 0.92, 0.42 + (y - 0.42) * 0.75, z - 0.12], [x, y, z - 0.03]], 0.018, 22), '#8a90b0')));
  let look = -1;
  return { g, tick(t, a) {
    const n = Math.floor(t / 2.4), f = t / 2.4 - n, step = n + sm(0.8, 1, f), j = a.hurt * Math.sin(t * 60);
    if (n !== look) { look = n; accent.emissive.copy(looks[((n % 44) + 44) % 44]); }
    accent.color.lerp(accent.emissive, 0.12); accent.emissiveIntensity = 0.3 + a.charge * 0.9 - a.hurt * 0.25;
    dial.rotation.z = (step / 44) * TAU + a.charge * 2.2; hub.rotation.z = -step * 0.8 - a.charge * 4;
    c.rotation.set(j * 0.05 + a.go * 0.12, Math.sin(t * 0.7) * 0.06, Math.sin(t * 0.6) * 0.04 + a.charge * 0.32 - a.strike * 0.5 + j * 0.05); c.position.set(0, 1.62 + Math.sin(t * 1.2) * 0.02 + a.charge * 0.16 + a.strike * 0.1, 0.12 + a.strike * 0.5 + a.charge * 0.1);
    for (let i = 0; i < 4; i++) { const o = 0.5 + Math.max(0, Math.sin(t * 1.9 - i * 1.57)) * 0.025 + a.charge * 0.17 - a.strike * 0.03 + a.hurt * 0.07 * (i % 2); keys[i].position.set(-o, -o, Math.max(0, Math.sin(t * 1.9 - i * 1.57)) * 0.03); keys[i].rotation.z = a.hurt * (i % 2 ? 0.12 : -0.09); }
    knob.position.x = -0.04 + 0.1 * (sm(0.1, 0.25, f) * 2 - 1) * (n % 2 ? 1 : -1); const s = 0.08 + Math.sin(t * 1.3) * 0.14; thumb.position.set(-s, -0.1, 0.2);
    eye.rotation.set(Math.sin(t * 0.83) * 0.2, Math.sin(t * 0.57) * 0.42, 0); eye.scale.setScalar(1 + a.charge * 0.55 + Math.sin(t * 2.4) * 0.02 - a.hurt * 0.25);
    for (let i = 0; i < 6; i++) { const p = cards[i], q = SPOT[i]; p.rotation.set(Math.sin(t * 1.1 + i * 1.7) * 0.05 - a.go * 0.25 + j * 0.08, Math.sin(t * 0.8 + i) * 0.12 - Math.sign(q[0]) * a.charge * 0.25, q[4] + Math.sin(t * 0.9 + i * 2.1) * 0.03 + a.hurt * (i % 2 ? 0.2 : -0.2)); p.scale.setScalar(1 + a.charge * 0.14); }
    const w = (t * 0.55 + a.charge) % 1.6; for (let i = 0; i < 7; i++) seven.setColorAt(i, w * 6 > i ? pass[i] : off); seven.instanceColor.needsUpdate = true;
  } };
}
function poly3(w, h) { return slab(poly([[-w, h, 0.02], [w, h, 0.02], [0, 0, 0.02]]), 0.1, 0.02, 2); }
