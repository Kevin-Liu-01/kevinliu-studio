// The sorting office: a paper-white tower with a face, letters in on the belt, five pipes out to five labelled bins
import { THREE, TAU, rng, rbox, cyl, ball, rod, poly, slab, mergeGeometries } from '../kit.js';

const MAG = '#d61fb2', PAPER = '#f5f3f8', INK = '#1c1921', GREY = '#8d8896', MONO = '700 {}px ui-monospace, "SF Mono", Menlo, monospace';
const C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
/** A solid put in place and coloured at its corners: darker underneath, paler by `edge` where a box is worn. */
function paint(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, edge = 0.14) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.normal, c = new Float32Array(n.count * 3), box = geo.type === 'RoundedBoxGeometry'; C.set(color);
  for (let i = 0; i < n.count; i++) { const e = box ? edge * Math.min(1, Math.max(0, (0.985 - Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i)))) * 5)) : 0; c[i * 3] = C.r + (1 - C.r) * e; c[i * 3 + 1] = C.g + (1 - C.g) * e; c[i * 3 + 2] = C.b + (1 - C.b) * e; }
  g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(1)));
  for (let i = 0; i < n.count; i++) { const d = 1 - 0.32 * Math.max(0, -n.getY(i)); c[i * 3] *= d; c[i * 3 + 1] *= d; c[i * 3 + 2] *= d; }
  return g.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
