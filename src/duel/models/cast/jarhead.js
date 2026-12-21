// The blue one: a slime of solid pixels with two big eyes
import { THREE, rbox, voxels } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), S = 0.098, w = 24, h = 22, d = 20, ramp = ['#16328f', '#1f45bd', '#2f5fe0', '#4a80f6', '#5aa4fb', '#62c4fd', '#8fe4fb', '#d3faff'].map((c) => c);
  const inside = (x, y, z) => { const X = (x - 11.5) / 11.8, Y = (y - 9) / (y > 9 ? 12.4 : 9.6), Z = (z - 9.5) / 9.8; return Math.abs(X) ** 2.4 + Math.abs(Y) ** 2.3 + Math.abs(Z) ** 2.4 < 1; };
  const body = k.group(0, 0, 0, g), m = voxels(k, w, h, d, S, (x, y, z) => {
    if (!inside(x, y, z)) return null;
    const l = ((11.5 - x) / 11.5) * 0.36 + ((y - 9) / 12) * 0.62 + ((z - 9.5) / 10) * 0.34 + 0.44, dith = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][(y + z) % 4][(x + z) % 4] / 16;
    return ramp[Math.max(0, Math.min(7, Math.floor(l * 7 + dith)))];
  }, { rough: 0.3, coat: 0.6 });
  body.add(m);
  const eyes = [-1, 1].map((s) => { const e = k.group(s * 0.4, 1.0, 0.985, body); for (const [x, y, c] of [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [1, 3, 0], [2, 1, 0], [2, 2, 0], [-1, 1, 0], [-1, 2, 0], [0, 4, 0], [1, 4, 0], [2, 3, 0], [-1, 3, 0]]) k.mesh(new THREE.BoxGeometry(S * 0.98, S * 0.98, S * 0.9), k.mat(c || '#0a0d18', { rough: 0.2, coat: 1 }), (x - 0.5) * S, (y - 2) * S, 0, e); for (const [x, y, q] of [[0, 3, 1], [0, 2.2, 0.62], [-0.8, 3, 0.62], [1, 0.4, 0.6]]) k.mesh(new THREE.BoxGeometry(S * q, S * q, S * 0.12), k.lit('#ffffff', 0.92), (x - 0.5) * S, (y - 2) * S, S * 0.48, e); return e; });
  const mouth = k.mesh(rbox(0.2, 0.06, 0.1, 0.02), '#0a0d18', 0, 0.66, 0.94, body);
  return { g, tick(t, a) {
    const b = Math.sin(t * 2.5), q = 1 + b * 0.035 - a.charge * 0.24 + a.strike * 0.22; body.scale.set(2 - q > 0 ? 1 / Math.sqrt(q) : 1, q, 1 / Math.sqrt(q)); body.position.y = Math.max(0, b) * 0.03; body.rotation.z = Math.sin(t * 1.25) * 0.04;
    const wink = (t % 3.7) > 3.56 ? 0.12 : 1; eyes.forEach((e) => { e.scale.y = Math.min(wink, 1 - a.hurt * 0.8); }); mouth.scale.set(1 + a.strike * 0.6, 1 + (a.charge + a.strike) * 2.6, 1);
  } };
}
