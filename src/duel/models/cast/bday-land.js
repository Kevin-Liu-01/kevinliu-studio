// The party: a round yellow one with a bow and two balloons
import { THREE, cyl, ball, tor, tube, rod, slab, lathe } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), body = k.group(0, 0.16, 0, g), Y = k.mat('#ffd93b', { rough: 0.38, coat: 0.6 }), ink = k.mat('#2b1b12', { rough: 0.4 }), pink = k.mat('#ff5fa8', { rough: 0.28, coat: 0.8 });
  k.mesh(lathe([[0, 0], [0.62, 0], [0.88, 0.12], [0.98, 0.42], [0.92, 0.82], [0.72, 1.16], [0.42, 1.38], [0, 1.45]].map(([x, y]) => [x, y]), 56).scale(1, 1, 0.86), Y, 0, 0, 0, body);
  for (const s of [-1, 1]) {
    k.mesh(ball(0.3, 24).scale(1.15, 0.55, 1.3), Y, s * 0.4, 0.1, 0.14, g);
    k.mesh(tor(0.12, 0.034, 20, Math.PI), ink, s * 0.33, 0.84, 0.745, body).rotation.x = -0.28;
    k.mesh(ball(0.12, 18).scale(1, 0.8, 0.35), k.mat('#ffab7a', { rough: 0.5 }), s * 0.58, 0.66, 0.68, body).rotation.y = s * 0.6;
  }
  const mouth = new THREE.Shape(); mouth.moveTo(-0.2, 0); mouth.lineTo(0.2, 0); mouth.bezierCurveTo(0.2, -0.27, -0.2, -0.27, -0.2, 0);
  const lips = k.mesh(slab(mouth, 0.08, 0.02, 3), k.mat('#5a1b22', { rough: 0.5 }), 0, 0.72, 0.8, body); lips.rotation.x = -0.12;
  const bow = k.group(0, 1.5, 0.12, body); for (const s of [-1, 1]) { const l = k.mesh(ball(0.26, 24).scale(1.15, 0.82, 0.62), pink, s * 0.29, 0.02, 0, bow); l.rotation.z = s * 0.32; k.mesh(ball(0.06, 12), k.mat('#ffd6ea'), s * 0.36, 0.12, 0.15, bow); } k.mesh(ball(0.13, 18), k.mat('#e23d8b', { coat: 0.8 }), 0, 0, 0.08, bow);
  const arms = [-1, 1].map((s) => {
    const arm = k.group(s * 0.84, 0.72, 0.05, body); k.mesh(rod([0, 0, 0], [s * 0.24, 0.62, 0.05], 0.075, 14), Y, 0, 0, 0, arm); k.mesh(ball(0.12, 16), Y, s * 0.25, 0.66, 0.05, arm);
    k.mesh(tube([[s * 0.25, 0.68, 0.05], [s * 0.3, 0.9, 0.02], [s * 0.27, 1.12, 0.06]], 0.012, 12), '#ffffff', 0, 0, 0, arm);
    const b = k.group(s * 0.27, 1.12, 0.06, arm), m = k.mat(s < 0 ? '#ff4f9a' : '#46b6ff', { rough: 0.14, coat: 1 }); k.mesh(lathe([[0, 0.02], [0.06, 0.06], [0.24, 0.24], [0.32, 0.46], [0.27, 0.68], [0.13, 0.8], [0, 0.83]], 32), m, 0, 0.02, 0, b); k.mesh(cyl(0.07, 0.08, 12, 0.02), m, 0, 0, 0, b); k.mesh(ball(0.07, 12).scale(0.6, 1.2, 0.4), k.lit('#ffffff', 1.1), -0.13, 0.55, 0.24, b).rotation.z = -0.3;
    return [arm, b, s];
  });
  return { g, tick(t, a) {
    const hop = Math.abs(Math.sin(t * 2.6)) * 0.07 * (1 - a.charge); body.position.y = 0.16 + hop; body.scale.set(1 + a.charge * 0.1 - hop * 0.3, 1 - a.charge * 0.14 + hop * 0.5, 1 + a.charge * 0.1);
    body.rotation.z = Math.sin(t * 1.3) * 0.05; bow.rotation.z = Math.sin(t * 2.6) * 0.09;
    arms.forEach(([arm, b, s]) => { arm.rotation.z = s * (0.05 + Math.sin(t * 2.6 + s) * 0.12 - a.strike * 1.1 + a.charge * 0.5); b.rotation.z = -arm.rotation.z * 0.6 + Math.sin(t * 1.7 + s) * 0.08; });
    lips.scale.set(1, 1 + a.strike * 0.7 + Math.max(0, Math.sin(t * 2.6)) * 0.12, 1);
  } };
}
