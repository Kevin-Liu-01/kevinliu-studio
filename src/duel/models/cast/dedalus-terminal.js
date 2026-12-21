// The birthday terminal: a CRT, its keyboard, a cake with four candles
import { THREE, TAU, rbox, cyl, ball, tube, poly, holed, slab, lathe } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), shell = k.mat('#dfe9e0', { rough: 0.5, coat: 0.3 }), crt = k.group(-0.42, 0, 0, g);
  k.mesh(rbox(1.62, 1.34, 0.5, 0.09), shell, 0, 0.98, 0.18, crt); k.mesh(cyl(0.78, 0.75, 4, 0.5).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).scale(1.02, 0.85, 1), shell, 0, 0.98, -0.42, crt); k.mesh(rbox(1.0, 0.24, 0.8, 0.05), shell, 0, 0.2, 0, crt);
  const s = document.createElement('canvas'); s.width = 512; s.height = 400; const c = /** @type {any} */ (s.getContext('2d')), st = new THREE.CanvasTexture(s); st.colorSpace = THREE.SRGBColorSpace;
  const lines = ['$ dedalus birthday', 'four candles, one wish', '  loading party ....... ok', '  password hunt ....... ok', '  achievements ........ 12', '> make a wish_']; let shown = -1;
  const type = (n) => { if (n === shown) return; shown = n; c.fillStyle = '#062a33'; c.fillRect(0, 0, 512, 400); c.fillStyle = '#7dfbe0'; c.font = `500 31px "Katagami Mono", Menlo, monospace`; let q = n; lines.forEach((l, i) => { const w = l.slice(0, Math.max(0, q)); q -= l.length; c.fillText(w, 30, 66 + i * 54); }); c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < 400; y += 5) c.fillRect(0, y, 512, 2); st.needsUpdate = true; };
  type(200);
  const scr = k.mesh(rbox(1.3, 1.0, 0.06, 0.03), k.mat('#ffffff', { map: st, emissiveMap: st, glow: 1.0, emissive: '#ffffff', rough: 0.15, coat: 1 }), 0, 1.02, 0.42, crt); scr.geometry.dispose(); scr.geometry = new THREE.PlaneGeometry(1.3, 1.0, 16, 12); const p = scr.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * (1 - (p.getX(i) / 0.65) ** 2) * (1 - (p.getY(i) / 0.5) ** 2)); scr.geometry.computeVertexNormals(); scr.position.z = 0.436;
  const fr = holed(poly([[-0.76, -0.62, 0.08], [0.76, -0.62, 0.08], [0.76, 0.62, 0.08], [-0.76, 0.62, 0.08]]), poly([[-0.65, -0.5, 0.06], [-0.65, 0.5, 0.06], [0.65, 0.5, 0.06], [0.65, -0.5, 0.06]], THREE.Path)); k.mesh(slab(fr, 0.1, 0.02, 2), k.mat('#c3d2c8', { rough: 0.5 }), 0, 1.02, 0.45, crt);
  const kb = k.group(-0.42, 0.06, 0.86, g); kb.rotation.x = 0.1; k.mesh(rbox(1.6, 0.1, 0.52, 0.04), shell, 0, 0, 0, kb); const keys = new THREE.InstancedMesh(rbox(0.085, 0.05, 0.085, 0.015, 1), k.mat('#f7f4e6', { rough: 0.6 }), 60), M = new THREE.Matrix4(); keys.castShadow = false; kb.add(keys);
  const press = (t, k1) => { for (let i = 0; i < 60; i++) { const x = i % 15, y = Math.floor(i / 15); keys.setMatrixAt(i, M.makeTranslation(-0.71 + x * 0.1014, 0.07 - (k1 && Math.sin(t * 23 + i * 7.7) > 0.9 ? 0.03 : 0), -0.16 + y * 0.105)); } keys.instanceMatrix.needsUpdate = true; };
  const cake = k.group(0.98, 0, 0.42, g); k.mesh(cyl(0.6, 0.05, 40), k.mat('#8a9c66', { rough: 0.4 }), 0, 0.03, 0, cake); k.mesh(cyl(0.48, 0.42, 40), k.mat('#6b3d24', { rough: 0.75 }), 0, 0.26, 0, cake); k.mesh(cyl(0.487, 0.07, 40), k.mat('#f0a765'), 0, 0.24, 0, cake); k.mesh(cyl(0.5, 0.12, 40), k.mat('#fff4f2', { rough: 0.35, coat: 0.5 }), 0, 0.5, 0, cake);
  for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU, h = 0.08 + ((i * 7) % 5) * 0.03; k.mesh(new THREE.CapsuleGeometry(0.05, h, 4, 10), k.mat(i % 3 ? '#fff4f2' : '#ffb3c4', { rough: 0.35, coat: 0.5 }), Math.cos(q) * 0.475, 0.45 - h / 2, Math.sin(q) * 0.475, cake); }
  const flames = [0, 1, 2, 3].map((i) => { const q = (i / 4) * TAU + 0.5, x = Math.cos(q) * 0.24, z = Math.sin(q) * 0.24; k.mesh(cyl(0.03, 0.34, 12), k.mat(['#ff8f9c', '#8fd3ff', '#ffe08a', '#9ff0c0'][i]), x, 0.72, z, cake); return k.mesh(lathe([[0, 0], [0.045, 0.05], [0.038, 0.1], [0, 0.2]], 14), k.lit('#ffb347', 2.4), x, 0.9, z, cake); });
  const bal = [['#ff5f6d', -1.35, 2.2], ['#5fe08a', -0.95, 2.62], ['#a07bff', 1.3, 2.05], ['#4cb8ff', 0.95, 2.45]].map(([h, x, y], i) => { const b = k.group(+x, +y, -0.35, g); k.mesh(ball(0.21, 24).scale(1, 1.18, 1), k.mat(String(h), { rough: 0.12, coat: 1 }), 0, 0, 0, b); k.mesh(tube([[0, -0.24, 0], [0.05, -0.6, 0], [-0.03, -1, 0], [0.02, -1.4, 0.1]], 0.008, 16), '#ffffff', 0, 0, 0, b); return [b, +y, i]; });
  return { g, tick(t, a) {
    type(Math.floor(((t * 14) % 190)) + 10); press(t, true); flames.forEach((f, i) => f.scale.set(1 + Math.sin(t * 19 + i * 3) * 0.12, 1 + Math.sin(t * 23 + i * 5) * 0.2 + a.charge * 1.4, 1)); bal.forEach(([b, y, i]) => { b.position.y = y + Math.sin(t * 1.2 + i * 1.6) * 0.07 + a.charge * 0.2; b.rotation.z = Math.sin(t * 0.9 + i) * 0.1; });
    crt.rotation.z = Math.sin(t * 1.1) * 0.012; crt.position.z = -a.charge * 0.12 + a.strike * 0.35; cake.position.y = Math.abs(Math.sin(t * 2.1)) * 0.03 + a.charge * 0.12;
  } };
}
