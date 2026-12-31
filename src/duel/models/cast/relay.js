// The relay: a mark in two halves passing a baton round a track of finished steps, two cursors racing beside it, the live browser on its back
import { THREE, TAU, FACE, rbox, cyl, tor, tube, poly, holed, slab, fuse, sm } from '../kit.js';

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

const VIEW = [[0, 0, 512, 384], [512, 0, 512, 384], [0, 384, 512, 384]], ICON = [[512, 384, 128, 128], [640, 384, 128, 128], [768, 384, 128, 128]];
const LIL = '#b48cf0', PALE = '#f4e9dc', NIGHT = '#291b40', PLUM = '#4a3170', GOLD = '#f0a92c';
const arrow = (c, x, y, s, hex) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); [[0, 0], [0, 34], [8, 27], [14, 40], [21, 37], [15, 24], [26, 24]].forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.fillStyle = hex; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); };
// what is printed: a chat being worked in, the menu of actions, a run being played back, the icons of the steps
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  const frame = (i, title) => { const [x, y, w, h] = VIEW[i]; c.fillStyle = '#fbf7ff'; c.fillRect(x, y, w, h); box(c, x, y, w, 46, 0, '#33214f'); ['#f0606a', GOLD, '#5fd08a'].forEach((q, n) => { c.fillStyle = q; c.beginPath(); c.arc(x + 24 + n * 24, y + 23, 8, 0, TAU); c.fill(); }); word(c, title, x + 108, y + 32, 25, '#ffffff'); };
  frame(0, 'Live browser'); box(c, 0, 46, 136, 338, 0, '#4a3170'); ['# general', '# launch', '# design', '# support'].forEach((s, i) => { if (i === 1) box(c, 8, 98, 120, 36, 8, '#7a55b8'); word(c, s, 18, 84 + i * 40, 21, '#ffffff', i === 1 ? 700 : 500); });
  [[LIL, 190], [GOLD, 150], ['#5fd08a', 220]].forEach(([q, w], i) => { const y = 66 + i * 70; box(c, 154, y, 44, 44, 10, String(q)); box(c, 212, y + 3, 90, 12, 5, '#33214f'); box(c, 212, y + 24, Number(w), 10, 5, '#c9bcdc'); }); box(c, 154, 296, 340, 66, 12, '#ffffff'); c.strokeStyle = LIL; c.lineWidth = 5; c.strokeRect(157, 299, 334, 60); word(c, 'Doc is ready|', 174, 340, 27, '#33214f', 600); arrow(c, 440, 316, 1.3, '#7a4dd8');
  frame(1, 'Action menu'); [['click Send', 0.82], ['type message', 0.11], ['open thread', 0.05], ['scroll up', 0.02]].forEach(([s, p], i) => { const y = 64 + i * 78; box(c, 530, y, 476, 66, 12, i ? '#efe7f8' : '#d9c4fb'); word(c, String(s), 550, y + 32, 27, '#33214f'); word(c, `${Math.round(Number(p) * 100)}%`, 990, y + 32, 27, '#33214f', 700, 'right', MONO); box(c, 550, y + 44, 438, 10, 5, '#ffffff'); box(c, 550, y + 44, 438 * Number(p), 10, 5, i ? LIL : '#7a4dd8'); });
  frame(2, 'Replay'); ['open #launch', 'type message', 'click Send', 'check state'].forEach((s, i) => { const y = 448 + i * 58; box(c, 20, y, 472, 48, 10, i === 2 ? '#fbe6bd' : '#efe7f8'); word(c, String(i + 1), 40, y + 33, 25, '#8b74b0', 700, 'left', MONO); word(c, s, 74, y + 33, 26, '#33214f'); word(c, i < 2 ? 'done' : i === 2 ? 'now' : '', 474, y + 33, 23, i === 2 ? '#a86400' : '#1c8a56', 700, 'right'); }); box(c, 20, 702, 472, 14, 7, '#d8c9ec'); box(c, 20, 702, 300, 14, 7, '#7a4dd8'); c.fillStyle = '#33214f'; c.beginPath(); c.arc(320, 709, 17, 0, TAU); c.fill(); word(c, '3 / 4', 256, 752, 24, '#33214f', 700, 'center', MONO);
  // a step done, a step skipped, a step held
  ICON.forEach(([x, y, w, h], i) => { c.fillStyle = [PLUM, '#c07f14', '#7a55b8'][i]; c.fillRect(x, y, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 15; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); if (i === 0) { c.moveTo(x + 36, y + 66); c.lineTo(x + 56, y + 86); c.lineTo(x + 92, y + 44); } else if (i === 1) { c.moveTo(x + 36, y + 64); c.lineTo(x + 92, y + 64); } else { c.moveTo(x + 48, y + 42); c.lineTo(x + 48, y + 86); c.moveTo(x + 80, y + 42); c.lineTo(x + 80, y + 86); } c.stroke(); });
  c.lineCap = 'butt'; c.fillStyle = '#1c1230'; c.fillRect(512, 520, 512, 120); word(c, 'RELAY', 536, 598, 66, '#ffffff', 900); word(c, 'every run graded', 762, 594, 29, LIL, 600);
  // two lanes, a model in each
  c.fillStyle = '#1c1230'; c.fillRect(512, 648, 512, 116); [['A', LIL, 330], ['B', GOLD, 270]].forEach(([s, q, w], i) => { const y = 660 + i * 50; box(c, 526, y, 40, 40, 9, String(q)); word(c, String(s), 546, y + 30, 27, '#1c1230', 800, 'center'); box(c, 580, y + 13, 426, 14, 7, '#3f2c60'); box(c, 580, y + 13, Number(w), 14, 7, String(q)); });
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; }, HP = Math.PI / 2, SIL = '#dcd4ee';
  const gloss = skin(k.mat('#ffffff', { ...on, rough: 0.16, coat: 1 })), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.24, metal: 0.92 }), lit = k.lit('#ffffff', 1.08, { ...on, map: sheet }), core = k.lit('#c9a2ff', 1.7), hot = k.mat('#ffb52e', { rough: 0.2, coat: 1, glow: 0.55, emissive: '#ff9d1a' });
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  // the base: two starting blocks on a plinth, the lanes on its front, the name behind
  put(g, gloss, dye(at(rbox(1.72, 0.16, 1.06, 0.07, 4), 0, 0.12, 0), '#1c1230', 0.7), dye(at(rbox(1.42, 0.26, 0.8, 0.09, 4), 0, 0.31, 0), PLUM, 0.65), dye(at(cyl(0.3, 0.16, 40, 0.2), 0, 0.5, -0.02), NIGHT), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => dye(at(cyl(0.08, 0.05, 16), x * 0.74, 0.025, z * 0.42), '#120b20'))));
  put(g, lit, at(decal(1.12, 0.215, [512, 648, 512, 100]), 0, 0.305, 0.4025), at(decal(1.0, 0.2, [512, 528, 512, 104]), 0, 0.305, -0.4025, 0, Math.PI)); put(g, steel, dye(at(rbox(1.5, 0.024, 0.88, 0.01, 1), 0, 0.2, 0), SIL), dye(at(tor(0.25, 0.026, 40), 0, 0.5, -0.02, HP), SIL), ...[-1, 1].flatMap((s) => [dye(at(cyl(0.024, 0.02, 8), s * 0.64, 0.4, 0.3), SIL), dye(at(cyl(0.024, 0.02, 8), s * 0.64, 0.4, -0.3), SIL)]));
  // a lamp for each step of the run
  const lamps = new THREE.InstancedMesh(dye(rbox(0.076, 0.03, 0.05, 0.012, 1), '#ffffff', 1), lit, 14), M = new THREE.Matrix4(), O = new THREE.Object3D(), dim = new THREE.Color('#3f2c60'), won = new THREE.Color('#c9a2ff'), was = new THREE.Color('#ffb52e'); for (let i = 0; i < 14; i++) { lamps.setMatrixAt(i, M.makeTranslation(-0.65 + i * 0.1, 0.205, 0.51)); lamps.setColorAt(i, dim); } lamps.frustumCulled = false; g.add(lamps);
  // the body: a thick dark tile with a lit well, vents and a screen behind
  const body = k.group(0, 1.44, 0, g), sq = (r, q) => [[-r, -r, q], [r, -r, q], [r, r, q], [-r, r, q]];
  put(body, gloss, dye(at(slab(poly(sq(0.78, 0.3)), 0.46, 0.09, 6, 16), 0, 0, 0), NIGHT, 0.7), dye(at(slab(holed(poly(sq(0.7, 0.25)), poly(sq(0.64, 0.2), THREE.Path)), 0.06, 0.015, 2, 14), 0, 0, 0.235), PLUM), dye(at(rbox(1.3, 1.02, 0.07, 0.06, 3), 0, 0, -0.245), '#1c1230'), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => dye(at(rbox(0.02, 0.03, 0.26, 0.008, 1), s * 0.778, -0.2 + i * 0.08, 0), '#120b20'))));
  put(body, steel, dye(at(slab(holed(poly(sq(0.8, 0.31)), poly(sq(0.765, 0.285), THREE.Path)), 0.05, 0.01, 2, 14), 0, 0, 0), SIL), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => dye(at(cyl(0.024, 0.02, 6), x * 0.6, y * 0.46, -0.284, HP), SIL)), dye(at(cyl(0.07, 0.34, 20), 0, -0.86, -0.02), SIL));
  const scrG = decal(1.14, 0.855, VIEW[0]), scr = k.mesh(scrG, lit, 0, 0, -0.283, body), uv = VIEW.map((r) => decal(1.14, 0.855, r).attributes.uv.array); scr.rotation.y = Math.PI; scr.castShadow = false;
  const well = k.mesh(at(slab(poly(sq(0.17, 0.05)), 0.1, 0.03, 3, 6), 0, 0, 0), core, 0, 0, 0.27, body); well.castShadow = false;
  // the mark: two halves that lean apart and close
  const half = () => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.08); s.lineTo(-0.5, 0.2); s.bezierCurveTo(-0.5, 0.42, -0.36, 0.55, -0.14, 0.55); s.lineTo(0.44, 0.55); s.lineTo(0.12, 0.23); s.lineTo(-0.15, 0.23); s.lineTo(-0.15, -0.08); s.closePath(); return slab(s, 0.26, 0.045, 5, 18); };
  const turn = k.group(0, 0, 0.36, body), h1 = put(turn, gloss, dye(half(), PALE, 0.88)), h2 = put(turn, gloss, dye(half().rotateZ(Math.PI), LIL, 0.72));
  // the track: a tilted rail, chips of finished steps running on it, the baton faster than them all
  const track = k.group(0, 1.44, 0, g); const RX = 1.24, RZ = 0.98, NC = 30, el = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * (RX + r), 0, Math.sin((i / n) * TAU) * (RZ + r)]);
  put(track, steel, dye(at(tube(el(40, 0.0), 0.018, 120, true), 0, -0.09, 0), SIL), dye(at(tube(el(40, 0.0), 0.018, 120, true), 0, 0.09, 0), SIL));
  const KIND = Array.from({ length: NC }, (_, i) => (i % 5 === 2 ? 1 : i % 3 === 0 ? 2 : 0)), SEAT = KIND.map((q, i) => KIND.slice(0, i).filter((w) => w === q).length);
  const chips = ICON.map((r) => { const o = new THREE.InstancedMesh(fuse(dye(rbox(0.21, 0.21, 0.09, 0.05, 2), [PLUM, '#c07f14', '#7a55b8'][ICON.indexOf(r)], 0.75), at(decal(0.15, 0.15, r), 0, 0, 0.0455), at(decal(0.15, 0.15, r), 0, 0, -0.0455, 0, Math.PI)), gloss, KIND.filter((q) => q === ICON.indexOf(r)).length); o.frustumCulled = false; o.castShadow = true; track.add(o); return o; });
  const baton = k.group(0, 0, 0, track); k.mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 20).rotateZ(HP), hot, 0, 0, 0, baton); put(baton, steel, ...[-0.2, 0, 0.2].map((x) => dye(at(cyl(0.08, 0.035, 24), x, 0, 0, 0, 0, HP), SIL)));
  // two cursors, one a model, side by side
  const tip = [[-0.2, 0.34, 0.02], [-0.2, -0.24, 0.03], [-0.06, -0.12, 0.02], [0.03, -0.34, 0.03], [0.15, -0.29, 0.03], [0.06, -0.08, 0.02], [0.24, -0.08, 0.03]], grow = tip.map(([x, y, r], i) => [x + [-0.055, -0.055, 0, -0.03, 0.06, 0.045, 0.09][i], y + [0.11, -0.1, -0.065, -0.07, -0.04, -0.03, 0.05][i], r + 0.02]);
  const run = [-1, 1].map((s) => { const p = k.group(s * 1.24, 0.8, 0.84, g); put(p, gloss, dye(slab(poly(grow), 0.12, 0.03, 3, 6), '#ffffff', 0.85), dye(slab(poly(tip), 0.2, 0.04, 4, 6), s < 0 ? '#7a4dd8' : GOLD, 0.8)); return p; });
  const rings = [-1, 1].map((s) => { const o = k.mesh(at(tor(0.2, 0.014, 40), 0, 0, 0, HP), s < 0 ? core : hot, s * 1.24, 0.03, 0.84, g); o.castShadow = false; return o; });
  let shown = 0, spin = 0, last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)), j = a.hurt * Math.sin(t * 58); last = t; spin += dt * (0.24 + a.charge * 2.6 + a.strike * 3 + Math.abs(a.go) * 1.5);
    const n = a.charge > 0.3 ? 1 : Math.floor(t / 3) % 3; if (n !== shown) { shown = n; scrG.attributes.uv.array.set(uv[n]); scrG.attributes.uv.needsUpdate = true; }
    body.position.set(0, 1.44 + Math.sin(t * 1.3) * 0.02 + a.charge * 0.04, a.strike * 0.22 - a.charge * 0.05); body.rotation.set(-0.03 + a.strike * 0.16 + a.go * 0.06 - a.charge * 0.08 + j * 0.05, Math.sin(t * 0.6) * 0.12, Math.sin(t * 0.8) * 0.02 + j * 0.06);
    const o = 0.012 + sm(0.55, 1, Math.sin(t * 1.6)) * 0.05 + a.charge * 0.13 + a.hurt * 0.05; h1.position.set(-o * 0.5, o, 0); h2.position.set(o * 0.5, -o, 0); turn.rotation.z = -a.charge * 0.5 - a.strike * 2.64 + j * 0.05; turn.position.z = 0.36 + a.strike * 0.3; well.scale.setScalar(1 + a.charge * 0.7 + Math.sin(t * 3) * 0.05 - a.hurt * 0.5); well.rotation.z = t * 0.8;
    track.rotation.set(0.1 + Math.sin(t * 0.5) * 0.04 + j * 0.05, 0, 0.1 + Math.sin(t * 0.42) * 0.04); track.position.y = body.position.y - 0.5 + a.charge * 0.42;
    for (let i = 0; i < NC; i++) { const q = (i / NC) * TAU - spin, w = Math.sin(t * 2 + i * 1.3) * 0.012 + a.hurt * Math.sin(i * 9.7) * 0.16, x = Math.cos(q), z = Math.sin(q); O.position.set(x * (RX + a.charge * 0.06), w, z * (RZ + a.charge * 0.06)); O.rotation.set(0, Math.atan2(x / RX, z / RZ), a.hurt * Math.sin(i * 5.1) * 0.7); O.scale.setScalar(1); O.updateMatrix(); chips[KIND[i]].setMatrixAt(SEAT[i], O.matrix); }
    for (let i = 0; i < 3; i++) chips[i].instanceMatrix.needsUpdate = true;
    const q = -spin * 3.4 - t * 0.5; baton.position.set(Math.cos(q) * (RX + 0.02), 0.2, Math.sin(q) * (RZ + 0.02)); baton.rotation.set(0, Math.atan2(Math.cos(q) / RX, Math.sin(q) / RZ), 0);
    // the cursors take turns to click, then go together
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, w = t * 1.1 + i * Math.PI, tap = sm(0.8, 1, Math.sin(w * 2)); run[i].position.set(s * (1.24 + a.charge * 0.06 - a.strike * 0.6), 0.8 + Math.sin(w) * 0.08 - tap * 0.1 + a.charge * 0.2 + a.strike * 0.3, 0.84 + Math.cos(w * 0.7) * 0.06 - a.charge * 0.25 + a.strike * 0.85); run[i].rotation.set(-0.12 - tap * 0.2 + a.strike * 0.7, -s * 0.2 + Math.sin(w * 0.8) * 0.16 + a.charge * s * 1.2, s * 0.05 + j * 0.2 * s); rings[i].scale.setScalar(0.6 + tap * 0.9 + a.charge * 0.5); rings[i].position.x = run[i].position.x; rings[i].position.z = run[i].position.z; }
    const at2 = (t * 3 + a.charge * 14) % 18; for (let i = 0; i < 14; i++) lamps.setColorAt(i, i < at2 ? (i % 5 === 2 ? was : won) : dim); lamps.instanceColor.needsUpdate = true;
  } };
}
