// The box that searches from the machine it stands on: a display, a looking glass for an eye, four hoses out to four sources
import { THREE, TAU, FACE, rbox, cyl, ball, rod, poly, slab, lathe, mergeGeometries } from '../kit.js';

const TEAL = '#1fb8ae', PALE = '#c9f1ef', INK = '#17191c', ORANGE = '#ff8a4c', MONO = 'ui-monospace, "SF Mono", Menlo, monospace', UP = new THREE.Vector3(0, 1, 0);
// the project's own torn-tape mark
const TAPE = 'M4 1h54l-2 7 7 5-4 9 4 7-7 14H5l2-7-6-5 4-9-4-7L4 1Zm7 33h6l11-24h-6L11 34Zm19-24h6v19h4v5H30V10Zm13 0h14v6h-8v3h8v15H43v-6h8v-3h-8V10Z';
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
  const g = k.group(), box = k.group(0, 0, 0, g), W = works(k), V = { vertexColors: true };
  const shell = k.mat('#ffffff', { ...V, rough: 0.3, metal: 0.15, coat: 0.8 }), rub = k.mat('#ffffff', { ...V, rough: 0.8 }), steel = k.mat('#ffffff', { ...V, rough: 0.25, metal: 0.92 }), glow = k.lit('#ffffff', 1.5, V);
  const sheet = k.tex(1024, 1024, (c) => {
    c.fillStyle = PALE; c.fillRect(0, 0, 1024, 1024); const line = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    // the display: the mark on its tape, a cursor row under it
    const v = c.createLinearGradient(0, 0, 0, 380); v.addColorStop(0, '#dcfaf6'); v.addColorStop(1, '#a9e6df'); c.fillStyle = v; c.fillRect(0, 0, 740, 380); c.globalAlpha = 0.12; for (let y = 0; y < 380; y += 6) line(0, y, 740, 2, '#0b5a55'); c.globalAlpha = 1;
    c.save(); c.translate(150, 26); c.scale(6.9, 6.1); c.fillStyle = '#121416'; c.fill(new Path2D(TAPE), 'evenodd'); c.restore(); c.fillStyle = '#0d5f59'; c.font = `700 30px ${MONO}`; c.fillText('> lsearch search', 34, 346); line(338, 322, 17, 30, '#0d5f59'); c.textAlign = 'right'; c.fillText('JSON', 706, 346);
    // the column: the measured median, three results
    line(740, 0, 284, 380, '#0c1113'); c.textAlign = 'left'; c.fillStyle = '#eafffc'; c.font = `800 76px ${FACE}`; c.fillText('148.7', 762, 92); c.fillStyle = '#5fe0d5'; c.font = `800 38px ${FACE}`; c.fillText('ms median', 764, 136);
    for (let i = 0; i < 3; i++) { const y = 168 + i * 66; line(764, y, 50, 50, ORANGE); c.fillStyle = '#0c1113'; c.font = `800 36px ${MONO}`; c.fillText(String(i + 1), 778, y + 38); line(832, y + 8, 160 - i * 26, 13, '#eafffc'); line(832, y + 30, 110 + ((i * 47) % 50), 10, '#38b9ae'); }
    // four sources: a browser, the world, a looking glass, saved answers
    ['#eef9ff', '#ffe3d8', '#fff2ea', '#e2fbf6'].forEach((f, i) => { const x = i * 256, y = 384; line(x, y, 256, 256, f); c.save(); c.translate(x + 128, y + 128); c.strokeStyle = '#17191c'; c.lineWidth = 13; c.lineJoin = 'round'; c.lineCap = 'round'; const tint = i % 3 ? ORANGE : TEAL;
      if (i === 0) { c.fillStyle = tint; c.fillRect(-82, -62, 164, 38); c.strokeRect(-82, -62, 164, 126); c.beginPath(); c.moveTo(-82, -24); c.lineTo(82, -24); c.moveTo(-50, 12); c.lineTo(48, 12); c.moveTo(-50, 38); c.lineTo(10, 38); c.stroke(); c.fillStyle = '#17191c'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-60 + j * 24, -43, 6, 0, TAU); c.fill(); } }
      if (i === 1) { c.beginPath(); c.arc(0, 0, 78, 0, TAU); c.fillStyle = tint; c.fill(); c.stroke(); c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 34, 78, 0, 0, TAU); c.moveTo(-78, 0); c.lineTo(78, 0); c.moveTo(-66, -40); c.lineTo(66, -40); c.moveTo(-66, 40); c.lineTo(66, 40); c.stroke(); }
      if (i === 2) { c.beginPath(); c.moveTo(34, 34); c.lineTo(76, 76); c.lineWidth = 26; c.stroke(); c.lineWidth = 14; c.beginPath(); c.arc(-14, -14, 58, 0, TAU); c.fillStyle = tint; c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(-14, -14, 36, 3.4, 4.6); c.stroke(); }
      if (i === 3) { for (let j = 2; j >= 0; j--) { c.fillStyle = j ? '#ffffff' : tint; c.beginPath(); c.roundRect(-74 + j * 14, -30 - j * 26, 120, 92, 10); c.fill(); c.stroke(); } c.lineWidth = 9; c.beginPath(); c.moveTo(-50, 4); c.lineTo(20, 4); c.moveTo(-50, 30); c.lineTo(-4, 30); c.stroke(); }
      c.restore(); });
    // the back plate and the lid's print
    line(0, 650, 620, 200, '#1d2023'); c.textAlign = 'left'; c.fillStyle = PALE; c.font = `800 58px ${FACE}`; c.fillText('Local Search', 28, 716); c.fillStyle = '#5fe0d5'; c.font = `600 27px ${MONO}`; c.fillText('in the browser you already use', 30, 764); for (let i = 0; i < 44; i++) line(30 + i * 9, 792, 2 + ((i * 5) % 6), 40, PALE);
    line(640, 650, 384, 200, '#26292d'); c.fillStyle = '#7fe9df'; c.font = `700 40px ${MONO}`; c.fillText('LOCAL SEARCH', 660, 716); line(660, 740, 300, 4, '#4c545c'); c.fillStyle = '#8b949e'; c.font = `600 26px ${MONO}`; c.fillText('query  fetch  rank', 660, 786);
    // index cards, kept answers
    line(0, 870, 256, 154, '#fffaf2'); line(18, 888, 90, 22, ORANGE); for (let i = 0; i < 4; i++) line(18, 926 + i * 22, 200 - ((i * 61) % 90), 9, '#8fa3a1');
  });
  const print = k.mat('#ffffff', { name: 'print', rough: 0.45 }), screen = k.mat('#ffffff', { name: 'screen', rough: 0.18, coat: 1, emissive: '#ffffff', glow: 0.55 }); print.map = sheet; screen.map = sheet; screen.emissiveMap = sheet;
  const decal = (w, h, u, v, pw, ph, x = 0, y = 0, z = 0, rx = 0, ry = 0) => { const p = new THREE.PlaneGeometry(w, h), a = p.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, (u + a.getX(i) * pw) / 1024, 1 - (v + (1 - a.getY(i)) * ph) / 1024); return p.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0)), S.setScalar(1))); };
  const flat = (geo, m, p) => { const o = k.mesh(geo, m, 0, 0, 0, p); o.castShadow = false; return o; };

  // the case
  const F = 0.66; W.put(shell, '#24272b', rbox(2.06, 0.88, 1.32, 0.08, 4), 0, 0.68, 0); W.put(shell, '#1a1c20', rbox(2.1, 0.1, 1.36, 0.04, 2), 0, 0.3, 0); W.put(shell, '#2b2f34', rbox(2.06, 0.17, 0.4, 0.05, 3), 0, 1.19, -0.46);
  for (const x of [-0.8, 0.8]) for (const z of [-0.46, 0.46]) { W.put(rub, '#101113', cyl(0.16, 0.12, 24, 0.13), x, 0.06, z); W.put(steel, '#9ba3ad', cyl(0.12, 0.12, 20), x, 0.18, z); W.put(steel, '#c4cbd4', tor(0.125, 0.018, 24).rotateX(Math.PI / 2), x, 0.14, z); }
  // the front: display and column in one bezel, a row of lamps, vents, screws, two handles
  W.put(rub, '#0d0e10', rbox(1.62, 0.56, 0.06, 0.05, 3), 0, 0.79, F); W.put(steel, '#a9b2bd', rbox(1.66, 0.022, 0.05, 0.01, 1), 0, 1.082, F); W.put(steel, '#a9b2bd', rbox(1.66, 0.022, 0.05, 0.01, 1), 0, 0.5, F); W.put(shell, '#0d0e10', rbox(0.03, 0.54, 0.075, 0.012, 1), 0.338, 0.79, F);
  flat(mergeGeometries([decal(1.08, 0.5, 0, 0, 740, 380, -0.225, 0.79, F + 0.032), decal(0.4, 0.5, 740, 0, 284, 380, 0.567, 0.79, F + 0.032)]), screen, box);
  ['#5b8cff', ORANGE, '#ffd166', TEAL].forEach((c, i) => { W.put(steel, '#8d95a0', cyl(0.036, 0.03, 18).rotateX(Math.PI / 2), -0.72 + i * 0.12, 0.395, F + 0.005); W.put(shell, c, ball(0.026, 14), -0.72 + i * 0.12, 0.395, F + 0.02); });
  for (let i = 0; i < 4; i++) W.put(rub, '#0b0c0e', rbox(0.86, 0.013, 0.02, 0.005, 1), 0.3, 0.435 - i * 0.027, F + 0.002);
  for (const s of [-1, 1]) { const x = s * 0.925; W.put(steel, '#cfd6df', rod([x, 0.5, F + 0.1], [x, 1.02, F + 0.1], 0.024, 12)); for (const y of [0.5, 1.02]) { W.put(steel, '#cfd6df', rod([x, y, F - 0.02], [x, y, F + 0.1], 0.024, 12)); W.put(steel, '#8d95a0', cyl(0.045, 0.02, 18).rotateX(Math.PI / 2), x, y, F + 0.002); } W.put(steel, '#8d95a0', cyl(0.018, 0.012, 6).rotateX(Math.PI / 2), x, 0.38, F + 0.004); }
  // cooling ribs down both sides
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) W.put(shell, '#33383e', rbox(0.05, 0.66, 0.028, 0.01, 1), s * 1.045, 0.7, -0.52 + i * 0.062);
  // behind: a fan behind its guard, sockets, the maker's plate
  const B = -0.665; W.put(rub, '#0d0e10', rbox(0.72, 0.72, 0.04, 0.06, 2), 0.55, 0.71, B); W.put(steel, '#aab2bc', tor(0.3, 0.02, 40), 0.55, 0.71, B - 0.03); for (const r of [0.1, 0.2]) W.put(steel, '#aab2bc', tor(r, 0.009, 32), 0.55, 0.71, B - 0.05); for (let i = 0; i < 4; i++) { const q = (i / 4) * Math.PI + 0.4; W.put(steel, '#aab2bc', rod([0.55 - Math.cos(q) * 0.3, 0.71 - Math.sin(q) * 0.3, B - 0.048], [0.55 + Math.cos(q) * 0.3, 0.71 + Math.sin(q) * 0.3, B - 0.048], 0.009, 6)); }
  flat(decal(0.84, 0.271, 0, 650, 620, 200, -0.42, 0.9, B - 0.006, 0, Math.PI), print, box); for (let i = 0; i < 4; i++) { W.put(steel, '#8d95a0', rbox(0.17, 0.1, 0.03, 0.015, 1), -0.74 + i * 0.21, 0.56, B); W.put(rub, '#07080a', rbox(0.13, 0.06, 0.03, 0.01, 1), -0.74 + i * 0.21, 0.56, B - 0.008); W.put(glow, i % 2 ? '#ffb070' : '#54f0e2', rbox(0.03, 0.012, 0.01, 0.003, 1), -0.74 + i * 0.21, 0.635, B - 0.004); }
  // four sockets along the back edge
  const sockets = [-0.72, -0.25, 0.25, 0.72]; for (const x of sockets) { W.put(steel, '#c4cbd4', cyl(0.1, 0.05, 6), x, 1.29, -0.46); W.put(shell, TEAL, cyl(0.072, 0.1, 20), x, 1.33, -0.46); W.put(steel, '#c4cbd4', tor(0.074, 0.014, 20).rotateX(Math.PI / 2), x, 1.38, -0.46); }
  W.seal(box);
  // hex ports that breathe out of both sides
  const ports = [-1, 1].map((s) => { const p = k.group(0, 0, 0, box); for (let i = 0; i < 4; i++) { W.put(steel, '#8d95a0', cyl(0.105, 0.03, 6).rotateZ(Math.PI / 2), s * 1.04, 0.98 - i * 0.18, 0.42); W.put(shell, TEAL, cyl(0.078, 0.12, 6).rotateZ(Math.PI / 2), s * 1.07, 0.98 - i * 0.18, 0.42); W.put(glow, '#7ffff2', cyl(0.034, 0.01, 6).rotateZ(Math.PI / 2), s * 1.133, 0.98 - i * 0.18, 0.42); } W.seal(p); return p; });
  const fan = k.group(0.55, 0.71, B - 0.034, box); for (let i = 0; i < 7; i++) { const b = slab(poly([[0.05, -0.035, 0.01], [0.27, -0.1, 0.05], [0.26, 0.05, 0.05], [0.05, 0.035, 0.01]]), 0.014, 0.004, 1, 3); W.put(shell, '#3f464e', b.rotateX(0.45).rotateZ((i / 7) * TAU)); } W.put(shell, TEAL, cyl(0.07, 0.04, 20).rotateX(Math.PI / 2)); W.seal(fan);

  // the lid: under it, a light and the answers it kept
  const lid = k.group(0, 1.12, -0.27, box); W.put(shell, '#2f3338', rbox(2.06, 0.15, 0.95, 0.055, 4), 0, 0.075, 0.465); W.put(shell, '#3a3f45', rbox(1.7, 0.02, 0.7, 0.01, 1), 0, 0.155, 0.47); for (const [w, d, x, z] of [[1.56, 0.012, 0, 0.17], [1.56, 0.012, 0, 0.77], [0.012, 0.612, -0.78, 0.47], [0.012, 0.612, 0.78, 0.47]]) W.put(glow, '#45e6d8', rbox(w, 0.012, d, 0.004, 1), x, 0.166, z); for (const x of [-0.97, 0.97]) for (const z of [0.07, 0.86]) W.put(steel, '#8d95a0', cyl(0.018, 0.012, 6), x, 0.153, z); for (const x of [-0.8, 0.8]) W.put(steel, '#aab2bc', cyl(0.04, 0.2, 14).rotateZ(Math.PI / 2), x, 0.02, 0);
  flat(decal(0.42, 0.219, 640, 650, 384, 200, -0.5, 0.167, 0.58, -Math.PI / 2), print, lid); W.seal(lid);
  const leds = [0, 1, 2].map((i) => { const m = k.lit('#54f0e2', 1), o = k.mesh(cyl(0.034, 0.02, 16), m, 0.42 + i * 0.12, 0.17, 0.62, lid); o.castShadow = false; return m; });
  const light = k.lit('#ffffff', 1), pool = k.mesh(rbox(1.86, 0.05, 0.86, 0.02, 1), light, 0, 1.115, 0.17, box); pool.castShadow = false;
  const cards = new THREE.InstancedMesh(decal(0.3, 0.2, 0, 870, 256, 154), k.mat('#ffffff', { name: 'card', rough: 0.6, side: THREE.DoubleSide }), 15); cards.material.map = sheet; cards.frustumCulled = false; box.add(cards);

  // the looking glass, its eye
  const neck = k.group(0, 0.16, 0.4, lid); W.put(steel, '#c4cbd4', lathe([[0, 0], [0.15, 0], [0.15, 0.03], [0.1, 0.05], [0.05, 0.08], [0, 0.08]], 28)); for (let i = 0; i < 5; i++) W.put(rub, i % 2 ? '#2b3036' : TEAL, cyl(0.045, 0.03, 16), 0, 0.09 + i * 0.03, 0); W.seal(neck);
  const eye = k.group(0, 0.46, 0, neck); W.put(steel, '#e2e8ef', tor(0.245, 0.036, 48)); W.put(shell, '#1d2023', cyl(0.24, 0.09, 40).rotateX(Math.PI / 2), 0, 0, -0.02); W.put(shell, TEAL, tor(0.2, 0.02, 40), 0, 0, 0.03); W.put(steel, '#c4cbd4', cyl(0.05, 0.1, 14), 0, -0.27, 0); W.put(shell, '#2b2f34', lathe([[0, 0], [0.19, 0], [0.16, 0.06], [0.08, 0.1], [0, 0.11]], 32).rotateX(-Math.PI / 2), 0, 0, -0.06); W.put(glow, '#54f0e2', tor(0.09, 0.012, 24), 0, 0, -0.15); W.seal(eye);
  const iris = k.group(0, 0, 0.035, eye), beam = k.lit('#ffffff', 1); W.put(shell, '#f4fffd', lathe([[0, 0.035], [0.1, 0.028], [0.185, 0]], 36).rotateX(Math.PI / 2)); W.seal(iris); const look = k.group(0, 0, 0.03, iris); flat(new THREE.RingGeometry(0.052, 0.112, 36), beam, look); W.put(shell, '#0d1113', cyl(0.07, 0.02, 24).rotateX(Math.PI / 2), 0, 0, 0.002); W.put(shell, '#ffffff', ball(0.022, 10), 0.03, 0.035, 0.012); W.seal(look);
  const shut = [-1, 1].map((s) => { const o = k.group(0, s * 0.19, 0.075, eye); W.put(shell, '#3a3f45', slab(poly([[-0.19, 0], [0.19, 0], [0.17, -s * 0.12, 0.05], [0, -s * 0.19, 0.1], [-0.17, -s * 0.12, 0.05]]), 0.02, 0.004, 1, 6)); W.seal(o); return o; });

  // four sources on chamfered tiles, each on a striped hose
  const REST = [[-1.2, 1.88, -0.18, 0.28], [-0.5, 2.34, -0.42, 0.1], [0.5, 2.4, -0.42, -0.1], [1.22, 1.92, -0.18, -0.28]], cut = (r, c) => poly([[-r + c, -r], [r - c, -r], [r, -r + c], [r, r - c], [r - c, r], [-r + c, r], [-r, r - c], [-r, -r + c]]);
  const tiles = REST.map((_, i) => { const o = k.group(0, 0, 0, g); W.put(shell, i % 3 ? '#f5cdbd' : '#d9edf6', slab(cut(0.35, 0.1), 0.11, 0.02, 2)); W.put(shell, i % 3 ? '#e08a68' : '#3aa9a2', slab(cut(0.378, 0.11), 0.055, 0.01, 1)); W.put(steel, '#c4cbd4', cyl(0.07, 0.07, 6), 0, -0.39, 0); W.put(shell, TEAL, cyl(0.055, 0.06, 16), 0, -0.44, 0); W.seal(o); const q = new THREE.Vector2(), ic = (z, ry) => { const p = new THREE.ShapeGeometry(cut(0.31, 0.08)), a = p.attributes.uv; for (let j = 0; j < a.count; j++) { q.fromBufferAttribute(a, j); a.setXY(j, (i * 256 + 128 + (q.x / 0.31) * 124) / 1024, 1 - (512 - (q.y / 0.31) * 124) / 1024); } return p.rotateY(ry).translate(0, 0, z); }; flat(mergeGeometries([ic(0.0565, 0), ic(-0.0565, Math.PI)]), print, o); return o; });
  const SEG = 22, hose = new THREE.InstancedMesh(paint(lathe([[0.044, -0.04], [0.068, -0.022], [0.074, 0], [0.068, 0.022], [0.044, 0.04]], 14), '#ffffff'), shell, SEG * 4), A0 = new THREE.Vector3(), A1 = new THREE.Vector3(), A2 = new THREE.Vector3(), A3 = new THREE.Vector3(); hose.castShadow = true; hose.frustumCulled = false; g.add(hose); for (let i = 0; i < SEG * 4; i++) hose.setColorAt(i, C.set((i % SEG) % 3 === 1 ? INK : (i % SEG) % 3 ? PALE : TEAL));
  return { g, tick(t, a) {
    const open = 0.025 + Math.max(0, Math.sin(t * 1.4)) * 0.03 + a.charge * 0.62 + a.strike * 0.35, shake = Math.sin(t * 57) * a.hurt;
    box.position.set(shake * 0.035, Math.sin(t * 1.8) * 0.008 + a.strike * 0.05, 0); box.rotation.set(-a.charge * 0.05 + a.strike * 0.09, 0, shake * 0.03); lid.rotation.x = -open; light.color.setRGB(0.16, 0.9, 0.84).multiplyScalar(0.5 + a.charge * 1.3 + a.strike * 0.8);
    screen.emissiveIntensity = (0.5 + Math.sin(t * 2.6) * 0.05 + a.charge * 0.12) * (1 - a.hurt * (0.5 + 0.5 * Math.sin(t * 70)));
    // the glass leans in when it has something, and blinks
    eye.rotation.set(open * 0.9 + 0.12 + Math.sin(t * 0.9) * 0.1, Math.sin(t * 0.63) * 0.45 * (1 - a.charge), Math.sin(t * 0.8) * 0.06 + shake * 0.2); look.position.x = Math.sin(t * 0.63 + 0.4) * 0.045; look.position.y = Math.sin(t * 1.13) * 0.02; look.scale.setScalar(1 - a.charge * 0.25 + a.strike * 0.35); beam.color.setRGB(0.1, 0.85, 0.78).multiplyScalar(1 + a.charge * 1.8 + a.strike * 2);
    const lidded = Math.max(Math.sin(t * 1.27) > 0.985 ? 1 : 0, a.hurt * 0.85, a.charge * 0.25); shut[0].scale.y = shut[1].scale.y = Math.max(0.02, lidded);
    ports[0].position.x = -Math.max(0, Math.sin(t * 3)) * 0.03 - a.charge * 0.06; ports[1].position.x = -ports[0].position.x; fan.rotation.z = t * 5 + a.charge * t * 0.01; leds.forEach((m, i) => m.color.setRGB(0.2, 0.95, 0.88).multiplyScalar(Math.sin(t * 5 - i * 1.1) > 0.1 ? 1.7 : 0.25));
    for (let i = 0; i < 15; i++) cards.setMatrixAt(i, M.compose(P.set(-0.62 + (i % 5) * 0.31, 1.06 + a.charge * (0.13 + 0.03 * Math.sin(t * 9 + i)) + a.strike * 0.1, 0.42 - ((i / 5) | 0) * 0.22), Q.setFromEuler(E.set(-0.25, 0, Math.sin(i * 7) * 0.08)), S.setScalar(1))); cards.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 4; i++) {
      const r = REST[i], o = tiles[i], w = t * 1.1 + i * 1.7, wild = 1 + a.charge * 0.8; o.position.set(r[0] * (1 + a.charge * 0.12) + Math.sin(w) * 0.045 * wild + shake * 0.08, r[1] + Math.sin(w * 1.3) * 0.05 * wild + a.charge * 0.08 - a.strike * 0.2, r[2] + Math.cos(w * 0.9) * 0.05 + a.charge * -0.12 + a.strike * 0.75); o.rotation.set(-0.08 + Math.sin(w * 0.8) * 0.06 + a.strike * 0.5 - a.charge * 0.2, r[3] * 1.5 + Math.sin(w * 0.7) * 0.1, -r[3] * 0.55 + Math.sin(w) * 0.06 + shake * 0.3);
      A0.set(sockets[i], 1.36, -0.46).applyEuler(box.rotation).add(box.position); A1.copy(A0); A1.y += 0.42; A3.set(0, -0.46, 0).applyEuler(o.rotation).add(o.position); A2.set(0, -0.82, -0.1).applyEuler(o.rotation).add(o.position);
      for (let j = 0; j < SEG; j++) { const u = (j + 0.5) / SEG, n = 1 - u, b0 = n * n * n, b1 = 3 * n * n * u, b2 = 3 * n * u * u, b3 = u * u * u, d0 = -n * n, d1 = n * n - 2 * n * u, d2 = 2 * n * u - u * u, d3 = u * u; P.set(A0.x * b0 + A1.x * b1 + A2.x * b2 + A3.x * b3, A0.y * b0 + A1.y * b1 + A2.y * b2 + A3.y * b3, A0.z * b0 + A1.z * b1 + A2.z * b2 + A3.z * b3); S.set(A0.x * d0 + A1.x * d1 + A2.x * d2 + A3.x * d3, A0.y * d0 + A1.y * d1 + A2.y * d2 + A3.y * d3, A0.z * d0 + A1.z * d1 + A2.z * d2 + A3.z * d3).normalize(); Q.setFromUnitVectors(UP, S); hose.setMatrixAt(i * SEG + j, M.compose(P, Q, S.setScalar(1))); }
    } hose.instanceMatrix.needsUpdate = true;
  } };
}
