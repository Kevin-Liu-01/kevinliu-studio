// The builder's yard Game, Infra, Agent and Shader are made in, over the land kit (`land.js`): solids piled into one draw with
// their own light, a crowd with sticks and cheers, glows, steam, flags, confetti, running words, stands and tracks.
import * as THREE from 'three';
import { renderer, touch, calm, V, NOISE, OUT } from './gfx.js';
import { rng, C, TAU, mood } from './land.js';

// ---------------------------------------------------------------- the yard: one clock, one pile of solids, one draw
/** What every shader here reads: seconds (slow when motion is reduced), the crowd's noise, and the picture's height in pixels. */
export const live = { uTime: { value: 0 }, uCheer: { value: 0 }, uH: { value: 900 } };
export const beat = (/** @type {number} */ t) => { live.uTime.value = calm.matches ? t * 0.15 : t; live.uCheer.value = calm.matches ? mood.cheer * 0.3 : mood.cheer; live.uH.value = renderer.domElement.height; return live.uTime.value; };
export const BACK = Math.PI * 1.5;
/** The turn that makes a thing at x, z look at the middle of the court. */
export const face = (x, z, tx = 0, tz = 0) => Math.atan2(tx - x, tz - z);
export const polar = (a, r) => /** @type {[number, number]} */ ([Math.cos(a) * r, Math.sin(a) * r]);
const BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), ROD = new THREE.BoxGeometry(1, 1, 1), TUBES = new Map(), UP = V(0, 1, 0);
export const drum = (n, k) => { const id = `${n}/${k.toFixed(2)}`; if (!TUBES.has(id)) TUBES.set(id, new THREE.CylinderGeometry(k, 1, 1, n, 1).translate(0, 0.5, 0)); return TUBES.get(id); };
const BALL = new THREE.SphereGeometry(1, touch ? 12 : 16, touch ? 8 : 11), BEAD = new THREE.SphereGeometry(1, touch ? 6 : 8, touch ? 4 : 6);

