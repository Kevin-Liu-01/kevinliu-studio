// the coast: columns of basalt at every height, like a chart, and the sea past them
import * as THREE from 'three';
import { V, NOISE, OUT } from '../gfx.js';
import { noise, fbm, sm, C, paint, flat, scatter } from '../land.js';

/** @type {any} */
export default {
  name: 'Column Coast',
  sky: { top: '#2a8fa8', mid: '#a4dcd8', low: '#eef7ee', cloud: 0.7, cloudC: '#ffffff', cloudS: '#9dc3c6' }, sun: { at: [-8, 10, 4], c: '#fff6e0', k: 2.9 }, hemi: ['#d6f4f0', '#4c6e6a', 1.2], fog: ['#cfeae6', 30, 130], exp: 1.0, env: 0.6,
  ground: { a: '#55696c', b: '#7b9090', c: '#2c3b40', dirt: '#8fa3a0', line: '#e9fff8', tile: 1, worn: 0, spark: 0.7 }, land: { hills: 0, rough: 0, near: 9, sink: -3 },
  air: { n: 60, color: '#ffffff', size: 0.04, drift: [0.7, 0.2], rise: 0.05 }, glow: [0.35, 1.05],
  build: coast,
};

function coast(add, tick) {
  const hex = paint(new THREE.CylinderGeometry(0.66, 0.66, 1, 6).rotateY(Math.PI / 6).translate(0, 0.5, 0), '#3d4f55', '#8ea6a6');
  const cells = [], w = 0.66 * Math.sqrt(3);
  for (let j = -34; j < 14; j++) for (let i = -30; i < 31; i++) { const x = (i + (j & 1) / 2) * w, z = j * 0.99, r = Math.hypot(x, z); if (r < 7.4 || r > 30 || z > 5.5) continue; const f = fbm(x * 0.13 + 2, z * 0.13 + 8); const h = z > 2 && r < 11 ? 0.25 + noise(i * 1.7, j * 2.3) * 0.9 : sm(0.42, 0.78, f) * (2 + r * 0.24) * sm(7, 14, r) + noise(i * 2.3, j * 1.9) * 0.9; if (h > 0.35) cells.push([x, z, h]); }
  const col = scatter(hex, flat({ roughness: 0.7 }), cells.length, (i) => { const c = cells[i]; return c ? { x: c[0], z: c[1], y: -1.2, ry: 0, s: V(0.985, c[2] + 1.2, 0.985) } : null; }, { tint: 0.3 });
  add(col);
  // moss caps on a few
  const cap = cells.filter((c) => c[2] > 1.4 && noise(c[0] * 3, c[1] * 3) > 0.52);
  add(scatter(paint(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 6).rotateY(Math.PI / 6), '#3f9a74', '#7fd3a0'), flat(), cap.length, (i) => { const c = cap[i]; return c ? { x: c[0], z: c[1], y: c[2] + 0.05, ry: 0, s: 1 } : null; }));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uSun: { value: V(-0.5, 0.6, -0.6).normalize() }, uDeep: { value: C('#0f6f7e') }, uShal: { value: C('#58c9c0') }, uSky: { value: C('#c8ecea') } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>\nuniform float uTime; uniform vec3 uSun, uDeep, uShal, uSky; varying vec3 vW; ${NOISE}
      float wv(vec2 p){ return fbm(p*.32 + uTime*vec2(.12, .07)) + .45*fbm(p*1.1 - uTime*vec2(.16, -.1)); }
      void main(){ vec2 q = vW.xz; float e = .12; float h = wv(q); vec3 n = normalize(vec3(h - wv(q + vec2(e, 0.)), e*1.7, h - wv(q + vec2(0., e)))); vec3 v = normalize(cameraPosition - vW);
        float f = pow(clamp(1. - dot(n, v), 0., 1.), 4.); vec3 c = mix(mix(uDeep, uShal, smoothstep(.45, .95, h)), uSky, clamp(f, 0., 1.)*.75);
        c += pow(max(dot(reflect(-v, n), uSun), 0.), 180.)*2.2; float r = length(q); float foam = smoothstep(.93, 1.02, h + .16*sin(r*1.1 - uTime*1.2)*smoothstep(46., 30., r)); c = mix(c, vec3(.97), foam*.7);
        gl_FragColor = vec4(c, 1.); ${OUT}\n#include <fog_fragment>\n }`,
  }));
  sea.position.y = -1.0; add(sea);
  tick((t) => { sea.material.uniforms.uTime.value = t; });
}
