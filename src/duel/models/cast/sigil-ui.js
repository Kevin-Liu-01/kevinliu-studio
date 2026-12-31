// The sigil as a winged guardian: its four lacquered keys open in an X behind a slight figure, the gem they turn round set in its
// chest, component cards for feathers, the 44 looks a halo behind its mask. It floats, a glaive of cut crystal in its fist.
import { THREE, TAU, FACE, rbox, cyl, tor, poly, slab, limb, gem, shard, fuse } from '../kit.js';
import { suit, reach, grasp, blend, fist } from '../joints.js';

const MONO = '"Katagami Mono", Menlo, monospace', HI = Math.PI / 2, INK = '#14151f', NIGHT = '#1b1e3c', WHITE = '#eceafa', PERI = '#6d74ff', GOLD = '#ffcf6b', STEEL = '#cfd4ea';
/** One line of type. */
function word(/** @type {any} */ c, /** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ px, /** @type {string} */ fill, weight = 700, align = 'left', face = FACE) { c.font = `${weight} ${px}px ${face}`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, x, y); }
const box = (/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ r, /** @type {string} */ fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

// what is printed: the design file, six components, their backs, the four groups of style values, the eye
function paint(/** @type {any} */ c) {
  c.fillStyle = '#0d1030'; c.fillRect(0, 0, 768, 200); box(c, 0, 0, 768, 40, 0, '#1c2154'); word(c, 'DESIGN.md', 22, 29, 24, '#ffffff', 700, 'left', MONO); word(c, '519 values', 746, 29, 22, '#9aa3ff', 600, 'right', MONO);
  /** @type {string[][]} */ ([['color.accent', '#6d74ff', '#6d74ff'], ['color.ink', '#14151b', '#c8ccf0'], ['radius.card', '12px', '#ffb35c'], ['space.gap', '16px', '#5fe0b0']]).forEach(([a = '', b = '', h = ''], i) => { const y = 78 + i * 34; word(c, String(i + 1), 22, y, 22, '#4c5393', 500, 'left', MONO); word(c, a, 60, y, 24, '#c8ccf0', 500, 'left', MONO); word(c, b, 270, y, 24, h, 700, 'left', MONO); });
  /** @type {string[][]} */ ([['font.display', 'bold', '#ff8fc0'], ['font.mono', 'on', '#c8ccf0'], ['motion.press', '120ms', '#ffb35c'], ['shadow.lift', 'soft', '#5fe0b0']]).forEach(([a = '', b = '', h = ''], i) => { const y = 78 + i * 34; word(c, a, 420, y, 24, '#c8ccf0', 500, 'left', MONO); word(c, b, 630, y, 24, h, 700, 'left', MONO); });
  const cards = [[0, 200], [256, 200], [512, 200], [0, 456], [256, 456], [512, 456]], tone = ['#12142b', '#fdfdff', '#15110f', '#e9fbf6', '#fff3d6', '#f0eeff'];
  cards.forEach(([x = 0, y = 0], i) => { c.fillStyle = tone[i] ?? '#ffffff'; c.fillRect(x, y, 256, 256); });
  const line = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number[]} */ ys, /** @type {string} */ hex, w = 7) => { c.strokeStyle = hex; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); ys.forEach((q, i) => c.lineTo(x + (i * 208) / (ys.length - 1), y + q)); c.stroke(); };
  c.strokeStyle = '#2b2f5c'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(24, 290 + i * 40); c.lineTo(232, 290 + i * 40); c.stroke(); }
  word(c, 'Sessions', 24, 246, 28, '#c8ccf0'); line(24, 280, [90, 60, 74, 30, 52, 12, 40], '#b07bff'); line(24, 310, [70, 80, 54, 66, 40, 58, 30], '#4cc9ff', 5);
  word(c, 'Revenue', 280, 246, 28, '#7a7f9c'); word(c, '$4.2k', 278, 328, 68, '#14151b', 800); word(c, '+8%', 280, 392, 38, '#1c9c63', 700); box(c, 280, 414, 208, 16, 8, '#e4e6f4'); box(c, 280, 414, 140, 16, 8, '#1c9c63');
  word(c, 'Latency', 536, 246, 28, '#d9c8ba'); word(c, '42ms', 534, 326, 70, '#ffffff', 800); line(536, 350, [10, 14, 8, 30, 26, 44, 40], '#ff9b45');
  c.lineWidth = 32; c.strokeStyle = '#bdeee2'; c.beginPath(); c.arc(128, 584, 78, 0, TAU); c.stroke(); c.strokeStyle = '#12a594'; c.beginPath(); c.arc(128, 584, 78, -1.57, 2.7); c.stroke(); word(c, '68%', 128, 600, 48, '#0d4a44', 800, 'center');
  word(c, 'Rating', 280, 506, 28, '#8a6a20'); for (let i = 0; i < 5; i++) { c.fillStyle = i < 4 ? '#f5a300' : '#ecd9a4'; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 9 : 21, a = (j / 10) * TAU - 1.57; c.lineTo(302 + i * 41 + Math.cos(a) * r, 556 + Math.sin(a) * r); } c.fill(); } box(c, 280, 610, 208, 62, 31, '#14151b'); word(c, 'Submit', 384, 652, 32, '#ffffff', 700, 'center');
  word(c, 'Layout', 536, 506, 28, '#5b61b8'); box(c, 536, 528, 208, 62, 31, '#d9d6fb'); box(c, 540, 532, 102, 54, 27, '#ffffff'); word(c, 'Grid', 591, 570, 28, '#14151b', 700, 'center'); word(c, 'List', 692, 570, 28, '#7a7fb0', 700, 'center'); [0, 1, 2].forEach((i) => box(c, 536 + i * 72, 612, 64, 72, 12, ['#6d74ff', '#e23d9a', '#ff9b45'][i] ?? '#ffffff'));
  // the back of a component: its name in code
  ['Chart', 'Stat', 'Latency', 'Donut', 'Rating', 'Switch'].forEach((n, i) => { const x = 768 + (i % 2) * 128, y = Math.floor(i / 2) * 128; c.fillStyle = '#2a2f66'; c.fillRect(x, y, 128, 128); c.strokeStyle = '#5b63c9'; c.lineWidth = 3; c.strokeRect(x + 9, y + 9, 110, 110); word(c, `<${n}/>`, x + 64, y + 70, 20, '#dfe2ff', 700, 'center', MONO); });
  // the four groups, on the back of the keys
  [['color', ['#6d74ff', '#e23d9a', '#ff9b45', '#12a594']], ['type', ['#c8ccf0', '#9aa3ff', '#6d74ff', '#4c5393']], ['space', ['#5fe0b0', '#38b98a', '#1f8f69', '#14634a']], ['motion', ['#ffd36b', '#ffb35c', '#ff8f4d', '#e2622b']]].forEach(([n, h], i) => {
    const x = i * 192, y = 712; c.fillStyle = '#1b1e3c'; c.fillRect(x, y, 192, 192); c.strokeStyle = '#434a8c'; c.lineWidth = 3; c.strokeRect(x + 10, y + 10, 172, 172); word(c, String(n), x + 24, y + 52, 32, '#ffffff', 700, 'left', MONO);
    /** @type {string[]} */ (h).forEach((q, j) => { if (i === 0) box(c, x + 24 + j * 37, y + 78, 32, 82, 6, q); else if (i === 1) word(c, 'Aa', x + 24 + j * 38, y + 150, 20 + j * 7, q, 800); else if (i === 2) box(c, x + 24, y + 74 + j * 24, 36 + j * 36, 16, 4, q); else { c.strokeStyle = q; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 24, y + 160 - j * 6); c.bezierCurveTo(x + 60 + j * 16, y + 160, x + 90 - j * 12, y + 76, x + 166, y + 76 + j * 8); c.stroke(); } });
  });
  // its name
  c.fillStyle = '#151837'; c.fillRect(768, 384, 256, 96); word(c, 'SIGIL UI', 896, 449, 50, '#ffffff', 800, 'center');
}

