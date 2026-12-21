// The loop: an orange gear with one white segment out of place
import { THREE, TAU, cyl, tor, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), wheel = k.group(0, 1.28, 0, g), O = k.mat('#f0661f', { rough: 0.32, coat: 0.7 }), W = k.mat('#f7f4ee', { rough: 0.3, coat: 0.7 });
  const seg = (a0, a1, teeth) => { const s = new THREE.Shape(), r0 = 0.62, r1 = 0.94, r2 = 1.22, n = 8; let first = true; const to = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; if (first) { s.moveTo(x, y); first = false; } else s.lineTo(x, y); }; const steps = 90; for (let i = 0; i <= steps; i++) { const a = a0 + ((a1 - a0) * i) / steps, p = ((((a / TAU) * n) % 1) + 1) % 1; to(a, teeth && p > 0.28 && p < 0.72 ? r2 : r1); } for (let i = steps; i >= 0; i--) to(a0 + ((a1 - a0) * i) / steps, r0); s.closePath(); return slab(s, 0.46, 0.035, 3, 4); };
  const gap = TAU / 8; k.mesh(seg(gap * 0.98, TAU - gap * 0.02 - gap * 0.02, true), O, 0, 0, 0, wheel); const piece = k.group(0, 0, 0, wheel); k.mesh(seg(gap * 0.06, gap * 0.92, true), W, 0, 0, 0, piece);
  const hub = k.mesh(cyl(0.25, 0.56, 36).rotateX(Math.PI / 2), O, 0, 1.28, 0, g); k.mesh(tor(0.25, 0.03, 36), k.mat('#ffd9c0', { glow: 0.3 }), 0, 1.28, 0.28, g);
  let q = 0, last = 0;
  return { g, tick(t, a) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; q += dt * (0.55 + a.charge * 7 + a.strike * 12); wheel.rotation.z = -q; const out = Math.max(0, Math.sin(t * 1.1)) * 0.2 + a.charge * 0.35 - a.strike * 0.3; piece.position.set(Math.cos(gap / 2) * out, Math.sin(gap / 2) * out, out * 0.5); g.children[0].position.y = 1.28 + Math.abs(Math.sin(q * 4)) * 0.03; hub.scale.setScalar(1 + a.charge * 0.2); g.rotation.y = Math.sin(t * 0.6) * 0.12; } };
}
