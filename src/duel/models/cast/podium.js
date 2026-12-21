// The cup, on the steps it is won on
import { TAU, FACE, rbox, cyl, tube, poly, slab, lathe } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), gold = k.mat('#ffc21a', { rough: 0.2, metal: 0.55, coat: 1, glow: 0.12, emissive: '#ff9a00' }), black = k.mat('#2d2a16', { rough: 0.35, coat: 0.6 });
  const face = (n, s, bg) => k.tex(256, 200, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 256, 200); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 120px ${FACE}`; c.fillText(n, 112, 104); c.font = `800 46px ${FACE}`; c.fillText(s, 172, 78); });
  for (const [x, h, w, n, s, bg] of [[0, 0.72, 0.98, '1', 'st', '#f39a12'], [-0.94, 0.48, 0.9, '2', 'nd', '#8d7bd8'], [0.94, 0.34, 0.9, '3', 'rd', '#e4572e']]) { k.mesh(rbox(w, h, 0.95, 0.05), k.mat('#454126', { rough: 0.4, coat: 0.5 }), x, h / 2, 0, g); k.mesh(rbox(Number(w) + 0.05, 0.06, 1.0, 0.02), k.mat('#6b6436'), x, h, 0, g); const p = k.panel(Number(w) * 0.62, Math.min(0.34, Number(h) * 0.72), face(n, s, bg), { glow: 0.15 }); p.position.set(Number(x), Number(h) / 2, 0.481); g.add(p); }
  const cup = k.group(0, 0.74, 0, g); k.mesh(rbox(0.66, 0.16, 0.56, 0.04), black, 0, 0.08, 0, cup);
  k.mesh(lathe([[0, 0.16], [0.26, 0.16], [0.27, 0.22], [0.14, 0.28], [0.08, 0.36], [0.11, 0.42], [0.07, 0.47], [0.1, 0.54], [0.3, 0.66], [0.46, 0.92], [0.52, 1.24], [0.55, 1.4], [0.59, 1.42], [0.57, 1.46], [0.5, 1.42], [0.46, 1.2], [0.36, 0.9], [0.1, 0.72], [0, 0.7]], 64), gold, 0, 0, 0, cup);
  for (const s of [-1, 1]) k.mesh(tube([[s * 0.52, 1.3, 0], [s * 0.86, 1.32, 0], [s * 0.88, 1.0, 0], [s * 0.6, 0.78, 0], [s * 0.34, 0.74, 0]], 0.045, 40), gold, 0, 0, 0, cup);
  const star = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.18, a = (i / 10) * TAU + Math.PI / 2; star.push([Math.cos(a) * r, Math.sin(a) * r]); } const st = k.mesh(slab(poly(star), 0.09, 0.02), gold, 0, 1.08, 0.46, cup); st.rotation.x = -0.2;
  const coins = Array.from({ length: 10 }, (_, i) => k.mesh(cyl(0.11, 0.035, 24).rotateX(Math.PI / 2), k.mat(i % 3 ? (i % 2 ? '#ffb01f' : '#c98a4b') : '#8d7bd8', { rough: 0.25, metal: 0.7 }), 0, 0, 0, g));
  return { g, tick(t, a) { cup.rotation.y = Math.sin(t * 0.7) * 0.35 + a.charge * 6; cup.position.y = 0.74 + Math.max(0, Math.sin(t * 1.6)) * 0.04 + a.charge * 0.25; cup.rotation.z = Math.sin(t * 1.3) * 0.02 - a.strike * 0.5; coins.forEach((c, i) => { const v = ((t * (0.42 + a.charge) + i / 10) % 1), s = i % 2 ? 1 : -1; c.position.set(s * (0.15 + v * 1.25), 2.1 + Math.sin(v * Math.PI) * 0.65 - v * v * 1.55, 0.2 + ((i * 7) % 5) * 0.09 - 0.1); c.rotation.set(t * 4 + i, t * 3, 0); c.scale.setScalar(Math.min(1, v * 6, (1 - v) * 6)); }); } };
}
