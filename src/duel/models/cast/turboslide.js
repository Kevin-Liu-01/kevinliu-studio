// The slide, selected: a picture in two inks, a globe of dots rising out of it, its chart in relief, the frame and its
// handles, two people at work on it by name, and the rest of the deck in a rack below
import { THREE, TAU, FACE, rbox, cyl, ball, tor, rod, poly, slab, mergeGeometries } from '../kit.js';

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
// the 8 by 8 dot pattern the editor prints pictures with
const B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
/** Print `value(x, y)` (0 to 1) in two inks at `w` by `h` dots. */
const print = (c, x0, y0, w, h, z, ink, paper, value) => { const o = document.createElement('canvas'); o.width = w; o.height = h; const g = /** @type {CanvasRenderingContext2D} */ (o.getContext('2d')), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = value(x / w, y / h) * 64 > B8[(y % 8) * 8 + (x % 8)] + 0.5 ? paper : ink, i = (y * w + x) * 4; d.data[i] = q[0]; d.data[i + 1] = q[1]; d.data[i + 2] = q[2]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(o, x0, y0, w * z, h * z); };
const RND = Float32Array.from({ length: 512 }, (_, i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }), hash = (x, y) => RND[(x * 37 + y * 101) & 511], noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; }, cloud = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;
/** A lighthouse at the edge of the sea, as light and dark. */
const lighthouse = (X, Y) => {
  const cx = Math.abs(X - 0.62), beam = Y < 0.42 && X < 0.6 && Math.abs(Y - 0.215 - (0.6 - X) * 0.12) < 0.012 + (0.6 - X) * 0.13; let v = 0.2 + Y * 0.42 + cloud(X * 5, Y * 9) * 0.3; if (beam) v += 0.42 * (1 - (0.6 - X));
  if (Y > 0.66) v = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(Y * 170 + Math.sin(X * 22) * 2.4)) * (Y - 0.4); if (Y > 0.7 - Math.max(0, X - 0.4) * 0.3 + noise(X * 16, 3) * 0.08 && X > 0.32) v = 0.1 + cloud(X * 18, Y * 18) * 0.4;
  const w = 0.045 + Math.max(0, Y - 0.3) * 0.075; if (Y > 0.3 && Y < 0.8 && cx < w) v = (Math.floor((Y - 0.3) * 13 + (X - 0.62) * 7) % 2 ? 0.12 : 0.92) * (1 - ((X - 0.62) / w + 1) * 0.22); if (Y > 0.275 && Y <= 0.305 && cx < 0.075) v = 0.03; if (Y > 0.17 && Y <= 0.275 && cx < 0.042) v = cx % 0.02 < 0.004 ? 0.05 : 1; if (Y > 0.09 && Y <= 0.17 && cx < (Y - 0.085) * 0.7) v = 0.05; return v;
};

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), W = 2.62, H = 1.48, Y0 = 1.52, VC = { vertexColors: true };
  const matte = k.mat('#ffffff', { ...VC, rough: 0.5 }), gloss = k.mat('#ffffff', { ...VC, rough: 0.2, coat: 1 }), metal = k.mat('#ffffff', { ...VC, rough: 0.26, metal: 0.85 }), blue = k.mat('#2f6bff', { rough: 0.3, glow: 0.4 }), INK = [21, 26, 38], CREAM = [246, 238, 224];
  const s = k.group(0, Y0, 0, g);

  // ---------------------------------------------------------------- the slide's two faces
  const pic = tex(k, 1280, 724, (c, w, h) => {
    c.fillStyle = '#f6eee0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0492f'; c.fillRect(0, 0, w, 250); print(c, 0, 0, 320, 63, 4, [206, 58, 36], [224, 73, 47], (X, Y) => 0.35 + Y * 0.5 + cloud(X * 7, Y * 3) * 0.5);
    c.fillStyle = '#fff6e8'; c.font = `800 92px ${FACE}`; c.fillText('Quarterly review', 58, 148); c.font = `600 32px ${FACE}`; c.fillStyle = '#ffd3c4'; c.fillText('Orders by region', 62, 204); c.fillStyle = '#151a26'; c.fillRect(0, 250, w, 7);
    c.fillStyle = '#151a26'; c.font = `700 28px ${FACE}`; for (const [i, q] of ['North', 'East', 'South', 'West', 'Coast'].entries()) { c.fillText(q, 62, 338 + i * 66); c.fillStyle = 'rgba(21,26,38,.13)'; c.fillRect(170, 306 + i * 66, 470, 44); c.fillStyle = '#151a26'; } for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(21,26,38,.25)'; c.fillRect(170 + i * 117, 290, 2, 340); }
    c.fillStyle = '#6d6a66'; c.font = `600 21px ${FACE}`; c.fillText('Turboslide', 62, 690); c.textAlign = 'right'; c.fillText('3', w - 56, 690); c.fillStyle = 'rgba(21,26,38,.2)'; c.fillRect(58, 650, w - 116, 2);
  });
  const rear = tex(k, 1280, 724, (c, w, h) => { print(c, 0, 0, 320, 181, 4, INK, CREAM, lighthouse); c.fillStyle = '#e0492f'; c.fillRect(w - 446, h - 118, 400, 76); c.fillStyle = '#fff6e8'; c.font = `800 46px ${FACE}`; c.fillText('Cape light', w - 420, h - 64); });
  const paper = bin(k); paper(rbox(W, H, 0.1, 0.03, 3), '#f6eee0')(rbox(W - 0.02, H - 0.02, 0.03, 0.01, 1), '#e0492f', 0.0, 0, 0); paper.into(matte, s);
  const quad = (w, h, x, y, z, turn = false) => { const o = new THREE.PlaneGeometry(w, h); if (turn) o.rotateY(Math.PI); return o.translate(x, y, z); };
  const PM = k.mat('#ffffff', { map: pic, rough: 0.6 }), RM = k.mat('#ffffff', { map: rear, rough: 0.6 }); k.mesh(quad(W - 0.05, H - 0.05, 0, 0, 0.0515), PM, 0, 0, 0, s).castShadow = false; k.mesh(quad(W - 0.05, H - 0.05, 0, 0, -0.0515, true), RM, 0, 0, 0, s).castShadow = false;
  // the chart in relief: five bars that grow and settle
  const u2 = (W - 0.05) / 1280, bx = (170 - 640) * u2, L = [0.94, 0.72, 0.55, 0.83, 0.38], bars = L.map((_, i) => { const o = k.group(bx, (362 - 328 - i * 66) * u2, 0.052, s); k.mesh(rbox(1, 0.082, 0.075, 0.014, 2).translate(0.5, 0, 0.03), i === 0 ? k.mat('#e0492f', { rough: 0.35 }) : k.mat('#1b2130', { rough: 0.35 }), 0, 0, 0, o); return o; });
  // the globe, printed in dots, half out of the page in front and behind
  const earth = tex(k, 1200, 600, (c) => print(c, 0, 0, 400, 200, 3, INK, CREAM, (X, Y) => { const a = X * TAU, b = (Y - 0.5) * Math.PI, x = Math.cos(b) * Math.cos(a), z = Math.cos(b) * Math.sin(a), y = Math.sin(b), n = cloud(x * 1.7 + 5 + z * 0.4, y * 1.9 + z * 1.6 + 9), ice = Math.abs(y) > 0.86 ? 0.5 : 0; return (n > 0.5 ? 0.78 + (n - 0.5) * 1.6 : 0.1 + n * 0.34) + ice + Math.max(0, cloud(a * 1.6 + 20, b * 3.4) - 0.58) * 1.8; }));
  const globe = k.group(0.79, -0.17, 0.03, s), ball3 = k.mesh(ball(0.41, 48), k.mat('#ffffff', { map: earth, rough: 0.55 }), 0, 0, 0, globe); const ringm = bin(k); ringm(tor(0.445, 0.013, 64), '#e0492f', 0, 0, 0, 0.12, 0, 0)(cyl(0.02, 0.06, 12), '#c9ced8', 0, 0.44, 0)(cyl(0.02, 0.06, 12), '#c9ced8', 0, -0.44, 0); const tilt = k.group(0, 0, 0, globe); ringm.into(metal, tilt); globe.rotation.z = -0.3;

  // ---------------------------------------------------------------- the selection
  const fr = k.group(0, 0, 0, s), x = W / 2 + 0.075, y = H / 2 + 0.075, R = 0.017; k.mesh(mergeGeometries([rod([-x, -y, 0], [x, -y, 0], R, 8), rod([-x, y, 0], [x, y, 0], R, 8), rod([-x, -y, 0], [-x, y, 0], R, 8), rod([x, -y, 0], [x, y, 0], R, 8), rod([0, y, 0], [0, y + 0.24, 0], R * 0.8, 8)]), blue, 0, 0, 0, fr);
  const at = [[-x, -y], [0, -y], [x, -y], [x, 0], [x, y], [0, y], [-x, y], [-x, 0]], many = (geo, m, n, parent) => { const o = new THREE.InstancedMesh(geo, m, n); o.castShadow = true; o.frustumCulled = false; parent.add(o); return o; };
  const hb = many(rbox(0.16, 0.16, 0.15, 0.03, 2), blue, 8, fr), hw = many(rbox(0.115, 0.115, 0.165, 0.02, 2), k.mat('#ffffff', { rough: 0.3, coat: 0.8 }), 8, fr);
  const turn = k.group(0, y + 0.32, 0, fr); k.mesh(tor(0.085, 0.02, 28), blue, 0, 0, 0, turn); bin(k)(ball(0.078, 18), '#ffffff')(tor(0.042, 0.009, 18, TAU * 0.75), '#2f6bff', 0, 0, 0.07).into(gloss, turn);
  const words = tex(k, 1024, 256, (c) => { [['#2f6bff', 'slide · 3'], ['#ff5a4d', 'You'], ['#7a5cff', 'Agent'], ['#151a26', 'v8 · saved']].forEach(([q, n], i) => { const X = (i % 2) * 512, Y = Math.floor(i / 2) * 128; c.fillStyle = q; c.fillRect(X, Y, 512, 128); c.fillStyle = '#ffffff'; c.font = `700 74px ${FACE}`; c.textAlign = 'center'; c.fillText(n, X + 256, Y + 90); }); }), WM = k.mat('#ffffff', { map: words, rough: 0.4 });
  const word = (i, w, h, px, py, z) => mergeGeometries([false, true].map((b) => { const o = new THREE.PlaneGeometry(w, h), u = o.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, ((i % 2) + u.getX(j)) / 2, (1 - Math.floor(i / 2) + u.getY(j)) / 2); if (b) o.rotateY(Math.PI); return o.translate(px, py, b ? -z : z); }));
  const tag = bin(k); tag(rbox(0.6, 0.17, 0.05, 0.02, 2), '#2f6bff', -x + 0.3, y + 0.16, 0)(rbox(0.6, 0.17, 0.05, 0.02, 2), '#151a26', x - 0.3, y + 0.16, 0); tag.into(gloss, fr); k.mesh(mergeGeometries([word(0, 0.56, 0.14, -x + 0.3, y + 0.16, 0.0262), word(3, 0.56, 0.14, x - 0.3, y + 0.16, 0.0262)]), WM, 0, 0, 0, fr).castShadow = false;

  // ---------------------------------------------------------------- the pointers, with their names on
  const arrow = (e) => poly([[-e, e * 1.7, 0.015], [0.4 + e * 2.2, -0.21 - e * 0.3, 0.03], [0.185 + e * 0.5, -0.25 - e, 0.015], [0.09 + e * 0.4, -0.46 - e * 1.7, 0.03]]);
  const cur = [['#ff5a4d', 1], ['#7a5cff', 2]].map(([c, i]) => { const p = k.group(0, 0, 0, g); bin(k)(slab(arrow(0.03), 0.07, 0.016, 2, 4), '#ffffff')(slab(arrow(0), 0.115, 0.022, 3, 4), String(c))(rbox(Number(i) === 1 ? 0.4 : 0.52, 0.2, 0.08, 0.04, 3), String(c), Number(i) === 1 ? 0.42 : 0.48, -0.47, 0).into(gloss, p); k.mesh(word(Number(i), 0.56, 0.14, Number(i) === 1 ? 0.42 : 0.48, -0.47, 0.0415), WM, 0, 0, 0, p).castShadow = false; return p; });

  // ---------------------------------------------------------------- the rack: a lacquered stand, a post, the rest of the deck
  const ST = bin(k), SM = bin(k); ST(rbox(2.5, 0.12, 0.98, 0.055, 3), '#1c2742', 0, 0.06, 0)(rbox(2.36, 0.06, 0.84, 0.03, 2), '#26355c', 0, 0.135, 0); for (const z of [0.23, 0.35, -0.24, -0.35]) ST(rbox(2.24, 0.05, 0.03, 0.012, 1), '#1c2742', 0, 0.175, z); ST(rbox(0.5, 0.1, 0.34, 0.04, 2), '#1c2742', 0, 0.2, -0.03); ST.into(gloss, g);
  SM(cyl(0.055, 0.56, 24), '#cdd3de', 0, 0.45, 0)(cyl(0.085, 0.05, 24), '#8f98a9', 0, 0.27, 0)(rbox(0.62, 0.05, 0.17, 0.02, 2), '#cdd3de', 0, 0.725, 0)(cyl(0.045, 0.2, 18), '#8f98a9', 0, 0.68, 0, Math.PI / 2); for (const q of [-1.1, 1.1]) for (const z of [-0.36, 0.36]) SM(cyl(0.022, 0.012, 12), '#e6bd62', q * 1.02, 0.168, z * 1.02); for (const q of [-0.26, 0.26]) SM(rbox(0.05, 0.12, 0.16, 0.015, 1), '#8f98a9', q, 0.77, 0); SM.into(metal, g);
  const minis = tex(k, 1024, 288, (c) => { const w = 256, h = 144; for (let i = 0; i < 8; i++) { const X = (i % 4) * w, Y = Math.floor(i / 4) * h, dark = i === 1 || i === 6; c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip(); c.translate(X, Y); c.fillStyle = dark ? '#151a26' : i === 4 ? '#e0492f' : '#f6eee0'; c.fillRect(0, 0, w, h); c.fillStyle = dark || i === 4 ? '#f6eee0' : '#151a26'; if (i === 0) print(c, 0, 0, 128, 72, 2, INK, CREAM, lighthouse); else if (i === 1) for (let j = 0; j < 5; j++) c.fillRect(24 + j * 44, 120 - [40, 62, 54, 84, 96][j], 30, [40, 62, 54, 84, 96][j]); else if (i === 2) { c.fillRect(20, 20, 120, 14); for (let j = 0; j < 5; j++) { c.globalAlpha = 0.45; c.fillRect(20, 50 + j * 16, [190, 210, 170, 200, 120][j], 6); } c.globalAlpha = 1; } else if (i === 3) { c.beginPath(); c.moveTo(128, 72); c.arc(128, 72, 50, 0, 4.4); c.fill(); c.fillStyle = '#e0492f'; c.beginPath(); c.moveTo(132, 68); c.arc(132, 68, 50, 4.4, TAU); c.fill(); } else if (i === 4) { c.font = `800 44px ${FACE}`; c.fillText('Thank you', 22, 88); } else if (i === 5) { c.lineWidth = 6; c.strokeStyle = '#2f6bff'; c.beginPath(); [96, 80, 88, 52, 60, 26].forEach((q, j) => c.lineTo(24 + j * 42, q + 14)); c.stroke(); c.fillRect(20, 126, 216, 3); } else if (i === 6) print(c, 60, 4, 68, 68, 2, INK, CREAM, (a, b) => { const q = Math.hypot(a - 0.5, b - 0.5) * 2; return q < 0.95 ? 1.05 - q * q * 0.5 - a * 0.5 : 0; }); else for (let j = 0; j < 6; j++) { c.globalAlpha = 0.25 + j * 0.12; c.fillRect(20 + (j % 3) * 76, 20 + Math.floor(j / 3) * 56, 64, 46); } c.restore(); } }), NM = k.mat('#ffffff', { map: minis, rough: 0.55 });
  // eight little slides, four in front and four behind
  const deck = Array.from({ length: 8 }, (_, i) => { const back = i > 3, o = k.group((-0.84 + (i % 4) * 0.56) * (back ? -1 : 1), 0.31, back ? -0.295 : 0.29, g); o.rotation.y = back ? Math.PI : 0; const B = rbox(0.5, 0.29, 0.035, 0.012, 2), f = new THREE.PlaneGeometry(0.47, 0.264).translate(0, 0, 0.0182), u = f.attributes.uv, bu = B.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, ((i % 4) + u.getX(j)) / 4, (1 - Math.floor(i / 4) + u.getY(j)) / 2); for (let j = 0; j < bu.count; j++) bu.setXY(j, 0.52, 0.52); k.mesh(mergeGeometries([B.index ? B.toNonIndexed() : B, f.toNonIndexed()]), NM, 0, 0, 0, o); return o; });

  const q = new THREE.Object3D(), PATH = [[0.62, 0.42, 0.98, 0.1], [-0.35, 0.2, 0.95, -0.4]];
  return { g, tick(t, a) {
    const c = a.charge, st = a.strike, h = a.hurt; s.position.set(Math.sin(t * 46) * h * 0.05, Y0 + Math.sin(t * 1.3) * 0.02 + c * 0.05 + st * 0.12, -c * 0.12 + st * 0.35); s.rotation.set(-0.05 + st * 0.22 - c * 0.12, Math.sin(t * 0.7) * 0.12 * (1 - c), 0.035 + Math.sin(t * 0.9) * 0.018 + h * 0.14 + Math.sin(t * 39) * h * 0.04); s.scale.set(1 + c * 0.05, 1 - c * 0.05 + st * 0.05, 1);
    for (let i = 0; i < 5; i++) bars[i].scale.set(Math.max(0.04, (L[i] * (0.9 + 0.1 * Math.sin(t * 1.5 + i * 1.3)) + (1.05 - L[i]) * c + st * 0.15 - h * L[i] * 0.6)) * 470 * u2, 1, 1 + c * 1.1 + st * 2.4);
    ball3.rotation.y = t * 0.35 + c * c * 7; globe.scale.setScalar(1 + Math.sin(t * 1.7) * 0.012 + c * 0.13 + st * 0.12 - h * 0.12); globe.position.z = 0.03 + st * 0.35; tilt.rotation.set(0.5 + Math.sin(t * 0.6) * 0.3, t * 0.5 + c * 5, 0);
    const wide = 1 + c * 0.055 + h * 0.03; fr.scale.set(wide, wide + c * 0.02, 1); turn.rotation.z = -t * 0.9 - c * 6; blue.emissiveIntensity = 0.4 + c * 1.4 + st - h * 0.3;
    for (let i = 0; i < 8; i++) { q.position.set(at[i][0], at[i][1], 0); q.rotation.set(0, 0, 0); q.scale.setScalar(1 + Math.max(0, Math.sin(t * 3 - i * 0.785)) * 0.22 + c * 0.35); q.updateMatrix(); hb.setMatrixAt(i, q.matrix); hw.setMatrixAt(i, q.matrix); } hb.instanceMatrix.needsUpdate = hw.instanceMatrix.needsUpdate = true;
    // each pointer goes to its place, clicks, and moves on; wound up, both hold the frame
    for (let i = 0; i < 2; i++) { const p = PATH[i], w = t * (0.55 + i * 0.13) + i * 2.4, X = Math.sin(w) * 0.6 * p[2] + (i ? -0.42 : 0.38), Y = Y0 - 0.02 + Math.sin(w * 1.7 + i) * 0.42 + p[3] * 0.3, k1 = c * (1 - st), o = cur[i], click = Math.max(0, Math.sin(w * 3.1)) ** 12; o.position.set(X + ((i ? -1.38 : 1.02) - X) * k1, Y + ((i ? Y0 - 0.55 : Y0 + 0.82) - Y) * k1 - h * 0.3, 0.42 + i * 0.12 - click * 0.09 + k1 * 0.05 + st * 0.75); o.rotation.set(-0.12 + st * 0.5, i ? 0.16 : -0.12, Math.sin(w * 1.3) * 0.07 + h * (i ? 0.7 : -0.6)); o.scale.setScalar(1 - click * 0.09); }
    for (let i = 0; i < 8; i++) { const up = Math.max(0, Math.sin(t * 1.4 - (i % 4) * 0.8)) ** 6; deck[i].position.y = 0.31 + up * 0.05 + c * 0.05 * (1 + Math.sin(t * 20 + i * 2)) + st * 0.1; deck[i].rotation.x = -0.14 - up * 0.05 + Math.sin(t * 33 + i) * h * 0.12; }
  } };
}
