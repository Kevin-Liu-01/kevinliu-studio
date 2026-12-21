// A tabby in solid pixels
import { THREE, rbox, voxels } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), S = 0.075;
  const coat = (x, y, z, dark = false) => { const s = Math.sin(y * 0.95 + Math.sin(x * 0.5 + z * 0.4) * 1.6 + z * 0.55), n = ((x * 13 + y * 7 + z * 17) % 5) / 5; if (dark || s > 0.45) return n > 0.5 ? '#6f675f' : '#7d746a'; return ['#cbbfae', '#c0b4a2', '#d6cbbb', '#b8ab99'][Math.floor(n * 4)]; };
  const el = (x, y, z, cx, cy, cz, rx, ry, rz) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 < 1;
  // body and legs
  const body = voxels(k, 16, 14, 24, S, (x, y, z) => {
    const leg = (lx, lz) => Math.abs(x - lx) < 2.1 && Math.abs(z - lz) < 2.3 && y < 8;
    if (leg(3.4, 4) || leg(11.6, 4) || leg(3.4, 19) || leg(11.6, 19)) return y < 2 ? '#f2eadd' : coat(x, y, z);
    if (el(x, y, z, 7.5, 9, 11.5, 6.6, 5, 11.2)) return z > 18 && y < 11 && Math.abs(x - 7.5) < 4 ? '#f4eee3' : coat(x, y, z);
    return null;
  });
  g.add(body);
  const head = k.group(0, 0.92, 0.66, g);
  const H = voxels(k, 19, 20, 14, S, (x, y, z) => {
    const X = x - 9;
    const ear = y > 11 && Math.abs(Math.abs(X) - 6.2) < (18.6 - y) * 0.48 && z > 4 && z < 8;
    if (ear) return z === 7 && Math.abs(Math.abs(X) - 6.2) < (17 - y) * 0.36 ? '#e8b5a8' : coat(x, y, z);
    if (!el(x, y, z, 9, 7.2, 6.5, 9.2, 7.4, 6.8)) return null;
    const face = z > 9;
    if (face && Math.abs(Math.abs(X) - 4.4) < 1.7 && y > 5.4 && y < 9.6) return '#15110e';
    if (face && Math.abs(X) < 1.2 && y === 5) return '#d98274';
    if (face && Math.abs(X) < 4 && y < 5.4) return '#f6f0e6';
    if (face && y > 10.4 && Math.abs(X) % 3 < 1) return '#5e564e';
    return coat(x, y, z);
  });
  head.add(H);
  for (const s of [-1, 1]) { k.mesh(new THREE.BoxGeometry(S, S, S * 0.2), k.lit('#ffffff', 0.92), (s * 4.4 - 0.7) * S, 9.4 * S, 6.1 * S, head); k.mesh(new THREE.BoxGeometry(S * 0.6, S * 0.6, S * 0.2), k.lit('#ffffff', 0.7), (s * 4.4 + 0.7) * S, 7 * S, 6.1 * S, head); }
  for (const s of [-1, 1]) for (const y of [0.33, 0.24]) k.mesh(rbox(0.36, 0.03, 0.03, 0.01), '#ffffff', s * 0.62, y, 0.36, head).rotation.z = s * (y - 0.28) * 1.6;
  const tail = []; let p = k.group(0, 0.88, -0.82, g);
  for (let i = 0; i < 9; i++) { const seg = k.group(0, i ? 0.145 : 0, 0, p); k.mesh(new THREE.BoxGeometry(0.21, 0.16, 0.21), k.mat(i % 3 === 2 || i === 8 ? '#6a625a' : '#c3b7a6', { rough: 0.65 }), 0, 0.07, 0, seg); tail.push(seg); p = seg; }
  return { g, tick(t, a) {
    head.rotation.set(Math.sin(t * 1.3) * 0.05 - a.charge * 0.25 + a.strike * 0.35, Math.sin(t * 0.7) * 0.16 * (1 - a.charge), Math.sin(t * 0.9) * 0.05 + a.hurt * 0.4);
    head.position.y = 0.92 + Math.sin(t * 2.4) * 0.015;
    tail.forEach((s, i) => { s.rotation.x = -0.5 * (i === 0 ? 1.6 : i < 4 ? -0.2 : -0.9) * 0.55; s.rotation.z = Math.sin(t * (2 + a.charge * 6) - i * 0.45) * 0.13; });
    body.scale.y = 1 - a.charge * 0.12 + Math.sin(t * 2.4) * 0.008;
  } };
}