/** A ring, with fewer sides the thinner it is. */
const tor = (r, t, n = 48, arc = TAU) => new THREE.TorusGeometry(r, t, t > 0.03 ? 12 : 7, n, arc);
/** Solids gathered by surface, then fused: one mesh a surface. */
const works = (k) => { const bins = new Map(); return { put(m, color, geo, ...at) { if (!bins.has(m)) bins.set(m, []); bins.get(m).push(paint(geo, color, ...at)); }, seal(parent) { for (const [m, gs] of bins) k.mesh(mergeGeometries(gs), m, 0, 0, 0, parent); bins.clear(); } }; };

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), W = works(k), R = rng(7), V = { vertexColors: true };
  const lac = k.mat('#ffffff', { ...V, rough: 0.3, coat: 0.75 }), dull = k.mat('#ffffff', { ...V, rough: 0.72 }), steel = k.mat('#ffffff', { ...V, rough: 0.27, metal: 0.92 }), glow = k.lit('#ffffff', 1.7, V);
  // every printed thing on one sheet: bin labels, the roof stamp, the name, the receipt
  const sheet = k.tex(1024, 1024, (c) => {
    c.fillStyle = MAG; c.fillRect(0, 0, 1024, 1024); c.textAlign = 'center'; c.textBaseline = 'middle';
    ['WORK', 'RECEIPTS', 'PROMOS', 'SOCIAL', 'TRASH'].forEach((s, i) => { const y = i * 96; c.fillStyle = MAG; c.fillRect(0, y, 420, 96); c.strokeStyle = INK; c.lineWidth = 7; c.strokeRect(4, y + 4, 412, 88); c.fillStyle = '#ffffff'; c.font = MONO.replace('{}', '66'); c.fillText(s, 210, y + 52); });
    c.fillStyle = PAPER; c.fillRect(440, 0, 584, 200); c.fillStyle = INK; c.font = MONO.replace('{}', '104'); c.fillText('MAILROOM', 732, 82); c.fillStyle = MAG; c.fillRect(490, 146, 484, 14); c.fillStyle = INK; c.font = MONO.replace('{}', '24'); c.fillText('IN BY BELT  OUT BY PIPE', 732, 180);
    // the roof stamp
    c.fillStyle = INK; c.fillRect(440, 210, 300, 300); c.fillStyle = PAPER; for (let i = 0; i < 13; i++) for (const [x, y] of [[452 + i * 23, 216], [452 + i * 23, 504], [446, 222 + i * 23], [734, 222 + i * 23]]) { c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); }
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = x === 1 && y === 1 ? MAG : PAPER; c.fillRect(478 + x * 78, 248 + y * 78, 68, 68); }
    // the receipt
    c.fillStyle = '#fffdf7'; c.fillRect(760, 210, 264, 814); c.fillStyle = INK; c.font = MONO.replace('{}', '34'); c.fillText('RECEIPT', 892, 262); c.fillRect(784, 296, 216, 4); c.textAlign = 'left'; c.font = MONO.replace('{}', '25');
    for (let r = 0; r < 2; r++) ['PREVIEWED', 'LABELED', 'FILTERED', 'ARCHIVED', 'TRASHED'].forEach((s, i) => { const y = 336 + r * 300 + i * 44; c.fillStyle = INK; c.fillText(s, 786, y); c.strokeStyle = MAG; c.lineWidth = 5; c.beginPath(); c.moveTo(966, y - 1); c.lineTo(976, y + 9); c.lineTo(996, y - 12); c.stroke(); });
    c.fillStyle = MAG; c.fillRect(784, 566, 216, 46); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('UNDO', 892, 590); for (let i = 0; i < 34; i++) { c.fillStyle = INK; c.fillRect(786 + i * 6.3, 900, 1 + ((i * 7) % 4), 70); }
    // hazard tape for the bin that empties itself
    c.fillStyle = INK; c.fillRect(0, 490, 420, 90); c.fillStyle = PAPER; for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(i * 40, 580); c.lineTo(i * 40 + 20, 580); c.lineTo(i * 40 + 62, 490); c.lineTo(i * 40 + 42, 490); c.fill(); }
    // the back door's notice, and a parcel's address
    c.fillStyle = PAPER; c.fillRect(0, 590, 420, 300); c.fillStyle = INK; c.textAlign = 'left'; c.font = MONO.replace('{}', '44'); c.fillText('RULES', 26, 634); c.fillRect(26, 664, 368, 5); for (let i = 0; i < 4; i++) { c.fillStyle = MAG; c.fillRect(26, 690 + i * 46, 30, 26); c.fillStyle = GREY; c.fillRect(72, 696 + i * 46, 130 + ((i * 53) % 90), 13); c.fillStyle = INK; c.fillRect(316, 696 + i * 46, 78, 13); }
  }), print = k.mat('#ffffff', { name: 'print', rough: 0.55 }); print.map = sheet;
  const decals = [], decal = (w, h, u, v, pw, ph, x, y, z, rx = 0, ry = 0) => { const p = new THREE.PlaneGeometry(w, h), a = p.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, (u + a.getX(i) * pw) / 1024, 1 - (v + (1 - a.getY(i)) * ph) / 1024); decals.push(p.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0)), S.setScalar(1)))); };
  const screws = (pts, z, r = 0.016) => { for (const [x, y] of pts) W.put(steel, '#c9c6d2', cyl(r, 0.014, 8).rotateX(Math.PI / 2), x, y, z); };

  // the floor it is bolted to
  W.put(dull, INK, rbox(3.4, 0.13, 1.96, 0.05, 2), 0, 0.065, 0, 0, 0, 0, 0.75); W.put(lac, PAPER, rbox(3.3, 0.02, 0.03, 0.008, 1), 0, 0.135, 0.9); W.put(lac, PAPER, rbox(3.3, 0.02, 0.03, 0.008, 1), 0, 0.135, -0.9);
  for (const x of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) W.put(steel, '#bab6c4', cyl(0.045, 0.03, 6), x, 0.145, z);

  // the tower
  const X = -1.02, Z = -0.24; W.put(dull, INK, rbox(1.1, 0.12, 1.06, 0.03, 2), X, 0.18, Z); W.put(lac, PAPER, rbox(1.0, 0.94, 0.96, 0.045), X, 0.7, Z); W.put(dull, INK, rbox(0.955, 0.06, 0.915, 0.02, 1), X, 1.19, Z); W.put(lac, PAPER, rbox(1.0, 1.0, 0.96, 0.045), X, 1.71, Z);
  // its face: nine panes, an envelope for a nose, two of the panes are eyes
  const fz = Z + 0.48; W.put(dull, INK, rbox(0.82, 0.74, 0.06, 0.03, 2), X, 1.77, fz + 0.01); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) W.put(lac, x === 1 && y === 1 ? MAG : '#ffffff', rbox(0.236, 0.208, 0.03, 0.014, 1), X + (x - 1) * 0.254, 1.77 + (y - 1) * 0.226, fz + 0.045);
  W.put(lac, '#ffffff', slab(poly([[-0.075, 0.045], [0.075, 0.045], [0, -0.03]]), 0.014, 0.003, 1), X, 1.78, fz + 0.066);
  W.put(steel, '#dcd9e4', rbox(0.6, 0.15, 0.05, 0.03, 2), X, 1.315, fz + 0.012); W.put(dull, '#0b0a0d', rbox(0.5, 0.06, 0.03, 0.012, 1), X, 1.315, fz + 0.03); screws([[X - 0.27, 1.315], [X + 0.27, 1.315]], fz + 0.042);
  // the way in: a hatch with rubber strips, and the belt up to it
  W.put(dull, INK, rbox(0.7, 0.46, 0.05, 0.03, 2), X, 0.52, fz + 0.008); W.put(dull, '#08070a', rbox(0.58, 0.36, 0.02, 0.01, 1), X, 0.5, fz + 0.03);
  for (const s of [-1, 1]) { W.put(steel, '#cfccd8', rbox(0.045, 0.1, 0.8, 0.015, 1), X + s * 0.315, 0.3, fz + 0.36); W.put(dull, INK, rbox(0.05, 0.16, 0.06, 0.01, 1), X + s * 0.31, 0.2, fz + 0.66); W.put(dull, INK, rbox(0.05, 0.16, 0.06, 0.01, 1), X + s * 0.31, 0.2, fz + 0.12); }
  W.put(lac, MAG, rbox(0.7, 0.055, 0.05, 0.02, 1), X, 0.75, fz + 0.05);
  // vents and a gauge on the side the pipes leave by
  for (let i = 0; i < 5; i++) W.put(dull, INK, rbox(0.02, 0.028, 0.46, 0.008, 1), X + 0.503, 0.52 + i * 0.075, Z + 0.06); W.put(steel, '#d9d6e2', cyl(0.1, 0.05, 24).rotateZ(Math.PI / 2), X + 0.51, 1.02, Z + 0.3); W.put(lac, '#ffffff', cyl(0.078, 0.056, 24).rotateZ(Math.PI / 2), X + 0.515, 1.02, Z + 0.3);
  // behind: a door, a ladder, the name, the wiring
  const bz = Z - 0.485; W.put(dull, INK, rbox(0.48, 0.76, 0.04, 0.03, 2), X - 0.18, 0.64, bz); W.put(lac, MAG, rbox(0.42, 0.7, 0.03, 0.02, 2), X - 0.18, 0.64, bz - 0.02); W.put(steel, '#e2dfe9', ball(0.03, 10), X - 0.33, 0.62, bz - 0.055); decal(0.26, 0.186, 0, 590, 420, 300, X - 0.18, 0.82, bz - 0.0365, 0, Math.PI);
  for (const x of [0.24, 0.44]) W.put(steel, '#bdb9c7', rod([X + x, 0.24, bz - 0.06], [X + x, 2.3, bz - 0.06], 0.016, 8)); for (let i = 0; i < 9; i++) W.put(steel, '#bdb9c7', rod([X + 0.24, 0.4 + i * 0.22, bz - 0.06], [X + 0.44, 0.4 + i * 0.22, bz - 0.06], 0.013, 6));
  decal(0.66, 0.226, 440, 0, 584, 200, X - 0.13, 1.86, bz + 0.002, 0, Math.PI); W.put(dull, INK, rbox(0.24, 0.3, 0.08, 0.02, 1), X - 0.32, 1.33, bz - 0.02); W.put(glow, '#ff5fd6', cyl(0.018, 0.02, 10).rotateX(Math.PI / 2), X - 0.38, 1.42, bz - 0.065); W.put(glow, '#7dffb0', cyl(0.018, 0.02, 10).rotateX(Math.PI / 2), X - 0.32, 1.42, bz - 0.065);
  // the receipt printer on the near side, its paper running down to the floor
  const px = X - 0.52; W.put(steel, '#c4c0ce', rbox(0.1, 0.26, 0.46, 0.03, 2), px, 1.52, Z + 0.1); W.put(dull, INK, rbox(0.03, 0.05, 0.36, 0.01, 1), px - 0.05, 1.45, Z + 0.1); W.put(glow, '#ff5fd6', rbox(0.012, 0.03, 0.05, 0.005, 1), px - 0.052, 1.58, Z + 0.24);
  const paper = new THREE.PlaneGeometry(0.3, 1.3, 1, 26), pp = paper.attributes.position, pu = paper.attributes.uv; for (let i = 0; i < pp.count; i++) { const v = 1 - pu.getY(i), w = pp.getX(i), curl = Math.max(0, v - 0.8) / 0.2; pp.setXYZ(i, px - 0.055 - Math.sin(Math.min(1, v * 3) * 1.57) * 0.07 - Math.sin(v * 5) * 0.02 - Math.sin(curl * 3.4) * 0.09, 1.45 - Math.min(v, 0.8) * 1.4 - Math.sin(curl * 2.2) * 0.06, Z + 0.1 + w); pu.setXY(i, (760 + pu.getX(i) * 264) / 1024, 1 - (210 + v * 814) / 1024); } paper.computeVertexNormals(); const roll = k.mat('#ffffff', { name: 'roll', rough: 0.7, side: THREE.DoubleSide }); roll.map = sheet; k.mesh(paper, roll, 0, 0, 0, all);

  // parcels waiting by the belt
  for (let i = 0; i < 4; i++) { W.put(dull, i % 2 ? PAPER : MAG, rbox(0.3, 0.075, 0.24, 0.015, 1), -1.5 + R() * 0.03, 0.17 + i * 0.078, 0.62 + R() * 0.03, 0, (R() - 0.5) * 0.4); }

  // five bins: three in front, two raised behind them on crates
  const bins = [[-0.1, 0.13, 0.5], [0.63, 0.13, 0.5], [1.34, 0.13, 0.5], [0.3, 0.62, -0.42], [1.05, 0.62, -0.42]], w = 0.64, h = 0.46, d = 0.56;
  bins.forEach(([x, y, z], i) => {
    if (y > 0.2) { W.put(dull, '#29242f', rbox(0.68, 0.46, 0.62, 0.02, 1), x, 0.37, z, 0, 0, 0, 0.6); W.put(lac, MAG, rbox(0.1, 0.465, 0.63, 0.01, 1), x, 0.37, z); W.put(dull, PAPER, rbox(0.24, 0.012, 0.16, 0.004, 1), x, 0.4, z - 0.32, Math.PI / 2); }
    W.put(dull, INK, rbox(w, 0.04, d, 0.01, 1), x, y + 0.03, z); for (const s of [-1, 1]) { W.put(dull, INK, rbox(0.045, h, d, 0.014, 1), x + s * (w / 2 - 0.022), y + h / 2, z, 0, 0, 0, 0.85); W.put(dull, INK, rbox(w, h, 0.045, 0.014, 1), x, y + h / 2, z + s * (d / 2 - 0.022), 0, 0, 0, 0.85); W.put(steel, '#d9d6e2', rbox(0.03, 0.05, 0.2, 0.012, 1), x + s * (w / 2 + 0.006), y + h * 0.72, z); }
    for (const s of [0, Math.PI]) { const q = s ? -1 : 1; W.put(lac, MAG, rbox(0.58, 0.18, 0.016, 0.008, 1), x, y + 0.23, z + q * (d / 2 + 0.004)); decal(0.56, 0.16, 0, i * 96, 420, 96, x, y + 0.23, z + q * (d / 2 + 0.0135), 0, s); if (i === 4) decal(w - 0.06, 0.07, 0, 490, 420, 90, x, y + 0.41, z + q * (d / 2 + 0.002), 0, s); }
  });

  // the pipes, striped, and the way along each kept as points and headings
  const N = 60, ways = bins.map(([x, y, z], i) => {
    const Y = 2.1 - i * 0.15, z0 = Z - 0.34 + ((i * 2 + 1) % 5) * 0.17, end = y + h + 0.3, c = new THREE.CatmullRomCurve3([[X + 0.5, Y, z0], [X + 0.72, Y, z0], [(X + 0.72 + x) / 2, Y, (z0 + z) / 2], [x - 0.12, Y, z], [x, Y - 0.1, z], [x, (Y + end) / 2, z], [x, end, z]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4);
    const tb = paint(new THREE.TubeGeometry(c, 66, 0.034, 10), '#ffffff'), u = tb.attributes.uv, col = tb.attributes.color; C.set(INK); for (let j = 0; j < u.count; j += 3) if (Math.floor((u.getX(j) + u.getX(j + 1) + u.getX(j + 2)) * 22 + 0.01) % 9 === 4) for (let q = 0; q < 3; q++) col.setXYZ(j + q, C.r, C.g, C.b);
    W.put(lac, MAG, cyl(0.085, 0.05, 6).rotateZ(Math.PI / 2), X + 0.51, Y, z0); W.put(steel, '#d9d6e2', tor(0.05, 0.018, 18).rotateX(Math.PI / 2), x, end, z); W.put(dull, INK, cyl(0.07, 0.05, 18, 0.045), x, end - 0.02, z);
    const o = new Float32Array((N + 1) * 5), a = new THREE.Vector3(), b = new THREE.Vector3(); for (let j = 0; j <= N; j++) { c.getPointAt(j / N, a); b.copy(c.getTangentAt(j / N)); o.set([a.x, a.y, a.z, Math.atan2(-b.z, b.x), b.y], j * 5); }
    return { o, tb };
  });
  k.mesh(mergeGeometries(ways.map((q) => q.tb)), lac, 0, 0, 0, all);

  W.seal(all); k.mesh(mergeGeometries(decals), print, 0, 0, 0, all).castShadow = false;

  // the roof lifts off its light
  const cap = k.group(X, 2.21, Z, all), light = k.lit('#ff8be4', 1.8); W.put(lac, PAPER, rbox(1.16, 0.13, 1.12, 0.04), 0, 0.07, 0); W.put(dull, INK, rbox(1.06, 0.03, 1.02, 0.01, 1), 0, 0.0, 0); W.put(dull, INK, rbox(0.62, 0.02, 0.62, 0.008, 1), 0, 0.137, 0.1);
  W.put(steel, '#bdb9c7', cyl(0.012, 0.4, 8), 0.44, 0.33, -0.4); W.put(lac, MAG, ball(0.035, 12), 0.44, 0.54, -0.4); W.put(dull, INK, rbox(0.3, 0.12, 0.2, 0.03, 1), -0.34, 0.19, -0.4); for (let i = 0; i < 4; i++) W.put(steel, '#bdb9c7', rbox(0.26, 0.012, 0.21, 0.004, 1), -0.34, 0.155 + i * 0.024, -0.4); W.seal(cap);
  decals.length = 0; decal(0.58, 0.58, 440, 210, 300, 300, 0, 0.149, 0.1, -Math.PI / 2); k.mesh(decals[0], print, 0, 0, 0, cap).castShadow = false; const lamp = k.mesh(rbox(0.94, 0.3, 0.9, 0.03, 1), light, X, 2.08, Z, all); lamp.castShadow = false;

  // the parts that move: eyes, the flag, the rollers, the letters
  const eyes = [-1, 1].map((s) => { const e = k.group(X + s * 0.254, 1.77, fz + 0.064, all); W.put(lac, INK, rbox(0.135, 0.18, 0.018, 0.06, 2), 0, 0, 0); W.put(lac, '#ffffff', rbox(0.046, 0.05, 0.01, 0.016, 1), 0.026, 0.044, 0.008); W.put(lac, '#ffffff', rbox(0.022, 0.022, 0.01, 0.008, 1), -0.03, -0.045, 0.008); W.seal(e); return e; });
  const flag = k.group(X + 0.53, 1.36, Z + 0.4, all); W.put(steel, '#d9d6e2', cyl(0.035, 0.05, 14).rotateZ(Math.PI / 2), 0, 0, 0); W.put(lac, MAG, rbox(0.025, 0.34, 0.05, 0.012, 1), 0.02, 0.16, 0); W.put(lac, MAG, rbox(0.028, 0.14, 0.2, 0.02, 1), 0.02, 0.32, 0.07); W.seal(flag);
  const rg = mergeGeometries([paint(cyl(0.042, 0.58, 10).rotateZ(Math.PI / 2), '#dedbe6'), paint(rbox(0.5, 0.012, 0.088, 0.004, 1), INK)]), rollers = new THREE.InstancedMesh(rg, steel, 8); rollers.castShadow = true; all.add(rollers);
  const eg = mergeGeometries([paint(rbox(0.36, 0.25, 0.028, 0.012, 1), '#ffffff'), paint(slab(poly([[-0.172, 0.118], [0.172, 0.118], [0, -0.02]]), 0.036, 0.005, 1, 2), MAG), paint(rbox(0.366, 0.012, 0.03, 0.004, 1), '#3a3442', 0, -0.123, 0)]);
  const still = 20, post = new THREE.InstancedMesh(eg, k.mat('#ffffff', { ...V, name: 'post', rough: 0.55 }), still + 15 + 4); post.castShadow = true; post.receiveShadow = true; post.frustumCulled = false; all.add(post); for (let i = 0; i < post.count; i++) post.setColorAt(i, C.set(i % 7 === 3 ? '#ffd3f4' : '#ffffff'));
  const seat = (i, x, y, z, rx, ry, rz, s) => { post.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(s))); }, tilt = Array.from({ length: still }, () => R() - 0.5); let run = 0, last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; run += dt * (0.2 + a.charge * 0.7 + a.strike * 1.2);
    all.position.set(Math.sin(t * 61) * 0.035 * a.hurt, 0, 0); all.rotation.z = Math.sin(t * 47) * 0.02 * a.hurt; all.scale.y = 1 + Math.sin(t * 2.2) * 0.006;
    cap.position.y = 2.21 + a.charge * 0.24 + a.strike * 0.1 + Math.max(0, Math.sin(t * 2.2)) * 0.012; cap.rotation.z = a.charge * 0.05 * Math.sin(t * 23) - a.hurt * 0.12; light.color.setRGB(1.0, 0.45, 0.85).multiplyScalar(0.7 + a.charge * 2.4);
    const blink = Math.sin(t * 1.9) > 0.985 || a.hurt > 0.3 ? 0.12 : 1 + a.charge * 0.15, look = Math.sin(t * 0.7) * 0.045; eyes.forEach((e, i) => { e.position.x = X + (i ? 0.254 : -0.254) + look; e.position.y = 1.77 + Math.sin(t * 0.47) * 0.025 - a.charge * 0.02; e.scale.y = blink; e.rotation.z = (i ? 1 : -1) * a.charge * 0.35; });
    flag.rotation.x = 2.5 - (a.charge + a.strike) * 2.4 + Math.sin(t * 2) * 0.03;
    for (let i = 0; i < 8; i++) rollers.setMatrixAt(i, M.compose(P.set(X, 0.315, fz + 0.08 + i * 0.088), Q.setFromEuler(E.set(-run * 22, 0, 0)), S.setScalar(1))); rollers.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < still; i++) { const b = bins[i >> 2], j = i & 3, hop = Math.max(0, Math.sin(t * 2.4 - (i >> 2) * 1.1)) * 0.02 + a.charge * (0.1 + 0.05 * Math.sin(t * 19 + i * 2)) + a.hurt * 0.08 * Math.abs(Math.sin(t * 40 + i)); seat(i, b[0] + tilt[i] * 0.08, b[1] + 0.36 + tilt[(i + 5) % still] * 0.1 + hop, b[2] - 0.17 + j * 0.11, -0.2, tilt[i] * 0.2, tilt[(i + 3) % still] * 0.35, 1); }
    for (let i = 0; i < 15; i++) { const { o } = ways[i % 5], v = (run + i * 0.2 + i * 0.0667) % 1, f = v * N, j = Math.min(N - 1, f | 0), q = f - j, p = j * 5, dive = Math.max(0, -o[p + 4]); seat(still + i, o[p] + (o[p + 5] - o[p]) * q, o[p + 1] + (o[p + 6] - o[p + 1]) * q + 0.15 * (1 - dive), o[p + 2] + (o[p + 7] - o[p + 2]) * q + 0.05 * dive, 0, o[p + 3] * 0.55 * (1 - dive), Math.sin(t * 5 + i) * 0.06, Math.min(1, v * 9, (1 - v) * 9)); }
    for (let i = 0; i < 4; i++) { const v = (run * 0.9 + i / 4) % 1; seat(still + 15 + i, X + tilt[i] * 0.05, 0.385, fz + 0.72 - v * 0.7, -Math.PI / 2 + 0.12, 0, tilt[i] * 0.3, Math.min(1, v * 9, (1 - v) * 7)); }
    post.instanceMatrix.needsUpdate = true;
  } };
}
