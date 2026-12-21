// The maze and its thread: ten gems strung from it, a phone at the end
import { THREE, TAU, FACE, rbox, cyl, ball, tor } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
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
}
