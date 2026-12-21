// Nine of the cast: glyphfield to podium (docs in `a.js`).
import { THREE, TAU, FACE, rng, rbox, cyl, ball, tor, tube, rod, poly, holed, slab, gearShape, fuse, voxels, lathe } from './kit.js';

/** @type {Record<string, (k: any) => { g: any, tick?: (t: number, a: any) => void }>} */
export const B = {
  // a square bracket of pearl with a bolt hung in it
  glyphfield(k) {
    const g = k.group(), pearl = k.mat('#eeeaf6', { rough: 0.14, metal: 0.25, coat: 1 }), body = k.group(0, 1.18, 0, g);
    k.mesh(slab(poly([[-1.05, -1.1, 0.06], [0.98, -1.1, 0.06], [0.98, -0.42, 0.05], [0.55, -0.42, 0.05], [0.55, -0.7, 0.03], [-0.6, -0.7, 0.03], [-0.6, 0.7, 0.03], [0.5, 0.7, 0.03], [0.5, 0.45, 0.05], [0.9, 0.45, 0.05], [0.9, 1.1, 0.06], [-1.05, 1.1, 0.06]]), 0.52, 0.06, 6, 24, 0), pearl, 0, 0, 0, body);
    const bolt = k.group(0.22, 0.02, 0.12, body), sh = poly([[-0.42, 0.42, 0.02], [0.32, 0.42, 0.02], [0.14, 0.14, 0.01], [0.72, 0.14, 0.02], [-0.02, -0.52, 0.01], [0.06, -0.14, 0.01], [-0.5, -0.14, 0.02], [-0.32, 0.1, 0.01], [-0.66, 0.1, 0.02]]);
    const bm = k.mat('#c9b8ff', { rough: 0.1, metal: 0.4, coat: 1, glow: 0.35, emissive: '#8f6bff' }); k.mesh(slab(sh, 0.24, 0.05, 5), bm, 0, 0, 0, bolt);
    const chips = Array.from({ length: 9 }, (_, i) => k.mesh(rbox(0.09, 0.09, 0.09, 0.02), i % 3 ? pearl : bm, 0, 0, 0, g));
    return { g, tick(t, a) {
      body.rotation.y = Math.sin(t * 0.8) * 0.16; body.position.y = 1.2 + Math.sin(t * 1.4) * 0.05; bolt.rotation.y = Math.sin(t * 1.1) * 0.5 + a.charge * 9; bolt.position.z = 0.12 + a.strike * 1.0; bolt.scale.setScalar(1 + a.charge * 0.25); bm.emissiveIntensity = 0.35 + a.charge * 2.5 + Math.sin(t * 3) * 0.1;
      chips.forEach((c, i) => { const q = t * (0.6 + a.charge * 3) + (i / 9) * TAU, r = 1.42 - a.charge * 0.5; c.position.set(Math.cos(q) * r, 1.2 + Math.sin(q * 2 + i) * 0.55, Math.sin(q) * r * 0.7); c.rotation.set(q, q * 1.3, 0); });
    } };
  },

  // the blue one: a slime of solid pixels with two big eyes
  jarhead(k) {
    const g = k.group(), S = 0.098, w = 24, h = 22, d = 20, ramp = ['#16328f', '#1f45bd', '#2f5fe0', '#4a80f6', '#5aa4fb', '#62c4fd', '#8fe4fb', '#d3faff'].map((c) => c);
    const inside = (x, y, z) => { const X = (x - 11.5) / 11.8, Y = (y - 9) / (y > 9 ? 12.4 : 9.6), Z = (z - 9.5) / 9.8; return Math.abs(X) ** 2.4 + Math.abs(Y) ** 2.3 + Math.abs(Z) ** 2.4 < 1; };
    const body = k.group(0, 0, 0, g), m = voxels(k, w, h, d, S, (x, y, z) => {
      if (!inside(x, y, z)) return null;
      const l = ((11.5 - x) / 11.5) * 0.36 + ((y - 9) / 12) * 0.62 + ((z - 9.5) / 10) * 0.34 + 0.44, dith = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][(y + z) % 4][(x + z) % 4] / 16;
      return ramp[Math.max(0, Math.min(7, Math.floor(l * 7 + dith)))];
    }, { rough: 0.3, coat: 0.6 });
    body.add(m);
    const eyes = [-1, 1].map((s) => { const e = k.group(s * 0.4, 1.0, 0.985, body); for (const [x, y, c] of [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [1, 3, 0], [2, 1, 0], [2, 2, 0], [-1, 1, 0], [-1, 2, 0], [0, 4, 0], [1, 4, 0], [2, 3, 0], [-1, 3, 0]]) k.mesh(new THREE.BoxGeometry(S * 0.98, S * 0.98, S * 0.9), k.mat(c || '#0a0d18', { rough: 0.2, coat: 1 }), (x - 0.5) * S, (y - 2) * S, 0, e); for (const [x, y, q] of [[0, 3, 1], [0, 2.2, 0.62], [-0.8, 3, 0.62], [1, 0.4, 0.6]]) k.mesh(new THREE.BoxGeometry(S * q, S * q, S * 0.12), k.lit('#ffffff', 0.92), (x - 0.5) * S, (y - 2) * S, S * 0.48, e); return e; });
    const mouth = k.mesh(rbox(0.2, 0.06, 0.1, 0.02), '#0a0d18', 0, 0.66, 0.94, body);
    return { g, tick(t, a) {
      const b = Math.sin(t * 2.5), q = 1 + b * 0.035 - a.charge * 0.24 + a.strike * 0.22; body.scale.set(2 - q > 0 ? 1 / Math.sqrt(q) : 1, q, 1 / Math.sqrt(q)); body.position.y = Math.max(0, b) * 0.03; body.rotation.z = Math.sin(t * 1.25) * 0.04;
      const wink = (t % 3.7) > 3.56 ? 0.12 : 1; eyes.forEach((e) => { e.scale.y = Math.min(wink, 1 - a.hurt * 0.8); }); mouth.scale.set(1 + a.strike * 0.6, 1 + (a.charge + a.strike) * 2.6, 1);
    } };
  },

  // the letter, still being drawn: paper, a red outline, its points and handles
  katagami(k) {
    const g = k.group(), letter = k.group(0, 0.06, 0, g);
    const s = new THREE.Shape(); s.moveTo(-0.96, 1.68); s.bezierCurveTo(-0.82, 2.16, -0.4, 2.36, 0.06, 2.36); s.bezierCurveTo(0.64, 2.36, 0.98, 2.04, 0.98, 1.5); s.lineTo(0.98, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 0.3); s.bezierCurveTo(0.22, 0.04, -0.06, -0.05, -0.32, -0.05); s.bezierCurveTo(-0.78, -0.05, -1.02, 0.24, -1.02, 0.66); s.bezierCurveTo(-1.02, 1.18, -0.6, 1.38, 0.0, 1.42); s.lineTo(0.4, 1.46); s.lineTo(0.4, 1.56); s.bezierCurveTo(0.4, 1.8, 0.26, 1.92, 0.04, 1.92); s.bezierCurveTo(-0.18, 1.92, -0.3, 1.84, -0.38, 1.68); s.closePath();
    const h = new THREE.Path(); h.moveTo(0.4, 1.08); h.lineTo(0.02, 1.04); h.bezierCurveTo(-0.3, 1.0, -0.46, 0.88, -0.46, 0.68); h.bezierCurveTo(-0.46, 0.48, -0.32, 0.38, -0.12, 0.38); h.bezierCurveTo(0.2, 0.38, 0.4, 0.6, 0.4, 0.9); h.closePath(); s.holes.push(h);
    k.mesh(slab(s, 0.42, 0.03, 3, 40), k.mat('#fdf6ee', { rough: 0.65 }), 0, 0, 0, letter);
    const red = k.mat('#ff4a3d', { rough: 0.35, glow: 0.25 }), blue = k.mat('#3f7bff', { rough: 0.25, coat: 0.6, glow: 0.2 }), ink = k.mat('#18223c', { rough: 0.35 });
    for (const [path, z] of [[s, 0.225], [h, 0.225], [s, -0.225], [h, -0.225]]) { const pts = /** @type {any} */ (path).getPoints(26).map((p) => new THREE.Vector3(p.x, p.y, z)); const cur = new THREE.CurvePath(); for (let i = 0; i < pts.length; i++) { const q = pts[(i + 1) % pts.length]; if (pts[i].distanceTo(q) > 1e-4) cur.add(new THREE.LineCurve3(pts[i], q)); } k.mesh(new THREE.TubeGeometry(cur, 260, 0.022, 6, true), red, 0, 0, 0, letter); }
    const pts = [[-0.96, 1.68, 0, 0.3], [0.06, 2.36, 0.42, 0], [0.98, 1.5, 0, 0.36], [0.98, 0, 0, 0], [0.42, 0, 0, 0], [0.42, 0.3, -0.14, -0.18], [-0.32, -0.05, 0.36, 0], [-1.02, 0.66, 0, 0.36], [0, 1.42, 0.3, 0.02], [0.04, 1.92, 0.24, 0], [-0.38, 1.68, 0.05, 0.12], [-0.46, 0.68, 0, 0.2], [-0.12, 0.38, 0.26, 0], [0.4, 0.9, 0, 0.2]].map(([x, y, hx, hy], i) => { const p = k.group(x, y, 0.24, letter); k.mesh(rbox(0.12, 0.12, 0.1, 0.015), blue, 0, 0, 0, p); const arm = k.group(0, 0, 0.02, p); if (hx || hy) for (const q of [1, -1]) { k.mesh(rod([0, 0, 0], [hx * q, hy * q, 0.05], 0.009, 6), blue, 0, 0, 0, arm); k.mesh(ball(0.042, 12), ink, hx * q, hy * q, 0.05, arm); } return [p, arm, i]; });
    const pen = k.group(0, 0, 0, g); k.mesh(slab(poly([[0, 0], [0.16, -0.36, 0.05], [0.08, -0.62, 0.02], [-0.08, -0.62, 0.02], [-0.16, -0.36, 0.05]]), 0.08, 0.02), k.mat('#2a3350', { rough: 0.25, metal: 0.6 }), 0, 0, 0, pen); k.mesh(cyl(0.09, 0.5, 20), red, 0, -0.86, 0, pen); pen.rotation.z = 2.5;
    return { g, tick(t, a) {
      letter.rotation.y = Math.sin(t * 0.7) * 0.18; letter.scale.set(1 + a.charge * 0.12, 1 - a.charge * 0.08 + a.strike * 0.08, 1 + a.charge * 0.5);
      pts.forEach(([p, arm, i]) => { arm.rotation.z = Math.sin(t * 1.3 + i * 1.9) * (0.12 + a.charge * 0.6); p.scale.setScalar(1 + Math.max(0, Math.sin(t * 2 - i * 0.6)) * 0.22 + a.charge * 0.35); });
      const q = pts[Math.floor(t * 0.55) % pts.length][0].position, r = pts[(Math.floor(t * 0.55) + 1) % pts.length][0].position, f = Math.min(1, ((t * 0.55) % 1) * 1.8), e = f * f * (3 - 2 * f); pen.position.set(q.x + (r.x - q.x) * e, 0.08 + q.y + (r.y - q.y) * e, 0.42 + Math.sin(e * Math.PI) * 0.25);
    } };
  },

  // the wiki's graph: four families of notes and the links between them
  'kevin-wiki'(k) {
    const g = k.group(), core = k.group(0, 1.35, 0, g), R = rng(11), fam = [['#ff8a1f', -0.6, 0.0, 0.05, 0.62, 130], ['#8f5bff', 0.62, -0.42, 0.1, 0.5, 80], ['#18b890', 0.28, 0.72, -0.1, 0.42, 60], ['#ff4d8f', 0.5, 0.25, 0.35, 0.36, 50], ['#ffc83a', -0.1, -0.4, 0.4, 0.3, 24]], nodes = [];
    for (const [c, x, y, z, r, n] of fam) for (let i = 0; i < Number(n); i++) { const a = R() * TAU, b = Math.acos(2 * R() - 1), q = Number(r) * Math.cbrt(R()) * 1.12; nodes.push([Number(x) + Math.sin(b) * Math.cos(a) * q, Number(y) + Math.cos(b) * q, Number(z) + Math.sin(b) * Math.sin(a) * q, i === 0 ? 0.13 : 0.028 + R() ** 3 * 0.07, c, R() * 9]); }
    const M = new THREE.Matrix4(), C = new THREE.Color(), dots = new THREE.InstancedMesh(ball(1, 14), k.mat('#ffffff', { rough: 0.25, coat: 0.7 }), nodes.length); dots.castShadow = true;
    nodes.forEach((n, i) => dots.setColorAt(i, C.set(n[4]))); core.add(dots);
    const lp = [], lc = []; nodes.forEach((n, i) => { const near = nodes.map((m, j) => [j, (m[0] - n[0]) ** 2 + (m[1] - n[1]) ** 2 + (m[2] - n[2]) ** 2]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(1, 4); if (i % 6 === 0) near.push([Math.floor(R() * nodes.length), 0]); for (const [j] of near) { const m = nodes[j]; lp.push(n[0], n[1], n[2], m[0], m[1], m[2]); for (const q of [n, m]) { C.set(q[4]); lc.push(C.r, C.g, C.b); } } });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
    const lm = k.alive(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 })); core.add(new THREE.LineSegments(lg, lm));
    return { g, tick(t, a) {
      core.rotation.y = Math.sin(t * 0.35) * 0.9 + a.charge * 2.4; core.position.y = 1.35 + Math.sin(t * 1.2) * 0.05; core.scale.setScalar(1 - a.charge * 0.22 + a.strike * 0.35); lm.opacity = 0.8 + a.charge * 0.2;
      const w = (t * 0.55) % 1; nodes.forEach((n, i) => { const pulse = Math.max(0, 1 - Math.abs((n[0] + 1.3) / 2.6 - w) * 9), s = n[3] * (1 + pulse * 0.7 + Math.sin(t * 2 + n[5]) * 0.06); M.makeScale(s, s, s).setPosition(n[0], n[1], n[2]); dots.setMatrixAt(i, M); }); dots.instanceMatrix.needsUpdate = true;
    } };
  },

  // the box that searches the machine it stands on: a lid, a light, four ports
  'local-search'(k) {
    const g = k.group(), box = k.group(0, 0.2, 0, g), shell = k.mat('#24262a', { rough: 0.34, metal: 0.25, coat: 0.6 }), teal = '#22b8b0', tm = k.mat(teal, { rough: 0.25, glow: 0.9 });
    k.mesh(rbox(2.1, 1.12, 1.5, 0.08), shell, 0, 0.56, 0, box); const lid = k.group(0, 1.14, -0.72, box); k.mesh(rbox(2.14, 0.16, 1.54, 0.07), k.mat('#303338', { rough: 0.3, metal: 0.3, coat: 0.6 }), 0, 0.07, 0.72, lid); k.mesh(rbox(1.5, 0.02, 0.95, 0.01), k.mat('#3d4147', { rough: 0.4 }), -0.1, 0.155, 0.72, lid);
    const inner = k.mesh(rbox(1.9, 0.05, 1.3, 0.02), k.lit(teal, 2.2), 0, 1.1, 0, box);
    const leds = ['#3bf0e2', '#9aa2ab', '#9aa2ab'].map((c, i) => k.mesh(ball(0.055, 14).scale(1, 0.5, 1), k.mat(c, { glow: i ? 0.05 : 1.6, rough: 0.2 }), 0.68 + i * 0.13, 0.155, 0.26, lid));
    const label = k.panel(1.5, 0.66, k.tex(768, 338, (c) => { c.fillStyle = '#c9f3ee'; c.fillRect(0, 0, 768, 338); c.fillStyle = '#101316'; c.save(); c.transform(1, 0, -0.32, 1, 60, 0); c.beginPath(); c.moveTo(150, 60); c.lineTo(700, 60); c.lineTo(676, 110); c.lineTo(712, 130); c.lineTo(670, 200); c.lineTo(700, 232); c.lineTo(650, 282); c.lineTo(110, 282); c.lineTo(136, 236); c.lineTo(98, 214); c.lineTo(146, 140); c.lineTo(112, 112); c.fill(); c.fillStyle = '#c9f3ee'; c.font = `900 190px ${FACE}`; c.textAlign = 'center'; c.fillText('/LS', 402, 238); c.restore(); }), { glow: 0.35, emissive: '#9fe8e0' }); label.position.set(-0.05, 0.62, 0.757); box.add(label);
    for (let i = 0; i < 3; i++) k.mesh(rbox(0.7, 0.018, 0.02, 0.005), '#565c64', 0.2, 0.16 - i * 0.045 + 0.02, 0.752, box);
    const ports = [0, 1, 2, 3].map((i) => k.mesh(cyl(0.12, 0.16, 6).rotateZ(Math.PI / 2), tm, 1.08, 0.94 - i * 0.255, 0.42, box)), ports2 = [0, 1, 2, 3].map((i) => k.mesh(cyl(0.12, 0.16, 6).rotateZ(Math.PI / 2), tm, -1.08, 0.94 - i * 0.255, 0.42, box));
    for (const [x, z] of [[-0.8, 0.5], [0.8, 0.5], [-0.8, -0.5], [0.8, -0.5]]) k.mesh(cyl(0.13, 0.22, 18, 0.17), k.mat('#15171a', { rough: 0.8 }), x, 0.1, z, g);
    const scan = k.mesh(rbox(1.5, 0.02, 0.02, 0.005), k.lit('#ffffff', 1.6), -0.05, 0.6, 0.775, box); scan.castShadow = false;
    return { g, tick(t, a) {
      lid.rotation.x = -(0.02 + Math.max(0, Math.sin(t * 1.4)) * 0.035 + a.charge * 0.75 + a.strike * 0.4); inner.visible = lid.rotation.x < -0.03; box.position.y = 0.2 + Math.sin(t * 1.8) * 0.015 - a.charge * 0.05; box.rotation.z = a.hurt * 0.1;
      [...ports, ...ports2].forEach((p, i) => { p.position.x = (i < 4 ? 1 : -1) * (1.08 + Math.max(0, Math.sin(t * 3 - (i % 4) * 0.9)) * 0.06 + a.charge * 0.08); }); leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 5 + i * 2.2) > 0.2 ? 1.6 : 0.1; }); scan.position.y = 0.62 + Math.sin(t * 1.7) * 0.28;
    } };
  },

  // the loop: an orange gear with one white segment out of place
  loop(k) {
    const g = k.group(), wheel = k.group(0, 1.28, 0, g), O = k.mat('#f0661f', { rough: 0.32, coat: 0.7 }), W = k.mat('#f7f4ee', { rough: 0.3, coat: 0.7 });
    const seg = (a0, a1, teeth) => { const s = new THREE.Shape(), r0 = 0.62, r1 = 0.94, r2 = 1.22, n = 8; let first = true; const to = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; if (first) { s.moveTo(x, y); first = false; } else s.lineTo(x, y); }; const steps = 90; for (let i = 0; i <= steps; i++) { const a = a0 + ((a1 - a0) * i) / steps, p = ((((a / TAU) * n) % 1) + 1) % 1; to(a, teeth && p > 0.28 && p < 0.72 ? r2 : r1); } for (let i = steps; i >= 0; i--) to(a0 + ((a1 - a0) * i) / steps, r0); s.closePath(); return slab(s, 0.46, 0.035, 3, 4); };
    const gap = TAU / 8; k.mesh(seg(gap * 0.98, TAU - gap * 0.02 - gap * 0.02, true), O, 0, 0, 0, wheel); const piece = k.group(0, 0, 0, wheel); k.mesh(seg(gap * 0.06, gap * 0.92, true), W, 0, 0, 0, piece);
    const hub = k.mesh(cyl(0.25, 0.56, 36).rotateX(Math.PI / 2), O, 0, 1.28, 0, g); k.mesh(tor(0.25, 0.03, 36), k.mat('#ffd9c0', { glow: 0.3 }), 0, 1.28, 0.28, g);
    let q = 0, last = 0;
    return { g, tick(t, a) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; q += dt * (0.55 + a.charge * 7 + a.strike * 12); wheel.rotation.z = -q; const out = Math.max(0, Math.sin(t * 1.1)) * 0.2 + a.charge * 0.35 - a.strike * 0.3; piece.position.set(Math.cos(gap / 2) * out, Math.sin(gap / 2) * out, out * 0.5); g.children[0].position.y = 1.28 + Math.abs(Math.sin(q * 4)) * 0.03; hub.scale.setScalar(1 + a.charge * 0.2); g.rotation.y = Math.sin(t * 0.6) * 0.12; } };
  },

  // the sorting office: one white tower, pipes out to five trays, letters on their way
  mailroom(k) {
    const g = k.group(), white = k.mat('#f2f4f6', { rough: 0.38, coat: 0.4 }), dark = k.mat('#23262b', { rough: 0.5 }), in1 = k.mat('#c9ced6', { rough: 0.7 }), letters = [];
    const hub = k.group(-0.95, 0, -0.1, g); k.mesh(rbox(0.9, 0.95, 0.9, 0.06), white, 0, 0.48, 0, hub); const top = k.mesh(rbox(0.9, 0.8, 0.9, 0.06), white, 0, 1.4, 0, hub); k.mesh(rbox(0.86, 0.06, 0.86, 0.02), k.lit('#ffd166', 1.4), 0, 0.98, 0, hub);
    for (let i = 0; i < 3; i++) k.mesh(rbox(0.4, 0.025, 0.02, 0.005), '#a9b1bb', 0.1, 0.34 - i * 0.07, 0.452, hub); k.mesh(rbox(0.52, 0.07, 0.04, 0.02), dark, 0, 1.46, 0.45, hub);
    const env = () => { const e = k.group(); k.mesh(rbox(0.3, 0.2, 0.035, 0.012), k.mat('#ffffff', { rough: 0.6 }), 0, 0, 0, e); k.mesh(fuse(rod([-0.14, 0.09, 0.022], [0, -0.01, 0.022], 0.008, 5), rod([0.14, 0.09, 0.022], [0, -0.01, 0.022], 0.008, 5)), '#ff6a4d', 0, 0, 0, e); return e; };
    const trays = [[0.2, 0.86], [0.95, 0.72], [1.35, 0.02], [0.62, -0.1], [0.98, -0.85]].map(([x, z], i) => { const b = k.group(x, 0, z, g); const y = 0.3; k.mesh(fuse(rbox(0.6, 0.05, 0.6, 0.02).translate(0, 0.03, 0), rbox(0.05, y * 1.6, 0.6, 0.02).translate(-0.28, y * 0.8, 0), rbox(0.05, y * 1.6, 0.6, 0.02).translate(0.28, y * 0.8, 0), rbox(0.6, y * 1.6, 0.05, 0.02).translate(0, y * 0.8, -0.28), rbox(0.6, y * 1.6, 0.05, 0.02).translate(0, y * 0.8, 0.28)), dark, 0, 0, 0, b); k.mesh(rbox(0.5, 0.02, 0.5, 0.01), in1, 0, 0.07, 0, b); for (let j = 0; j < 3; j++) { const e = env(); e.position.set(0, 0.26 + (j % 2) * 0.07, -0.14 + j * 0.13); e.rotation.x = -0.15; b.add(e); }
      const c = new THREE.CatmullRomCurve3([[-0.95 + 0.45, 1.5 - i * 0.16, -0.25 + i * 0.09], [-0.2 + i * 0.1, 1.62 - i * 0.08, z * 0.3], [x, 1.35, z * 0.9], [x, 0.62, z]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35); k.mesh(new THREE.TubeGeometry(c, 40, 0.035, 8), k.mat('#ffffff', { rough: 0.3, coat: 0.6 }), 0, 0, 0, g); k.mesh(tor(0.06, 0.025, 16).rotateX(Math.PI / 2), dark, x, 0.64, z, g); for (let j = 0; j < 2; j++) { const e = env(); g.add(e); letters.push([e, c, i * 0.23 + j * 0.5]); } return b; });
    const belt = k.mesh(rbox(0.9, 0.1, 0.44, 0.04), dark, -1.0, 0.1, 0.78, g); void belt; for (let j = 0; j < 3; j++) { const e = env(); e.position.set(-1.3 + j * 0.3, 0.18, 0.78); e.rotation.x = -Math.PI / 2; g.add(e); }
    return { g, tick(t, a) { top.position.y = 1.4 + Math.max(0, Math.sin(t * 2.2)) * 0.05 + a.charge * 0.28; letters.forEach(([e, c, o]) => { const v = (t * (0.24 + a.charge * 0.8) + o) % 1, p = c.getPointAt(v), d = c.getTangentAt(v); e.position.copy(p).add(new THREE.Vector3(0, 0.13, 0)); e.rotation.set(0, Math.atan2(-d.z, d.x), 0); e.rotateZ(d.y * 0.6); e.scale.setScalar(Math.min(1, v * 8, (1 - v) * 8)); }); trays.forEach((b, i) => { b.position.y = Math.max(0, Math.sin(t * 2.4 - i * 1.1)) * 0.04 + a.charge * 0.08; }); } };
  },

  // the cube, its angles drawn round it, answer cards in orbit
  ommc(k) {
    const g = k.group(), t1 = k.tex(512, 512, (c) => { const gr = c.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, '#c2303c'); gr.addColorStop(1, '#8f1a2a'); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 168px ${FACE}`; c.fillText('OMMC', 256, 268, 440); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 8; c.strokeRect(26, 26, 460, 460); });
    const cube = k.group(0.15, 1.28, 0, g), red = k.mat('#a8202f', { rough: 0.28, coat: 0.9 }); k.mesh(rbox(1.36, 1.36, 1.36, 0.1, 5), red, 0, 0, 0, cube);
    for (let i = 0; i < 6; i++) { const p = k.panel(1.18, 1.18, t1, { rough: 0.3, coat: 0.8 }); const q = [[0, 0, 0], [0, Math.PI / 2, 0], [0, Math.PI, 0], [0, -Math.PI / 2, 0], [-Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0]][i]; p.rotation.set(q[0], q[1], q[2]); p.position.set(0, 0, 0.683).applyEuler(p.rotation); cube.add(p); }
    const ink = k.mat('#ffd9a8', { rough: 0.4, glow: 0.5, emissive: '#ff9d5c' }), geo = k.group(0.15, 1.28, 0, g), arcs = [0, 1, 2].map((i) => { const o = k.mesh(tor(1.28 + i * 0.09, 0.014, 90), ink, 0, 0, 0, geo); o.rotation.set(i * 1.1 + 0.5, i * 0.9, 0); return o; });
    const tri = [[-1.15, -0.62, 0.55], [1.2, -0.4, 0.5], [0.1, 1.3, -0.5]]; k.mesh(fuse(rod(tri[0], tri[1], 0.013, 6), rod(tri[1], tri[2], 0.013, 6), rod(tri[2], tri[0], 0.013, 6), ...tri.map((p) => ball(0.05, 12).translate(...p))), ink, 0, 0, 0, geo);
    const card = (big, a1, b) => k.tex(384, 480, (c) => { c.fillStyle = '#fbf7f8'; c.fillRect(0, 0, 384, 480); c.fillStyle = '#7d1a28'; c.font = `700 30px ${FACE}`; c.fillText(big, 30, 62); c.fillStyle = '#26181b'; c.font = `600 34px ${FACE}`; c.fillText('f(x) = x² − x − 2', 30, 130); c.fillRect(30, 156, 260, 4); for (let i = 0; i < 2; i++) { c.fillStyle = '#e6ecfb'; c.beginPath(); c.roundRect(30, 210 + i * 120, 324, 78, 14); c.fill(); c.fillStyle = '#26181b'; c.font = `700 42px ${FACE}`; c.fillText(i ? b : a1, 54, 264 + i * 120); } });
    const cards = [['Problem 1', '211', '20'], ['Problem 2', '64', '9'], ['Problem 3', '17', '108']].map(([p, a1, b], i) => { const o = k.group(0, 0, 0, g); k.mesh(rbox(0.62, 0.78, 0.04, 0.03), '#ffffff', 0, 0, 0, o); const f = k.panel(0.58, 0.74, card(p, a1, b)); f.position.z = 0.022; o.add(f); const r = f.clone(); r.rotation.y = Math.PI; r.position.z = -0.022; o.add(r); return [o, i]; });
    return { g, tick(t, a) { cube.rotation.set(0.32 + Math.sin(t * 0.8) * 0.08, -0.5 + Math.sin(t * 0.5) * 0.35 + a.charge * 3 + a.strike * 3, 0.1); cube.position.y = 1.28 + Math.sin(t * 1.3) * 0.05; geo.position.y = cube.position.y; arcs.forEach((o, i) => { o.rotation.z = t * (0.3 + i * 0.12); o.rotation.x += 0.002 + a.charge * 0.05; }); cards.forEach(([o, i]) => { const q = t * (0.32 + a.charge * 2) + (i / 3) * TAU, r = 1.62 - a.charge * 0.2; o.position.set(0.1 + Math.cos(q) * r, 1.2 + Math.sin(t + i * 2) * 0.12 + (i - 1) * 0.3, Math.sin(q) * r * 0.62); o.rotation.set(0, Math.PI / 2 - q > 0 ? 0.2 : 0.2, Math.sin(t + i) * 0.08); o.rotation.y = -Math.cos(q) * 0.5; }); } };
  },

  // the cup, on the steps it is won on
  podium(k) {
    const g = k.group(), gold = k.mat('#ffc21a', { rough: 0.2, metal: 0.55, coat: 1, glow: 0.12, emissive: '#ff9a00' }), black = k.mat('#2d2a16', { rough: 0.35, coat: 0.6 });
    const face = (n, s, bg) => k.tex(256, 200, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 256, 200); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 120px ${FACE}`; c.fillText(n, 112, 104); c.font = `800 46px ${FACE}`; c.fillText(s, 172, 78); });
    for (const [x, h, w, n, s, bg] of [[0, 0.72, 0.98, '1', 'st', '#f39a12'], [-0.94, 0.48, 0.9, '2', 'nd', '#8d7bd8'], [0.94, 0.34, 0.9, '3', 'rd', '#e4572e']]) { k.mesh(rbox(w, h, 0.95, 0.05), k.mat('#454126', { rough: 0.4, coat: 0.5 }), x, h / 2, 0, g); k.mesh(rbox(Number(w) + 0.05, 0.06, 1.0, 0.02), k.mat('#6b6436'), x, h, 0, g); const p = k.panel(Number(w) * 0.62, Math.min(0.34, Number(h) * 0.72), face(n, s, bg), { glow: 0.15 }); p.position.set(Number(x), Number(h) / 2, 0.481); g.add(p); }
    const cup = k.group(0, 0.74, 0, g); k.mesh(rbox(0.66, 0.16, 0.56, 0.04), black, 0, 0.08, 0, cup);
    k.mesh(lathe([[0, 0.16], [0.26, 0.16], [0.27, 0.22], [0.14, 0.28], [0.08, 0.36], [0.11, 0.42], [0.07, 0.47], [0.1, 0.54], [0.3, 0.66], [0.46, 0.92], [0.52, 1.24], [0.55, 1.4], [0.59, 1.42], [0.57, 1.46], [0.5, 1.42], [0.46, 1.2], [0.36, 0.9], [0.1, 0.72], [0, 0.7]], 64), gold, 0, 0, 0, cup);
    for (const s of [-1, 1]) k.mesh(tube([[s * 0.52, 1.3, 0], [s * 0.86, 1.32, 0], [s * 0.88, 1.0, 0], [s * 0.6, 0.78, 0], [s * 0.34, 0.74, 0]], 0.045, 40), gold, 0, 0, 0, cup);
    const star = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.18, a = (i / 10) * TAU + Math.PI / 2; star.push([Math.cos(a) * r, Math.sin(a) * r]); } const st = k.mesh(slab(poly(star), 0.09, 0.02), gold, 0, 1.08, 0.46, cup); st.rotation.x = -0.2;
    const coins = Array.from({ length: 10 }, (_, i) => k.mesh(cyl(0.11, 0.035, 24).rotateX(Math.PI / 2), k.mat(i % 3 ? (i % 2 ? '#ffb01f' : '#c98a4b') : '#8d7bd8', { rough: 0.25, metal: 0.7 }), 0, 0, 0, g));
    return { g, tick(t, a) { cup.rotation.y = Math.sin(t * 0.7) * 0.35 + a.charge * 6; cup.position.y = 0.74 + Math.max(0, Math.sin(t * 1.6)) * 0.04 + a.charge * 0.25; cup.rotation.z = Math.sin(t * 1.3) * 0.02 - a.strike * 0.5; coins.forEach((c, i) => { const v = ((t * (0.42 + a.charge) + i / 10) % 1), s = i % 2 ? 1 : -1; c.position.set(s * (0.15 + v * 1.25), 2.1 + Math.sin(v * Math.PI) * 0.65 - v * v * 1.55, 0.2 + ((i * 7) % 5) * 0.09 - 0.1); c.rotation.set(t * 4 + i, t * 3, 0); c.scale.setScalar(Math.min(1, v * 6, (1 - v) * 6)); }); } };
  },
};
void gearShape; void holed;
