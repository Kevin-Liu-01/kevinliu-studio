// the garden: round trees lit from inside, lanterns that float over the grass
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { touch } from '../gfx.js';
import { rng, C, paint, flat, scatter, rock, trees, around } from '../land.js';

/** @type {any} */
export default {
  name: 'The Night Garden',
  sky: { top: '#1a1650', mid: '#6a4fb4', low: '#f0a2b8', cloud: 0.42, cloudC: '#c9a2e6', cloudS: '#4b3a8c', stars: 1, moon: 1 }, sun: { at: [6, 8, -9], sky: [0.42, 0.42, -0.8], c: '#e6e2ff', k: 2.6 }, hemi: ['#c9c4f0', '#5c5474', 1.7], fog: ['#a779bd', 22, 100], exp: 1.05, env: 0.8,
  ground: { a: '#5d5a86', b: '#7672a2', c: '#4f7680', dirt: '#9a92b8', mow: 1, line: '#f3e9ff' }, land: { hills: 0.8, rough: 1, near: 12 },
  grass: { n: 40000, low: '#3d3f6c', high: '#7f78b4', tip: '#dcc0ea', tall: 0.8 }, air: { n: 90, color: '#ffe9a0', size: 0.075, drift: [0.12, 0.1], rise: 0.06, blink: 1 }, glow: [0.7, 0.92],
  build: garden,
};

function garden(add, tick) {
  trees(add, { leaf: ['#4c4c86', '#c795cf'], trunk: '#443a58', n: 74, r: [19, 60], s: [1.5, 3.4], emissive: '#4a3a7a' });
  add(scatter(paint(rock(6), '#4a4180', '#8c7cc4'), flat(), 40, (i, R) => ({ ...around(7.2, 20, 2.9)(i, R), s: 0.14 + R() * R() * 1.1, sink: 0.08 }), { seed: 31 }));
  // flowers: a stem and a cup of light
  const bud = mergeGeometries([paint(new THREE.CylinderGeometry(0.02, 0.03, 0.7, 5), '#5a4a9c').translate(0, 0.35, 0), paint(new THREE.IcosahedronGeometry(0.11, 0), '#ffd9f4').translate(0, 0.74, 0)].map((x) => (x.index ? x.toNonIndexed() : x)));
  add(scatter(bud, flat({ emissive: '#e58bff', emissiveIntensity: 0.55 }), touch ? 90 : 220, (i, R) => ({ ...around(6.3, 17, 3.0)(i, R), s: 0.6 + R() * 0.9 }), { shadow: false, seed: 41, tint: 0.4 }));
  const n = 12, lan = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 20, 14).scale(1, 1.2, 1), new THREE.MeshBasicMaterial({ color: C('#ffcf8a').multiplyScalar(1.7), toneMapped: true }), n), R = rng(4), d = new THREE.Object3D();
  const p = Array.from({ length: n }, () => { const a = -Math.PI / 2 + (R() * 2 - 1) * 1.7, r = 9 + R() * 14; return [Math.cos(a) * r, 2.8 + R() * 5.5, Math.sin(a) * r, R() * 6]; });
  add(lan);
  tick((t) => { p.forEach((q, i) => { d.position.set(q[0] + Math.sin(t * 0.3 + q[3]) * 0.5, q[1] + Math.sin(t * 0.6 + q[3]) * 0.35, q[2]); d.scale.setScalar(0.7 + (i % 3) * 0.25); d.updateMatrix(); lan.setMatrixAt(i, d.matrix); }); lan.instanceMatrix.needsUpdate = true; });
}
