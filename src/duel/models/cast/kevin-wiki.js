// The wiki as a stag: a body bound in green cloth with gilt bands, a mane of its own pages, a ribbon for a tail, and antlers that
// are the live graph, every point a page and every branch a link. They brighten as it charges and it strikes with them.
import { THREE, TAU, rng, rbox, ball, fuse, limb, sculpt, sd, eyes, shard, tor } from '../kit.js';
import { at, dye } from '../print.js';

const CLOTH = '#0f6b5c', DEEP = '#083f3a', PALE = '#e9dfc4', GOLD = '#e8b64a', HUES = ['#ff8a3c', '#2fc48d', '#ff5c93', '#a86bff', '#ffc93c', '#5ab8ff'];
const { ball: B, egg, bone, join, cut } = sd;

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), R = rng(17), VC = { vertexColors: true };
  const cloth = k.mat('#ffffff', { ...VC, rough: 0.52, coat: 0.35 }), gilt = k.mat(GOLD, { rough: 0.2, metal: 0.9 }), paper = k.mat('#ffffff', { ...VC, rough: 0.7, side: THREE.DoubleSide }), ink = k.mat('#142b2a', { rough: 0.35, coat: 0.7 });

  // ---- the body: chest high, haunches strong, belly drawn up
  const trunk = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const X = Math.abs(x); let d = egg(X, y, z, 0, 1.36, 0.42, 0.36, 0.43, 0.46); d = join(d, egg(X, y, z, 0, 1.32, -0.12, 0.3, 0.33, 0.6), 0.22); d = join(d, egg(X, y, z, 0.12, 1.33, -0.68, 0.24, 0.36, 0.36), 0.2); d = join(d, bone(X, y, z, 0, 1.5, 0.6, 0, 2.05, 0.86, 0.29, 0.17), 0.2); return join(d, egg(X, y, z, 0.2, 1.3, 0.52, 0.17, 0.32, 0.22), 0.14); };
  const skin = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ _x, /** @type {number} */ ny) => { if (ny < -0.45 || (z > 0.6 && Math.abs(x) < 0.17 && y < 1.9)) return PALE; return y > 1.58 && ny > 0.5 && z < 0.3 ? '#17897a' : z < -0.75 ? DEEP : CLOTH; };
  const body = k.group(0, 0, 0, all); k.mesh(sculpt([-0.62, 0.8, -1.12], [0.62, 2.3, 1.12], 0.052, trunk, skin), cloth, 0, 0, 0, body);

  // ---- four legs, each its own so it can step
  const legs = [[0.25, 0.55, 1], [-0.25, 0.55, 1], [0.24, -0.72, -1], [-0.24, -0.72, -1]].map(([x = 0, z = 0, f = 1]) => {
    const l = k.group(x, 1.24, z, all), s = Math.sign(x);
    const q = f > 0 ? limb([[0, 0.05, 0], [s * 0.05, -0.34, 0.05], [s * 0.04, -0.62, -0.02], [s * 0.05, -1.08, 0.03]], [0.17, 0.115, 0.07, 0.066], 26, 12) : limb([[0, 0.08, 0.04], [s * 0.08, -0.3, 0.12], [s * 0.06, -0.58, -0.17], [s * 0.06, -1.08, -0.03]], [0.23, 0.15, 0.076, 0.068], 26, 12);
    k.mesh(dye(q, f > 0 ? CLOTH : DEEP, 0.72), cloth, 0, 0, 0, l); const fz = f > 0 ? 0.03 : -0.03;
    k.mesh(fuse(at(tor(0.085, 0.022, 20), s * 0.05, -0.9, fz, Math.PI / 2), at(new THREE.CylinderGeometry(0.075, 0.115, 0.17, 6), s * 0.05, -1.15, fz + 0.03)), gilt, 0, 0, 0, l); return l;
  });

  // ---- the neck and head
  const head = k.group(0, 2.02, 0.84, body);
  const skull = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const X = Math.abs(x); let d = egg(X, y, z, 0, 0.13, 0.05, 0.23, 0.24, 0.25); d = join(d, bone(X, y, z, 0, 0.07, 0.16, 0, -0.06, 0.55, 0.17, 0.095), 0.12); d = join(d, B(X, y, z, 0.12, 0.24, 0.16, 0.08), 0.07); return cut(d, egg(X, y, z, 0.2, 0.13, 0.25, 0.07, 0.09, 0.09), 0.05); };
  k.mesh(sculpt([-0.36, -0.28, -0.32], [0.36, 0.5, 0.74], 0.03, skull, (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => (z > 0.38 && y < 0.03 ? PALE : Math.abs(x) < 0.045 && z > 0.1 && y > 0.1 ? GOLD : CLOTH)), cloth, 0, 0, 0, head);
  k.mesh(at(ball(0.058, 16).scale(1.25, 0.8, 0.8), 0, 0.0, 0.64), ink, 0, 0, 0, head);
  const face = eyes(k, { iris: '#ff9a1f', white: '#fff3d6', lid: '#06302c', gap: 0.176, w: 0.078, h: 0.076, slant: 0.62, turn: 0.72, depth: 0.55 }); face.g.position.set(0, 0.145, 0.245); head.add(face.g);
  const ears = [1, -1].map((s) => { const e = k.group(s * 0.2, 0.24, -0.02, head); k.mesh(fuse(dye(limb([[0, 0, 0], [s * 0.2, 0.07, -0.04], [s * 0.4, 0.05, -0.1]], [0.045, 0.1, 0.012], 14, 10, 0.4), CLOTH, 1)), cloth, 0, 0, 0, e); return e; });

  // ---- the graph: two trees of links, a page at every joint
  const spots = /** @type {number[][]} */ ([]), links = /** @type {any[]} */ ([]), rack = k.group(0, 0.3, 0.02, head);
  const grow = (/** @type {number[]} */ p, /** @type {number[]} */ d, /** @type {number} */ len, /** @type {number} */ r, /** @type {number} */ n, /** @type {number} */ hue) => {
    const [px = 0, py = 0, pz = 0] = p, [dx = 0, dy = 0, dz = 0] = d, e = [px + dx * len, py + dy * len, pz + dz * len], m = [px + dx * len * 0.5 + (R() - 0.5) * 0.07, py + dy * len * 0.5 + 0.03, pz + dz * len * 0.5];
    links.push(dye(limb([p, m, e], [r, r * 0.85, r * 0.66], 8, 7), n > 2 ? GOLD : HUES[hue] ?? GOLD, 1)); spots.push([...e, 0.05 + n * 0.024, hue]); if (!n) return;
    const turns = n > 1 ? [-0.5, 0.42] : [-0.62, 0.1, 0.72]; for (const q of turns) { const c = Math.cos(q), s = Math.sin(q), v = [dx * c - dy * s, dx * s + dy * c, dz + (R() - 0.5) * 0.7], l = Math.hypot(...v); grow(e, v.map((o) => o / l), len * (0.72 + R() * 0.16), r * 0.66, n - 1, (hue + (R() < 0.4 ? 1 : 0)) % 6); }
  };
  for (const s of [1, -1]) { grow([s * 0.1, 0, 0], [s * 0.62, 0.76, -0.16], 0.5, 0.066, 3, s > 0 ? 0 : 3); grow([s * 0.16, 0.12, 0.04], [s * 0.5, 0.35, 0.78], 0.32, 0.044, 1, s > 0 ? 4 : 1); }
  k.mesh(fuse(links), k.mat('#ffffff', { ...VC, rough: 0.28, metal: 0.35, coat: 0.6 }), 0, 0, 0, rack);
  const glow = k.mat('#ffffff', { rough: 0.18, coat: 1, emissive: '#ffffff', emissiveIntensity: 0.0 }), nodes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), glow, spots.length), M = new THREE.Matrix4(), C = new THREE.Color(); nodes.castShadow = true; rack.add(nodes);
  spots.forEach(([x = 0, y = 0, z = 0, r = 0.05, h = 0], i) => { nodes.setMatrixAt(i, M.makeScale(r, r, r).setPosition(x, y, z)); nodes.setColorAt(i, C.set(HUES[h] ?? GOLD)); });

  // ---- the mane: pages, three rows, each leaf bent and free at its foot
  const leaf = (/** @type {number} */ w, /** @type {number} */ h) => { const q = new THREE.PlaneGeometry(w, h, 3, 5).translate(0, -h / 2, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i) / h; p.setZ(i, y * y * 0.16 + Math.abs(p.getX(i)) * -0.22); } q.computeVertexNormals(); return q; };
  const sheets = /** @type {any[]} */ ([]); for (const [row, n, y, z, w, h] of [[0, 9, 1.72, 0.6, 0.23, 0.5], [1, 9, 1.92, 0.68, 0.2, 0.44], [2, 7, 2.08, 0.72, 0.17, 0.36]]) for (let i = 0; i < n; i++) { const a = ((i / (n - 1)) - 0.5) * 3.9, r = 0.29 - row * 0.045, q = leaf(w, h).rotateX(-0.34).rotateY(a).translate(Math.sin(a) * r, y, z + Math.cos(a) * r - 0.13), c = i % 3 ? '#f7efdc' : '#e6d9ba'; sheets.push(dye(q, c, 0.86)); }
  const mane = k.mesh(fuse(sheets), paper, 0, 0, 0, body);

  // ---- what the pages compounded into: crystal standing along its back and shoulders
  const spine = fuse([[-0.02, 0.44], [-0.24, 0.62], [-0.48, 0.5], [-0.72, 0.36], [-0.92, 0.24]].map(([z = 0, h = 0.4], i) => shard(0.075 + h * 0.08, h, 5).rotateX(-0.55 - i * 0.12).translate(0, 1.58 - i * 0.008, z)), ...[1, -1].flatMap((s) => [[0.3, 0.34, 0.5], [0.16, 0.26, 0.66], [0.44, 0.22, 0.4]].map(([z = 0, h = 0.3, l = 0.5]) => shard(0.05 + h * 0.08, h, 5).rotateZ(-s * (0.7 + l * 0.4)).rotateX(-0.45).translate(s * 0.27, 1.56 - l * 0.1, z)))), crest = k.crystal('#2fe0b0', { glow: 0.55 }); k.mesh(spine, crest, 0, 0, 0, body);
  // gilt bands round the binding
  k.mesh(fuse([[-0.36, 0.335, 1.335], [0.12, 0.375, 1.33]].map(([z = 0, r = 0.3, y = 1.3]) => tor(r, 0.018, 40).scale(0.93, 1.02, 1.6).translate(0, y, z))), gilt, 0, 0, 0, body);

  // ---- the ribbon tail, the wiki's own seal at the chest
  const tail = k.group(0, 1.52, -1.0, all), band = new THREE.PlaneGeometry(0.17, 0.95, 1, 12).translate(0, -0.47, 0), bp = band.attributes.position, b0 = bp.array.slice(); { const n = bp.count; for (const i of [n - 2, n - 1]) b0[i * 3 + 1] -= i === n - 1 ? 0.12 : 0.02; } k.mesh(band, k.mat('#e5484d', { rough: 0.5, side: THREE.DoubleSide }), 0, 0, 0, tail);
  
  const seal = k.group(0, 1.33, 0.92, body); seal.rotation.x = 0.12; k.mesh(fuse(at(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 6), 0, 0, 0, Math.PI / 2)), gilt, 0, 0, 0, seal); const gemM = k.crystal('#3ff0c0', { glow: 0.7 }), jewel = k.mesh(new THREE.OctahedronGeometry(0.11), gemM, 0, 0, 0.05, seal); jewel.scale.z = 0.6;

  // ---- loose pages and points still being linked, turning round it
  const orbit = k.group(0, 1.5, 0, g), loose = Array.from({ length: 6 }, (_, i) => { const o = k.group(0, 0, 0, orbit); if (i % 2) k.mesh(rbox(0.2, 0.27, 0.014, 0.012), k.mat('#fbf4e2', { rough: 0.6 }), 0, 0, 0, o); else k.mesh(new THREE.IcosahedronGeometry(0.07, 2), k.mat(HUES[i] ?? GOLD, { rough: 0.15, coat: 1, glow: 0.5 }), 0, 0, 0, o); return o; });

  return { g, tick(t, a) {
    const br = Math.sin(t * 1.7), sh = a.hurt * Math.sin(t * 40);
    all.position.set(sh * 0.03, a.go * 0.05, a.strike * 0.25 - a.charge * 0.12); all.rotation.x = -a.charge * 0.1 + a.strike * 0.16 - a.hurt * 0.12;
    body.scale.setScalar(1 + br * 0.008); head.rotation.set(0.05 + br * 0.03 - a.charge * 0.3 + a.strike * 0.85 - a.hurt * 0.35, Math.sin(t * 0.7) * 0.12 * (1 - a.charge), Math.sin(t * 0.55) * 0.04 + sh * 0.06);
    legs.forEach((l, i) => { const run = a.go * Math.sin(t * 16 + (i % 3 ? Math.PI : 0)) * 0.7, front = i < 2; l.rotation.x = run + (front ? (i ? 0.08 : -0.16) - a.charge * (i ? 0.1 : 0.9) + a.strike * 0.3 : a.charge * 0.15 + (i > 2 ? 0.1 : -0.06)); });
    ears.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.z = s * (Math.sin(t * 1.3 + i) * 0.1 - a.hurt * 0.6 - a.charge * 0.2); });
    glow.emissiveIntensity = 0.04 + a.charge * 0.5 + a.strike * 0.5; crest.emissiveIntensity = 0.55 + a.charge * 1.2 + a.strike; mane.scale.setScalar(1 + a.charge * 0.05); face.look(t, a); jewel.rotation.z = t;
    for (let i = 0; i < bp.count; i++) { const y = -b0[i * 3 + 1]; bp.setXYZ(i, b0[i * 3] + Math.sin(t * 3 + y * 4) * 0.09 * y, b0[i * 3 + 1] * (1 - y * 0.12), -y * 0.35 - Math.sin(t * 2.4 + y * 3) * 0.1 * y - a.go * y * 0.4); } bp.needsUpdate = true;
    loose.forEach((o, i) => { const q = t * 0.45 + (i / 6) * TAU, r = 1.0 + a.charge * 0.25 + (i % 2) * 0.1; o.position.set(Math.cos(q) * r, Math.sin(t * 1.1 + i * 2) * 0.35 + (i % 3) * 0.2, Math.sin(q) * r); o.rotation.set(t * 0.6 + i, t * 0.8 + i, 0); });
  } };
}
