// The keeper of the seal: a jade lion sat on the block it stamps with, red paste under the block, a silk cord at its neck
import { THREE, TAU, rbox, cyl, ball, tor, tube, lathe, poly, slab, fuse, sm } from '../kit.js';
import { at, dye, print, decal, pad, sheet } from '../print.js';
import { seal, wear, NAME } from '../../seal.js';

const JADE = '#4a9a7c', DEEP = '#20594b', PALE = '#d3e2c4', RED = '#d0321f', GOLD = '#e9b949', PAPER = '#fbf6ea';
function paint(/** @type {any} */ c) {
  // the face of the seal, struck in red
  c.fillStyle = PAPER; c.fillRect(0, 0, 512, 512); pad(c, 22, 22, 468, 468, 14, '#cc3328'); seal(c, 'doro', 44, 52, 206, 408, PAPER, 1.12); seal(c, 'in', 262, 52, 206, 408, PAPER, 1.12); wear(c, 22, 22, 468, 468, PAPER, 90, 6);
  // the name in eight letters, cut into the back
  c.fillStyle = '#b92a1c'; c.fillRect(512, 0, 512, 288); NAME.forEach((l, i) => seal(c, l, 532 + (i % 4) * 120, 16 + Math.floor(i / 4) * 132, 104, 120, PAPER, 1.7)); wear(c, 512, 0, 512, 288, PAPER, 40, 4);
  // the sides: the same mark in twelve of the thirty styles
  c.fillStyle = PAPER; c.fillRect(512, 288, 512, 352);
  for (let i = 0; i < 12; i++) { const x = 524 + (i % 4) * 124, y = 298 + Math.floor(i / 4) * 114, ink = ['#cc3328', '#d9622b', '#8d2440', '#a8322b'][(i * 3 + 1) % 4] ?? '', cut = i % 3 !== 1, round = i % 4 === 2; c.save(); c.beginPath(); if (round) c.arc(x + 54, y + 52, 50, 0, 7); else c.roundRect(x + 4, y + 2, 100, 100, i % 5 ? 6 : 26); if (cut) { c.fillStyle = ink; c.fill(); } else { c.strokeStyle = ink; c.lineWidth = 7; c.stroke(); } c.restore(); seal(c, i % 2 ? 'in' : (NAME[i % 8] ?? 'S'), x + (round ? 26 : 18), y + (round ? 24 : 15), round ? 56 : 72, round ? 56 : 74, cut ? PAPER : ink, i % 3 === 2 ? 1 : 1.6, 1, i % 4 === 3); }
  // a carved border: the square meander
  c.fillStyle = '#17594a'; c.fillRect(0, 512, 512, 64); c.strokeStyle = '#ecc563'; c.lineWidth = 7; c.lineJoin = 'miter'; for (let i = 0; i < 8; i++) { const x = i * 64 + 6; c.beginPath(); for (const [a, b] of [[0, 54], [0, 10], [48, 10], [48, 44], [18, 44], [18, 26], [32, 26]]) c.lineTo(x + (a ?? 0), 512 + (b ?? 0)); c.stroke(); }
  // an eye: gold about a slit of black
  const e = c.createRadialGradient(128, 704, 10, 128, 704, 120); e.addColorStop(0, '#ffe9a0'); e.addColorStop(0.55, '#f0b42e'); e.addColorStop(0.86, '#8f5310'); e.addColorStop(1, '#2b1808'); c.fillStyle = e; c.fillRect(0, 576, 256, 256); c.fillStyle = '#17100a'; c.beginPath(); c.ellipse(128, 704, 40, 62, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(108, 676, 17, 0, 7); c.fill();
  // brocade for the ball under its paw
  c.fillStyle = '#c92c1d'; c.fillRect(256, 640, 512, 256); c.strokeStyle = '#f2cf6d'; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) for (const r of [30, 19, 8]) { c.lineWidth = 4; c.beginPath(); c.arc(256 + x * 64 + (y % 2) * 32, 672 + y * 56, r, 0, 7); c.stroke(); }
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), on = { vertexColors: true, map }, stone = k.mat('#ffffff', { vertexColors: true, rough: 0.4, coat: 0.3 }), gloss = k.mat('#ffffff', { ...on, rough: 0.24, coat: 0.8 }), matte = k.mat('#ffffff', { ...on, rough: 0.7 }), gold = k.mat('#ffffff', { vertexColors: true, rough: 0.24, metal: 0.66, emissive: '#6e4208', glow: 0.24 }), lit = k.lit('#ffffff', 1.05, on);
  const put = (to, m, ...gs) => k.mesh(fuse(gs), m, 0, 0, 0, to), j = (geo, hex = JADE, foot = 0.72) => dye(geo, hex, foot, 0.17);
  const b = k.group(0, 0, 0, g);
  // the block, paste under it, a carved border at its foot and its shoulder
  put(b, matte, dye(at(rbox(1.98, 0.14, 1.74, 0.05, 3), 0, 0.07, 0), RED, 0.85));
  put(b, stone, j(at(rbox(1.96, 0.94, 1.72, 0.08, 4), 0, 0.6, 0), JADE, 0.7), j(at(rbox(2.06, 0.13, 1.82, 0.05, 3), 0, 0.2, 0), DEEP), j(at(rbox(2.06, 0.14, 1.82, 0.06, 3), 0, 1.08, 0), DEEP), j(at(rbox(1.84, 0.1, 1.6, 0.05, 3), 0, 1.18, 0), PALE));
  put(b, gold, ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [dye(at(rbox(0.13, 0.62, 0.13, 0.05, 3), x * 0.945, 0.64, z * 0.825), GOLD, 0.7), dye(at(ball(0.1, 16), x * 0.98, 0.2, z * 0.86), GOLD)])));
  put(b, gloss, at(decal(0.66, 0.66, [0, 0, 512, 512]), 0, 0.64, 0.876), ...[-1, 1].map((s) => at(decal(0.44, 0.62, [512 + (s > 0 ? 248 : 0), 288, 248, 352]), s * 0.6, 0.64, 0.872)), at(decal(1.18, 0.66, [512, 0, 512, 288]), 0, 0.64, -0.872, 0, Math.PI), ...[-1, 1].map((s) => at(decal(1.02, 0.66, [512, 288, 512, 352]), s * 0.992, 0.64, 0, 0, (s * Math.PI) / 2)));
  put(b, gold, ...[[0, 0.7, 0.876, 0], [0, 1.22, -0.872, Math.PI], [1, 1.06, 0.992, Math.PI / 2], [-1, 1.06, -0.992, -Math.PI / 2]].flatMap(([x = 0, w = 0, d = 0, r = 0]) => [-1, 1].flatMap((q) => [at(dye(rbox(w + 0.05, 0.03, 0.04, 0.012, 2), GOLD, 1), x ? d : 0, 0.64 + q * 0.345, x ? 0 : d, 0, r), x ? at(dye(rbox(0.04, 0.72, 0.03, 0.012, 2), GOLD, 1), d, 0.64, q * (w / 2 + 0.02)) : at(dye(rbox(0.03, 0.72, 0.04, 0.012, 2), GOLD, 1), q * (w / 2 + 0.02), 0.64, d)])));
  put(b, gloss, ...[0, 1, 2, 3].map((i) => at(decal(i % 2 ? 1.7 : 1.94, 0.1, [0, 512, 512, 64]), 0, 1.08, i % 2 ? 1.033 : 0.913).rotateY((i * Math.PI) / 2)));
  // the lion: haunches, a deep chest, curls down its back
  const l = k.group(0, 1.22, 0, b), curl = (x, y, z, r, hex, turn = 1) => [j(at(ball(r, 16), x, y, z), hex, 0.6), j(at(tor(r * 0.52, r * 0.17, 18).rotateY(0), x + x * 0.12, y + r * 0.2, z + Math.sign(z || -1) * r * 0.78, 0, 0, turn), PALE, 0.8)];
  put(l, stone, j(at(ball(0.56, 28).scale(1, 1.08, 1.04), 0, 0.5, -0.28)), j(at(ball(0.46, 26).scale(1, 1.2, 0.9), 0, 0.56, 0.2), '#57b08a'), ...[-1, 1].flatMap((s) => [
    j(at(ball(0.36, 22).scale(0.72, 1, 1.12), s * 0.52, 0.34, -0.26)), j(at(ball(0.2, 18).scale(1, 0.62, 1.5), s * 0.58, 0.12, 0.1), PALE), ...[-1, 0, 1].map((q) => j(at(ball(0.075, 10), s * 0.58 + q * 0.1, 0.09, 0.36), PALE)), j(at(tor(0.17, 0.035, 22), s * 0.79, 0.4, -0.28, 0, Math.PI / 2), DEEP), j(at(tor(0.08, 0.03, 18), s * 0.8, 0.4, -0.28, 0, Math.PI / 2), PALE)]));
  put(l, stone, ...[[0, 0.98, -0.62, 0.21], [-0.24, 0.78, -0.72, 0.18], [0.24, 0.78, -0.72, 0.18], [0, 0.6, -0.82, 0.19], [-0.34, 0.5, -0.7, 0.15], [0.34, 0.5, -0.7, 0.15]].flatMap(([x = 0, y = 0, z = 0, r = 0], i) => curl(x, y, z, r, i % 2 ? '#2b8064' : DEEP, i)));
  // a tail like a flame, three tongues with a curl in each
  const tail = k.group(0, 0.2, -0.94, l); tail.scale.setScalar(1.28); put(tail, stone, ...[[0, 1, 0], [-0.24, 0.74, 0.5], [0.24, 0.74, -0.5]].flatMap(([x = 0, h = 0, r = 0], i) => [at(j(slab(poly([[0, 0, 0.05], [0.17, 0.18, 0.14], [0.15, 0.46, 0.14], [0, 0.86, 0.02], [-0.17, 0.5, 0.16], [-0.17, 0.16, 0.14]]).clone(), 0.17, 0.05, 4, 8).scale(h, h, 1), i ? DEEP : '#3a8b70', 0.62), x, 0.02, i ? 0.03 : -0.05, 0.16, 0, r), j(at(tor(0.085 * h, 0.028, 18), x * 1.35, 0.3 * h, i ? -0.09 : -0.17), PALE)]));
  // its front legs: one planted, one on the ball
  const paw = (s, up) => { const p = k.group(s * 0.33, 0.62, 0.28, l), y = up ? -0.2 : -0.52, z = up ? 0.42 : 0.2; put(p, stone, j(at(tube([[0, 0, 0], [s * 0.05, y * 0.5, z * 0.55], [0, y + 0.06, z]], 0.16, 14), 0, 0, 0)), j(at(ball(0.2, 18).scale(1, 0.7, 1.2), 0, y + 0.02, z + 0.08), PALE), ...[-1, 0, 1].map((q) => j(at(ball(0.08, 10), q * 0.11, y - 0.02, z + 0.27), PALE)), ...curl(s * 0.13, -0.1, 0.02, 0.12, DEEP, s)); put(p, gold, ...[-1, 0, 1].map((q) => dye(at(cyl(0.022, 0.09, 8, 0.004), q * 0.11, y - 0.05, z + 0.35, 1.9), GOLD))); return p; };
  const pl = paw(-1, false), pr = paw(1, true), orb = k.group(0.36, 0.25, 0.72, l); k.mesh(dyeBall(), gloss, 0, 0, 0, orb); put(orb, gold, dye(at(tor(0.245, 0.018, 36), 0, 0, 0, Math.PI / 2), GOLD, 1), dye(at(tor(0.245, 0.018, 36), 0, 0, 0), GOLD, 1));
  function dyeBall() { const q = ball(0.24, 26), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (256 + u.getX(i) * 512) / 1024, 1 - (640 + (1 - u.getY(i)) * 256) / 1024); const n = q.toNonIndexed(); return print0(n); }
  function print0(q) { const u = q.attributes.uv.clone(), o = dye(q, '#ffffff', 0.7); o.setAttribute('uv', u); return o; }
  // the cord, its bell, and a tassel each side
  put(l, gloss, dye(at(tor(0.42, 0.055, 40).scale(1, 0.9, 1), 0, 0.93, 0.16, 1.25), RED), dye(at(tor(0.43, 0.03, 40).scale(1, 0.9, 1), 0, 0.86, 0.17, 1.25), '#a3200f'));
  const bell = k.group(0, 0.84, 0.62, l); put(bell, gold, dye(at(ball(0.115, 20), 0, -0.1, 0), GOLD), dye(at(tor(0.105, 0.02, 24), 0, -0.1, 0, Math.PI / 2), '#b9822a'), dye(at(tor(0.035, 0.014, 14), 0, 0.03, 0), GOLD)); put(bell, matte, dye(at(rbox(0.024, 0.09, 0.03, 0.01, 1), 0, -0.17, 0.1), '#3a1d08'));
  const tassels = [-1, 1].map((s) => { const p = k.group(s * 0.44, 0.86, 0.2, l); put(p, gloss, dye(tube([[0, 0, 0], [s * 0.12, -0.12, 0.03], [s * 0.15, -0.3, 0.02]], 0.022, 14), RED), dye(at(lathe([[0, 0], [0.05, -0.01], [0.055, -0.07], [0.075, -0.3], [0, -0.3]].reverse(), 16), s * 0.15, -0.36, 0.02), RED, 0.6)); put(p, gold, dye(at(ball(0.052, 14), s * 0.15, -0.33, 0.02), GOLD), dye(at(tor(0.052, 0.014, 16), s * 0.15, -0.42, 0.02, Math.PI / 2), GOLD)); return { p, s }; });
  // the head: a ring of snail-shell curls, brows, a broad nose, a jaw that opens
  const h = k.group(0, 1.24, 0.24, l); h.scale.setScalar(1.12);
  put(h, stone, j(at(ball(0.44, 30).scale(1.04, 0.96, 0.9), 0, 0, 0), '#4fae88', 0.7), j(at(ball(0.3, 24).scale(1.12, 0.7, 0.7), 0, -0.1, 0.3), PALE, 0.8), ...[-1, 1].flatMap((s) => [j(at(ball(0.15, 18).scale(1.1, 0.85, 0.9), s * 0.13, -0.12, 0.47), '#e0f0d8', 0.8), j(at(ball(0.12, 16).scale(1.55, 0.62, 0.8), s * 0.2, 0.25, 0.36, 0, 0, 0).rotateZ(0), PALE, 0.8), j(at(tor(0.06, 0.03, 16), s * 0.35, 0.29, 0.34), PALE), j(at(cyl(0.12, 0.24, 18, 0.03).scale(1, 1, 0.55), s * 0.36, 0.42, 0.06, 0, 0, -s * 0.55), JADE), j(at(ball(0.055, 12), s * 0.07, -0.03, 0.585), DEEP)]), j(at(rbox(0.24, 0.12, 0.14, 0.06, 4), 0, -0.01, 0.53), DEEP));
  put(h, stone, ...Array.from({ length: 13 }, (_, i) => { const q = -0.66 + (i / 12) * (Math.PI + 1.32), r = 0.47; return curl(Math.cos(q) * r, Math.sin(q) * r * 0.98, -0.05, 0.165, i % 2 ? '#2b8064' : DEEP, i); }).flat(), ...Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * TAU, r = 0.36; return curl(Math.cos(q) * r, Math.sin(q) * r, -0.26, 0.18, i % 2 ? DEEP : '#36917a', i); }).flat(), ...curl(0, 0, -0.4, 0.22, '#2b8064', 1), ...curl(0, 0.5, 0.16, 0.12, PALE, 2));
  const eyes = [-1, 1].map((s) => { const e = k.group(s * 0.19, 0.11, 0.36, h); e.rotation.y = s * 0.26; const q = ball(0.115, 24); k.mesh(print(q, [0, 576, 256, 256], 0.23, 0.23), lit, 0, 0, 0, e).castShadow = false; k.mesh(dye(at(tor(0.115, 0.026, 28), 0, 0, 0.02), '#17443a'), stone, 0, 0, 0, e); return e; }), lids = eyes.map((e) => k.mesh(j(new THREE.SphereGeometry(0.13, 22, 10, 0, TAU, 0, Math.PI / 2).toNonIndexed(), '#5aa98a', 0.8), stone, 0, 0, 0, e));
  const jaw = k.group(0, -0.17, 0.18, h); put(jaw, stone, j(at(ball(0.24, 20).scale(1.05, 0.5, 1.0), 0, -0.1, 0.14), PALE), ...[-1, 0, 1].flatMap((q) => curl(q * 0.15, -0.21 - (q ? 0 : 0.05), 0.2, 0.09, DEEP, q))); put(jaw, gloss, dye(at(ball(0.17, 18).scale(1, 0.34, 1.05), 0, 0.005, 0.16), '#7d1712'), dye(at(ball(0.1, 16).scale(1, 0.3, 1.5), 0, 0.045, 0.2), '#ff6a58')); put(h, gloss, ...[-1, 1].map((s) => dye(at(cyl(0.035, 0.13, 10, 0.004), s * 0.15, -0.26, 0.47, Math.PI), '#fffbea', 1)));
  return { g, tick(t, a) {
    const s = a.hurt * Math.sin(t * 58), blink = Math.sin(t * 0.71 + 2.6) > 0.985 ? 0 : 1, breath = Math.sin(t * 1.7);
    b.position.set(s * 0.04, a.charge * 0.5 + a.go * Math.abs(Math.sin(t * 11)) * 0.32, a.strike * 0.14); b.rotation.set(-a.charge * 0.2 + a.strike * 0.12 - a.hurt * 0.1, a.charge * Math.sin(t * 24) * 0.02, s * 0.05 + a.go * Math.sin(t * 11) * 0.05); b.scale.set(1 + a.strike * 0.05, 1 - a.strike * 0.08 - a.hurt * 0.05, 1 + a.strike * 0.05);
    l.scale.set(1 + breath * 0.006, 1 + breath * 0.012 - a.charge * 0.07 + a.strike * 0.04, 1 + breath * 0.006);
    h.position.set(0, 1.24 + breath * 0.012 - a.charge * 0.06 - a.hurt * 0.06, 0.24 + a.strike * 0.12); h.rotation.set(-a.charge * 0.22 + a.strike * 0.16 + a.hurt * 0.26 + Math.sin(t * 0.8) * 0.03, Math.sin(t * 0.55) * 0.16 * (1 - a.charge), s * 0.08 + Math.sin(t * 0.47) * 0.04);
    jaw.rotation.x = 0.1 + Math.max(0, breath) * 0.05 + a.charge * 0.2 + a.strike * 0.5 + a.hurt * 0.2;
    for (const q of lids) q.rotation.x = 0.75 - Math.max(0, blink - a.hurt * 1.2) * (1.62 - a.charge * 0.3);
    tail.rotation.set(-a.charge * 0.2, 0, Math.sin(t * 1.9) * 0.1 + a.go * Math.sin(t * 20) * 0.2); bell.rotation.set(Math.sin(t * 2.1) * 0.08 + a.strike * 0.5, 0, Math.sin(t * 2.7) * 0.08 + s * 0.5);
    for (const { p, s: q } of tassels) p.rotation.set(Math.sin(t * 1.6 + q) * 0.09 + a.strike * 0.7 - a.charge * 0.3, 0, q * (0.05 + a.charge * 0.3 + sm(0, 1, a.strike) * 0.6) + Math.sin(t * 1.9 + q) * 0.07);
    pr.position.y = 0.62 + Math.max(0, Math.sin(t * 1.3)) * 0.02; orb.rotation.set(t * 0.5 + a.charge * 4, 0, t * 0.23); pl.rotation.x = -a.charge * 0.12;
  } };
}
