// the terrace: a white floor in the sky, windows standing round it
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V } from '../gfx.js';
import { TAU, noise, paint, scatter } from '../land.js';

/** @type {any} */
export default {
  name: 'The Glass Terrace',
  sky: { top: '#3c9ee6', mid: '#8fd0f2', low: '#d6eefa', cloud: 0.55, cloudC: '#ffffff', cloudS: '#b9d8ec' }, sun: { at: [-6, 12, 8], c: '#fff6e8', k: 2.5 }, hemi: ['#d5ebf8', '#8fa6b4', 0.75], fog: ['#a9d6ee', 48, 210], exp: 0.8, env: 0.5,
  ground: { a: '#b7cbd6', b: '#d3e1e8', c: '#87a3b2', dirt: '#ffffff', line: '#1a8fb0', tile: 2, worn: 0, spark: 0.6 }, land: { hills: 0, rough: 0, near: 100 },
  air: { n: 40, color: '#ffffff', size: 0.045, drift: [0.25, 0.1], rise: 0.08 }, glow: [0.35, 1.05],
  disc: 15.5, build: terrace,
};

function terrace(add, tick) {
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 14.6, 1.1, 96, 1, true).translate(0, -0.56, 0), new THREE.MeshStandardMaterial({ color: '#dbe7ed', roughness: 0.5 })); add(edge);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(15.5, 0.12, 10, 140).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#33b6d4', emissive: '#33b6d4', emissiveIntensity: 0.5, roughness: 0.3 })); add(rim);
  const panes = [[-10.4, 2.7, -8.6, 3.9, 2.6, '#ff7a59'], [-4.6, 3.7, -13.4, 4.8, 3.1, '#33b6d4'], [4.4, 2.8, -13.8, 4, 2.7, '#ffc53d'], [11, 3.6, -9, 4.2, 3, '#7b6cf6'], [13.4, 2.8, -1.5, 3.4, 2.4, '#35b779'], [-13.2, 2.9, -0.8, 3.6, 2.6, '#4d8dff'], [1, 9.4, -17, 6.2, 3.6, '#ff8fc0'], [-12, 8.2, -15, 5, 3.4, '#35b779'], [13.5, 9, -16, 5.4, 3.6, '#ff7a59']];
  const list = [];
  for (const [i, [x, y, z, w, h, hue]] of panes.entries()) {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round((512 * +h) / +w); const g = c.getContext('2d'), H = c.height;
    if (g) {
      g.fillStyle = '#fbfdff'; g.fillRect(0, 0, 512, H); g.fillStyle = '#e7eff4'; g.fillRect(0, 0, 512, 44); ['#ff7a59', '#ffc53d', '#35b779'].forEach((q, k) => { g.fillStyle = q; g.beginPath(); g.arc(24 + k * 24, 22, 7.5, 0, TAU); g.fill(); });
      g.fillStyle = String(hue);
      if (i % 3 === 0) { g.fillRect(28, 72, 190, H - 104); g.fillStyle = '#d3dfe7'; for (let k = 0; k < 6; k++) g.fillRect(244, 76 + k * 34, k % 3 === 2 ? 150 : 232, 14); }
      else if (i % 3 === 1) { for (let k = 0; k < 9; k++) { const q = 40 + noise(k * 2.1, i) * (H - 150); g.globalAlpha = 0.45 + k * 0.06; g.fillRect(30 + k * 51, H - 28 - q, 36, q); } g.globalAlpha = 1; }
      else { for (let k = 0; k < 6; k++) { g.globalAlpha = k % 2 ? 0.35 : 0.95; g.beginPath(); g.roundRect(28 + (k % 3) * 156, 70 + Math.floor(k / 3) * ((H - 96) / 2), 142, (H - 120) / 2, 14); g.fill(); } g.globalAlpha = 1; }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const s = new THREE.Group(), front = new THREE.Mesh(new THREE.PlaneGeometry(+w - 0.16, +h - 0.16), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.05 }));
    const slab = new THREE.Mesh(new RoundedBoxGeometry(+w, +h, 0.22, 3, 0.1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); front.position.z = 0.115; slab.castShadow = +y < 6;
    s.add(slab, front); s.position.set(+x, +y, +z); s.lookAt(0, +y * 0.5, 3); add(s); list.push([s, +y, i]);
  }
  // cloud tops below the edge
  const puff = paint(mergeGeometries([[0, 0, 0, 1], [0.9, -0.1, 0.2, 0.75], [-0.95, -0.12, -0.1, 0.8], [0.3, 0.45, -0.3, 0.7], [-0.4, 0.3, 0.4, 0.6]].map(([x, y, z, s]) => new THREE.SphereGeometry(s, 14, 10).translate(x, y, z))), '#c9e2f0', '#ffffff');
  add(scatter(puff, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#dff1fa', emissiveIntensity: 0.35 }), 90, (i, R) => { const a = R() * TAU, r = 17.5 + R() * 62, s = 1.6 + R() * 3.8; return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: -2.2 - R() * 1.4 + r * 0.012, s: V(s * 1.5, s * 0.8, s) }; }, { shadow: false, seed: 12, tint: 0.05 }));
  tick((t) => { for (const [s, y, i] of list) s.position.y = y + Math.sin(t * 0.5 + i * 1.7) * 0.14; });
}
