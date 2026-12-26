// The labyrinth on its stand: a runner in its lanes, the thread wound off its spool and hung with seven gems, the phone that hosts
import { THREE, TAU, FACE, rbox, cyl, ball, tor, slab, lathe, tube, fuse, sm } from '../kit.js';

const MONO = '"Katagami Mono", Menlo, monospace';
const S = 1024;
/** Turn a solid, then move it. */
const at = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); return geo.translate(x, y, z); };
/** Dye a solid one colour, darker towards its foot. Its uv sits on the sheet's blank corner, so it can join printed parts. */
function dye(geo, hex, foot = 0.8) {
  const p = geo.attributes.position.array, n = p.length / 3, q = new THREE.Color(hex), c = new Float32Array(p.length); let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < p.length; i += 3) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }
  const d = (1 - foot) / (hi - lo || 1), e = foot - lo * d;
  for (let i = 0; i < p.length; i += 3) { const s = e + p[i + 1] * d; c[i] = q.r * s; c[i + 1] = q.g * s; c[i + 2] = q.b * s; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(4 / S), 2));
  return geo;
}
/** Print the sheet's rectangle [x, y, w, h] (pixels) over a solid's front, `gw` by `gh`. */
function print(geo, [x, y, w, h], gw, gh) {
  const p = geo.attributes.position, n = p.count, u = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { u[i * 2] = (x + (p.getX(i) / gw + 0.5) * w) / S; u[i * 2 + 1] = 1 - (y + (0.5 - p.getY(i) / gh) * h) / S; }
  geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  return geo;
}
const decal = (w, h, r) => print(new THREE.PlaneGeometry(w, h), r, w, h);
/** One line of type. */
function word(c, s, x, y, px, fill, weight = 700, align = 'left', face = FACE) { c.font = `${weight} ${px}px ${face}`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, x, y); }
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

