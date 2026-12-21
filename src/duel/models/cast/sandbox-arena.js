// Two racers on the grid, each with its sandbox, a lit cube in a cage, for an engine; over them the lights and the
// board that streams both logs side by side
import { THREE, TAU, FACE, rng, rbox, cyl, ball, tor, lathe, tube, rod, poly, slab, mergeGeometries } from '../kit.js';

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
/** A skin drawn along z through rounded sections `[z, y, half width, half height, squareness]`; `a0..a1` keeps only a strip of it. */
const loft = (st, n = 22, m = 30, a0 = -0.25, a1 = 0.75, grow = 0) => {
  const P = /** @type {number[]} */ ([]), U = /** @type {number[]} */ ([]), I = /** @type {number[]} */ ([]), L = st.length - 1, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let j = 0; j <= m; j++) { const f = (j / m) * L, i = Math.min(L - 1, Math.floor(f)), t = f - i, [z, y, w, h, e] = [0, 1, 2, 3, 4].map((q) => cr(st[Math.max(0, i - 1)][q], st[i][q], st[i + 1][q], st[Math.min(L, i + 2)][q], t)); for (let q = 0; q <= n; q++) { const a = (a0 + ((a1 - a0) * q) / n) * TAU, c = Math.cos(a), s = Math.sin(a); P.push(Math.sign(c) * Math.abs(c) ** (2 / e) * (w + grow), y + Math.sign(s) * Math.abs(s) ** (2 / e) * (h + grow), z); U.push(q / n, j / m); } }
  for (let j = 0; j < m; j++) for (let q = 0; q < n; q++) { const a = j * (n + 1) + q, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), R = rng(3), VC = { vertexColors: true }, paint = k.mat('#ffffff', { ...VC, rough: 0.2, coat: 1 }), matte = k.mat('#ffffff', { ...VC, rough: 0.72 }), metal = k.mat('#ffffff', { ...VC, rough: 0.26, metal: 0.85 }), glow = k.lit('#ffffff', 1, VC), BLK = '#1b1a1d', CARB = '#2a292e', ALU = '#c9d0da';

  // ---------------------------------------------------------------- the piece of track they wait on
  const ground = bin(k); ground(rbox(2.86, 0.1, 3.0, 0.04, 2), '#26242a', 0, 0.05, 0.05); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) ground(rbox(0.17, 0.05, 0.244, 0.022, 2), i % 2 ? '#e5332c' : '#f7f1e8', s * 1.335, 0.118, -1.3 + i * 0.247, 0, 0, s * -0.12); ground.into(matte, g);
  const road = tex(k, 1024, 1200, (c, w, h) => {
    c.fillStyle = '#3d3c43'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.13)'; c.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5); }
    for (const x of [130, 300, 716, 886]) { const q = c.createLinearGradient(x - 40, 0, x + 40, 0); q.addColorStop(0, 'rgba(12,11,14,0)'); q.addColorStop(0.5, 'rgba(12,11,14,.55)'); q.addColorStop(1, 'rgba(12,11,14,0)'); c.fillStyle = q; c.fillRect(x - 40, 0, 80, h); }
    c.fillStyle = '#f4efe4'; for (let i = 0; i < 9; i++) c.fillRect(507, 20 + i * 138, 10, 78); for (const x of [58, 556]) { c.fillRect(x, 330, 410, 12); c.fillRect(x, 330, 12, 96); c.fillRect(x + 398, 330, 12, 96); } for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { c.fillStyle = (r + i) % 2 ? '#f4efe4' : '#141316'; c.fillRect(i * 39.4, h - 150 + r * 39.4, 39.4, 39.4); }
    c.font = `900 118px ${FACE}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,194,31,.9)'; c.fillText('A', 263, 250); c.fillStyle = 'rgba(255,96,84,.95)'; c.fillText('B', 761, 250);
  }); const rp = k.panel(2.5, 2.94, road, { rough: 0.88 }); rp.rotation.x = -Math.PI / 2; rp.position.set(0, 0.102, 0.05); g.add(rp);

  // ---------------------------------------------------------------- a car
  const many = (geo, m, n, parent = g) => { const o = new THREE.InstancedMesh(geo, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o; };
  const car = (x, col, deep, stripe, core, lid, n) => {
    const c = k.group(x, 0.1, 0, g), P = bin(k), D = bin(k), M = bin(k), G = bin(k, () => 1.7);
    const tub = [[1.2, 0.185, 0.035, 0.022, 2.4], [1.02, 0.215, 0.075, 0.05, 2.6], [0.6, 0.29, 0.135, 0.105, 2.8], [0.2, 0.35, 0.195, 0.165, 3], [-0.2, 0.36, 0.215, 0.175, 3], [-0.62, 0.34, 0.18, 0.165, 2.8], [-0.95, 0.32, 0.09, 0.11, 2.4], [-1.06, 0.32, 0.05, 0.07, 2.2]];
    P(loft(tub, 26, 34), col)(loft(tub, 5, 34, 0.205, 0.295, 0.004), stripe)(loft(tub.slice(1, 6), 3, 24, -0.035, 0.02, 0.004), deep)(loft(tub.slice(1, 6), 3, 24, 0.48, 0.535, 0.004), deep);
    for (const s of [-1, 1]) { const pod = [[0.2, 0.31, 0.1, 0.1, 3.4], [0.1, 0.31, 0.125, 0.12, 3.4], [-0.3, 0.29, 0.125, 0.12, 3], [-0.72, 0.25, 0.075, 0.07, 2.4], [-0.86, 0.24, 0.03, 0.03, 2]]; P(loft(pod, 18, 18), col, s * 0.29)(loft(pod, 4, 18, 0.2, 0.3, 0.004), stripe, s * 0.29); D(rbox(0.17, 0.165, 0.02, 0.02, 2), '#0b0b0d', s * 0.29, 0.31, 0.2); for (let i = 0; i < 3; i++) D(rbox(0.15, 0.01, 0.03, 0.003, 1), '#55545c', s * 0.29, 0.265 + i * 0.045, 0.205); for (let i = 0; i < 5; i++) D(rbox(0.09, 0.012, 0.03, 0.004, 1), '#0b0b0d', s * 0.3, 0.414 - i * 0.005, -0.08 - i * 0.055, 0.35); }
    // floor, front wing in three blades, rear wing on its pylons, their end plates
    D(slab(poly([[-0.2, 0.5, 0.04], [0.2, 0.5, 0.04], [0.46, 0.18, 0.08], [0.46, -0.7, 0.05], [0.28, -1.02, 0.05], [-0.28, -1.02, 0.05], [-0.46, -0.7, 0.05], [-0.46, 0.18, 0.08]]), 0.03, 0.01, 2, 4), CARB, 0, 0.115, 0, Math.PI / 2);
    [0, 1, 2].forEach((i) => { const w = 0.55 - i * 0.012, z = 1.3 - i * 0.075; P(slab(poly([[-w, z - 0.17, 0.02], [-0.12, z - 0.035, 0.05], [0.12, z - 0.035, 0.05], [w, z - 0.17, 0.02], [w, z - 0.085, 0.02], [0.12, z + 0.045, 0.05], [-0.12, z + 0.045, 0.05], [-w, z - 0.085, 0.02]]), 0.018, 0.006, 1, 4), [col, stripe, deep][i], 0, 0.075 + i * 0.035, 0, Math.PI / 2 - 0.02); });
    for (const s of [-1, 1]) { P(slab(poly([[-0.17, -0.055, 0.02], [0.13, -0.055, 0.03], [0.16, 0.0, 0.03], [0.02, 0.1, 0.03], [-0.17, 0.12, 0.02]]), 0.02, 0.006, 1, 4), col, s * 0.555, 0.12, 1.14, 0, -Math.PI / 2); P(slab(poly([[-0.15, -0.2, 0.03], [0.15, -0.17, 0.03], [0.17, 0.16, 0.04], [-0.15, 0.18, 0.03]]), 0.022, 0.007, 1, 4), col, s * 0.44, 0.68, -1.12, 0, -Math.PI / 2)(rbox(0.026, 0.05, 0.27, 0.006, 1), stripe, s * 0.441, 0.8, -1.12); D(rbox(0.022, 0.34, 0.09, 0.008, 1), CARB, s * 0.1, 0.53, -1.07, 0.12); }
    P(rbox(0.87, 0.026, 0.17, 0.012, 2), stripe, 0, 0.72, -1.09, -0.16)(rbox(0.87, 0.024, 0.1, 0.011, 2), col, 0, 0.795, -1.18, -0.6); D(rbox(0.7, 0.02, 0.09, 0.008, 1), CARB, 0, 0.42, -1.12, -0.2); G(rbox(0.07, 0.09, 0.02, 0.008, 1), '#ff2d22', 0, 0.27, -1.1); M(cyl(0.045, 0.16, 18, 0.055), ALU, 0, 0.42, -1.06, Math.PI / 2); D(cyl(0.04, 0.165, 16), '#0b0b0d', 0, 0.42, -1.064, Math.PI / 2);
    // cockpit, halo, wheel, mirrors, air box
    D(cyl(0.15, 0.04, 28).scale(1, 1, 1.35), '#0d0d10', 0, 0.512, 0.0); D(tor(0.15, 0.022, 28).scale(1, 1.35, 1), BLK, 0, 0.53, 0.0, Math.PI / 2); M(tube([[-0.17, 0.52, -0.17], [-0.175, 0.64, -0.08], [-0.13, 0.675, 0.12], [0, 0.68, 0.2], [0.13, 0.675, 0.12], [0.175, 0.64, -0.08], [0.17, 0.52, -0.17]], 0.019, 34), '#3b3a41')(rod([0, 0.68, 0.2], [0, 0.5, 0.27], 0.017), '#3b3a41'); D(rbox(0.13, 0.05, 0.02, 0.01, 1), BLK, 0, 0.555, 0.14, -0.5);
    for (const s of [-1, 1]) { P(rbox(0.09, 0.05, 0.035, 0.014, 2), col, s * 0.29, 0.555, 0.16); M(rod([s * 0.17, 0.48, 0.12], [s * 0.27, 0.545, 0.155], 0.008, 6), ALU)(rbox(0.076, 0.036, 0.006, 0.002, 1), '#dff1ff', s * 0.29, 0.555, 0.141); }
    P(loft([[-0.17, 0.6, 0.075, 0.075, 2.6], [-0.24, 0.6, 0.09, 0.09, 2.6], [-0.3, 0.56, 0.1, 0.1, 2.6]], 16, 6), col); D(cyl(0.055, 0.02, 18), '#0b0b0d', 0, 0.605, -0.17, Math.PI / 2);
    // springs and wishbones
    for (const [wx, wz, r] of [[0.52, 0.7, 0.235], [0.53, -0.7, 0.27]]) for (const s of [-1, 1]) { for (const [z, y] of [[0.13, 0.36], [-0.13, 0.36], [0.11, 0.2], [-0.11, 0.2]]) M(rod([s * 0.1, y, wz + z], [s * (wx - 0.1), r + (y > 0.3 ? 0.07 : -0.07), wz], 0.0105, 6), '#5a5963'); M(rod([s * 0.08, 0.42, wz], [s * (wx - 0.12), r - 0.05, wz], 0.014, 8), ALU); D(cyl(0.07, 0.05, 16), BLK, s * (wx - 0.1), r, wz, 0, 0, Math.PI / 2); }
    // the bed the sandbox stands on, its clamps
    D(rbox(0.36, 0.05, 0.36, 0.02, 2), CARB, 0, 0.515, -0.55); for (const sx of [-1, 1]) for (const z of [-0.41, -0.69]) M(rbox(0.035, 0.09, 0.05, 0.01, 1), '#e8c56a', sx * 0.175, 0.55, z);
    P.into(paint, c); D.into(matte, c); M.into(metal, c); const tail = G.into(glow, c); tail.castShadow = false;
    // cage and core
    const box = k.group(0, 0.755, -0.55, c), cage = bin(k), E = 0.185; for (const p of [-E, E]) for (const q of [-E, E]) cage(rbox(E * 2 + 0.035, 0.032, 0.032, 0.009, 1), '#f2d48a', 0, p, q)(rbox(0.032, E * 2, 0.032, 0.009, 1), '#f2d48a', p, 0, q)(rbox(0.032, 0.032, E * 2, 0.009, 1), '#f2d48a', p, q, 0); for (const p of [-E, E]) for (const q of [-E, E]) for (const r of [-E, E]) cage(ball(0.029, 10), '#fff2cf', p, q, r); cage.into(metal, box);
    const heart = k.lit(core, 1.3), cube = k.mesh(rbox(0.19, 0.19, 0.19, 0.03, 2), heart, 0, 0, 0, box); cube.castShadow = false;
    // the driver, who looks across at the other one
    const head = k.group(0, 0.6, -0.03, c), HB = bin(k); HB(lathe([[0, -0.085], [0.07, -0.08], [0.092, -0.05], [0.098, 0], [0.088, 0.055], [0.05, 0.094], [0, 0.1]], 24), lid)(rbox(0.15, 0.052, 0.09, 0.024, 3), '#17202c', 0, 0.012, 0.058)(rbox(0.03, 0.012, 0.18, 0.005, 1), col, 0, 0.096, -0.005)(rbox(0.1, 0.03, 0.05, 0.014, 2), deep, 0, -0.055, 0.075); HB.into(paint, head);
    const num = k.panel(0.17, 0.17, tex(k, 160, 160, (q) => { q.fillStyle = '#fbf6ea'; q.fillRect(0, 0, 160, 160); q.fillStyle = BLK; q.font = `900 130px ${FACE}`; q.textAlign = 'center'; q.fillText(n, 80, 126); }), { rough: 0.35 }); num.geometry.dispose(); num.geometry = new THREE.CircleGeometry(0.088, 28); num.rotation.x = -Math.PI / 2 + 0.3; num.position.set(0, 0.447, 0.46); c.add(num);
    return { c, box, cube, heart, head, core: new THREE.Color(core) };
  };
  const cars = [car(-0.63, '#ffc21f', '#d98708', '#2a2320', '#5dffa8', '#fdf6e6', 'A'), car(0.63, '#e4281f', '#9c1413', '#fdf1e2', '#ff9a3c', '#2b3a66', 'B')];
  // eight wheels: a tyre with a painted band, a rim of five spokes
  const tyre = bin(k); tyre(lathe([[0.62, -0.5], [0.9, -0.5], [0.975, -0.44], [1, -0.34], [1, -0.2], [0.975, -0.19], [0.975, -0.15], [1, -0.14], [1, 0.14], [0.975, 0.15], [0.975, 0.19], [1, 0.2], [1, 0.34], [0.975, 0.44], [0.9, 0.5], [0.62, 0.5]], 34), '#242226', 0, 0, 0, 0, 0, -Math.PI / 2); for (const s of [-1, 1]) tyre(new THREE.RingGeometry(0.76, 0.84, 34), '#ffd23c', s * 0.503, 0, 0, 0, (s * Math.PI) / 2);
  const rim = bin(k); rim(lathe([[0.63, -0.5], [0.66, -0.46], [0.58, -0.36], [0.56, 0.3], [0.66, 0.46], [0.63, 0.5]], 30), '#8f96a3', 0, 0, 0, 0, 0, -Math.PI / 2); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const a = (i / 5) * TAU; rim(rbox(0.07, 0.52, 0.12, 0.02, 1).translate(0, 0.32, 0).rotateX(a), ALU, s * 0.4, 0, 0); } for (const s of [-1, 1]) rim(cyl(0.13, 0.12, 6), '#ff4a34', s * 0.44, 0, 0, 0, 0, Math.PI / 2)(cyl(0.2, 0.04, 20), '#4b4a52', s * 0.38, 0, 0, 0, 0, Math.PI / 2);
  const tyres = many(tyre.geo(), matte, 8), rims = many(rim.geo(), metal, 8), SPOT = [0, 1].flatMap((i) => [[0.52, 0.7, 0.235, 0.2], [0.53, -0.7, 0.27, 0.26]].flatMap(([x, z, r, w]) => [-1, 1].map((s) => [i, s * x, z, r, w])));

  // ---------------------------------------------------------------- the gantry: trussed posts and beam, the board, the lights
  const T = bin(k), B = bin(k), top = 2.44, gz = -0.4; const truss = (a, b, u, v, n) => { const f = (p, i, j) => p.map((q, e) => q + u[e] * i + v[e] * j), mix = (t) => a.map((q, e) => q + (b[e] - q) * t); for (const i of [-1, 1]) for (const j of [-1, 1]) T(rod(f(a, i, j), f(b, i, j), 0.02, 8), '#e6e2dc'); for (let i = 0; i < n; i++) { const p = mix(i / n), q = mix((i + 1) / n), s = i % 2 ? 1 : -1; for (const j of [-1, 1]) T(rod(f(p, -s, j), f(q, s, j), 0.0105, 6), '#a9a5a0')(rod(f(p, j, -s), f(q, j, s), 0.0105, 6), '#a9a5a0'); } };
  for (const s of [-1, 1]) { truss([s * 1.36, 0.1, gz], [s * 1.36, top, gz], [0.065, 0, 0], [0, 0, 0.065], 9); B(rbox(0.24, 0.1, 0.34, 0.03, 2), '#d8291f', s * 1.36, 0.16, gz)(rbox(0.2, 0.2, 0.2, 0.03, 2), '#d8291f', s * 1.36, top - 0.04, gz); for (const z of [-0.12, 0.12]) T(cyl(0.02, 0.03, 8), ALU, s * 1.36 + s * 0.08, 0.22, gz + z); T(cyl(0.012, 0.32, 8), ALU, s * 1.36, top + 0.2, gz); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) B(new THREE.BoxGeometry(0.056, 0.05, 0.012), (r + i) % 2 ? '#fdf6ea' : '#17161a', s * (1.36 - 0.04 - i * 0.056), top + 0.33 - r * 0.05, gz + Math.sin(i * 1.2) * 0.016); }
  truss([-1.3, top - 0.04, gz], [1.3, top - 0.04, gz], [0, 0.065, 0], [0, 0, 0.065], 12); B(rbox(2.42, 0.62, 0.13, 0.04, 3), '#17161a', 0, 1.98, gz)(rbox(2.46, 0.05, 0.17, 0.02, 2), '#d8291f', 0, 2.29, gz)(rbox(2.46, 0.05, 0.17, 0.02, 2), '#d8291f', 0, 1.675, gz);
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.36; B(rbox(0.28, 0.28, 0.16, 0.05, 3), '#17161a', x, 1.52, gz); T(rod([x, 1.62, gz], [x, 1.7, gz], 0.016, 8), ALU); for (const s of [-1, 1]) B(cyl(0.115, 0.05, 22, 0.125).rotateX((s * Math.PI) / 2), '#2c2a30', x, 1.52, gz + s * 0.09); }
  B.into(matte, g); T.into(metal, g);
  const LOG = [[['$ create sandbox', '#fff1cf'], ['ready', '#5dffa8'], ['$ run task', '#fff1cf'], ['output matches', '#5dffa8']], [['$ create sandbox', '#fff1cf'], ['ready', '#5dffa8'], ['$ run task', '#fff1cf'], ['waiting...', '#ff9a3c']]];
  const board = tex(k, 1280, 320, (c, w, h) => { c.fillStyle = '#100f13'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = i * 640; c.fillStyle = i ? '#e4281f' : '#ffc21f'; c.fillRect(x + 22, 20, 596, 50); c.fillStyle = i ? '#fff' : '#17161a'; c.font = `800 34px ${FACE}`; c.fillText(i ? 'Sandbox B' : 'Sandbox A', x + 40, 57); c.font = `600 33px ${MONO}`; LOG[i].forEach(([q, f], j) => { c.fillStyle = f; c.fillText(q, x + 40, 112 + j * 44); }); for (let j = 0; j < 20; j++) { const late = j === 19, v = late ? 1 : 0.2 + 0.4 * R(); c.fillStyle = late ? '#ff5a4a' : 'rgba(255,241,207,.55)'; c.fillRect(x + 400 + j * 10.6, 246 - v * 130, 7, v * 130); } } c.fillStyle = '#4b4850'; c.fillRect(638, 14, 4, h - 28); });
  k.mesh(mergeGeometries([new THREE.PlaneGeometry(2.32, 0.54).translate(0, 0, 0.067), ...[0, 1].map((i) => { const o = new THREE.PlaneGeometry(1.16, 0.54), u = o.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (i + u.getX(j)) / 2); return o.rotateY(Math.PI).translate(i ? 0.58 : -0.58, 0, -0.067); })]), k.mat('#ffffff', { map: board, emissiveMap: board, emissive: '#ffffff', glow: 0.75, rough: 0.35 }), 0, 1.985, gz, g).castShadow = false;
  // both runs as bars that race along the foot of the board
  const race = many(rbox(1, 0.032, 0.148, 0.01, 1).translate(0.5, 0, 0), k.lit('#ffffff', 1), 2), lamps = many(ball(0.1, 18).scale(1, 1, 0.42), k.lit('#ffffff', 1), 10); race.castShadow = lamps.castShadow = false;

  const q = new THREE.Object3D(), C = new THREE.Color(), GREEN = new THREE.Color('#38ff6e'), RED = new THREE.Color('#ff2a1c'), GOLD = new THREE.Color('#ffc21f'), LANE = [GOLD, RED]; let run = 0, last = 0;
  for (let i = 0; i < 10; i++) lamps.setColorAt(i, C.set('#ffffff')); for (let i = 0; i < 2; i++) race.setColorAt(i, C.set('#ffffff'));
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)), c = a.charge, s = a.strike, h = a.hurt; last = t; run += dt * (0.6 + c * 34 + s * 44 + (a.go ?? 0) * 20);
    cars.forEach((o, i) => {
      const sh = 0.003 + c * 0.012, x = i ? 0.63 : -0.63; o.c.position.set(x + Math.sin(t * 51 + i) * c * 0.006 + Math.sin(t * 40 + i * 2) * h * 0.05, 0.1 + Math.abs(Math.sin(t * (31 - i * 3) + i)) * sh + h * 0.06, (i ? 0.16 : 0.02) - c * 0.16 + s * (i ? 0.62 : 0.78)); o.c.rotation.set(-c * 0.035 - s * 0.05, h * (i ? -0.22 : 0.18), Math.sin(t * 37 + i) * (c * 0.006 + h * 0.05));
      o.head.rotation.set(0.05 + c * 0.2, (i ? -1 : 1) * Math.max(0, Math.sin(t * 0.8 + i * 1.4)) * 0.75 * (1 - c) * (1 - s), h * 0.5); const e = 1 + Math.sin(t * (3 + i * 0.7)) * 0.07 + c * 0.35 + s * 0.3 - h * 0.3; o.cube.scale.setScalar(e); o.cube.rotation.set(t * 0.7 + c * 5, t * 0.9 + i + c * 7, 0); o.heart.color.copy(o.core).multiplyScalar((1.25 + Math.sin(t * 4 + i * 2) * 0.2 + c * 2.2 + s * 1.6) * (h > 0.02 && Math.sin(t * 60) > 0 ? 0.3 : 1)); o.box.rotation.y = c * Math.sin(t * 45) * 0.02;
    });
    for (let i = 0; i < 8; i++) { const w = SPOT[i], o = cars[w[0]].c; q.position.set(o.position.x + w[1], w[3] + 0.1 + Math.max(0, o.position.y - 0.1) * 0.3, o.position.z + w[2]); q.rotation.set(run * (w[2] > 0 ? 0.86 : 1), w[2] > 0 ? Math.sin(t * 0.8 + w[0]) * 0.14 * (1 - c) : 0, 0, 'YXZ'); q.scale.set(w[4], w[3], w[3]); q.updateMatrix(); tyres.setMatrixAt(i, q.matrix); rims.setMatrixAt(i, q.matrix); } tyres.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
    // five reds, then green
    const n = c > 0.02 ? Math.ceil(c * 5) : Math.floor((t * 1.2) % 7), off = s > 0.02; q.rotation.set(0, 0, 0); q.scale.setScalar(1);
    for (let i = 0; i < 10; i++) { const j = i % 5, on = off || j < n; q.position.set((j - 2) * 0.36, 1.52, gz + (i < 5 ? 0.105 : -0.105)); q.updateMatrix(); lamps.setMatrixAt(i, q.matrix); lamps.setColorAt(i, C.copy(off ? GREEN : RED).multiplyScalar((on ? 2.3 : 0.14) * (1 - h * 0.6))); } lamps.instanceMatrix.needsUpdate = true; lamps.instanceColor.needsUpdate = true;
    for (let i = 0; i < 2; i++) { const v = i ? Math.min(1, ((t * 0.23) % 1.25) ** 1.25) : Math.min(1, (t * 0.23) % 1.25); q.position.set(i ? 0.06 : -1.14, 1.706, gz); q.scale.set(Math.max(0.02, Math.max(v, c, s) * 1.08), 1, 1); q.updateMatrix(); race.setMatrixAt(i, q.matrix); race.setColorAt(i, C.copy(LANE[i]).multiplyScalar(1.3 + c)); } race.instanceMatrix.needsUpdate = true; race.instanceColor.needsUpdate = true;
  } };
}
