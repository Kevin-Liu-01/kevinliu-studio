// Two racers on the grid, under the lights
import { TAU, rbox, cyl, ball, tor, rod, poly, slab, fuse } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), tyre = k.mat('#2b1d1c', { rough: 0.8 }), hubm = k.mat('#d8dde4', { rough: 0.25, metal: 0.8 }), wheels = [];
  const car = (x, z, col, light, badge) => {
    const c = k.group(x, 0, z, g), P = k.mat(col, { rough: 0.24, coat: 1 }), W = k.mat(light, { rough: 0.35 });
    k.mesh(slab(poly([[-0.17, -0.95, 0.05], [0.17, -0.95, 0.05], [0.34, -0.3, 0.08], [0.32, 0.3, 0.08], [0.12, 1.1, 0.06], [-0.12, 1.1, 0.06], [-0.32, 0.3, 0.08], [-0.34, -0.3, 0.08]]), 0.26, 0.06, 4, 6).rotateX(Math.PI / 2), P, 0, 0.32, 0, c); for (const s of [-1, 1]) k.mesh(rbox(0.22, 0.2, 0.72, 0.08), P, s * 0.36, 0.3, -0.2, c);
    k.mesh(ball(0.15, 20), k.mat('#fff3cf', { rough: 0.2, coat: 1 }), 0, 0.56, -0.16, c); k.mesh(rbox(0.2, 0.06, 0.1, 0.03), '#23262b', 0, 0.58, -0.06, c); k.mesh(rbox(0.16, 0.24, 0.42, 0.06), P, 0, 0.55, -0.46, c); k.mesh(tor(0.2, 0.025, 24, Math.PI), '#23262b', 0, 0.52, -0.06, c);
    k.mesh(rbox(1.0, 0.04, 0.24, 0.02), W, 0, 0.17, 1.12, c); k.mesh(rbox(0.95, 0.05, 0.26, 0.02), W, 0, 0.8, -0.92, c); for (const s of [-1, 1]) { k.mesh(rbox(0.04, 0.17, 0.3, 0.015), P, s * 0.5, 0.22, 1.12, c); k.mesh(rbox(0.04, 0.32, 0.32, 0.015), P, s * 0.47, 0.72, -0.92, c); }
    const bp = k.panel(0.3, 0.3, k.tex(128, 128, (q) => { q.fillStyle = '#2a1512'; q.fillRect(0, 0, 128, 128); q.strokeStyle = badge; q.lineWidth = 11; if (badge === '#7dff8a') { q.strokeRect(24, 48, 34, 34); q.strokeRect(68, 48, 34, 34); } else for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(64, 64); q.lineTo(64 + Math.cos((i / 6) * TAU) * 40, 64 + Math.sin((i / 6) * TAU) * 40); q.stroke(); } })); bp.rotation.x = -Math.PI / 2; bp.position.set(0, 0.456, 0.32); c.add(bp);
    for (const [wx, wz, r, w] of [[0.5, 0.72, 0.24, 0.2], [0.52, -0.68, 0.29, 0.28]]) for (const s of [-1, 1]) { const q = k.group(s * wx, r, wz, c); k.mesh(cyl(r, w, 30).rotateZ(Math.PI / 2), tyre, 0, 0, 0, q); k.mesh(tor(r * 0.72, 0.018, 28).rotateY(Math.PI / 2), k.mat('#ffcf3a'), s * w * 0.51, 0, 0, q); k.mesh(cyl(r * 0.5, w + 0.03, 6).rotateZ(Math.PI / 2), hubm, 0, 0, 0, q); wheels.push(q); k.mesh(rod([0, 0.3, wz], [s * wx, r, wz], 0.02, 6), hubm, 0, 0, 0, c); }
    return c;
  };
  const c1 = car(-0.68, 0.1, '#ffc93a', '#ffe9a8', '#7dff8a'), c2 = car(0.68, 0.42, '#e52d27', '#ffb3a8', '#ff8a2a');
  const gan = k.group(0, 0, -1.0, g); k.mesh(fuse(rod([-1.35, 0, 0], [-1.35, 2.2, 0], 0.05), rod([1.35, 0, 0], [1.35, 2.2, 0], 0.05), rbox(2.9, 0.16, 0.16, 0.03).translate(0, 2.2, 0), rbox(2.9, 0.06, 0.1, 0.02).translate(0, 1.62, 0)), k.mat('#4a2a20', { rough: 0.45, metal: 0.4 }), 0, 0, 0, gan);
  const lamps = [0, 1, 2, 3].map((i) => { k.mesh(rbox(0.36, 0.44, 0.2, 0.05), '#231512', -0.66 + i * 0.44, 1.92, 0.04, gan); const m = k.mat('#ff3226', { glow: 0.1 + i * 0.0001, rough: 0.3 }); k.mesh(ball(0.12, 18).scale(1, 1, 0.5), m, -0.66 + i * 0.44, 1.92, 0.14, gan); return m; });
  let run = 0, last = 0;
  return { g, tick(t, a) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; run += dt * (1.5 + a.charge * 30 + a.strike * 40); wheels.forEach((w) => { w.rotation.x = run; }); const sh = 0.008 + a.charge * 0.02; c1.position.set(-0.68, Math.sin(t * 31) * sh, 0.1 - a.charge * 0.15 + a.strike * 0.5); c2.position.set(0.68, Math.sin(t * 29 + 1) * sh, 0.42 - a.charge * 0.2 + a.strike * 0.7); c1.rotation.x = -a.charge * 0.06; c2.rotation.x = -a.charge * 0.06; const n = a.charge > 0.02 ? Math.ceil(a.charge * 4) : Math.floor((t * 1.1) % 5.5); lamps.forEach((m, i) => { m.emissive.set(a.strike > 0.02 ? '#38ff6e' : '#ff2a1c'); m.emissiveIntensity = a.strike > 0.02 || i < n ? 2.6 : 0.06; }); } };
}