const HUE = ['#1fbf4a', '#ff8a1f', '#7a3cff', '#2f86ff', '#f5313f', '#ffc21a', '#ff5fb4'], CHAT = [[0, 0, 288, 560], [288, 0, 288, 560], [576, 0, 288, 560]];
const gem = (c, x, y, r, hex) => { c.fillStyle = hex; c.beginPath(); c.moveTo(x - r, y - r * 0.2); c.lineTo(x - r * 0.55, y - r * 0.8); c.lineTo(x + r * 0.55, y - r * 0.8); c.lineTo(x + r, y - r * 0.2); c.lineTo(x, y + r); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(x - r * 0.4, y - r * 0.2); c.lineTo(x, y - r * 0.8); c.lineTo(x + r * 0.4, y - r * 0.2); c.fill(); };
// what is printed: the three texts of a night, the room board, the floor of the maze
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  CHAT.forEach(([x, y, w, h], i) => {
    const q = c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#2a1c4a'); q.addColorStop(1, '#5a34a0'); c.fillStyle = q; c.fillRect(x, y, w, h);
    c.strokeStyle = '#c9b3ff'; c.lineWidth = 4; for (let r = 0; r < 3; r++) { c.beginPath(); c.arc(x + 44, y + 50, 7 + r * 7, r, r + 5); c.stroke(); } word(c, 'Ariadne', x + 78, y + 61, 32, '#ffffff');
    if (i === 0) { box(c, x + 20, y + 108, 206, 86, 24, '#ffffff'); word(c, 'Text me your', x + 38, y + 144, 27, '#2a1c4a', 600); word(c, 'first name', x + 38, y + 178, 27, '#2a1c4a', 600); box(c, x + 132, y + 218, 136, 58, 24, '#9d6bff'); word(c, 'Sam', x + 172, y + 257, 32, '#ffffff'); }
    if (i === 1) { word(c, 'You’re', x + 22, y + 146, 46, '#ffffff', 800); word(c, 'checked in.', x + 22, y + 194, 46, '#ffffff', 800, 'left'); word(c, 'Color', x + 22, y + 246, 27, '#c9b3ff', 600); word(c, 'Amethyst', x + 22, y + 284, 36, '#ffffff'); gem(c, x + 234, y + 266, 32, '#b07bff'); }
    if (i === 2) { word(c, 'Correct.', x + 22, y + 146, 46, '#ffffff', 800); word(c, '+100', x + 20, y + 236, 92, '#ffd34d', 900); word(c, 'points', x + 22, y + 282, 36, '#ffffff'); }
    if (i === 0) for (let j = 0; j < 3; j++) { c.fillStyle = `rgba(255,255,255,${0.9 - j * 0.25})`; c.beginPath(); c.arc(x + 40 + j * 26, y + 334, 8, 0, TAU); c.fill(); }
    else { word(c, i === 1 ? 'Your word' : 'Color quest', x + 22, y + 346, 27, '#c9b3ff', 600); if (i === 1) { box(c, x + 20, y + 364, 200, 58, 18, 'rgba(255,255,255,.16)'); word(c, 'LANTERN', x + 40, y + 404, 32, '#ffffff', 700, 'left', MONO); } else [HUE[2], HUE[3], HUE[4]].forEach((q2, j) => gem(c, x + 56 + j * 84, y + 400, 30, q2)); }
    box(c, x + 20, y + 474, 248, 58, 29, '#ffffff'); word(c, ['Reply', 'Get a quest', 'Next quest'][i], x + 144, y + 513, 30, '#5a34a0', 700, 'center');
  });
  // the room board, by points: colour and score, nobody's name
  c.fillStyle = '#1a1030'; c.fillRect(0, 560, 640, 452); word(c, 'Room board', 28, 616, 44, '#ffffff', 800); word(c, 'by points', 612, 614, 26, '#a98cff', 600, 'right');
  [900, 800, 800, 700, 600, 600, 500, 400, 400, 300, 200, 100].forEach((n, i) => { const x = 24 + (i % 4) * 150, y = 640 + Math.floor(i / 4) * 122, h = HUE[(i * 3 + 2) % 7]; box(c, x, y, 140, 112, 14, i ? '#33215c' : '#6b45c4'); box(c, x, y + 100, 140, 12, 6, h); gem(c, x + 34, y + 44, 22, h); word(c, String(n), x + 128, y + 56, 34, '#ffffff', 800, 'right'); word(c, `#${i + 1}`, x + 14, y + 92, 20, '#b9a5e8', 600); });
  // the floor: polished black with a fine engraved spiral
  c.fillStyle = '#120d1d'; c.fillRect(640, 560, 384, 384); c.strokeStyle = '#2c2344'; c.lineWidth = 1.5; for (let r = 8; r < 190; r += 5) { c.beginPath(); c.arc(832, 752, r, 0, TAU); c.stroke(); }
  c.fillStyle = '#2a1c4a'; c.fillRect(640, 944, 384, 80); word(c, 'ARIADNE', 832, 1000, 46, '#d9c9ff', 800, 'center');
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}
/** A cut stone: every face its own shade of the colour. */
function cut(geo, hex) {
  const q = geo.index ? geo.toNonIndexed() : geo; q.computeVertexNormals(); dye(q, hex, 1); const n = q.attributes.normal, c = q.attributes.color;
  for (let i = 0; i < n.count; i++) { const s = 0.4 + 0.8 * Math.max(0, n.getY(i) * 0.5 + n.getZ(i) * 0.35 + 0.35) + ((Math.floor(i / 3) * 7) % 5) * 0.1; c.setXYZ(i, c.getX(i) * s + (s > 1.2 ? 0.05 : 0), c.getY(i) * s + (s > 1.2 ? 0.05 : 0), c.getZ(i) * s + (s > 1.2 ? 0.05 : 0)); }
  return q;
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; };
  const gloss = skin(k.mat('#ffffff', { ...on, rough: 0.2, coat: 1 })), matte = skin(k.mat('#ffffff', { ...on, rough: 0.62 })), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.22, metal: 0.92 }), lit = k.lit('#ffffff', 1.1, { ...on, map: sheet }), wall = k.mat('#c4adff', { rough: 0.22, coat: 1, glow: 0.22, emissive: '#7a45ff' }), stone = k.mat('#ffffff', { vertexColors: true, rough: 0.04, coat: 1, flatShading: true }), hot = k.lit('#efe4ff', 2.2);
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  // the stand: a turned plinth, a fork, a foot with the name on it
  put(g, gloss, dye(lathe([[0, 0.02], [0.92, 0.02], [0.96, 0.06], [0.94, 0.13], [0.78, 0.17], [0.76, 0.24], [0.6, 0.29], [0.36, 0.33], [0.3, 0.4], [0, 0.4]], 64), '#2a1a4c', 0.55), at(decal(0.5, 0.104, [640, 944, 384, 80]), 0, 0.215, 0.79, -0.12));
  put(g, steel, dye(at(tor(0.95, 0.022, 72), 0, 0.095, 0, Math.PI / 2), '#e9e2ff'), dye(at(tor(0.77, 0.016, 64), 0, 0.19, 0, Math.PI / 2), '#b9a8e8'), dye(at(cyl(0.2, 0.16, 32, 0.13), 0, 0.46, -0.1), '#cfc6ea'), ...[-1, 1].flatMap((s) => [dye(tube([[0, 0.5, -0.12], [s * 0.5, 0.56, -0.22], [s * 1.02, 0.95, -0.12], [s * 1.2, 1.5, 0]], 0.052, 32), '#cfc6ea'), dye(at(cyl(0.12, 0.14, 24), s * 1.19, 1.5, 0, 0, 0, Math.PI / 2), '#e9e2ff'), dye(at(ball(0.075, 16), s * 1.28, 1.5, 0), '#ffc94d')]));
  // the maze: a black dish, a studded rim, seven walls in three turning sets
  const disc = k.group(0, 1.5, 0, g);
  put(disc, gloss, dye(at(cyl(1.08, 0.18, 88), 0, 0, 0, Math.PI / 2), '#1c1530', 1), at(print(new THREE.CircleGeometry(1.05, 72), [640, 560, 384, 384], 2.1, 2.1), 0, 0, 0.0915), dye(at(rbox(1.52, 1.16, 0.1, 0.08, 3), 0, 0, -0.1), '#3a2570'), at(print(new THREE.CircleGeometry(1.05, 72), [640, 560, 384, 384], 2.1, 2.1), 0, 0, -0.0915, 0, Math.PI), ...Array.from({ length: 24 }, (_, i) => dye(at(ball(0.036, 10), Math.cos(((i + 0.5) / 24) * TAU) * 0.95, Math.sin(((i + 0.5) / 24) * TAU) * 0.95, -0.095), HUE[i % 7])));
  put(disc, steel, dye(tor(1.1, 0.075, 88), '#ded6f5'), dye(at(tor(1.0, 0.012, 72), 0, 0, -0.095), '#a294d0'), ...Array.from({ length: 28 }, (_, i) => dye(at(cyl(0.022, 0.03, 8), Math.cos((i / 28) * TAU) * 1.1, Math.sin((i / 28) * TAU) * 1.1, 0.075, Math.PI / 2), '#8f7fc4')), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => dye(at(cyl(0.03, 0.03, 6), x * 0.7, y * 0.52, -0.16, Math.PI / 2), '#e9e2ff')));
  put(disc, lit, at(decal(1.36, 0.96, [0, 560, 640, 452]), 0, 0, -0.153, 0, Math.PI));
  const arc = (r, a0, a1) => { const s = new THREE.Shape(); s.absarc(0, 0, r + 0.021, a0, a1, false); s.absarc(0, 0, r - 0.021, a1, a0, true); return at(slab(s, 0.13, 0.014, 2, Math.round(14 + r * 26)), 0, 0, 0.15); };
  const bar = (r, a) => at(slab(rect(0.15, 0.042), 0.13, 0.014, 2, 1), r + 0.066, 0, 0.15, 0, 0, a);
  const sets = [0, 1, 2].map((n) => { const p = k.group(0, 0, 0, disc), parts = []; for (let i = n; i < 7; i += 3) { const r = 0.2 + i * 0.13, gap = 0.17 / r, s = i * 2.3; parts.push(arc(r, s + gap, s + 2.6), arc(r, s + 2.6 + gap, s + TAU)); if (i < 6) parts.push(bar(r, s + gap + 0.5), bar(r, s + 4.3)); } const o = k.mesh(fuse(parts), wall, 0, 0, 0, p); o.castShadow = false; return p; });
  const heart = k.group(0, 0, 0.16, disc); k.mesh(ball(0.085, 24), hot, 0, 0, 0, heart).castShadow = false; put(heart, steel, dye(at(tor(0.125, 0.018, 32), 0, 0, -0.03), '#ffc94d'));
  const runner = k.mesh(ball(0.048, 18), hot, 0, 0, 0.15, disc); runner.castShadow = false;
  // the spool the thread comes off
  const spool = k.group(-1.02, 0, 0.62, g); put(spool, matte, dye(at(cyl(0.27, 0.05, 40), 0, 0.03, 0), '#e0a64a'), dye(at(cyl(0.23, 0.05, 40), 0, 0.5, 0), '#e0a64a')); const wound = put(spool, gloss, dye(lathe([[0, 0.05], ...Array.from({ length: 25 }, (_, i) => [0.185 + (i % 2) * 0.014 + Math.sin((i / 24) * Math.PI) * 0.02, 0.055 + i * 0.0175]), [0, 0.48]], 40), '#9a6bff', 0.7)); put(spool, steel, dye(at(cyl(0.035, 0.66, 16), 0, 0.36, 0), '#ffc94d'), dye(at(ball(0.055, 16), 0, 0.7, 0), '#ffc94d'));
  // the thread, a run of short links laid along a moving curve
  const N = 84, thread = new THREE.InstancedMesh(dye(cyl(0.021, 1, 8).rotateZ(-Math.PI / 2), '#a87bff', 1), gloss, N), P = Array.from({ length: N + 1 }, () => new THREE.Vector3()), O = new THREE.Object3D(), X = new THREE.Vector3(1, 0, 0), D = new THREE.Vector3(); thread.frustumCulled = false; thread.castShadow = true; g.add(thread);
  let open = 0, whip = 0;
  // from the spool, over the top of the maze, down to the phone
  const path = (s, t, out) => { const u = sm(0, 0.14, s), a = 3.72 - s * 4.05, r = 1.3 + open * 0.16 + Math.sin(t * 1.5 + s * 9) * 0.018; return out.set(-0.8 + (Math.cos(a) * r + 0.8) * u, 0.3 + (1.5 + Math.sin(a) * r * 0.93 - 0.3) * u, 0.62 - 0.34 * u + Math.sin(t * 1.1 + s * 7) * 0.03 + whip * 0.75 * Math.sin(s * Math.PI)); };
  const CUTS = [() => lathe([[0, -0.19], [0.17, 0.03], [0.17, 0.06], [0.1, 0.13], [0, 0.13]], 8), () => lathe([[0, -0.17], [0.19, 0.0], [0.19, 0.03], [0.1, 0.1], [0, 0.1]], 3).rotateX(Math.PI / 2).rotateZ(-Math.PI / 6), () => lathe([[0, -0.21], [0.18, 0.02], [0.13, 0.12], [0, 0.12]], 6), () => lathe([[0, -0.15], [0.1, -0.13], [0.155, -0.03], [0.1, 0.1], [0, 0.23]], 8), () => new THREE.OctahedronGeometry(0.2), () => lathe([[0, -0.19], [0.1, -0.15], [0.15, 0], [0.1, 0.15], [0, 0.19]], 9), () => lathe([[0, -0.16], [0.16, -0.05], [0.16, 0.05], [0, 0.16]], 5).rotateX(Math.PI / 2)];
  const gems = HUE.map((h, i) => { const p = k.group(0, 0, 0, g); put(p, stone, cut(CUTS[i](), h)); put(p, steel, dye(at(tor(0.035, 0.011, 16), 0, 0.2, 0), '#ffc94d'), dye(at(cyl(0.05, 0.03, 12, 0.03), 0, 0.15, 0), '#ffc94d')); return p; });
  // the phone, on its own arm
  const phone = k.group(1.24, 0.92, 0.6, g); put(phone, gloss, dye(rbox(0.66, 1.24, 0.09, 0.08, 4), '#3b2568', 0.7), dye(at(rbox(0.26, 0.26, 0.05, 0.05, 2), 0.14, 0.42, -0.055), '#22143f'), dye(at(rbox(0.6, 1.18, 0.02, 0.05, 2), 0, 0, 0.038), '#0d0818')); put(phone, steel, ...[[0.2, 0.48], [0.08, 0.48], [0.14, 0.36]].map(([x, y]) => dye(at(cyl(0.042, 0.03, 20), x, y, -0.085, Math.PI / 2), '#cfc6ea')), dye(at(rbox(0.02, 0.2, 0.03, 0.008, 1), 0.335, 0.2, 0), '#cfc6ea'), dye(at(tor(0.12, 0.022, 28), 0, -0.12, -0.055), '#cfc6ea'));
  const glass = decal(0.575, 1.12, CHAT[0]), face = k.mesh(glass, lit, 0, 0, 0.0495, phone), uv = [0, 1, 2].map((i) => decal(0.575, 1.12, CHAT[i]).attributes.uv.array); face.castShadow = false; put(g, steel, dye(tube([[0.5, 0.2, 0.2], [0.95, 0.22, 0.42], [1.24, 0.5, 0.45], [1.24, 0.8, 0.53]], 0.035, 28), '#cfc6ea'));
  // a drink, ordered by text
  put(g, matte, dye(at(cyl(0.17, 0.02, 28), 0.42, 0.012, 0.98), '#7a4a28'), dye(at(cyl(0.1, 0.17, 24, 0.115), 0.42, 0.13, 0.98), '#ff7a3d'), dye(at(cyl(0.012, 0.4, 8), 0.47, 0.26, 0.98, 0, 0, -0.22), '#ffffff'), dye(at(ball(0.035, 14), 0.38, 0.235, 1.0), '#d8203a')); k.mesh(at(cyl(0.11, 0.26, 28, 0.135), 0.42, 0.155, 0.98), k.mat('#dfe6ff', { transparent: true, opacity: 0.34, rough: 0.05 }), 0, 0, 0, g).castShadow = false;
  let shown = 0;
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 58), n = a.charge > 0.3 || a.strike > 0.3 ? 2 : Math.floor(t / 3.2) % 3; open = a.charge; whip = a.strike;
    disc.rotation.set(-0.16 + Math.sin(t * 0.7) * 0.05 + a.strike * 0.3 + a.go * 0.08 - a.charge * 0.12 + j * 0.05, Math.sin(t * 0.45) * 0.1, 0);
    for (let i = 0; i < 3; i++) sets[i].rotation.z = (i % 2 ? -1 : 1) * (t * (0.1 + i * 0.05) + a.charge * (1.6 + i * 0.9) + a.strike * 1.2);
    wall.emissiveIntensity = 0.22 + a.charge * 1.1 - a.hurt * 0.2; heart.scale.setScalar(1 + a.charge * 0.8 + Math.sin(t * 3) * 0.06 - a.hurt * 0.4);
    // the runner keeps to a lane, then steps to the next one in
    const lane = t * 0.4, m = Math.floor(lane), l = 5 - (m % 6), r = 0.265 + (l - sm(0.86, 1, lane - m) * (l ? 1 : -5)) * 0.13, q = t * 0.9; runner.position.set(Math.cos(q) * r, Math.sin(q) * r, 0.15);
    wound.rotation.y = -t * 0.8 - a.charge * 9;
    for (let i = 0; i <= N; i++) path(i / N, t, P[i]);
    for (let i = 0; i < N; i++) { D.subVectors(P[i + 1], P[i]); const d = D.length() || 1e-4; O.position.addVectors(P[i], P[i + 1]).multiplyScalar(0.5); O.quaternion.setFromUnitVectors(X, D.multiplyScalar(1 / d)); O.scale.set(d * 1.15, 1, 1); O.updateMatrix(); thread.setMatrixAt(i, O.matrix); } thread.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 7; i++) { const p = gems[i]; path(0.2 + i * 0.115, t, p.position); p.position.y -= 0.2 - a.charge * 0.1; p.position.z += 0.04; p.rotation.set(Math.sin(t * 1.7 + i) * 0.16 + a.go * 0.6 + a.hurt * 0.5 * (i % 2 ? 1 : -1), t * 0.7 + i * 0.9 + a.charge * 7, Math.sin(t * 1.3 + i * 1.4) * 0.14); p.scale.setScalar(1 + a.charge * 0.3 + Math.max(0, Math.sin(t * 1.4 - i * 0.9)) * 0.06); }
    phone.rotation.set(-0.06 + a.hurt * 0.2, -0.24 + Math.sin(t * 0.8) * 0.06, Math.sin(t * 1.1) * 0.03 + j * 0.08); phone.position.y = 0.92 + Math.sin(t * 1.6) * 0.012 + a.charge * 0.06;
    if (n !== shown) { shown = n; glass.attributes.uv.array.set(uv[n]); glass.attributes.uv.needsUpdate = true; }
  } };
}
function rect(w, h) { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; }
