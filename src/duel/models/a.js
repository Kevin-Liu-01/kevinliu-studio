// Nine of the cast: agent-machines to elo. Each builder takes a kit and gives back its solid and `tick(t, a)`, which
// moves its parts: `t` in seconds, `a.charge`, `a.strike` and `a.hurt` from 0 to 1. Every fighter faces +z and stands on y 0.
import { THREE, TAU, FACE, rng, sm, rbox, cyl, ball, tor, tube, rod, poly, holed, slab, gearShape, fuse, voxels, lathe } from './kit.js';

/** @type {Record<string, (k: any) => { g: any, tick?: (t: number, a: any) => void }>} */
export const A = {
  // the worker and its four parts: five gears that mesh, three small ones behind
  'agent-machines'(k) {
    const g = k.group(), white = k.mat('#f4f5f7', { rough: 0.32, coat: 0.5 }), steel = k.mat('#8d97a3', { rough: 0.35, metal: 0.8 }), dark = k.mat('#343b45', { rough: 0.4, metal: 0.6 });
    const gears = [];
    const gear = (x, y, z, r, n, m, name, big) => {
      const o = k.group(x, y, z, g), w = k.group(0, 0, 0, o);
      k.mesh(slab(gearShape(n, r * 0.92, r * 1.03, 0), 0.3, 0.025, 2, 4), m, 0, 0, 0, w);
      k.mesh(tor(r * 0.8, 0.022, 56), steel, 0, 0, 0.15, w);
      for (let i = 0; i < 6; i++) k.mesh(cyl(0.03, 0.05, 12).rotateX(Math.PI / 2), dark, Math.cos((i / 6) * TAU) * r * 0.86, Math.sin((i / 6) * TAU) * r * 0.86, 0.15, w);
      if (name) {
        const t = k.tex(512, 512, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(256, 256, 254, 0, TAU); c.fill(); c.strokeStyle = '#d3d9e0'; c.lineWidth = 3; c.setLineDash([4, 10]); c.beginPath(); c.arc(256, 256, 226, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#14181f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${big ? 78 : 62}px ${FACE}`; const l = name.split('|'); l.forEach((s, i) => c.fillText(s, 256, 256 + (i - (l.length - 1) / 2) * 74 + (big ? 10 : 0))); if (big) for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x * 7 + y * 5 + x * y) % 3) c.fillRect(214 + x * 17, 110 + y * 12, 15, 10); });
        const f = k.mesh(new THREE.CircleGeometry(r * 0.76, 56), k.mat('#ffffff', { map: t, rough: 0.4 }), 0, 0, 0.158, o); f.castShadow = false;
        const b = f.clone(); b.rotation.y = Math.PI; b.position.z = -0.158; o.add(b);
      }
      gears.push([w, n, x, y]);
      return o;
    };
    gear(0, 1.22, 0, 0.86, 48, white, 'Your|Worker', true);
    gear(-1.02, 0.52, 0.06, 0.4, 22, white, 'Sandbox'); gear(1.02, 0.5, 0.06, 0.4, 22, white, 'Tools');
    gear(1.06, 1.94, 0.02, 0.44, 24, white, 'Runtime'); gear(-0.5, 2.36, 0.03, 0.4, 22, white, 'Models');
    gear(-1.13, 1.62, -0.16, 0.3, 16, steel); gear(0.24, 2.52, -0.18, 0.24, 13, steel); gear(0.2, 0.18, -0.16, 0.26, 14, steel);
    // the frame that holds them
    k.mesh(fuse(rod([-1.02, 0.52, -0.22], [0, 1.22, -0.22], 0.05), rod([1.02, 0.5, -0.22], [0, 1.22, -0.22], 0.05), rod([1.06, 1.94, -0.22], [0, 1.22, -0.22], 0.05), rod([-0.5, 2.36, -0.22], [0, 1.22, -0.22], 0.05), rbox(1.5, 0.12, 0.7, 0.05).translate(0, 0.06, -0.2), rod([0, 0.1, -0.24], [0, 1.22, -0.24], 0.08)), dark, 0, 0, 0, g);
    const light = k.lit('#4dff8e', 1.6); const led = k.mesh(ball(0.05, 12), light, 0, 0.09, 0.2, g); void led;
    let spin = 0, last = 0;
    return { g, tick(t, a) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; spin += dt * (0.35 + a.charge * 5 + a.strike * 9); gears.forEach(([w, n], i) => { w.rotation.z = (i ? -1 : 1) * spin * (48 / n) + (i ? TAU / n / 2 : 0); }); } };
  },

  // a tabby in solid pixels
  'agent-pets'(k) {
    const g = k.group(), S = 0.075;
    const coat = (x, y, z, dark = false) => { const s = Math.sin(y * 0.95 + Math.sin(x * 0.5 + z * 0.4) * 1.6 + z * 0.55), n = ((x * 13 + y * 7 + z * 17) % 5) / 5; if (dark || s > 0.45) return n > 0.5 ? '#6f675f' : '#7d746a'; return ['#cbbfae', '#c0b4a2', '#d6cbbb', '#b8ab99'][Math.floor(n * 4)]; };
    const el = (x, y, z, cx, cy, cz, rx, ry, rz) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 < 1;
    // body and legs
    const body = voxels(k, 16, 14, 24, S, (x, y, z) => {
      const leg = (lx, lz) => Math.abs(x - lx) < 2.1 && Math.abs(z - lz) < 2.3 && y < 8;
      if (leg(3.4, 4) || leg(11.6, 4) || leg(3.4, 19) || leg(11.6, 19)) return y < 2 ? '#f2eadd' : coat(x, y, z);
      if (el(x, y, z, 7.5, 9, 11.5, 6.6, 5, 11.2)) return z > 18 && y < 11 && Math.abs(x - 7.5) < 4 ? '#f4eee3' : coat(x, y, z);
      return null;
    });
    g.add(body);
    const head = k.group(0, 0.92, 0.66, g);
    const H = voxels(k, 19, 20, 14, S, (x, y, z) => {
      const X = x - 9;
      const ear = y > 11 && Math.abs(Math.abs(X) - 6.2) < (18.6 - y) * 0.48 && z > 4 && z < 8;
      if (ear) return z === 7 && Math.abs(Math.abs(X) - 6.2) < (17 - y) * 0.36 ? '#e8b5a8' : coat(x, y, z);
      if (!el(x, y, z, 9, 7.2, 6.5, 9.2, 7.4, 6.8)) return null;
      const face = z > 9;
      if (face && Math.abs(Math.abs(X) - 4.4) < 1.7 && y > 5.4 && y < 9.6) return '#15110e';
      if (face && Math.abs(X) < 1.2 && y === 5) return '#d98274';
      if (face && Math.abs(X) < 4 && y < 5.4) return '#f6f0e6';
      if (face && y > 10.4 && Math.abs(X) % 3 < 1) return '#5e564e';
      return coat(x, y, z);
    });
    head.add(H);
    for (const s of [-1, 1]) { k.mesh(new THREE.BoxGeometry(S, S, S * 0.2), k.lit('#ffffff', 0.92), (s * 4.4 - 0.7) * S, 9.4 * S, 6.1 * S, head); k.mesh(new THREE.BoxGeometry(S * 0.6, S * 0.6, S * 0.2), k.lit('#ffffff', 0.7), (s * 4.4 + 0.7) * S, 7 * S, 6.1 * S, head); }
    for (const s of [-1, 1]) for (const y of [0.33, 0.24]) k.mesh(rbox(0.36, 0.03, 0.03, 0.01), '#ffffff', s * 0.62, y, 0.36, head).rotation.z = s * (y - 0.28) * 1.6;
    const tail = []; let p = k.group(0, 0.88, -0.82, g);
    for (let i = 0; i < 9; i++) { const seg = k.group(0, i ? 0.145 : 0, 0, p); k.mesh(new THREE.BoxGeometry(0.21, 0.16, 0.21), k.mat(i % 3 === 2 || i === 8 ? '#6a625a' : '#c3b7a6', { rough: 0.65 }), 0, 0.07, 0, seg); tail.push(seg); p = seg; }
    return { g, tick(t, a) {
      head.rotation.set(Math.sin(t * 1.3) * 0.05 - a.charge * 0.25 + a.strike * 0.35, Math.sin(t * 0.7) * 0.16 * (1 - a.charge), Math.sin(t * 0.9) * 0.05 + a.hurt * 0.4);
      head.position.y = 0.92 + Math.sin(t * 2.4) * 0.015;
      tail.forEach((s, i) => { s.rotation.x = -0.5 * (i === 0 ? 1.6 : i < 4 ? -0.2 : -0.9) * 0.55; s.rotation.z = Math.sin(t * (2 + a.charge * 6) - i * 0.45) * 0.13; });
      body.scale.y = 1 - a.charge * 0.12 + Math.sin(t * 2.4) * 0.008;
    } };
  },

  // the maze and its thread: ten gems strung from it, a phone at the end
  ariadne(k) {
    const g = k.group(), disc = k.group(-0.45, 1.28, 0, g), black = k.mat('#14101f', { rough: 0.25, coat: 1 }), lilac = k.mat('#9d7bff', { rough: 0.3, glow: 0.35 });
    k.mesh(cyl(1.12, 0.22, 80).rotateX(Math.PI / 2), black, 0, 0, 0, disc);
    k.mesh(tor(1.12, 0.1, 80), k.mat('#e6e0f5', { rough: 0.18, metal: 0.7 }), 0, 0, 0, disc);
    const rings = [];
    for (let i = 0; i < 7; i++) { const r = 0.2 + i * 0.12, gap = 0.5 + (i % 2) * 0.35, m = i % 2 ? lilac : k.mat('#5b4e86', { rough: 0.35, metal: 0.3 }), o = k.mesh(tor(r, 0.026, 64, TAU - gap), m, 0, 0, 0.12, disc); o.rotation.z = i * 2.1; rings.push(o); const b = k.mesh(tor(r, 0.026, 64, TAU - gap), m, 0, 0, -0.12, disc); b.rotation.z = i * 1.3; rings.push(b); }
    const heart = k.mesh(ball(0.1, 20), k.lit('#ffffff', 1.7), 0, 0, 0.13, disc);
    const hues = ['#4be36a', '#ff9340', '#8c5bff', '#3f8cff', '#ff4d57', '#ffd34d', '#ff7ac8'], gems = hues.map((h, i) => k.mesh([new THREE.OctahedronGeometry(0.17), new THREE.TetrahedronGeometry(0.2), new THREE.IcosahedronGeometry(0.16), new THREE.OctahedronGeometry(0.19), rbox(0.27, 0.27, 0.2, 0.05), ball(0.16, 18), new THREE.DodecahedronGeometry(0.16)][i], k.mat(h, { rough: 0.08, coat: 1, glow: 0.28 }), 0, 0, 0, g));
    const path = (s, t) => { const a = s * 3.6 + 0.9; return new THREE.Vector3(0.35 + Math.sin(a) * 1.02 + s * 0.12, 2.25 - s * 1.7 + Math.sin(t * 1.4 + s * 5) * 0.06, 0.35 + Math.cos(a) * 0.55 + Math.sin(t + s * 7) * 0.04); };
    const n = 40, th = k.mesh(new THREE.BufferGeometry(), lilac, 0, 0, 0, g);
    th.frustumCulled = false;
    const phone = k.group(0, 0, 0, g); k.mesh(rbox(0.5, 0.96, 0.08, 0.06), k.mat('#2a1c44', { rough: 0.25, coat: 1 }), 0, 0, 0, phone);
    const scr = k.panel(0.43, 0.88, k.tex(256, 512, (c) => { c.fillStyle = '#4a2f7d'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#ffffff'; c.font = `700 38px ${FACE}`; c.fillText('You’re', 28, 180); c.fillText('checked in.', 28, 226); c.fillStyle = '#c9b3ff'; c.font = `500 26px ${FACE}`; c.fillText('Color: Amethyst', 28, 280); c.fillStyle = '#8c5bff'; c.beginPath(); c.moveTo(128, 330); c.lineTo(180, 372); c.lineTo(128, 440); c.lineTo(76, 372); c.fill(); }), { glow: 0.5, emissive: '#6a48b0' }); scr.position.z = 0.043; phone.add(scr);
    let next = 0;
    return { g, tick(t, a) {
      disc.rotation.y = 0.28 + Math.sin(t * 0.6) * 0.14; disc.position.y = 1.28 + Math.sin(t * 1.1) * 0.05;
      rings.forEach((r, i) => { r.rotation.z += (i % 4 < 2 ? 1 : -1) * (0.004 + a.charge * 0.09); });
      heart.scale.setScalar(1 + a.charge * 1.4 + Math.sin(t * 3) * 0.08);
      gems.forEach((m, i) => { const p = path(0.1 + (i / gems.length) * 0.78, t), out = a.charge * 0.35; m.position.copy(p).add(new THREE.Vector3(p.x * out, 0, p.z * out)); m.rotation.set(t * 0.6 + i, t * 0.8 + i, 0); m.scale.setScalar(1 + a.charge * 0.25); });
      if (t >= next || t < next - 1) { next = t + 0.045; const pts = []; for (let i = 0; i <= n; i++) pts.push(path(i / n, t)); th.geometry.dispose(); th.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.026, 6); }
      const e = path(1, t); phone.position.set(e.x + 0.12, e.y + 0.05, e.z + 0.1); phone.rotation.set(-0.12, -0.35 + Math.sin(t) * 0.1, -0.08);
    } };
  },

  // four issues standing in the air round a globe of dots
  atlas(k) {
    const g = k.group(), books = [];
    const cover = (bg, draw) => k.tex(384, 512, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 384, 512); draw(c); c.fillStyle = 'rgba(255,255,255,.92)'; c.font = `700 24px ${FACE}`; c.fillText('Atlas', 26, 488); });
    const arts = [
      ['#16223f', (c) => { c.fillStyle = '#dbe6ff'; for (let y = 0; y < 26; y++) for (let x = 0; x < 22; x++) { const d = Math.hypot(x - 14, y - 11); if (d < 10 + Math.sin(y) * 2) { c.beginPath(); c.arc(30 + x * 15, 40 + y * 15, 5.5 - d * 0.35 + 1, 0, TAU); c.fill(); } } }],
      ['#f26a1b', (c) => { for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(${i % 2 ? '255,190,120' : '190,60,10'},.55)`; c.lineWidth = 26; c.beginPath(); for (let x = -20; x <= 404; x += 12) c.lineTo(x, 50 + i * 52 + Math.sin(x * 0.014 + i * 0.8) * 38); c.stroke(); } }],
      ['#40476e', (c) => { c.strokeStyle = '#a9c0ff'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = 170 + i * 42; c.fillStyle = `rgba(120,150,255,${0.2 + i * 0.12})`; c.beginPath(); c.moveTo(192, y); c.lineTo(316, y + 56); c.lineTo(192, y + 112); c.lineTo(68, y + 56); c.closePath(); c.fill(); c.stroke(); } }],
      ['#1b1f27', (c) => { ['#f26a1b', '#ffffff', '#8aa0b8', '#ffffff', '#f26a1b', '#8aa0b8', '#ffffff'].forEach((h, i) => { c.fillStyle = h; c.fillRect(44, 100 + i * 38, 110 + ((i * 73) % 170), 14); }); }],
    ];
    arts.forEach(([bg, d], i) => {
      const b = k.group(0, 0, 0, g); k.mesh(rbox(0.98, 1.3, 0.13, 0.02), k.mat('#f3ecdf', { rough: 0.8 }), 0.01, 0, 0, b);
      const c = k.mat('#ffffff', { map: cover(bg, d), rough: 0.35, coat: 0.6 }), h = k.mesh(rbox(1.02, 1.34, 0.025, 0.012), bg, 0, 0, -0.075, b); void h;
      const hinge = k.group(-0.51, 0, 0.075, b), f = k.mesh(rbox(1.02, 1.34, 0.025, 0.012), bg, 0.51, 0, 0, hinge); void f; const pic = k.mesh(new THREE.PlaneGeometry(1.0, 1.32), c, 0.51, 0, 0.0135, hinge); pic.castShadow = false;
      k.mesh(rbox(0.03, 1.34, 0.17, 0.012), bg, -0.51, 0, 0, b); books.push([b, hinge, i]);
    });
    const globe = k.group(0, 1.5, 0, g), dots = new THREE.InstancedMesh(ball(0.03, 8), k.mat('#ff8a3c', { glow: 0.5 }), 420), M = new THREE.Matrix4(); let n = 0;
    for (let i = 0; i < 700 && n < 420; i++) { const y = 1 - (i / 699) * 2, r = Math.sqrt(1 - y * y), q = i * 2.39996, x = Math.cos(q) * r, z = Math.sin(q) * r; if (Math.sin(x * 3 + 1) * Math.cos(y * 3.4) + Math.sin(z * 3.6 + y * 2) > -0.25) dots.setMatrixAt(n++, M.makeTranslation(x * 0.62, y * 0.62, z * 0.62)); }
    dots.count = n; globe.add(dots); k.mesh(ball(0.55, 32), k.mat('#1c2a4d', { rough: 0.3, coat: 0.7 }), 0, 0, 0, globe);
    return { g, tick(t, a) {
      globe.rotation.y = t * 0.5 + a.charge * 3; globe.position.y = 1.72 + Math.sin(t * 1.2) * 0.05; globe.scale.setScalar(1 + a.charge * 0.2);
      books.forEach(([b, h, i]) => { const q = (i - 1.5) * (0.62 + a.charge * 0.16), r = 1.28; b.position.set(Math.sin(q) * r * 1.05, 0.86 + Math.abs(i - 1.5) * 0.17 + Math.sin(t * 1.3 + i) * 0.05, Math.cos(q) * r * 0.62 - 0.1); b.rotation.set(-0.06, q * 0.75, (1.5 - i) * 0.09); h.rotation.y = -(0.12 + Math.sin(t * 0.9 + i * 1.4) * 0.08 + a.charge * 1.2 + a.strike * 0.7); });
    } };
  },

  // the party: a round yellow one with a bow and two balloons
  'bday-land'(k) {
    const g = k.group(), body = k.group(0, 0.16, 0, g), Y = k.mat('#ffd93b', { rough: 0.38, coat: 0.6 }), ink = k.mat('#2b1b12', { rough: 0.4 }), pink = k.mat('#ff5fa8', { rough: 0.28, coat: 0.8 });
    k.mesh(lathe([[0, 0], [0.62, 0], [0.88, 0.12], [0.98, 0.42], [0.92, 0.82], [0.72, 1.16], [0.42, 1.38], [0, 1.45]].map(([x, y]) => [x, y]), 56).scale(1, 1, 0.86), Y, 0, 0, 0, body);
    for (const s of [-1, 1]) {
      k.mesh(ball(0.3, 24).scale(1.15, 0.55, 1.3), Y, s * 0.4, 0.1, 0.14, g);
      k.mesh(tor(0.12, 0.034, 20, Math.PI), ink, s * 0.33, 0.84, 0.745, body).rotation.x = -0.28;
      k.mesh(ball(0.12, 18).scale(1, 0.8, 0.35), k.mat('#ffab7a', { rough: 0.5 }), s * 0.58, 0.66, 0.68, body).rotation.y = s * 0.6;
    }
    const mouth = new THREE.Shape(); mouth.moveTo(-0.2, 0); mouth.lineTo(0.2, 0); mouth.bezierCurveTo(0.2, -0.27, -0.2, -0.27, -0.2, 0);
    const lips = k.mesh(slab(mouth, 0.08, 0.02, 3), k.mat('#5a1b22', { rough: 0.5 }), 0, 0.72, 0.8, body); lips.rotation.x = -0.12;
    const bow = k.group(0, 1.5, 0.12, body); for (const s of [-1, 1]) { const l = k.mesh(ball(0.26, 24).scale(1.15, 0.82, 0.62), pink, s * 0.29, 0.02, 0, bow); l.rotation.z = s * 0.32; k.mesh(ball(0.06, 12), k.mat('#ffd6ea'), s * 0.36, 0.12, 0.15, bow); } k.mesh(ball(0.13, 18), k.mat('#e23d8b', { coat: 0.8 }), 0, 0, 0.08, bow);
    const arms = [-1, 1].map((s) => {
      const arm = k.group(s * 0.84, 0.72, 0.05, body); k.mesh(rod([0, 0, 0], [s * 0.24, 0.62, 0.05], 0.075, 14), Y, 0, 0, 0, arm); k.mesh(ball(0.12, 16), Y, s * 0.25, 0.66, 0.05, arm);
      k.mesh(tube([[s * 0.25, 0.68, 0.05], [s * 0.3, 0.9, 0.02], [s * 0.27, 1.12, 0.06]], 0.012, 12), '#ffffff', 0, 0, 0, arm);
      const b = k.group(s * 0.27, 1.12, 0.06, arm), m = k.mat(s < 0 ? '#ff4f9a' : '#46b6ff', { rough: 0.14, coat: 1 }); k.mesh(lathe([[0, 0.02], [0.06, 0.06], [0.24, 0.24], [0.32, 0.46], [0.27, 0.68], [0.13, 0.8], [0, 0.83]], 32), m, 0, 0.02, 0, b); k.mesh(cyl(0.07, 0.08, 12, 0.02), m, 0, 0, 0, b); k.mesh(ball(0.07, 12).scale(0.6, 1.2, 0.4), k.lit('#ffffff', 1.1), -0.13, 0.55, 0.24, b).rotation.z = -0.3;
      return [arm, b, s];
    });
    return { g, tick(t, a) {
      const hop = Math.abs(Math.sin(t * 2.6)) * 0.07 * (1 - a.charge); body.position.y = 0.16 + hop; body.scale.set(1 + a.charge * 0.1 - hop * 0.3, 1 - a.charge * 0.14 + hop * 0.5, 1 + a.charge * 0.1);
      body.rotation.z = Math.sin(t * 1.3) * 0.05; bow.rotation.z = Math.sin(t * 2.6) * 0.09;
      arms.forEach(([arm, b, s]) => { arm.rotation.z = s * (0.05 + Math.sin(t * 2.6 + s) * 0.12 - a.strike * 1.1 + a.charge * 0.5); b.rotation.z = -arm.rotation.z * 0.6 + Math.sin(t * 1.7 + s) * 0.08; });
      lips.scale.set(1, 1 + a.strike * 0.7 + Math.max(0, Math.sin(t * 2.6)) * 0.12, 1);
    } };
  },

  // the tank: tracks that run, a turret that looks, a gun that kicks
  'claude-of-tanks'(k) {
    const g = k.group(), R = rng(5);
    const camo = k.tex(512, 512, (c) => { c.fillStyle = '#c7a263'; c.fillRect(0, 0, 512, 512); for (const h of ['#a27a44', '#e0c48c', '#7c5c35']) { c.fillStyle = h; for (let i = 0; i < 15; i++) { const x = R() * 512, y = R() * 512; c.beginPath(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU, r = 18 + R() * 50; c.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r); } c.closePath(); c.fill(); } } c.strokeStyle = 'rgba(70,45,20,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.strokeRect(20 + R() * 300, 20 + R() * 300, 60 + R() * 140, 50 + R() * 90); } }); camo.wrapS = camo.wrapT = THREE.RepeatWrapping; camo.repeat.set(0.7, 0.7);
    const P = k.mat('#ffffff', { map: camo, rough: 0.72 }), D = k.mat('#3b352b', { rough: 0.7, metal: 0.3 }), T = k.mat('#2a2722', { rough: 0.85 }), O = k.mat('#5b6238', { rough: 0.8 });
    const side = poly([[-1.35, 0.42, 0.08], [1.2, 0.42, 0.1], [1.52, 0.7, 0.08], [1.1, 0.95, 0.05], [-1.42, 0.95, 0.05], [-1.5, 0.7, 0.05]]);
    const hull = k.group(0, 0, 0, g); k.mesh(slab(side, 1.25, 0.03, 2, 4).rotateY(-Math.PI / 2), P, 0, 0, 0, hull);
    for (const s of [-1, 1]) { k.mesh(rbox(0.06, 0.34, 2.7, 0.02), P, s * 0.97, 0.8, 0, hull); k.mesh(rbox(0.42, 0.05, 2.9, 0.02), P, s * 0.79, 0.97, 0, hull); }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.mesh(rbox(0.3, 0.14, 0.4, 0.03), O, s * 0.8, 1.06, -0.9 + i * 0.46, hull);
    const wheels = [], links = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) { const w = k.group(s * 0.78, 0.27, -1.12 + i * 0.373, g); k.mesh(cyl(0.23, 0.3, 24).rotateZ(Math.PI / 2), k.mat('#8c6b3f', { rough: 0.7 }), 0, 0, 0, w); k.mesh(cyl(0.1, 0.34, 6).rotateZ(Math.PI / 2), D, 0, 0, 0, w); for (let j = 0; j < 5; j++) k.mesh(ball(0.026, 8), D, s * 0.16, Math.cos((j / 5) * TAU) * 0.16, Math.sin((j / 5) * TAU) * 0.16, w); wheels.push(w); }
      const curve = new THREE.CatmullRomCurve3([[0, 0.03, -1.15], [0, 0.03, 0], [0, 0.03, 1.15], [0, 0.2, 1.5], [0, 0.5, 1.52], [0, 0.63, 1.2], [0, 0.6, 0], [0, 0.63, -1.2], [0, 0.5, -1.5], [0, 0.2, -1.48]].map((p) => new THREE.Vector3(...p)), true, 'catmullrom', 0.3);
      const m = new THREE.InstancedMesh(rbox(0.38, 0.045, 0.095, 0.015, 1), T, 72); m.castShadow = true; m.position.x = s * 0.79; g.add(m); links.push([m, curve]);
    }
    const tur = k.group(0, 0.98, -0.12, g);
    k.mesh(slab(poly([[-0.72, -0.85, 0.1], [0.72, -0.85, 0.1], [0.8, 0.1, 0.1], [0.42, 0.78, 0.08], [-0.42, 0.78, 0.08], [-0.8, 0.1, 0.1]]), 0.42, 0.09, 3, 4).rotateX(Math.PI / 2).translate(0, 0.2, 0), P, 0, 0, 0, tur);
    k.mesh(rbox(0.44, 0.3, 0.3, 0.06), P, 0, 0.2, 0.76, tur);
    const gun = k.group(0, 0.2, 0.85, tur); k.mesh(fuse(cyl(0.085, 1.5, 20, 0.07).rotateX(Math.PI / 2).translate(0, 0, 0.75), cyl(0.115, 0.36, 20).rotateX(Math.PI / 2).translate(0, 0, 0.72), cyl(0.1, 0.12, 20).rotateX(Math.PI / 2).translate(0, 0, 1.46)), P, 0, 0, 0, gun); k.mesh(new THREE.CircleGeometry(0.06, 16), '#120f0b', 0, 0, 1.523, gun);
    k.mesh(cyl(0.2, 0.13, 20), O, -0.3, 0.47, -0.2, tur); k.mesh(cyl(0.17, 0.11, 20), P, 0.32, 0.46, -0.24, tur); k.mesh(rbox(0.26, 0.22, 0.24, 0.04), O, 0.34, 0.52, 0.2, tur); k.mesh(new THREE.CircleGeometry(0.07, 16), k.lit('#7fe0ff', 1.2), 0.34, 0.54, 0.325, tur);
    const mg = k.group(-0.3, 0.6, -0.1, tur); k.mesh(fuse(rbox(0.08, 0.1, 0.36, 0.02), cyl(0.018, 0.5, 8).rotateX(Math.PI / 2).translate(0, 0.02, 0.38)), D, 0, 0, 0, mg);
    k.mesh(rbox(1.2, 0.26, 0.3, 0.05), O, 0, 0.18, -0.98, tur); const ant = k.mesh(cyl(0.012, 1.1, 6, 0.006).translate(0, 0.55, 0), D, 0.55, 0.42, -0.7, tur);
    const q = new THREE.Object3D(); let run = 0, last = 0;
    return { g, tick(t, a) {
      const dt = Math.min(0.1, Math.max(0, t - last)); last = t; run += dt * (a.charge * 0.25 + a.strike * 0.5 + (a.go ?? 0));
      tur.rotation.y = Math.sin(t * 0.55) * 0.2 * (1 - a.charge) * (1 - a.strike); gun.rotation.x = -0.05 + Math.sin(t * 0.8) * 0.03 - a.charge * 0.06; gun.position.z = 0.85 - a.strike * 0.34; mg.rotation.y = Math.sin(t * 0.9) * 0.4; ant.rotation.x = Math.sin(t * 3) * 0.05 + a.strike * 0.4;
      hull.rotation.x = -a.strike * 0.05; hull.position.y = Math.sin(t * 17) * 0.004;
      for (const w of wheels) w.rotation.x = run * 12;
      for (const [m, c] of links) { for (let i = 0; i < 72; i++) { const v = (((i / 72 + run) % 1) + 1) % 1, p = c.getPointAt(v), d = c.getTangentAt(v); q.position.copy(p); q.rotation.set(-Math.atan2(d.y, d.z), 0, 0); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; if (!m.boundingSphere) m.computeBoundingSphere(); }
    } };
  },

  // the fly at its console
  cotfly(k) {
    const g = k.group(), army = k.mat('#5d6f3a', { rough: 0.6 }), dark = k.mat('#26301b', { rough: 0.55 }), brass = k.mat('#c79a45', { rough: 0.3, metal: 0.85 });
    k.mesh(slab(poly([[-0.62, 0, 0.05], [0.5, 0, 0.05], [0.62, 0.62, 0.06], [0.2, 0.96, 0.06], [-0.62, 0.96, 0.05]]), 2.5, 0.04, 3, 4).rotateY(-Math.PI / 2), army, 0, 0, 0.35, g);
    const dash = k.panel(2.2, 0.4, k.tex(1024, 186, (c) => { c.fillStyle = '#10170c'; c.fillRect(0, 0, 1024, 186); c.strokeStyle = '#7dff9a'; c.fillStyle = '#7dff9a'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(330 + i * 180, 120, 62, Math.PI, TAU); c.stroke(); c.beginPath(); c.moveTo(330 + i * 180, 120); c.lineTo(330 + i * 180 + Math.cos(-2.4 + i * 0.8) * 52, 120 + Math.sin(-2.4 + i * 0.8) * 52); c.stroke(); } c.globalAlpha = 0.7; for (let i = 0; i < 22; i++) c.fillRect(36 + i * 9, 140 - ((i * 37) % 80), 5, ((i * 37) % 80) + 8); for (let i = 0; i < 6; i++) c.fillRect(830, 34 + i * 22, 60 + ((i * 53) % 100), 9); }), { glow: 0.9, emissive: '#5dff86', rough: 0.3 });
    dash.material.emissiveMap = dash.material.map; dash.position.set(0, 0.8, 0.79); dash.rotation.x = -0.87; g.add(dash);
    const face = k.panel(2.36, 0.52, k.tex(1024, 226, (c) => { c.fillStyle = '#4c5c2f'; c.fillRect(0, 0, 1024, 226); c.fillStyle = '#e9e2c2'; c.textAlign = 'center'; c.font = `700 25px ${FACE}`; ['ARM', 'HOLD', 'FIRE', 'LOAD', 'SUGAR', 'ARMOR', 'GAIT L', 'GAIT R', 'LOCK'].forEach((s, i) => c.fillText(s, 70 + i * 110.5, 122)); c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) { c.fillRect(56 + i * 110.5, 146, 28, 46); } }));
    face.position.set(0, 0.33, 0.925); face.rotation.x = -0.19; g.add(face);
    const knobs = [], levers = []; for (let i = 0; i < 9; i++) { const x = -1.02 + i * 0.255; knobs.push(k.mesh(cyl(0.055, 0.08, 20).rotateX(Math.PI / 2), brass, x, 0.46, 0.94, g)); levers.push(k.mesh(rod([0, 0, 0], [0, 0.03, 0.14], 0.018, 8), '#d8dde2', x, 0.16, 0.97, g)); }
    for (const s of [-1, 1]) { k.mesh(rbox(0.13, 0.28, 1.16, 0.05), dark, s * 1.27, 1.02, 0.3, g); k.mesh(tor(0.15, 0.03, 28), brass, s * 0.98, 0.985, 0.42, g).rotation.x = Math.PI / 2; }
    const btn = k.mesh(rbox(0.26, 0.09, 0.2, 0.03), k.mat('#8dffc0', { glow: 0.7 }), 0.6, 1.0, 0.4, g); k.mesh(cyl(0.035, 0.24, 12), '#3d7fb0', -0.62, 1.06, 0.4, g); k.mesh(ball(0.07, 14), '#3d7fb0', -0.62, 1.2, 0.4, g);
    // the fly
    const fly = k.group(0, 1.02, -0.2, g), tan = k.mat('#b98f52', { rough: 0.5 }), leg = k.mat('#8a6a3a', { rough: 0.6 });
    k.mesh(ball(0.36, 28).scale(1, 0.92, 1.1), tan, 0, 0.42, -0.1, fly); k.mesh(ball(0.38, 28).scale(0.92, 0.85, 1.5), k.mat('#8d6a37', { rough: 0.45 }), 0, 0.46, -0.72, fly); for (let i = 0; i < 4; i++) k.mesh(tor(0.33 - i * 0.045, 0.035, 32), k.mat('#4d3a20'), 0, 0.46, -0.55 - i * 0.17, fly).scale.set(0.95, 0.9, 1);
    const head = k.group(0, 0.62, 0.3, fly); k.mesh(ball(0.24, 24), tan, 0, 0, 0, head);
    for (const s of [-1, 1]) { k.mesh(new THREE.IcosahedronGeometry(0.25, 3), k.mat('#d3202b', { rough: 0.16, coat: 1, glow: 0.16, flatShading: true }), s * 0.23, 0.03, 0.07, head); k.mesh(rod([s * 0.05, 0.12, 0.2], [s * 0.1, 0.18, 0.36], 0.014, 6), leg, 0, 0, 0, head); }
    k.mesh(cyl(0.05, 0.2, 12, 0.08), '#d9bd84', 0, -0.2, 0.17, head); k.mesh(ball(0.075, 14), '#d9bd84', 0, -0.31, 0.19, head);
    k.mesh(new THREE.SphereGeometry(0.37, 32, 16, 0, TAU, 0, Math.PI * 0.48).scale(1.06, 0.86, 1.1), army, 0, 0.13, 0.02, head); k.mesh(tor(0.375, 0.03, 36).scale(1.04, 1.1, 1).rotateX(Math.PI / 2), dark, 0, 0.14, 0.02, head);
    const wings = [-1, 1].map((s) => { const w = k.group(s * 0.14, 0.72, -0.25, fly), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(s * 0.35, -0.1, s * 0.62, -0.8, s * 0.3, -1.12); sh.bezierCurveTo(s * 0.08, -1.2, -s * 0.06, -0.5, 0, 0); const m = k.mesh(new THREE.ShapeGeometry(sh, 16).rotateX(Math.PI / 2 - 0.25), k.mat('#e8f4ff', { rough: 0.1, transparent: true, opacity: 0.5, side: THREE.DoubleSide, coat: 1 }), 0, 0, 0, w); m.castShadow = false; m.scale.z = -1; m.rotation.y = Math.PI; return [w, s]; });
    const wheel = k.group(0, 1.2, 0.36, g); wheel.rotation.x = -0.55; k.mesh(tor(0.3, 0.045, 40), dark, 0, 0, 0, wheel); for (let i = 0; i < 3; i++) k.mesh(rod([0, 0, 0], [Math.cos((i / 3) * TAU + 0.5) * 0.28, Math.sin((i / 3) * TAU + 0.5) * 0.28, 0], 0.025), '#dcdcd4', 0, 0, 0, wheel); k.mesh(cyl(0.08, 0.06, 20).rotateX(Math.PI / 2), brass, 0, 0, 0.02, wheel);
    for (const s of [-1, 1]) { k.mesh(tube([[s * 0.24, 1.38, 0.02], [s * 0.5, 1.6, 0.12], [s * 0.29, 1.27, 0.36]], 0.03, 20), leg, 0, 0, 0, g); k.mesh(tube([[s * 0.28, 1.3, -0.25], [s * 0.72, 1.66, -0.1], [s * 0.78, 1.0, 0.24]], 0.028, 20), leg, 0, 0, 0, g); k.mesh(tube([[s * 0.25, 1.3, -0.45], [s * 0.86, 1.55, -0.6], [s * 1.0, 0.9, -0.24]], 0.028, 20), leg, 0, 0, 0, g); }
    return { g, tick(t, a) {
      wheel.rotation.z = Math.sin(t * 0.9) * 0.5 + a.strike * 2.4; head.rotation.set(Math.sin(t * 1.7) * 0.07 + a.charge * 0.2, Math.sin(t * 0.8) * 0.3, a.hurt * 0.4); fly.position.y = 1.02 + Math.sin(t * 2) * 0.02 + a.charge * 0.1;
      const buzz = a.charge > 0.02 || a.strike > 0.02 || Math.sin(t * 0.8) > 0.93; wings.forEach(([w, s]) => { w.rotation.z = s * (buzz ? Math.sin(t * 90) * 0.55 + 0.3 : 0.08); });
      knobs.forEach((n, i) => { n.rotation.z = Math.sin(t * 0.7 + i) * 0.6; }); levers.forEach((l, i) => { l.rotation.x = Math.sin(t * 0.9 + i * 2.2) > 0.4 ? 0.7 : 0; }); btn.position.y = 1.0 - a.strike * 0.05;
    } };
  },

  // the birthday terminal: a CRT, its keyboard, a cake with four candles
  'dedalus-terminal'(k) {
    const g = k.group(), shell = k.mat('#dfe9e0', { rough: 0.5, coat: 0.3 }), crt = k.group(-0.42, 0, 0, g);
    k.mesh(rbox(1.62, 1.34, 0.5, 0.09), shell, 0, 0.98, 0.18, crt); k.mesh(cyl(0.78, 0.75, 4, 0.5).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).scale(1.02, 0.85, 1), shell, 0, 0.98, -0.42, crt); k.mesh(rbox(1.0, 0.24, 0.8, 0.05), shell, 0, 0.2, 0, crt);
    const s = document.createElement('canvas'); s.width = 512; s.height = 400; const c = /** @type {any} */ (s.getContext('2d')), st = new THREE.CanvasTexture(s); st.colorSpace = THREE.SRGBColorSpace;
    const lines = ['$ dedalus birthday', 'four candles, one wish', '  loading party ....... ok', '  password hunt ....... ok', '  achievements ........ 12', '> make a wish_']; let shown = -1;
    const type = (n) => { if (n === shown) return; shown = n; c.fillStyle = '#062a33'; c.fillRect(0, 0, 512, 400); c.fillStyle = '#7dfbe0'; c.font = `500 31px "Katagami Mono", Menlo, monospace`; let q = n; lines.forEach((l, i) => { const w = l.slice(0, Math.max(0, q)); q -= l.length; c.fillText(w, 30, 66 + i * 54); }); c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < 400; y += 5) c.fillRect(0, y, 512, 2); st.needsUpdate = true; };
    type(200);
    const scr = k.mesh(rbox(1.3, 1.0, 0.06, 0.03), k.mat('#ffffff', { map: st, emissiveMap: st, glow: 1.0, emissive: '#ffffff', rough: 0.15, coat: 1 }), 0, 1.02, 0.42, crt); scr.geometry.dispose(); scr.geometry = new THREE.PlaneGeometry(1.3, 1.0, 16, 12); const p = scr.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * (1 - (p.getX(i) / 0.65) ** 2) * (1 - (p.getY(i) / 0.5) ** 2)); scr.geometry.computeVertexNormals(); scr.position.z = 0.436;
    const fr = holed(poly([[-0.76, -0.62, 0.08], [0.76, -0.62, 0.08], [0.76, 0.62, 0.08], [-0.76, 0.62, 0.08]]), poly([[-0.65, -0.5, 0.06], [-0.65, 0.5, 0.06], [0.65, 0.5, 0.06], [0.65, -0.5, 0.06]], THREE.Path)); k.mesh(slab(fr, 0.1, 0.02, 2), k.mat('#c3d2c8', { rough: 0.5 }), 0, 1.02, 0.45, crt);
    const kb = k.group(-0.42, 0.06, 0.86, g); kb.rotation.x = 0.1; k.mesh(rbox(1.6, 0.1, 0.52, 0.04), shell, 0, 0, 0, kb); const keys = new THREE.InstancedMesh(rbox(0.085, 0.05, 0.085, 0.015, 1), k.mat('#f7f4e6', { rough: 0.6 }), 60), M = new THREE.Matrix4(); keys.castShadow = false; kb.add(keys);
    const press = (t, k1) => { for (let i = 0; i < 60; i++) { const x = i % 15, y = Math.floor(i / 15); keys.setMatrixAt(i, M.makeTranslation(-0.71 + x * 0.1014, 0.07 - (k1 && Math.sin(t * 23 + i * 7.7) > 0.9 ? 0.03 : 0), -0.16 + y * 0.105)); } keys.instanceMatrix.needsUpdate = true; };
    const cake = k.group(0.98, 0, 0.42, g); k.mesh(cyl(0.6, 0.05, 40), k.mat('#8a9c66', { rough: 0.4 }), 0, 0.03, 0, cake); k.mesh(cyl(0.48, 0.42, 40), k.mat('#6b3d24', { rough: 0.75 }), 0, 0.26, 0, cake); k.mesh(cyl(0.487, 0.07, 40), k.mat('#f0a765'), 0, 0.24, 0, cake); k.mesh(cyl(0.5, 0.12, 40), k.mat('#fff4f2', { rough: 0.35, coat: 0.5 }), 0, 0.5, 0, cake);
    for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU, h = 0.08 + ((i * 7) % 5) * 0.03; k.mesh(new THREE.CapsuleGeometry(0.05, h, 4, 10), k.mat(i % 3 ? '#fff4f2' : '#ffb3c4', { rough: 0.35, coat: 0.5 }), Math.cos(q) * 0.475, 0.45 - h / 2, Math.sin(q) * 0.475, cake); }
    const flames = [0, 1, 2, 3].map((i) => { const q = (i / 4) * TAU + 0.5, x = Math.cos(q) * 0.24, z = Math.sin(q) * 0.24; k.mesh(cyl(0.03, 0.34, 12), k.mat(['#ff8f9c', '#8fd3ff', '#ffe08a', '#9ff0c0'][i]), x, 0.72, z, cake); return k.mesh(lathe([[0, 0], [0.045, 0.05], [0.038, 0.1], [0, 0.2]], 14), k.lit('#ffb347', 2.4), x, 0.9, z, cake); });
    const bal = [['#ff5f6d', -1.35, 2.2], ['#5fe08a', -0.95, 2.62], ['#a07bff', 1.3, 2.05], ['#4cb8ff', 0.95, 2.45]].map(([h, x, y], i) => { const b = k.group(+x, +y, -0.35, g); k.mesh(ball(0.21, 24).scale(1, 1.18, 1), k.mat(String(h), { rough: 0.12, coat: 1 }), 0, 0, 0, b); k.mesh(tube([[0, -0.24, 0], [0.05, -0.6, 0], [-0.03, -1, 0], [0.02, -1.4, 0.1]], 0.008, 16), '#ffffff', 0, 0, 0, b); return [b, +y, i]; });
    return { g, tick(t, a) {
      type(Math.floor(((t * 14) % 190)) + 10); press(t, true); flames.forEach((f, i) => f.scale.set(1 + Math.sin(t * 19 + i * 3) * 0.12, 1 + Math.sin(t * 23 + i * 5) * 0.2 + a.charge * 1.4, 1)); bal.forEach(([b, y, i]) => { b.position.y = y + Math.sin(t * 1.2 + i * 1.6) * 0.07 + a.charge * 0.2; b.rotation.z = Math.sin(t * 0.9 + i) * 0.1; });
      crt.rotation.z = Math.sin(t * 1.1) * 0.012; crt.position.z = -a.charge * 0.12 + a.strike * 0.35; cake.position.y = Math.abs(Math.sin(t * 2.1)) * 0.03 + a.charge * 0.12;
    } };
  },

  // two keycaps: a key and a zero
  elo(k) {
    const g = k.group(), w = k.mat('#f3f4f8', { rough: 0.28, coat: 0.8 }), under = k.mat('#b9c0cf', { rough: 0.5 });
    const key = k.group(-0.72, 0, 0, g), zero = k.group(0.86, 0, 0.12, g);
    const sq = (r, q) => poly([[-r, -r, q], [r, -r, q], [r, r, q], [-r, r, q]]);
    k.mesh(slab(sq(0.8, 0.32), 0.56, 0.12, 8, 16), w, 0, 0.82, 0, key); k.mesh(slab(sq(0.6, 0.26), 0.06, 0.03, 4, 16), k.mat('#ffffff', { rough: 0.22, coat: 1 }), 0, 0.85, 0.27, key); k.mesh(slab(sq(0.7, 0.3), 0.14, 0.02, 2, 16), under, 0, 0.82, -0.3, key);
    const o = holed(poly([[-0.56, -0.82, 0.42], [0.56, -0.82, 0.42], [0.56, 0.82, 0.42], [-0.56, 0.82, 0.42]]), poly([[-0.18, -0.42, 0.14], [-0.18, 0.42, 0.14], [0.18, 0.42, 0.14], [0.18, -0.42, 0.14]], THREE.Path)); k.mesh(slab(o, 0.56, 0.12, 8, 16), w, 0, 0.86, 0, zero);
    k.mesh(cyl(0.26, 0.2, 24, 0.2).rotateX(Math.PI / 2), under, 0, 0.82, -0.44, key);
    const beam = k.mesh(slab(poly([[-0.14, -0.38, 0.12], [0.14, -0.38, 0.12], [0.14, 0.38, 0.12], [-0.14, 0.38, 0.12]]), 0.2, 0.02), k.mat('#8f7bff', { glow: 0.7, rough: 0.3 }), 0, 0.86, -0.05, zero);
    return { g, tick(t, a) {
      const h = (p) => Math.max(0, Math.sin(p)) ** 2; key.position.y = h(t * 2) * 0.16 * (1 - a.charge); zero.position.y = h(t * 2 + Math.PI) * 0.16 * (1 - a.charge);
      key.rotation.set(-0.08, 0.12 + a.charge * 0.3, 0.05 + Math.sin(t * 1) * 0.03 - a.strike * 0.3); zero.rotation.set(-0.08, -0.16 - a.charge * 0.3 + a.strike * TAU, -0.1 + Math.sin(t * 1 + 1) * 0.03);
      key.position.x = -0.72 + a.charge * 0.14; zero.position.x = 0.86 - a.charge * 0.14; beam.material.emissiveIntensity = 0.6 + a.charge * 3 + Math.sin(t * 2.2) * 0.2;
    } };
  },
};
void sm;
