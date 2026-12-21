// the ice: crystals up out of the snow, taking the sky's light
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V } from '../gfx.js';
import { noise, paint, flat, scatter, rock, around } from '../land.js';

/** @type {any} */
export default {
  name: 'Aurora Shelf',
  sky: { top: '#060a26', mid: '#152a5c', low: '#3f6f94', cloud: 0, stars: 1, aurora: 1 }, sun: { at: [5, 10, 6], sky: [0.3, 0.7, 0.5], c: '#bcd6ff', k: 2.2 }, hemi: ['#8fe8d8', '#4a5f9a', 1.5], fog: ['#2f5a7c', 24, 110], exp: 1.08, env: 0.95,
  ground: { a: '#b9d2ee', b: '#e2effc', c: '#8fb0da', dirt: '#cfe2f7', line: '#5fa8ff', spark: 0.9 }, land: { hills: 1.15, rough: 1.3, near: 11 },
  air: { n: 260, color: '#ffffff', size: 0.045, drift: [0.4, 0.15], rise: -0.55 }, glow: [0.65, 0.95],
  build: ice,
};

function ice(add, tick) {
  const shard = (h, r, lean, ry) => { const g = mergeGeometries([new THREE.CylinderGeometry(r * 0.82, r, h, 6).translate(0, h / 2, 0), new THREE.ConeGeometry(r * 0.82, r * 1.6, 6).translate(0, h + r * 0.8, 0)].map((x) => x.toNonIndexed())); g.rotateZ(lean); g.rotateY(ry); return g; };
  const cl = paint(mergeGeometries([shard(2.2, 0.42, 0.06, 0), shard(1.3, 0.3, 0.5, 0.6), shard(1.5, 0.28, 0.42, 2.7), shard(0.9, 0.24, 0.7, 4.4), shard(1.1, 0.2, 0.62, 5.4)]), '#3a6fd0', '#d8fbff');
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.12, metalness: 0, flatShading: true, emissive: '#2f7fe0', emissiveIntensity: 0.35, clearcoat: 1, envMapIntensity: 1.4 });
  const near = [[-9.4, -6.6, 1.1], [9.6, -9.2, 1.5], [-5.4, -12.4, 1], [2.6, -14.8, 1.3], [12.4, -3.4, 0.9], [-14, -11.5, 1.8], [7, -18, 1.6], [-11.6, 1.4, 0.7]];
  add(scatter(cl, m, near.length + 26, (i, R) => { const s = near[i]; return s ? { x: s[0], z: s[1], s: s[2], sink: 0.2 } : { ...around(22, 58)(i, R), s: 1.2 + R() * 2.4, sink: 0.3 }; }, { seed: 6 }));
  add(scatter(paint(rock(4), '#7f9fcc', '#eef6ff'), flat(), 60, (i, R) => ({ ...around(7, 26, 2.9)(i, R), s: 0.2 + R() * R() * 1.7, sink: 0.12 }), { seed: 9 }));
  const peak = new THREE.ConeGeometry(1, 1.1, 7, 4), pp = peak.attributes.position; for (let i = 0; i < pp.count; i++) { const k = 0.75 + noise(pp.getX(i) * 4 + 3, pp.getZ(i) * 4 + pp.getY(i) * 3) * 0.55; pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k); }
  add(scatter(paint(peak, '#31518c', '#dfeeff'), flat(), 22, (i, R) => { const k = 14 + R() * 18; return { ...around(66, 104, 1.9)(i, R), s: V(k, k * (0.8 + R() * 0.5), k), sink: -k * 0.35, y: 0 }; }, { shadow: false, seed: 14 }));
  tick((t) => { m.emissiveIntensity = 0.34 + Math.sin(t * 0.9) * 0.12; });
}
