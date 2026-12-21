// Four issues standing in the air round a globe of dots
import { THREE, TAU, FACE, rbox, ball } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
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
}
