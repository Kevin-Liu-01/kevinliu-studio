// The blue one: a jelly of solid pixels sat on his keyboard, with three small helpers, a pointer and a button to press
import { THREE, TAU, FACE, rbox, cyl, tor, poly, slab, mergeGeometries } from '../kit.js';

const MONO = '"Katagami Mono", ui-monospace, Menlo, monospace', BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Solids of one finish, each in its own colour, joined into one mesh. `shade(x, y, z)` darkens or heats a corner. */
const bin = (k, shade = /** @type {(x: number, y: number, z: number) => number} */ (() => 1)) => {
  const l = /** @type {any[]} */ ([]), C = new THREE.Color();
  const add = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo; if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); C.set(c);
    const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const s = shade(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = C.r * s; a[i * 3 + 1] = C.g * s; a[i * 3 + 2] = C.b * s; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); l.push(g); return add;
  };
  add.geo = () => mergeGeometries(l); add.into = (m, parent, x = 0, y = 0, z = 0) => k.mesh(mergeGeometries(l), m, x, y, z, parent);
  return add;
};
/** A solid of pixels as one skin: only the open faces, each corner darkened by the pixels that crowd it. */
const skin = (w, h, d, S, at) => {
  const W = w + 2, H = h + 2, cell = Array.from({ length: W * H * (d + 2) }, () => null), id = (x, y, z) => x + 1 + (y + 1) * W + (z + 1) * W * H, C = new THREE.Color(), seen = new Map(), P = /** @type {number[]} */ ([]), N = /** @type {number[]} */ ([]), U = /** @type {number[]} */ ([]), K = /** @type {number[]} */ ([]);
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cell[id(x, y, z)] = at(x, y, z);
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((n) => { const u = n[1] ? [1, 0, 0] : [0, 1, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; return [n, u, v]; }), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], LIGHT = [0.5, 0.7, 0.86, 1];
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = cell[id(x, y, z)]; if (!c) continue; if (!seen.has(c)) { C.set(c); seen.set(c, [C.r, C.g, C.b]); } const col = seen.get(c);
    for (const [n, u, v] of DIR) {
      const X = x + n[0], Y = y + n[1], Z = z + n[2]; if (cell[id(X, Y, Z)]) continue;
      const ao = Q.map(([i, j]) => { const a = cell[id(X + u[0] * i, Y + u[1] * i, Z + u[2] * i)] ? 1 : 0, b = cell[id(X + v[0] * j, Y + v[1] * j, Z + v[2] * j)] ? 1 : 0, e = cell[id(X + u[0] * i + v[0] * j, Y + u[1] * i + v[1] * j, Z + u[2] * i + v[2] * j)] ? 1 : 0; return LIGHT[a && b ? 0 : 3 - a - b - e]; });
      for (const r of ao[0] + ao[2] > ao[1] + ao[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0]) { const [i, j] = Q[r]; P.push((x - w / 2 + 0.5 + (n[0] + u[0] * i + v[0] * j) / 2) * S, (y + 0.5 + (n[1] + u[1] * i + v[1] * j) / 2) * S, (z - d / 2 + 0.5 + (n[2] + u[2] * i + v[2] * j) / 2) * S); N.push(n[0], n[1], n[2]); U.push(i / 2 + 0.5, j / 2 + 0.5); K.push(col[0] * ao[r], col[1] * ao[r], col[2] * ao[r]); }
    }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', K, 3]]) g.setAttribute(String(k), new THREE.Float32BufferAttribute(/** @type {any} */ (v), Number(n))); return g;
};

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), S = 0.082, VC = { vertexColors: true }, uT = { value: 0 }, uJ = { value: 0 };
  // each pixel has a lit rim, so close up they are blocks and not squares
  const tile = tex(k, 32, 32, (c) => { c.fillStyle = '#f1f1f1'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 32, 3); c.fillRect(0, 0, 3, 32); c.fillStyle = '#c4c4c8'; c.fillRect(0, 29, 32, 3); c.fillRect(29, 0, 3, 32); });
  const jelly = k.mat('#ffffff', { ...VC, map: tile, rough: 0.28, coat: 0.7 }), old = jelly.onBeforeCompile; jelly.onBeforeCompile = (sh) => { old(sh); Object.assign(sh.uniforms, { uT, uJ }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uJ;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(uT*2.3 + position.y*1.8)*uJ*position.y; transformed.z += cos(uT*1.9 + position.y*1.6)*uJ*.7*position.y;'); };
  const black = k.mat('#0a0d18', { rough: 0.12, coat: 1 }), white = k.lit('#ffffff', 0.95), matte = k.mat('#ffffff', { ...VC, rough: 0.55 }), metal = k.mat('#ffffff', { ...VC, rough: 0.3, metal: 0.8 });
  const blob = (w, h, d, ramp, L1, L2) => skin(w, h, d, S, (x, y, z) => {
    const X = (x - (w - 1) / 2) / (w / 2), Y0 = h * 0.42, Y = (y - Y0) / (y > Y0 ? h - Y0 : Y0 + h * 0.06), Z = (z - (d - 1) / 2) / (d / 2); if (Math.abs(X) ** 2.35 + Math.abs(Y) ** 2.3 + Math.abs(Z) ** 2.35 >= 1) return null;
    const m = Math.hypot(X, Y, Z) || 1, a = (X * L1[0] + Y * L1[1] + Z * L1[2]) / m, b = ((X * L2[0] + Y * L2[1] + Z * L2[2]) / m) * 0.86, l = (Math.max(a, b) * 0.6 + 0.34) * (ramp.length - 1); return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l + (BAYER[((y + z) % 4) * 4 + ((x + z) % 4)] + 0.5) / 16)))];
  });

  // ---------------------------------------------------------------- him
  const Y0 = 0.3, him = k.group(0, Y0, -0.06, g), body = k.group(0, 0, 0, him); const LA = [-0.52, 0.66, 0.54], LB = [0.5, 0.62, -0.6];
  k.mesh(blob(26, 24, 23, ['#1b37b4', '#2348d6', '#2f5cf0', '#3f78fb', '#4a9bff', '#58c2ff', '#7fe0ff', '#dcfcff'], LA, LB), jelly, 0, 0, 0, body);
  const px = (cells, m, z, deep, parent, s = S) => k.mesh(mergeGeometries(cells.map(([x, y, w = 1, h = 1]) => new THREE.BoxGeometry(s * w, s * h, s * deep).translate((x + (w - 1) / 2) * s, (y + (h - 1) / 2) * s, 0).toNonIndexed())), m, 0, 0, z, parent);
  // his face is pixels too, each one sat on the curve of him wherever it moves to
  const front = (x, y) => { const X = Math.abs(x) / 13, Y = Math.abs(y - 10.08) / (y > 10.08 ? 13.92 : 11.52), r = 1 - X ** 2.35 - Y ** 2.3; return Math.ceil(Math.max(0, r) ** (1 / 2.35) * 11.5) * S - S * 0.85; };
  const EYE = /** @type {number[][]} */ ([]), DOT = /** @type {number[][]} */ ([]); for (const s of [-1, 1]) { for (let y = -3; y < 4; y++) for (let x = -2; x < 3; x++) if (Math.abs(x) < 2 || Math.abs(y) < 3) EYE.push([s, x, y]); for (const [x, y] of [[0, 1], [0, 2], [0, 3], [-1, 2], [1, 2], [1, -2]]) DOT.push([s, x, y]); } const LIP = [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]], nE = EYE.length;
  const pix = (m, n) => { const o = new THREE.InstancedMesh(new THREE.BoxGeometry(S * 1.01, S * 1.01, S * 1.3), m, n); o.frustumCulled = false; body.add(o); return o; }, inks = pix(black, nE + LIP.length + 3), dots = pix(white, DOT.length);
  // a tuft on top: the bit of him that hears
  const tuft = k.group(-0.05, 1.93, 0, body); k.mesh(skin(7, 8, 3, S, (x, y, z) => { const on = z === 1 && ((x === 3 && y < 4) || (x === 4 && y > 2 && y < 6) || (x === 3 && y === 6) || (x === 2 && y === 6)); return on ? (y > 4 ? '#dcfcff' : '#58c2ff') : null; }), jelly, 0, 0, 0, tuft);
  const spark = k.mat('#bdf4ff', { glow: 1.4 }), stars = [[-1.16, 1.86, 0.3], [0.86, 2.12, -0.35], [-0.95, 1.2, -0.9]].map(([x, y, z], i) => { const o = k.group(x, y, z, g); px([[0, -1, 1, 3], [-1, 0, 3, 1]], spark, 0, 1, o, S * (i ? 0.62 : 0.8)).castShadow = false; return o; });

  // ---------------------------------------------------------------- the helpers: up to three more of him
  const crew = [[-1.1, 0.62, 10, ['#0d7a4c', '#17a562', '#2fd07a', '#63ee9c', '#c9ffdc'], 0.45, 0], [1.02, 0.66, 10, ['#b83a10', '#e4561b', '#ff7a33', '#ffa35e', '#ffe0c0'], -0.4, 1], [1.0, -0.62, 9, ['#4a2fc0', '#6a4bea', '#8d70ff', '#b39fff', '#ece5ff'], 0.5, 2]].map(([x, z, n, ramp, yaw, kind]) => {
    const o = k.group(Number(x), Y0, Number(z), g), w = Number(n), h = w - 1; o.rotation.y = Number(yaw); k.mesh(blob(w, h, w - 1, ramp, LA, LB), jelly, 0, 0, 0, o); const f = k.group(0, h * S * 0.47, ((w - 1) / 2) * S - 0.02, o), cells = kind === 0 ? [[-3, 1], [-2, 0], [-3, -1], [3, 1], [2, 0], [3, -1]] : kind === 1 ? [[-3, -1], [-2, 0], [-1, -1], [1, -1], [2, 0], [3, -1]] : [[-2, -1, 1, 2], [2, -1, 1, 2]]; px(cells, black, 0, 1.2, f, S * 0.92); return [o, f, Number(z)];
  });

  // ---------------------------------------------------------------- the keyboard
  const KW = 2.9, KD = 1.96, P = 0.232, rows = 8, cols = 12, X0 = (-(cols - 1) / 2) * P, Z0 = (-(rows - 1) / 2) * P;
  const base = bin(k), trim = bin(k); base(rbox(KW, 0.17, KD, 0.075, 3), '#14222b', 0, 0.105, 0)(rbox(KW - 0.1, 0.03, KD - 0.1, 0.012, 2), '#0b141a', 0, 0.19, 0); for (const x of [-1.2, 1.2]) for (const z of [-0.8, 0.8]) base(cyl(0.09, 0.04, 16), '#070d11', x, 0.02, z); trim(rbox(KW + 0.012, 0.016, KD + 0.012, 0.008, 1), '#5f7884', 0, 0.12, 0);
  // the back edge: two ports, a switch, the cable's collar
  for (const x of [-0.9, -0.66]) trim(rbox(0.13, 0.05, 0.03, 0.02, 2), '#9fb3bd', x, 0.1, -KD / 2)(rbox(0.09, 0.022, 0.034, 0.01, 1), '#06090c', x, 0.1, -KD / 2 - 0.002); trim(cyl(0.05, 0.1, 18, 0.036), '#9fb3bd', 0.2, 0.1, -KD / 2 - 0.05, -Math.PI / 2)(rbox(0.11, 0.045, 0.03, 0.015, 1), '#9fb3bd', 0.9, 0.1, -KD / 2);
  const legends = ['esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'id', 'tab', ...'QWERTYUIOP', 'del', 'caps', ...'ASDFGHJKL', ';', 'ret', 'shift', ...'ZXCVBNM', ',', '.', 'up', 'fn', 'ctl', 'opt', 'cmd', '', '', '', 'cmd', 'opt', '<', 'v', '>'], LET = (c, r) => (r < 3 ? '' : legends[(r - 3) * 12 + c] ?? '');
  const caps = tex(k, 1024, 684, (c, w, h) => { c.fillStyle = '#22343e'; c.fillRect(0, 0, w, h); const u = w / cols, v = h / rows; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const s = LET(q, r), hot = s === 'ret', id = s === 'id', x = q * u, y = r * v; c.fillStyle = hot ? '#2f6bff' : id ? '#0f1d25' : q % 11 === 0 || r === 7 ? '#2f4450' : '#3b525e'; c.fillRect(x, y, u, v); const gr = c.createLinearGradient(0, y, 0, y + v); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = gr; c.fillRect(x, y, u, v); if (id) { c.strokeStyle = '#7dffd0'; c.lineWidth = 3; for (const e of [6, 13, 20, 27]) { c.beginPath(); c.arc(x + u / 2, y + v / 2 + 4, e, -2.7 + e * 0.02, 0.2 + e * 0.03); c.stroke(); } } else { c.fillStyle = hot ? '#fff' : '#c8f0e6'; c.font = `600 ${s.length > 1 ? 25 : 42}px ${MONO}`; c.textAlign = 'center'; c.fillText(s, x + u / 2, y + v / 2 + (s.length > 1 ? 9 : 15)); } } });
  const cap = (c, r, wide = 1) => { const o = rbox(P * wide - 0.034, 0.1, P - 0.034, 0.028, 2).translate(((wide - 1) / 2) * P, 0, 0), p = o.attributes.position, u = o.attributes.uv; for (let i = 0; i < p.count; i++) { const up = Math.max(0, Math.min(1, p.getY(i) * 10 + 0.5)); u.setXY(i, (c + 0.5 + (p.getX(i) / P) * (0.8 + up * 0.15)) / cols, 1 - (r + 0.5 + (p.getZ(i) / P) * (0.8 + up * 0.15)) / rows); } return o; };
  const ABS = k.mat('#ffffff', { map: caps, rough: 0.42 }), put = /** @type {any[]} */ ([]), typed = /** @type {any[]} */ ([]);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = X0 + c * P, z = Z0 + r * P; if (r === 7 && c > 4 && c < 8) { if (c === 5) put.push(cap(c, r, 3).translate(x, 0.235, z)); continue; } if (Math.hypot(x, (z + 0.06) * 1.05) < 0.62) continue; const s = LET(c, r); if (r > 3 && (s === 'ret' || 'SAVE'.includes(s)) && s) typed.push(k.mesh(cap(c, r), ABS, x, 0.235, z, g)); else put.push(cap(c, r).translate(x, 0.235, z)); }
  k.mesh(mergeGeometries(put), ABS, 0, 0, 0, g); const ring = k.lit('#7dffd0', 0.8); k.mesh(tor(0.1, 0.009, 24).rotateX(Math.PI / 2), ring, X0 + 11 * P, 0.29, Z0 + 3 * P, g).castShadow = false; base.into(matte, g); trim.into(metal, g);
  // what he hears, as bars along the front edge
  const BN = 31, bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.1, 0.012), k.lit('#58c2ff', 1.5), BN); bars.frustumCulled = false; g.add(bars);

  // ---------------------------------------------------------------- the button he is about to press, and his pointer
  const save = k.group(1.12, 1.62, 0.42, g), SB = bin(k); SB(rbox(0.86, 0.5, 0.05, 0.04, 3), '#101a21'); for (const [x, y, r] of [[-1, 1, 0], [1, 1, -1], [1, -1, 2], [-1, -1, 1]]) SB(slab(poly([[0, 0], [0, -0.13], [0.026, -0.13], [0.026, -0.026], [0.13, -0.026], [0.13, 0]]), 0.03, 0.005, 1, 2), '#ffc233', x * 0.47, y * 0.29, 0.02, 0, 0, (r * Math.PI) / 2); SB.into(matte, save);
  const ui = tex(k, 640, 320, (c, w, h) => { c.fillStyle = '#101a21'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b3b45'; for (const [x, y, q] of [[40, 40, 300], [40, 74, 210]]) { c.beginPath(); c.roundRect(x, y, q, 16, 8); c.fill(); } c.fillStyle = '#ff6b5e'; for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff6b5e', '#ffc233', '#4fd97a'][i]; c.beginPath(); c.arc(520 + i * 32, 48, 9, 0, TAU); c.fill(); } }); const up = k.panel(0.8, 0.44, ui, { rough: 0.4, glow: 0 }); up.position.z = 0.0262; save.add(up); const ub = up.clone(); ub.rotation.y = Math.PI; ub.position.z = -0.0262; save.add(ub);
  const label = tex(k, 384, 128, (c) => { c.fillStyle = '#3f6bff'; c.fillRect(0, 0, 384, 128); c.fillStyle = '#fff'; c.font = `700 70px ${FACE}`; c.textAlign = 'center'; c.fillText('Save', 192, 88); }), btn = k.group(0, -0.075, 0.05, save); bin(k)(rbox(0.52, 0.19, 0.06, 0.03, 3), '#3f6bff').into(matte, btn); const lp = k.panel(0.44, 0.146, label, { rough: 0.4 }); lp.position.z = 0.031; btn.add(lp);
  const arrow = (e) => poly([[-e, e * 1.6, 0.012], [0.3 + e * 2, -0.27 - e * 0.6, 0.02], [0.155, -0.29 - e * 0.6, 0.006], [0.235 + e * 0.8, -0.46 - e * 0.6, 0.015], [0.16 - e * 0.4, -0.5 - e, 0.015], [0.085, -0.33 - e * 0.4, 0.006], [-e, -0.42 - e * 1.6, 0.012]]), ptr = k.group(1.2, 1.4, 0.8, g); k.mesh(slab(arrow(0.022), 0.05, 0.012, 2, 3), black, 0, 0, 0, ptr); k.mesh(slab(arrow(0), 0.085, 0.014, 2, 3), k.mat('#ffffff', { rough: 0.25, coat: 1 }), 0, 0, 0, ptr);

  const q = new THREE.Object3D();
  return { g, tick(t, a) {
    const c = a.charge, s = a.strike, h = a.hurt, b = Math.sin(t * 2.5); uT.value = t; uJ.value = 0.016 + c * 0.012 + h * 0.06 + s * 0.03;
    // squash to jump, stretch in the air
    const y = 1 + b * 0.03 - c * 0.2 + s * 0.16 - h * 0.12, r = 1 / Math.sqrt(y); body.scale.set(r, y, r); him.position.set(Math.sin(t * 41) * h * 0.05, Y0 + Math.max(0, b) * 0.025 + s * 0.14, -0.06 - c * 0.08 + s * 0.22); him.rotation.set(-c * 0.12 + s * 0.16, Math.sin(t * 0.6) * 0.1, Math.sin(t * 1.25) * 0.03);
    // his eyes move in whole pixels, and he blinks
    const lx = c > 0.05 ? 0 : Math.round(Math.sin(t * 0.63) * 1.5), ly = c > 0.05 ? 0 : Math.round(Math.sin(t * 0.41 + 1) * 0.9), lid = Math.min(t % 3.7 > 3.56 ? 0.1 : 1, 1 - h * 0.8);
    const pixel = (o, i, x, y, z, w = 1) => { q.position.set((x + 0.5) * S + Math.sin(t * 2.3 + (y + 0.5) * S * 1.8) * uJ.value * y * S, (y + 0.5) * S, z); q.rotation.set(0, 0, 0); q.scale.set(1, w, 1); q.updateMatrix(); o.setMatrixAt(i, q.matrix); };
    for (let i = 0; i < nE; i++) { const e = EYE[i], x = e[0] * 5.5 - 0.5 + e[1] + lx, y = 11 + e[2] + ly; pixel(inks, i, x, 11 + ly + e[2] * lid, front(x + 0.5, y), lid); }
    for (let i = 0; i < DOT.length; i++) { const e = DOT[i], x = e[0] * 5.5 - 0.5 + e[1] + lx, y = 11 + e[2] + ly; pixel(dots, i, x, 11 + ly + e[2] * lid, front(x + 0.5, y) + S * 0.09, lid); }
    const open = c * 1.4 + s * 2.4; for (let i = 0; i < 8; i++) { const e = LIP[i < 5 ? i : i - 4], x = e[0] - 0.5 + Math.round(lx * 0.6), y = 5.6 + (i < 5 ? e[1] : -0.4); pixel(inks, nE + i, x, y - (i < 5 ? 0 : open * 0.5), front(x + 0.5, 6), i < 5 ? 1 : 0.2 + open); }
    inks.instanceMatrix.needsUpdate = dots.instanceMatrix.needsUpdate = true; tuft.position.x = -0.05 + Math.sin(t * 2.3 + 3.5) * uJ.value * 1.95; tuft.rotation.z = Math.sin(t * 2.3 + 2.4) * 0.12 + h * 0.6 - s * 0.4; tuft.rotation.x = c * 0.3 * Math.sin(t * 24);
    for (let i = 0; i < 3; i++) { const o = crew[i][0], hop = Math.max(0, Math.sin(t * (3.1 + i * 0.4) + i * 2)), e = 1 + (hop - 0.4) * 0.1 - c * 0.22 + s * 0.2; o.position.y = Y0 + hop * 0.07 + s * 0.35 * (1 - i * 0.2); o.position.z = Number(crew[i][2]) + s * 0.3; o.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)); o.rotation.z = Math.sin(t * 37 + i) * h * 0.2; crew[i][1].scale.y = (t + i) % 3.1 > 3 ? 0.2 : 1; }
    for (let i = 0; i < typed.length; i++) { const w = Math.sin(t * (3 + c * 14) - i * 1.25); typed[i].position.y = 0.235 - (w > 0.86 ? 0.05 : 0) - (i === typed.length - 1 ? s * 0.05 : 0); }
    for (let i = 0; i < BN; i++) { const e = 1 - Math.abs(i - 15) / 15, v = (0.12 + (0.5 + 0.5 * Math.sin(t * 9 + i * 1.3) * Math.sin(t * 3.7 + i * 0.6)) * (0.45 + c)) * (0.3 + e * 0.7) * (1 - h * 0.7); q.position.set((i - 15) * 0.052, 0.105, KD / 2 + 0.004); q.scale.set(1, v, 1); q.updateMatrix(); bars.setMatrixAt(i, q.matrix); } bars.instanceMatrix.needsUpdate = true;
    ring.color.setRGB(0.49, 1, 0.82).multiplyScalar(0.7 + Math.max(0, Math.sin(t * 2)) * 0.5 + c * 2.4); for (let i = 0; i < 3; i++) { stars[i].scale.setScalar(0.65 + 0.4 * Math.sin(t * 2.6 + i * 2) + c * 0.5); stars[i].rotation.z = Math.round(t * 1.5 + i) % 2 ? 0 : Math.PI / 4; }
    save.position.y = 1.62 + Math.sin(t * 1.4) * 0.04; save.rotation.set(0.04, -0.32, Math.sin(t * 1.1) * 0.03 + h * 0.3); const press = Math.max(s, t % 3.2 > 2.95 ? 0.7 : 0); btn.position.z = 0.05 - press * 0.03; const w = 1 - Math.min(1, Math.max(0, (t % 3.2) - 0.6) / 1.4), go = w * w * (1 - c) * (1 - s); ptr.position.set(1.15 + go * 0.32 + c * 0.1, 1.5 + go * -0.34 + Math.sin(t * 1.4) * 0.04, 0.68 + go * 0.12 + c * 0.25 - press * 0.06); ptr.rotation.set(0, -0.3, 0.12 + go * 0.2 - h * 0.6);
  } };
}
