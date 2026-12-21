// the canyon: banded mesas, and racks standing in it like old stones, their lights still on
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V } from '../gfx.js';
import { rng, noise, paint, move, flat, scatter, around, rock } from '../land.js';

/** @type {any} */
export default {
  name: 'Rack Canyon',
  sky: { top: '#3f79bd', mid: '#f0bd8a', low: '#ffe3bd', cloud: 0.36, cloudC: '#fff1dd', cloudS: '#d79a7c' }, sun: { at: [-10, 7, 5], c: '#ffe0b8', k: 3.1 }, hemi: ['#ffeadb', '#a87a60', 1.15], fog: ['#f3c79b', 26, 120], exp: 1.0, env: 0.5,
  ground: { a: '#b98a68', b: '#cfa27c', c: '#9c6c50', dirt: '#dcbb96', line: '#fff3e2' }, land: { hills: 0.35, rough: 0.7, near: 14 },
  grass: { n: 5200, low: '#8a6a34', high: '#cfae58', tip: '#f1dc96', tall: 0.75 }, air: { n: 70, color: '#ffdfb0', size: 0.04, drift: [0.9, 0.1], rise: 0.02 }, glow: [0.45, 1.0],
  build: canyon,
};

function canyon(add, tick) {
  const mesa = () => { const parts = [], c = ['#a56b50', '#c18a66', '#b0775a', '#d5a37b', '#b87f60', '#e0b78e']; let y = 0, r = 1; for (let i = 0; i < 6; i++) { const h = 0.32 + noise(i * 3.3, 1) * 0.5, g = new THREE.CylinderGeometry(r * (i % 2 ? 0.93 : 0.99), r, h, 11, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), q = 0.8 + noise(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) * 0.5; p.setX(k, p.getX(k) * q); p.setZ(k, p.getZ(k) * q); } parts.push(move(paint(g, c[i]), 0, y + h / 2, 0)); y += h; r *= 0.93; } return mergeGeometries(parts); };
  add(scatter(mesa(), flat(), 26, (i, R) => { const p = around(44, 100, 2.6)(i, R), k = 4 + R() * 8; return { ...p, s: V(k * 1.2, k * (0.7 + R() * 0.7), k * 1.2), sink: 1 }; }, { shadow: false, seed: 5 }));
  add(scatter(paint(rock(3), '#94674f', '#d2a27c'), flat(), 80, (i, R) => ({ ...around(7.6, 24, 2.9)(i, R), s: 0.16 + R() * R() * 1.5, sink: 0.1 }), { seed: 21 }));
  // a rack: a dark slab, shelves and rows of lights (one texture)
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'), e = document.createElement('canvas'); e.width = 128; e.height = 512; const eg = e.getContext('2d'), R = rng(8);
  if (g && eg) {
    g.fillStyle = '#39414f'; g.fillRect(0, 0, 128, 512); eg.fillStyle = '#000'; eg.fillRect(0, 0, 128, 512);
    for (let y = 6; y < 508; y += 22) { g.fillStyle = '#20262f'; g.fillRect(8, y, 112, 17); g.fillStyle = '#4b5566'; g.fillRect(8, y, 112, 2); for (let x = 16; x < 112; x += 9) if (R() < 0.62) { const col = ['#4d8dff', '#7fe3ff', '#59f0a4', '#ffb347'][Math.floor(R() * R() * 4)]; g.fillStyle = col; eg.fillStyle = col; g.fillRect(x, y + 7, 5, 4); eg.fillRect(x, y + 7, 5, 4); } }
  }
  const tx = (k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const rack = new THREE.MeshStandardMaterial({ map: tx(c), emissiveMap: tx(e), emissive: '#ffffff', emissiveIntensity: 1.6, roughness: 0.55, metalness: 0.3 });
  const spots = [[-10.5, -9.5, 4.2], [-7.4, -13.4, 5.6], [-3.2, -17, 4], [4.4, -18, 6.2], [9.4, -14.8, 4.4], [12.5, -10.6, 5.6], [15, -4.4, 4], [-14, -4.6, 5], [-18, -14, 7], [0.4, -27, 8], [17, -22, 8.5], [-11, -25, 6.5]];
  add(scatter(new RoundedBoxGeometry(1.7, 1, 1.35, 2, 0.02).translate(0, 0.5, 0), rack, spots.length, (i, r) => { const s = spots[i]; return s ? { x: s[0], z: s[1], ry: Math.atan2(-s[0], -s[1]) + (r() - 0.5) * 0.5, s: V(1.1, s[2], 1.1), lean: (r() - 0.5) * 0.09, roll: (r() - 0.5) * 0.12, sink: 0.4 } : null; }));
  tick((t) => { rack.emissiveIntensity = 1.5 + Math.sin(t * 3.1) * 0.25 + (Math.sin(t * 17) > 0.7 ? 0.3 : 0); });
}
