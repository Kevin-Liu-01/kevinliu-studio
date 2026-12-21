// the meadow: a stand of people round the far side, flags and floodlights
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { touch, calm } from '../gfx.js';
import { rng, C, paint, move, flat, windU, mood, trees } from '../land.js';

/** @type {any} */
export default {
  name: 'The Meadow Ground',
  sky: { top: '#2f7fdc', mid: '#8fc8f2', low: '#e4f1f4', cloud: 0.62, cloudC: '#ffffff', cloudS: '#a9bfdb' }, sun: { at: [-7, 11, 7], c: '#fff0d2', k: 3.3 }, hemi: ['#cfe4ff', '#6f8a4a', 1.15], fog: ['#cfe3ee', 34, 130], exp: 1.12, env: 0.5,
  ground: { a: '#4b8f3c', b: '#6fae4c', c: '#8f9a4e', dirt: '#c2a878', line: '#ffffff', mow: 1, worn: 0.85 }, land: { hills: 0.75, rough: 0.8, near: 15 },
  grass: { n: 42000, low: '#356b2c', high: '#74ad4a', tip: '#c3d982', tall: 0.6 }, air: { n: 60, color: '#fffbe0', size: 0.05, drift: [0.25, 0.05], rise: 0.05 }, glow: [0.35, 1.05],
  build: stadium,
};

function stadium(add, tick) {
  const steps = [], R = 19, rows = 6, a0 = Math.PI * 1.06, a1 = Math.PI * 1.94;
  const arc = (r, w, h, y) => { const s = new THREE.Shape(); s.absarc(0, 0, r + w, a0, a1, false); s.absarc(0, 0, r, a1, a0, true); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 56 }); g.rotateX(Math.PI / 2); return g.translate(0, y + h, 0); };
  for (let i = 0; i < rows; i++) steps.push(paint(arc(R + i * 1.25, 1.25, 1.1 + i * 0.5, 0), i % 2 ? '#8fa6bd' : '#7f97b0'));
  steps.push(paint(arc(R - 0.5, 0.4, 1.25, 0), '#2e66b8'), paint(arc(R + rows * 1.25, 0.5, rows * 0.5 + 2.6, 0), '#c3cfda'));
  const stand = new THREE.Mesh(mergeGeometries(steps), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
  stand.receiveShadow = true; add(stand);
  // the crowd: one small round person each, hopping in waves
  const body = new THREE.CapsuleGeometry(0.21, 0.3, 3, 8), n = touch ? 700 : 1500, crowd = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n), r = rng(3), d = new THREE.Object3D(), seats = [];
  const shirts = ['#f05d4f', '#ffc53d', '#3f8cff', '#ffffff', '#35b779', '#ff8fc0', '#22375c', '#8f6bff'].map(C);
  for (let i = 0; i < n; i++) { const row = Math.floor(r() * rows), a = a0 + 0.02 + r() * (a1 - a0 - 0.04), rad = R + row * 1.25 + 0.6; seats.push([Math.cos(a) * rad, 1.1 + row * 0.5 + 0.34, Math.sin(a) * rad, a, r() * 0.7]); crowd.setColorAt(i, shirts[Math.floor(r() * shirts.length)]); }
  add(crowd);
  tick((t) => { if (calm.matches && t > 0.1) return; for (let i = 0; i < n; i++) { const s = seats[i], hop = Math.max(0, Math.sin(t * 5 + s[3] * 9 + s[4] * 3)) * (0.06 + mood.cheer * 0.42); d.position.set(s[0], s[1] + hop, s[2]); d.rotation.y = -s[3]; d.updateMatrix(); crowd.setMatrixAt(i, d.matrix); } crowd.instanceMatrix.needsUpdate = true; });
  const masts = [];
  for (const a of [1.12, 1.36, 1.64, 1.88]) { const x = Math.cos(a * Math.PI) * 28, z = Math.sin(a * Math.PI) * 28; masts.push(move(paint(new THREE.CylinderGeometry(0.16, 0.24, 15, 8), '#9fb0bf'), x, 7.5, z)); const lamp = paint(new RoundedBoxGeometry(3.4, 1.9, 0.35, 2, 0.12), '#ffffff'); lamp.rotateX(0.3); lamp.rotateY(-a * Math.PI - Math.PI / 2 + Math.PI); masts.push(move(lamp, x, 15.4, z)); }
  add(new THREE.Mesh(mergeGeometries(masts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: '#fff7e0', emissiveIntensity: 0.18 })));
  // flags along the top
  const flagG = new THREE.PlaneGeometry(1.5, 0.95, 8, 1).translate(0.75, 0, 0), flags = new THREE.InstancedMesh(flagG, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), 13);
  flags.material.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, windU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(position.x*3.4 - uTime*5. + instanceMatrix[3].x)*.17*position.x;'); };
  const poles = [];
  for (let i = 0; i < 13; i++) { const a = a0 + ((i + 0.5) / 13) * (a1 - a0), x = Math.cos(a) * (R + rows * 1.25 + 0.3), z = Math.sin(a) * (R + rows * 1.25 + 0.3), y = rows * 0.5 + 2.6; poles.push(move(paint(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), '#8496a6'), x, y + 1.6, z)); d.position.set(x, y + 2.7, z); d.rotation.set(0, 0.2, 0); d.updateMatrix(); flags.setMatrixAt(i, d.matrix); flags.setColorAt(i, shirts[i % 5 === 3 ? 0 : i % 5]); }
  add(new THREE.Mesh(mergeGeometries(poles), flat({ flatShading: false })), flags);
  trees(add, { leaf: ['#3c7d33', '#7fb84a'], n: 70, r: [40, 80], s: [2, 3.4] });
}
