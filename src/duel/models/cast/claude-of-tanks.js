// The tank, nose up and looking for you: arrow armour on its cheeks, two hooded sights for eyes, a ring of five kinds of shell turning
// on its roof, a commander with both hands on his machine gun, and tracks that turn only as far as it drives
import { THREE, TAU, FACE, rng, rbox as soft, cyl, ball, lathe, tube, rod, poly, slab, mergeGeometries } from '../kit.js';

/** A hundred small parts: boxes under a hand's width keep sharp edges, and rings are no rounder than they show. */
const rbox = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ d, r = 0.02, s = 1) => (Math.max(w, h, d) < 0.16 ? new THREE.BoxGeometry(w, h, d) : soft(w, h, d, r, Math.min(s, 1))), tor = (/** @type {number} */ r, /** @type {number} */ t, n = 24, arc = TAU) => new THREE.TorusGeometry(r, t, t > 0.03 ? 8 : 5, n, arc);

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
/** One pattern at one scale over every plate: each triangle takes the picture from the side it faces. */
const wrap = (g, s = 0.42) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i += 3) { const x = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), y = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), z = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)); for (let j = i; j < i + 3; j++) { const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j); if (x > y && x > z) u.setXY(j, Z * s, Y * s); else if (y > z) u.setXY(j, X * s, Z * s); else u.setXY(j, X * s, Y * s); } } return g; };
/** Welded plates: rings of the same corners at rising heights, flat faces between them, a lid on top. */
const plates = (rings) => {
  const v = /** @type {number[]} */ ([]), n = rings[0][1].length, at = (r, i) => { const [x, z] = r[1][(i + n) % n]; return [x, r[0], z]; };
  for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const a = at(rings[r], i), b = at(rings[r], i + 1), c = at(rings[r + 1], i + 1), d = at(rings[r + 1], i); v.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const top = rings[rings.length - 1]; for (let i = 1; i + 1 < n; i++) v.push(...at(top, 0), ...at(top, i), ...at(top, i + 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2)); g.computeVertexNormals(); return g;
};
/** Every corner of an outline cut by `c`, so a welded plate has no knife edge. */
const cut = (pts, c) => pts.flatMap(([x, z], i) => { const f = (q) => { const d = Math.hypot(q[0] - x, q[1] - z); return [x + ((q[0] - x) / d) * c, z + ((q[1] - z) / d) * c]; }; return [f(pts[(i + pts.length - 1) % pts.length]), f(pts[(i + 1) % pts.length])]; });
/** A label laid on a sloped plate: its middle, its right and its up. */
const label = (at, right, up, w, h) => { const R = new THREE.Vector3(...right).normalize(), U = new THREE.Vector3(...up).normalize(), N = R.clone().cross(U).normalize(); const g = new THREE.PlaneGeometry(w, h); g.applyMatrix4(new THREE.Matrix4().makeBasis(R, N.clone().cross(R), N)); return g.translate(at[0] + N.x * 0.008, at[1] + N.y * 0.008, at[2] + N.z * 0.008); };

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), R = rng(5), N = 1024;
  // sand, two browns and a pale stone in splinters, then dust, chips and rain marks
  const camo = tex(k, N, N, (c) => {
    c.fillStyle = '#c49a5c'; c.fillRect(0, 0, N, N);
    const patch = (h, n, r0, r1) => { c.fillStyle = h; for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N, m = 4 + Math.floor(R() * 3), tilt = R() * TAU, p = Array.from({ length: m }, (_, j) => { const a = (j / m) * TAU + R() * 0.8, r = r0 + R() * (r1 - r0), X = Math.cos(a) * r * 1.8, Y = Math.sin(a) * r * 0.8; return [X * Math.cos(tilt) - Y * Math.sin(tilt), X * Math.sin(tilt) + Y * Math.cos(tilt)]; }); for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (Math.abs(x + ox - N / 2) > N / 2 + r1 * 2 || Math.abs(y + oy - N / 2) > N / 2 + r1 * 2) continue; c.beginPath(); p.forEach(([a, b]) => c.lineTo(x + ox + a, y + oy + b)); c.closePath(); c.fill(); } } };
    patch('#8d6335', 11, 70, 175); patch('#e2c78f', 8, 60, 150); patch('#5d4426', 6, 40, 110); patch('#d8ba7c', 9, 24, 64);
    for (let i = 0; i < 1500; i++) { c.fillStyle = R() > 0.5 ? 'rgba(255,236,196,.10)' : 'rgba(50,32,14,.10)'; const r = 1 + R() * 7; c.fillRect(R() * N, R() * N, r * 1.6, r); }
    for (let i = 0; i < 46; i++) { const x = R() * N, y = R() * N, h = 30 + R() * 90, q = c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(66,38,14,.32)'); q.addColorStop(1, 'rgba(66,38,14,0)'); c.fillStyle = q; c.fillRect(x, y, 2 + R() * 5, h); }
    for (let i = 0; i < 150; i++) { const x = R() * N, y = R() * N, w = 2 + R() * 8, h = 1.5 + R() * 4; c.fillStyle = 'rgba(255,240,205,.55)'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#40301d'; c.fillRect(x, y, w, h); }
  }); camo.wrapS = camo.wrapT = THREE.RepeatWrapping;
  const dust = (x, y) => 0.62 + 0.42 * Math.min(1, Math.max(0, (y - 0.25) / 0.8));
  const V = { vertexColors: true }, paint = k.mat('#ffffff', { ...V, map: camo, rough: 0.66 }), matte = k.mat('#ffffff', { ...V, rough: 0.86 }), steel = k.mat('#ffffff', { ...V, rough: 0.38, metal: 0.75 }), glow = k.lit('#ffffff', 1, V), eye = k.lit('#5fd8ff', 1.9), glass = k.mat('#1d3a4a', { rough: 0.06, coat: 1, metal: 0.4 });
  const gilt = k.foil('#ffc46a', { rough: 0.3 }), W = '#ffffff', SAND = '#d8b67c', DARK = '#33302a', IRON = '#8d8a84', RUB = '#2b2823', OLIVE = '#666b3c', TARP = '#7e7446';

  // ---------------------------------------------------------------- hull
  const body = k.group(0, 0, 0, g), P = bin(k, dust), M = bin(k), S = bin(k), L = bin(k, () => 1.7), H = -Math.PI / 2;
  P(slab(poly([[-1.5, 0.78, 0.03], [1.32, 0.78, 0.03], [1.5, 0.85, 0.03], [0.62, 1.07, 0.04], [-0.62, 1.07, 0.03], [-0.7, 1.12, 0.03], [-1.5, 1.12, 0.04]]), 1.92, 0.035, 2, 4).rotateY(H), W);
  P(slab(poly([[-1.36, 0.3, 0.06], [1.02, 0.3, 0.06], [1.42, 0.64, 0.04], [1.36, 0.84, 0.02], [-1.46, 0.84, 0.02], [-1.46, 0.6, 0.05]]), 1.12, 0.03, 2, 4).rotateY(H), '#cfc6b8');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const z = -1.2 + i * 0.468, dr = i === 2 && s > 0 ? 0.07 : 0; P(slab(poly([[-0.222, 0], [0.222, 0], [0.222, -0.3], [0.13, -0.37 + dr], [-0.13, -0.37], [-0.222, -0.3]]), 0.05, 0.013, 1, 2), i % 2 ? W : '#ece3d4', s * 0.985, 0.95, z, 0, H, s * 0.035); for (const [u, v] of [[-0.17, -0.05], [0.17, -0.05], [-0.17, -0.27], [0.17, -0.27]]) S(cyl(0.017, 0.02, 6), IRON, s * (1.012 - v * 0.03), 0.95 + v, z + u, 0, 0, Math.PI / 2); }
    // blocks of extra armour on the leading skirts
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P(rbox(0.1, 0.145, 0.2, 0.022, 1), '#f3ead9', s * 1.05, 0.86 - j * 0.165, 0.5 + i * 0.225, 0, 0, s * 0.035);
    P(rbox(0.42, 0.035, 0.34, 0.015, 1), W, s * 0.77, 0.85, 1.6, 0.32); M(rbox(0.4, 0.24, 0.025, 0.01, 1), RUB, s * 0.77, 0.68, 1.75, 0.1); M(rbox(0.4, 0.3, 0.025, 0.01, 1), RUB, s * 0.77, 0.72, -1.55, -0.08);
    // headlamps in their cages, tow hooks, tail lamps
    const hz = 1.12, hy = 1.0; P(cyl(0.085, 0.12, 20, 0.07), SAND, s * 0.72, hy + 0.05, hz, Math.PI / 2); L(cyl(0.062, 0.014, 20), '#fff0c4', s * 0.72, hy + 0.05, hz + 0.062, Math.PI / 2); for (const q of [-0.05, 0.05]) S(tor(0.12, 0.011, 14, Math.PI), DARK, s * 0.72 + q, hy - 0.01, hz + 0.04, 0, H); L(cyl(0.02, 0.012, 10), '#ffa640', s * 0.88, hy + 0.0, hz + 0.09, Math.PI / 2);
    S(tor(0.07, 0.022, 16), IRON, s * 0.36, 0.56, 1.4, 0, 0.3 * s); S(rbox(0.05, 0.1, 0.1, 0.015, 1), DARK, s * 0.36, 0.63, 1.36); S(tor(0.065, 0.02, 16), IRON, s * 0.4, 0.46, -1.5, 0.4);
    M(rbox(0.13, 0.07, 0.04, 0.012, 1), DARK, s * 0.82, 0.99, -1.52); L(rbox(0.09, 0.034, 0.02, 0.008, 1), '#ff2f20', s * 0.82, 0.99, -1.545);
    // bins and straps along the fenders
    for (const [z, l, c] of [[-0.98, 0.42, OLIVE], [-0.5, 0.4, SAND], [-0.06, 0.34, OLIVE]]) { (c === OLIVE ? M : P)(rbox(0.26, 0.17, l, 0.025, 2), c, s * 0.8, z < -0.7 ? 1.2 : 1.155, z); for (const q of [-0.3, 0.3]) S(rbox(0.275, 0.185, 0.022, 0.008, 1), DARK, s * 0.8, z < -0.7 ? 1.2 : 1.155, z + q * l); }
  }
  // spare links across the nose, the driver's hatch and his three periscopes
  for (let i = 0; i < 5; i++) { S(rbox(0.17, 0.1, 0.04, 0.012, 1), DARK, -0.36 + i * 0.18, 0.735, 1.44, -0.12); S(rbox(0.05, 0.05, 0.06, 0.01, 1), IRON, -0.36 + i * 0.18, 0.735, 1.46, -0.12); }
  P(cyl(0.2, 0.05, 28), SAND, 0, 1.075, 0.6, 0.08); P(tor(0.2, 0.02, 28), W, 0, 1.095, 0.6, Math.PI / 2 + 0.08); S(rod([-0.1, 1.125, 0.55], [0.1, 1.125, 0.55], 0.014, 8), IRON); for (const q of [-0.5, 0, 0.5]) { M(rbox(0.1, 0.055, 0.06, 0.012, 1), DARK, Math.sin(q) * 0.25, 1.09, 0.6 + Math.cos(q) * 0.25, 0, q); L(rbox(0.074, 0.026, 0.012, 0.004, 1), '#1e6f86', Math.sin(q) * 0.283, 1.095, 0.6 + Math.cos(q) * 0.283, 0, q); }
  S(tube([[-0.9, 1.1, 0.24], [-0.72, 1.075, 0.62], [-0.5, 1.03, 0.94], [-0.2, 0.98, 1.08], [0.12, 0.975, 1.08], [0.42, 1.03, 0.9], [0.5, 1.07, 0.62]], 0.02, 40), '#6d675d'); for (const [x, y, z] of [[-0.9, 1.1, 0.22], [0.5, 1.08, 0.58]]) S(tor(0.045, 0.016, 12), IRON, x, y, z, Math.PI / 2);
  // engine deck: slats, two fans, tools; and the stern with its exhausts, cans and log
  for (let i = 0; i < 9; i++) S(rbox(0.66, 0.018, 0.035, 0.006, 1), DARK, 0, 1.135, -0.8 - i * 0.043, 0.5); S(rbox(0.74, 0.03, 0.44, 0.01, 1), '#4a463f', 0, 1.115, -0.97);
  for (const s of [-1, 1]) { S(tor(0.115, 0.014, 24), IRON, s * 0.5, 1.14, -1.3, Math.PI / 2); M(cyl(0.11, 0.02, 24), '#1d1a16', s * 0.5, 1.125, -1.3); for (let i = 0; i < 6; i++) S(rbox(0.2, 0.01, 0.018, 0.004, 1), DARK, s * 0.5, 1.142, -1.3, 0.3, (i / 6) * Math.PI); }
  for (const x of [-0.24, 0.24]) { S(rbox(0.3, 0.16, 0.12, 0.02, 1), DARK, x, 0.94, -1.55); for (let i = 0; i < 4; i++) S(rbox(0.26, 0.014, 0.03, 0.004, 1), '#7a5a3c', x, 0.892 + i * 0.033, -1.615, 0.5); }
  M(cyl(0.075, 1.5, 14), '#6e4c2c', 0, 0.72, -1.6, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { M(cyl(0.07, 0.012, 14), '#c79a63', s * 0.752, 0.72, -1.6, 0, 0, Math.PI / 2); S(tor(0.082, 0.012, 14), IRON, s * 0.42, 0.72, -1.6, 0, Math.PI / 2); }
  M(cyl(0.013, 0.7, 8), '#a9763f', 0.62, 1.1, 0.22, Math.PI / 2); S(rbox(0.13, 0.016, 0.17, 0.02, 1), IRON, 0.62, 1.1, 0.6);
  P(rbox(1.3, 0.02, 0.02, 0.006, 1), '#8f7a5c', 0, 1.076, 0.28); P(rbox(1.7, 0.02, 0.02, 0.006, 1), '#8f7a5c', 0, 0.96, 1.05, 0.25);
  const hull = P.into(paint, body); wrap(hull.geometry); M.into(matte, body); S.into(steel, body); const lamps = L.into(glow, body); lamps.castShadow = false;

  // ---------------------------------------------------------------- running gear, one shape for all wheels of a kind
  const wheel = bin(k); wheel(lathe([[0.03, -0.13], [0.16, -0.13], [0.175, -0.145], [0.228, -0.145], [0.235, -0.13], [0.235, -0.03], [0.17, -0.02], [0.17, 0.02], [0.235, 0.03], [0.235, 0.13], [0.228, 0.145], [0.178, 0.145], [0.168, 0.1], [0.09, 0.085], [0.075, 0.15], [0.05, 0.165], [0, 0.165]], 18), RUB, 0, 0, 0, 0, 0, H); wheel(lathe([[0.176, 0.148], [0.168, 0.112], [0.09, 0.09], [0.076, 0.155], [0.05, 0.17], [0, 0.17]], 18), '#a9814c', 0, 0, 0, 0, 0, H); for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU; wheel(cyl(0.014, 0.03, 6), '#5b4326', 0.115, Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0, 0, H); }
  const cog = bin(k); for (const x of [-0.12, 0.12]) { const t = /** @type {number[][]} */ ([]); for (let i = 0; i < 13; i++) for (const [q, r] of [[-0.3, 0.185], [-0.12, 0.225], [0.12, 0.225], [0.3, 0.185]]) t.push([Math.cos(((i + q) / 13) * TAU) * r, Math.sin(((i + q) / 13) * TAU) * r]); cog(slab(poly(t), 0.05, 0.008, 1, 2), '#4b443a', x, 0, 0, 0, H); } cog(cyl(0.14, 0.3, 20), '#a9814c', 0, 0, 0, 0, 0, H); cog(cyl(0.06, 0.34, 12), DARK, 0, 0, 0, 0, 0, H); for (let j = 0; j < 6; j++) cog(cyl(0.013, 0.32, 6), DARK, 0, Math.cos((j / 6) * TAU) * 0.1, Math.sin((j / 6) * TAU) * 0.1, 0, 0, H);
  const spots = [-1, 1].flatMap((s) => Array.from({ length: 7 }, (_, i) => [s, 0.27, -1.12 + i * 0.373])), ends = [-1, 1].flatMap((s) => [[s, 0.42, 1.34], [s, 0.42, -1.32]]);
  const many = (geo, m, n) => { const o = new THREE.InstancedMesh(geo, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
  const wheels = many(wheel.geo(), matte, 14), cogs = many(cog.geo(), matte, 4);
  const curve = new THREE.CatmullRomCurve3([[0, 0.03, -1.15], [0, 0.03, 0], [0, 0.03, 1.15], [0, 0.2, 1.5], [0, 0.46, 1.56], [0, 0.64, 1.36], [0, 0.6, 0.7], [0, 0.58, 0], [0, 0.6, -0.7], [0, 0.64, -1.34], [0, 0.46, -1.54], [0, 0.2, -1.48]].map((p) => new THREE.Vector3(...p)), true, 'catmullrom', 0.3);
  const LN = 74, SM = LN * 8, path = new Float32Array(SM * 3); for (let i = 0; i < SM; i++) { const p = curve.getPointAt(i / SM), d = curve.getTangentAt(i / SM); path.set([p.y, p.z, -Math.atan2(d.y, d.z)], i * 3); }
  const link = bin(k); link(new THREE.BoxGeometry(0.38, 0.04, 0.084), '#3a352d')(new THREE.BoxGeometry(0.32, 0.02, 0.06), '#1e1b17', 0, -0.026, 0)(new THREE.BoxGeometry(0.03, 0.06, 0.05), '#6b6357', 0, 0.045, 0)(new THREE.BoxGeometry(0.41, 0.018, 0.018), '#7b7264', 0, 0, 0.045);
  const belt = many(link.geo(), matte, LN * 2);

  // ---------------------------------------------------------------- turret
  const tur = k.group(0, 1.1, -0.14, body); tur.scale.setScalar(1.12); const T = bin(k, (x, y) => 0.74 + Math.min(0.3, Math.max(0, y) * 0.85)), B = bin(k), I = bin(k), F = bin(k), E = /** @type {any[]} */ ([]), D = /** @type {any[]} */ ([]);
  T(cyl(0.68, 0.08, 40), '#a8926e', 0, 0, 0);
  const low = [[-0.62, -0.92], [0.62, -0.92], [0.78, -0.1], [0.46, 0.72], [-0.46, 0.72], [-0.78, -0.1]], wide = [[-0.7, -1.0], [0.7, -1.0], [0.88, -0.1], [0.5, 0.98], [-0.5, 0.98], [-0.88, -0.1]], up = [[-0.6, -0.93], [0.6, -0.93], [0.66, -0.1], [0.36, 0.42], [-0.36, 0.42], [-0.66, -0.1]], lid = up.map(([x, z]) => [x * 0.95, z * 0.95]);
  T(plates([[0.03, cut(low.toReversed(), 0.05)], [0.15, cut(wide.toReversed(), 0.05)], [0.19, cut(wide.toReversed(), 0.05)], [0.435, cut(up.toReversed(), 0.04)], [0.46, cut(lid.toReversed(), 0.03)]]), W);
  T(rbox(0.5, 0.34, 0.34, 0.05, 2), '#e8dcc4', 0, 0.2, 0.84); for (const s of [-1, 1]) for (const y of [0.09, 0.31]) I(cyl(0.02, 0.02, 6), DARK, s * 0.2, y, 1.015, Math.PI / 2);
  // bricks on the cheeks, launchers at their shoulders, rails
  for (const s of [-1, 1]) {
    // an arrow of spaced armour stands off each cheek, a gilt edge along its point, bricks and scars on its slope
    const side = (pts) => pts.map(([x, z]) => [s * x, z]), wedge = [[0.29, 0.5], [0.9, -0.2], [1.02, 0.02], [0.88, 0.62], [0.29, 1.3]], back = [[0.29, 0.5], [0.86, -0.2], [0.93, 0.0], [0.77, 0.46], [0.29, 0.86]], ord = (l) => (s > 0 ? l.toReversed() : l);
    T(plates([[0.055, cut(ord(side(wedge.map(([x, z]) => [x * 0.97, z - 0.1]))), 0.02)], [0.19, cut(ord(side(wedge)), 0.02)], [0.225, cut(ord(side(wedge)), 0.02)], [0.43, cut(ord(side(back)), 0.02)], [0.45, cut(ord(side(back.map(([x, z]) => [x * 0.985, z - 0.03]))), 0.02)]]), W);
    F(tube([[s * 0.29, 0.207, 1.312], [s * 0.885, 0.207, 0.63], [s * 1.028, 0.207, 0.02]], 0.018, 36));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const f = 0.14 + i * 0.235, q = j ? 0.73 : 0.3, a = [0.33 + 0.53 * f, 1.25 - 0.62 * f], b = [0.33 + 0.44 * f, 0.83 - 0.38 * f]; T(rbox(0.145, 0.055, 0.17, 0.014, 1), i + j & 1 ? '#fff6e4' : '#dccfb2', s * (a[0] + (b[0] - a[0]) * q), 0.225 + 0.205 * q + 0.022, a[1] + (b[1] - a[1]) * q, 0.52, 0, 0); }
    I(tor(0.04, 0.012, 14), '#c9b28a', s * 0.6, 0.16, 0.91, 0, s * 0.72); B(cyl(0.036, 0.02, 12), '#17120c', s * 0.6, 0.16, 0.905, Math.PI / 2, 0, s * -0.72);
    // the eyes: hooded sights either side of the gun, their glass cut on a slant
    T(slab(poly([[-0.17, -0.02, 0.02], [0.16, -0.06, 0.02], [0.18, 0.1, 0.03], [-0.13, 0.17, 0.03]]), 0.34, 0.02, 1, 4), '#efe3cb', s * 0.45, 0.47, 0.62, 0, 0, 0); I(slab(poly([[-0.135, 0.0, 0.02], [0.14, -0.035, 0.02], [0.145, 0.07, 0.02], [-0.11, 0.125, 0.02]].map(([x, y, q]) => [s * -x, y, q])), 0.05, 0.01, 1, 3), DARK, s * 0.45, 0.47, 0.8);
    E.push(slab(poly([[-0.115, 0.012, 0.012], [0.122, -0.018, 0.012], [0.125, 0.045, 0.012], [-0.09, 0.098, 0.012]].map(([x, y, q]) => [s * -x, y, q])), 0.05, 0.008, 1, 3).translate(s * 0.45, 0.47, 0.815));
    I(rbox(0.05, 0.12, 0.34, 0.015, 1), DARK, s * 0.88, 0.32, -0.24); for (let i = 0; i < 4; i++) { I(cyl(0.036, 0.17, 14), '#5b574e', s * 0.94, 0.36, -0.12 - i * 0.082, -0.7, s * 0.7); B(cyl(0.028, 0.012, 12), '#15120e', s * 0.975, 0.425, -0.075 - i * 0.082, -0.7, s * 0.7); }
    I(tube([[s * 0.56, 0.45, -0.86], [s * 0.6, 0.52, -0.8], [s * 0.64, 0.52, -0.2], [s * 0.64, 0.45, -0.12]], 0.013, 20), IRON);
    D.push(label([s * 0.755, 0.312, -0.68], [0.1, 0, -s * 0.86], [-s * 0.16, 0.245, 0], 0.42, 0.21));
  }
  // the basket behind: rails, rolls, cans, a crate
  const z0 = -1.02, z1 = -1.38; for (const y of [0.1, 0.24, 0.38]) I(tube([[-0.68, y, z0], [-0.68, y, z1], [0.68, y, z1], [0.68, y, z0]], 0.013, 44), DARK); for (let i = 0; i < 9; i++) I(rod([-0.64 + i * 0.16, 0.08, z1], [-0.64 + i * 0.16, 0.4, z1], 0.009, 6), DARK); for (let i = 0; i < 5; i++) I(rbox(1.34, 0.014, 0.03, 0.005, 1), DARK, 0, 0.08, z0 - 0.04 - i * 0.075);
  B(cyl(0.12, 0.62, 18), TARP, -0.3, 0.24, -1.2, 0, 0, Math.PI / 2)(cyl(0.085, 0.58, 16), '#8b5f3a', -0.3, 0.44, -1.18, 0, 0, Math.PI / 2); for (const x of [-0.5, -0.12]) B(tor(0.123, 0.014, 18), '#3f2c1b', x, 0.24, -1.2, 0, Math.PI / 2)(tor(0.09, 0.012, 16), '#3f2c1b', x, 0.44, -1.18, 0, Math.PI / 2);
  for (const x of [0.14, 0.31]) { B(rbox(0.13, 0.27, 0.2, 0.03, 2), x < 0.2 ? '#5a6037' : '#a3813f', x, 0.25, -1.2); B(rbox(0.03, 0.03, 0.15, 0.01, 1), '#2e2d20', x, 0.405, -1.2); } B(rbox(0.2, 0.22, 0.28, 0.02, 1), '#8a6a3e', 0.53, 0.21, -1.2);
  // roof: the commander's ring of periscopes, a second hatch, vents, seams
  T(cyl(0.235, 0.09, 30, 0.215), '#efe3cb', -0.27, 0.49, -0.2); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; I(rbox(0.095, 0.06, 0.05, 0.012, 1), DARK, -0.27 + Math.sin(a) * 0.205, 0.55, -0.2 + Math.cos(a) * 0.205, 0, a); } B(cyl(0.155, 0.02, 26), '#14110d', -0.27, 0.538, -0.2);
  // the magazine: an open drum on the roof, ten rounds standing in it, five kinds
  T(cyl(0.34, 0.07, 36, 0.32), '#e9dcc2', 0.24, 0.485, -0.6); F(tor(0.335, 0.016, 36), W, 0.24, 0.53, -0.6, Math.PI / 2); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.63; I(rod([0.24 + Math.sin(a) * 0.325, 0.5, -0.6 + Math.cos(a) * 0.325], [0.24 + Math.sin(a) * 0.325, 0.8, -0.6 + Math.cos(a) * 0.325], 0.013, 6), DARK); } I(tor(0.325, 0.017, 36), IRON, 0.24, 0.8, -0.6, Math.PI / 2);
  for (let i = 0; i < 12; i++) I(cyl(0.013, 0.014, 6), IRON, (i % 2 ? 1 : -1) * 0.56, 0.468, -0.82 + Math.floor(i / 2) * 0.13);
  T(rbox(0.2, 0.12, 0.2, 0.025, 1), W, 0.3, 0.45, 0.2, 0.18); T(rbox(0.12, 0.1, 0.26, 0.02, 1), SAND, 0, 0.42, 0.72); const tm = T.into(paint, tur); F.into(gilt, tur); const gaze = k.mesh(mergeGeometries(E), eye, 0, 0, 0, tur); gaze.castShadow = false; wrap(tm.geometry); B.into(matte, tur); I.into(steel, tur);
  const marks = tex(k, 512, 256, (c) => { c.clearRect(0, 0, 512, 256); c.fillStyle = '#f6efe0'; c.font = `900 176px ${FACE}`; c.textBaseline = 'middle'; c.fillText('14', 24, 132); c.beginPath(); for (const [x, y] of [[300, 60], [360, 60], [430, 128], [360, 196], [300, 196], [368, 128]]) c.lineTo(x, y); c.fill(); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 240; i++) { c.globalAlpha = R(); c.fillRect(R() * 512, R() * 256, 1 + R() * 9, 1 + R() * 3); } });
  k.mesh(mergeGeometries(D), k.mat('#ffffff', { map: marks, transparent: true, alphaTest: 0.35, rough: 0.8 }), 0, 0, 0, tur).castShadow = false;
  const plate = tex(k, 384, 192, (c) => { c.fillStyle = '#26221a'; c.fillRect(0, 0, 384, 192); c.strokeStyle = '#d9c79c'; c.lineWidth = 6; c.strokeRect(9, 9, 366, 174); c.fillStyle = '#f0e2bd'; c.textAlign = 'center'; c.font = `800 50px ${FACE}`; c.fillText('ONE SPEC', 192, 70); c.font = `600 30px ${FACE}`; c.fillText('ARMOR  ·  GUN', 192, 118); c.fillText('CREW  ·  LOOK', 192, 158); });
  k.mesh(mergeGeometries([label([0.62, 0.985, 0.98], [1, 0, 0], [0, 0.24, -0.97], 0.3, 0.15), label([0.62, 0.92, -1.535], [-1, 0, 0], [0, 1, 0], 0.26, 0.13)]), k.mat('#ffffff', { map: plate, rough: 0.5, metal: 0.3 }), 0, 0, 0, body).castShadow = false;

  // the gun: a sleeve in lengths, the bore evacuator, the collar at the muzzle
  const gun = k.group(0, 0.2, 0.96, tur), G = bin(k); G(lathe([[0, 0], [0.13, 0], [0.13, 0.1], [0.1, 0.14], [0.1, 0.5], [0.106, 0.505], [0.106, 0.53], [0.098, 0.535], [0.098, 0.72], [0.132, 0.76], [0.132, 1.04], [0.095, 1.08], [0.09, 1.36], [0.096, 1.365], [0.096, 1.39], [0.086, 1.395], [0.082, 1.66], [0.11, 1.68], [0.11, 1.8], [0.1, 1.82], [0.06, 1.82], [0.055, 1.6], [0, 1.6]], 26), W, 0, 0, 0, Math.PI / 2); wrap(G.into(paint, gun).geometry, 0.8);
  const GI = bin(k); for (const z of [0.79, 1.01]) GI(tor(0.134, 0.009, 26), DARK, 0, 0, z); for (let i = 0; i < 3; i++) GI(cyl(0.0915 - i * 0.0005, 0.022, 26), '#f4ecd8', 0, 0, 1.18 + i * 0.05, Math.PI / 2); GI(rbox(0.05, 0.05, 0.08, 0.012, 1), DARK, 0, 0.115, 1.74); GI(cyl(0.03, 0.3, 12), DARK, 0.19, 0.02, 0.05, Math.PI / 2); GI.into(steel, gun); const GF = bin(k); GF(tor(0.112, 0.014, 28), W, 0, 0, 1.69)(tor(0.112, 0.014, 28), W, 0, 0, 1.79)(lathe([[0.13, 0], [0.25, -0.03], [0.265, 0.0], [0.19, 0.07], [0.13, 0.075]], 6), W, 0, 0, 0.12, Math.PI / 2, 0, Math.PI / 6); GF.into(gilt, gun); const port = k.group(0, 0, 1.95, gun); port.name = 'port';
  const bore = k.lit('#ff9a3c', 0.02); k.mesh(new THREE.CircleGeometry(0.06, 20), bore, 0, 0, 1.79, gun).castShadow = false;
  const drum = k.group(0.24, 0.5, -0.6, tur), RB = bin(k); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, x = Math.sin(a) * 0.235, z = Math.cos(a) * 0.235, kind = i % 5, add = (/** @type {any} */ g2, /** @type {string} */ c) => RB(g2, c, x, 0, z); add(cyl(0.052, 0.24, 12), '#d9a441'); add(cyl(0.056, 0.025, 12), '#a87420'); if (kind === 4) { add(cyl(0.05, 0.1, 12, 0.056).translate(0, 0.17, 0), '#5d6a3a'); add(cyl(0.016, 0.3, 8, 0.002).translate(0, 0.33, 0), '#dfe6ee'); } else { add(cyl(0.053, 0.03, 12).translate(0, 0.13, 0), ['#1b1d22', '#e9edf2', '#d8321f', '#f2c21c'][kind] ?? W); add(lathe([[[0.05, 0.14], [0.046, 0.24], [0.02, 0.35], [0, 0.37]], [[0.05, 0.14], [0.044, 0.2], [0.02, 0.27], [0.012, 0.38], [0, 0.39]], [[0.05, 0.14], [0.05, 0.2], [0.02, 0.27], [0.014, 0.36], [0.02, 0.365], [0, 0.38]], [[0.05, 0.14], [0.052, 0.24], [0.04, 0.32], [0, 0.35]]][kind] ?? [], 12), ['#2b2e36', '#4f7d52', '#b3261a', '#5d6a3a'][kind] ?? W); } } RB.into(steel, drum);
  // the panoramic sight, which is where this one looks from
  const sight = k.group(0.3, 0.52, 0.2, tur), Q = bin(k); Q(cyl(0.1, 0.06, 22), DARK, 0, 0.02, 0)(rbox(0.23, 0.2, 0.2, 0.04, 2), OLIVE, 0, 0.15, 0)(rbox(0.25, 0.03, 0.26, 0.012, 1), '#4b5030', 0, 0.262, 0.02); for (const s of [-1, 1]) Q(rbox(0.02, 0.16, 0.07, 0.008, 1), '#4b5030', s * 0.115, 0.17, 0.12); Q.into(matte, sight); k.mesh(cyl(0.068, 0.03, 24).rotateX(Math.PI / 2), glass, -0.02, 0.16, 0.1, sight); const iris = k.mesh(new THREE.CircleGeometry(0.04, 20), eye, -0.02, 0.16, 0.117, sight); iris.castShadow = false;
  // the commander: helmet, headset, goggles, an orange scarf, both fists round the grips of his machine gun, which turns with him
  const ring = k.group(-0.27, 0.5, -0.2, tur), man = k.group(0, 0, 0, ring), C = bin(k); man.scale.setScalar(1.12); C(lathe([[0, 0.17], [0.12, 0.17], [0.135, 0.18], [0.125, 0.19], [0.125, 0.24], [0.105, 0.3], [0.06, 0.335], [0, 0.34]], 22), '#77703f')(ball(0.105, 16), '#c98f62', 0, 0.16, 0.012)(cyl(0.13, 0.14, 18, 0.09), '#5d5a37', 0, -0.02, 0)(tor(0.075, 0.034, 16), '#ff7a2e', 0, 0.065, 0.005, Math.PI / 2)(rbox(0.19, 0.03, 0.02, 0.008, 1), '#2a251c', 0, 0.2, 0.108); C(rod([0.115, 0.15, 0], [0.05, 0.115, 0.12], 0.007, 6), '#2a251c');
  for (const s of [-1, 1]) { C(cyl(0.042, 0.03, 14), '#2a251c', s * 0.115, 0.165, 0, 0, 0, Math.PI / 2)(rbox(0.085, 0.07, 0.03, 0.025, 2), '#2a251c', s * 0.045, 0.195, 0.108); C(tube([[s * 0.11, 0.02, 0], [s * 0.19, -0.03, 0.09], [s * 0.095, 0.045, 0.2]], 0.036, 14), '#5d5a37')(ball(0.036, 10), '#4a4029', s * 0.082, 0.05, 0.215); for (let i = 0; i < 4; i++) C(tor(0.026, 0.0115, 10), '#4a4029', s * 0.08, 0.02 + i * 0.019, 0.228, Math.PI / 2); }
  C.into(matte, man); k.mesh(mergeGeometries([-1, 1].map((s) => rbox(0.064, 0.05, 0.02, 0.018, 2).translate(s * 0.045, 0.195, 0.12))), glass, 0, 0, 0, man);
  const mg = k.group(0, 0.03, 0.47, ring), GB = bin(k); GB(rbox(0.075, 0.1, 0.34, 0.015, 1), DARK, 0, 0.02, 0)(cyl(0.017, 0.56, 10), '#55514a', 0, 0.035, 0.42, Math.PI / 2)(cyl(0.03, 0.24, 10), '#46423b', 0, 0.035, 0.28, Math.PI / 2)(cyl(0.025, 0.06, 10), DARK, 0, 0.035, 0.7, Math.PI / 2)(rbox(0.11, 0.12, 0.13, 0.015, 1), OLIVE, 0.1, 0.0, 0.02)(rod([0, -0.1, -0.12], [0, 0.0, 0], 0.024), IRON)(rbox(0.21, 0.018, 0.02, 0.006, 1), IRON, 0, 0.075, -0.2)(rbox(0.21, 0.018, 0.02, 0.006, 1), IRON, 0, -0.03, -0.2); for (const s of [-1, 1]) GB(cyl(0.015, 0.12, 8), '#6e4c2c', s * 0.0895, 0.022, -0.212)(rod([s * 0.03, 0.02, -0.16], [s * 0.05, 0.075, -0.2], 0.01, 6), IRON); GB.into(steel, mg);
  const hatch = k.group(-0.27, 0.55, -0.41, tur), HB = bin(k); HB(cyl(0.165, 0.035, 26), '#efe3cb', 0, 0, 0.165)(rbox(0.14, 0.05, 0.05, 0.012, 1), '#8f7a5c', 0, 0, 0); wrap(HB.into(paint, hatch).geometry); hatch.rotation.x = -1.75;
  const ants = [[-0.52, 0.9], [0.58, 0.55]].map(([x, h], i) => { const o = k.group(x, 0.46, -0.9, tur), A = bin(k); A(cyl(0.03, 0.07, 12), DARK, 0, 0.03, 0)(tor(0.02, 0.009, 10), IRON, 0, 0.075, 0, Math.PI / 2)(cyl(0.011, h, 6, 0.005), '#3a372f', 0, 0.07 + h / 2, 0); if (!i) A(slab(poly([[0, 0], [0, 0.13], [0.26, 0.065]]), 0.012, 0.003, 1, 2), '#ff7a2e', 0.006, h - 0.08, 0, 0, Math.PI / 2 + 0.5); A.into(matte, o); return o; });

  // the name down both skirts, and two hot stacks at the stern
  const word = tex(k, 1024, 128, (c) => { c.clearRect(0, 0, 1024, 128); c.fillStyle = '#fbf4e4'; c.font = `900 100px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLAUDE OF TANKS', 512, 68, 1000); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { c.globalAlpha = R(); c.fillRect(R() * 1024, R() * 128, 1 + R() * 9, 1 + R() * 3); } });
  k.mesh(mergeGeometries([-1, 1].map((s) => label([s * 1.022, 0.83, -0.55], [0, 0, -s], [-s * 0.035, 1, 0], 1.62, 0.2))), k.mat('#ffffff', { map: word, transparent: true, alphaTest: 0.35, rough: 0.8 }), 0, 0, 0, body).castShadow = false;
  const XB = bin(k); for (const s of [-1, 1]) { XB(tube([[s * 0.42, 0.96, -1.52], [s * 0.42, 1.0, -1.7], [s * 0.46, 1.2, -1.78], [s * 0.48, 1.36, -1.86]], 0.066, 22), '#4b443a')(tor(0.068, 0.018, 16), '#a87420', s * 0.48, 1.365, -1.862, Math.PI / 2 - 0.45); for (let i = 0; i < 3; i++) XB(tor(0.071, 0.012, 14), '#6b6357', s * (0.445 + i * 0.012), 1.1 + i * 0.08, -1.745 - i * 0.035, Math.PI / 2 - 0.4); } XB.into(steel, body);
  const heat = [-1, 1].map((s) => { const m = k.mesh(lathe([[0, -0.02], [0.05, 0], [0.066, 0.1], [0.045, 0.26], [0.016, 0.42], [0, 0.5]], 14), k.energy('#ff7a24', 1.25), s * 0.483, 1.36, -1.862, body); m.rotation.x = -0.45; m.castShadow = false; return m; });

  const q = new THREE.Object3D(), LAP = curve.getLength(); let run = 0, last = 0, look = 0, turnA = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)), c = a.charge, s = a.strike, h = a.hurt, go = a.go ?? 0, idle = (1 - c) * (1 - s); last = t; run += dt * go * 3;
    const shake = Math.sin(t * 61) * (0.004 + c * 0.012) + Math.sin(t * 47) * h * 0.03;
    body.position.set(Math.sin(t * 53) * h * 0.03, shake * 0.6 + Math.sin(t * 1.6) * 0.006, -s * 0.12); body.rotation.set(-0.045 - s * 0.075 + c * 0.075 + h * 0.06 - go * 0.035, 0, Math.sin(t * 1.1) * 0.006 + Math.sin(t * 43) * h * 0.02);
    // a slow sweep, a stop, a look back; then it settles on the target
    look = 0.2 + Math.sin(t * 0.5) * 0.17 + Math.sin(t * 1.23) * 0.05; tur.rotation.y = look * idle + h * 0.22; gun.rotation.x = -0.07 + Math.sin(t * 0.8) * 0.03 * idle + c * 0.02 + h * 0.14; gun.position.z = 0.96 - s * 0.4 - c * 0.05; bore.color.setRGB(1, 0.5, 0.16).multiplyScalar(0.02 + c * c * 1.2 + s * 6);
    sight.rotation.y = (Math.sin(t * 0.9 + 1) * 0.9 - look) * idle; const wink = t % 4.1 > 3.97 ? 0.12 : 1; iris.scale.setScalar(Math.max(0.12, wink + c * 0.35 - h * 0.7)); eye.color.setRGB(0.3 + Math.max(c, s) * 1.5, 1.05 - Math.max(c, s) * 0.55, 1.4 - Math.max(c, s) * 1.3).multiplyScalar(wink * (1 - h * 0.8)); turnA += dt * (0.12 + c * 1.6); const step = Math.floor(turnA), part = turnA - step; drum.rotation.y = (step + Math.min(1, part * 5) ** 2) * TAU / 10; heat.forEach((m, i) => { m.scale.set(1, 0.45 + c * 0.9 + s * 1.3 + Math.max(0, go) * 0.7 + Math.sin(t * 19 + i * 2) * 0.09, 1); });
    ring.position.y = 0.52 + Math.sin(t * 2.1) * 0.006 - h * 0.1; ring.rotation.set(-0.05 - s * 0.16 + h * 0.22, Math.sin(t * 0.7 + 2) * 0.4 * idle - look * 0.6 * idle, 0); hatch.rotation.x = -1.75 + Math.sin(t * 9) * 0.03 * c + h * 0.6;
    ants.forEach((o, i) => { o.rotation.x = Math.sin(t * 2.6 + i) * 0.05 + s * 0.5 + Math.sin(t * 23) * h * 0.3; o.rotation.z = Math.sin(t * 1.9 + i * 2) * 0.05; }); glow.color.setScalar(1 + c * 0.7 - h * 0.75);
    for (let i = 0; i < 14; i++) { const w = spots[i]; q.position.set(w[0] * 0.79, w[1] + Math.sin(t * 40 + i * 1.7) * 0.006 * Math.min(1, Math.abs(go) * 0.7), w[2]); q.rotation.set(run / 0.235, w[0] < 0 ? Math.PI : 0, 0); q.updateMatrix(); wheels.setMatrixAt(i, q.matrix); } wheels.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 4; i++) { const w = ends[i]; q.position.set(w[0] * 0.79, w[1], w[2]); q.rotation.set(run / 0.225, 0, 0); q.updateMatrix(); cogs.setMatrixAt(i, q.matrix); } cogs.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < LN * 2; i++) { const v = ((((i % LN) / LN + run / LAP) % 1) + 1) % 1, j = Math.floor(v * SM) % SM * 3; q.position.set(i < LN ? -0.79 : 0.79, path[j], path[j + 1]); q.rotation.set(path[j + 2], 0, 0); q.updateMatrix(); belt.setMatrixAt(i, q.matrix); } belt.instanceMatrix.needsUpdate = true;
  } };
}
