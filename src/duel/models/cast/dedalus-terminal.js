// The birthday terminal: a CRT with a face, the date in lit blocks over it, its inbox on a present, a cake with four candles
import { THREE, TAU, FACE, rbox, cyl, ball, tor, tube, poly, holed, slab, lathe, rng, fuse, sm } from '../kit.js';

const MONO = '"Katagami Mono", Menlo, monospace', W = 340, H = 256;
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

// the screens, 340 by 256 each: three things typed, two faces, the date, and the small one's inbox
const AT = (i) => [(i % 3) * W, Math.floor(i / 3) * H, W, H];
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  const T = '#7dfbe0', screen = (i, bg, draw) => { const [x, y] = AT(i); c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); c.translate(x, y); const q = c.createRadialGradient(170, 120, 20, 170, 128, 230); q.addColorStop(0, bg[0]); q.addColorStop(1, bg[1]); c.fillStyle = q; c.fillRect(0, 0, W, H); draw(); c.fillStyle = 'rgba(0,0,0,.2)'; for (let s = 0; s < H; s += 4) c.fillRect(0, s, W, 1.5); c.restore(); }, sea = ['#0b4a55', '#031c24'];
  const lines = (l) => l.forEach(([s, h = T], i) => word(c, s, 22, 44 + i * 36, 25, h, 600, 'left', MONO));
  screen(0, sea, () => lines([['> 050525'], ['happy birthday', '#ffd34d'], ['143 passwords', '#b6fff0'], ['most are unlisted', '#b6fff0'], ['> type any word_']]));
  screen(1, sea, () => { lines([['> can'], ['  candles', '#ffd34d'], ['  candy', '#4fae9d'], ['tab completes 432', '#b6fff0'], ['words and commands', '#b6fff0']]); box(c, 22, 206, 74, 34, 6, T); word(c, 'TAB', 59, 232, 25, '#031c24', 800, 'center', MONO); });
  const px = (rows, x, y, d, hex) => { c.fillStyle = hex; rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') c.fillRect(x + i * d, y + j * d, d - 2, d - 2); })); };
  screen(2, sea, () => { px(['..##......##..', '..##......##..', '..##......##..', '..............', '..............', '.#..........#.', '..#........#..', '...########...'], 58, 60, 16, T); });
  screen(3, ['#7a4a10', '#2a1404'], () => { px(['.##........##.', '#..#......#..#', '#..#......#..#', '..............', '....######....', '...########...', '...########...', '....######....'], 58, 60, 16, '#ffd34d'); });
  screen(4, ['#5a1420', '#1c0308'], () => { px(['#...#....#...#', '.#.#......#.#.', '..#........#..', '.#.#......#.#.', '#...#....#...#', '..............', '..##..##..##..', '##..##..##..##'], 58, 60, 16, '#ff7a86'); });
  screen(5, ['#18606a', '#04222b'], () => { box(c, 76, 66, 188, 118, 10, '#fff6df'); c.strokeStyle = '#d98a2b'; c.lineWidth = 7; c.beginPath(); c.moveTo(80, 72); c.lineTo(170, 138); c.lineTo(260, 72); c.stroke(); c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(264, 66, 30, 0, TAU); c.fill(); word(c, '1', 264, 80, 40, '#ffffff', 800, 'center'); word(c, 'achievement', 170, 230, 30, T, 700, 'center', MONO); });
  // the plate and sockets on the back, a disk's label, the wrapping
  c.fillStyle = '#4b5148'; c.fillRect(0, 520, 512, 200); word(c, '050525', 26, 580, 54, '#e8eede', 800, 'left', MONO); word(c, 'BIRTHDAY TERMINAL', 28, 614, 24, '#a9b5a2', 700, 'left', MONO); for (let i = 0; i < 24; i++) box(c, 28 + i * 9, 636, i % 3 ? 3 : 6, 58, 0, '#e8eede'); [['KEYS', 290], ['VIDEO', 365], ['SOUND', 440]].forEach(([n, x]) => { box(c, Number(x), 632, 58, 36, 8, '#171a16'); word(c, String(n), Number(x) + 29, 692, 16, '#c9d3c2', 700, 'center', MONO); });
  c.fillStyle = '#fdf6e2'; c.fillRect(520, 520, 200, 200); box(c, 520, 520, 200, 46, 0, '#e4572e'); word(c, 'WISHES', 620, 554, 32, '#ffffff', 800, 'center', MONO); for (let i = 0; i < 3; i++) box(c, 540, 600 + i * 34, 160, 4, 0, '#b9b09a');
  // flags across the back of the sign
  c.fillStyle = '#0f3038'; c.fillRect(0, 730, 720, 180); c.strokeStyle = '#d9d2b4'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 744); c.quadraticCurveTo(360, 790, 720, 744); c.stroke(); for (let i = 0; i < 12; i++) { const x = 14 + i * 58, y = 746 + Math.sin(((i + 0.5) / 12) * Math.PI) * 22; c.fillStyle = ['#ff5f7a', '#ffc21a', '#38f2dc', '#8c5bff'][i % 4]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 48, y); c.lineTo(x + 24, y + 46); c.fill(); } word(c, 'make a wish', 360, 880, 62, '#ffffff', 800, 'center', MONO);
  c.fillStyle = '#2f7fd1'; c.fillRect(728, 520, 288, 288); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const q = (x + y) % 3; c.fillStyle = ['#ffd34d', '#ffffff', '#ff8fa8'][q]; c.beginPath(); c.arc(728 + 30 + x * 57, 520 + 30 + y * 57, q ? 8 : 12, 0, TAU); c.fill(); }
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}
const DIGIT = { 0: '111101101101111', 5: '111100111001111', 2: '111001111100111' };

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; }, R = rng(5), M = new THREE.Matrix4(), C = new THREE.Color(), O = new THREE.Object3D();
  const shell = skin(k.mat('#ffffff', { ...on, rough: 0.52 })), gloss = skin(k.mat('#ffffff', { ...on, rough: 0.16, coat: 1 })), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.3, metal: 0.85 }), lit = k.lit('#ffffff', 1.15, { ...on, map: sheet }), hot = k.lit('#ffffff', 1.7, { vertexColors: true });
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit || m === hot) o.castShadow = false; return o; };
  const BONE = '#d9d2b4', DEEP = '#b3ab8a', INK = '#33352c';
  // the computer: a case with two drives, a tube on a swivel, vents, screws, sockets, a fan
  const crt = k.group(-0.5, 0, 0, g), head = k.group(0, 0.5, 0, crt);
  const bow = (w, h) => { const q = print(new THREE.PlaneGeometry(w, h, 18, 14), AT(0), w, h), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.07 * (1 - (p.getX(i) / (w / 2)) ** 2) * (1 - (p.getY(i) / (h / 2)) ** 2)); q.computeVertexNormals(); return q; };
  const frame = (w, h, b, r) => slab(holed(poly([[-w, -h, r], [w, -h, r], [w, h, r], [-w, h, r]]), poly([[-w + b, -h + b, r * 0.8], [-w + b, h - b, r * 0.8], [w - b, h - b, r * 0.8], [w - b, -h + b, r * 0.8]], THREE.Path)), 0.14, 0.03, 3, 8);
  put(crt, shell, dye(at(rbox(1.78, 0.36, 1.12, 0.06, 3), 0, 0.23, -0.05), BONE, 0.7), dye(at(rbox(1.7, 0.03, 0.02, 0.008, 1), 0, 0.33, 0.512), DEEP), ...[-1, 1].flatMap((s) => [-0.42, 0.34].map((z) => dye(at(cyl(0.07, 0.06, 16), s * 0.72, 0.03, z), INK))), ...[0, 1].map((i) => dye(at(rbox(0.56, 0.1, 0.03, 0.02, 2), 0.42, 0.28 - i * 0.13, 0.515), DEEP)), ...[0, 1].map((i) => dye(at(rbox(0.4, 0.022, 0.03, 0.008, 1), 0.42, 0.285 - i * 0.13, 0.524), INK)), ...Array.from({ length: 9 }, (_, i) => dye(at(rbox(0.02, 0.18, 0.02, 0.006, 1), -0.74 + i * 0.05, 0.21, 0.51), INK)), dye(at(cyl(0.34, 0.1, 40, 0.3), 0, 0.45, -0.05), DEEP), at(decal(0.96, 0.375 * 0.8, [0, 520, 512, 160]), -0.3, 0.22, -0.613, 0, Math.PI));
  put(crt, gloss, dye(at(rbox(0.32, 0.018, 0.2, 0.006, 1), 0.42, 0.285, 0.6), '#e4572e'), at(decal(0.2, 0.13, [520, 520, 200, 130]), 0.42, 0.295, 0.62, -Math.PI / 2));
  put(head, shell, dye(at(frame(0.83, 0.69, 0.14, 0.12), 0, 0.75, 0.42), BONE, 0.75), dye(at(rbox(1.62, 1.34, 0.4, 0.1, 4), 0, 0.75, 0.16), BONE, 0.65), dye(at(taper(1.42, 1.16, 0.78, 0.66, 0.62), 0, 0.77, -0.32), DEEP, 0.6), dye(at(rbox(0.8, 0.68, 0.14, 0.05, 2), 0, 0.77, -0.66), BONE), ...Array.from({ length: 8 }, (_, i) => dye(at(rbox(0.9, 0.018, 0.026, 0.006, 1), 0, 1.33 - i * 0.004 - i * 0.022, -0.09 - i * 0.055, -0.4), INK)), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => dye(at(rbox(0.02, 0.5, 0.028, 0.008, 1), s * 0.808, 0.78, 0.0 + i * 0.05), INK))), ...[0, 1].map((i) => dye(at(cyl(0.034, 0.04, 18), 0.46 + i * 0.12, 0.125, 0.5, Math.PI / 2), INK)));
  put(head, steel, ...[[-0.76, 0.12], [0.76, 0.12], [-0.76, 1.38], [0.76, 1.38]].map(([x, y]) => dye(at(cyl(0.02, 0.02, 10), x, y, 0.487, Math.PI / 2), '#8d8b78')), dye(at(tor(0.2, 0.02, 32), 0.0, 0.77, -0.735), '#8d8b78'), ...[0, 1, 2].map((i) => dye(at(rbox(0.38, 0.014, 0.014, 0.005, 1), 0, 0.77, -0.75, 0, 0, i * 1.047), '#8d8b78')));
  const fan = put(head, gloss, ...[0, 1, 2, 3, 4].map((i) => dye(at(rbox(0.15, 0.07, 0.012, 0.005, 1), 0.09, 0, 0, 0.5).rotateZ((i / 5) * TAU), INK))); fan.position.set(0, 0.77, -0.728);
  const glass = bow(1.4, 1.12), phosphor = skin(k.mat('#1a1a1a', { emissive: '#ffffff', glow: 1.25, rough: 0.3, coat: 0.25 })), scr = k.mesh(glass, phosphor, 0, 0.75, 0.41, head); scr.castShadow = false; phosphor.emissiveMap = sheet;
  const uv = [0, 1, 2, 3, 4].map((i) => { const [x, y] = AT(i), q = new Float32Array(glass.attributes.uv.array), [x0, y0] = AT(0); for (let j = 0; j < q.length; j += 2) { q[j] += (x - x0) / S; q[j + 1] -= (y - y0) / S; } return q; });
  const led = put(crt, hot, dye(at(ball(0.022, 10), 0.78, 0.33, 0.515), '#3df06a', 1));
  // the date over it, in lit blocks
  const cubes = []; [...'050525'].forEach((d, n) => { for (let i = 0; i < 15; i++) if (DIGIT[d][i] === '1') cubes.push([-0.755 + n * 0.273 + (i % 3) * 0.072, 2.354 - Math.floor(i / 3) * 0.072]); });
  const date = new THREE.InstancedMesh(dye(rbox(0.06, 0.06, 0.08, 0.01, 1), '#38f2dc', 1), lit, cubes.length), fly = cubes.map(() => [R() - 0.5, R() * 0.6 + 0.1, R()]); date.frustumCulled = false; crt.add(date);
  put(crt, shell, dye(at(rbox(1.8, 0.52, 0.07, 0.05, 3), 0, 2.21, -0.01), '#0d2a30', 0.8), dye(at(rbox(1.86, 0.05, 0.16, 0.02, 2), 0, 1.945, 0), BONE), at(decal(1.68, 0.42, [0, 730, 720, 180]), 0, 2.21, -0.0465, 0, Math.PI)); put(crt, steel, ...[-0.6, 0.6].map((x) => dye(at(cyl(0.024, 0.16, 8), x, 1.87, 0), '#8d8b78')), ...[[-0.86, 2.43], [0.86, 2.43], [-0.86, 1.99], [0.86, 1.99]].map(([x, y]) => dye(at(cyl(0.016, 0.09, 8), x, y, 0, Math.PI / 2), '#8d8b78')));
  // the keyboard, its coiled lead, a mouse
  const kb = k.group(-0.5, 0.075, 0.96, g); kb.rotation.x = 0.1; put(kb, shell, dye(rbox(1.62, 0.1, 0.56, 0.04, 3), BONE, 0.7), dye(at(rbox(1.52, 0.02, 0.46, 0.01, 1), 0, 0.045, 0), DEEP), dye(at(rbox(0.6, 0.045, 0.075, 0.015, 1), 0, 0.075, 0.19), '#f7f4e6'));
  const cap = new THREE.InstancedMesh(rbox(0.086, 0.05, 0.08, 0.016, 1), k.mat('#ffffff', { rough: 0.5 }), 60); for (let i = 0; i < 60; i++) cap.setColorAt(i, C.set(i === 15 || i === 16 ? '#ff9b2e' : i % 15 === 0 || i % 15 > 12 ? '#a9a489' : '#f2edd8')); cap.frustumCulled = false; kb.add(cap);
  const coil = Array.from({ length: 90 }, (_, i) => { const s = i / 89, q = s * TAU * 13; return [0.36 + s * 0.1 + Math.cos(q) * 0.03, 0.06 + Math.sin(q) * 0.03, 0.74 - s * 0.36]; }); put(g, shell, dye(tube(coil, 0.011, 160), INK));
  // the present, and the small set on it that gets the mail
  const gift = k.group(0.98, 0, -0.42, g); put(gift, gloss, ...[0, 1, 2, 3].map((i) => at(decal(0.86, 0.66, [728, 520, 288, 221]), 0, 0.35, 0.432).rotateY((i * Math.PI) / 2)), dye(at(rbox(0.86, 0.68, 0.86, 0.02, 1), 0, 0.35, 0), '#2f7fd1'), dye(at(rbox(0.92, 0.12, 0.92, 0.03, 2), 0, 0.72, 0), '#2467b0'), ...[0, 1].map((i) => dye(at(rbox(0.13, 0.8, 0.94, 0.02, 1), 0, 0.39, 0, 0, (i * Math.PI) / 2), '#ff4d6d')));
  const mini = k.group(0, 0.78, 0, gift); put(mini, shell, dye(at(frame(0.36, 0.3, 0.07, 0.06), 0, 0.33, 0.2), BONE), dye(at(rbox(0.7, 0.58, 0.3, 0.06, 3), 0, 0.33, 0.06), BONE, 0.7), dye(at(taper(0.6, 0.5, 0.34, 0.3, 0.24), 0, 0.34, -0.18), DEEP, 0.7), dye(at(rbox(0.36, 0.06, 0.3, 0.02, 1), 0, 0.03, 0), DEEP));
  const mail = put(mini, lit, at(decal(0.6, 0.47, AT(5)), 0, 0.33, 0.215)); mail.receiveShadow = false;
  put(mini, gloss, dye(at(new THREE.ConeGeometry(0.17, 0.42, 28), 0.12, 0.82, 0.05, 0, 0, -0.2), '#7a4dff'), dye(at(ball(0.055, 14), 0.165, 1.03, 0.05), '#ffd34d'), ...[0, 1, 2].map((i) => dye(at(tor(0.145 - i * 0.045, 0.012, 28), 0.095 + i * 0.022, 0.7 + i * 0.11, 0.05, Math.PI / 2, 0, -0.2), '#ffd34d')));
  // the cake
  const cake = k.group(0.9, 0, 0.74, g), CREAM = '#fff3ea', PINK = '#ff9db4';
  put(cake, gloss, dye(lathe([[0, 0], [0.3, 0], [0.32, 0.03], [0.1, 0.07], [0.09, 0.14], [0.55, 0.17], [0.57, 0.2], [0, 0.2]], 48), '#6fc7b4', 0.7), dye(at(cyl(0.47, 0.09, 48), 0, 0.64, 0), CREAM), dye(at(tor(0.44, 0.045, 48), 0, 0.68, 0, Math.PI / 2), CREAM), ...Array.from({ length: 16 }, (_, i) => { const q = (i / 16) * TAU, h = 0.08 + ((i * 7) % 5) * 0.035; return dye(at(new THREE.CapsuleGeometry(0.05, h, 3, 9), Math.cos(q) * 0.455, 0.63 - h / 2, Math.sin(q) * 0.455), CREAM, 0.9); }), ...Array.from({ length: 12 }, (_, i) => { const q = (i / 12) * TAU; return dye(at(new THREE.ConeGeometry(0.055, 0.1, 10), Math.cos(q) * 0.4, 0.75, Math.sin(q) * 0.4), PINK); }), ...Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * TAU; return dye(at(ball(0.05, 9), Math.cos(q) * 0.475, 0.235, Math.sin(q) * 0.475), PINK); }), dye(at(ball(0.075, 14).scale(1, 1.15, 1), 0, 0.77, 0), '#e0203a'));
  put(cake, shell, dye(at(cyl(0.46, 0.42, 48), 0, 0.41, 0), '#5a3019', 0.75), dye(at(cyl(0.466, 0.05, 48), 0, 0.4, 0), '#f0a765'), ...[0, 1, 2, 3].flatMap((i) => { const q = (i / 4) * TAU + 0.5, x = Math.cos(q) * 0.24, z = Math.sin(q) * 0.24, h = ['#ff5f7a', '#4cb8ff', '#ffc21a', '#45d68a'][i]; return [dye(at(cyl(0.032, 0.36, 14), x, 0.85, z), '#ffffff'), ...[0, 1, 2, 3].map((j) => dye(at(tor(0.031, 0.009, 14), x, 0.72 + j * 0.085, z, Math.PI / 2 + 0.35), h)), dye(at(cyl(0.006, 0.05, 6), x, 1.05, z), INK)]; }));
  const nuts = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.009, 0.034, 2, 6), k.mat('#ffffff', { rough: 0.4 }), 60); for (let i = 0; i < 60; i++) { const q = R() * TAU, r = 0.1 + Math.sqrt(R()) * 0.25; O.position.set(Math.cos(q) * r, 0.692, Math.sin(q) * r); O.rotation.set(Math.PI / 2, 0, R() * 6); O.scale.setScalar(1); O.updateMatrix(); nuts.setMatrixAt(i, O.matrix); nuts.setColorAt(i, C.set(['#ff5f7a', '#4cb8ff', '#ffc21a', '#45d68a', '#8c5bff'][i % 5])); } cake.add(nuts);
  const flame = dye(lathe([[0, 0], [0.045, 0.05], [0.038, 0.1], [0.016, 0.17], [0, 0.22]], 14), '#ff9a2e', 1), fc = flame.attributes.color, fp = flame.attributes.position; for (let i = 0; i < fc.count; i++) { const h = sm(0.12, 0, fp.getY(i)); fc.setXYZ(i, 1, 0.3 + h * 0.5, 0.03 + h * 0.3); }
  const flames = new THREE.InstancedMesh(flame, hot, 4); flames.frustumCulled = false; cake.add(flames);
  // balloons, tied to the back of the case
  const bal = [['#f0384a', -1.42, 2.28, -0.5], ['#28b860', -0.98, 2.74, -0.62], ['#7a4dff', 0.62, 2.55, -0.62], ['#1f8fe8', 1.12, 2.5, -0.75]].map(([h, x, y, z], i) => { const b = k.group(Number(x), Number(y), Number(z), g), ex = (i < 2 ? -1.3 : 0.9) - Number(x), ey = (i < 2 ? 0.4 : 0.8) - Number(y); put(b, gloss, dye(ball(0.24, 26).scale(1, 1.2, 1), String(h), 0.65), dye(at(new THREE.ConeGeometry(0.045, 0.07, 12), 0, -0.31, 0), String(h)), dye(tube([[0, -0.33, 0], [ex * 0.3 + 0.05, ey * 0.45, 0.02], [ex * 0.7 - 0.04, ey * 0.75, 0.05], [ex, ey, 0.1]], 0.008, 20), '#ffffff')); return b; }), by = bal.map((b) => b.position.y);
  // confetti, kept in the drive till a move lets it out
  const bits = new THREE.InstancedMesh(rbox(0.05, 0.075, 0.008, 0.003, 1), k.mat('#ffffff', { rough: 0.35 }), 70), bv = Array.from({ length: 70 }, () => [(R() - 0.5) * 3.2, 1 + R() * 1.6, (R() - 0.2) * 1.8, R() * 6]); bits.frustumCulled = false; for (let i = 0; i < 70; i++) bits.setColorAt(i, C.set(['#ff5f7a', '#4cb8ff', '#ffc21a', '#45d68a', '#8c5bff'][i % 5])); g.add(bits);
  let shown = 0;
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 62), beat = Math.floor(t / 2.6) % 4, n = a.hurt > 0.15 ? 4 : a.charge > 0.25 || a.strike > 0.2 ? 3 : beat === 0 ? 0 : beat === 2 ? 1 : 2;
    if (n !== shown) { shown = n; glass.attributes.uv.array.set(uv[n]); glass.attributes.uv.needsUpdate = true; }
    scr.material.emissiveIntensity = 1.25 + Math.sin(t * 31) * 0.03 + a.charge * 0.35 - a.hurt * 0.45; fan.rotation.z = t * 7 + a.charge * 20; led.visible = Math.sin(t * 7) > -0.6;
    // it nods along, and leans in to act
    head.rotation.set(Math.sin(t * 2.1) * 0.018 - a.charge * 0.16 + a.strike * 0.26 + a.go * 0.06, Math.sin(t * 0.7) * 0.1 + j * 0.05, Math.sin(t * 1.05) * 0.025 + j * 0.05); head.position.set(0, 0.5 + Math.abs(Math.sin(t * 2.1)) * 0.015 + a.charge * 0.05, a.strike * 0.3 - a.charge * 0.1);
    const burst = a.strike + a.hurt * 0.25; for (let i = 0; i < cubes.length; i++) { const [x, y] = cubes[i], f = fly[i], w = Math.sin(t * 2.6 - x * 3) * 0.018; O.position.set(x + f[0] * burst * 0.8, y + w + a.charge * 0.1 + f[1] * burst * 0.5, 0.05 + f[2] * burst); O.rotation.set(burst * f[0] * 5, burst * f[1] * 5, 0); O.scale.setScalar(1 + a.charge * 0.12); O.updateMatrix(); date.setMatrixAt(i, O.matrix); } date.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 60; i++) { const x = i % 15, y = Math.floor(i / 15); cap.setMatrixAt(i, M.makeTranslation(-0.71 + x * 0.1014, 0.078 - (Math.sin(t * 23 + i * 7.7) > 0.93 - a.charge * 0.4 ? 0.026 : 0), -0.185 + y * 0.096)); } cap.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.5; O.position.set(Math.cos(q) * 0.24, 1.06, Math.sin(q) * 0.24); O.rotation.set(Math.sin(t * 5 + i) * 0.08, 0, Math.sin(t * 6.3 + i * 2) * 0.1); O.scale.set(1 + Math.sin(t * 19 + i * 3) * 0.1 + a.charge * 0.5, (1 + Math.sin(t * 23 + i * 5) * 0.16 + a.charge * 1.1) * (1 - a.hurt * 0.75), 1 + a.charge * 0.5); O.updateMatrix(); flames.setMatrixAt(i, O.matrix); } flames.instanceMatrix.needsUpdate = true;
    const pop = Math.max(a.strike, a.charge * 0.55); bits.visible = pop > 0.02; if (bits.visible) { for (let i = 0; i < 70; i++) { const v = bv[i]; O.position.set(-0.3 + v[0] * pop, 0.9 + v[1] * pop + Math.sin(t * 3 + v[3]) * 0.05, 0.4 + v[2] * pop); O.rotation.set(t * 5 + v[3], t * 4 + v[3] * 2, v[3]); O.scale.setScalar(Math.min(1, pop * 2)); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); } bits.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < 4; i++) { const b = bal[i]; b.position.y = by[i] + Math.sin(t * 1.2 + i * 1.6) * 0.035 + a.charge * 0.08; b.rotation.set(j * 0.1 - a.go * 0.35, 0, Math.sin(t * 0.9 + i) * 0.05); }
    mini.rotation.set(0, -0.16 + Math.sin(t * 1.3) * 0.07, Math.sin(t * 2.6) * 0.03 + j * 0.08); mini.position.y = 0.78 + Math.max(0, Math.sin(t * 2.6)) * 0.05 + a.charge * 0.12; cake.position.y = a.charge * 0.1 + Math.abs(j) * 0.04; cake.rotation.z = j * 0.05; cake.rotation.y = t * 0.18;
  } };
}
/** A tube's back: a box that narrows from (w, h) in front to (w2, h2) behind, over a depth. */
function taper(w, h, w2, h2, d) { const q = rbox(w, h, d, 0.05, 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getZ(i) / d + 0.5; p.setX(i, p.getX(i) * (w2 / w + (1 - w2 / w) * s)); p.setY(i, p.getY(i) * (h2 / h + (1 - h2 / h) * s)); } q.computeVertexNormals(); return q; }
