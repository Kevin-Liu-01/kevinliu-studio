// The fly at its console
import { THREE, TAU, FACE, rbox, cyl, ball, tor, tube, rod, poly, slab } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), army = k.mat('#5d6f3a', { rough: 0.6 }), dark = k.mat('#26301b', { rough: 0.55 }), brass = k.mat('#c79a45', { rough: 0.3, metal: 0.85 });
  k.mesh(slab(poly([[-0.62, 0, 0.05], [0.5, 0, 0.05], [0.62, 0.62, 0.06], [0.2, 0.96, 0.06], [-0.62, 0.96, 0.05]]), 2.5, 0.04, 3, 4).rotateY(-Math.PI / 2), army, 0, 0, 0.35, g);
  const dash = k.panel(2.2, 0.4, k.tex(1024, 186, (c) => { c.fillStyle = '#10170c'; c.fillRect(0, 0, 1024, 186); c.strokeStyle = '#7dff9a'; c.fillStyle = '#7dff9a'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(330 + i * 180, 120, 62, Math.PI, TAU); c.stroke(); c.beginPath(); c.moveTo(330 + i * 180, 120); c.lineTo(330 + i * 180 + Math.cos(-2.4 + i * 0.8) * 52, 120 + Math.sin(-2.4 + i * 0.8) * 52); c.stroke(); } c.globalAlpha = 0.7; for (let i = 0; i < 22; i++) c.fillRect(36 + i * 9, 140 - ((i * 37) % 80), 5, ((i * 37) % 80) + 8); for (let i = 0; i < 6; i++) c.fillRect(830, 34 + i * 22, 60 + ((i * 53) % 100), 9); }), { glow: 0.9, emissive: '#5dff86', rough: 0.3 });
  dash.material.emissiveMap = dash.material.map; dash.position.set(0, 0.8, 0.79); dash.rotation.x = -0.87; g.add(dash);
  const face = k.panel(2.36, 0.52, k.tex(1024, 226, (c) => { c.fillStyle = '#4c5c2f'; c.fillRect(0, 0, 1024, 226); c.fillStyle = '#e9e2c2'; c.textAlign = 'center'; c.font = `700 25px ${FACE}`; ['ARM', 'HOLD', 'FIRE', 'LOAD', 'SUGAR', 'ARMOR', 'GAIT L', 'GAIT R', 'LOCK'].forEach((s, i) => c.fillText(s, 70 + i * 110.5, 122)); c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) { c.fillRect(56 + i * 110.5, 146, 28, 46); } }));
  face.position.set(0, 0.33, 0.925); face.rotation.x = -0.19; g.add(face);
  const knobs = [], levers = []; for (let i = 0; i < 9; i++) { const x = -1.02 + i * 0.255; knobs.push(k.mesh(cyl(0.055, 0.08, 20).rotateX(Math.PI / 2), brass, x, 0.46, 0.94, g)); levers.push(k.mesh(rod([0, 0, 0], [0, 0.03, 0.14], 0.018, 8), '#d8dde2', x, 0.16, 0.97, g)); }
  for (const s of [-1, 1]) { k.mesh(rbox(0.13, 0.28, 1.16, 0.05), dark, s * 1.27, 1.02, 0.3, g); k.mesh(tor(0.15, 0.03, 28), brass, s * 0.98, 0.985, 0.42, g).rotation.x = Math.PI / 2; }
  const btn = k.mesh(rbox(0.26, 0.09, 0.2, 0.03), k.mat('#8dffc0', { glow: 0.7 }), 0.6, 1.0, 0.4, g); k.mesh(cyl(0.035, 0.24, 12), '#3d7fb0', -0.62, 1.06, 0.4, g); k.mesh(ball(0.07, 14), '#3d7fb0', -0.62, 1.2, 0.4, g);
  // the fly
  const fly = k.group(0, 1.02, -0.2, g), tan = k.mat('#b98f52', { rough: 0.5 }), leg = k.mat('#8a6a3a', { rough: 0.6 });
  k.mesh(ball(0.36, 28).scale(1, 0.92, 1.1), tan, 0, 0.42, -0.1, fly); k.mesh(ball(0.38, 28).scale(0.92, 0.85, 1.5), k.mat('#8d6a37', { rough: 0.45 }), 0, 0.46, -0.72, fly); for (let i = 0; i < 4; i++) k.mesh(tor(0.33 - i * 0.045, 0.035, 32), k.mat('#4d3a20'), 0, 0.46, -0.55 - i * 0.17, fly).scale.set(0.95, 0.9, 1);
  const head = k.group(0, 0.62, 0.3, fly); k.mesh(ball(0.24, 24), tan, 0, 0, 0, head);
  for (const s of [-1, 1]) { k.mesh(new THREE.IcosahedronGeometry(0.25, 3), k.mat('#d3202b', { rough: 0.16, coat: 1, glow: 0.16, flatShading: true }), s * 0.23, 0.03, 0.07, head); k.mesh(rod([s * 0.05, 0.12, 0.2], [s * 0.1, 0.18, 0.36], 0.014, 6), leg, 0, 0, 0, head); }
  k.mesh(cyl(0.05, 0.2, 12, 0.08), '#d9bd84', 0, -0.2, 0.17, head); k.mesh(ball(0.075, 14), '#d9bd84', 0, -0.31, 0.19, head);
  k.mesh(new THREE.SphereGeometry(0.37, 32, 16, 0, TAU, 0, Math.PI * 0.48).scale(1.06, 0.86, 1.1), army, 0, 0.13, 0.02, head); k.mesh(tor(0.375, 0.03, 36).scale(1.04, 1.1, 1).rotateX(Math.PI / 2), dark, 0, 0.14, 0.02, head);
  const wings = [-1, 1].map((s) => { const w = k.group(s * 0.14, 0.72, -0.25, fly), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(s * 0.35, -0.1, s * 0.62, -0.8, s * 0.3, -1.12); sh.bezierCurveTo(s * 0.08, -1.2, -s * 0.06, -0.5, 0, 0); const m = k.mesh(new THREE.ShapeGeometry(sh, 16).rotateX(Math.PI / 2 - 0.25), k.mat('#e8f4ff', { rough: 0.1, transparent: true, opacity: 0.5, side: THREE.DoubleSide, coat: 1 }), 0, 0, 0, w); m.castShadow = false; m.scale.z = -1; m.rotation.y = Math.PI; return [w, s]; });
  const wheel = k.group(0, 1.2, 0.36, g); wheel.rotation.x = -0.55; k.mesh(tor(0.3, 0.045, 40), dark, 0, 0, 0, wheel); for (let i = 0; i < 3; i++) k.mesh(rod([0, 0, 0], [Math.cos((i / 3) * TAU + 0.5) * 0.28, Math.sin((i / 3) * TAU + 0.5) * 0.28, 0], 0.025), '#dcdcd4', 0, 0, 0, wheel); k.mesh(cyl(0.08, 0.06, 20).rotateX(Math.PI / 2), brass, 0, 0, 0.02, wheel);
  for (const s of [-1, 1]) { k.mesh(tube([[s * 0.24, 1.38, 0.02], [s * 0.5, 1.6, 0.12], [s * 0.29, 1.27, 0.36]], 0.03, 20), leg, 0, 0, 0, g); k.mesh(tube([[s * 0.28, 1.3, -0.25], [s * 0.72, 1.66, -0.1], [s * 0.78, 1.0, 0.24]], 0.028, 20), leg, 0, 0, 0, g); k.mesh(tube([[s * 0.25, 1.3, -0.45], [s * 0.86, 1.55, -0.6], [s * 1.0, 0.9, -0.24]], 0.028, 20), leg, 0, 0, 0, g); }
  return { g, tick(t, a) {
    wheel.rotation.z = Math.sin(t * 0.9) * 0.5 + a.strike * 2.4; head.rotation.set(Math.sin(t * 1.7) * 0.07 + a.charge * 0.2, Math.sin(t * 0.8) * 0.3, a.hurt * 0.4); fly.position.y = 1.02 + Math.sin(t * 2) * 0.02 + a.charge * 0.1;
    const buzz = a.charge > 0.02 || a.strike > 0.02 || Math.sin(t * 0.8) > 0.93; wings.forEach(([w, s]) => { w.rotation.z = s * (buzz ? Math.sin(t * 90) * 0.55 + 0.3 : 0.08); });
    knobs.forEach((n, i) => { n.rotation.z = Math.sin(t * 0.7 + i) * 0.6; }); levers.forEach((l, i) => { l.rotation.x = Math.sin(t * 0.9 + i * 2.2) > 0.4 ? 0.7 : 0; }); btn.position.y = 1.0 - a.strike * 0.05;
  } };
}
