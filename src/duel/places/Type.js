// the dunes: letters as tall as houses, half buried
import * as THREE from 'three';
import { TAU, paint, flat, heightAt, scatter, rock, around } from '../land.js';

/** @type {any} */
export default {
  name: 'The Letter Dunes',
  sky: { top: '#5d9fd6', mid: '#f7e2bd', low: '#fff4dc', cloud: 0.2, cloudC: '#ffffff', cloudS: '#ecd2b0' }, sun: { at: [9, 8, 6], c: '#ffe7bd', k: 3.3 }, hemi: ['#fff3da', '#c8a46a', 1.15], fog: ['#fbe8c6', 28, 120], exp: 0.98, env: 0.5,
  ground: { a: '#e9ca8c', b: '#f5dfae', c: '#d9ae6a', dirt: '#f7e6c0', line: '#b8793a' }, land: { hills: 0.8, rough: 0.7, near: 12 },
  grass: { n: 2600, low: '#a08a4a', high: '#cdbb6c', tip: '#f0e6a8', tall: 0.85 }, air: { n: 80, color: '#fff3d0', size: 0.035, drift: [1.2, 0.2], rise: 0.02 }, glow: [0.35, 1.05],
  build: dunes,
};

function dunes(add) {
  const S = (/** @type {(s: THREE.Shape) => void} */ f) => { const s = new THREE.Shape(); f(s); return s; };
  const hole = (s, f) => { const p = new THREE.Path(); f(p); s.holes.push(p); };
  const A = S((s) => { s.moveTo(-1.25, 0); s.lineTo(-0.5, 0); s.lineTo(-0.46, 0.75); s.lineTo(0.46, 0.75); s.lineTo(0.5, 0); s.lineTo(1.25, 0); s.lineTo(0.32, 2.6); s.lineTo(-0.32, 2.6); s.closePath(); hole(s, (p) => { p.moveTo(-0.3, 1.2); p.lineTo(0.3, 1.2); p.lineTo(0, 2.1); p.closePath(); }); });
  const O = S((s) => { s.absellipse(0, 1.3, 1.25, 1.34, 0, TAU, false); hole(s, (p) => p.absellipse(0, 1.3, 0.66, 0.8, 0, TAU, true)); });
  const Rr = S((s) => { s.moveTo(-1, 0); s.lineTo(-0.46, 0); s.lineTo(-0.46, 0.92); s.lineTo(-0.12, 0.92); s.lineTo(0.5, 0); s.lineTo(1.12, 0); s.lineTo(0.42, 1.02); s.bezierCurveTo(1.25, 1.3, 1.1, 2.6, 0.1, 2.6); s.lineTo(-1, 2.6); s.closePath(); hole(s, (p) => { p.moveTo(-0.46, 1.4); p.lineTo(0.06, 1.4); p.bezierCurveTo(0.56, 1.4, 0.56, 2.12, 0.06, 2.12); p.lineTo(-0.46, 2.12); p.closePath(); }); });
  const E = S((s) => { for (const [i, [x, y]] of [[-0.95, 0], [0.95, 0], [0.95, 0.5], [-0.4, 0.5], [-0.4, 1.06], [0.5, 1.06], [0.5, 1.54], [-0.4, 1.54], [-0.4, 2.1], [0.95, 2.1], [0.95, 2.6], [-0.95, 2.6]].entries()) if (i) s.lineTo(x, y); else s.moveTo(x, y); s.closePath(); });
  const amp = S((s) => { s.moveTo(-0.28, 0); s.lineTo(0.28, 0); s.lineTo(0.28, 2.6); s.lineTo(-0.28, 2.6); s.closePath(); });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  const put = [[A, -10.2, -11, 1.7, 0.5, 0.08, 0.4], [Rr, 10.4, -12, 1.9, -0.55, -0.12, 0.7], [O, 1.6, -19, 2.1, 0.1, 0.16, 1.3], [E, -17, -19, 2.5, 0.6, -0.14, 0.8], [amp, 15.5, -5.5, 1.5, -1.1, 0.24, 0.6], [O, -14, -1.5, 1.1, 1.1, -0.3, 0.8], [A, 22, -30, 3.6, -0.4, -0.14, 1.6], [Rr, -8.5, -36, 3.8, 0.1, 0.09, 1.8], [E, 9, -46, 4.6, -0.1, -0.07, 2.2]];
  for (const [shape, x, z, s, ry, roll, sink] of put) {
    const g = paint(new THREE.ExtrudeGeometry(/** @type {any} */ (shape), { depth: 0.62, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -0.31), '#e2c491', '#fffaf0');
    const m = new THREE.Mesh(g, mat); m.position.set(+x, heightAt(+x, +z) - +sink, +z); m.rotation.set(0, +ry, +roll); m.scale.setScalar(+s); m.castShadow = +s < 4; m.receiveShadow = true; add(m);
  }
  add(scatter(paint(rock(8), '#c79a58', '#f8e4b8'), flat(), 46, (i, R) => ({ ...around(7.4, 26, 2.9)(i, R), s: 0.12 + R() * R() * 1.0, sink: 0.08 }), { seed: 17 }));
}
