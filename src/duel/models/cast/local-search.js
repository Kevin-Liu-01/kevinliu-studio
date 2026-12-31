// The search box as a deep-sea hunter: the black terminal is its face, a finned mantle swells behind it with a fan for a siphon, and it
// walks on ribbed cables. Three of them are arms, coiled round what they hold: a looking glass with a blade's edge, and two sources.
import { THREE, TAU, FACE, rbox, cyl, tor, poly, slab, lathe, sculpt, sd } from '../kit.js';
import { suit, blend } from '../joints.js';

const TEAL = '#1fb8ae', PALE = '#c9f1ef', INK = '#17191c', ORANGE = '#ff8a4c', STEEL = '#c4cbd4', MONO = 'ui-monospace, "SF Mono", Menlo, monospace', UP = new THREE.Vector3(0, 1, 0), HI = Math.PI / 2;
// the project's own torn-tape mark
const TAPE = 'M4 1h54l-2 7 7 5-4 9 4 7-7 14H5l2-7-6-5 4-9-4-7L4 1Zm7 33h6l11-24h-6L11 34Zm19-24h6v19h4v5H30V10Zm13 0h14v6h-8v3h8v15H43v-6h8v-3h-8V10Z';
const SEG = 30, LEGS = 8, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color();
/** The mantle's skin, from the back of the box over and down behind. */
const mantle = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const X = Math.abs(x); let d = sd.egg(X, y, z, 0, 0.22, -0.5, 0.78, 0.66, 0.72); d = sd.join(d, sd.bone(X, y, z, 0, 0.42, -0.7, 0, 0.62, -1.28, 0.5, 0.3), 0.3); d = sd.join(d, sd.egg(X, y, z, 0.52, 0.12, -0.42, 0.34, 0.4, 0.46), 0.2); return sd.cut(d, sd.bone(X, y, z, 0.36, 1.0, -0.3, 0.3, 0.86, -1.3, 0.05, 0.03), 0.1); };

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), body = k.group(0, 1.62, 0.1, g);
  const display = (/** @type {any} */ c) => {
    const line = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    // the display: the mark on its tape
    const v = c.createLinearGradient(0, 0, 0, 380); v.addColorStop(0, '#dcfaf6'); v.addColorStop(1, '#a9e6df'); c.fillStyle = v; c.fillRect(0, 0, 740, 380); c.globalAlpha = 0.12; for (let y = 0; y < 380; y += 6) line(0, y, 740, 2, '#0b5a55'); c.globalAlpha = 1;
    c.save(); c.translate(116, 20); c.scale(8, 7.8); c.fillStyle = '#121416'; c.fill(new Path2D(TAPE), 'evenodd'); c.restore();
    // the column beside it: the measured median, three results
    line(740, 0, 284, 380, '#0c1113'); c.textAlign = 'left'; c.fillStyle = '#eafffc'; c.font = `800 92px ${FACE}`; c.fillText('6.5', 762, 96); c.fillStyle = '#5fe0d5'; c.font = `800 40px ${FACE}`; c.fillText('ms', 914, 96);
    for (let i = 0; i < 3; i++) { const y = 136 + i * 78; line(764, y, 60, 60, ORANGE); c.fillStyle = '#0c1113'; c.font = `800 44px ${MONO}`; c.fillText(String(i + 1), 780, y + 46); line(842, y + 8, 160 - i * 26, 17, '#eafffc'); line(842, y + 36, 110 + ((i * 47) % 50), 13, '#38b9ae'); }
  };
  const W = suit(k, (c) => {
    const line = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    display(c);
    // two sources: a browser, the world
    ['#eef9ff', '#ffe3d8'].forEach((f, i) => { const x = i * 256, y = 384, tint = i ? ORANGE : TEAL; line(x, y, 256, 256, f); c.save(); c.translate(x + 128, y + 128); c.strokeStyle = INK; c.lineWidth = 13; c.lineJoin = 'round'; c.lineCap = 'round';
      if (!i) { c.fillStyle = tint; c.fillRect(-82, -62, 164, 38); c.strokeRect(-82, -62, 164, 126); c.beginPath(); c.moveTo(-82, -24); c.lineTo(82, -24); c.moveTo(-50, 12); c.lineTo(48, 12); c.moveTo(-50, 38); c.lineTo(10, 38); c.stroke(); c.fillStyle = INK; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-60 + j * 24, -43, 6, 0, TAU); c.fill(); } }
      else { c.beginPath(); c.arc(0, 0, 78, 0, TAU); c.fillStyle = tint; c.fill(); c.stroke(); c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 34, 78, 0, 0, TAU); c.moveTo(-78, 0); c.lineTo(78, 0); c.moveTo(-66, -40); c.lineTo(66, -40); c.moveTo(-66, 40); c.lineTo(66, 40); c.stroke(); }
      c.restore(); });
    // the name down its back, and the terminal on its cheek
    line(0, 650, 620, 200, '#14403d'); c.textAlign = 'center'; c.fillStyle = PALE; c.font = `800 92px ${FACE}`; c.fillText('Local Search', 310, 780); line(40, 808, 540, 10, TEAL); line(40, 672, 540, 10, TEAL);
    line(640, 650, 384, 200, '#0c1113'); c.textAlign = 'left'; c.fillStyle = '#5fe0d5'; c.font = `700 40px ${MONO}`; c.fillText('$ lsearch', 664, 712); c.fillStyle = '#eafffc'; c.fillText('3 results', 664, 766); c.fillStyle = ORANGE; c.fillText('--json', 664, 820);
  }, { hot: '#35f2e2', amber: '#ff8a3c' }, { coat: 0.7, lights(/** @type {any} */ c) { display(c); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, 1024, 380); } });

  // ---- the head: the box, its brow the lid, two eyes behind dark glass, the mark across its jaw
  const b = W.part(), F = 0.56; b.add(rbox(1.72, 1.0, 1.04, 0.1), '#24272b', 'gloss', 0, 0, 0.04).add(rbox(1.8, 0.14, 1.12, 0.05), '#33383e', 'gloss', 0, 0.47, 0.08, 0.05).add(rbox(1.78, 0.1, 1.1, 0.04), '#1a1c20', 'matte', 0, -0.48, 0.05);
  b.add(rbox(1.56, 0.4, 0.06, 0.05), '#07090a', 'gloss', 0, 0.2, F).add(rbox(1.56, 0.42, 0.06, 0.05), '#0d0e10', 'matte', 0, -0.22, F).print([0, 0, 740, 380], 0.98, 0.36, -0.25, -0.22, F + 0.033).print([740, 0, 284, 380], 0.42, 0.36, 0.53, -0.22, F + 0.033);
  b.add(slab(poly([[-0.94, 0.16, 0.03], [-0.5, 0.1, 0.05], [0, -0.06, 0.04], [0.5, 0.1, 0.05], [0.94, 0.16, 0.03], [0.9, 0.27, 0.03], [-0.9, 0.27, 0.03]]), 0.2, 0.04, 2), '#2f343a', 'gloss', 0, 0.3, F + 0.03);
  for (const s of [-1, 1]) { b.add(rbox(0.05, 0.36, 0.5, 0.02), '#0d0e10', 'matte', s * 0.87, 0.02, 0.1).print([640, 650, 384, 200], 0.46, 0.24, s * 0.898, 0.04, 0.1, 0, s * HI); for (let i = 0; i < 4; i++) b.add(cyl(0.05, 0.05, 6), i % 2 ? ORANGE : TEAL, 'gloss', s * 0.88, -0.32, -0.2 + i * 0.16, 0, 0, HI); b.add(cyl(0.028, 0.03, 8), STEEL, 'steel', s * 0.8, 0.44, F + 0.06, HI).add(cyl(0.028, 0.03, 8), STEEL, 'steel', s * 0.82, -0.43, F, HI); }
  ['#5b8cff', ORANGE, '#ffd166', TEAL].forEach((c, i) => b.add(new THREE.SphereGeometry(0.026, 10, 8), c, 'gloss', -0.7 + i * 0.09, -0.455, F + 0.03));
  // ---- the mantle, its fins and the siphon
  b.add(sculpt([-1.05, -0.62, -1.8], [1.05, 1.15, 0.4], 0.068, mantle, (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ nx, /** @type {number} */ ny) => { const s = Math.sin(x * 9) * Math.sin(z * 8 + 1) * Math.sin(y * 9); return ny < -0.35 ? '#0e6f69' : s > 0.34 ? '#26c9bd' : s > 0.24 ? '#17857e' : ny > 0.55 ? '#1c6964' : '#123f3d'; }), '', 'paint');
  for (let i = 0; i < 6; i++) { const z = -0.12 - i * 0.22, h = [0.3, 0.44, 0.52, 0.5, 0.4, 0.26][i] ?? 0.3, y = [0.74, 0.86, 0.92, 0.96, 0.94, 0.86][i] ?? 0.8; b.add(slab(poly([[-0.1, 0], [0.16, 0], [-0.06, h], [-0.2, h * 0.86]]), 0.07, 0.02, 2), i % 2 ? '#2f343a' : '#1d2023', 'gloss', 0, y - 0.06, z, 0, -HI, 0); if (i < 5) b.add(rbox(0.1, 0.05, 0.1, 0.02, 1), '#000000', 'hot', 0, y - 0.0, z - 0.1); }
  b.add(tor(0.27, 0.05, 28), STEEL, 'steel', 0, 0.62, -1.56, -0.25).add(cyl(0.26, 0.12, 24), '#0a0c0d', 'matte', 0, 0.62, -1.5, HI - 0.25);
  { const q = new THREE.PlaneGeometry(0.84, 0.274, 12, 4), p = q.attributes.position, u = q.attributes.uv; for (const s of [1, -1]) { const w = q.clone(), r = w.attributes.position; for (let i = 0; i < p.count; i++) { const z = -0.79 - s * p.getX(i), y = 0.3 + p.getY(i); let x = s * 1.4; for (let n = 0; n < 24; n++) { const d = mantle(x, y, z); if (d > 0.012 && x * s > 0.24) x -= s * Math.max(0.004, d * 0.7); } r.setXYZ(i, x + s * 0.006, y, z); w.attributes.uv.setXY(i, (u.getX(i) * 620) / 1024, 1 - (650 + (1 - u.getY(i)) * 200) / 1024); } w.computeVertexNormals(); const h = w.toNonIndexed(); h.setAttribute('color', new THREE.BufferAttribute(new Float32Array(h.attributes.position.count * 3).fill(1), 3)); b.raw(h); } }
  b.seal(body);
  const fan = k.group(0, 0.61, -1.545, body); fan.rotation.x = -0.25; { const f = W.part(); for (let i = 0; i < 6; i++) f.add(slab(poly([[0.04, -0.035], [0.23, -0.1, 0.05], [0.22, 0.05, 0.05], [0.04, 0.035]]), 0.014, 0.004, 1, 3).rotateX(0.5).rotateZ((i / 6) * TAU), '#7ff3ea', 'paint', 0, 0, -0.03); f.add(cyl(0.07, 0.05, 14), TEAL, 'gloss', 0, 0, -0.03, HI).seal(fan); }
  // the eyes: cut like blades, a glass ring for a pupil
  const eyes = k.group(0, 0.2, F + 0.034, body), look = k.group(0, 0, 0.012, eyes); { const e = W.part(), p = W.part(); for (const s of [-1, 1]) { const q = [[-0.27, 0.0], [-0.1, -0.13], [0.16, -0.12], [0.27, 0.12], [0.1, 0.09]].map(([x = 0, y = 0]) => [x * s, y, 0.03]); e.add(slab(poly(s > 0 ? q : q.reverse()), 0.02, 0.005, 1, 6), '#000000', 'hot', s * 0.4, 0.0, 0); p.add(new THREE.CircleGeometry(0.085, 20), '#04110f', 'gloss', s * 0.41, -0.02, 0.004).add(new THREE.RingGeometry(0.036, 0.05, 20), '#000000', 'hot', s * 0.41, -0.02, 0.008).add(new THREE.CircleGeometry(0.02, 10), '#ffffff', 'gloss', s * 0.41 + 0.035, 0.02, 0.01); } e.seal(eyes); p.seal(look); }

  // ---- what it holds. Each hangs on its grip, which runs down its own -y from its middle
  const glass = k.group(0, 0, 0, g); { const p = W.part(), R = 0.46, arc = (/** @type {number} */ r, /** @type {number} */ a0, /** @type {number} */ a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
    p.add(cyl(0.05, 0.8, 14), INK, 'matte', 0, -0.05, 0).add(cyl(0.075, 0.09, 6), TEAL, 'gloss', 0, -0.47, 0); for (let i = 0; i < 4; i++) p.add(tor(0.052, 0.012, 14), TEAL, 'paint', 0, 0.26 - i * 0.05, 0, HI); p.add(cyl(0.085, 0.12, 14, 0.06), STEEL, 'steel', 0, 0.36, 0).add(tor(R, 0.055, 44), STEEL, 'steel', 0, 0.42 + R, 0).add(tor(R - 0.05, 0.022, 40), TEAL, 'gloss', 0, 0.42 + R, 0.03).add(tor(R - 0.05, 0.022, 40), TEAL, 'gloss', 0, 0.42 + R, -0.03);
    // the blade: a crescent round the outer side, and light down its edge
    const out = arc(R + 0.42, -0.9, 2.3).map(([x = 0, y = 0], i) => { const q = Math.abs(i / 22 - 0.42) * 1.8, w = 1.04 - q * q * 0.42; return [x * w, y * w]; }); p.add(slab(poly([...out, ...arc(R + 0.03, -0.9, 2.3).reverse()]), 0.07, 0.034, 1, 2), '#dfe9ee', 'steel', 0, 0.42 + R, 0); p.add(slab(poly([...out.map(([x = 0, y = 0]) => [x * 1.035, y * 1.035]), ...out.map(([x = 0, y = 0]) => [x * 0.965, y * 0.965]).reverse()]), 0.026, 0.006, 1, 2), '#000000', 'hot', 0, 0.42 + R, 0); p.seal(glass);
    const l = k.mesh(new THREE.SphereGeometry(R - 0.05, 18, 10), k.crystal('#58d8ea', { glow: 0.22, rough: 0.04 }), 0, 0.42 + R, 0, glass); l.scale.z = 0.24; }
  const chamfer = (/** @type {number} */ r, /** @type {number} */ c) => poly([[-r + c, -r], [r - c, -r], [r, -r + c], [r, r - c], [r - c, r], [-r + c, r], [-r, r - c], [-r, -r + c]]);
  const tiles = [0, 1].map((i) => { const o = k.group(0, 0, 0, g), p = W.part(), u = [i * 256 + 6, 390, 244, 244]; p.add(cyl(0.045, 0.56, 12), INK, 'matte', 0, 0.02, 0).add(cyl(0.07, 0.07, 6), i ? ORANGE : TEAL, 'gloss', 0, -0.28, 0).add(cyl(0.08, 0.09, 12, 0.055), STEEL, 'steel', 0, 0.3, 0).add(slab(chamfer(0.44, 0.12), 0.13, 0.025, 2), i ? '#f5cdbd' : '#d9edf6', 'paint', 0, 0.76, 0).add(slab(chamfer(0.485, 0.13), 0.07, 0.015, 1), i ? '#d8703f' : '#15867f', 'gloss', 0, 0.76, 0).print(u, 0.7, 0.7, 0, 0.76, 0.0665).print(u, 0.7, 0.7, 0, 0.76, -0.0665, 0, Math.PI).seal(o); return o; });
  const held = [glass, tiles[1], tiles[0]];

  // ---- eight cables of ribs, thick at the root; five walk, three hold
  const N = SEG * LEGS, rib = W.part(); rib.add(lathe([[0.5, -0.62], [0.92, -0.42], [1, 0], [0.92, 0.42], [0.5, 0.62]], 12), '#ffffff', 'paint'); const ribs = new THREE.InstancedMesh(rib.geo(), W.m, N); ribs.castShadow = true; ribs.receiveShadow = true; ribs.frustumCulled = false; g.add(ribs);
  for (let i = 0; i < N; i++) { const j = i % SEG; ribs.setColorAt(i, C.set(j % 4 === 2 ? TEAL : j % 4 === 0 ? '#3a4148' : '#22262a')); }
  const cup = W.part(); cup.add(cyl(1, 0.7, 10, 0.72), PALE, 'paint').add(cyl(0.5, 0.75, 8), '#000000', 'amber'); const cups = new THREE.InstancedMesh(cup.geo(), W.m, LEGS * 12); cups.frustumCulled = false; g.add(cups);
  // [turn about the box, how far it stands out, step]: feet all round, and more of them behind
  const WALK = [[0.62, 1.5, 0], [-0.78, 1.55, 2.1], [2.05, 1.62, 1.1], [-2.2, 1.5, 3.4], [3.02, 1.35, 4.6]], ROOT = [-1.75, 1.45, 0.98], spot = [0, 0, 0], turn = [0, 0, 0], knots = Array.from({ length: 6 }, () => new THREE.Vector3()), way = Array.from({ length: SEG + 1 }, () => new THREE.Vector3()), face = Array.from({ length: LEGS }, () => new THREE.Vector3());
  /** A point a part `u` of the way through the first `n` knots. */
  const along = (/** @type {any} */ out, /** @type {number} */ u, /** @type {number} */ n) => { const q = u * (n - 1), i = Math.min(n - 2, Math.floor(q)), f = q - i, K = (/** @type {number} */ j) => knots[Math.max(0, Math.min(n - 1, j))] ?? P, f2 = f * f, f3 = f2 * f; return out.copy(K(i - 1)).multiplyScalar(-0.5 * f3 + f2 - 0.5 * f).addScaledVector(K(i), 1.5 * f3 - 2.5 * f2 + 1).addScaledVector(K(i + 1), -1.5 * f3 + 2 * f2 + 0.5 * f).addScaledVector(K(i + 2), 0.5 * f3 - 0.5 * f2); };
  const root = (/** @type {number} */ a, r = 0.52, y = -0.5, z = -0.12) => P.set(Math.sin(a) * r * 1.25, y, Math.cos(a) * r + z).applyEuler(body.rotation).add(body.position);

  return { g, tick(t, a) {
    const br = Math.sin(t * 1.5), sh = a.hurt * Math.sin(t * 50), go = Math.max(0, a.go); W.m.emissiveIntensity = (0.85 + Math.sin(t * 2.6) * 0.06 + a.charge * 0.55 + a.strike * 0.5) * (1 - a.hurt * (0.35 + 0.35 * Math.sin(t * 60)));
    body.position.set(sh * 0.05 + 0.06, 1.55 + br * 0.045 - a.charge * 0.3 + a.strike * 0.08 + a.hurt * 0.12, 0.12 + a.strike * 0.5 - a.charge * 0.3 - a.hurt * 0.3); body.rotation.set(0.12 + br * 0.02 - a.charge * 0.12 + a.strike * 0.3 - a.hurt * 0.42 + go * 0.16, 0.12 + Math.sin(t * 0.6) * 0.07 * (1 - a.charge) + a.charge * 0.3 - a.strike * 0.42, -0.06 + Math.sin(t * 0.9) * 0.02 + sh * 0.06); body.updateMatrix();
    fan.rotation.z = t * 5; const lid = Math.max(Math.sin(t * 1.27) > 0.985 ? 0.92 : 0, a.hurt * 0.8); eyes.scale.y = 1 - lid + a.charge * 0.12; look.position.x = Math.sin(t * 0.63) * 0.05 * (1 - a.charge); look.position.y = Math.sin(t * 1.1) * 0.012;
    // what the arms hold goes where the pose says, and the cable follows it
    held.forEach((o, i) => {
      if (i === 0) { blend(spot, a, [-1.36, 1.9, 0.72], [-1.5, 2.5, -0.35], [-0.3, 1.45, 1.62], [-1.75, 2.0, -0.2]); blend(turn, a, [-0.1, 0.5, 0.42], [-0.55, 0.7, 0.75], [1.35, 0.35, -0.35], [-0.6, 0.3, 0.9]); }
      else if (i === 1) { blend(spot, a, [1.42, 2.02, -0.28], [1.3, 2.3, -0.3], [1.62, 2.1, -0.5], [1.75, 1.7, -0.5]); blend(turn, a, [-0.06, -0.4, -0.34], [-0.2, -0.1, -0.1], [0.4, -0.5, -0.6], [-0.5, -0.2, -0.9]); }
      else { blend(spot, a, [1.3, 0.92, 0.98], [0.92, 0.95, 1.12], [1.5, 1.2, 0.5], [1.6, 1.1, 0.4]); blend(turn, a, [0.12, -0.32, -0.16], [0, -0.12, 0.06], [0.1, -0.9, -0.5], [-0.3, -0.4, -0.7]); }
      const w = t * 1.2 + i * 2; o.position.set((spot[0] ?? 0) + Math.sin(w) * 0.04 + sh * 0.1, (spot[1] ?? 0) + Math.sin(w * 1.3) * 0.045, (spot[2] ?? 0) + Math.cos(w) * 0.03); o.rotation.set((turn[0] ?? 0) + Math.sin(w * 0.8) * 0.05, turn[1] ?? 0, (turn[2] ?? 0) + Math.sin(w) * 0.05); o.updateMatrix();
    });
    for (let n = 0; n < LEGS; n++) {
      const arm = n - WALK.length, o = held[arm], out = face[n] ?? D, [ang = 0, far = 1.5, ph = 0] = WALK[n] ?? [], r0 = 0.205, r1 = o ? 0.056 : 0.05; let turns = 0;
      if (o) { // out from under the box, up to the grip, and one and a half times round it
        const s = o.position.x < 0 ? -1 : 1; knots[0]?.copy(root(ROOT[arm] ?? 0, 0.5, -0.46)); A.copy(knots[0] ?? P); B.set(0, -0.2, 0).applyMatrix4(o.matrix); knots[1]?.set(A.x + s * 0.46, A.y - 0.24 + arm * 0.06, A.z + 0.02); knots[2]?.set(Math.max(Math.abs(B.x), Math.abs(A.x) + 0.4) * s + s * 0.34, (A.y + B.y) / 2 - 0.12, (A.z + B.z) / 2 - 0.1); P.set(s * 0.12, -0.26, 0).applyMatrix4(o.matrix); knots[3]?.copy(P).lerp(knots[2] ?? P, 0.42); knots[3]?.setY(P.y - 0.14); knots[4]?.copy(P); turns = 1.55; out.set(0, -1, 0.2);
        for (let j = 0; j <= SEG; j++) { const u = j / SEG, q = way[j] ?? P; if (u < 0.68) along(q, u / 0.68, 5); else { const v = (u - 0.68) / 0.32, h = v * TAU * turns, rr = 0.112 - v * 0.02; q.set(s * Math.cos(h) * rr, -0.26 + v * 0.34, Math.sin(h) * rr).applyMatrix4(o.matrix); } }
      } else { // up over a knee, down to the ground, the tip lifting off it
        const w = t * 13 + ph, lift = go * Math.max(0, Math.cos(w)) * 0.34 + Math.max(0, Math.sin(t * 0.9 + ph)) * 0.02, z = go * Math.sin(w) * 0.5, sx = Math.sin(ang), cz = Math.cos(ang), wide = far * (1 + a.charge * 0.08 + a.hurt * 0.1), x0 = 0.05, z0 = -0.12 + z; knots[0]?.copy(root(ang));
        knots[1]?.set(x0 + sx * wide * 0.66, (knots[0]?.y ?? 1) + 0.12 - a.charge * 0.02 + a.hurt * 0.1, knots[0] ? z0 * 0.5 + cz * wide * 0.62 : 0); knots[2]?.set(x0 + sx * wide * 0.96, 0.5 + lift, z0 + cz * wide * 0.92); knots[3]?.set(x0 + sx * wide * 0.98 + cz * 0.14, 0.085 + lift, z0 + cz * wide * 0.98 - sx * 0.14); const curl = 0.32 + Math.sin(t * 1.4 + ph) * 0.05; knots[4]?.set(x0 + sx * wide * 1.2 + cz * 0.36, 0.06 + lift * 1.3, z0 + cz * wide * 1.2 - sx * 0.36); knots[5]?.set(x0 + sx * wide * 1.24 + cz * 0.62, curl * 0.7 + lift, z0 + cz * wide * 1.2 - sx * 0.6); out.set(-sx, -0.35, -cz); for (let j = 0; j <= SEG; j++) along(way[j] ?? P, j / SEG, 6);
      }
      for (let j = 0; j < SEG; j++) { const p = way[j] ?? P, q = way[j + 1] ?? P, u = j / SEG, r = r0 + (r1 - r0) * Math.pow(u, 0.72); D.subVectors(q, p); const L = D.length() || 0.01; D.multiplyScalar(1 / L); Q.setFromUnitVectors(UP, D); ribs.setMatrixAt(n * SEG + j, M.compose(A.addVectors(p, q).multiplyScalar(0.5), Q, S.set(r, L * 0.98, r)));
        if (j > 3 && j % 2 === 0 && j < 28) { B.copy(out).addScaledVector(D, -out.dot(D)).normalize(); A.addScaledVector(B, r * 0.96); Q.setFromUnitVectors(UP, B); const s = o && u > 0.68 ? 0.0001 : r * 0.42; cups.setMatrixAt(n * 12 + ((j - 4) >> 1), M.compose(A, Q, S.set(s, 0.05, s))); } }
    }
    ribs.instanceMatrix.needsUpdate = true; cups.instanceMatrix.needsUpdate = true;
  } };
}
