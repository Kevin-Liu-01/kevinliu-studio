// What the stadiums are built with, over the land kit (`land.js`): shader patches on three's own materials, lit screens, trusses,
// curved stands, a crowd that breathes, sends the wave round and jumps, cameras flashing, cloth in the wind.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, NOISE, OUT, touch, calm } from './gfx.js';
import { TAU, C, rng, paint, flat, mood } from './land.js';

// ---------------------------------------------------------------- tools
/** Scene time and the noise of the stand, as every shader here reads them. */
export const U = { uT: { value: 0 }, uCheer: { value: 0 } };
/** Keep them running: each place calls this once. Reduced motion runs a sixth as fast and hardly jumps. */
export const clock = (tick) => tick((t) => { U.uT.value = calm.matches ? t * 0.16 : t; U.uCheer.value = Math.min(1, mood.cheer) * (calm.matches ? 0.2 : 1); });
export const D = Math.PI / 180;
/** A point on the floor by its bearing: 0 is straight away from the camera, plus is right. */
export const pol = (az, r) => [Math.sin(az) * r, -Math.cos(az) * r];
/** Put our own lines into one of three's materials. `key` names the program, so two of ours are never taken for one. */
export function patch(m, key, { u = {}, vp = '', v = '', fp = '', map = '', glow = '' }) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT, uCheer;\n${vp}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${v}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uT, uCheer; ${NOISE}\n${fp}`).replace('#include <color_fragment>', `#include <color_fragment>\n${map}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${glow}`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
/** A lit picture drawn by a few lines of shader: `c` is the colour, `vUv` where on it, `vF` where on the floor, `vK` which panel it is. */
export function screen(key, body, { u = {}, fp = '', ...o } = {}) {
  const m = new THREE.MeshBasicMaterial(o); m.defines = { USE_UV: '' };
  return patch(m, key, { u, vp: 'attribute float k; varying float vK; varying vec2 vF;', v: 'vK = k; vF = position.xz;', fp: `varying float vK; varying vec2 vF;\nfloat bx(vec2 p, vec2 c, vec2 h, float r){ vec2 q = abs(p - c) - h + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; float a = fwidth(p.y)*.8; return 1. - smoothstep(-a, a, d); }\n${fp}`, map: `vec3 c = vec3(0.); float al = 1.; ${body}\ndiffuseColor = vec4(c, al);` });
}
/** For a picture on the floor: `r` and `a`, how far from the middle and at what bearing in degrees, and `w`, a pixel in degrees. */
export const POLAR = 'float r = length(vF), a = mod(atan(vF.x, -vF.y)*57.29578, 360.), w = length(fwidth(vF))*57.29578/max(r, 1.);';
/** Solids gathered into one mesh. */
export function parts() {
  const l = /** @type {any[]} */ ([]), q = new THREE.Quaternion(), up = V(0, 1, 0);
  const P = {
    l,
    add(g, hex, top) { l.push(paint(g, hex, top)); return P; },
    box: (x, y, z, w, h, d, hex, top, ry = 0) => P.add(new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), hex, top),
    /** A beam from a to b. */
    bar(a, b, w, hex, n = 0) {
      const A = V(...a), B = V(...b), L = B.clone().sub(A), len = L.length(), g = n ? new THREE.CylinderGeometry(w / 2, w / 2, len, n) : new THREE.BoxGeometry(w, len, w);
      g.applyQuaternion(q.setFromUnitVectors(up, L.normalize())); A.add(B).multiplyScalar(0.5);
      return P.add(g.translate(A.x, A.y, A.z), hex);
    },
    /** A lattice mast or beam: four chords and their bracing. */
    truss(a, b, w, hex, n = 6) {
      const A = V(...a), L = V(...b).sub(A), s = Math.abs(L.y) > Math.hypot(L.x, L.z) ? V(1, 0, 0) : V(0, 1, 0), t = L.clone().cross(s).normalize(); s.copy(t).cross(L).normalize();
      const at = (i, k) => { const [u, v] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k & 3] ?? [1, 1], c = A.clone().addScaledVector(L, i / n).addScaledVector(s, (u * w) / 2).addScaledVector(t, (v * w) / 2); return [c.x, c.y, c.z]; };
      for (let k = 0; k < 4; k++) { P.bar(at(0, k), at(n, k), w * 0.14, hex); for (let i = 0; i < n; i++) P.bar(at(i, k + (i & 1)), at(i + 1, k + 1 - (i & 1)), w * 0.08, hex); }
      return P;
    },
    mesh(mat = flat(), shadow = false) { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = shadow; m.receiveShadow = true; for (const g of l) g.dispose(); return m; },
  };
  return P;
}
/** Quads for screens and signs, one mesh: each a width, a height, where it stands and its turn. `uv` picks a part of the picture. */
export function panels(list, mat) {
  const gs = list.map(({ w, h, x, y, z, ry = 0, rx = 0, k = 0, uv = [0, 0, 1, 1], hex }) => {
    const g = new THREE.PlaneGeometry(w, h).rotateX(rx).rotateY(ry).translate(x, y, z), t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, uv[0] + t.getX(i) * (uv[2] - uv[0]), uv[1] + t.getY(i) * (uv[3] - uv[1]));
    g.setAttribute('k', new THREE.Float32BufferAttribute([k, k, k, k], 1));
    if (hex) { const c = C(hex); g.setAttribute('color', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [c.r, c.g, c.b]), 3)); }
    return g;
  });
  return new THREE.Mesh(mergeGeometries(gs), mat);
}
/** A strip that stands on an arc and faces the court; its picture reads left to right from there, once, or once every `wide` metres. */
export function band(r, y0, y1, a0, a1, n = 64, wide = 0) {
  const p = [], uv = [], k = [], ix = [];
  for (let i = 0; i <= n; i++) { const f = i / n, a = a0 + (a1 - a0) * f, [x0, z0] = pol(a, r), u = wide ? (a * r) / wide : f; p.push(x0, y0, z0, x0, y1, z0); uv.push(u, 0, u, 1); k.push(0, 0); if (i) { const b = i * 2; ix.push(b - 2, b, b + 1, b - 2, b + 1, b - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
/** A curved block between two radii and two bearings. */
export function wedge(r0, r1, y0, y1, a0, a1, n = 40) {
  const s = new THREE.Shape(), q = -Math.PI / 2; s.absarc(0, 0, r1, q + a0, q + a1, false); s.absarc(0, 0, r0, q + a1, q + a0, true);
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: n }).rotateX(Math.PI / 2).translate(0, y1, 0);
}
export function picture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (g) draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
  return t;
}
const SKIN = ['#f1c7a3', '#d79f74', '#a86f48', '#7a4a2e', '#f4d6bd'].map(C), HAIR = ['#1f1a1c', '#4a2f22', '#8a5a34', '#e6c98a', '#f2f2ee', '#b8442f'].map(C);
/** The people in the stand: each breathes, sends the wave round and, as the noise grows, throws both arms up and jumps. `spots` are [x, y, z, bearing, shirt]. */
export function people(spots, { s = 1, seed = 3 } = {}) {
  const list = touch ? spots.filter((_, i) => i % 5 < 2) : spots, n = list.length;
  const bits = /** @type {[any, number][]} */ ([[new THREE.CylinderGeometry(0.12, 0.18, 0.44, 7, 1).translate(0, 0.22, 0), 0], [new THREE.SphereGeometry(0.135, 8, 6).translate(0, 0.58, 0), 1], [new THREE.BoxGeometry(0.075, 0.34, 0.075).translate(0.18, 0.28, 0), 2], [new THREE.BoxGeometry(0.075, 0.34, 0.075).translate(-0.18, 0.28, 0), 3]]).map(([g, k]) => { const x = g.toNonIndexed(); x.deleteAttribute('uv'); x.setAttribute('part', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count).fill(k), 1)); return x; });
  const g = mergeGeometries(bits), R = rng(seed), a = new Float32Array(n * 2), c = new Float32Array(n * 3), f = new Float32Array(n * 3), h = new Float32Array(n * 3), d = new THREE.Object3D(), col = new THREE.Color();
  const m = new THREE.InstancedMesh(g, patch(new THREE.MeshLambertMaterial(), 'people', {
    vp: 'attribute float part; attribute vec2 iA; attribute vec3 iC, iF, iH; varying vec3 vC;',
    v: `float ph = iA.x, wv = smoothstep(.94, 1., sin(iA.y - uT*.6)), up = clamp(max(smoothstep(.12, .5, uCheer*(.5 + ph)), wv), 0., 1.);
      vC = part < .5 || part > 1.5 ? iC*(.72 + .5*position.y) : position.y > .61 || position.z < -.04 ? iH : iF;
      if (part > 1.5) { float sd = part > 2.5 ? -1. : 1., an = sd*(.14 + up*(2.5 + .3*sin(uT*9. + ph*20.))); vec2 sh = vec2(sd*.15, .42), q = transformed.xy - sh; transformed.xy = mat2(cos(an), sin(an), -sin(an), cos(an))*q + sh; }
      transformed.y += abs(sin(uT*(3.6 + ph*2.) + ph*6.28))*(.025 + uCheer*.32 + wv*.12); transformed.x += sin(uT*1.2 + ph*30.)*.05*position.y;`,
    fp: 'varying vec3 vC;', map: 'diffuseColor.rgb = vC;',
  }), n);
  for (let i = 0; i < n; i++) {
    const [x, y, z, az, hue] = list[i]; d.position.set(x, y, z); d.rotation.y = -az + (R() - 0.5) * 0.5; d.scale.setScalar(s * (0.88 + R() * 0.26)); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    a.set([R(), az * 1.0], i * 2); col.set(hue).toArray(c, i * 3); (SKIN[Math.floor(R() * 5)] ?? SKIN[0])?.toArray(f, i * 3); (R() < 0.25 ? col : HAIR[Math.floor(R() * 6)] ?? col).toArray(h, i * 3);
  }
  for (const [k, v, w] of /** @type {[string, any, number][]} */ ([['iA', a, 2], ['iC', c, 3], ['iF', f, 3], ['iH', h, 3]])) g.setAttribute(k, new THREE.InstancedBufferAttribute(v, w));
  m.frustumCulled = false; m.receiveShadow = true;
  return m;
}
/** Cameras going off in the stand when something lands. */
export function flashes(spots, n = 160) {
  const R = rng(19), p = [], s = [], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const q = spots[Math.floor(R() * spots.length)] ?? [0, -9, 0]; p.push(q[0] * 0.985, q[1] + 0.75, q[2] * 0.985); s.push(R()); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'attribute float s; uniform float uT, uCheer; varying float vA; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); float b = max(sin(uT*(5. + s*4.) + s*90.), 0.); vA = b*b*b*b*b*b*b*b*b*b*smoothstep(.1, .5, uCheer); gl_PointSize = vA*640./max(-mv.z, 1.); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `varying float vA; void main(){ vec2 q = abs(gl_PointCoord - .5)*2.; float d = max(1. - length(q), 0.); float a = d*d*vA + smoothstep(.12, 0., min(q.x, q.y))*d*vA; if (a < .02) discard; gl_FragColor = vec4(vec3(2.4), min(a, 1.)); ${OUT} }` }));
  m.frustumCulled = false;
  return m;
}
/** Cloth: flags that fly from a pole or, with `hang`, banners that hang. `list` is [x, y, z, turn, colour, size]. */
export function flags(list, w = 1.5, h = 0.95, hang = false) {
  const g = new THREE.PlaneGeometry(w, h, hang ? 2 : 9, hang ? 9 : 1).translate(hang ? 0 : w / 2, hang ? -h / 2 : 0, 0), n = list.length, d = new THREE.Object3D(), q = hang ? '-position.y*.35' : 'position.x';
  const m = new THREE.InstancedMesh(g, patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), `cloth${hang}`, { vp: 'varying float vS;', v: `float ph = instanceMatrix[3].x + instanceMatrix[3].z*.7, wa = ${q}*3.2 - uT*(4.2 + uCheer*3.) + ph; transformed.z += sin(wa)*.16*${q}*(1. + uCheer*.6); vS = cos(wa)*min(${q}, 1.);`, fp: 'varying float vS;', map: 'diffuseColor.rgb *= 1. + vS*.24;' }), n);
  list.forEach(([x, y, z, ry, hex, s = 1], i) => { d.position.set(x, y, z); d.rotation.y = ry; d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, C(hex)); }); m.frustumCulled = false;
  return m;
}
/** Bright things in one mesh, `k` times white at their brightest, so they glow. */
export const lights = (k = 2) => { const m = new THREE.MeshBasicMaterial({ vertexColors: true }); m.color.setScalar(k); return m; };

/** A flat ring; u goes round it, v from the inside out. */
export function ring(r0, r1, y = 0.018, n = 144) {
  const p = [], uv = [], k = [], ix = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, [x, z] = pol(a, 1); p.push(x * r0, y, z * r0, x * r1, y, z * r1); uv.push(i / n, 0, i / n, 1); k.push(0, 0); if (i) { const b = i * 2; ix.push(b - 2, b, b + 1, b - 2, b + 1, b - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix);
  return g;
}

