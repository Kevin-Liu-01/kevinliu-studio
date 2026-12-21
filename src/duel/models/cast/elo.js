// Two keycaps: a key and a zero
import { THREE, TAU, cyl, poly, holed, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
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
}
