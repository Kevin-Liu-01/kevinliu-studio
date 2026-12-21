// The wiki's graph: four families of notes and the links between them
import { THREE, TAU, rng, ball } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), core = k.group(0, 1.35, 0, g), R = rng(11), fam = [['#ff8a1f', -0.6, 0.0, 0.05, 0.62, 130], ['#8f5bff', 0.62, -0.42, 0.1, 0.5, 80], ['#18b890', 0.28, 0.72, -0.1, 0.42, 60], ['#ff4d8f', 0.5, 0.25, 0.35, 0.36, 50], ['#ffc83a', -0.1, -0.4, 0.4, 0.3, 24]], nodes = [];
  for (const [c, x, y, z, r, n] of fam) for (let i = 0; i < Number(n); i++) { const a = R() * TAU, b = Math.acos(2 * R() - 1), q = Number(r) * Math.cbrt(R()) * 1.12; nodes.push([Number(x) + Math.sin(b) * Math.cos(a) * q, Number(y) + Math.cos(b) * q, Number(z) + Math.sin(b) * Math.sin(a) * q, i === 0 ? 0.13 : 0.028 + R() ** 3 * 0.07, c, R() * 9]); }
  const M = new THREE.Matrix4(), C = new THREE.Color(), dots = new THREE.InstancedMesh(ball(1, 14), k.mat('#ffffff', { rough: 0.25, coat: 0.7 }), nodes.length); dots.castShadow = true;
  nodes.forEach((n, i) => dots.setColorAt(i, C.set(n[4]))); core.add(dots);
  const lp = [], lc = []; nodes.forEach((n, i) => { const near = nodes.map((m, j) => [j, (m[0] - n[0]) ** 2 + (m[1] - n[1]) ** 2 + (m[2] - n[2]) ** 2]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(1, 4); if (i % 6 === 0) near.push([Math.floor(R() * nodes.length), 0]); for (const [j] of near) { const m = nodes[j]; lp.push(n[0], n[1], n[2], m[0], m[1], m[2]); for (const q of [n, m]) { C.set(q[4]); lc.push(C.r, C.g, C.b); } } });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  const lm = k.alive(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 })); core.add(new THREE.LineSegments(lg, lm));
  return { g, tick(t, a) {
    core.rotation.y = Math.sin(t * 0.35) * 0.9 + a.charge * 2.4; core.position.y = 1.35 + Math.sin(t * 1.2) * 0.05; core.scale.setScalar(1 - a.charge * 0.22 + a.strike * 0.35); lm.opacity = 0.8 + a.charge * 0.2;
    const w = (t * 0.55) % 1; nodes.forEach((n, i) => { const pulse = Math.max(0, 1 - Math.abs((n[0] + 1.3) / 2.6 - w) * 9), s = n[3] * (1 + pulse * 0.7 + Math.sin(t * 2 + n[5]) * 0.06); M.makeScale(s, s, s).setPosition(n[0], n[1], n[2]); dots.setMatrixAt(i, M); }); dots.instanceMatrix.needsUpdate = true;
  } };
}
