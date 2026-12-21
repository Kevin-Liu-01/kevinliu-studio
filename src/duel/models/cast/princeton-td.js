// The tower: coils up an eight-sided keep, and lightning off the top
import { THREE, TAU, rng, rbox, cyl, ball, tor, rod, fuse } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), v = k.mat('#4b3a86', { rough: 0.4, metal: 0.35 }), d = k.mat('#2b2350', { rough: 0.45, metal: 0.4 }), cu = k.mat('#e39a3c', { rough: 0.22, metal: 0.95 }), gl = k.mat('#b79bff', { rough: 0.2, glow: 0.9, emissive: '#8a5cff' });
  k.mesh(fuse(cyl(0.98, 0.26, 8, 0.92).translate(0, 0.13, 0), cyl(0.86, 0.2, 8, 0.8).translate(0, 0.36, 0)), d, 0, 0, 0, g); k.mesh(cyl(0.74, 0.86, 8, 0.6), v, 0, 0.88, 0, g);
  for (let i = 0; i < 8; i++) { const q = ((i + 0.5) / 8) * TAU, x = Math.cos(q), z = Math.sin(q); k.mesh(rod([x * 0.86, 0.42, z * 0.86], [x * 0.7, 1.36, z * 0.7], 0.045, 8), d, 0, 0, 0, g); if (i % 2) for (let j = 0; j < 5; j++) k.mesh(tor(0.1, 0.03, 18).rotateX(Math.PI / 2), cu, x * 0.79, 0.62 + j * 0.085, z * 0.79, g); else k.mesh(rbox(0.2, 0.4, 0.06, 0.02), gl, x * 0.68, 0.86, z * 0.68, g).rotation.y = -q + Math.PI / 2; }
  k.mesh(cyl(0.86, 0.12, 40), d, 0, 1.4, 0, g); k.mesh(tor(0.84, 0.045, 60).rotateX(Math.PI / 2), gl, 0, 1.47, 0, g); k.mesh(cyl(0.7, 0.07, 40), v, 0, 1.49, 0, g);
  for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.4, x = Math.cos(q) * 0.52, z = Math.sin(q) * 0.52; k.mesh(cyl(0.06, 0.4, 12), d, x, 1.7, z, g); for (let j = 0; j < 4; j++) k.mesh(tor(0.1, 0.028, 20).rotateX(Math.PI / 2), cu, x, 1.58 + j * 0.07, z, g); k.mesh(ball(0.085, 16), gl, x, 1.94, z, g); }
  k.mesh(cyl(0.13, 0.95, 18), d, 0, 1.95, 0, g); for (let j = 0; j < 8; j++) k.mesh(tor(0.2 - j * 0.005, 0.04, 28).rotateX(Math.PI / 2), cu, 0, 1.6 + j * 0.085, 0, g); const ring = k.group(0, 2.48, 0, g); k.mesh(tor(0.32, 0.085, 44).rotateX(Math.PI / 2), k.mat('#cbbcff', { rough: 0.15, metal: 0.9 }), 0, 0, 0, ring); const orb = k.mesh(ball(0.15, 24), k.lit('#d9c8ff', 2.2), 0, 0.06, 0, ring);
  const N = 7, S = 9, pos = new Float32Array(N * S * 6), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const zap = new THREE.LineSegments(lg, k.lit('#cdb6ff', 2.6, {})); zap.material.dispose(); zap.material = new THREE.LineBasicMaterial({ color: new THREE.Color('#c9b0ff').multiplyScalar(2.6) }); zap.frustumCulled = false; g.add(zap); let next = 0; const R = rng(3);
  return { g, tick(t, a) {
    ring.rotation.y = t; ring.position.y = 2.48 + Math.sin(t * 2) * 0.03 + a.charge * 0.12; orb.scale.setScalar(1 + Math.sin(t * 9) * 0.1 + a.charge * 1.3); gl.emissiveIntensity = 0.8 + a.charge * 2 + Math.sin(t * 5) * 0.15;
    if (t > next || t < next - 1) { next = t + 0.06; let w = 0; for (let i = 0; i < N; i++) { const q = R() * TAU, r = (i < 3 ? 0.55 : 0.9) + R() * 0.4 + a.charge * 0.7, y1 = i < 3 ? -0.5 : R() * 0.8 - 0.2, on = R() < 0.55 + a.charge; let px = 0, py = 2.54, pz = 0; for (let j = 1; j <= S; j++) { const f = j / S, x = Math.cos(q) * r * f + (R() - 0.5) * 0.16, y = 2.54 + y1 * f + (R() - 0.5) * 0.16, z = Math.sin(q) * r * f + (R() - 0.5) * 0.16; pos.set(on ? [px, py, pz, x, y, z] : [0, 2.5, 0, 0, 2.5, 0], w); w += 6; px = x; py = y; pz = z; } } lg.attributes.position.needsUpdate = true; }
  } };
}
