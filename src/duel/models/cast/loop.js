// The loop: an orange gear with one white segment that slides out to be renewed, an eye at its hub that reads the
// sources, and the lines it took out and put in spread like wings behind it
import { THREE, TAU, FACE, rbox, cyl, ball, tor, lathe, tube, rod, poly, slab, mergeGeometries } from '../kit.js';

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
  const HY = 1.5, g = k.group(), wheel = k.group(0, HY, 0, g), VC = { vertexColors: true };
  const O = k.mat('#ee5d16', { rough: 0.24, coat: 1 }), W = k.mat('#f8f4ec', { rough: 0.26, coat: 1 }), matte = k.mat('#ffffff', { ...VC, rough: 0.6 }), gloss = k.mat('#ffffff', { ...VC, rough: 0.22, coat: 1 }), metal = k.mat('#ffffff', { ...VC, rough: 0.24, metal: 0.88 });

  // ---------------------------------------------------------------- the gear: eight teeth, seven of them orange
  const N = 8, GAP = TAU / N, R0 = 0.66, R1 = 0.95, R2 = 1.23;
  const ring = (a0, a1, r0, r1, r2, d, bev, off = -bev) => {
    // each tooth is a little narrower at its tip, its corners eased
    const s = new THREE.Shape(), out = /** @type {number[][]} */ ([]), T = [[0, 0], [0.225, 0], [0.262, 0.12], [0.295, 0.92], [0.325, 1], [0.675, 1], [0.705, 0.92], [0.738, 0.12], [0.775, 0], [1, 0]];
    for (let i = Math.floor(a0 / GAP); i <= Math.ceil(a1 / GAP); i++) for (let j = 0; j + 1 < T.length; j++) { const n = j === 0 || j === 8 ? 5 : j === 4 ? 5 : 1; for (let e = 0; e < n; e++) { const f = e / n, p = T[j][0] + (T[j + 1][0] - T[j][0]) * f, q = T[j][1] + (T[j + 1][1] - T[j][1]) * f, a = (i + p) * GAP; if (a > a0 + 0.004 && a < a1 - 0.004) out.push([a, r1 + (r2 - r1) * q]); } }
    const r = (a, q) => [Math.cos(a) * q, Math.sin(a) * q], pts = [r(a0, r1), ...out.map(([a, q]) => r(a, q)), r(a1, r1)], n = Math.ceil((a1 - a0) / 0.09); for (let i = n; i >= 0; i--) pts.push(r(a0 + ((a1 - a0) * i) / n, r0)); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return slab(s, d, bev, 3, 4, off);
  };
  k.mesh(ring(GAP + 0.012, TAU - 0.012, R0, R1, R2, 0.5, 0.04), O, 0, 0, 0, wheel);
  const trim = bin(k), piece = k.group(0, 0, 0, wheel), PB = bin(k); k.mesh(ring(0.045, GAP - 0.045, R0 + 0.01, R1, R2 + 0.015, 0.52, 0.04), W, 0, 0, 0, piece);
  // a dark channel round both faces, a bolt under every tooth, tick marks
  for (const s of [-1, 1]) { trim(ring(GAP + 0.05, TAU - 0.05, 0.775, 0.835, 0.835, 0.02, 0.005), '#7a2606', 0, 0, s * 0.249); for (let i = 1; i < N; i++) { const a = (i + 0.5) * GAP; trim(cyl(0.047, 0.03, 6), '#ffd9bd', Math.cos(a) * 0.99, Math.sin(a) * 0.99, s * 0.25, Math.PI / 2)(cyl(0.07, 0.012, 20), '#b03f0c', Math.cos(a) * 0.99, Math.sin(a) * 0.99, s * 0.25, Math.PI / 2); } PB(cyl(0.047, 0.03, 6), '#ee5d16', Math.cos(GAP / 2) * 1.0, Math.sin(GAP / 2) * 1.0, s * 0.262, Math.PI / 2); const m = rbox(0.17, 0.042, 0.02, 0.008, 1); for (const e of [0, Math.PI / 2]) PB(m.clone().rotateZ(e + GAP / 2), '#2fae5b', Math.cos(GAP / 2) * 0.8, Math.sin(GAP / 2) * 0.8, s * 0.262); }
  trim.into(gloss, wheel); PB.into(gloss, piece);
  // two pistons carry the piece; a race of balls carries the gear
  const steel = bin(k); for (const s of [-0.12, 0.12]) { const a = GAP / 2, ux = Math.cos(a), uy = Math.sin(a); steel(rod([ux * 0.5 - uy * s, uy * 0.5 + ux * s, 0], [ux * 0.98 - uy * s, uy * 0.98 + ux * s, 0], 0.035, 14), '#cfd5df'); } steel(tor(0.655, 0.03, 64), '#b9c0cc', 0, 0, 0.17)(tor(0.655, 0.03, 64), '#b9c0cc', 0, 0, -0.17); steel.into(metal, wheel);
  const BN = 20, balls = new THREE.InstancedMesh(ball(0.06, 14), k.mat('#e9edf4', { rough: 0.12, metal: 0.95 }), BN); balls.frustumCulled = false; g.add(balls);

  // ---------------------------------------------------------------- the hub: a clock face for the daily run, and the eye
  const hub = k.group(0, HY, 0, g), HB = bin(k); HB(lathe([[0, -0.2], [0.5, -0.2], [0.545, -0.16], [0.545, 0.16], [0.5, 0.2], [0.47, 0.2], [0.455, 0.165], [0, 0.165]], 56), '#231712', 0, 0, 0, Math.PI / 2)(tor(0.475, 0.014, 56), '#ee5d16', 0, 0, 0.2)(tor(0.475, 0.014, 56), '#ee5d16', 0, 0, -0.2)(tor(0.33, 0.01, 48), '#7a5a48', 0, 0, -0.202); for (let i = 0; i < 8; i++) HB(cyl(0.032, 0.02, 6), '#ffd9bd', Math.cos((i / 8) * TAU) * 0.4, Math.sin((i / 8) * TAU) * 0.4, -0.205, Math.PI / 2)(rbox(0.14, 0.02, 0.02, 0.006, 1), '#0e0806', Math.cos((i / 8) * TAU + 0.39) * 0.24, Math.sin((i / 8) * TAU + 0.39) * 0.24, -0.2, 0, 0, (i / 8) * TAU + 0.39); HB.into(gloss, hub);
  const dial = k.panel(1, 1, tex(k, 512, 512, (c) => { c.fillStyle = '#1b120e'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); for (let i = 0; i < 48; i++) { c.save(); c.rotate((i / 48) * TAU); c.fillStyle = i % 4 ? '#6d5546' : '#ffe6d2'; c.fillRect(-2 - (i % 4 ? 0 : 2), -236, i % 4 ? 4 : 8, i % 4 ? 16 : 34); c.restore(); } c.fillStyle = '#ffcfae'; c.font = `700 34px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [q, x, y] of [['24', 0, -178], ['6', 180, 0], ['12', 0, 178], ['18', -180, 0]]) c.fillText(String(q), Number(x), Number(y)); }), { rough: 0.4 }); dial.geometry.dispose(); dial.geometry = new THREE.CircleGeometry(0.455, 48); dial.position.z = 0.17; hub.add(dial);
  const hand = k.group(0, 0, 0.19, hub), HN = bin(k); HN(slab(poly([[-0.022, -0.1, 0.01], [0.022, -0.1, 0.01], [0.012, 0.4, 0.008], [-0.012, 0.4, 0.008]]), 0.018, 0.005, 1, 3), '#ff7a2e'); HN.into(gloss, hand);
  const eye = k.group(0, 0, 0.2, hub), EB = bin(k); EB(lathe([[0.2, -0.04], [0.245, -0.02], [0.245, 0.05], [0.215, 0.1], [0.185, 0.1], [0.175, 0.04]], 44), '#ee5d16', 0, 0, 0, Math.PI / 2); EB.into(gloss, eye); k.mesh(ball(0.185, 32).scale(1, 1, 0.62), k.mat('#160d0a', { rough: 0.05, coat: 1 }), 0, 0, 0.03, eye);
  const iris = k.lit('#ff9a4a', 1.6), look = k.group(0, 0, 0.03, eye); k.mesh(tor(0.082, 0.017, 36).translate(0, 0, 0.115), iris, 0, 0, 0, look).castShadow = false; k.mesh(new THREE.CircleGeometry(0.036, 24), iris, 0, 0, 0.127, look).castShadow = false; k.mesh(new THREE.CircleGeometry(0.02, 16), W, 0.05, 0.05, 0.13, look).castShadow = false;
  const lids = [1, -1].map((s) => { const o = k.group(0, 0, 0.03, eye); bin(k)(new THREE.SphereGeometry(0.198, 30, 10, 0, TAU, 0, Math.PI / 2).scale(1, s, 0.68), '#c9480d').into(k.mat('#ffffff', { ...VC, rough: 0.3, side: THREE.DoubleSide }), o); return o; });

  // ---------------------------------------------------------------- what changed: four lines out, four lines in
  const TXT = [['−', 'scan feeds only'], ['−', 'check once a month'], ['−', 'old layout notes'], ['−', 'link has moved'], ['+', 'scan feeds and docs'], ['+', 'check every day'], ['+', 'new layout notes'], ['+', 'link fixed']];
  const diff = tex(k, 1024, 768, (c) => { TXT.forEach(([s, q], i) => { const add = s === '+', x = Math.floor(i / 4) * 512, y = (i % 4) * 192; c.fillStyle = add ? '#1c7a41' : '#a82f2c'; c.fillRect(x, y, 512, 192); for (const m of [0, 1]) { const Y = y + m * 96; c.fillStyle = add ? '#28a457' : '#cf433d'; c.fillRect(m === (add ? 1 : 0) ? x + 432 : x, Y, 80, 96); c.fillStyle = '#ffffff'; c.font = `800 66px ${MONO}`; c.textAlign = 'center'; c.fillText(s, m === (add ? 1 : 0) ? x + 472 : x + 40, Y + 70); c.font = `600 31px ${MONO}`; c.textAlign = 'left'; c.fillText(q, m === (add ? 1 : 0) ? x + 28 : x + 100, Y + 59); } }); });
  const DM = k.mat('#ffffff', { map: diff, rough: 0.42 }), PL = 1.2, PH = 0.225, plates = TXT.map((_, i) => {
    const add = i > 3, s = add ? 1 : -1, o = k.group(0, HY, -0.4 - (i % 4) * 0.045, g), f = k.group(s * (0.62 + PL / 2), 0, 0, o), B = rbox(PL, PH, 0.036, 0.016, 2), bu = B.attributes.uv; for (let j = 0; j < bu.count; j++) bu.setXY(j, add ? 0.52 : 0.3, 1 - ((i % 4) + 0.03) / 4);
    // the sign is always at the far end, whichever side you read it from
    const face = (back) => { const p = new THREE.PlaneGeometry(PL - 0.04, PH - 0.03), u = p.attributes.uv, row = back ? 1 : 0, m = add ? 1 - row : row; for (let j = 0; j < 4; j++) u.setXY(j, ((add ? 1 : 0) + u.getX(j)) / 2, 1 - ((i % 4) + (m + 1 - u.getY(j)) / 2) / 4); if (back) p.rotateY(Math.PI); return p.translate(0, 0, back ? -0.0186 : 0.0186).toNonIndexed(); };
    k.mesh(mergeGeometries([B.index ? B.toNonIndexed() : B, face(false), face(true)]), DM, 0, 0, 0, f); return o;
  });

  // ---------------------------------------------------------------- the stand: a walnut plinth, the arm, the motor and its belt
  const S = bin(k), M = bin(k), L = bin(k); L(rbox(2.1, 0.17, 1.12, 0.07, 4), '#3a2015', 0, 0.105, 0)(rbox(1.96, 0.06, 0.98, 0.03, 2), '#4d2c1c', 0, 0.205, 0); for (const x of [-0.85, 0.85]) for (const z of [-0.4, 0.4]) S(cyl(0.09, 0.04, 18), '#120b08', x, 0.02, z);
  L(slab(poly([[-0.34, 0.2, 0.03], [0.34, 0.2, 0.03], [0.19, 0.9, 0.12], [0.17, HY + 0.1, 0.14], [-0.17, HY + 0.1, 0.14], [-0.19, 0.9, 0.12]]), 0.12, 0.03, 3, 6), '#2b1a13', 0, 0, -0.72); M(cyl(0.1, 0.62, 26), '#cfd5df', 0, HY, -0.46, Math.PI / 2)(cyl(0.2, 0.07, 32), '#8f98a9', 0, HY, -0.82, Math.PI / 2)(cyl(0.05, 0.1, 6), '#e6bd62', 0, HY, -0.86, Math.PI / 2); for (const y of [0.42, 0.62, 0.82]) M(cyl(0.02, 0.02, 10), '#e6bd62', -0.12, y, -0.785, Math.PI / 2)(cyl(0.02, 0.02, 10), '#e6bd62', 0.12, y, -0.785, Math.PI / 2);
  S(cyl(0.17, 0.36, 28), '#2a2f3a', 0.62, 0.42, -0.62, Math.PI / 2); for (let i = 0; i < 7; i++) M(tor(0.172, 0.008, 28), '#7d8698', 0.62, 0.42, -0.5 - i * 0.04); M(cyl(0.075, 0.1, 22), '#cfd5df', 0.62, 0.42, -0.84, Math.PI / 2); S(rbox(0.36, 0.14, 0.34, 0.03, 2), '#1c212b', 0.62, 0.28, -0.6);
  // the belt runs over both pulleys
  const dx = 0.62, dy = 0.42 - HY, dl = Math.hypot(dx, dy), bn = [-dy / dl, dx / dl]; const bp = [[bn[0] * 0.2, HY + bn[1] * 0.2], [0.62 + bn[0] * 0.08, 0.42 + bn[1] * 0.08], [0.62 + (dx / dl) * 0.08, 0.42 + (dy / dl) * 0.08], [0.62 - bn[0] * 0.08, 0.42 - bn[1] * 0.08], [-bn[0] * 0.2, HY - bn[1] * 0.2], [-(dx / dl) * 0.2, HY - (dy / dl) * 0.2]]; S(tube(bp.flatMap(([x, y], i) => { const [X, Y] = bp[(i + 1) % 6]; return i === 0 || i === 3 ? [[x, y, -0.84], [x + (X - x) * 0.33, y + (Y - y) * 0.33, -0.84], [x + (X - x) * 0.67, y + (Y - y) * 0.67, -0.84]] : [[x, y, -0.84]]; }), 0.018, 90, true), '#17120f');
  S(tube([[0.8, 0.4, -0.58], [0.98, 0.42, -0.5], [1.0, 0.28, -0.36], [0.92, 0.23, -0.3]], 0.022, 20), '#ff7a2e'); S.into(matte, g); M.into(metal, g); L.into(gloss, g);
  // the front: the skill it is renewing and the days in its queue
  const plate = tex(k, 1024, 256, (c) => { c.fillStyle = '#f8f1e4'; c.fillRect(0, 0, 1024, 116); c.fillStyle = '#2b1a13'; c.font = `700 62px ${MONO}`; c.fillText('SKILL.md', 34, 80); c.fillStyle = '#cbbba6'; c.fillRect(420, 26, 3, 64); c.fillStyle = '#a08c76'; c.font = `700 52px ${MONO}`; c.fillText('v6', 456, 76); c.fillStyle = '#ee5d16'; c.fillText('> v7', 540, 76); for (const [x, q, f] of [[760, '+', '#1c9a4c'], [880, '−', '#d1423b']]) { c.fillStyle = String(f); c.beginPath(); c.roundRect(Number(x), 22, 100, 72, 18); c.fill(); c.fillStyle = '#fff'; c.font = `800 60px ${MONO}`; c.textAlign = 'center'; c.fillText(String(q), Number(x) + 50, 78); c.textAlign = 'left'; } for (let i = 0; i < 7; i++) { c.fillStyle = i === 3 ? '#ee5d16' : '#fffaf0'; c.fillRect(i * 146, 116, 146, 140); c.fillStyle = i === 3 ? '#fff' : '#2b1a13'; c.font = `800 78px ${FACE}`; c.textAlign = 'center'; c.fillText(String(12 + i), i * 146 + 73, 200); ['#ee5d16', '#2fae5b', '#3f7bff'].forEach((q, j) => { c.fillStyle = i === 3 ? '#ffd9bd' : q; c.fillRect(i * 146 + 34 + j * 28, 222, 20, 14); }); c.textAlign = 'left'; } }), PM = k.mat('#ffffff', { map: plate, rough: 0.5 });
  const sign = k.mesh(new THREE.PlaneGeometry(1.34, 0.152), PM, 0, 0.108, 0.5615, g), su = sign.geometry.attributes.uv; for (let j = 0; j < 4; j++) su.setY(j, (140 + su.getY(j) * 116) / 256); sign.castShadow = false;
  const days = Array.from({ length: 7 }, (_, i) => { const o = k.group((i - 3) * 0.27, 0.36, 0.42, g), B = rbox(0.235, 0.225, 0.045, 0.02, 2), bu = B.attributes.uv, f = new THREE.PlaneGeometry(0.215, 0.205).translate(0, 0, 0.0232), u = f.attributes.uv; for (let j = 0; j < bu.count; j++) bu.setXY(j, (i * 146 + 8) / 1024, 0.52); for (let j = 0; j < 4; j++) u.setXY(j, ((i + u.getX(j)) * 146) / 1024, (u.getY(j) * 140) / 256); k.mesh(mergeGeometries([B.index ? B.toNonIndexed() : B, f.toNonIndexed()]), PM, 0, 0, 0, o); return o; });

  const q = new THREE.Object3D(); let spin = 0.3, last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)), c = a.charge, s = a.strike, h = a.hurt; last = t; spin += dt * (0.42 + c * 7 + s * 13 + (a.go ?? 0) * 3) * (1 - h * 0.8); wheel.rotation.z = -spin; wheel.position.set(Math.sin(t * 43) * h * 0.05, HY + Math.sin(t * 57) * (c * 0.008 + h * 0.03), s * 0.22 - c * 0.05); wheel.rotation.y = h * 0.16; hub.position.copy(wheel.position); hub.rotation.y = h * 0.16;
    // the old piece slides out, waits, and goes home; wound up it is held out, released it slams in
    const e = (t * 0.22) % 1, rest = e < 0.3 ? 0 : e < 0.45 ? (e - 0.3) / 0.15 : e < 0.75 ? 1 : 1 - (e - 0.75) / 0.25;
    let out = (rest * rest * (3 - 2 * rest) * 0.2 * (1 - c) + c * 0.27) * (1 - s) + h * 0.12; out *= 1 - 0.8 * Math.max(0, Math.sin(spin - GAP / 2)); piece.position.set(Math.cos(GAP / 2) * out, Math.sin(GAP / 2) * out, 0);
    for (let i = 0; i < BN; i++) { const b = (i / BN) * TAU - spin * 0.5; q.position.set(Math.cos(b) * 0.6 + wheel.position.x, wheel.position.y + Math.sin(b) * 0.6, wheel.position.z); q.updateMatrix(); balls.setMatrixAt(i, q.matrix); } balls.instanceMatrix.needsUpdate = true;
    hand.rotation.z = -t * 0.35 - c * 6; const lx = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 2.3) * 0.12, ly = Math.sin(t * 0.63 + 1) * 0.3; look.position.set(lx * (1 - c) * 0.085, ly * (1 - c) * 0.1, 0.03); eye.scale.setScalar(1.3 + c * 0.1); look.scale.setScalar(1 + c * 0.25 - h * 0.35); iris.color.setRGB(1, 0.52 + c * 0.3, 0.2 + c * 0.35).multiplyScalar(1.5 + Math.sin(t * 2.2) * 0.2 + c * 0.9 + s * 1.2 - h * 1.1);
    const blink = t % 4.3 > 4.15 ? 1 : 0, shut = Math.max(blink, h * 0.75, c * 0.28); lids[0].rotation.x = -1.2 + shut * 1.2; lids[1].rotation.x = 1.2 - shut * 1.2;
    for (let i = 0; i < 8; i++) { const add = i > 3, j = i % 4, sd = add ? 1 : -1, open = 0.27 + c * 0.13 - s * 0.1, w = (1.5 - j) * open + Math.sin(t * 1.5 + j * 0.7 + (add ? 0 : 1)) * 0.03 + 0.08; plates[i].rotation.set(0, sd * (c * 0.22 - s * 0.75), sd * w + Math.sin(t * 34 + i) * h * 0.08); const far = 1 + c * 0.06 + s * 0.12 + Math.max(0, Math.sin(t * 1.3 - i * 0.6)) ** 8 * 0.05; plates[i].scale.set(far, 1, 1); }
    for (let i = 0; i < 7; i++) { const up = Math.max(0, Math.sin(t * 1.7 - i * 0.7)) ** 10; days[i].position.y = 0.35 + up * 0.07 + c * 0.03 * (1 + Math.sin(t * 18 + i)); days[i].rotation.set(-0.16 + s * 0.4, up * 0.3, Math.sin(t * 31 + i) * h * 0.12); }
  } };
}
