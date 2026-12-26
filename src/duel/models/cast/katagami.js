// The letter, still being drawn: plies of lacquer and paper, a red outline whose weight breathes, its points and
// handles, the drafting bed it stands on, and the pen at work on it
import { THREE, TAU, FACE, rng, rbox, cyl, ball, tor, lathe, rod, poly, slab, mergeGeometries } from '../kit.js';

const MONO = '"Katagami Mono", ui-monospace, Menlo, monospace';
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
/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), Y0 = 0.27, letter = k.group(0, Y0, -0.12, g), R = rng(8);
  const s = new THREE.Shape(); s.moveTo(-0.96, 1.68); s.bezierCurveTo(-0.82, 2.16, -0.4, 2.36, 0.06, 2.36); s.bezierCurveTo(0.64, 2.36, 0.98, 2.04, 0.98, 1.5); s.lineTo(0.98, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 0.3); s.bezierCurveTo(0.22, 0.04, -0.06, -0.05, -0.32, -0.05); s.bezierCurveTo(-0.78, -0.05, -1.02, 0.24, -1.02, 0.66); s.bezierCurveTo(-1.02, 1.18, -0.6, 1.38, 0.0, 1.42); s.lineTo(0.4, 1.46); s.lineTo(0.4, 1.56); s.bezierCurveTo(0.4, 1.8, 0.26, 1.92, 0.04, 1.92); s.bezierCurveTo(-0.18, 1.92, -0.3, 1.84, -0.38, 1.68); s.closePath();
  const h = new THREE.Path(); h.moveTo(0.4, 1.08); h.lineTo(0.02, 1.04); h.bezierCurveTo(-0.3, 1.0, -0.46, 0.88, -0.46, 0.68); h.bezierCurveTo(-0.46, 0.48, -0.32, 0.38, -0.12, 0.38); h.bezierCurveTo(0.2, 0.38, 0.4, 0.6, 0.4, 0.9); h.closePath(); s.holes.push(h);

  // the weight axis: every corner knows which way is bolder, so one number thickens the whole letter
  const CV = 16, rims = [s, h].map((path, hole) => {
    const p = path.getPoints(CV).filter((q, i, l) => q.distanceTo(l[(i + 1) % l.length]) > 1e-4), n = p.length; let area = 0; p.forEach((q, i) => { const r = p[(i + 1) % n]; area += q.x * r.y - r.x * q.y; }); const sign = (area > 0 ? 1 : -1) * (hole ? -1 : 1);
    return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], d1 = q.clone().sub(a).normalize(), d2 = b.clone().sub(q).normalize(), x = d1.y + d2.y, y = -d1.x - d2.x, l = Math.hypot(x, y) || 1; return [q.x, q.y, (x / l) * sign, (y / l) * sign]; });
  }), rim = rims.flat();
  const seen = new Map(), near = (x, y) => { const key = Math.round(x * 1e3) * 1e4 + Math.round(y * 1e3), old = seen.get(key); if (old) return old; let b = rim[0], d = 9; for (const q of rim) { const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < d) { d = e; b = q; } } seen.set(key, b); return b; };
  const BOLD = 0.1, grow = (geo) => { const p = geo.attributes.position, m = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const q = near(p.getX(i), p.getY(i)); m[i * 3] = q[2] * BOLD; m[i * 3 + 1] = q[3] * BOLD * 0.5; } geo.morphAttributes.position = [new THREE.BufferAttribute(m, 3)]; geo.morphTargetsRelative = true; return geo; };
  const bold = /** @type {any[]} */ ([]), ply = (geo, m, z) => { const o = k.mesh(grow(geo), m, 0, 0, z, letter); bold.push(o); return o; };
  const face = (geo) => { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + 1.3) / 2.6, (p.getY(i) + 0.12) / 2.6); return geo; };
  // the drawing stays where it was drawn while the edge moves over it
  const still = (m) => { const old = m.onBeforeCompile; m.onBeforeCompile = (sh) => { old(sh); sh.vertexShader = sh.vertexShader.replace('#include <morphtarget_vertex>', '#include <morphtarget_vertex>\nvMapUv = vec2(transformed.x + 1.3, transformed.y + .12)/2.6;'); }; return m; };
  // front: paper with the drawing still on it. back: the stencil's own pattern, waves in indigo
  const N = 1024, X = (x) => ((x + 1.3) / 2.6) * N, Y = (y) => (1 - (y + 0.12) / 2.6) * N;
  const outline = (c) => { c.beginPath(); for (const r of rims) { r.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); } };
  const front = tex(k, N, N, (c) => {
    c.fillStyle = '#fbf5ea'; c.fillRect(0, 0, N, N); for (let i = 0; i < 900; i++) { c.strokeStyle = R() > 0.5 ? 'rgba(150,110,70,.10)' : 'rgba(255,255,255,.5)'; c.lineWidth = 0.6 + R(); const x = R() * N, y = R() * N, a = R() * TAU, l = 6 + R() * 26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    c.save(); outline(c); c.clip('evenodd'); c.strokeStyle = 'rgba(63,123,255,.16)'; c.lineWidth = 1.5; for (let i = 0; i <= 26; i++) { const q = (i / 26) * N; c.beginPath(); c.moveTo(q, 0); c.lineTo(q, N); c.moveTo(0, q); c.lineTo(N, q); c.stroke(); }
    c.strokeStyle = 'rgba(255,74,61,.10)'; c.lineWidth = 74; outline(c); c.stroke(); c.strokeStyle = 'rgba(216,54,48,.55)'; c.lineWidth = 2; c.setLineDash([3, 7]); for (const w of [46, 88]) { c.save(); c.lineWidth = 2; const inset = w / N * 2.6 / 2; c.beginPath(); for (const r of rims) { r.forEach(([x, y, nx, ny], i) => (i ? c.lineTo(X(x - nx * inset), Y(y - ny * inset)) : c.moveTo(X(x - nx * inset), Y(y - ny * inset)))); c.closePath(); } c.stroke(); c.restore(); }
    c.setLineDash([18, 12]); c.strokeStyle = '#ff4a3d'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(-0.68), Y(1.74)); c.bezierCurveTo(X(-0.5), Y(2.1), X(-0.2), Y(2.14), X(0.06), Y(2.14)); c.bezierCurveTo(X(0.5), Y(2.14), X(0.69), Y(1.9), X(0.69), Y(1.5)); c.lineTo(X(0.69), Y(0)); c.moveTo(X(0.69), Y(1.27)); c.lineTo(X(0), Y(1.23)); c.bezierCurveTo(X(-0.5), Y(1.2), X(-0.74), Y(1), X(-0.74), Y(0.67)); c.bezierCurveTo(X(-0.74), Y(0.35), X(-0.5), Y(0.17), X(-0.22), Y(0.17)); c.bezierCurveTo(X(0.2), Y(0.17), X(0.5), Y(0.35), X(0.69), Y(0.7)); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#ff4a3d'; for (const [x, y] of [[-0.68, 1.74], [0.06, 2.14], [0.69, 1.5], [0.69, 0.03], [0.69, 1.27], [-0.74, 0.67], [-0.22, 0.17]]) { c.beginPath(); c.arc(X(x), Y(y), 8, 0, TAU); c.fill(); }
    c.fillStyle = '#8a8178'; c.font = `600 19px ${MONO}`; c.save(); c.translate(X(0.88), Y(0.18)); c.rotate(-Math.PI / 2); c.fillText('KATAGAMI SANS  a', 0, 0); c.restore(); c.restore();
  });
  const back = tex(k, N, N, (c) => { c.fillStyle = '#20357f'; c.fillRect(0, 0, N, N); const r = 102.4; for (let j = 0; j < 22; j++) for (let i = -1; i < 6; i++) { const x = i * r * 2 + (j % 2) * r, y = j * r * 0.5; c.fillStyle = '#20357f'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); for (const [q, w] of [[92, 9], [64, 9], [37, 9], [12, 14]]) { c.strokeStyle = q === 12 ? '#ff7d6c' : q === 64 ? '#8fa6e8' : '#efe9dc'; c.lineWidth = w; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); } } for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(32,53,127,${R() * 0.5})`; c.fillRect(R() * N, R() * N, 2 + R() * 14, 1 + R() * 3); } });
  const lacq = k.mat('#a3142e', { rough: 0.22, coat: 1 }), VC = { vertexColors: true }, matte = k.mat('#ffffff', { ...VC, rough: 0.6 }), metal = k.mat('#ffffff', { ...VC, rough: 0.24, metal: 0.85 }), red = k.mat('#ff4a3d', { rough: 0.35, glow: 0.45 }), blue = k.mat('#3f7bff', { rough: 0.25, coat: 0.6, glow: 0.3 }), ink = k.mat('#18223c', { rough: 0.3, coat: 0.6 });
  ply(face(slab(s, 0.075, 0.018, 2, CV)), still(k.mat('#ffffff', { map: front, rough: 0.72, glow: 0.07 })), 0.205); ply(face(slab(s, 0.075, 0.018, 2, CV)), still(k.mat('#ffffff', { map: back, rough: 0.6 })), -0.205);
  ply(mergeGeometries([slab(s, 0.36, 0.01, 1, CV, -0.03)]), lacq, 0); const leaf = k.mat('#ffd9cf', { rough: 0.6 }); ply(mergeGeometries([-0.1, -0.02, 0.06, 0.12].map((z) => slab(s, 0.016, 0.004, 1, CV, -0.018).translate(0, 0, z))), leaf, 0);
  // the outline itself, a fine rail on both faces
  const rail = (z) => rims.map((r) => { const n = r.length, S = 6, v = /** @type {number[]} */ ([]), nn = /** @type {number[]} */ ([]), ix = /** @type {number[]} */ ([]); r.forEach(([x, y, nx, ny], i) => { for (let j = 0; j < S; j++) { const a = (j / S) * TAU, c = Math.cos(a), q = Math.sin(a); v.push(x + nx * (c * 0.021 - 0.006), y + ny * (c * 0.021 - 0.006), z + q * 0.021); nn.push(nx * c, ny * c, q); const A = i * S + j, B = i * S + ((j + 1) % S), C = ((i + 1) % n) * S + j, D = ((i + 1) % n) * S + ((j + 1) % S); ix.push(A, C, B, B, C, D); } }); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); o.setIndex(ix); return o; });
  const rm = ply(mergeGeometries([...rail(0.243), ...rail(-0.243)]), red, 0); rm.material.side = THREE.DoubleSide;

  // the points on the curve and their handles, on both faces
  const PT = [[-0.96, 1.68, 0, 0.3], [0.06, 2.36, 0.42, 0], [0.98, 1.5, 0, 0.36], [0.98, 0, 0, 0], [0.42, 0, 0, 0], [0.42, 0.3, -0.14, -0.18], [-0.32, -0.05, 0.36, 0], [-1.02, 0.66, 0, 0.36], [0, 1.42, 0.3, 0.02], [0.04, 1.92, 0.24, 0], [-0.38, 1.68, 0.05, 0.12], [-0.46, 0.68, 0, 0.2], [-0.12, 0.38, 0.26, 0], [0.4, 0.9, 0, 0.2]].map(([x, y, hx, hy]) => { const q = near(x, y); return [x, y, hx, hy, q[2] * BOLD, q[3] * BOLD * 0.5]; });
  const many = (geo, m, n) => { const o = new THREE.InstancedMesh(geo, m, n); o.castShadow = true; o.frustumCulled = false; letter.add(o); return o; };
  const nP = PT.length * 2, knots = many(rbox(0.115, 0.115, 0.09, 0.016, 2), blue, nP), arms = many(cyl(0.009, 1, 6), blue, nP * 2), tips = many(ball(0.043, 12), ink, nP * 2);

  // the bed: a cutting mat in a lacquered tray, with the weight slider along its front and the look-alikes at one end
  const T = bin(k), M = bin(k); T(rbox(2.86, 0.13, 1.42, 0.06, 3), '#1a2036', 0, 0.065, 0)(rbox(2.74, 0.05, 1.3, 0.03, 2), '#10142a', 0, 0.14, 0);
  for (const x of [-1.33, 1.33]) for (const z of [-0.62, 0.62]) { M(cyl(0.032, 0.02, 14), '#d9b36a', x * 0.985, 0.165, z * 0.95)(rbox(0.045, 0.004, 0.008, 0.002, 1), '#4a3a1c', x * 0.985, 0.176, z * 0.95, 0, 0.6); } for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) T(cyl(0.1, 0.05, 18, 0.12), '#0b0e1c', x, 0.0, z);
  const mat = tex(k, 1024, 480, (c, w, q) => { c.fillStyle = '#1d3a5c'; c.fillRect(0, 0, w, q); for (let i = 0; i <= 64; i++) { c.fillStyle = i % 4 ? 'rgba(140,190,255,.13)' : 'rgba(160,205,255,.42)'; c.fillRect(i * 16 - 0.7, 0, 1.5, q); if (i <= 30) c.fillRect(0, i * 16 - 0.7, w, 1.5); } c.strokeStyle = '#a9cbff'; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, q - 28); c.fillStyle = '#cfe1ff'; c.font = `600 17px ${MONO}`; for (let i = 1; i < 16; i++) c.fillText(String(i), i * 64 + 4, 34); c.strokeStyle = 'rgba(255,110,96,.8)'; c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(0, 270); c.lineTo(w, 270); c.stroke(); for (let i = 0; i < 26; i++) { c.setLineDash([]); c.strokeStyle = 'rgba(8,16,34,.4)'; c.lineWidth = 1.2; const x = R() * w, y = R() * q; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 260, y + (R() - 0.5) * 90); c.stroke(); } });
  const mp = k.panel(2.66, 1.24, mat, { rough: 0.7 }); mp.rotation.x = -Math.PI / 2; mp.position.y = 0.1665; g.add(mp);
  const strip = tex(k, 1024, 72, (c, w, q) => { c.fillStyle = '#f7f1e6'; c.fillRect(0, 0, w, q); c.fillStyle = '#1a2036'; for (let i = 0; i <= 32; i++) c.fillRect(62 + i * 28.1, 8, i % 4 ? 2 : 4, i % 4 ? 12 : 22); c.font = `700 25px ${FACE}`; c.textAlign = 'center'; for (let i = 0; i < 9; i++) { c.font = `${(i + 1) * 100} 26px ${FACE}`; c.fillText(String((i + 1) * 100), 62 + i * 112.5, 60); } });
  const sp = k.panel(1.9, 0.115, strip, { rough: 0.6 }); sp.position.set(-0.42, 0.068, 0.7115); g.add(sp); M(cyl(0.011, 1.9, 8), '#b9c0cc', -0.42, 0.135, 0.735, 0, 0, Math.PI / 2);
  const knob = k.group(0, 0.128, 0.745, g); k.mesh(mergeGeometries([ball(0.06, 20), slab(poly([[-0.045, 0], [0.045, 0], [0, -0.07]]), 0.02, 0.004, 1, 2).translate(0, -0.035, 0.005)].map((q) => (q.index ? q.toNonIndexed() : q))), red, 0, 0, 0, knob); k.mesh(tor(0.06, 0.008, 22), ink, 0, 0, 0, knob);
  // five metal sorts whose letters must never be taken for each other
  const SX = (i) => 0.62 + i * 0.165; for (let i = 0; i < 5; i++) { M(rbox(0.145, 0.27, 0.14, 0.012, 2), i % 2 ? '#aeb6c4' : '#c5ccd8', SX(i), 0.3, 0.5)(rbox(0.15, 0.02, 0.145, 0.004, 1), '#6d7688', SX(i), 0.21, 0.5); }
  const abc = tex(k, 1024, 256, (c) => { ['x-height', 'baseline'].forEach((q, i) => { c.fillStyle = '#3f7bff'; c.fillRect(640, i * 128, 384, 128); c.fillStyle = '#fff'; c.font = `700 74px ${FACE}`; c.textAlign = 'center'; c.fillText(q, 832, i * 128 + 88); }); [...'0O1lI'].forEach((q, i) => { c.fillStyle = ['#ffffff', '#ffd9d4', '#ffffff', '#ffd9d4', '#ffffff'][i]; c.fillRect(i * 128, 0, 128, 256); c.strokeStyle = 'rgba(26,32,54,.3)'; c.lineWidth = 6; c.strokeRect(i * 128 + 9, 9, 110, 238); c.fillStyle = '#1a2036'; c.font = `600 176px ${MONO}`; c.textAlign = 'center'; c.fillText(q, i * 128 + 64, 184); }); });
  const quad = (x, y, z, w, q, u0, u1, turn, v0 = 0, v1 = 1) => { const o = new THREE.PlaneGeometry(w, q), u = o.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u0 + (u1 - u0) * u.getX(i), v0 + (v1 - v0) * u.getY(i)); if (turn) o.rotateY(Math.PI); return o.translate(x, y, z); };
  k.mesh(mergeGeometries(Array.from({ length: 5 }, (_, i) => [quad(SX(i), 0.305, 0.571, 0.118, 0.236, i / 8, (i + 1) / 8, false), quad(SX(i), 0.305, 0.429, 0.118, 0.236, i / 8, (i + 1) / 8, true)]).flat()), k.mat('#ffffff', { map: abc, rough: 0.5 }), 0, 0, 0, g).castShadow = false;
  // the frame of guides behind: two posts, the baseline and the x-height as taut wires, their tags
  for (const x of [-1.27, 1.27]) { M(cyl(0.024, 2.62, 14), '#c3cad6', x, 1.45, -0.42)(cyl(0.05, 0.06, 18), '#8c94a4', x, 0.19, -0.42)(ball(0.04, 14), '#d9b36a', x, 2.77, -0.42); for (const y of [Y0, Y0 + 2.31]) M(rbox(0.075, 0.075, 0.09, 0.015, 2), '#7d8698', x, y, -0.42)(cyl(0.014, 0.05, 10), '#d9b36a', x * 1.03, y, -0.42, 0, 0, Math.PI / 2); }
  const wires = k.mesh(mergeGeometries([Y0, Y0 + 2.31].map((y) => rod([-1.27, y, -0.42], [1.27, y, -0.42], 0.0085, 6))), blue, 0, 0, 0, g); wires.castShadow = false;
  T.into(matte, g); M.into(metal, g);
  const tb = bin(k); for (const y of [Y0 + 0.11, Y0 + 2.42]) tb(rbox(0.36, 0.17, 0.03, 0.014, 2), '#3f7bff', 1.06, y - (y > 1 ? 0.22 : -0.0), -0.42); tb.into(matte, g);
  k.mesh(mergeGeometries([[Y0 + 2.2, 0.5, 1], [Y0 + 0.11, 0, 0.5]].flatMap(([y, a, b]) => [quad(1.06, y, -0.404, 0.33, 0.15, 0.625, 1, false, a, b), quad(1.06, y, -0.436, 0.33, 0.15, 0.625, 1, true, a, b)])), k.mat('#ffffff', { map: abc, rough: 0.5 }), 0, 0, 0, g).castShadow = false;

  // the pen: a split nib on a lacquered barrel, its tip at the origin
  const pen = k.group(0, 0, 0, g), lean = k.group(0, 0, 0, pen), NB = bin(k); NB(slab(poly([[0, 0], [0.085, 0.2, 0.05], [0.06, 0.36, 0.02], [-0.06, 0.36, 0.02], [-0.085, 0.2, 0.05]]), 0.03, 0.008, 2, 8), '#e6bd62')(rbox(0.008, 0.17, 0.034, 0.002, 1), '#3a2a10', 0, 0.1, 0)(cyl(0.017, 0.036, 12), '#3a2a10', 0, 0.2, 0, Math.PI / 2)(lathe([[0.05, 0.33], [0.075, 0.36], [0.08, 0.42], [0.075, 0.44]], 22), '#c9ced8')(tor(0.09, 0.012, 24), '#e6bd62', 0, 0.62, 0, Math.PI / 2)(tor(0.09, 0.012, 24), '#e6bd62', 0, 1.12, 0, Math.PI / 2)(rbox(0.03, 0.42, 0.02, 0.01, 2), '#e6bd62', 0, 0.95, 0.1)(ball(0.03, 12), '#e6bd62', 0, 0.76, 0.1); NB.into(metal, lean); k.mesh(lathe([[0.072, 0.43], [0.088, 0.5], [0.092, 0.8], [0.09, 1.1], [0.075, 1.24], [0.03, 1.3], [0, 1.3]], 26), lacq, 0, 0, 0, lean); lean.rotation.set(0.62, 0, -0.62);

  const q = new THREE.Object3D(); const w0 = { v: 0.3 };
  return { g, tick(t, a) {
    const c = a.charge, st = a.strike, u = a.hurt, W = w0.v = 0.32 + Math.sin(t * 0.9) * 0.3 + c * 1.15 + st * 0.5 - u * 0.75; for (const o of bold) o.morphTargetInfluences[0] = W;
    letter.rotation.set(-c * 0.1 + st * 0.2, Math.sin(t * 0.7) * 0.13 + Math.sin(t * 44) * u * 0.05, Math.sin(t * 1.1) * 0.012 - u * 0.12); letter.position.set(0, Y0 + 0.02 + Math.abs(Math.sin(t * 0.9)) * 0.02 + st * 0.12, -0.12 - c * 0.08 + st * 0.3); letter.scale.set(1, 1 - c * 0.05 + st * 0.05, 1 + c * 0.25);
    const f = (t * 0.55) % 1, at = Math.floor(t * 0.55) % PT.length; red.emissiveIntensity = 0.45 + c * 1.6 + st - u * 0.4; blue.emissiveIntensity = 0.3 + c * 1.2;
    for (let i = 0; i < nP; i++) {
      const j = i % PT.length, z = i < PT.length ? 0.262 : -0.262, p = PT[j], jump = u * Math.sin(t * 30 + i * 2.1) * 0.09, x = p[0] + p[4] * W + jump, y = p[1] + p[5] * W + jump * 0.6;
      q.position.set(x, y, z); q.rotation.set(0, 0, 0); q.scale.setScalar(1 + (j === at ? 0.45 : 0) + Math.max(0, Math.sin(t * 2 - j * 0.6)) * 0.15 + c * 0.3); q.updateMatrix(); knots.setMatrixAt(i, q.matrix);
      const L = Math.hypot(p[2], p[3]) * (1 + c * 0.45 + Math.sin(t * 1.7 + j) * 0.08), d = Math.atan2(p[3], p[2]) + Math.sin(t * 1.3 + j * 1.9) * (0.1 + c * 0.5);
      for (let e = 0; e < 2; e++) { const sg = e ? -1 : 1, X1 = Math.cos(d) * L * sg, Y1 = Math.sin(d) * L * sg, z1 = z + Math.sign(z) * 0.03; q.scale.set(L ? 1 : 0, L || 0.0001, L ? 1 : 0); q.position.set(x + X1 / 2, y + Y1 / 2, z1); q.rotation.set(0, 0, d - Math.PI / 2); q.updateMatrix(); arms.setMatrixAt(i * 2 + e, q.matrix); q.position.set(x + X1, y + Y1, z1); q.scale.setScalar(L ? 1 : 0.0001); q.updateMatrix(); tips.setMatrixAt(i * 2 + e, q.matrix); }
    }
    knots.instanceMatrix.needsUpdate = arms.instanceMatrix.needsUpdate = tips.instanceMatrix.needsUpdate = true;
    const A = PT[at], B = PT[(at + 1) % PT.length], r = Math.max(0, Math.min(1, (f - 0.45) * 1.9)), e = r * r * (3 - 2 * r); pen.position.set(A[0] + A[4] * W + (B[0] - A[0]) * e + c * 0.15, Y0 + 0.03 + A[1] + (B[1] - A[1]) * e, 0.22 + Math.sin(e * Math.PI) * 0.22 + c * 0.35 + st * 0.5); pen.rotation.set(-c * 0.35 + st * 0.6, Math.sin(t * 0.8) * 0.12, Math.sin(t * 5) * 0.03 * (1 - e) - u * 0.5);
    knob.position.x = -0.42 + (Math.max(0, Math.min(1, 0.12 + W * 0.42)) - 0.5) * 1.7;
  } };
}
