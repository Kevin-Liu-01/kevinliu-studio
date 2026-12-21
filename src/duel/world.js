// Where the duel happens: one open landscape for each discipline, built here with no picture files. They share one kit
// (a sky, a ground with the court drawn into it, wind-blown grass, scattered stones and plants, things in the air) and
// each adds what makes it a place: a stadium's stands, rack monoliths in a canyon, basalt columns by the sea. The
// rival's lead picks the place.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, renderer, camera, hemi, sun, glow, onFrame, touch, calm, V, NOISE, OUT } from './gfx.js';

/** Where the two fighters stand. */
export const AT = { player: V(-2.9, 0, 2.0), rival: V(2.9, 0, -2.0) };
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- small tools
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.14 + noise(x * 9, y * 9) * 0.07;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const C = (h) => new THREE.Color(h);
/** Paint a whole geometry one colour (vertex colours, so many parts share one material and one draw). */
function paint(geo, hex, top) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, a = C(hex), b = C(top ?? hex), c = new Float32Array(p.count * 3);
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, h = Math.max(1e-4, g.boundingBox.max.y - y0), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { m.copy(a).lerp(b, (p.getY(i) - y0) / h); c.set([m.r, m.g, m.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  return g;
}
const move = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
const flat = (extra = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true, ...extra });

// ---------------------------------------------------------------- the sky
const skyU = {
  uTop: { value: C('#3a82d8') }, uMid: { value: C('#a9d3f2') }, uLow: { value: C('#e9f2f4') }, uSun: { value: V(0.4, 0.5, -0.6).normalize() }, uSunC: { value: C('#fff2d0') },
  uCloud: { value: 0.5 }, uCloudC: { value: C('#ffffff') }, uCloudS: { value: C('#b4c6dc') }, uStars: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uTime: { value: 0 },
};
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 uTop, uMid, uLow, uSun, uSunC, uCloudC, uCloudS; uniform float uCloud, uStars, uAurora, uMoon, uTime; varying vec3 vD; ${NOISE}
    void main(){
      vec3 d = normalize(vD); float y = max(d.y, 0.);
      vec3 c = mix(uLow, uMid, smoothstep(0., .16, y)); c = mix(c, uTop, smoothstep(.1, .75, y));
      float s = max(dot(d, uSun), 0.);
      if (uStars > 0.) { vec2 g = vec2(atan(d.x, d.z)*60., d.y*90.); vec2 id = floor(g); float r = h21(id);
        float st = smoothstep(.22, 0., length(fract(g) - .5 - (vec2(h21(id + 3.), h21(id + 7.)) - .5)*.5))*step(.965, r);
        c += st*uStars*(.6 + .4*sin(uTime*2. + r*90.))*smoothstep(.03, .3, y)*1.4; }
      if (uAurora > 0.) { float a = 0.; vec2 q = d.xz/(y + .22);
        for (int i = 0; i < 3; i++) { float f = float(i); float w = q.y*.7 + f*.55 + sin(q.x*.9 + uTime*.12 + f*2.)*.45 + fbm(q*.8 + uTime*.03 + f*4.)*.8; a += exp(-pow(abs(fract(w*.5) - .5)*9., 2.))*(.55 + .45*sin(q.x*9. + fbm(q*3.)*8. + uTime*.5)); }
        vec3 ac = mix(vec3(.12, 1., .62), vec3(.85, .25, 1.), smoothstep(.12, .62, y)); c += ac*a*uAurora*smoothstep(.02, .2, y)*smoothstep(1., .45, y)*.62; }
      if (uCloud > 0. && y > .005) { vec2 q = d.xz/(y + .13)*.9 + uTime*vec2(.006, .002);
        float n = fbm(q*1.2), n2 = fbm(q*1.2 + uSun.xz*.22); float k = smoothstep(1. - uCloud*.62, 1.05 - uCloud*.32, n*1.45);
        vec3 cc = mix(uCloudS, uCloudC, clamp(.55 + (n - n2)*3.2, 0., 1.)); c = mix(c, cc + uSunC*pow(s, 8.)*.25, k*smoothstep(.005, .16, y)*.94); }
      if (uMoon > 0.) { float m = smoothstep(.9966, .9972, dot(d, uSun)); vec3 mc = vec3(1., .97, .9)*(1.5 - .5*vn(d.xy*42.)); c = mix(c, mc, m*uMoon); c += uSunC*pow(s, 90.)*.55*uMoon; }
      else { c += uSunC*(pow(s, 900.)*6. + pow(s, 60.)*.32 + pow(s, 7.)*.14); }
      gl_FragColor = vec4(c, 1.); ${OUT} }`,
}));
sky.renderOrder = -10;
sky.frustumCulled = false;
scene.add(sky);

// ---------------------------------------------------------------- the ground, with the court drawn into it
const gU = {
  uA: { value: C('#5e9c3f') }, uB: { value: C('#7fb64d') }, uC: { value: C('#9a8a5c') }, uDirt: { value: C('#b79f72') }, uLine: { value: C('#ffffff') }, uP: { value: new THREE.Vector2(AT.player.x, AT.player.z) }, uR: { value: new THREE.Vector2(AT.rival.x, AT.rival.z) },
  uPC: { value: C('#ffffff') }, uRC: { value: C('#ffffff') }, uTile: { value: 0 }, uWorn: { value: 1 }, uMow: { value: 0 }, uTime: { value: 0 }, uSpark: { value: 0 },
};
let ground = /** @type {any} */ (null);
const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
groundMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, gU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>\nuniform vec3 uA, uB, uC, uDirt, uLine, uPC, uRC; uniform vec2 uP, uR; uniform float uTile, uWorn, uTime, uSpark, uMow; varying vec3 vW; ${NOISE}
      float ln(float d, float w){ float a = fwidth(d); return 1. - smoothstep(w - a, w + a, abs(d)); }
      vec4 hexc(vec2 p){ const vec2 s = vec2(1., 1.7320508); vec4 c = floor(vec4(p, p - vec2(.5, 1.))/s.xyxy) + .5; vec4 h = vec4(p - c.xy*s, p - (c.zw + .5)*s); return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, c.xy) : vec4(h.zw, c.zw + .5); }`)
    .replace('#include <map_fragment>', `
      vec2 q = vW.xz; float r = length(q);
      float n = fbm(q*.35), n2 = fbm(q*1.9 + 40.), n3 = vn(q*17.);
      vec3 g = mix(uA, uB, smoothstep(.3, .62, n*.65 + n2*.4)); g = mix(g, uC, smoothstep(.55, .85, n2)*.35); g *= .9 + n3*.18;
      if (uTile > .5 && uTile < 1.5) { vec4 h = hexc(q*.72); vec2 a = abs(h.xy); float e = .5 - max(a.x, dot(a, vec2(.5, .8660254))); float k = h21(h.zw);
        g = mix(uA, uB, k); g *= .88 + n3*.12 + n2*.18; g = mix(g, uC, (1. - smoothstep(.0, .035, e))*.85); }
      if (uTile > 1.5) { vec2 t = q*.5; vec2 f = abs(fract(t) - .5); float e = .5 - max(f.x, f.y); float k = h21(floor(t)); g = mix(uA, uB, k*.7 + n2*.2); g = mix(g, uC, (1. - smoothstep(0., .012 + fwidth(t.x), e))*.7); }
      if (uMow > 0.) { float st = smoothstep(-.06, .06, sin((q.x*.8233 + q.y*.5676)*3.1416/1.45)); vec3 mown = mix(uA, uB, .35 + st*.5)*(.9 + n3*.14 + n2*.12); g = mix(mown, g, smoothstep(6.1, 7.6, r + (n2 - .5)*1.4)); }
      float dp = length(q - uP), dr = length(q - uR);
      float worn = max(smoothstep(2.5, .7, dp + (n2 - .5)*1.6), smoothstep(2.5, .7, dr + (n2 - .5)*1.6)); 
      g = mix(g, uDirt*(.84 + n3*.2 + n2*.14), worn*uWorn);
      // the court: a ring round both, a line between them, a circle in the middle
      vec2 dir = normalize(uR - uP), nor = vec2(-dir.y, dir.x); float al = dot(q, dir), ac = dot(q, nor);
      float L = max(ln(r - 5.7, .055), ln(r - 1.05, .045)); L = max(L, ln(al, .045)*step(1.05, r)*step(r, 5.7));
      float wear = smoothstep(.24, .5, n2*.7 + n3*.35);
      g = mix(g, uLine, L*wear*.88);
      float rp = ln(dp - 1.62, .06), rr = ln(dr - 1.62, .06);
      diffuseColor.rgb = mix(mix(g, uPC, rp), uRC, rr);
      vec3 ringGlow = uPC*rp + uRC*rr;`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += ringGlow*.55;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; if (uSpark > 0.) roughnessFactor = mix(roughness, .3, smoothstep(.5, .7, n2)*uSpark);');
};
/** The rings under the two fighters take their cards' colours. */
export function ringColor(side, hex) { (side === 'player' ? gU.uPC : gU.uRC).value.set(hex); }

