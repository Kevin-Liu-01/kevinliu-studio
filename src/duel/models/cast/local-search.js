// The box that searches the machine it stands on: a lid, a light, four ports
import { FACE, rbox, cyl, ball } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), box = k.group(0, 0.2, 0, g), shell = k.mat('#24262a', { rough: 0.34, metal: 0.25, coat: 0.6 }), teal = '#22b8b0', tm = k.mat(teal, { rough: 0.25, glow: 0.9 });
  k.mesh(rbox(2.1, 1.12, 1.5, 0.08), shell, 0, 0.56, 0, box); const lid = k.group(0, 1.14, -0.72, box); k.mesh(rbox(2.14, 0.16, 1.54, 0.07), k.mat('#303338', { rough: 0.3, metal: 0.3, coat: 0.6 }), 0, 0.07, 0.72, lid); k.mesh(rbox(1.5, 0.02, 0.95, 0.01), k.mat('#3d4147', { rough: 0.4 }), -0.1, 0.155, 0.72, lid);
  const inner = k.mesh(rbox(1.9, 0.05, 1.3, 0.02), k.lit(teal, 2.2), 0, 1.1, 0, box);
  const leds = ['#3bf0e2', '#9aa2ab', '#9aa2ab'].map((c, i) => k.mesh(ball(0.055, 14).scale(1, 0.5, 1), k.mat(c, { glow: i ? 0.05 : 1.6, rough: 0.2 }), 0.68 + i * 0.13, 0.155, 0.26, lid));
  const label = k.panel(1.5, 0.66, k.tex(768, 338, (c) => { c.fillStyle = '#c9f3ee'; c.fillRect(0, 0, 768, 338); c.fillStyle = '#101316'; c.save(); c.transform(1, 0, -0.32, 1, 60, 0); c.beginPath(); c.moveTo(150, 60); c.lineTo(700, 60); c.lineTo(676, 110); c.lineTo(712, 130); c.lineTo(670, 200); c.lineTo(700, 232); c.lineTo(650, 282); c.lineTo(110, 282); c.lineTo(136, 236); c.lineTo(98, 214); c.lineTo(146, 140); c.lineTo(112, 112); c.fill(); c.fillStyle = '#c9f3ee'; c.font = `900 190px ${FACE}`; c.textAlign = 'center'; c.fillText('/LS', 402, 238); c.restore(); }), { glow: 0.35, emissive: '#9fe8e0' }); label.position.set(-0.05, 0.62, 0.757); box.add(label);
  for (let i = 0; i < 3; i++) k.mesh(rbox(0.7, 0.018, 0.02, 0.005), '#565c64', 0.2, 0.16 - i * 0.045 + 0.02, 0.752, box);
  const ports = [0, 1, 2, 3].map((i) => k.mesh(cyl(0.12, 0.16, 6).rotateZ(Math.PI / 2), tm, 1.08, 0.94 - i * 0.255, 0.42, box)), ports2 = [0, 1, 2, 3].map((i) => k.mesh(cyl(0.12, 0.16, 6).rotateZ(Math.PI / 2), tm, -1.08, 0.94 - i * 0.255, 0.42, box));
  for (const [x, z] of [[-0.8, 0.5], [0.8, 0.5], [-0.8, -0.5], [0.8, -0.5]]) k.mesh(cyl(0.13, 0.22, 18, 0.17), k.mat('#15171a', { rough: 0.8 }), x, 0.1, z, g);
  const scan = k.mesh(rbox(1.5, 0.02, 0.02, 0.005), k.lit('#ffffff', 1.6), -0.05, 0.6, 0.775, box); scan.castShadow = false;
  return { g, tick(t, a) {
    lid.rotation.x = -(0.02 + Math.max(0, Math.sin(t * 1.4)) * 0.035 + a.charge * 0.75 + a.strike * 0.4); inner.visible = lid.rotation.x < -0.03; box.position.y = 0.2 + Math.sin(t * 1.8) * 0.015 - a.charge * 0.05; box.rotation.z = a.hurt * 0.1;
    [...ports, ...ports2].forEach((p, i) => { p.position.x = (i < 4 ? 1 : -1) * (1.08 + Math.max(0, Math.sin(t * 3 - (i % 4) * 0.9)) * 0.06 + a.charge * 0.08); }); leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 5 + i * 2.2) > 0.2 ? 1.6 : 0.1; }); scan.position.y = 0.62 + Math.sin(t * 1.7) * 0.28;
  } };
}
