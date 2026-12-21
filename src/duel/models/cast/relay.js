// The relay: two halves passing the baton round
import { THREE, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), spin = k.group(0, 1.28, 0, g), half = () => { const s = new THREE.Shape(); s.moveTo(-0.98, -0.1); s.lineTo(-0.98, 0.42); s.bezierCurveTo(-0.98, 0.86, -0.72, 1.12, -0.28, 1.12); s.lineTo(0.72, 1.12); s.lineTo(0.12, 0.5); s.lineTo(-0.3, 0.5); s.lineTo(-0.3, -0.1); s.closePath(); return slab(s, 0.52, 0.07, 6, 24); };
  const h1 = k.group(0, 0, 0, spin), h2 = k.group(0, 0, 0, spin); k.mesh(half(), k.mat('#fbeee6', { rough: 0.3, coat: 0.7 }), 0.12, -0.02, 0, h1); const b = k.mesh(half(), k.mat('#a77be8', { rough: 0.3, coat: 0.7 }), 0.12, -0.02, 0, h2); void b; h2.rotation.z = Math.PI;
  const baton = k.mesh(new THREE.CapsuleGeometry(0.09, 0.5, 6, 18), k.mat('#ffd15c', { glow: 0.6, rough: 0.25 }), 0, 0, 0, g);
  return { g, tick(t, a) { const s = Math.sin(t * 0.8); spin.rotation.z = -s * 0.1 - a.charge * 1.2 - a.strike * 5; spin.rotation.y = Math.sin(t * 0.6) * 0.25; const o = 0.05 + Math.max(0, Math.sin(t * 1.6)) * 0.08 + a.charge * 0.28; h1.position.set(-o * 0.6, o, 0); h2.position.set(o * 0.6, -o, 0); spin.position.y = 1.32 + Math.sin(t * 1.3) * 0.05; const q = -t * (1.7 + a.charge * 6); baton.position.set(Math.cos(q) * 1.42, 1.32 + Math.sin(q) * 1.18, Math.sin(q * 2) * 0.2); baton.rotation.z = q; } };
}