// ---------------------------------------------------------------- grass
const windU = { uTime: { value: 0 }, uWind: { value: 1 }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) } };
/** A gust that bends the grass away from a point. */
export function gust(at, amount = 1) { windU.uPush.value.set(at.x, at.z, 0.01, amount); }
function bladeMat(side = THREE.DoubleSide) {
  const m = new THREE.MeshLambertMaterial({ side, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, windU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime, uWind; uniform vec4 uPush; ${NOISE}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <project_vertex>', `
        vec4 wp = instanceMatrix*vec4(transformed, 1.); float hgt = position.y; vec3 root = instanceMatrix[3].xyz;
        float w = vn(root.xz*.22 - uTime*vec2(.9, .5))*1.5 - .35 + sin(uTime*2.6 + root.x*1.7 + root.z)*.12;
        vec2 push = vec2(0.); vec2 pd = root.xz - uPush.xy; float pl = length(pd); float ringp = exp(-pow(pl - uPush.z*13., 2.)*.6)*uPush.w; push = pd/max(pl, .1)*ringp;
        wp.xz += (vec2(.55, .28)*w*uWind + push)*hgt*hgt*.55; wp.y -= (abs(w)*.12 + length(push)*.2)*hgt*hgt*.5;
        vec4 mvPosition = modelViewMatrix*wp; gl_Position = projectionMatrix*mvPosition;`);
  };
  return m;
}
function grass({ n, low, high, tall = 1, r0 = 5.9, r1 = 27, inner = 0, seed = 1, tip }) {
  // one blade: five points, bent a little
  const g = new THREE.BufferGeometry(), a = C(low), b = C(high), t = C(tip ?? high);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.045, 0, 0, 0.045, 0, 0, -0.032, 0.5, 0.05, 0.032, 0.5, 0.05, 0, 1, 0.2], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([a.r, a.g, a.b, a.r, a.g, a.b, b.r, b.g, b.b, b.r, b.g, b.b, t.r, t.g, t.b], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const count = Math.round(n * (touch ? 0.3 : 1)), m = new THREE.InstancedMesh(g, bladeMat(), count), R = rng(seed), d = new THREE.Object3D(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < count * 4 && k < count; i++) {
    const rad = r0 + (r1 - r0) * Math.pow(R(), 0.62), ang = R() * TAU, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
    if (z > 12.5 || rad < 6.0 + noise(x * 2, z * 2) * 0.5) continue;
    const clump = fbm(x * 0.7 + 3, z * 0.7), out = sm(5.6, 7.4, rad);
    if (out > 0.5 && clump < 0.32 && R() < 0.7) continue;
    // short on the court, tall outside it, and low again right in front of the camera
    const h = (0.1 + inner + (0.3 + clump * 0.75) * tall * out) * (0.65 + R() * 0.7) * (z > 6.5 ? 0.6 : 1);
    d.position.set(x, heightAt(x, z) - 0.02, z); d.rotation.set(0, R() * TAU, 0); d.scale.set(0.8 + R() * 0.9 + out * 0.5, h, 0.8 + h * 0.6); d.updateMatrix();
    m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.setScalar(0.78 + R() * 0.34)); k++;
  }
  m.count = k; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}

// ---------------------------------------------------------------- the lie of the land
let land = { hills: 1, rough: 1, near: 9, sink: 0 };
function heightAt(x, z) {
  const r = Math.hypot(x, z), k = sm(land.near, land.near + 26, r);
  return k * (fbm(x * 0.05 + 7, z * 0.05 + 3) * 13 * land.hills - 2.2 * land.hills + land.sink * k) + sm(6.4, 9.5, r) * (fbm(x * 0.3, z * 0.3) - 0.45) * 1.1 * land.rough;
}
function groundGeo() {
  const rings = touch ? 60 : 96, segs = touch ? 96 : 144, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) { const r = 120 * Math.pow(i / rings, 1.9); for (let j = 0; j <= segs; j++) { const a = (j / segs) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, heightAt(x, z), z); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Many copies of one geometry, placed by `at(i, R)` → { x, z, s, y?, ry?, lean? } or null to skip. */
function scatter(geo, mat, n, at, { seed = 7, shadow = true, tint = 0.16 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, n), R = rng(seed), d = new THREE.Object3D(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 5 && k < n; i++) {
    const p = at(i, R); if (!p || p.z > 6) continue;
    d.position.set(p.x, (p.y ?? heightAt(p.x, p.z)) - (p.sink ?? 0), p.z); d.rotation.set(p.lean ?? 0, p.ry ?? R() * TAU, p.roll ?? 0);
    if (typeof p.s === 'number') d.scale.setScalar(p.s); else d.scale.copy(p.s);
    d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.setScalar(1 - tint / 2 + R() * tint)); k++;
  }
  m.count = k; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}
/** A place in the ring between two distances, never between the camera and the court. */
const around = (r0, r1, half = 2.4) => (_i, R) => { const a = -Math.PI / 2 + (R() * 2 - 1) * half, r = r0 + (r1 - r0) * R(); return { x: Math.cos(a) * r, z: Math.sin(a) * r }; };
function rock(seed, stretch = 1) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.5 + noise(x * 1.7 + seed + y * 0.8, z * 1.7 + y * 1.3) * 0.62; p.setXYZ(i, x * k, y * k * 0.5 * stretch, z * k); }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- the seven places
/** @type {Record<string, any>} */
const PLACE = {
  Game: {
    name: 'The Meadow Ground',
    sky: { top: '#2f7fdc', mid: '#8fc8f2', low: '#e4f1f4', cloud: 0.62, cloudC: '#ffffff', cloudS: '#a9bfdb' }, sun: { at: [-7, 11, 7], c: '#fff0d2', k: 3.3 }, hemi: ['#cfe4ff', '#6f8a4a', 1.15], fog: ['#cfe3ee', 34, 130], exp: 1.12, env: 0.5,
    ground: { a: '#4b8f3c', b: '#6fae4c', c: '#8f9a4e', dirt: '#c2a878', line: '#ffffff', mow: 1, worn: 0.85 }, land: { hills: 0.75, rough: 0.8, near: 15 },
    grass: { n: 42000, low: '#356b2c', high: '#74ad4a', tip: '#c3d982', tall: 0.6 }, air: { n: 60, color: '#fffbe0', size: 0.05, drift: [0.25, 0.05], rise: 0.05 }, glow: [0.35, 1.05],
    build: stadium,
  },
  Infra: {
    name: 'Rack Canyon',
    sky: { top: '#3f79bd', mid: '#f0bd8a', low: '#ffe3bd', cloud: 0.36, cloudC: '#fff1dd', cloudS: '#d79a7c' }, sun: { at: [-10, 7, 5], c: '#ffe0b8', k: 3.1 }, hemi: ['#ffeadb', '#a87a60', 1.15], fog: ['#f3c79b', 26, 120], exp: 1.0, env: 0.5,
    ground: { a: '#b98a68', b: '#cfa27c', c: '#9c6c50', dirt: '#dcbb96', line: '#fff3e2' }, land: { hills: 0.35, rough: 0.7, near: 14 },
    grass: { n: 5200, low: '#8a6a34', high: '#cfae58', tip: '#f1dc96', tall: 0.75, }, air: { n: 70, color: '#ffdfb0', size: 0.04, drift: [0.9, 0.1], rise: 0.02 }, glow: [0.45, 1.0],
    build: canyon,
  },
  Agent: {
    name: 'The Night Garden',
    sky: { top: '#1a1650', mid: '#6a4fb4', low: '#f0a2b8', cloud: 0.42, cloudC: '#c9a2e6', cloudS: '#4b3a8c', stars: 1, moon: 1 }, sun: { at: [6, 8, -9], sky: [0.42, 0.42, -0.8], c: '#e6e2ff', k: 2.6 }, hemi: ['#c9c4f0', '#5c5474', 1.7], fog: ['#a779bd', 22, 100], exp: 1.05, env: 0.8,
    ground: { a: '#5d5a86', b: '#7672a2', c: '#4f7680', dirt: '#9a92b8', mow: 1, line: '#f3e9ff' }, land: { hills: 0.8, rough: 1, near: 12 },
    grass: { n: 40000, low: '#3d3f6c', high: '#7f78b4', tip: '#dcc0ea', tall: 0.8 }, air: { n: 90, color: '#ffe9a0', size: 0.075, drift: [0.12, 0.1], rise: 0.06, blink: 1 }, glow: [0.7, 0.92],
    build: garden,
  },
  Data: {
    name: 'Column Coast',
    sky: { top: '#2a8fa8', mid: '#a4dcd8', low: '#eef7ee', cloud: 0.7, cloudC: '#ffffff', cloudS: '#9dc3c6' }, sun: { at: [-8, 10, 4], c: '#fff6e0', k: 2.9 }, hemi: ['#d6f4f0', '#4c6e6a', 1.2], fog: ['#cfeae6', 30, 130], exp: 1.0, env: 0.6,
    ground: { a: '#55696c', b: '#7b9090', c: '#2c3b40', dirt: '#8fa3a0', line: '#e9fff8', tile: 1, worn: 0, spark: 0.7 }, land: { hills: 0, rough: 0, near: 9, sink: -3 },
    air: { n: 60, color: '#ffffff', size: 0.04, drift: [0.7, 0.2], rise: 0.05 }, glow: [0.35, 1.05],
    build: coast,
  },
  Shader: {
    name: 'Aurora Shelf',
    sky: { top: '#060a26', mid: '#152a5c', low: '#3f6f94', cloud: 0, stars: 1, aurora: 1 }, sun: { at: [5, 10, 6], sky: [0.3, 0.7, 0.5], c: '#bcd6ff', k: 2.2 }, hemi: ['#8fe8d8', '#4a5f9a', 1.5], fog: ['#2f5a7c', 24, 110], exp: 1.08, env: 0.95,
    ground: { a: '#b9d2ee', b: '#e2effc', c: '#8fb0da', dirt: '#cfe2f7', line: '#5fa8ff', spark: 0.9 }, land: { hills: 1.15, rough: 1.3, near: 11 },
    air: { n: 260, color: '#ffffff', size: 0.045, drift: [0.4, 0.15], rise: -0.55 }, glow: [0.65, 0.95],
    build: ice,
  },
  Type: {
    name: 'The Letter Dunes',
    sky: { top: '#5d9fd6', mid: '#f7e2bd', low: '#fff4dc', cloud: 0.2, cloudC: '#ffffff', cloudS: '#ecd2b0' }, sun: { at: [9, 8, 6], c: '#ffe7bd', k: 3.3 }, hemi: ['#fff3da', '#c8a46a', 1.15], fog: ['#fbe8c6', 28, 120], exp: 0.98, env: 0.5,
    ground: { a: '#e9ca8c', b: '#f5dfae', c: '#d9ae6a', dirt: '#f7e6c0', line: '#b8793a' }, land: { hills: 0.8, rough: 0.7, near: 12 },
    grass: { n: 2600, low: '#a08a4a', high: '#cdbb6c', tip: '#f0e6a8', tall: 0.85, }, air: { n: 80, color: '#fff3d0', size: 0.035, drift: [1.2, 0.2], rise: 0.02 }, glow: [0.35, 1.05],
    build: dunes,
  },
  Interface: {
    name: 'The Glass Terrace',
    sky: { top: '#3c9ee6', mid: '#8fd0f2', low: '#d6eefa', cloud: 0.55, cloudC: '#ffffff', cloudS: '#b9d8ec' }, sun: { at: [-6, 12, 8], c: '#fff6e8', k: 2.5 }, hemi: ['#d5ebf8', '#8fa6b4', 0.75], fog: ['#a9d6ee', 48, 210], exp: 0.8, env: 0.5,
    ground: { a: '#b7cbd6', b: '#d3e1e8', c: '#87a3b2', dirt: '#ffffff', line: '#1a8fb0', tile: 2, worn: 0, spark: 0.6 }, land: { hills: 0, rough: 0, near: 100 },
    air: { n: 40, color: '#ffffff', size: 0.045, drift: [0.25, 0.1], rise: 0.08 }, glow: [0.35, 1.05],
    build: terrace,
  },
};

// the meadow: a stand of people round the far side, flags and floodlights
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
  tick((t) => { if (calm.matches && t > 0.1) return; for (let i = 0; i < n; i++) { const s = seats[i], hop = Math.max(0, Math.sin(t * 5 + s[3] * 9 + s[4] * 3)) * (0.06 + cheer * 0.42); d.position.set(s[0], s[1] + hop, s[2]); d.rotation.y = -s[3]; d.updateMatrix(); crowd.setMatrixAt(i, d.matrix); } crowd.instanceMatrix.needsUpdate = true; });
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
let cheer = 0;
/** The crowd (where there is one) jumps. */
export function crowd(amount = 1) { cheer = Math.max(cheer, amount); }

function trees(add, { leaf, trunk = '#6d4c34', n, r, s, shadow = false, emissive }) {
  const ball = (x, y, z, k, seed) => { const g = rock(seed); g.scale(k, k * 1.2, k); return move(g, x, y, z); };
  const g = mergeGeometries([move(paint(new THREE.CylinderGeometry(0.1, 0.17, 1.2, 7), trunk), 0, 0.6, 0), paint(mergeGeometries([ball(0, 1.75, 0, 0.95, 1), ball(0.55, 1.35, 0.2, 0.6, 5), ball(-0.5, 1.45, -0.15, 0.66, 9), ball(0.1, 2.35, 0.1, 0.6, 12)]), leaf[0], leaf[1])].map((x) => (x.index ? x.toNonIndexed() : x)));
  add(scatter(g, flat(emissive ? { emissive, emissiveIntensity: 0.25 } : {}), n, (i, R) => ({ ...around(r[0], r[1])(i, R), s: s[0] + R() * (s[1] - s[0]), sink: 0.2 }), { shadow, seed: 11 }));
}

// the canyon: banded mesas, and racks standing in it like old stones, their lights still on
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

// the garden: round trees lit from inside, lanterns that float over the grass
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

// the coast: columns of basalt at every height, like a chart, and the sea past them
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

// the ice: crystals up out of the snow, taking the sky's light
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

// the dunes: letters as tall as houses, half buried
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

// the terrace: a white floor in the sky, windows standing round it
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

// ---------------------------------------------------------------- what drifts in the air
function air({ n, color, size, drift, rise, blink = 0 }) {
  const k = Math.round(n * (calm.matches ? 0 : touch ? 0.5 : 1)), g = new THREE.BufferGeometry(), R = rng(2), p = new Float32Array(k * 3), s = new Float32Array(k);
  for (let i = 0; i < k; i++) { p.set([(R() - 0.5) * 26, R() * 9, (R() - 0.6) * 24], i * 3); s[i] = R(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const u = { uTime: { value: 0 }, uC: { value: C(color).multiplyScalar(blink ? 2.2 : 1.1) }, uSize: { value: size }, uV: { value: V(drift[0], rise, drift[1]) }, uBlink: { value: blink }, uH: { value: 900 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'attribute float s; uniform float uTime, uSize, uH, uBlink; uniform vec3 uV; varying float vA; void main(){ vec3 p = position + uV*uTime*(.6 + s*.8) + vec3(sin(uTime*.7 + s*40.), sin(uTime*.9 + s*70.)*.6, cos(uTime*.6 + s*50.))*.35; p = mod(p + vec3(13., 0., 14.), vec3(26., 9., 24.)) - vec3(13., 0., 14.); vec4 mv = viewMatrix*vec4(p, 1.); vA = smoothstep(0., .8, p.y)*smoothstep(9., 7., p.y)*smoothstep(1.5, 4., -mv.z)*mix(1., .5 + .5*sin(uTime*2.4 + s*80.), uBlink); gl_PointSize = uSize*(.6 + s)*uH/-mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .08, d)*vA*.85; if (a < .01) discard; gl_FragColor = vec4(uC, a); ${OUT} }`,
  }));
  m.frustumCulled = false; m.userData.u = u;
  return m;
}

