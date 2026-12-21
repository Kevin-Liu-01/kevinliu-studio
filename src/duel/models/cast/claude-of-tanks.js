// The tank: tracks that run, a turret that looks, a gun that kicks
import { THREE, TAU, rng, rbox, cyl, ball, poly, slab, fuse } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), R = rng(5);
  const camo = k.tex(512, 512, (c) => { c.fillStyle = '#c7a263'; c.fillRect(0, 0, 512, 512); for (const h of ['#a27a44', '#e0c48c', '#7c5c35']) { c.fillStyle = h; for (let i = 0; i < 15; i++) { const x = R() * 512, y = R() * 512; c.beginPath(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU, r = 18 + R() * 50; c.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r); } c.closePath(); c.fill(); } } c.strokeStyle = 'rgba(70,45,20,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.strokeRect(20 + R() * 300, 20 + R() * 300, 60 + R() * 140, 50 + R() * 90); } }); camo.wrapS = camo.wrapT = THREE.RepeatWrapping; camo.repeat.set(0.7, 0.7);
  const P = k.mat('#ffffff', { map: camo, rough: 0.72 }), D = k.mat('#3b352b', { rough: 0.7, metal: 0.3 }), T = k.mat('#2a2722', { rough: 0.85 }), O = k.mat('#5b6238', { rough: 0.8 });
  const side = poly([[-1.35, 0.42, 0.08], [1.2, 0.42, 0.1], [1.52, 0.7, 0.08], [1.1, 0.95, 0.05], [-1.42, 0.95, 0.05], [-1.5, 0.7, 0.05]]);
  const hull = k.group(0, 0, 0, g); k.mesh(slab(side, 1.25, 0.03, 2, 4).rotateY(-Math.PI / 2), P, 0, 0, 0, hull);
  for (const s of [-1, 1]) { k.mesh(rbox(0.06, 0.34, 2.7, 0.02), P, s * 0.97, 0.8, 0, hull); k.mesh(rbox(0.42, 0.05, 2.9, 0.02), P, s * 0.79, 0.97, 0, hull); }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.mesh(rbox(0.3, 0.14, 0.4, 0.03), O, s * 0.8, 1.06, -0.9 + i * 0.46, hull);
  const wheels = [], links = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) { const w = k.group(s * 0.78, 0.27, -1.12 + i * 0.373, g); k.mesh(cyl(0.23, 0.3, 24).rotateZ(Math.PI / 2), k.mat('#8c6b3f', { rough: 0.7 }), 0, 0, 0, w); k.mesh(cyl(0.1, 0.34, 6).rotateZ(Math.PI / 2), D, 0, 0, 0, w); for (let j = 0; j < 5; j++) k.mesh(ball(0.026, 8), D, s * 0.16, Math.cos((j / 5) * TAU) * 0.16, Math.sin((j / 5) * TAU) * 0.16, w); wheels.push(w); }
    const curve = new THREE.CatmullRomCurve3([[0, 0.03, -1.15], [0, 0.03, 0], [0, 0.03, 1.15], [0, 0.2, 1.5], [0, 0.5, 1.52], [0, 0.63, 1.2], [0, 0.6, 0], [0, 0.63, -1.2], [0, 0.5, -1.5], [0, 0.2, -1.48]].map((p) => new THREE.Vector3(...p)), true, 'catmullrom', 0.3);
    const m = new THREE.InstancedMesh(rbox(0.38, 0.045, 0.095, 0.015, 1), T, 72); m.castShadow = true; m.position.x = s * 0.79; g.add(m); links.push([m, curve]);
  }
  const tur = k.group(0, 0.98, -0.12, g);
  k.mesh(slab(poly([[-0.72, -0.85, 0.1], [0.72, -0.85, 0.1], [0.8, 0.1, 0.1], [0.42, 0.78, 0.08], [-0.42, 0.78, 0.08], [-0.8, 0.1, 0.1]]), 0.42, 0.09, 3, 4).rotateX(Math.PI / 2).translate(0, 0.2, 0), P, 0, 0, 0, tur);
  k.mesh(rbox(0.44, 0.3, 0.3, 0.06), P, 0, 0.2, 0.76, tur);
  const gun = k.group(0, 0.2, 0.85, tur); k.mesh(fuse(cyl(0.085, 1.5, 20, 0.07).rotateX(Math.PI / 2).translate(0, 0, 0.75), cyl(0.115, 0.36, 20).rotateX(Math.PI / 2).translate(0, 0, 0.72), cyl(0.1, 0.12, 20).rotateX(Math.PI / 2).translate(0, 0, 1.46)), P, 0, 0, 0, gun); k.mesh(new THREE.CircleGeometry(0.06, 16), '#120f0b', 0, 0, 1.523, gun);
  k.mesh(cyl(0.2, 0.13, 20), O, -0.3, 0.47, -0.2, tur); k.mesh(cyl(0.17, 0.11, 20), P, 0.32, 0.46, -0.24, tur); k.mesh(rbox(0.26, 0.22, 0.24, 0.04), O, 0.34, 0.52, 0.2, tur); k.mesh(new THREE.CircleGeometry(0.07, 16), k.lit('#7fe0ff', 1.2), 0.34, 0.54, 0.325, tur);
  const mg = k.group(-0.3, 0.6, -0.1, tur); k.mesh(fuse(rbox(0.08, 0.1, 0.36, 0.02), cyl(0.018, 0.5, 8).rotateX(Math.PI / 2).translate(0, 0.02, 0.38)), D, 0, 0, 0, mg);
  k.mesh(rbox(1.2, 0.26, 0.3, 0.05), O, 0, 0.18, -0.98, tur); const ant = k.mesh(cyl(0.012, 1.1, 6, 0.006).translate(0, 0.55, 0), D, 0.55, 0.42, -0.7, tur);
  const q = new THREE.Object3D(); let run = 0, last = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t; run += dt * (a.charge * 0.25 + a.strike * 0.5 + (a.go ?? 0));
    tur.rotation.y = Math.sin(t * 0.55) * 0.2 * (1 - a.charge) * (1 - a.strike); gun.rotation.x = -0.05 + Math.sin(t * 0.8) * 0.03 - a.charge * 0.06; gun.position.z = 0.85 - a.strike * 0.34; mg.rotation.y = Math.sin(t * 0.9) * 0.4; ant.rotation.x = Math.sin(t * 3) * 0.05 + a.strike * 0.4;
    hull.rotation.x = -a.strike * 0.05; hull.position.y = Math.sin(t * 17) * 0.004;
    for (const w of wheels) w.rotation.x = run * 12;
    for (const [m, c] of links) { for (let i = 0; i < 72; i++) { const v = (((i / 72 + run) % 1) + 1) % 1, p = c.getPointAt(v), d = c.getTangentAt(v); q.position.copy(p); q.rotation.set(-Math.atan2(d.y, d.z), 0, 0); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; if (!m.boundingSphere) m.computeBoundingSphere(); }
  } };
}
