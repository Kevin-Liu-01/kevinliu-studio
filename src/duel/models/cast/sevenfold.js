// Seven sheets fanned from one paper, four inks beside them
import { FACE, rbox, cyl } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), sheets = [], green = ['#f4faee', '#e6f3da', '#d3eac2', '#bfe0a9', '#a9d58f', '#93c976', '#7cbc5e'];
  const page = (i) => k.tex(384, 500, (c) => { c.fillStyle = green[i]; c.fillRect(0, 0, 384, 500); c.fillStyle = '#2f5a26'; c.textAlign = 'center'; c.font = `700 25px ${FACE}`; if (!i) { c.fillText('Attention Is', 192, 62); c.fillText('All You Need', 192, 94); } else { c.font = `800 54px ${FACE}`; c.fillText(String(i + 1), 192, 82); } for (let r = 0; r < 15; r++) { c.globalAlpha = r % 5 === 1 ? 0.95 : 0.35; c.fillStyle = r % 5 === 1 ? '#5cae3c' : '#2f5a26'; c.fillRect(38, 128 + r * 23, r % 5 === 4 ? 180 : 308, r % 5 === 1 ? 15 : 9); } c.globalAlpha = 1; });
  for (let i = 6; i >= 0; i--) { const p = k.group(0, 0.12, 0, g), in1 = k.group(0, 1.12, 0, p); k.mesh(rbox(1.32, 1.76, 0.045, 0.02), k.mat(green[i], { rough: 0.7 }), 0, 0, 0, in1); const f = k.panel(1.28, 1.72, page(i), { rough: 0.65 }); f.position.z = 0.0235; in1.add(f); sheets.push([p, i, in1]); }
  const inks = [['#7ff05a', -1.24, 0.42], ['#ff9b2e', -0.86, 0.62], ['#ffe14a', -1.0, 0.24], ['#22201c', -0.62, 0.36]].map(([c, x, z], i) => { const o = k.group(Number(x), 0, 0.75 + Number(z) * 0.4, g); k.mesh(cyl(0.2, 0.13, 36), k.mat('#26180f', { rough: 0.4 }), 0, 0.07, 0, o); k.mesh(cyl(0.17, 0.14, 36), k.mat(String(c), { rough: 0.2, coat: 1, glow: 0.12 }), 0, 0.075, 0, o); return [o, i]; });
  const beam = k.mesh(rbox(1.36, 0.03, 0.05, 0.01), k.lit('#c9ff9a', 1.7), 0, 1.2, 0.2, g); beam.castShadow = false;
  return { g, tick(t, a) { sheets.forEach(([p, i, in1]) => { const f = (i - 1.5) * (0.13 + a.charge * 0.13 + Math.sin(t * 0.9) * 0.012); p.rotation.z = -f; p.position.set(i * 0.03, 0.12, -i * 0.075 + 0.1); in1.rotation.y = Math.sin(t * 1.2 - i * 0.45) * 0.07 + a.strike * (0.3 + i * 0.12); in1.position.y = 1.12 + Math.sin(t * 1.4 - i * 0.5) * 0.02 + a.charge * i * 0.03; }); inks.forEach(([o, i]) => { o.position.y = Math.max(0, Math.sin(t * 2.6 - i * 1.3)) * 0.14 + a.charge * 0.35; o.rotation.y = t; }); beam.position.y = 1.24 + Math.sin(t * 1.5) * 0.7; } };
}
