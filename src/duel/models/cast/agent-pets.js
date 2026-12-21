// A tabby in solid pixels on her patch of grass: she watches the pointer in sixteen directions, waits when she is
// needed, and keeps her border clear
import { THREE, TAU, rbox, ball, tor, mergeGeometries } from '../kit.js';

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
const P16 = Array.from({ length: 16 }, (_, i) => [Math.sin((i / 16) * TAU), Math.cos((i / 16) * TAU)]), ROUND = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2, 3, 12, 11, 13, 4, 3, 5, 0, 8];

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), S = 0.05, VC = { vertexColors: true };
  // each pixel has a lit rim, so close up they are blocks and not squares
  const tile = tex(k, 32, 32, (c) => { c.fillStyle = '#f3f3f3'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 32, 3); c.fillRect(0, 0, 3, 32); c.fillStyle = '#d2d0ce'; c.fillRect(0, 29, 32, 3); c.fillRect(29, 0, 3, 32); });
  const fur = k.mat('#ffffff', { ...VC, map: tile, rough: 0.72 }), ink = k.mat('#1a100b', { rough: 0.1, coat: 1 }), glint = k.lit('#ffffff', 0.98), matte = k.mat('#ffffff', { ...VC, rough: 0.5 }), gold = k.mat('#ffffff', { ...VC, rough: 0.2, metal: 0.8 });
  const el = (x, y, z, cx, cy, cz, rx, ry, rz, p = 2.2) => Math.abs((x - cx) / rx) ** p + Math.abs((y - cy) / ry) ** p + Math.abs((z - cz) / rz) ** p < 1;
  // her coat: warm grey ticked with pale and dark, black bands, cream below
  const speck = (x, y, z) => (((x * 13 + y * 7 + z * 17) % 11) + 11) % 11, LIT = ['#cdbda6', '#d9cab4', '#c2b198', '#cfbfa8', '#e2d5c2', '#c6b59d', '#d3c4ad', '#baa98f', '#d6c7b1', '#cab9a1', '#ded0bb'], BAND = ['#5d544c', '#6a6057', '#4e463f', '#625950', '#554c45', '#6f655b', '#4a423b', '#5f564d', '#665c53', '#524a43', '#584f47'], CREAM = ['#f7f0e4', '#fffaf1', '#efe6d8'];
  const lit = (x, y, z) => LIT[speck(x, y, z)], band = (x, y, z) => BAND[speck(x, y, z)], cream = (x, y, z) => CREAM[speck(x, y, z) % 3];

  // ---------------------------------------------------------------- her patch: turf, a mown check, a clear border marked at its corners
  const GS = 0.074, gw = 28, gd = 32, corner = (x, z) => { const X = Math.min(x, gw - 1 - x), Z = Math.min(z, gd - 1 - z); return X + Z < 2; };
  const patch = skin(gw, 5, gd, GS, (x, y, z) => {
    if (corner(x, z)) return null; const e = Math.min(x, z, gw - 1 - x, gd - 1 - z), n = speck(x, y, z); if (y === 0) return e < 1 ? null : '#6b472c'; if (y === 1) return n % 4 ? '#8a5d38' : '#734a2b'; if (y === 2) { if (e === 0) return '#7cb342'; if (e === 1) return (x + z) % 4 < 2 && Math.min(x, gw - 1 - x) + Math.min(z, gd - 1 - z) > 3 ? '#fffaf0' : '#8fc750'; return ((x >> 2) + (z >> 2)) % 2 ? '#8fcb4e' : '#7cba40'; }
    const tuft = e > 1 && (x * 7 + z * 13 + ((x * z) % 5)) % 23 === 0 && Math.hypot(x - 13.5, (z - 16) * 0.75) > 8; return tuft && y === 3 ? '#5f9e30' : null;
  }); const T = bin(k); const GY = 3 * GS;
  k.mesh(patch, fur, 0, 0, 0, g);
  for (const [x, z, c] of [[-0.82, 0.86, '#ff8fb0'], [0.84, 0.62, '#ffd34d'], [-0.86, -0.7, '#ffffff'], [0.8, -0.9, '#ff8fb0'], [-0.7, 0.2, '#ffd34d']]) { T(new THREE.BoxGeometry(0.03, 0.16, 0.03), '#4f8a27', x, GY + 0.08, z); for (const [a, b] of [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) T(new THREE.BoxGeometry(0.05, 0.05, 0.05), c, x + a, GY + 0.18, z + b); T(new THREE.BoxGeometry(0.05, 0.06, 0.05), '#f29a2e', x, GY + 0.185, z); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) T(rbox(0.26, 0.05, 0.06, 0.012, 1), '#e8483a', sx * 0.86, 0.16, sz * 1.2)(rbox(0.06, 0.05, 0.26, 0.012, 1), '#e8483a', sx * 1.05, 0.16, sz * 1.03);
  T.into(matte, g);

  // ---------------------------------------------------------------- body and legs
  const cat = k.group(0, GY, -0.12, g), torso = k.group(0, 0, 0, cat);
  const bodyGeo = skin(22, 24, 34, S, (x, y, z) => {
    const X = x - 10.5; if (!(el(x, y, z, 10.5, 14.5, 10, 9.6, 8.4, 10.4) || el(x, y, z, 10.5, 15.5, 22, 9.4, 8.4, 9.8) || el(x, y, z, 10.5, 19, 27, 7, 6, 6))) return null;
    if (z > 26 && Math.abs(X) < 5.5 - Math.max(0, 9 - y) * 0.4 && y < 20) return cream(x, y, z); if (y < 8.5) return cream(x, y, z);
    if (Math.abs(X) < 1.6 && y > 19) return band(x, y, z); const w = Math.sin(z * 0.92 + Math.sin(y * 0.42) * 1.5 + Math.abs(X) * 0.12); return w > 0.38 && y > 10 ? band(x, y, z) : lit(x, y, z);
  }); k.mesh(bodyGeo, fur, 0, 0, 0, torso);
  const legGeo = (front) => { const o = skin(7, 13, 8, S, (x, y, z) => { const paw = y < 3; if (paw ? !el(x, y, z, 3, 0.5, 4, 3.7, 3.4, 4.3, 3) : !el(x, 0, z, 3, 0, 3, 3.4, 1, 3.4, 2.6)) return null; if (paw && z === 7 && y === 0 && (x === 2 || x === 4)) return '#b9ac9a'; if (y < 4) return cream(x, y, z); return y % 4 === 2 && !(front && z > 4 && y > 8) ? band(x, y, z) : lit(x, y, z); }); return o.translate(0, -0.6, 0.02); };
  const lf = legGeo(true), lb = legGeo(false), legs = [[-0.29, 0.56, lf], [0.29, 0.56, lf], [-0.31, -0.5, lb], [0.31, -0.5, lb]].map(([x, z, o]) => { const l = k.group(Number(x), 0.6, Number(z), cat); k.mesh(o, fur, 0, 0, 0, l); return l; });

  // ---------------------------------------------------------------- the head
  const HW = 32, HH = 25, HD = 23, neck = k.group(0, 0.92, 0.56, cat), head = k.group(0, 0, 0, neck);
  const front = (x, y) => { const X = Math.abs(x) / 15.8, Y = Math.abs(y - 11) / (y > 11 ? 13.4 : 11.6), r = 1 - X ** 2.35 - Y ** 2.35; return Math.max(0, r) ** (1 / 2.35) * 11; };
  k.mesh(skin(HW, HH, HD, S, (x, y, z) => {
    const X = x - 15.5, A = Math.abs(X), Z = z - 11, cheek = el(X, y, z, 0, 6.6, 18.2, 7.4, 4.6, 4.6); if (!(Math.abs(X / 15.8) ** 2.35 + Math.abs((y - 11) / (y > 11 ? 13.4 : 11.6)) ** 2.35 + Math.abs(Z / 11) ** 2.35 < 1 || cheek)) return null;
    if (z > 11) {
      if (y >= 8 && y <= 9 && A < 2 - (9 - y) && z > 19) return y === 9 ? '#e58c85' : '#c96f6b'; if (z > 19 && A < 1 && y < 8 && y > 5) return '#a58674'; if (z > 18 && y === 5 && A > 0.6 && A < 3.6) return '#a58674'; if (z > 18 && y === 6 && A > 3.4 && A < 4.6) return '#a58674';
      if (cheek || (y < 8 && A < 9)) return cream(x, y, z); if (A < 1.6 && y < 16) return cream(x, y, z); if (Math.hypot(A - 7.4, (y - 11.4) * 0.86) < 5.1) return cream(x, y, z);
      if (y > 15.5) { if (A < 1) return band(x, y, z); if (A > 3 && A < 5 && y > 16.5) return band(x, y, z); if (A > 7 && A < 9 && y > 17) return band(x, y, z); } if (A > 11.4 && y < 14 && (y + Math.floor(A * 0.5)) % 5 < 2) return band(x, y, z); return lit(x, y, z);
    }
    if (z < 5 && y > 5) return (A + Math.sin(y * 0.55) * 1.1 + 1.1) % 4.6 < 1.7 ? band(x, y, z) : lit(x, y, z);
    if (y > 15 && (A < 1 || (A > 3 && A < 5) || (A > 7 && A < 9.4))) return band(x, y, z); return y > 4 && Math.sin(z * 0.95 + y * 0.32) > 0.45 ? band(x, y, z) : y < 4 ? cream(x, y, z) : lit(x, y, z);
  }), fur, 0, 0, 0.12, head);
  // ears that turn on their own
  const earGeo = (s) => skin(13, 10, 5, S, (x, y, z) => { const X = (x - 6) * s, l = -6 + y * 0.62, r = 6 - y * 0.78; if (X < l || X > r || z > 4 - y * 0.12) return null; const inn = z >= 3 - y * 0.12 && X > l + 1.8 && X < r - 1.8 && y < 7; if (inn) return y < 2 ? '#fbe6dc' : (x + y) % 2 ? '#eeb4a8' : '#e7a497'; if (z >= 3 - y * 0.12 && z < 2) return null; return y > 7 ? band(x, y, z) : lit(x, y, z); });
  const ears = [-1, 1].map((s) => { const o = k.group(s * 0.5, 0.98, 0.1, head); k.mesh(earGeo(s), fur, 0, 0, 0, o); return o; });
  const WB = bin(k); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) WB(rbox(0.36, 0.016, 0.016, 0.004, 1).translate(s * 0.18, 0, 0), '#fffaf0', s * 0.4, 0.3 + i * 0.075, 0.6, 0, s * 0.35, s * (i - 1) * 0.16); WB.into(matte, head).castShadow = false;
  // eyes sat on the curve of her face, moved a pixel at a time
  const EYE = /** @type {number[][]} */ ([]), DOT = /** @type {number[][]} */ ([]), RIM = /** @type {number[][]} */ ([]); for (const s of [-1, 1]) { for (let y = -4; y < 5; y++) for (let x = -4; x < 4; x++) if (((x + 0.5) / 3.9) ** 2 + (y / 4.4) ** 2 < 1) { if (y < -1 && ((x + 0.5) / 3.2) ** 2 + ((y + 0.6) / 3.5) ** 2 < 1) RIM.push([s, x, y]); else EYE.push([s, x, y]); } for (const [x, y] of [[-2, 1], [-1, 1], [-2, 2], [-1, 2], [-1, 3], [1, -1]]) DOT.push([s, x, y]); }
  const pix = (m, n) => { const o = new THREE.InstancedMesh(new THREE.BoxGeometry(S * 1.01, S * 1.01, S), m, n); o.frustumCulled = false; head.add(o); return o; }, inks = pix(ink, EYE.length), rims = pix(k.mat('#7a4522', { rough: 0.12, coat: 1, glow: 0.18 }), RIM.length), dots = pix(glint, DOT.length); const cells = [[inks, EYE, 0], [rims, RIM, 0.004], [dots, DOT, 0.02]];
  const collar = bin(k), bell = bin(k); collar(tor(0.4, 0.045, 30).scale(1, 0.82, 1), '#e8483a', 0, 0, 0, Math.PI / 2 - 0.5); collar.into(matte, torso, 0, 0.92, 0.52); bell(ball(0.085, 20), '#ffce4a')(tor(0.086, 0.012, 22), '#c98d1c', 0, 0, 0, Math.PI / 2)(rbox(0.09, 0.014, 0.03, 0.004, 1), '#4a3208', 0, -0.045, 0.066); const jingle = k.group(0, 0.74, 0.96, torso); bell.into(gold, jingle, 0, -0.06, 0);

  // ---------------------------------------------------------------- the tail: a curl of banded blocks
  const TN = 15, tg = skin(7, 3, 7, S, (x, y, z) => (Math.hypot(x - 3, z - 3) < 3.3 ? '#ffffff' : null)), tail = new THREE.InstancedMesh(tg, fur, TN); tail.castShadow = tail.receiveShadow = true; tail.frustumCulled = false; cat.add(tail); const TC = new THREE.Color(); for (let i = 0; i < TN; i++) tail.setColorAt(i, TC.set(i % 3 === 2 || i > 12 ? '#5a5149' : '#d2c2ab'));

  // ---------------------------------------------------------------- the pointer she follows, and the badge that waits to be read
  const ART = ['#..........', '##.........', '#o#........', '#oo#.......', '#ooo#......', '#oooo#.....', '#ooooo#....', '#oooooo#...', '#ooooooo#..', '#oooo####..', '#o##oo#....', '##.#oo#....', '#...#oo#...', '....#oo#...', '.....##....'], ptr = k.group(0, 1.6, 1.2, g); k.mesh(skin(11, 15, 2, 0.03, (x, y, z) => { const q = ART[14 - y][x]; return q === '#' ? '#241a14' : q === 'o' ? (z ? '#ffffff' : '#e9e2d6') : null; }).translate(0.12, -0.42, 0), fur, 0, 0, 0, ptr);
  const badge = k.group(-0.78, 2.3, 0.28, g); k.mesh(skin(11, 13, 4, S * 0.92, (x, y, z) => { const tip = y < 3; if (tip) return Math.abs(x - 6 - y * 0.4) < y * 0.7 + 0.4 && z > 0 && z < 3 ? '#e8483a' : null; const X = Math.min(x, 10 - x), Y = Math.min(y - 3, 12 - y); if (X + Y < 2) return null; if ((z === 3 || z === 0) && (x === 5 || x === 4 || x === 6) && ((y > 6 && y < 12) || y === 5 || y === 4) && !(x !== 5 && (y < 6))) return x === 5 || y > 7 ? '#ffffff' : '#ff5a49'; return X === 0 || Y === 0 ? '#c33227' : '#f2503f'; }), fur, 0, 0, 0, badge);

  const q = new THREE.Object3D(); let lx = 0, ly = 0, wx = 0, wy = 0, last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)), c = a.charge, s = a.strike, h = a.hurt, go = a.go ?? 0; last = t;
    // sixteen looks: the head snaps from one direction to the next and holds
    const D = P16[ROUND[Math.floor(t * 0.95) % ROUND.length]], f = 1 - Math.exp(-dt * 13), calm = 1 - Math.max(c, s, h); lx += (D[0] * calm - lx) * f; ly += (D[1] * calm - ly) * f; wx += (D[0] - wx) * f; wy += (D[1] - wy) * f;
    ptr.position.set(wx * 1.24 + s * 0.2, 1.62 + wy * 0.98 + Math.sin(t * 2.6) * 0.025, 0.72 + Math.max(0, -wy) * 0.55 + s * 0.5); ptr.scale.setScalar(1 - c * 0.35); ptr.rotation.set(0, wx * 0.4, -0.05);
    const br = Math.sin(t * 2.2); torso.scale.set(1 + br * 0.006, 1 + br * 0.012 - c * 0.12 + s * 0.05, 1 - c * 0.05 + s * 0.08); cat.position.set(Math.sin(t * 44) * h * 0.04, GY + s * 0.16, -0.12 - c * 0.14 + s * 0.42); cat.rotation.set(c * 0.05 - s * 0.16, 0, Math.sin(t * 27) * c * 0.012);
    neck.position.set(0, 0.92 + br * 0.012 - c * 0.2 + s * 0.05 - h * 0.08, 0.56 + c * 0.04 + s * 0.08); head.rotation.set(-ly * 0.2 + c * 0.16 - s * 0.12 + h * 0.18, lx * 0.42, -lx * 0.06 + h * 0.3 + Math.sin(t * 0.8) * 0.02);
    const px = Math.round(lx * 1.4), py = Math.round(ly * 1.2), lid = Math.min(t % 4.4 > 4.27 || (t % 9 > 4.7 && t % 9 < 4.8) ? 0.12 : 1, 1 - h * 0.82, 1 - c * 0.2); for (const [o, L, lift] of cells) { for (let i = 0; i < L.length; i++) { const e = L[i], x = e[0] * 7.4 + (e[0] > 0 ? -0.4 : 0.4) + e[1] + 0.5 + px, y = 11.4 + py; q.position.set(x * S, (y + e[2] * lid + 0.1) * S, Math.max(0.2, 0.12 + front(x, y + e[2]) * S + lift)); q.rotation.set(0, 0, 0); q.scale.set(1, lid, 1); q.updateMatrix(); o.setMatrixAt(i, q.matrix); } o.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, tw = Math.max(0, Math.sin(t * 1.3 + i * 2.2)) ** 24 * Math.sin(t * 46) * 0.25; ears[i].rotation.set(-c * 0.75 - h * 0.9 + s * 0.2, sd * (0.18 - lx * sd * 0.25), sd * (-0.12 - c * 0.35 - h * 0.45) + tw); }
    // the run is eight frames, and it steps from one to the next
    const st = Math.floor(t * 8.33) / 8, sw = Math.min(1, Math.abs(go)); for (let i = 0; i < 4; i++) { const ph = st * TAU + [0, 0.7, 3.4, 4.1][i]; legs[i].rotation.x = Math.sin(ph) * 0.85 * sw + (i < 2 ? -1 : 1) * s * 0.75 + (i > 1 ? Math.sin(t * 22 + i) * c * 0.05 : 0); legs[i].position.y = 0.6 - c * 0.02 + Math.max(0, Math.cos(ph)) * 0.06 * sw; legs[i].scale.y = 1 - c * 0.12; }
    let x = 0.06, y = 0.84, z = -0.86, b = -0.95; for (let i = 0; i < TN; i++) { const u = i / (TN - 1), side = 0.62 + Math.sin(t * (1.6 + c * 5) - i * 0.28) * (0.2 + u * 0.22 + c * 0.2) + h * 0.5; b += (i < 4 ? 0.2 : i < 9 ? 0.06 : 0.42) * (1 - s * 0.8) + (c * 0.02); const cb = Math.cos(b), sb = Math.sin(b), l = 0.122; q.position.set(x, y, z); q.rotation.set(0, 0, 0); q.rotation.order = 'YXZ'; q.rotation.y = side; q.rotation.x = b; const w = (1 + c * 0.35 + h * 0.4) * (i === TN - 1 ? 0.78 : 1); q.scale.set(w, 1, w); q.updateMatrix(); tail.setMatrixAt(i, q.matrix); y += cb * l; const fwd = sb * l; x += Math.sin(side) * fwd * 1; z += Math.cos(side) * fwd; } tail.instanceMatrix.needsUpdate = true; q.rotation.order = 'XYZ';
    jingle.rotation.set(Math.sin(t * 3) * 0.08 - s * 0.6, 0, Math.sin(t * 2.3) * 0.12 + Math.sin(t * 40) * (h + c * 0.3) * 0.3);
    const nag = Math.max(0, Math.sin(t * 1.9)) ** 6; badge.position.set(-0.78, 2.2 + Math.sin(t * 1.9) * 0.03 + nag * 0.07 + c * 0.1, 0.28); badge.rotation.set(0, Math.sin(t * 0.9) * 0.3, Math.sin(t * 16) * nag * 0.09 + h * 0.5); badge.scale.setScalar(1 + nag * 0.07 + c * 0.28 + s * 0.15);
  } };
}
