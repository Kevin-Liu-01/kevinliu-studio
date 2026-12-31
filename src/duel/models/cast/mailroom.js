// The sorting office as a mech: the paper-white tower is its chest and stern head, two bins of post ride its shoulders, belts turn
// in its forearms and its claws close. Two small pipes of arms work below them, one with the cancelling stamp, one with a letter,
// and the mail streams off its back as wings.
import { THREE, TAU, rng, rbox as round, cyl, poly, slab, limb } from '../kit.js';
import { suit, reach, blend } from '../joints.js';

const HI = Math.PI / 2, rbox = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ d, r = 0.05, s = 2) => round(w, h, d, r, s);
const Q = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4();

const MAG = '#d61fb2', PAPER = '#f5f3f8', INK = '#1c1921', DARK = '#0c0a0f', STEEL = '#cfccd8', MONO = '700 {}px ui-monospace, "SF Mono", Menlo, monospace', BINS = ['WORK', 'RECEIPTS', 'PROMOS', 'SOCIAL', 'TRASH'];

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), all = k.group(0, 0, 0, g), R = rng(7);
  const W = suit(k, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; const mono = (/** @type {number} */ n) => { c.font = MONO.replace('{}', String(n)); };
    BINS.forEach((s, i) => { const y = i * 96; c.fillStyle = MAG; c.fillRect(0, y, 420, 96); c.strokeStyle = INK; c.lineWidth = 7; c.strokeRect(4, y + 4, 412, 88); c.fillStyle = '#ffffff'; mono(70); c.fillText(s, 210, y + 52); });
    c.fillStyle = PAPER; c.fillRect(440, 0, 584, 200); c.fillStyle = INK; mono(112); c.fillText('MAILROOM', 732, 86); c.fillStyle = MAG; c.fillRect(490, 158, 484, 16);
    // the postmark, for the hammer's face and its back
    c.fillStyle = MAG; c.fillRect(440, 210, 300, 300); c.strokeStyle = PAPER; c.fillStyle = PAPER; c.lineWidth = 13; for (const r of [132, 78]) { c.beginPath(); c.arc(590, 360, r, 0, TAU); c.stroke(); } for (let i = 0; i < 24; i++) { c.save(); c.translate(590, 360); c.rotate((i / 24) * TAU); c.fillRect(-4, -120, 8, 26); c.restore(); } c.fillRect(580, 312, 20, 96); c.fillRect(542, 350, 96, 20);
    // the rules on the back
    c.fillStyle = PAPER; c.fillRect(0, 590, 420, 330); c.fillStyle = INK; c.textAlign = 'left'; mono(46); c.fillText('RULES', 26, 634); c.fillRect(26, 664, 368, 6); [['github', 'CODE'], ['invoice', 'MONEY'], ['list', 'LATER'], ['codes', 'TRASH']].forEach(([a = '', b = ''], i) => { const y = 704 + i * 54; mono(30); c.fillStyle = INK; c.fillText(a, 26, y); c.fillStyle = MAG; c.fillRect(196, y - 20, 200, 40); c.fillStyle = '#ffffff'; mono(27); c.fillText(b, 216, y + 1); });
    // hazard tape
    c.fillStyle = INK; c.fillRect(0, 490, 420, 90); c.fillStyle = PAPER; for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(i * 40, 580); c.lineTo(i * 40 + 20, 580); c.lineTo(i * 40 + 62, 490); c.lineTo(i * 40 + 42, 490); c.fill(); }
    // a letter's front: flap, stamp and address
    c.fillStyle = '#ffffff'; c.fillRect(760, 210, 264, 180); c.fillStyle = MAG; c.beginPath(); c.moveTo(764, 214); c.lineTo(1020, 214); c.lineTo(892, 318); c.fill(); c.strokeStyle = '#b9b3c4'; c.lineWidth = 5; c.beginPath(); c.moveTo(764, 388); c.lineTo(860, 296); c.moveTo(1020, 388); c.lineTo(924, 296); c.stroke();
    // the claw belt
    c.fillStyle = '#17141b'; c.fillRect(440, 520, 200, 400); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f2936' : '#24202a'; c.fillRect(440, 520 + i * 40, 200, 34); c.fillStyle = '#57505f'; c.fillRect(440, 520 + i * 40, 200, 4); }
  }, { hot: '#ff3cc8', lamp: '#ff9be6', go: '#5dffb0' }), LAB = (/** @type {number} */ i) => [0, i * 96, 420, 96], NAME = [440, 0, 584, 200], MARK = [440, 210, 300, 300], TAPE = [0, 490, 420, 90], NOTE = [0, 590, 420, 330], POST = [760, 210, 264, 180], BELT = [440, 520, 200, 400];

  // ---- the chest: the lower half of the tower, its hatch the furnace the mail goes through
  const body = k.group(0, 1.08, 0, all), b = W.part();
  b.add(rbox(0.66, 0.26, 0.5, 0.06), INK, 'matte', 0, -0.02, 0).add(rbox(0.36, 0.3, 0.58, 0.05), PAPER, 'paint', 0, -0.06, 0).add(rbox(0.2, 0.22, 0.6, 0.04), MAG, 'paint', 0, -0.1, 0).add(cyl(0.13, 0.86, 20), STEEL, 'steel', 0, -0.06, 0, 0, 0, HI);
  for (let i = 0; i < 4; i++) b.add(cyl(0.27 + i * 0.018, 0.05, 24), i % 2 ? INK : STEEL, i % 2 ? 'matte' : 'steel', 0, 0.13 + i * 0.05, 0);
  b.add(rbox(1.14, 0.8, 0.84, 0.07), PAPER, 'paint', 0, 0.74, 0).add(rbox(1.2, 0.09, 0.9, 0.03), INK, 'matte', 0, 0.36, 0).add(rbox(0.94, 0.12, 0.7, 0.04), PAPER, 'paint', 0, 0.28, 0).add(rbox(1.08, 0.09, 0.8, 0.03), INK, 'matte', 0, 1.16, 0);
  b.add(rbox(0.72, 0.5, 0.08, 0.06), INK, 'matte', 0, 0.76, 0.42).add(rbox(0.6, 0.38, 0.04, 0.03), '#000000', 'hot', 0, 0.76, 0.45); for (let i = 0; i < 5; i++) b.add(rbox(0.045, 0.4, 0.05, 0.015, 1), INK, 'gloss', -0.24 + i * 0.12, 0.76, 0.475); b.add(rbox(0.8, 0.07, 0.12, 0.025), MAG, 'paint', 0, 1.04, 0.45).add(rbox(0.8, 0.07, 0.12, 0.025), MAG, 'paint', 0, 0.48, 0.45);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.add(rbox(0.03, 0.035, 0.44, 0.01, 1), INK, 'matte', s * 0.572, 0.48 + i * 0.075, 0); for (const y of [0.46, 1.04]) b.add(cyl(0.025, 0.03, 8), STEEL, 'steel', s * 0.48, y, 0.425, HI); b.add(cyl(0.2, 0.34, 20), INK, 'matte', s * 0.62, 0.92, 0, 0, 0, HI).add(cyl(0.16, 0.4, 20), STEEL, 'steel', s * 0.66, 0.92, 0, 0, 0, HI).add(cyl(0.085, 0.2, 14), STEEL, 'steel', s * 0.58, 0.5, 0.24, 0, 0, HI); }
  // behind: the door with the rules on it, the ladder, and the two pipes the wings leave by
  b.add(rbox(0.56, 0.66, 0.06, 0.03), INK, 'matte', 0, 0.74, -0.42).add(rbox(0.5, 0.6, 0.05, 0.03), MAG, 'paint', 0, 0.74, -0.44).print(NOTE, 0.44, 0.346, 0, 0.84, -0.4665, 0, Math.PI).add(rbox(0.16, 0.05, 0.05, 0.02), STEEL, 'steel', 0.12, 0.54, -0.48);
  for (const s of [-1, 1]) { b.add(limb([[s * 0.4, 0.5, -0.38], [s * 0.46, 0.62, -0.62], [s * 0.46, 0.98, -0.7], [s * 0.56, 1.26, -0.72]], [0.095, 0.095, 0.1, 0.115], 20, 14), PAPER, 'gloss').add(cyl(0.15, 0.11, 18, 0.2), MAG, 'paint', s * 0.585, 1.31, -0.72, 0, 0, -s * 0.5).add(cyl(0.14, 0.12, 18), '#000000', 'hot', s * 0.59, 1.325, -0.72, 0, 0, -s * 0.5); for (const [x, y, z, r] of [[0.455, 0.62, -0.61, -0.8], [0.46, 0.86, -0.69, 0]]) b.add(cyl(0.1, 0.06, 16), INK, 'matte', s * (x ?? 0), y, z, r); }
  // shoulder bins, tipped outward, full of post
  for (const s of [-1, 1]) {
    const x = s * 0.92, y = 1.08, rz = -s * 0.24, at = (/** @type {number} */ dx, /** @type {number} */ dy) => [x + dx * Math.cos(rz) - dy * Math.sin(rz), y + dx * Math.sin(rz) + dy * Math.cos(rz)], put = (/** @type {any} */ q, /** @type {string} */ c, /** @type {string} */ f, dx = 0, dy = 0, z = 0) => { const [u, v] = at(dx, dy); b.add(q, c, f, u, v, z, 0, 0, rz); };
    put(rbox(0.6, 0.06, 0.66, 0.02), INK, 'matte', 0, 0); for (const q of [-1, 1]) { put(rbox(0.05, 0.46, 0.66, 0.018), INK, 'matte', q * 0.29, 0.22); put(rbox(0.62, 0.46, 0.05, 0.018), INK, 'matte', 0, 0.22, q * 0.31); put(rbox(0.66, 0.05, 0.05, 0.02), PAPER, 'paint', 0, 0.45, q * 0.32); put(rbox(0.05, 0.05, 0.68, 0.02), PAPER, 'paint', q * 0.31, 0.45, 0); }
    const [lx, ly] = at(0, 0.22), i = s > 0 ? 3 : 4; b.print(LAB(i), 0.54, 0.2, lx, ly, 0.337, 0, 0, rz).print(LAB(i), 0.54, 0.2, lx, ly, -0.337, 0, Math.PI, -rz); const [ox, oy] = at(s * 0.317, 0.22); b.print(LAB(i), 0.54, 0.2, ox, oy, 0, 0, s * HI, 0);
    for (let n = 0; n < 5; n++) { const [ex, ey] = at((R() - 0.5) * 0.14, 0.45 + R() * 0.09), z = -0.22 + n * 0.11, r = rz + (R() - 0.5) * 0.5; b.add(rbox(0.42, 0.29, 0.03, 0.01, 1), '#ffffff', 'matte', ex, ey, z, -0.15, 0, r).print(POST, 0.42, 0.286, ex, ey, z + 0.017, -0.15, 0, r); }
  }
  b.seal(body);

  // ---- the head: nine panes under a heavy roof, two of them eyes, and the slot it speaks from
  const head = k.group(0, 1.22, 0.1, body), h = W.part(); h.add(cyl(0.2, 0.16, 18), INK, 'matte', 0, 0.0, -0.05).add(rbox(0.96, 0.7, 0.8, 0.06), PAPER, 'paint', 0, 0.4, 0).add(rbox(0.84, 0.6, 0.06, 0.03), INK, 'matte', 0, 0.42, 0.39);
  for (let i = 0; i < 3; i++) h.add(rbox(0.245, 0.11, 0.04, 0.015, 1), '#ffffff', 'paint', -0.265 + i * 0.265, 0.645, 0.425); for (const s of [-1, 1]) h.add(rbox(0.265, 0.25, 0.03, 0.015, 1), DARK, 'gloss', s * 0.265, 0.445, 0.42); h.add(rbox(0.235, 0.25, 0.04, 0.015, 1), MAG, 'paint', 0, 0.445, 0.425).add(slab(poly([[-0.09, 0.07], [0.09, 0.07], [0, -0.04]]), 0.02, 0.004, 1), '#ffffff', 'paint', 0, 0.44, 0.452);
  h.add(rbox(0.775, 0.14, 0.04, 0.02), STEEL, 'steel', 0, 0.225, 0.425).add(rbox(0.66, 0.055, 0.03, 0.012, 1), DARK, 'matte', 0, 0.225, 0.44); for (let i = 0; i < 6; i++) h.add(rbox(0.018, 0.06, 0.02, 0.005, 1), STEEL, 'steel', -0.25 + i * 0.1, 0.225, 0.452);
  h.add(rbox(1.2, 0.12, 1.04, 0.045), PAPER, 'paint', 0, 0.86, 0.03, 0.06).add(rbox(1.06, 0.05, 0.9, 0.015, 1), '#000000', 'lamp', 0, 0.775, 0).add(slab(poly([[-0.62, 0.09], [-0.52, -0.02], [-0.1, -0.09], [0.1, -0.09], [0.52, -0.02], [0.62, 0.09]]), 0.1, 0.02, 2), INK, 'paint', 0, 0.79, 0.52, 0.1).add(rbox(0.5, 0.05, 0.62, 0.015), MAG, 'paint', 0, 0.94, 0.02, 0.06);
  h.add(rbox(0.12, 0.3, 0.42, 0.03), INK, 'matte', 0.5, 0.42, -0.02).add(rbox(0.12, 0.3, 0.42, 0.03), INK, 'matte', -0.5, 0.42, -0.02).add(cyl(0.012, 0.52, 8), STEEL, 'steel', -0.42, 1.14, -0.34).add(new THREE.SphereGeometry(0.045, 12, 8), '#000000', 'hot', -0.42, 1.42, -0.34); h.print(NAME, 0.86, 0.295, 0, 0.55, -0.403, 0, Math.PI); for (let i = 0; i < 3; i++) h.add(rbox(0.7, 0.045, 0.03, 0.01, 1), INK, 'matte', 0, 0.16 + i * 0.09, -0.4);
  h.seal(head); const eyes = k.group(0, 0.43, 0.442, head); { const e = W.part(); for (const s of [-1, 1]) e.add(slab(poly((s > 0 ? [[-0.115, 0], [0.115, 0.115], [0.115, -0.06], [-0.08, -0.08]] : [[-0.115, 0.115], [0.115, 0], [0.08, -0.08], [-0.115, -0.06]])), 0.02, 0.004, 1), '#000000', 'hot', s * 0.265, 0, 0); e.seal(eyes); }
  const flag = k.group(0.56, 0.4, -0.05, head); { const f = W.part(); f.add(cyl(0.05, 0.05, 14), STEEL, 'steel', 0, 0, 0, 0, 0, HI).add(rbox(0.035, 0.52, 0.055, 0.012, 1), MAG, 'paint', 0.02, 0.24, 0).add(rbox(0.04, 0.18, 0.3, 0.02), MAG, 'paint', 0.02, 0.44, 0.13); f.seal(flag); }

  // ---- the great arms: a striped pipe, a belt in a frame, and a claw that shuts
  const hook = (/** @type {number} */ s) => slab(poly([[-0.075, 0.02, 0.03], [0.075, 0.02, 0.03], [0.13, -0.17, 0.05], [0.07, -0.36, 0.05], [-0.1, -0.47], [-0.035, -0.31, 0.05], [-0.01, -0.18, 0.05]].map(([x = 0, y = 0, r = 0]) => [x * s, y, r])), 0.12, 0.03, 3, 8);
  const arms = [1, -1].map((s) => {
    const up = k.group(s * 0.86, 0.92, 0, body), low = k.group(0, -0.62, 0, up), hand = k.group(0, -0.62, 0, low); hand.scale.setScalar(1.22); const u = W.part(), f = W.part(), p = W.part();
    u.add(new THREE.SphereGeometry(0.19, 20, 14), STEEL, 'steel').add(cyl(0.115, 0.5, 18), PAPER, 'gloss', 0, -0.32, 0); for (let i = 0; i < 3; i++) u.add(cyl(0.128, 0.05, 18), INK, 'matte', 0, -0.2 - i * 0.13, 0); u.add(cyl(0.15, 0.34, 6), MAG, 'paint', 0, -0.62, 0, 0, 0, HI).add(cyl(0.08, 0.4, 14), STEEL, 'steel', 0, -0.62, 0, 0, 0, HI); for (const q of [-1, 1]) u.add(limb([[q * 0.1, -0.12, -0.1], [q * 0.15, -0.34, -0.16], [q * 0.1, -0.56, -0.08]], [0.022, 0.022, 0.022], 12, 6), INK, 'gloss');
    f.add(rbox(0.26, 0.6, 0.3, 0.12), '#17141b', 'matte', 0, -0.3, 0).print(BELT, 0.2, 0.42, 0, -0.3, 0.152).print(BELT, 0.2, 0.42, 0, -0.3, -0.152, 0, Math.PI); for (const q of [-1, 1]) { f.add(rbox(0.06, 0.64, 0.4, 0.03), PAPER, 'paint', q * 0.155, -0.3, 0).add(rbox(0.03, 0.36, 0.16, 0.012, 1), MAG, 'paint', q * 0.185, -0.28, 0); for (const y of [-0.08, -0.52]) f.add(cyl(0.05, 0.03, 12), STEEL, 'steel', q * 0.19, y, 0, 0, 0, HI); } f.add(cyl(0.1, 0.12, 16), STEEL, 'steel', 0, -0.62, 0);
    p.add(rbox(0.32, 0.2, 0.32, 0.06), INK, 'matte', 0, -0.06, 0).add(rbox(0.36, 0.08, 0.36, 0.03), PAPER, 'paint', 0, -0.02, 0).add(cyl(0.09, 0.03, 18), '#000000', 'hot', 0, -0.165, 0); p.seal(hand); u.seal(up); f.seal(low);
    const jaw = [1, -1].map((q) => { const j = k.group(0, -0.14, q * 0.13, hand), w = W.part(); for (const x of q > 0 ? [-0.12, 0.12] : [0]) w.add(cyl(0.05, q > 0 ? 0.1 : 0.14, 12), STEEL, 'steel', x, 0, 0, 0, 0, HI).add(hook(q), MAG, 'paint', x, 0, 0, 0, -HI, 0); w.seal(j); return j; });
    return { s, up, low, hand, jaw };
  });

  // ---- the small arms: thin pipe, the stamp gripped in one, a letter in the other
  const minor = [1, -1].map((s) => {
    const up = k.group(s * 0.66, 0.5, 0.24, body), low = k.group(0, -0.42, 0, up), hand = k.group(0, -0.4, 0, low), u = W.part(), f = W.part(), p = W.part();
    u.add(new THREE.SphereGeometry(0.085, 14, 10), STEEL, 'steel').add(cyl(0.05, 0.4, 12), PAPER, 'gloss', 0, -0.2, 0).add(cyl(0.06, 0.05, 12), INK, 'matte', 0, -0.2, 0).seal(up); f.add(new THREE.SphereGeometry(0.075, 14, 10), MAG, 'paint').add(cyl(0.045, 0.34, 12), PAPER, 'gloss', 0, -0.2, 0).add(cyl(0.056, 0.05, 12), INK, 'matte', 0, -0.26, 0).seal(low);
    p.add(rbox(0.11, 0.08, 0.11, 0.03), INK, 'matte', 0, -0.02, 0); // the grip runs along x, through the ring the fingers make
    const curl = (/** @type {number} */ q, /** @type {number} */ x) => p.add(limb([[x, -0.03, q * 0.05], [x, -0.09, q * 0.1], [x, -0.16, q * 0.085], [x, -0.2, q * 0.02]], [0.03, 0.03, 0.027, 0.014], 12, 8), STEEL, 'steel');
    if (s < 0) { curl(1, -0.035); curl(1, 0.035); curl(-1, 0); p.add(cyl(0.045, 0.94, 14), '#5b3a22', 'paint', 0.16, -0.115, 0, 0, 0, HI).add(cyl(0.055, 0.1, 14), INK, 'matte', -0.28, -0.115, 0, 0, 0, HI).add(cyl(0.15, 0.13, 24), STEEL, 'steel', 0.58, -0.115, 0).add(cyl(0.21, 0.13, 28), MAG, 'paint', 0.58, -0.22, 0).add(cyl(0.225, 0.05, 28), INK, 'matte', 0.58, -0.17, 0).add(cyl(0.12, 0.16, 20), INK, 'matte', 0.58, 0.02, 0).print(MARK, 0.29, 0.29, 0.58, -0.2865, 0, HI); }
    else { curl(1, 0); curl(-1, -0.03); curl(-1, 0.03); p.add(rbox(0.46, 0.31, 0.03, 0.01, 1), '#ffffff', 'matte', 0, -0.3, 0).print(POST, 0.45, 0.3, 0, -0.3, 0.017, 0, 0, Math.PI).print(POST, 0.45, 0.3, 0, -0.3, -0.017, 0, Math.PI, Math.PI); }
    p.seal(hand); return { s, up, low, hand };
  });

  // ---- the legs: pistons, armour cut from the bins, feet like parcels strapped down
  const legs = [1, -1].map((s) => {
    const up = k.group(s * 0.34, 1.02, 0, all), low = k.group(0, -0.5, 0, up), foot = k.group(0, -0.5, 0, low), u = W.part(), f = W.part(), p = W.part(), i = s > 0 ? 0 : 1;
    u.add(new THREE.SphereGeometry(0.17, 18, 12), STEEL, 'steel').add(cyl(0.1, 0.44, 16), STEEL, 'satin', 0, -0.25, 0).add(rbox(0.36, 0.38, 0.4, 0.05), INK, 'matte', s * 0.03, -0.24, 0.02).add(rbox(0.4, 0.05, 0.44, 0.02), PAPER, 'paint', s * 0.03, -0.06, 0.02).add(rbox(0.4, 0.05, 0.44, 0.02), PAPER, 'paint', s * 0.03, -0.42, 0.02).print(LAB(i), 0.34, 0.14, s * 0.03, -0.24, 0.2215).print(LAB(i), 0.34, 0.14, s * 0.2115, -0.24, 0.02, 0, s * HI, 0).print(LAB(i), 0.34, 0.14, s * 0.03, -0.24, -0.1815, 0, Math.PI, 0).seal(up);
    f.add(cyl(0.13, 0.36, 6), MAG, 'paint', 0, 0, 0, 0, 0, HI).add(cyl(0.07, 0.42, 14), STEEL, 'steel', 0, 0, 0, 0, 0, HI).add(cyl(0.085, 0.46, 14), STEEL, 'steel', 0, -0.26, 0).add(rbox(0.3, 0.4, 0.14, 0.05), PAPER, 'paint', 0, -0.27, 0.12, -0.08).add(rbox(0.12, 0.42, 0.05, 0.02), MAG, 'paint', 0, -0.27, 0.185, -0.08).add(rbox(0.26, 0.3, 0.12, 0.04), INK, 'matte', 0, -0.26, -0.11).add(rbox(0.22, 0.16, 0.12, 0.05), PAPER, 'paint', 0, 0.02, 0.17, -0.3).seal(low);
    p.add(new THREE.SphereGeometry(0.1, 14, 10), STEEL, 'steel').add(rbox(0.42, 0.17, 0.66, 0.05), PAPER, 'paint', 0, -0.02, 0.1).add(rbox(0.46, 0.07, 0.72, 0.025), INK, 'matte', 0, -0.085, 0.1).add(rbox(0.1, 0.18, 0.67, 0.02), MAG, 'paint', 0, -0.016, 0.1).print(TAPE, 0.4, 0.075, 0, -0.01, 0.434); for (const q of [-1, 1]) p.add(rbox(0.13, 0.13, 0.2, 0.04), INK, 'matte', q * 0.13, -0.05, 0.45, 0.25); p.seal(foot);
    return { s, up, low, foot };
  });

  // ---- the wings: letters on three streams a side, each leaving the pipe and blowing out along its own feather line
  const ROW = 3, LONG = 9, N = ROW * LONG * 2, lt = W.part(); lt.add(rbox(0.46, 0.315, 0.03, 0.012, 1), '#ffffff', 'matte').add(slab(poly([[-0.216, 0.148], [0.216, 0.148], [0, -0.03]]), 0.042, 0.005, 1, 2), MAG, 'paint').add(rbox(0.466, 0.016, 0.034, 0.004, 1), '#3a3442', 'matte', 0, -0.155, 0);
  const wing = new THREE.InstancedMesh(lt.geo(), W.m, N), V = new THREE.Vector3(), SC = new THREE.Vector3(); wing.castShadow = true; wing.frustumCulled = false; body.add(wing); let run = 0, last = 0; const v3 = [0, 0, 0], r3 = [0, 0, 0], foot = [0, 0, 0];

  return { g, tick(t, a) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; run += dt * (0.07 + a.charge * 0.35 + a.strike * 0.5 + Math.abs(a.go) * 0.25); const br = Math.sin(t * 2), sh = a.hurt * Math.sin(t * 46), go = Math.max(0, a.go);
    body.position.set(sh * 0.04 - 0.05, 1.05 + br * 0.014 - a.charge * 0.13 - a.strike * 0.06 - a.hurt * 0.05 + go * Math.abs(Math.sin(t * 15)) * 0.06, -a.charge * 0.16 + a.strike * 0.42 - a.hurt * 0.16); body.rotation.set(0.1 - a.charge * 0.18 + a.strike * 0.3 - a.hurt * 0.34 + go * 0.2, 0.16 - a.charge * 0.55 + a.strike * 0.75, -0.04 + sh * 0.05);
    head.rotation.set(-0.02 + br * 0.015 + a.charge * 0.12 - a.strike * 0.12 + a.hurt * 0.3, -0.1 + Math.sin(t * 0.7) * 0.12 * (1 - a.charge) + a.charge * 0.45 - a.strike * 0.5, sh * 0.08); eyes.scale.y = Math.sin(t * 1.9) > 0.985 || a.hurt > 0.3 ? 0.15 : 1 + a.charge * 0.2; W.m.emissiveIntensity = 0.8 + Math.sin(t * 3) * 0.08 + a.charge * 0.75 + a.strike * 0.5; flag.rotation.x = 1.9 - (a.charge + a.strike) * 1.9 + Math.sin(t * 2) * 0.04;
    for (const l of legs) { const f = l.s > 0 ? 1 : 0, w = t * 15 + (f ? 0 : Math.PI); foot[0] = l.s * (0.5 - go * 0.12); foot[1] = 0.12 + go * Math.max(0, Math.cos(w)) * 0.26; foot[2] = (f ? 0.24 : -0.3) * (1 - go) + go * Math.sin(w) * 0.55 + (f ? a.strike * 0.5 : -a.strike * 0.12); l.up.position.set(body.position.x + l.s * 0.34, body.position.y - 0.05, body.position.z); reach(l.up, l.low, 0.5, 0.5, foot, [l.s * 0.35, 0, 1], l.foot, [go * Math.max(0, -Math.sin(w)) * 0.5, l.s * 0.28, 0]); }
    // the right claw is up and open, the left low; it draws the right one back and drives it through
    for (const m of arms) {
      const big = m.s < 0; if (big) { blend(v3, a, [-1.02, 0.98, 0.72], [-1.12, 1.18, -0.42], [-0.3, 0.72, 1.36], [-1.4, 0.6, -0.1]); blend(r3, a, [-2.0, 0.25, 0], [-2.2, 0.2, 0], [-1.52, 0, 0], [-0.5, 0, -0.5]); } else { blend(v3, a, [1.16, 0.14, 0.44], [0.86, 0.5, 0.72], [1.24, 0.3, -0.3], [1.5, 0.75, 0.1]); blend(r3, a, [-0.75, -0.3, 0.25], [-1.5, -0.4, 0.2], [0.2, 0, 0.3], [-0.4, 0, 0.6]); }
      v3[1] = (v3[1] ?? 0) + Math.sin(t * 2 + m.s) * 0.03; v3[2] = (v3[2] ?? 0) + go * Math.sin(t * 15 + (big ? 0 : Math.PI)) * 0.3; reach(m.up, m.low, 0.62, 0.62, v3, [m.s * 0.9, -0.5, -0.5], m.hand, r3); const open = big ? 0.62 + Math.sin(t * 1.6) * 0.06 + a.charge * 0.25 - a.strike * 0.35 : 0.42 + Math.sin(t * 1.3) * 0.08 - a.charge * 0.2; m.jaw[0].rotation.x = -open; m.jaw[1].rotation.x = open;
    }
    for (const m of minor) { if (m.s < 0) { blend(v3, a, [-0.72, 0.2, 0.86], [-0.86, 0.62, 0.66], [-0.5, 0.12, 0.92], [-0.95, 0.5, 0.6]); blend(r3, a, [-1.35, 0.5, 0.15], [-0.7, 0.2, 0.9], [-1.6, 1.1, -0.35], [-1, 0.2, 0.8]); } else { blend(v3, a, [0.56, 0.26, 0.82], [0.5, 0.44, 0.74], [0.8, 0.5, 0.7], [0.9, 0.2, 0.6]); blend(r3, a, [-2.5, -0.35, 0.12], [-2.8, -0.2, 0], [-2.2, 0, -0.3], [-1.6, 0, 0.4]); } v3[1] = (v3[1] ?? 0) + Math.sin(t * 2.6 + m.s * 2) * 0.025; reach(m.up, m.low, 0.42, 0.4, v3, [m.s * 0.8, -0.8, 0], m.hand, r3); }
    const flap = Math.sin(t * 2.1) * 0.07 + go * Math.sin(t * 13) * 0.22 - a.charge * 0.16 + a.strike * 0.2 + a.hurt * 0.3;
    for (let i = 0; i < N; i++) {
      const s = i % 2 ? 1 : -1, r = (i >> 1) % ROW, j = Math.floor(i / 2 / ROW), v = (run + j / LONG + r * 0.04) % 1, ang = [1.32, 0.86, 0.4][r] ?? 0, L = [1.5, 1.72, 1.38][r] ?? 1, q = ang - v * v * 0.5 - flap * (0.4 + v), d = 0.08 + v * L, sc = Math.min(1, v * 6, (1 - v) * 7) * (0.7 + v * 0.75) * (1 + a.charge * 0.12);
      V.set(s * (0.6 + Math.cos(q) * d), 1.32 + Math.sin(q) * d, -0.78 - v * 0.5 - r * 0.07 + Math.sin(t * 3 + v * 5 + r) * 0.035); M.compose(V, Q.setFromEuler(E.set(-0.2 + Math.sin(t * 4 + i) * 0.08, s * (0.25 + v * 0.3), s * (q - 1.15))), SC.setScalar(Math.max(0.001, sc))); wing.setMatrixAt(i, M);
    }
    wing.instanceMatrix.needsUpdate = true;
  } };
}
