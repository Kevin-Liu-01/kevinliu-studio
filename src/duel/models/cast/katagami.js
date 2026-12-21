// The letter, still being drawn: paper, a red outline, its points and handles
import { THREE, rbox, cyl, ball, rod, poly, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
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
}