// ---------------------------------------------------------------- go somewhere
let here = /** @type {any} */ (null), group = /** @type {any} */ (null), ticks = /** @type {any[]} */ ([]);
const pmrem = new THREE.PMREMGenerator(renderer);
/** @type {any} */ let envRT = null;
function drop(o) { o.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) if (x && x !== groundMat) { x.map?.dispose(); x.emissiveMap?.dispose(); x.dispose(); } m.dispose?.(); }); }

/** Build the place a discipline stands for. Returns its name. */
export function travel(discipline) {
  const p = PLACE[discipline] ?? PLACE.Game;
  if (here === p) return p.name;
  here = p;
  if (group) { scene.remove(group); drop(group); }
  group = new THREE.Group(); ticks = []; scene.add(group);
  land = { hills: 1, rough: 1, near: 9, sink: 0, ...p.land };
  // light
  const S = p.sky;
  skyU.uTop.value.set(S.top); skyU.uMid.value.set(S.mid); skyU.uLow.value.set(S.low); skyU.uCloud.value = S.cloud; skyU.uCloudC.value.set(S.cloudC ?? '#fff'); skyU.uCloudS.value.set(S.cloudS ?? '#aaa'); skyU.uStars.value = S.stars ?? 0; skyU.uAurora.value = S.aurora ?? 0; skyU.uMoon.value = S.moon ?? 0;
  // the sun in the sky is where the camera can see it; the light comes from the front, so faces are lit
  skyU.uSun.value.set(...(p.sun.sky ?? [-0.45, 0.34, -0.82])).normalize(); skyU.uSunC.value.set(p.sun.c);
  sun.color.set(p.sun.c); sun.intensity = p.sun.k; sun.position.set(...p.sun.at).multiplyScalar(1.6);
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2];
  scene.fog = new THREE.Fog(p.fog[0], p.fog[1], p.fog[2]); renderer.toneMappingExposure = p.exp; glow(p.glow[0], p.glow[1]);
  // ground
  const G = p.ground;
  gU.uA.value.set(G.a); gU.uB.value.set(G.b); gU.uC.value.set(G.c); gU.uDirt.value.set(G.dirt); gU.uLine.value.set(G.line); gU.uTile.value = G.tile ?? 0; gU.uWorn.value = G.worn ?? 1; gU.uSpark.value = G.spark ?? 0; gU.uMow.value = G.mow ?? 0;
  ground = new THREE.Mesh(p === PLACE.Interface ? new THREE.CircleGeometry(15.5, 96).rotateX(-Math.PI / 2) : groundGeo(), groundMat); ground.receiveShadow = true; group.add(ground);
  if (p.grass) group.add(grass({ ...p.grass }));
  if (p.air) { group.add(air(p.air)); ticks.push((t) => { const a = group.children.find((c) => c.userData.u?.uBlink); if (a) a.userData.u.uTime.value = t; }); }
  p.build((...o) => group.add(...o), (f) => ticks.push(f));
  // the sky lights the fighters too
  const s2 = new THREE.Scene(), dome = sky.clone(); s2.add(dome);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(200, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: G.b })); gd.position.y = -4; s2.add(gd);
  envRT?.dispose(); envRT = pmrem.fromScene(s2, 0.02, 0.1, 400); scene.environment = envRT.texture; scene.environmentIntensity = p.env; gd.geometry.dispose(); gd.material.dispose();
  for (const f of ticks) f(0);
  return p.name;
}
onFrame((dt, t) => {
  skyU.uTime.value = t; windU.uTime.value = t; sky.position.copy(camera.position);
  const w = windU.uPush.value; if (w.w > 0.01) { w.z += dt; w.w *= Math.pow(0.12, dt); } else w.w = 0;
  cheer *= Math.pow(0.35, dt);
  for (const f of ticks) f(t);
});