/** A key's outline, `r` half a side, its inner corner cut back to `n`. */
const L = (/** @type {number} */ r, /** @type {number} */ n, /** @type {number} */ q) => poly([[-r, -r, q], [r, -r, q], [r, n, q * 0.8], [n, n, q * 0.8], [n, r, q * 0.8], [-r, r, q]]);
const CELL = [[0, 200], [256, 200], [512, 200], [0, 456], [256, 456], [512, 456]], EDGE = ['#7a4dff', '#1c9c63', '#ff7a2e', '#12a594', '#f5a300', '#e23d9a'];

/** @param {any} k @returns {{ g: any, hover: number, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), body = k.group(0, 2.05, 0, g), foil = k.foil('#cfc6ff', { rough: 0.2, metal: 0.5 }), W = suit(k, paint, { eye: '#9fe8ff', rose: '#ff6ec7', lamp: '#8f97ff' }, { coat: 0.8 });

  // ---- the figure: a narrow cuirass round the gem, a waist, a collar
  const b = W.part(); b.add(slab(poly([[-0.4, 0.42, 0.06], [-0.16, 0.46, 0.05], [0, 0.38, 0.04], [0.16, 0.46, 0.05], [0.4, 0.42, 0.06], [0.34, 0.06, 0.08], [0.16, -0.42, 0.05], [0, -0.56, 0.03], [-0.16, -0.42, 0.05], [-0.34, 0.06, 0.08]]), 0.4, 0.09, 3, 5), WHITE, 'gloss').add(slab(poly([[-0.33, 0.38, 0.05], [0.33, 0.38, 0.05], [0.28, 0.04, 0.06], [0.1, -0.4, 0.04], [-0.1, -0.4, 0.04], [-0.28, 0.04, 0.06]]), 0.45, 0.05, 2, 4), NIGHT, 'gloss');
  b.add(limb([[0, -0.3, 0], [0, -0.52, 0], [0, -0.74, 0]], [0.19, 0.14, 0.2], 10, 14, 0.8), NIGHT, 'matte').add(tor(0.185, 0.03, 26), GOLD, 'steel', 0, -0.6, 0, HI).add(limb([[0, 0.36, -0.02], [0, 0.62, 0.02]], [0.13, 0.09], 6, 12), NIGHT, 'matte').add(tor(0.15, 0.028, 24), GOLD, 'steel', 0, 0.44, 0, HI);
  b.add(tor(0.29, 0.055, 8), GOLD, 'steel', 0, 0.06, 0.24, 0, 0, Math.PI / 8).add(cyl(0.27, 0.1, 8), INK, 'gloss', 0, 0.06, 0.2, HI, 0, 0); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * HI; b.add(slab(L(0.1, 0.04, 0.02), 0.07, 0.015, 2, 3).rotateZ(i * HI + HI), i === 2 ? PERI : INK, 'gloss', Math.cos(a) * 0.36, 0.06 + Math.sin(a) * 0.36, 0.24); }
  // the back: a spine of light, the name
  b.add(rbox(0.3, 0.34, 0.08, 0.03), INK, 'gloss', 0, 0.12, -0.2).print([768, 384, 256, 96], 0.27, 0.1, 0, 0.2, -0.2415, 0, Math.PI); for (let i = 0; i < 4; i++) b.add(rbox(0.12, 0.03, 0.03, 0.01, 1), '#000000', 'lamp', 0, 0.1 - i * 0.055, -0.235); b.seal(body);
  const stone = k.mesh(gem(0.25, 8, 1.0, 0.8).rotateX(HI), k.crystal('#ff7bd0', { glow: 0.7 }), 0, 0.06, 0.27, body);
  // the lap: long kites that hang and stir
  const KITE = 9, skirt = W.part(); skirt.add(slab(poly([[-0.15, 0.04, 0.03], [0.15, 0.04, 0.03], [0.23, -0.5, 0.05], [0, -1.3, 0.02], [-0.23, -0.5, 0.05]]), 0.06, 0.02, 2, 4), '#ffffff', 'gloss').add(slab(poly([[-0.03, -0.02], [0.03, -0.02], [0.05, -0.55], [0, -1.02], [-0.05, -0.55]]), 0.075, 0.01, 1, 3), GOLD, 'steel'); const kites = new THREE.InstancedMesh(skirt.geo(), W.m, KITE), O = new THREE.Object3D(), C = new THREE.Color(); kites.castShadow = kites.receiveShadow = true; kites.frustumCulled = false; body.add(kites); for (let i = 0; i < KITE; i++) kites.setColorAt(i, C.set(i % 3 === 0 ? WHITE : i % 3 === 1 ? PERI : '#262a5e'));

  // ---- the mask, its horns, and the halo of looks
  const head = k.group(0, 0.7, 0.05, body), h = W.part(); h.add(slab(poly([[-0.2, 0.16, 0.05], [-0.1, 0.28, 0.05], [0.1, 0.28, 0.05], [0.2, 0.16, 0.05], [0.18, -0.06, 0.05], [0, -0.28, 0.03], [-0.18, -0.06, 0.05]]), 0.28, 0.08, 3, 4), WHITE, 'gloss', 0, 0.06, 0.03).add(slab(poly([[-0.17, 0.08, 0.02], [-0.02, 0.02, 0.01], [-0.02, -0.18], [0.02, -0.18], [0.02, 0.02, 0.01], [0.17, 0.08, 0.02], [0.16, -0.05, 0.02], [0.05, -0.06], [0, -0.21], [-0.05, -0.06], [-0.16, -0.05, 0.02]]), 0.05, 0.012, 1, 3), INK, 'gloss', 0, 0.07, 0.165).add(new THREE.SphereGeometry(0.21, 18, 14), NIGHT, 'gloss', 0, 0.1, -0.05);
  h.add(gem(0.055, 6, 0.8, 1).rotateX(HI), '#000000', 'rose', 0, 0.21, 0.185); for (const s of [-1, 1]) { h.add(limb([[s * 0.14, 0.22, 0.02], [s * 0.3, 0.36, -0.04], [s * 0.36, 0.62, -0.1], [s * 0.28, 0.88, -0.1]], [0.065, 0.06, 0.04, 0.008], 18, 8, 0.6), GOLD, 'steel').add(slab(poly([[0, 0.1], [0.12, 0.16], [0.09, -0.06], [0, -0.16]].map(([x = 0, y = 0]) => [x * s, y])), 0.12, 0.025, 1), PERI, 'gloss', s * 0.17, 0.02, 0.05); } h.add(slab(poly([[-0.05, 0], [0.05, 0], [0, 0.34]]), 0.05, 0.015, 1), GOLD, 'steel', 0, 0.3, 0.05, -0.2); h.seal(head);
  const eyes = k.group(0, 0.09, 0.198, head); { const e = W.part(); for (const s of [-1, 1]) { const q = [[0.025, -0.03], [0.13, -0.012], [0.145, 0.048], [0.03, 0.002]].map(([x = 0, y = 0]) => [x * s, y]); e.add(slab(poly(s > 0 ? q : q.reverse()), 0.02, 0.003, 1), '#000000', 'eye'); } e.seal(eyes).castShadow = false; }
  const halo = k.group(0, 0.82, -0.2, body), chips = new THREE.InstancedMesh(rbox(0.045, 0.13, 0.04, 0.012, 1), k.mat('#ffffff', { rough: 0.25, emissive: '#ffffff', emissiveIntensity: 0.12 }), 44); for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; O.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0); O.rotation.set(0, 0, a - HI); O.scale.set(1, i % 11 ? 1 : 1.7, 1); O.updateMatrix(); chips.setMatrixAt(i, O.matrix); chips.setColorAt(i, C.setHSL(((i * 8.2) / 360 + 0.65) % 1, 0.9, 0.6)); } halo.add(chips); O.scale.setScalar(1);

  // ---- the wings: the four keys, each with its control on the face, its values on the back, and three cards beyond it
  const wings = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx = 1, sy = 1], i) => {
    const w = k.group(0, 0.06, -0.24, body), q = k.group(sx * 0.7, sy * 0.68, 0, w), turn = [-HI, Math.PI, HI, 0][i] ?? 0, p = W.part(), R = 0.52; k.mesh(slab(L(R, 0.22, 0.12), 0.24, 0.07, 3, 5).rotateZ(turn), foil, 0, 0, 0, q);
    p.add(slab(L(R - 0.07, 0.17, 0.08), 0.26, 0.03, 2, 5).rotateZ(turn), i === 2 ? PERI : INK, 'gloss', 0, 0, 0.012).add(rbox(0.72, 0.72, 0.05, 0.05), NIGHT, 'gloss', sx * 0.03, sy * 0.03, -0.125).print([i * 192, 712, 192, 192], 0.64, 0.64, sx * 0.03, sy * 0.03, -0.1515, 0, Math.PI).add(limb([[-sx * 0.72, -sy * 0.62, 0.04], [-sx * 0.54, -sy * 0.5, -0.1], [-sx * 0.36, -sy * 0.36, -0.13]], [0.07, 0.06, 0.05], 12, 10), GOLD, 'steel');
    const cx = sx * 0.07, cy = sy * 0.07, f = 0.15; if (i === 0) p.add(rbox(0.4, 0.38, 0.05, 0.08), '#12a594', 'gloss', cx, cy, f).add(slab(poly([[-0.12, 0.0], [-0.07, 0.055], [-0.02, 0.0], [0.1, 0.12], [0.15, 0.065], [-0.02, -0.105]]), 0.04, 0.008, 1), '#ffffff', 'gloss', cx - 0.01, cy, f + 0.04);
    if (i === 1) p.add(rbox(0.54, 0.055, 0.04, 0.02), '#4a4f7c', 'gloss', cx, cy, f).add(rbox(0.32, 0.06, 0.05, 0.02), '#ff9b45', 'gloss', cx - 0.11, cy, f + 0.005).add(cyl(0.085, 0.09, 20), '#ffffff', 'gloss', cx + 0.06, cy, f + 0.03, HI);
    if (i === 2) for (let m = 0; m < 4; m++) p.add(slab(L(0.1, 0.038, 0.025), 0.05, 0.014, 2, 3).translate(-0.115, -0.115, 0).rotateZ(m * HI), m === 1 ? INK : '#ffffff', 'gloss', cx, cy, f + 0.02);
    if (i === 3) p.add(rbox(0.5, 0.26, 0.05, 0.12, 4), '#3a3f86', 'gloss', cx, cy, f).add(new THREE.SphereGeometry(0.105, 18, 12).scale(1, 1, 0.6), '#ffffff', 'gloss', cx + 0.11, cy, f + 0.04);
    [[0.74, 0.1, 0.5, 0.1], [0.76, 0.62, 0.56, 0.42], [0.22, 0.78, 0.48, 0.84]].forEach(([x = 0, y = 0, z = 0.5, r = 0], j) => { const c = (i * 3 + j) % 6, [u = 0, v = 0] = CELL[c] ?? [], rz = -sx * sy * (r - 0.4) * 0.55 ; p.add(rbox(z, z, 0.06, 0.05), EDGE[c] ?? PERI, 'gloss', sx * x, sy * y, -0.1 - j * 0.045, 0, 0, rz).print([u, v, 256, 256], z * 0.9, z * 0.9, sx * x, sy * y, -0.0675 - j * 0.045, 0, 0, rz).print([768 + (c % 2) * 128, Math.floor(c / 2) * 128, 128, 128], z * 0.86, z * 0.86, sx * x, sy * y, -0.1325 - j * 0.045, 0, Math.PI, -rz); });
    p.seal(q); return { w, q, sx, sy };
  });

  // ---- the arms, and the glaive in the right hand
  const arms = [1, -1].map((s) => {
    const up = k.group(s * 0.44, 0.34, 0.04, body), low = k.group(0, -0.46, 0, up), hand = k.group(0, -0.44, 0, low), u = W.part(), f = W.part(), p = W.part();
    u.add(slab(poly([[-0.17, -0.12, 0.03], [0.17, -0.12, 0.03], [0.21, 0.08, 0.05], [0, 0.2, 0.05], [-0.21, 0.08, 0.05]]), 0.34, 0.08, 3, 4), WHITE, 'gloss', s * 0.03, 0.06, 0, 0, 0, -s * 0.35).add(rbox(0.08, 0.05, 0.36, 0.02), GOLD, 'steel', s * 0.08, 0.17, 0, 0, 0, -s * 0.35).add(limb([[0, 0, 0], [0, -0.2, 0.01], [0, -0.46, 0]], [0.11, 0.1, 0.075], 12, 12), NIGHT, 'gloss').add(slab(L(0.11, 0.045, 0.03), 0.06, 0.015, 2, 3), PERI, 'gloss', s * 0.1, -0.24, 0.0, 0, s * HI, 0).seal(up);
    f.add(new THREE.SphereGeometry(0.09, 14, 10), GOLD, 'steel').add(limb([[0, 0, 0], [0, -0.22, 0], [0, -0.42, 0]], [0.075, 0.09, 0.06], 12, 12), NIGHT, 'gloss').add(slab(poly([[-0.12, 0.02, 0.03], [0.12, 0.02, 0.03], [0.15, -0.3, 0.04], [0, -0.42, 0.03], [-0.15, -0.3, 0.04]]), 0.12, 0.04, 2, 3), WHITE, 'gloss', s * 0.07, 0.0, 0.02, 0, s * 1.2, 0).add(rbox(0.02, 0.2, 0.05, 0.008, 1), '#000000', 'lamp', s * 0.135, -0.17, 0.04, 0, s * 1.2 - s * HI).seal(low);
    if (s < 0) fist((q, part) => p.add(q, part === 'palm' ? WHITE : STEEL, part === 'palm' ? 'gloss' : 'steel'), { r: 0.04, w: 0.2, t: 0.06, s: 1, round: 0.018 });
    else { p.add(rbox(0.19, 0.2, 0.09, 0.03), WHITE, 'gloss', 0, -0.11, 0); for (let i = 0; i < 4; i++) { let y = -0.2, z = 0, a = -0.1; const x = (i - 1.5) * 0.052, r = (i - 1.5) * 0.13; for (let j = 0; j < 3; j++) { const l = (i % 3 ? 0.085 : 0.072) - j * 0.012; a += 0.16 + (i > 1 ? 0.14 : 0); p.add(rbox(0.044, l * 1.06, 0.05, 0.014, 1).rotateX(a).rotateZ(r), STEEL, 'steel', x + r * (0.05 + j * 0.08), y - (Math.cos(a) * l) / 2, z - (Math.sin(a) * l) / 2); y -= Math.cos(a) * l; z -= Math.sin(a) * l; } } for (let j = 0; j < 2; j++) p.add(rbox(0.05, 0.09, 0.055, 0.015, 1), STEEL, 'steel', -0.115 - j * 0.03, -0.1 - j * 0.075, -0.02 - j * 0.02, 0.2, 0, -0.45); }
    p.seal(hand); return { s, up, low, hand };
  });
  // the shaft runs along the fist's own x, through the middle of the grip
  const staff = k.group(0, -0.11, -0.04, arms[1]?.hand); { const p = W.part(); p.add(cyl(0.032, 2.3, 12), INK, 'gloss', 0.1, 0, 0, 0, 0, HI).add(cyl(0.041, 0.34, 12), PERI, 'matte', 0, 0, 0, 0, 0, HI); for (const x of [-0.2, 0.2, 0.62, 1.02]) p.add(cyl(0.05, 0.05, 12), GOLD, 'steel', x, 0, 0, 0, 0, HI); p.add(gem(0.09, 6), '#000000', 'rose', -1.1, 0, 0, 0, 0, HI); for (let i = 0; i < 4; i++) p.add(slab(L(0.13, 0.05, 0.03), 0.09, 0.025, 2, 3).translate(-0.15, -0.15, 0).rotateZ(i * HI), i === 1 ? PERI : INK, 'gloss', 1.34, 0, 0).add(slab(L(0.145, 0.06, 0.035), 0.05, 0.012, 1, 3).translate(-0.15, -0.15, 0).rotateZ(i * HI), GOLD, 'steel', 1.34, 0, 0); p.seal(staff); }
  k.mesh(fuse([[1.6, 0, 0.17, 0.95, 0], [1.42, 0.24, 0.09, 0.46, 0.75], [1.42, -0.24, 0.09, 0.46, -0.75]].map(([x = 0, y = 0, r = 0.1, l = 0.5, a = 0]) => shard(r, l, 4).scale(1, 1, 0.42).rotateZ(-HI + a).translate(x, y, 0))), k.crystal('#a99bff', { glow: 0.6 }), 0, 0, 0, staff);
  const v3 = [0, 0, 0], r3 = [0, 0, 0], d3 = [0, 0, 0], o3 = [0, 0, 0], core = stone.material, tip = staff.children[1]?.material;

  return { g, hover: 0.3, tick(t, a) {
    const c = a.charge, s = a.strike, q = a.hurt, go = Math.max(0, a.go), sh = Math.sin(t * 52) * q, br = Math.sin(t * 1.4); W.m.emissiveIntensity = 1 + Math.sin(t * 2.3) * 0.12 + c * 0.7 + s * 0.4; core.emissiveIntensity = 0.65 + Math.sin(t * 2.3) * 0.12 + c * 1.1 + s * 0.7; if (tip) tip.emissiveIntensity = 0.5 + c * 1.3 + s * 1.1;
    body.position.set(sh * 0.05, 2.05 + br * 0.05 + c * 0.12 - s * 0.06, s * 0.4 - c * 0.18 - q * 0.22); body.rotation.set(0.05 + br * 0.015 - c * 0.12 + s * 0.24 - q * 0.36 + go * 0.4, 0.06 - c * 0.24 + s * 0.4, -0.06 + sh * 0.05); stone.rotation.z = t * 0.6 + c * 3; halo.rotation.z = t * 0.25 + c * 2.4; halo.scale.setScalar(1 + c * 0.14);
    head.rotation.set(0.04 + c * 0.14 - s * 0.2 + q * 0.4 - go * 0.3, -0.12 + Math.sin(t * 0.6) * 0.1 * (1 - c) + c * 0.32 - s * 0.4, 0.05 + sh * 0.05); eyes.scale.y = Math.sin(t * 1.6) > 0.985 || q > 0.3 ? 0.15 : 1 + c * 0.3;
    // the X breathes, opens wide on the charge and folds back into the blow
    for (const w of wings) { const beat = Math.sin(t * 1.4 + (w.sy > 0 ? 0 : 0.7)) * 0.07 + go * Math.sin(t * 12) * 0.3; w.w.rotation.set(w.sy * (0.1 + s * 0.12), w.sx * (0.1 + beat - c * 0.22 + s * 0.4 + q * 0.4 + go * 0.4), w.sx * w.sy * (0.05 + Math.sin(t * 1.4) * 0.02 + c * 0.05 - s * 0.16 - q * 0.12)); w.w.scale.setScalar(1 + c * 0.07); }
    for (let i = 0; i < KITE; i++) { const f = (i / KITE) * TAU + 0.35, sw = Math.sin(t * 1.7 + i * 1.3) * 0.05; O.position.set(Math.sin(f) * 0.17, -0.66, Math.cos(f) * 0.13); O.rotation.set(-0.16 - sw - c * 0.14 - s * 0.1, 0, sw * 0.6, 'YXZ'); O.rotation.y = f; O.scale.set(1, i % 3 ? 0.86 : 1.02, 1); O.updateMatrix(); kites.setMatrixAt(i, O.matrix); } O.rotation.order = 'XYZ'; O.scale.setScalar(1); kites.instanceMatrix.needsUpdate = true; kites.rotation.set(go * 0.5 + s * 0.25 - q * 0.2, 0, sh * 0.04);
    for (const m of arms) {
      if (m.s < 0) { blend(v3, a, [-0.92, -0.08, 0.5], [-0.86, 0.5, -0.16], [-0.22, 0.1, 0.92], [-1.0, 0.1, 0.1]); blend(d3, a, [-0.34, 1, 0.16], [-0.3, 0.75, -0.7], [0.12, 0.12, 1], [-0.7, 0.7, -0.2]); blend(o3, a, [-1, 0, 0.2], [-1, -0.2, 0.3], [-0.9, 0.5, 0], [-1, 0, 0]); }
      else { blend(v3, a, [0.72, 0.12, 0.66], [0.42, 0.42, 0.78], [0.95, 0.2, -0.3], [0.95, 0.3, 0.2]); blend(r3, a, [-2.1, -0.4, 0.15], [-2.7, 0, 0], [-0.4, 0, 0.7], [-1.4, 0, 0.7]); }
      v3[1] = (v3[1] ?? 0) + Math.sin(t * 1.4 + m.s) * 0.02; reach(m.up, m.low, 0.46, 0.44, v3, [m.s * 0.9, -0.8, -0.4], m.hand, r3); if (m.s < 0) grasp(m.up, m.low, m.hand, d3, o3);
    }
  } };
}