/** Solids of any colour, gathered into one mesh. Each stands on its y; its foot is darker than its top; `glow` makes it a lamp (below 0 it blinks). */
export function pile() {
  /** @type {number[]} */ const P = [], N = [], K = [], G = [], I = [];
  const M = new THREE.Matrix4(), L = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), T = V(), S = V(), p = V(), n = V(), NM = new THREE.Matrix3(), a = new THREE.Color(), b = new THREE.Color(), A = V(), B = V();
  let base = new THREE.Matrix4();
  const vert = (x, y, z, nx, ny, nz, c, g) => { P.push(x, y, z); N.push(nx, ny, nz); K.push(c.r, c.g, c.b); G.push(g); };
  const me = {
    /** Build in a place of its own: everything `fn` puts down is moved, turned and scaled as one. */
    at(x, y, z, ry, s, fn) { const was = base; base = was.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, ry), V(s, s, s))); fn(); base = was; },
    put(geo, hex, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, q = null, s = 1, top = hex, ao = 1, glow = 0 } = /** @type {any} */ ({})) {
      if (typeof s === 'number') S.setScalar(s); else S.set(s[0], s[1], s[2]);
      L.compose(T.set(x, y, z), q ?? Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S); M.multiplyMatrices(base, L); NM.getNormalMatrix(M);
      a.set(hex).multiplyScalar(ao); b.set(top); if (!geo.boundingBox) geo.computeBoundingBox();
      const y0 = geo.boundingBox.min.y, h = Math.max(1e-5, geo.boundingBox.max.y - y0), gp = geo.attributes.position, gn = geo.attributes.normal, o = P.length / 3, c = new THREE.Color();
      for (let i = 0; i < gp.count; i++) { p.fromBufferAttribute(gp, i); c.copy(a).lerp(b, (p.y - y0) / h); p.applyMatrix4(M); n.fromBufferAttribute(gn, i).applyMatrix3(NM).normalize(); vert(p.x, p.y, p.z, n.x, n.y, n.z, c, glow); }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) I.push(o + geo.index.getX(i)); else for (let i = 0; i < gp.count; i++) I.push(o + i);
      return me;
    },
    box(w, h, d, hex, x, y, z, o = {}) { return me.put(BOX, hex, x, y, z, { ao: 0.78, ...o, s: [w, h, d] }); },
    /** A round post or drum from radius r to radius r2. */
    drum(r, r2, h, hex, x, y, z, { n: sides = 10, ...o } = /** @type {any} */ ({})) { return me.put(drum(sides, r2 / r), hex, x, y, z, { ao: 0.8, ...o, s: [r, h, r] }); },
    ball(r, hex, x, y, z, o = /** @type {any} */ ({})) { return me.put(r < 0.28 ? BEAD : BALL, hex, x, y, z, { ao: 0.75, ...o, s: o.s ? o.s.map((k) => k * r) : r }); },
    /** A square bar between two points. */
    bar(p0, p1, t, hex, o = {}) { A.set(p0[0], p0[1], p0[2]); B.set(p1[0], p1[1], p1[2]); const len = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize()); A.lerp(B, 0.5); return me.put(ROD, hex, A.x, A.y, A.z, { q, ...o, s: [t, len, t] }); },
    /** A lattice beam: four chords and their zigzag. */
    truss(p0, p1, w, t, hex, bays = 6) {
      const f = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize(), u = Math.abs(f.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), r = V().crossVectors(f, u).normalize(); u.crossVectors(r, f).normalize();
      const at = (k, i) => { const cx = [-1, 1, 1, -1][i % 4] * w / 2, cy = [-1, -1, 1, 1][i % 4] * w / 2; return [p0[0] + (p1[0] - p0[0]) * k + r.x * cx + u.x * cy, p0[1] + (p1[1] - p0[1]) * k + r.y * cx + u.y * cy, p0[2] + (p1[2] - p0[2]) * k + r.z * cx + u.z * cy]; };
      for (let i = 0; i < 4; i++) { me.bar(at(0, i), at(1, i), t, hex); for (let k = 0; k < bays; k++) me.bar(at(k / bays, k % 2 ? i : i + 1), at((k + 1) / bays, k % 2 ? i + 1 : i), t * 0.6, hex); }
      return me;
    },
    /** A curved wall or step between two radii and two angles. */
    ring(r0, r1, a0, a1, y0, y1, hex, { top = hex, ao = 0.7, glow = 0, seg = 0, faces = 'tioe' } = /** @type {any} */ ({})) {
      const k = seg || Math.max(2, Math.round((Math.abs(a1 - a0) * r1) / (r0 < 11 ? 0.45 : touch ? 1.6 : 0.9))); a.set(hex).multiplyScalar(ao); b.set(top); const mid = new THREE.Color(hex);
      const quads = (f) => { const o = P.length / 3; for (let i = 0; i <= k; i++) f(a0 + ((a1 - a0) * i) / k); for (let i = 0; i < k; i++) { const q = o + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } };
      const v = (r, y, t, nx, ny, nz, c) => { p.set(Math.cos(t) * r, y, Math.sin(t) * r).applyMatrix4(base); n.set(nx, ny, nz).transformDirection(base); vert(p.x, p.y, p.z, n.x, n.y, n.z, c, glow); };
      if (faces.includes('t')) quads((t) => { v(r1, y1, t, 0, 1, 0, b); v(r0, y1, t, 0, 1, 0, b); });
      if (faces.includes('b')) quads((t) => { v(r0, y0, t, 0, -1, 0, a); v(r1, y0, t, 0, -1, 0, a); });
      if (faces.includes('i')) quads((t) => { v(r0, y1, t, -Math.cos(t), 0, -Math.sin(t), mid); v(r0, y0, t, -Math.cos(t), 0, -Math.sin(t), a); });
      if (faces.includes('o')) quads((t) => { v(r1, y0, t, Math.cos(t), 0, Math.sin(t), a); v(r1, y1, t, Math.cos(t), 0, Math.sin(t), mid); });
      if (faces.includes('e')) for (const [t, s] of [[a0, 1], [a1, -1]]) { const o = P.length / 3, nx = Math.sin(t) * s, nz = -Math.cos(t) * s; v(r0, y0, t, nx, 0, nz, a); v(r1, y0, t, nx, 0, nz, a); v(r0, y1, t, nx, 0, nz, mid); v(r1, y1, t, nx, 0, nz, mid); if (s > 0) I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); else I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
      return me;
    },
    /** A skin over `at(u, v)` → [x, y, z], coloured by `hex(u, v)`. `under` paints its other side. */
    skin(nu, nv, at, hex, { under = '', glow = 0, lit = 0, flat = false } = /** @type {any} */ ({})) {
      const g = [], cs = [], us = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i / nu, j / nv); p.set(q[0], q[1], q[2]).applyMatrix4(base); g.push(p.clone()); cs.push(new THREE.Color(typeof hex === 'string' ? hex : hex(i / nu, j / nv))); if (under) us.push(new THREE.Color(typeof under === 'string' ? under : under(i / nu, j / nv))); }
      const w = nu + 1, e1 = V(), e2 = V(), norm = (i, j) => { const l = g[j * w + Math.max(0, i - 1)], r = g[j * w + Math.min(nu, i + 1)], d = g[Math.max(0, j - 1) * w + i], u = g[Math.min(nv, j + 1) * w + i]; return e1.subVectors(r, l).cross(e2.subVectors(u, d)).normalize(); };
      for (const side of under ? [1, -1] : [1]) {
        if (flat) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const t of [[0, 1, w], [1, w + 1, w]]) { const o = P.length / 3, q = j * w + i, [f, s, h] = t.map((k) => g[q + k]); e1.subVectors(s, f).cross(e2.subVectors(h, f)).normalize(); const c = side > 0 ? cs[q] : us[q]; for (const v of [f, s, h]) vert(v.x, v.y, v.z, e1.x * side, e1.y * side, e1.z * side, c, glow); if (side > 0) I.push(o, o + 1, o + 2); else I.push(o, o + 2, o + 1); } continue; }
        const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = g[j * w + i], m = norm(i, j).multiplyScalar(side); vert(v.x, v.y, v.z, m.x, m.y, m.z, side > 0 ? cs[j * w + i] : us[j * w + i], side > 0 ? glow : lit); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = o + j * w + i; if (side > 0) I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); else I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
      }
      return me;
    },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(G, 1)); g.setIndex(I); return g; },
    mesh(o = /** @type {any} */ ({})) { const { shadow = false, take = false, ...m } = o, x = new THREE.Mesh(me.geo(), stone(m)); x.castShadow = shadow; x.receiveShadow = take || shadow; return x; },
    /** The same solid many times over. */
    many(n2, o = /** @type {any} */ ({})) { const { shadow = false, ...m } = o, x = new THREE.InstancedMesh(me.geo(), stone(m), n2); x.castShadow = shadow; x.frustumCulled = false; return x; },
  };
  return me;
}
/** What a pile is made of: its own colours, a little wear, lamps that are lamps. */
export function stone({ rough = 0.8, metal = 0, wear = 0.16, env = 1, lamp = 1, ...o } = /** @type {any} */ ({})) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMapIntensity: env, ...o });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, live, { uWear: { value: wear }, uLamp: { value: lamp } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGl; varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix*q;\n#endif\nvWp = (modelMatrix*q).xyz; vGl = glow; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uTime, uWear, uLamp; varying float vGl; varying vec3 vWp; ${NOISE}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float w = vn(vec2(vWp.x + vWp.z*.7, vWp.y*1.6)*.9)*.6 + vn(vec2(vWp.x - vWp.z, vWp.y*.35)*3.1)*.4; diffuseColor.rgb *= 1. + (w - .5)*uWear*2.; }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float g = vGl; if (g < 0.) g = -g*smoothstep(.1, .5, sin(uTime*3. + floor(vWp.x*.5)*1.7 + floor(vWp.z*.5)*2.3)); totalEmissiveRadiance += vColor.rgb*g*uLamp; }');
  };
  m.customProgramCacheKey = () => 'stone';
  return m;
}
/** A shader of the place's own, on a mesh or on many. It is given vUv, vW (the world), vN and vId (each copy's number). */
export function own(fragment, { uniforms = {}, vertex = '', head = '', attrs = '', ...o } = /** @type {any} */ ({})) {
  const kind = (v) => (v?.isTexture ? 'sampler2D' : v?.isColor || v?.isVector3 ? 'vec3' : v?.isVector2 ? 'vec2' : v?.isVector4 ? 'vec4' : 'float'), decl = Object.entries(uniforms).map(([k, u]) => `uniform ${kind(/** @type {any} */ (u).value)} ${k};`).join(' ');
  const m = new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]), ...o,
    vertexShader: `#include <fog_pars_vertex>\nuniform float uTime, uCheer; ${decl} ${attrs} varying vec2 vUv; varying vec3 vW, vN; varying float vId; ${head.includes('NOISE') ? NOISE : ''} ${head.replace('NOISE', '')}
      void main(){ vUv = uv; vec3 p = position, n = normal; vId = 0.; mat4 im = mat4(1.);
      #ifdef USE_INSTANCING
      im = instanceMatrix; vId = float(gl_InstanceID);
      #endif
      vec4 w = modelMatrix*im*vec4(p, 1.); ${vertex} vW = w.xyz; vN = normalize(mat3(modelMatrix)*mat3(im)*n); vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n }`,
    fragmentShader: `#include <fog_pars_fragment>\nuniform float uTime, uCheer; ${decl} ${attrs.replace(/attribute[^;]*;/g, '')} varying vec2 vUv; varying vec3 vW, vN; varying float vId; ${NOISE} ${fragment.head ?? ''}
      void main(){ vec4 c = vec4(0., 0., 0., 1.); ${fragment.main ?? fragment} gl_FragColor = c; ${OUT}\n#include <fog_fragment>\n }`,
  });
  Object.assign(m.uniforms, live, uniforms);
  m.addEventListener('dispose', () => { for (const u of Object.values(uniforms)) if (/** @type {any} */ (u).value?.isTexture) /** @type {any} */ (u).value.dispose(); });
  return m;
}
export const paper = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = /** @type {any} */ (c.getContext('2d')); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; };
export const FONT = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';

