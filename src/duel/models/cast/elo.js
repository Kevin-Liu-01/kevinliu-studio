// The blind pair: a black half and a white half that take turns on a chess clock, its ratings on drums, the ranked options in a rack
import { THREE, TAU, FACE, rbox, cyl, ball, tor, tube, poly, slab, fuse, sm } from '../kit.js';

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

const ZERO = -TAU / 20; // a drum turned to its nought
const TOOLS = ['decisions_list', 'decisions_get', 'decisions_create', 'decisions_update', 'decisions_delete', 'options_add', 'options_update', 'options_replace', 'options_file', 'results_get', 'votes_export', 'voters_exclude', 'audit_list', 'tokens_list', 'tokens_create', 'tokens_revoke'];
const ROW = ['Orchard', 'Paper', 'Clay', 'Tide', 'Harbor'], RATE = ['1017', '1015', '1002', '985', '981'], HUE = ['#f2a32c', '#e8566a', '#c9723c', '#2f8fe0', '#27a583'];
// what is printed: two dials, the drums' digits, ranked options, sixteen tools, codes for the pair, the roll of votes
function paint(c) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
  [128, 384].forEach((x, n) => { c.fillStyle = n ? '#f4f2ec' : '#17161f'; c.fillRect(x - 128, 0, 256, 256); const q = n ? '#17161f' : '#f4f2ec'; for (let i = 0; i <= 32; i++) { const a = 2.356 + (i / 32) * 4.712; c.save(); c.translate(x, 128); c.rotate(a); c.fillStyle = i > 26 ? '#7d6bff' : q; c.fillRect(i % 8 ? 98 : 88, -2, i % 8 ? 14 : 24, i % 8 ? 3 : 6); c.restore(); } ['0', '8', '16', '24', '32'].forEach((s, i) => { const a = 2.356 + (i / 4) * 4.712; word(c, s, x + Math.cos(a) * 66, 137 + Math.sin(a) * 66, 25, q, 700, 'center'); }); word(c, 'points', x, 218, 21, n ? '#7a7788' : '#a5a2b8', 600, 'center'); });
  c.fillStyle = '#17161f'; c.fillRect(512, 0, 64, 640); for (let i = 0; i < 10; i++) { word(c, String(i), 544, 51 + i * 64, 54, '#f4f2ec', 700, 'center', MONO); c.fillStyle = '#34314a'; c.fillRect(512, i * 64, 64, 2); }
  ROW.forEach((n, i) => { const y = 264 + i * 74; c.fillStyle = '#f4f2ec'; c.fillRect(0, y, 504, 68); box(c, 0, y, 12, 68, 0, HUE[i]); word(c, String(i + 1), 34, y + 45, 26, '#8b879c', 700, 'left', MONO); box(c, 66, y + 12, 44, 44, 8, HUE[i]); c.fillStyle = '#ffffff'; c.beginPath(); if (i % 3 === 0) c.arc(88, y + 34, 11, 0, TAU); else if (i % 3 === 1) c.rect(78, y + 24, 20, 20); else { c.moveTo(88, y + 22); c.lineTo(101, y + 45); c.lineTo(75, y + 45); } c.fill(); word(c, n, 126, y + 46, 34, '#17161f'); word(c, RATE[i], 484, y + 46, 34, '#17161f', 700, 'right', MONO); });
  TOOLS.forEach((n, i) => { const x = 584 + (i % 2) * 220, y = Math.floor(i / 2) * 62, [p, q] = n.split('_'); box(c, x, y, 212, 56, 8, i === 9 ? '#5b8cff' : '#2b2648'); word(c, `${p}_`, x + 12, y + 24, 20, '#b9b2e8', 500, 'left', MONO); word(c, q, x + 12, y + 47, 23, '#ffffff', 700, 'left', MONO); });
  [['K7', '#26242f', '#ffffff'], ['Q2', '#ffffff', '#1b1a22']].forEach(([s, bg, fg], i) => { c.fillStyle = bg; c.fillRect(584 + i * 220, 504, 212, 212); word(c, s, 690 + i * 220, 640, 112, fg, 800, 'center', MONO); word(c, 'option', 690 + i * 220, 550, 26, fg, 600, 'center'); });
  // the roll: a vote a line, always as codes
  c.fillStyle = '#fbf8ef'; c.fillRect(0, 644, 504, 368); for (let i = 0; i < 9; i++) { const y = 684 + i * 38; word(c, `${['K7', 'M4', 'Q2', 'K7', 'R9', 'M4', 'Q2', 'T3', 'K7'][i]} > ${['Q2', 'R9', 'T3', 'M4', 'K7', 'T3', 'R9', 'Q2', 'T3'][i]}`, 40, y, 31, '#17161f', 700, 'left', MONO); word(c, `+${[16, 15, 17, 14, 16, 18, 15, 16, 13][i]}`, 400, y, 31, '#1c9c63', 700, 'right', MONO); box(c, 14, y - 12, 9, 9, 5, '#c9c3b2'); box(c, 482, y - 12, 9, 9, 5, '#c9c3b2'); }
  c.fillStyle = '#1d1838'; c.fillRect(512, 724, 512, 120); word(c, 'ELO', 542, 806, 74, '#ffffff', 900); word(c, 'blind votes, ranked', 712, 800, 32, '#a99cff', 600);
  c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12);
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheet = k.tex(S, S, paint), on = { vertexColors: true }, skin = (m) => { m.map = sheet; return m; }, HP = Math.PI / 2;
  const gloss = skin(k.mat('#ffffff', { ...on, rough: 0.14, coat: 1 })), matte = skin(k.mat('#ffffff', { ...on, rough: 0.6 })), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.22, metal: 0.92 }), lit = k.lit('#ffffff', 1.1, { ...on, map: sheet }), glow = k.mat('#8b78ff', { rough: 0.2, glow: 0.9, emissive: '#6a55ff' });
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  const VIO = '#4334a0', DEEP = '#241c58', BLK = '#15141a', WHT = '#eae7df', SIL = '#d9dbe6';
  // the clock's case: lacquer over a dark plinth, with steel at the seams
  put(g, gloss, dye(at(slab(poly([[-1.2, 0, 0.1], [1.2, 0, 0.1], [1.1, 0.72, 0.2], [-1.1, 0.72, 0.2]]), 0.78, 0.06, 4, 10), 0, 0.14, 0), VIO, 0.62), dye(at(rbox(2.52, 0.13, 0.96, 0.06, 3), 0, 0.115, 0), DEEP, 0.7), dye(at(rbox(0.78, 0.32, 0.06, 0.05, 3), 0, 0.53, 0.385), DEEP), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => dye(at(cyl(0.09, 0.06, 18), x * 1.08, 0.03, z * 0.36), BLK))));
  put(g, steel, dye(at(rbox(2.36, 0.022, 0.86, 0.01, 1), 0, 0.19, 0), SIL), ...[-1, 1].flatMap((s) => [dye(at(tor(0.285, 0.03, 48), s * 0.72, 0.51, 0.4), SIL), dye(at(cyl(0.13, 0.1, 28), s * 0.56, 0.88, 0), SIL), dye(at(cyl(0.035, 0.05, 14), s * 0.3, 0.27, 0.4, HP), SIL)]), dye(at(rbox(0.7, 0.03, 0.05, 0.012, 1), 0, 0.665, 0.405), SIL), dye(at(rbox(0.7, 0.03, 0.05, 0.012, 1), 0, 0.395, 0.405), SIL), ...[-1, 1].flatMap((s) => [dye(at(tor(0.1, 0.016, 28), s * 1.175, 0.5, 0, 0, HP), SIL), dye(at(cyl(0.05, 0.05, 20), s * 1.17, 0.5, 0, 0, 0, HP), SIL), ...[-1, 1].flatMap((z) => [-1, 1].map((q) => dye(at(cyl(0.02, 0.02, 6), s * 0.72 + q * 0.33, 0.51 + z * 0.25, 0.392, HP), SIL)))]));
  put(g, matte, ...[-1, 1].flatMap((s) => [-1, 1].flatMap((z) => [0, 1, 2, 3].map((i) => dye(at(rbox(0.016, 0.2 - i * 0.02, 0.022, 0.006, 1), s * 1.158, 0.46, z * (0.17 + i * 0.045), 0, 0, s * 0.13), BLK)))));
  put(g, matte, ...[0, 1].map((i) => at(print(new THREE.CircleGeometry(0.265, 48), [i * 256, 0, 256, 256], 0.53, 0.53), i ? 0.72 : -0.72, 0.51, 0.398)), at(decal(0.5, 0.118, [512, 724, 512, 120]), 0, 0.275, 0.3955));
  const hands = [-1, 1].map((s) => { const p = k.group(s * 0.72, 0.51, 0.415, g); put(p, gloss, dye(at(rbox(0.018, 0.25, 0.014, 0.006, 1), 0, 0.08, 0), s < 0 ? '#ff6b5e' : '#e0392c', 1), dye(at(cyl(0.035, 0.03, 18), 0, 0, 0, HP), s < 0 ? WHT : BLK)); return p; });
  // four drums that roll to the rating
  const face = (r, w) => { const q = new THREE.CylinderGeometry(r, r, w, 40, 1, true).rotateZ(HP), p = q.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const v = q.attributes.uv.getX(i); u[i * 2] = (512 + (p.getX(i) / w + 0.5) * 64) / S; u[i * 2 + 1] = 1 - ((1 - v) * 640) / S; } q.setAttribute('uv', new THREE.BufferAttribute(u, 2)); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); return q; };
  const drums = [0, 1, 2, 3].map(() => put(g, matte, face(0.2, 0.15), ...[-1, 1].map((s) => dye(at(cyl(0.2, 0.004, 32), s * 0.075, 0, 0, 0, 0, HP), BLK)))); drums.forEach((d, i) => d.position.set(-0.24 + i * 0.16, 0.53, 0.235));
  // the pair: one rounded square cut corner to corner, each half on a plunger
  const R = 0.72, HALF = [[-R, -R + 0.04, 0.2], [-R, R, 0.34], [R - 0.04, R, 0.2]], inset = [[-R + 0.12, -R + 0.42, 0.1], [-R + 0.12, R - 0.12, 0.24], [R - 0.42, R - 0.12, 0.1]];
  const pair = [0, 1].map((i) => {
    const p = k.group(0, 1.66, 0, g), s = i ? -1 : 1, turn = i ? Math.PI : 0, tone = i ? WHT : BLK;
    put(p, gloss, dye(at(slab(poly(HALF), 0.46, 0.1, 7, 14), 0, 0, 0, 0, 0, turn), tone, i ? 0.82 : 0.75), ...[1, -1].map((z) => dye(at(slab(poly(inset), 0.05, 0.02, 3, 12), 0, 0, z * 0.225, 0, 0, turn), i ? '#ffffff' : '#26242f')));
    put(p, matte, ...[1, -1].map((z) => at(decal(0.36, 0.36, [584 + i * 220, 504, 212, 212]), -s * 0.36, s * 0.34, z * 0.252, 0, z > 0 ? 0 : Math.PI)));
    put(p, steel, dye(at(cyl(0.065, 0.62, 20), -s * 0.56, i ? -0.92 : -0.72, 0), SIL), ...[1, -1].flatMap((z) => [[-R + 0.2, R - 0.56], [R - 0.56, R - 0.2]].map(([x, y]) => dye(at(cyl(0.022, 0.02, 6), x * s, y * s, z * 0.246, HP), i ? '#a9a7a0' : '#6d6a7a')))); return p;
  });
  // the light in the cut
  const cut = k.group(0, 1.66, 0, g), spark = k.mesh(at(rbox(1.62, 0.05, 0.26, 0.02, 2), 0, 0, 0, 0, 0, Math.PI / 4), glow, 0, 0, 0, cut); spark.castShadow = false;
  // the ranked options, in a rack at the side; now and then two change places
  const rack = k.group(1.44, 0.24, -0.1, g); rack.rotation.y = -0.32; put(rack, steel, ...[-0.38, 0.42].map((x) => dye(at(cyl(0.022, 1.72, 12), x, 0.76, -0.06), SIL)), dye(at(rbox(1.0, 0.05, 0.3, 0.02, 2), 0.02, -0.02, 0), SIL)); put(rack, gloss, ...[-0.38, 0.42].map((x) => dye(at(ball(0.042, 14), x, 1.64, -0.06), '#8b78ff')));
  const bars = ROW.map((_, i) => { const p = k.group(0, 0, 0, rack); put(p, gloss, dye(rbox(1.0, 0.235, 0.1, 0.05, 3), HUE[i], 0.8), at(decal(0.94, 0.185, [12, 266 + i * 74, 488, 64]), 0, 0, 0.0515), at(decal(0.94, 0.185, [12, 266 + i * 74, 488, 64]), 0, 0, -0.0515, 0, Math.PI)); return p; });
  // behind: sixteen tools as keys, with a light that runs over them, and the roll of votes
  put(g, gloss, dye(at(rbox(1.56, 0.56, 0.05, 0.04, 2), 0.2, 0.5, -0.4), DEEP)); const pads = Array.from({ length: 16 }, (_, i) => { const x = 0.2 + 0.56 - (i % 4) * 0.373, y = 0.68 - Math.floor(i / 4) * 0.125; return [x, y]; });
  put(g, matte, ...pads.flatMap(([x, y], i) => [dye(at(rbox(0.35, 0.108, 0.05, 0.018, 1), x, y, -0.425), '#2b2648'), at(decal(0.335, 0.0885, [584 + (i % 2) * 220, Math.floor(i / 2) * 62, 212, 56]), x, y, -0.4508, 0, Math.PI)])); const lamp = put(g, lit, ...[0, 1].flatMap((i) => [dye(at(rbox(0.36, 0.01, 0.012, 0.004, 1), 0, i ? 0.057 : -0.057, 0), '#8fb0ff', 1), dye(at(rbox(0.01, 0.12, 0.012, 0.004, 1), i ? 0.18 : -0.18, 0, 0), '#8fb0ff', 1)]));
  const strip = new THREE.PlaneGeometry(0.5, 1.3, 1, 36), sp = strip.attributes.position; print(strip, [0, 644, 504, 368], 0.5, 1.3); for (let i = 0; i < sp.count; i++) { const v = (0.65 - sp.getY(i)) / 1.3, q = v * 2.2; sp.setXYZ(i, sp.getX(i), 0.5 - Math.min(q, 1.15) * 0.42 + (q > 1.15 ? -Math.sin((q - 1.15) * 1.5) * 0.02 : 0), 0.06 + 0.16 * Math.sin(Math.min(q, 1.15) * 1.36) + Math.max(0, q - 1.15) * 0.34); } strip.computeVertexNormals();
  const roll = k.group(-0.98, 0.0, -0.4, g); roll.rotation.y = Math.PI; k.mesh(strip, skin(k.mat('#ffffff', { ...on, rough: 0.8, side: THREE.DoubleSide })), 0, 0, 0.02, roll); put(roll, gloss, dye(at(rbox(0.6, 0.2, 0.2, 0.06, 3), 0, 0.56, 0.04), DEEP)); put(roll, steel, dye(at(rbox(0.54, 0.02, 0.03, 0.006, 1), 0, 0.475, 0.14), SIL)); const reel = put(roll, matte, dye(at(cyl(0.13, 0.48, 32), 0, 0, 0, 0, 0, HP), '#f4efe0', 1), dye(at(cyl(0.03, 0.56, 12), 0, 0, 0, 0, 0, HP), BLK)); reel.position.set(0, 0.72, 0.03);
  put(g, matte, dye(tube([[1.12, 0.3, -0.38], [1.3, 0.12, -0.6], [1.0, 0.04, -0.78], [0.6, 0.04, -0.72], [0.3, 0.14, -0.55], [0.3, 0.3, -0.42]], 0.02, 40), BLK));
  return { g, tick(t, a) {
    // a vote every beat and a half, to one side and then the other
    const n = Math.floor(t / 1.5), f = t / 1.5 - n, hit = sm(0, 0.12, f) * sm(0.75, 0.3, f), side = n % 2, j = a.hurt * Math.sin(t * 60), wide = a.charge * 0.13 + a.hurt * 0.05, snap = a.strike;
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, d = side === i ? hit * (1 - a.charge) : 0, o = 0.028 + wide - snap * 0.02; pair[i].position.set(s * o + j * 0.02 * s, 1.66 - s * o - d * 0.085 + a.charge * 0.03, snap * (i ? 0.42 : 0.3)); pair[i].rotation.set(snap * 0.18 + a.go * 0.08, a.charge * s * 0.22 - snap * s * 0.14, Math.sin(t * 1.1) * 0.008 + s * d * 0.03 + j * 0.05 * s); hands[i].rotation.z = 2.356 - (side === i ? hit : sm(0.9, 0.2, f) * 0.35) * 2.3 - a.charge * 2.2 + Math.sin(t * 9 + i) * 0.02 + a.hurt * Math.sin(t * 40 + i * 2) * 0.7; }
    glow.emissiveIntensity = 0.9 + hit * 0.5 + a.charge * 2.2 - a.hurt * 0.6; cut.scale.set(1, 1, 1 + a.charge * 0.5); spark.scale.setScalar(1 + a.charge * 0.06);
    // the drums: 1000 and up by sixteen, back again; a wind-up spins them all
    const e = Math.floor(t / 3), w = sm(0, 0.3, t / 3 - e), from = 1000 + ((e * 16) % 128), v = from + 16 * w; let p = 1; for (let i = 3; i >= 0; i--) { const q = v / p, whole = Math.floor(q), z = whole + (i === 3 ? q - whole : sm(0.9, 1, q - whole)); drums[i].rotation.x = -(z / 10) * TAU + ZERO + a.charge * (6 + i * 3) + a.hurt * Math.sin(t * 30 + i) * 0.3; p *= 10; }
    // options trade places
    const m = Math.floor(t / 4), x = sm(0.7, 0.95, t / 4 - m), up = m % 4; for (let i = 0; i < 5; i++) { const slot = i + (i === up ? x : i === up + 1 ? -x : 0); bars[i].position.set(a.charge * (i % 2 ? 0.1 : -0.04) + a.hurt * (i % 2 ? 0.08 : -0.08), 1.42 - slot * 0.29, 0.02 + (i === up ? 1 : i === up + 1 ? -0.4 : 0) * Math.sin(x * Math.PI) * 0.16 + snap * 0.2); bars[i].rotation.z = j * 0.05 * (i % 2 ? 1 : -1); }
    const [px, py] = pads[Math.floor(t * (3 + a.charge * 9)) % 16]; lamp.position.set(px, py, -0.452); reel.rotation.x = t * 0.6 + a.charge * 6;
  } };
}
