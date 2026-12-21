// A square bracket of pearl with a bolt hung in it
import { TAU, rbox, poly, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), pearl = k.mat('#eeeaf6', { rough: 0.14, metal: 0.25, coat: 1 }), body = k.group(0, 1.18, 0, g);
  k.mesh(slab(poly([[-1.05, -1.1, 0.06], [0.98, -1.1, 0.06], [0.98, -0.42, 0.05], [0.55, -0.42, 0.05], [0.55, -0.7, 0.03], [-0.6, -0.7, 0.03], [-0.6, 0.7, 0.03], [0.5, 0.7, 0.03], [0.5, 0.45, 0.05], [0.9, 0.45, 0.05], [0.9, 1.1, 0.06], [-1.05, 1.1, 0.06]]), 0.52, 0.06, 6, 24, 0), pearl, 0, 0, 0, body);
  const bolt = k.group(0.22, 0.02, 0.12, body), sh = poly([[-0.42, 0.42, 0.02], [0.32, 0.42, 0.02], [0.14, 0.14, 0.01], [0.72, 0.14, 0.02], [-0.02, -0.52, 0.01], [0.06, -0.14, 0.01], [-0.5, -0.14, 0.02], [-0.32, 0.1, 0.01], [-0.66, 0.1, 0.02]]);
  const bm = k.mat('#c9b8ff', { rough: 0.1, metal: 0.4, coat: 1, glow: 0.35, emissive: '#8f6bff' }); k.mesh(slab(sh, 0.24, 0.05, 5), bm, 0, 0, 0, bolt);
  const chips = Array.from({ length: 9 }, (_, i) => k.mesh(rbox(0.09, 0.09, 0.09, 0.02), i % 3 ? pearl : bm, 0, 0, 0, g));
  return { g, tick(t, a) {
    body.rotation.y = Math.sin(t * 0.8) * 0.16; body.position.y = 1.2 + Math.sin(t * 1.4) * 0.05; bolt.rotation.y = Math.sin(t * 1.1) * 0.5 + a.charge * 9; bolt.position.z = 0.12 + a.strike * 1.0; bolt.scale.setScalar(1 + a.charge * 0.25); bm.emissiveIntensity = 0.35 + a.charge * 2.5 + Math.sin(t * 3) * 0.1;
    chips.forEach((c, i) => { const q = t * (0.6 + a.charge * 3) + (i / 9) * TAU, r = 1.42 - a.charge * 0.5; c.position.set(Math.cos(q) * r, 1.2 + Math.sin(q * 2 + i) * 0.55, Math.sin(q) * r * 0.7); c.rotation.set(q, q * 1.3, 0); });
  } };
}