// ---------------------------------------------------------------- the people
/** A crowd, one small person to a seat [x, y, z, turn, tone]. They sway by themselves and jump, arms up, when it is loud. */
export function people(seats, { tones, dim = 1, stick = '', s = 0.8, haze = '#000', far = 0 }) {
  const g = new THREE.BufferGeometry(), P = [], N = [], T = [], I = [];
  const add = (geo, x, y, z, part) => { const o = P.length / 3, p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); T.push(part); } for (let i = 0; i < geo.index.count; i++) I.push(o + geo.index.getX(i)); };
  const q = touch ? 5 : 7;
  add(new THREE.CylinderGeometry(0.17, 0.25, 0.62, q, 1, true), 0, 0.31, 0, 0); add(new THREE.SphereGeometry(0.2, q, touch ? 4 : 5), 0, 0.8, 0, 1);
  add(new THREE.SphereGeometry(0.215, q, touch ? 2 : 3, 0, TAU, 0, 1.5), 0, 0.83, -0.02, 4);
  for (const k of [-1, 1]) { add(new THREE.BoxGeometry(0.1, 0.46, 0.1), k * 0.24, 0.36, 0, 2 * k); if (stick && k > 0) add(new THREE.BoxGeometry(0.07, 0.34, 0.07), 0.24, 0.02, 0, 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({}), seats.length), d = new THREE.Object3D(), cs = tones.map(C), R = rng(5);
  seats.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.rotation.y = q[3]; const k = s * (0.88 + R() * 0.22); d.scale.set(k, k * (0.92 + R() * 0.16), k); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, cs[(q[4] ?? Math.floor(R() * cs.length)) % cs.length]); });
  m.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, live, { uDim: { value: dim }, uHaze: { value: C(haze) }, uFar: { value: far }, uStick: { value: C(!stick || stick === 'rainbow' ? '#fff' : stick) }, uRain: { value: stick === 'rainbow' ? 1 : 0 } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float part; uniform float uTime, uCheer; varying float vPart, vRnd; varying vec2 vRoot; ${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 root = instanceMatrix[3].xyz; float rnd = h21(root.xz*3.1 + root.y), turn = atan(root.z, root.x); vPart = part; vRnd = rnd; vRoot = root.xz;
        float wave = smoothstep(.86, 1., sin(turn*2. - uTime*.8)), up = clamp(uCheer*1.7 - rnd*.5, 0., 1.); up = max(up, wave*step(.25, rnd)); up = max(up, step(.93, rnd)*(.5 + .5*sin(uTime*2. + rnd*50.)));
        if (abs(part) > 1.5 && part < 3.5) { float k = part < 0. ? -1. : 1., an = up*2.7 + sin(uTime*9. + rnd*30.)*.28*up; vec2 q = vec2(transformed.x - k*.2, transformed.y - .56); float c = cos(an*k), s = sin(an*k); transformed.x = q.x*c - q.y*s + k*.2; transformed.y = q.x*s + q.y*c + .56; }
        transformed.y += max(0., sin(uTime*(6. + rnd*3.) + rnd*40.))*(.025 + up*.34); transformed.x += sin(uTime*1.3 + rnd*20.)*.03*transformed.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uFar, uDim, uRain, uTime, uCheer; uniform vec3 uStick; varying float vPart, vRnd; varying vec2 vRoot;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vPart > .5 && vPart < 1.5) diffuseColor.rgb = mix(vec3(.82, .55, .38), vec3(.2, .1, .06), fract(vRnd*7.3)); else if (vPart > 3.5) diffuseColor.rgb = mix(vec3(.05, .035, .03), fract(vRnd*13.) > .6 ? diffuseColor.rgb : vec3(.24, .13, .06), fract(vRnd*5.)); diffuseColor.rgb = mix(diffuseColor.rgb*uDim, uHaze, uFar);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vPart > 2.5 && vPart < 3.5) { vec3 c = uStick; if (uRain > .5) c = .55 + .45*cos(6.2832*(vRoot.x*.045 + uTime*.16 + vec3(0., .33, .67))); totalEmissiveRadiance += c*(1.1 + uCheer*1.4); }');
  };
  m.frustumCulled = false;
  return m;
}
/** Points of light: lamps, windows, beacons, and in a crowd the flash of a camera. Each [x, y, z, size, colour, blink], blink 9 flashes with the noise. */
export function halos(list, { k = 1, core = 1 } = {}) {
  const g = new THREE.BufferGeometry(), c = new THREE.Color();
  g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((q) => [q[0], q[1], q[2]]), 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(list.flatMap((q, i) => [q[3], q[5] ?? 0, (i * 0.618) % 1]), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap((q) => { c.set(q[4]).multiplyScalar(k); return [c.r, c.g, c.b]; }), 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...live, uCore: { value: core } },
    vertexShader: 'attribute vec3 s; attribute vec3 color; uniform float uTime, uCheer, uH; varying vec3 vC; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); float b = 1.; if (s.y > 8.) b = step(.9, fract(sin(floor(uTime*7. + s.z*9.)*12.9 + s.z*78.)*4375.5))*smoothstep(.04, .5, uCheer); else if (s.y > 0.) b = .25 + .75*smoothstep(.2, .8, .5 + .5*sin(uTime*s.y + s.z*6.28)); vC = color*b; gl_PointSize = b < .01 ? 0. : min(400., s.x*projectionMatrix[1][1]*uH*.5/-mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uCore; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5)*2.; float a = max(0., 1. - d); gl_FragColor = vec4(vC*(a*a*a*.7 + smoothstep(.22, .05, d)*uCore), 1.); ${OUT} }`,
  }));
  m.frustumCulled = false;
  return m;
}
/** Smoke or steam: soft balls that rise from each [x, y, z, size, height, count] and lean with the wind. */
export function puffs(list, { light, dark, lean = 0.35, speed = 0.07, dense = 0.5 }) {
  const p = [], s = []; for (const q of list) for (let i = 0; i < q[5]; i++) { p.push(q[0], q[1], q[2]); s.push(q[3], q[4], i / q[5]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...live, uA: { value: C(light) }, uB: { value: C(dark) }, uK: { value: V(lean, speed, dense) } },
    vertexShader: 'attribute vec3 s; uniform float uTime, uH; uniform vec3 uK; varying float vA, vS; void main(){ float k = fract(s.z + uTime*uK.y); vec3 p = position; p.y += s.y*k; p.x += uK.x*s.y*k*k + sin(s.z*40.)*s.x*.35*k; p.z += cos(s.z*53.)*s.x*.3*k; vS = s.z*17.; vA = smoothstep(0., .12, k)*pow(max(0., 1. - k), 1.3)*uK.z; vec4 mv = modelViewMatrix*vec4(p, 1.); gl_PointSize = min(500., s.x*(.6 + k*1.9)*projectionMatrix[1][1]*uH*.5/-mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform vec3 uA, uB; varying float vA, vS; ${NOISE} void main(){ vec2 q = gl_PointCoord - .5; float d = length(q)*2., n = fbm(q*3.4 + vS); float a = smoothstep(1., .25, d + (n - .5)*.9)*vA; if (a < .01) discard; gl_FragColor = vec4(mix(uB, uA, clamp(.65 - q.y*1.3 + (n - .5)*.8, 0., 1.)), a); ${OUT} }`,
  }));
  m.frustumCulled = false; m.renderOrder = 2;
  return m;
}
/** Cloth on a pole: [x, y, z, turn, width, height, colour]; `hang` lets it hang from its top edge. */
export function flags(list, { hang = false, mark = 1 } = {}) {
  const g = hang ? new THREE.PlaneGeometry(1, 1, 3, 8).translate(0, -0.5, 0) : new THREE.PlaneGeometry(1, 1, 9, 2).translate(0.5, -0.5, 0), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), list.length), d = new THREE.Object3D();
  list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.rotation.set(0, q[3], 0); d.scale.set(q[4], q[5], 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, C(q[6])); });
  m.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, live, { uMark: { value: mark } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec2 vQ; varying float vF;').replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat ph = instanceMatrix[3].x*1.3 + instanceMatrix[3].z; vQ = uv; ${hang ? 'float k = -position.y; float w = sin(k*3. - uTime*1.6 + ph)*.16*k + sin(uTime*.9 + ph)*.07*k; vF = cos(k*3. - uTime*1.6 + ph)*k;' : 'float k = position.x; float w = sin(k*7. - uTime*6. + ph)*.2*k; transformed.y -= k*k*.12; vF = cos(k*7. - uTime*6. + ph)*k;'} transformed.z += w;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMark; varying vec2 vQ; varying float vF;').replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 q = vQ - .5; float e = ${hang ? 'step(.44, abs(q.x)) + step(.46, abs(q.y)) + step(abs(abs(q.x)*.5 + q.y - .12), .035)' : 'step(abs(q.y), .13)'}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.96, .94, .88), clamp(e, 0., 1.)*uMark); diffuseColor.rgb *= 1. + vF*.28; }`);
  };
  m.frustumCulled = false;
  return m;
}
/** Paper in the air over the court while the crowd is loud. */
export function confetti(tones, n = touch ? 90 : 260) {
  const R = rng(77), g = new THREE.BufferGeometry(), p = [], c = [], k = tones.map(C); for (let i = 0; i < n; i++) { p.push((R() - 0.5) * 26, R(), -14 + R() * 18); const q = k[i % k.length]; c.push(q.r, q.g, q.b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: live,
    vertexShader: 'attribute vec3 color; uniform float uTime, uCheer, uH; varying vec3 vC; varying float vT; void main(){ vec3 p = position; float s = p.y*61.; p.y = fract(position.y - uTime*(.1 + fract(s)*.06)); vC = color; vT = uTime*(3. + fract(s*1.7)*5.) + s; float a = smoothstep(.05, .35, uCheer)*step(position.y, .2 + uCheer); p.x += sin(uTime*1.7 + s)*.6; p.z += cos(uTime*1.3 + s)*.5; p.y *= 9.; vec4 mv = modelViewMatrix*vec4(p, 1.); gl_PointSize = a*.17*projectionMatrix[1][1]*uH*.5/-mv.z*step(3.5, -mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `varying vec3 vC; varying float vT; void main(){ vec2 q = gl_PointCoord - .5; float c = cos(vT*.6), s = sin(vT*.6); q = mat2(c, -s, s, c)*q; if (abs(q.x) > .34*abs(cos(vT)) + .03 || abs(q.y) > .24) discard; gl_FragColor = vec4(vC*(.7 + .5*abs(sin(vT))), 1.); ${OUT} }`,
  }));
  m.frustumCulled = false;
  return m;
}
/** Boards of light that face the court: [r, a0, a1, y0, y1]. White words run along them; a cheer sends arrows. */
export function ribbon(arcs, words, { back, ink, k = 1.3, speed = 0.7, size = 0.7 }) {
  const P = [], U = [], I = []; let len = 0;
  const t = paper(2048, 64, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, 64); g.fillStyle = '#fff'; g.font = `800 ${64 * size}px ${FONT}`; g.textBaseline = 'middle'; let x = 20, i = 0; const gap = 90; for (;;) { const s = words[i++ % words.length], q = g.measureText(s).width; if (x + q + gap > w && i > words.length) break; if (x + q > w) break; g.fillText(s, x, 34); x += q + gap / 2; g.beginPath(); g.arc(x, 32, 7, 0, TAU); g.fill(); x += gap / 2; } len = x; });
  for (const [r, a0, a1, y0, y1] of arcs) { const n = Math.max(2, Math.round((a1 - a0) * r)), o = P.length / 3; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, c = Math.cos(a) * r, s = Math.sin(a) * r, u = (a * r) / (y1 - y0); P.push(c, y0, s, c, y1, s); U.push(u, 0, u, 1); } for (let i = 0; i < n; i++) { const q = o + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I);
  return new THREE.Mesh(g, own(`vec2 q = vec2(fract((vUv.x + uTime*uSp)*64./uLen)*uLen/2048., vUv.y); float t = texture2D(uText, q).r; float ch = step(.5, fract(vUv.x*.7 - uTime*1.6 + abs(vUv.y - .5)*.8)); t = mix(t, ch, smoothstep(.25, .5, uCheer)); t *= step(.06, vUv.y)*step(vUv.y, .94); c.rgb = mix(uBack, uInk*uK, t);`, { side: THREE.DoubleSide, uniforms: { uText: { value: t }, uLen: { value: len }, uBack: { value: C(back) }, uInk: { value: C(ink) }, uK: { value: k }, uSp: { value: speed } } }), );
}
/** Water, ice or polish: a flat ring that gives back the sky and the lights that stand round it. */
export const flatRing = (r0, r1, y, seg = 96) => new THREE.RingGeometry(r0, r1, seg, 6).rotateX(-Math.PI / 2).translate(0, y, 0);

/** Steps for a crowd: rows from r0 outward, a seat every `gap`, stairs between the blocks. Returns the seats. */
export function tiers(B, { a0, a1, r0, rows, deep = 0.78, rise = 0.4, y = 0.9, step, riser, bench = '', stair = '', blocks = 5, gap = 0.56, fill = 0.94, tone = null, seed = 3 }) {
  const seats = [], R = rng(seed), dens = touch ? 0.6 : 1, w = (a1 - a0) / blocks;
  for (let i = 0; i < rows; i++) {
    const r = r0 + i * deep, h = y + i * rise; B.ring(r, r + deep + 0.02, a0, a1, i ? h - rise - 0.02 : 0, h, riser, { top: step, ao: i ? 0.75 : 0.6, faces: 'tie' });
    if (bench) B.ring(r + deep * 0.62, r + deep * 0.82, a0, a1, h, h + 0.2, bench, { faces: 'ti' });
    const n = Math.floor(((a1 - a0) * (r + deep / 2)) / gap);
    for (let k = 0; k < n; k++) { const a = a0 + ((k + 0.5 + (R() - 0.5) * 0.3) / n) * (a1 - a0), b = (a - a0) / w, edge = Math.min(b - Math.floor(b), Math.ceil(b) - b) * w * r; if (edge < (stair ? 0.75 : 0.2) || R() > fill * dens) continue; const [x, z] = polar(a, r + deep * 0.45); seats.push([x, h, z, face(x, z), tone ? tone(Math.floor(b), i, R) : undefined]); }
    if (stair) for (let b = 1; b < blocks; b++) { const a = a0 + b * w, half = 0.42 / r; B.ring(r + 0.02, r + deep * 0.5, a - half, a + half, h, h + rise * 0.5, stair, { seg: 1 }).ring(r - 0.03, r + 0.05, a - half, a + half, h + 0.005, h + 0.03, '#ffd76a', { seg: 1 }); }
  }
  if (stair) for (let b = 1; b < blocks; b++) { const a = a0 + b * w, [x0, z0] = polar(a, r0 + 0.1), [x1, z1] = polar(a, r0 + rows * deep), y1 = y + (rows - 1) * rise; B.bar([x0, y + 0.85, z0], [x1, y1 + 0.85, z1], 0.05, '#e8edf2'); for (let i = 0; i <= rows; i += 2) { const k = i / rows, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; B.box(0.05, 0.85, 0.05, '#e8edf2', x, y + (y1 - y) * k, z); } }
  return seats;
}
/** A closed way through points, walked at a coaster's pace: `pose(u, o)` stands an object at u (0..1) along it. */
export function way(pts, { n = 420, fall = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])), true, 'centripetal'), P = c.getSpacedPoints(n), hi = Math.max(...pts.map((p) => p[1])), T = [0];
  for (let i = 0; i < n; i++) T.push(T[i] + 1 / Math.sqrt(30 + fall * Math.max(0, hi - P[i].y)));
  const at = (u) => { const w = (((u % 1) + 1) % 1) * T[n]; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= w) a = m; else b = m; } return a + (w - T[a]) / (T[b] - T[a]); };
  const l = V();
  return { curve: c, P, pose(u, o) { const f = at(u), i = Math.floor(f) % n, j = (i + 1) % n, k = (i + 3) % n; o.position.lerpVectors(P[i], P[j], f - Math.floor(f)); l.lerpVectors(P[j], P[k], f - Math.floor(f)); o.lookAt(l); } };
}

