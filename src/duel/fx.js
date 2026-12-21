// The effects, inside the stage's own scene: they stand between the fighters, pass in front of and behind them, light
// them, and their pieces fall on the floor with shadows. Four parts do all of it, each one pooled draw call: sprites
// (glows, streaks, glyphs, from one painted sheet), solids (blocks that tumble and bounce), panes (Interface's
// windows) and a few shader shapes (floor rings, shock spheres, the beam). Each of the seven disciplines gathers,
// travels and lands in its own way. All of it runs on the scene clock, so a hit-stop holds every spark in the air.
import * as THREE from 'three';
import { gl, onFrame, anchor, surface, sizeOf, ground, burst as light, flash, punch, tint, ghost, AT } from './stage.js';
import { tween, ease, wait } from './clock.js';
import { disc, STATUS } from './palette.js';

const { scene, camera, touch, calm } = gl;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const some = (n) => Math.max(1, Math.round(n * (calm.matches ? 0.3 : touch ? 0.65 : 1)));
const foe = (side) => (side === 'player' ? 'rival' : 'player');
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const cache = new Map();
/** A hex colour as linear light, `k` times as bright (over 1 it glows). */
function hue(hex, k = 1) {
  if (!cache.has(hex)) cache.set(hex, new THREE.Color(hex));
  return cache.get(hex).clone().multiplyScalar(k);
}

// ---------------------------------------------------------------- the sheet of sprites
const TILE = ['glow', 'core', 'streak', 'flare', 'ring', 'pixel', '0', '1', 'A', 'g', '&', '?', 'R', 'f', 'plus', 'chevron', 'Z', 'puff', 'cursor', 'hex', 'bubble', 'star', 'k', 'Q'];
const COLS = 6, ROWS = 4;
const tileOf = Object.fromEntries(TILE.map((t, i) => [t, i]));
function sheet() {
  const n = touch ? 64 : 128, c = document.createElement('canvas');
  c.width = COLS * n; c.height = ROWS * n;
  const g = c.getContext('2d');
  const soft = (stops, r = 0.5) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, n * r); for (const [a, o] of stops) q.addColorStop(a, `rgba(255,255,255,${o})`); g.fillStyle = q; g.fillRect(-n / 2, -n / 2, n, n); };
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * n, y * n) : g.moveTo(x * n, y * n))); g.closePath(); };
  TILE.forEach((t, i) => {
    g.save();
    g.beginPath(); g.rect((i % COLS) * n, Math.floor(i / COLS) * n, n, n); g.clip();
    g.translate(((i % COLS) + 0.5) * n, (Math.floor(i / COLS) + 0.5) * n);
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineCap = 'round';
    switch (t) {
      case 'glow': soft([[0, 1], [0.2, 0.55], [0.5, 0.16], [1, 0]]); break;
      case 'core': soft([[0, 1], [0.32, 1], [0.5, 0.35], [1, 0]]); break;
      case 'streak': g.scale(1, 0.16); soft([[0, 1], [0.35, 0.8], [1, 0]]); break;
      case 'flare': soft([[0, 0.8], [0.12, 0.3], [0.4, 0]]); for (const [sx, sy] of [[1, 0.022], [0.022, 0.7]]) { g.save(); g.scale(sx, sy); soft([[0, 1], [0.5, 0.6], [1, 0]]); g.restore(); } break;
      case 'ring': g.lineWidth = n * 0.05; g.shadowColor = '#fff'; g.shadowBlur = n * 0.06; g.beginPath(); g.arc(0, 0, n * 0.36, 0, 7); g.stroke(); break;
      case 'pixel': g.fillRect(-n * 0.3, -n * 0.3, n * 0.6, n * 0.6); break;
      case 'plus': g.fillRect(-n * 0.1, -n * 0.32, n * 0.2, n * 0.64); g.fillRect(-n * 0.32, -n * 0.1, n * 0.64, n * 0.2); break;
      case 'chevron': g.lineWidth = n * 0.13; g.beginPath(); g.moveTo(-n * 0.28, n * 0.14); g.lineTo(0, -n * 0.16); g.lineTo(n * 0.28, n * 0.14); g.stroke(); break;
      case 'puff': for (let k = 0; k < 9; k++) { const a = k * 2.4, r = k ? 0.17 : 0; g.save(); g.translate(Math.cos(a) * r * n, Math.sin(a) * r * n); soft([[0, 0.3], [0.6, 0.12], [1, 0]], 0.3); g.restore(); } break;
      case 'cursor': poly([[-0.2, -0.36], [-0.2, 0.26], [-0.05, 0.13], [0.06, 0.36], [0.16, 0.31], [0.05, 0.09], [0.24, 0.07]]); g.fill(); break;
      case 'hex': g.lineWidth = n * 0.05; poly(Array.from({ length: 6 }, (_, k) => [Math.cos(k * Math.PI / 3) * 0.38, Math.sin(k * Math.PI / 3) * 0.38])); g.stroke(); g.globalAlpha = 0.18; g.fill(); break;
      case 'bubble': g.lineWidth = n * 0.035; g.beginPath(); g.arc(0, 0, n * 0.34, 0, 7); g.stroke(); g.globalAlpha = 0.2; g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(-n * 0.12, -n * 0.13, n * 0.055, 0, 7); g.fill(); break;
      case 'star': poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.19 : 0.42; return [Math.cos(a) * r, Math.sin(a) * r]; })); g.fill(); break;
      default: g.font = `800 ${n * 0.8}px ui-sans-serif, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, n * 0.04);
    }
    g.restore();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  return tex;
}

// ---------------------------------------------------------------- sprites: one instanced draw, faced to the camera
const MAX = touch ? 1000 : 2600;
const iPos = new Float32Array(MAX * 3), iVel = new Float32Array(MAX * 3), iCol = new Float32Array(MAX * 4), iSize = new Float32Array(MAX * 4);
const quad = new THREE.PlaneGeometry(1, 1);
const pg = new THREE.InstancedBufferGeometry();
pg.index = quad.index; pg.setAttribute('position', quad.attributes.position); pg.setAttribute('uv', quad.attributes.uv);
const attr = { iPos: new THREE.InstancedBufferAttribute(iPos, 3), iVel: new THREE.InstancedBufferAttribute(iVel, 3), iCol: new THREE.InstancedBufferAttribute(iCol, 4), iSize: new THREE.InstancedBufferAttribute(iSize, 4) };
for (const [k, a] of Object.entries(attr)) { a.setUsage(THREE.DynamicDrawUsage); pg.setAttribute(k, a); }
pg.instanceCount = 0;
const sprites = new THREE.Mesh(pg, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { map: { value: sheet() } },
  // iSize: size, stretch along the velocity, turn, tile
  vertexShader: `attribute vec3 iPos; attribute vec3 iVel; attribute vec4 iCol; attribute vec4 iSize; varying vec2 vUv; varying vec4 vCol;
    void main(){
      vec4 mv = modelViewMatrix * vec4(iPos, 1.);
      vec2 q = position.xy * iSize.x;
      if (iSize.y > 0.) {
        vec2 d = (modelViewMatrix * vec4(iVel, 0.)).xy; float L = length(d); d = L > 1e-4 ? d / L : vec2(1., 0.);
        q = d * q.x * (1. + iSize.y * L) + vec2(-d.y, d.x) * q.y;
      } else { float c = cos(iSize.z), s = sin(iSize.z); q = mat2(c, s, -s, c) * q; }
      mv.xy += q; gl_Position = projectionMatrix * mv;
      vec2 t = vec2(mod(iSize.w, ${COLS}.), floor(iSize.w / ${COLS}. + .001));
      vUv = vec2((t.x + uv.x) / ${COLS}., 1. - (t.y + 1. - uv.y) / ${ROWS}.); vCol = iCol;
    }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec4 vCol; void main(){ float a = texture2D(map, vUv).a * vCol.a; if (a < .004) discard; gl_FragColor = vec4(vCol.rgb, a);${OUT}`,
}));
sprites.frustumCulled = false; sprites.renderOrder = 5;
scene.add(sprites);
const live = [];

/** One sprite. `s1` is its size at the end, `fade` its share of life spent fading, `at` a function that places it. */
function spr(o) {
  if (live.length >= MAX) return null;
  const p = { p: V(), v: V(), t: 0, life: 0.6, s0: 0.2, s1: null, col: hue('#ffffff'), a: 1, tile: 'glow', rot: 0, vr: 0, drag: 0, grav: 0, stretch: 0, bounce: false, delay: 0, born: 0.06, fade: 0.6, at: null, ...o };
  p.tile = tileOf[p.tile] ?? 0;
  if (p.s1 === null) p.s1 = p.s0;
  live.push(p);
  return p;
}
function stepSprites(dt) {
  let n = 0;
  for (let i = 0; i < live.length;) {
    const p = live[i];
    if (p.delay > 0) { p.delay -= dt; i++; continue; }
    p.t += dt;
    if (p.t >= p.life) { live[i] = live[live.length - 1]; live.pop(); continue; }
    const k = p.t / p.life;
    if (p.at) p.at(p, k);
    else {
      const f = Math.exp(-p.drag * dt);
      p.v.multiplyScalar(f); p.v.y -= p.grav * dt;
      p.p.addScaledVector(p.v, dt);
      if (p.bounce && p.v.y < 0) { const y = ground(p.p.x, p.p.z) + 0.03; if (p.p.y < y) { p.p.y = y; p.v.y *= -0.45; p.v.x *= 0.7; p.v.z *= 0.7; } }
    }
    p.rot += p.vr * dt;
    const a = p.a * Math.min(1, p.t / p.born) * Math.min(1, (1 - k) / p.fade);
    iPos.set([p.p.x, p.p.y, p.p.z], n * 3); iVel.set([p.v.x, p.v.y, p.v.z], n * 3);
    iCol.set([p.col.r, p.col.g, p.col.b, a], n * 4);
    iSize.set([p.s0 + (p.s1 - p.s0) * ease.out(k), p.stretch, p.rot, p.tile], n * 4);
    n++; i++;
  }
  pg.instanceCount = n;
  if (n) for (const a of Object.values(attr)) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
  sprites.visible = n > 0;
}

// ---------------------------------------------------------------- solids: blocks and panes that tumble, bounce and throw shadows
const dummy = new THREE.Object3D();
function pool(geo, mat, max) {
  const mesh = new THREE.InstancedMesh(geo, mat, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0, new THREE.Color('#fff'));
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false;
  scene.add(mesh);
  return { mesh, max, all: [] };
}
const blockMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.25 });
blockMat.onBeforeCompile = (sh) => {
  // a block glows in its own colour, brightest along its edges
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFace = uv;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFace;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec2 fe = abs(vFace - .5); float ed = smoothstep(.4, .47, max(fe.x, fe.y)); totalEmissiveRadiance += vColor.rgb * (.22 + ed * 1.7);');
};
const blocks = pool(new THREE.BoxGeometry(1, 1, 1), blockMat, touch ? 90 : 240);

function paneTexture() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#eafcff'; g.fillRect(0, 0, 384, 256);
  g.fillStyle = '#22d3e6'; g.fillRect(0, 0, 384, 46);
  g.fillStyle = '#ffffff'; for (const x of [24, 48, 72]) { g.beginPath(); g.arc(x, 23, 8, 0, 7); g.fill(); }
  g.fillStyle = '#9fe9f3'; g.fillRect(24, 72, 104, 160);
  g.fillStyle = '#c4eff5'; for (const [x, y, w] of [[148, 76, 200], [148, 106, 160], [148, 136, 184], [148, 166, 120]]) g.fillRect(x, y, w, 16);
  g.fillStyle = '#0a93a5'; g.fillRect(148, 202, 84, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const paneTex = paneTexture();
const panes = pool(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshStandardMaterial({ map: paneTex, emissive: '#ffffff', emissiveMap: paneTex, emissiveIntensity: 0.22, roughness: 0.4, side: THREE.DoubleSide }), 12);

/** One tumbling solid; `at` drives it by hand (a flight), else it falls, bounces and shrinks away. */
function solid(into, o) {
  if (into.all.length >= into.max) return null;
  const b = { p: V(), v: V(), r: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)), w: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), s: V(0.2, 0.2, 0.2), col: hue('#ffffff'), t: 0, life: 1.1, grav: 13, drag: 0.4, at: null, dead: false, delay: 0, flutter: 0, ...o };
  into.all.push(b);
  return b;
}
function stepSolids(q, dt) {
  let n = 0;
  for (let i = 0; i < q.all.length;) {
    const b = q.all[i];
    if (b.delay > 0) { b.delay -= dt; i++; continue; }
    b.t += dt;
    if (b.dead || (!b.at && b.t >= b.life)) { q.all[i] = q.all[q.all.length - 1]; q.all.pop(); continue; }
    if (b.at) b.at(b, dt);
    else {
      b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.v.y -= b.grav * dt;
      if (b.flutter) { b.v.x += Math.sin(b.t * 5 + b.r.x) * b.flutter * dt; b.v.z += Math.cos(b.t * 4 + b.r.z) * b.flutter * dt; }
      b.p.addScaledVector(b.v, dt);
      const y = ground(b.p.x, b.p.z) + Math.min(b.s.x, b.s.y, b.s.z) * 0.5;
      if (b.p.y < y && b.v.y < 0) { b.p.y = y; b.v.y *= -0.38; b.v.x *= 0.72; b.v.z *= 0.72; b.w.multiplyScalar(b.v.y < 0.5 ? 0.2 : 0.7); }
    }
    b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
    dummy.position.copy(b.p); dummy.rotation.copy(b.r);
    const out = b.at ? 1 : Math.min(1, (1 - b.t / b.life) * 4);
    dummy.scale.copy(b.s).multiplyScalar(Math.max(0.001, out * Math.min(1, b.t * 14)));
    dummy.updateMatrix();
    q.mesh.setMatrixAt(n, dummy.matrix); q.mesh.setColorAt(n, b.col);
    n++; i++;
  }
  q.mesh.count = n; q.mesh.visible = n > 0;
  if (n) { q.mesh.instanceMatrix.needsUpdate = true; q.mesh.instanceColor.needsUpdate = true; }
}

// ---------------------------------------------------------------- shapes: rings on the floor, shock spheres, the beam
function shapes(n, geo, make) {
  return Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, make()); m.visible = false; m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return { m, job: 0 }; });
}
let turn = 0;
/** Show the next free shape for `ms`, drawn by `step(mesh, 0..1)`. */
function show(set, ms, step, easing = ease.linear) {
  const s = set[turn++ % set.length], job = ++s.job;
  s.m.visible = true; step(s.m, 0);
  return tween(ms, (t) => { if (job === s.job) step(s.m, t); }, easing).then(() => { if (job === s.job) s.m.visible = false; });
}
const flatGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const additive = (uniforms, vertexShader, fragmentShader, more = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms, vertexShader, fragmentShader, ...more });
const VUV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float n2(vec2 x){ vec2 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
const rings = shapes(8, flatGeo, () => additive(
  { uColor: { value: new THREE.Color() }, uA: { value: 1 }, uR: { value: 0.5 }, uW: { value: 0.1 }, uFill: { value: 0 }, uRainbow: { value: 0 } }, VUV,
  `uniform vec3 uColor; uniform float uA, uR, uW, uFill, uRainbow; varying vec2 vUv; ${NOISE}
   void main(){ vec2 q = (vUv - .5)*2.; float d = length(q), an = atan(q.y, q.x);
     float e = d + (n2(vec2(an*4., uR*6.)) - .5)*.02;
     float ring = pow(smoothstep(uR - uW, uR, e), 2.2) * (1. - smoothstep(uR, uR + uW*.22, e));
     float fill = (1. - smoothstep(0., uR, d)) * uFill;
     vec3 c = mix(uColor, .5 + .5*cos(6.2831*(d*1.6 + vec3(0.,.33,.67))) * 2.4, uRainbow);
     gl_FragColor = vec4(c * (ring + fill) * uA, 1.);${OUT}`));
/** A ring running out over the floor from a point. */
function ring(at, color, { r = 3, ms = 480, w = 0.22, a = 1, fill = 0.25, rainbow = 0, y = 0.02, back = false } = {}) {
  show(rings, ms, (m, t) => {
    m.position.set(at.x, ground(at.x, at.z) + y, at.z); m.scale.setScalar(r);
    const u = m.material.uniforms;
    u.uColor.value.copy(color); u.uR.value = 0.06 + 0.84 * (back ? 1 - ease.in(t) : ease.out(t)); u.uW.value = w * (1 - t * 0.6);
    u.uA.value = (back ? Math.sin(t * Math.PI) : (1 - t) ** 1.4) * a; u.uFill.value = fill; u.uRainbow.value = rainbow;
  });
}
const NV = 'varying vec3 vN; varying vec3 vE; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vE = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }';
const shocks = shapes(4, new THREE.SphereGeometry(1, 40, 24), () => additive({ uColor: { value: new THREE.Color() }, uA: { value: 0 } }, NV,
  `uniform vec3 uColor; uniform float uA; varying vec3 vN; varying vec3 vE; void main(){ float f = pow(clamp(1. - abs(dot(normalize(vN), normalize(vE))), 0., 1.), 4.); gl_FragColor = vec4(uColor * f * uA, 1.);${OUT}`));
function shock(at, color, r = 1.6, ms = 300) {
  show(shocks, ms, (m, t) => { m.position.copy(at); m.scale.setScalar(0.2 + r * ease.out(t)); m.material.uniforms.uColor.value.copy(color); m.material.uniforms.uA.value = (1 - t) ** 1.5 * 1.3; });
}
// the beam: tubes from hand to target, bright down their middle, with energy running along them
const tube = new THREE.CylinderGeometry(1, 1, 1, 16, 60, true).translate(0, 0.5, 0);
const beams = shapes(4, tube, () => additive({ uColor: { value: new THREE.Color() }, uA: { value: 0 }, uT: { value: 0 }, uL: { value: 1 }, uSwirl: { value: 0 }, uPh: { value: 0 } },
  NV.replace('void main(){', 'uniform float uSwirl, uPh, uT, uL; void main(){').replace('vec4(position,1.)', 'vec4(position + vec3(cos(uPh + position.y*uL*1.5 - uT*16.), 0., sin(uPh + position.y*uL*1.5 - uT*16.))*uSwirl*sin(3.1416*position.y), 1.)'),
  `uniform vec3 uColor; uniform float uA, uT, uL; varying vec3 vN; varying vec3 vE; varying vec2 vUv; ${NOISE}
   void main(){ float f = pow(clamp(abs(dot(normalize(vN), normalize(vE))), 0., 1.), 1.8); float run = n2(vec2(vUv.x*8., vUv.y*uL*1.6 - uT*22.)); float ends = smoothstep(0., .06, vUv.y) * (1. - smoothstep(.93, 1., vUv.y));
     gl_FragColor = vec4((uColor * f * (.55 + run*.9) + vec3(1.) * pow(f, 6.) * .7) * uA * ends, 1.);${OUT}`));
const UP = V(0, 1, 0);
function beam(a, b, color, { r = 0.2, ms = 560, swirl = 0, phase = 0 } = {}) {
  const d = b.clone().sub(a), L = d.length(), dir = d.clone().normalize();
  return show(beams, ms, (m, t) => {
    const grow = Math.min(1, t * 5), thin = t < 0.72 ? 1 + Math.sin(t * 90) * 0.08 : (1 - t) / 0.28;
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(UP, dir); m.scale.set(r * Math.max(0.01, thin), L * grow, r * Math.max(0.01, thin));
    const u = m.material.uniforms; u.uColor.value.copy(color); u.uA.value = 1; u.uT.value = t; u.uL.value = L; u.uPh.value = phase; u.uSwirl.value = swirl / r;
  });
}
// a light over the whole view, held to the camera
const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false }));
veil.position.z = -0.5; veil.renderOrder = 50; veil.visible = false;
camera.add(veil); scene.add(camera);
function glare(color, a = 0.3, ms = 200) {
  if (calm.matches) return;
  veil.material.color.set(color); veil.visible = true;
  tween(ms, (t) => { veil.material.opacity = a * (1 - t); }, ease.out).then(() => { veil.visible = false; });
}

// ---------------------------------------------------------------- things that keep giving
const feeds = new Set();
/** Make `rate` things a second for `ms` of scene time (forever without one). Returns a stop. */
function feed(rate, make, ms = Infinity) {
  const f = { rate: calm.matches ? rate * 0.3 : touch ? rate * 0.6 : rate, make, left: ms / 1000, owed: 0 };
  feeds.add(f);
  return () => feeds.delete(f);
}
onFrame((dt) => {
  for (const f of feeds) {
    f.left -= dt; f.owed = Math.min(f.owed + f.rate * dt, 40);
    while (f.owed >= 1) { f.owed--; f.make(); }
    if (f.left <= 0) feeds.delete(f);
  }
  stepSprites(dt); stepSolids(blocks, dt); stepSolids(panes, dt);
});
// dust hanging in the light over the court
if (!calm.matches) feed(5, () => spr({ p: V(rnd(-6, 6), rnd(0.3, 4.5), rnd(-6, 5)), v: V(rnd(-0.1, 0.1), rnd(0.02, 0.14), rnd(-0.1, 0.1)), life: rnd(5, 9), s0: rnd(0.03, 0.07), a: 0.4, col: hue('#fff1dc'), tile: 'core', born: 1.5, fade: 0.4 }));

const ball = (r = 1) => { const a = rnd(0, Math.PI * 2), y = rnd(-1, 1), q = Math.sqrt(1 - y * y); return V(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(r); };
const reach = (side) => AT[foe(side)].clone().sub(AT[side]).setY(0).normalize();
/** Where a move leaves its caster: in front of its chest, toward its foe. */
const hand = (side) => anchor(side, 0.58).addScaledVector(reach(side), sizeOf(side).x * 0.3 + 0.35);
const GLYPHS = ['A', 'g', '&', '?', 'R', 'f', 'k', 'Q'];
const PRISM = ['#ff4fd8', '#ffd23f', '#3ef0ff', '#8a6bff', '#5dff9b'];

/** Something thrown along a curve; `trail(point, direction)` runs every frame of it. Resolves when it lands. */
function fly(a, b, { ms = 420, lift = 1, side = 0, easing = ease.linear, trail, head } = {}) {
  const across = V().crossVectors(b.clone().sub(a).normalize(), UP);
  const c = a.clone().lerp(b, 0.5).add(V(0, lift, 0)).addScaledVector(across, side);
  const at = a.clone(), was = a.clone(), dir = V();
  return tween(ms, (t) => {
    const u = 1 - t;
    was.copy(at);
    at.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(c, 2 * u * t).addScaledVector(b, t * t);
    dir.subVectors(at, was);
    head?.(at, dir, t); trail?.(at, dir, t);
  }, easing);
}
/** A glowing head that a flight carries, let go of when it lands. */
function lantern(color, size, from) {
  const g = spr({ p: from.clone(), s0: size, col: color, life: 9, tile: 'glow', at: () => {} }), c = spr({ p: from.clone(), s0: size * 0.42, col: hue('#ffffff', 2), life: 9, tile: 'core', at: () => {} });
  const set = (at) => { g?.p.copy(at); c?.p.copy(at); };
  set.end = () => { if (g) g.life = 0; if (c) c.life = 0; };
  return set;
}

// ---------------------------------------------------------------- a move, in three parts
const held = { player: [], rival: [] }; // what a caster has gathered (Infra's blocks), waiting to be thrown

/** Gather: the discipline's light is drawn in from around the caster. */
export async function charge(d, side, { power = 60 } = {}) {
  const c = disc(d), big = 0.7 + power / 150, at = anchor(side, 0.5), foot = anchor(side, 0), ms = calm.matches ? 80 : 300 + Math.min(160, power);
  ring(foot, hue(c.hue, 1.6), { r: 1.9, ms: ms + 80, back: true, fill: 0.5, a: 0.9 });
  flash(side, c.hue, 0.5, ms + 200);
  const to = d === 'Shader' ? hand(side) : at;
  for (let i = 0, n = some(38 * big); i < n; i++) {
    const from = ball(rnd(1.4, 2.3)); from.y = Math.abs(from.y) * 0.9;
    const life = rnd(0.2, 0.36) * (ms / 340);
    spr({ p: to.clone().add(from), v: from.multiplyScalar(-1 / life), life, delay: rnd(0, ms / 1000 - 0.12), s0: rnd(0.11, 0.2), s1: 0.05, stretch: 0.16, tile: 'streak', col: hue(i % 3 ? c.hue : c.light, 2.2), fade: 0.2 });
  }
  if (d === 'Infra') {
    // servers rack up over the caster
    const top = anchor(side, 1).add(V(0, 0.7, 0)), n = some(9);
    for (let i = 0; i < n; i++) {
      const home = top.clone().add(V(((i % 3) - 1) * 0.42, Math.floor(i / 3) * 0.42, 0)), from = home.clone().add(ball(1.6)), s = 0.36, spin = V(rnd(-5, 5), rnd(-5, 5), 0);
      const b = solid(blocks, { p: from.clone(), s: V(s, s, s), col: hue(i % 3 ? c.hue : c.light), delay: i * 0.018, w: V() });
      if (!b) break;
      b.at = (o) => { const k = ease.out(Math.min(1, o.t / 0.24)); o.p.lerpVectors(from, home, k); o.r.set(spin.x * (1 - k), spin.y * (1 - k), 0); };
      held[side].push(b);
    }
  }
  if (d === 'Shader') {
    const orb = spr({ p: to.clone(), life: ms / 1000 + 0.2, s0: 0.1, s1: 2.3 * big, col: hue(c.hue, 1.3), born: 0.1, fade: 0.2 });
    spr({ p: to.clone(), life: ms / 1000 + 0.2, s0: 0.05, s1: 0.75 * big, col: hue('#ffffff', 2), tile: 'core', fade: 0.2 });
    if (orb) spr({ p: to.clone(), life: ms / 1000 + 0.1, s0: 0.2, s1: 2.6, vr: 3, col: hue(c.light, 1.4), tile: 'flare' });
  }
  if (d === 'Type') for (let i = 0; i < some(7); i++) {
    const a = (i / 7) * Math.PI * 2, home = at.clone();
    spr({ tile: GLYPHS[i % 8], life: ms / 1000 + 0.12, s0: 0.1, s1: 0.62, col: hue(i % 2 ? c.hue : '#ffffff', 1.3), fade: 0.15, at: (p, k) => p.p.set(home.x + Math.cos(a + k * 4) * 1.35, home.y + 0.2 + Math.sin(k * 3 + i) * 0.25, home.z + Math.sin(a + k * 4) * 1.35) });
  }
  await wait(ms);
}

/** Travel: from the caster to its foe (or past it, on a miss). Resolves when it lands. */
export async function shoot(d, side, { hits = 1, power = 60, miss = false } = {}) {
  const c = disc(d), t = foe(side), a = hand(side), b = anchor(t, 0.52), big = Math.min(1.5, 0.75 + power / 160);
  const to = reach(side), lat = V(-to.z, 0, to.x);
  if (miss) b.addScaledVector(lat, side === 'player' ? -1.7 : 1.7).addScaledVector(to, 1.6);
  const near = (r) => b.clone().add(V(rnd(-r, r), rnd(-r, r), rnd(-r, r) * 0.4));
  switch (d) {
    case 'Infra': {
      // the rack goes over in one high throw, block after block
      const rack = held[side].splice(0);
      const all = rack.map((bk, i) => {
        const from = bk.p.clone(), w = V(rnd(-14, 14), rnd(-14, 14), rnd(-8, 8)), end = near(0.5);
        return wait(i * 26).then(() => {
          bk.at = (o, dt) => { o.r.x += w.x * dt; o.r.y += w.y * dt; };
          return fly(from, end, { ms: 400, lift: 2.4, easing: (x) => x ** 1.7, head: (p) => bk.p.copy(p), trail: (p, dir) => { if (Math.random() < 0.6) spr({ p: p.clone(), v: dir.clone().multiplyScalar(4), s0: 0.24, s1: 0.04, life: 0.24, col: hue(c.hue, 1.5) }); } });
        }).then(() => {
          // it breaks off the target and falls
          bk.at = null; bk.t = 0.1; bk.life = rnd(0.9, 1.5); bk.w.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9));
          bk.v.copy(miss ? to : ball(1)).multiplyScalar(rnd(1.5, 3.5)).add(V(0, rnd(1, 4), 0)).addScaledVector(to, 1.2);
          if (!miss) for (let k = 0; k < some(3); k++) spr({ p: end.clone(), v: ball(rnd(2, 5)), life: 0.28, s0: 0.12, stretch: 0.12, tile: 'streak', col: hue(c.light, 2), drag: 3 });
        });
      });
      await (all[Math.min(2, all.length - 1)] ?? wait(200)); break;
    }
    case 'Agent': {
      // orbs that each find their own way round
      const n = some(3 + Math.min(3, hits) + Math.round(power / 50));
      const all = Array.from({ length: n }, (_, i) => wait(i * 42).then(() => {
        const l = lantern(hue(i % 2 ? c.hue : c.glow, 1.8), 0.62 * big, a), end = near(0.3);
        return fly(a, end, { ms: 430, lift: rnd(-0.4, 3), side: (i % 2 ? 1 : -1) * rnd(0.8, 2.8), easing: (x) => x * (0.35 + 0.65 * x), head: l,
          trail: (p) => { for (let k = 0; k < 2; k++) spr({ p: p.clone().add(ball(0.05)), v: ball(0.35), s0: rnd(0.16, 0.3), s1: 0.02, life: rnd(0.24, 0.5), col: hue(k ? c.light : c.hue, 1.4), tile: Math.random() < 0.2 ? 'flare' : 'glow' }); } })
          .then(() => { l.end(); spr({ p: end, s0: 0.3, s1: 1.3, life: 0.24, tile: 'flare', col: hue(c.light, 1.8) }); });
      }));
      await all[Math.min(1, n - 1)]; break;
    }
    case 'Data': {
      // two strands of bits wound round each other
      const n = some(64), dirv = b.clone().sub(a), across = V().crossVectors(dirv.clone().normalize(), UP), up = V(0, 1, 0);
      for (let i = 0; i < n; i++) {
        const ph = (i % 2) * Math.PI, w = 0.42 * big, from = a.clone(), late = i * (0.36 / n);
        spr({ delay: late, tile: i % 4 < 2 ? '0' : '1', life: 0.36, s0: rnd(0.24, 0.38) * big, col: hue(i % 3 ? c.hue : c.light, 1.9), fade: 0.08, at: (p, k) => { const an = k * 11 + ph, env = Math.sin(k * Math.PI) ** 0.6 * w; p.p.copy(from).addScaledVector(dirv, k).addScaledVector(across, Math.cos(an) * env).addScaledVector(up, Math.sin(an) * env); } });
      }
      const l = lantern(hue(c.hue, 1.5), 0.8 * big, a);
      await fly(a, b, { ms: 330, lift: 0, head: l, trail: (p) => spr({ p: p.clone(), s0: 0.5, s1: 0.1, life: 0.3, a: 0.5, col: hue(c.hue, 1) }) });
      l.end(); break;
    }
    case 'Game': {
      // already there: the blow itself, a star at the point of contact
      for (let i = 0; i < 3; i++) spr({ p: b.clone().addScaledVector(to, -0.5), delay: i * 0.03, s0: 0.4, s1: 2.6 - i * 0.6, life: 0.26, rot: i * 0.5, vr: 5, tile: 'star', col: hue([c.hue, c.light, '#ffffff'][i], 1.5) });
      break;
    }
    case 'Shader': {
      const r = 0.24 * big, end = miss ? b.clone().addScaledVector(b.clone().sub(a).normalize(), 5) : b;
      beam(a, end, hue(c.hue, 2.4), { r: r * 1.15, ms: 620 });
      ['#ffd23f', '#3ef0ff', '#8a6bff'].forEach((h, i) => beam(a, end, hue(h, 2), { r: r * 0.24, ms: 600, swirl: r * 2.1, phase: i * 2.1 }));
      light(side, c.hue, 0.7);
      feed(110, () => { const k = Math.random(), p = a.clone().lerp(end, k); spr({ p: p.add(ball(r)), v: ball(1.6), life: rnd(0.25, 0.5), s0: 0.12, s1: 0.02, col: hue(pick(PRISM), 2), tile: 'glow' }); }, 440);
      if (!miss) feed(130, () => spr({ p: b.clone(), v: ball(rnd(3, 7)), life: rnd(0.16, 0.34), s0: 0.13, stretch: 0.14, tile: 'streak', drag: 2, col: hue(pick(PRISM), 2) }), 420);
      await wait(150); break;
    }
    case 'Type': {
      // letters thrown in a fan, each tumbling
      const n = some(8), all = Array.from({ length: n }, (_, i) => wait(i * 34).then(() => {
        const col = hue(i % 2 ? c.hue : '#fff3cf', 1), h = spr({ p: a.clone(), tile: GLYPHS[(i * 3) % 8], life: 9, s0: rnd(0.62, 0.95) * big, col, vr: rnd(-13, 13), at: () => {} }), end = near(0.35);
        return fly(a, end, { ms: 380, lift: rnd(0, 1.7), side: rnd(-1.5, 1.5), easing: (x) => x ** 1.4, head: (p) => h?.p.copy(p), trail: (p) => spr({ p: p.clone(), s0: 0.26, s1: 0.04, life: 0.2, a: 0.3, col: hue(c.hue, 1) }) }).then(() => { if (h) h.life = 0; });
      }));
      await all[Math.min(1, n - 1)]; break;
    }
    case 'Interface': {
      // windows thrown like cards, stacking up on the target; then the click
      const face = Math.atan2(-to.x, -to.z), all = Array.from({ length: 4 }, (_, i) => wait(i * 62).then(() => {
        const s = (0.62 + i * 0.12) * big, w = solid(panes, { p: a.clone(), s: V(s, s, s), r: new THREE.Euler(0, face, 0), w: V() }), end = near(0.3).addScaledVector(to, -0.35 - i * 0.05);
        return fly(a, end, { ms: 340, lift: rnd(0.3, 1.5), side: rnd(-1.4, 1.4), easing: (x) => x ** 1.5, head: (p, _d, k) => { if (!w) return; w.p.copy(p); w.at = (o) => o.r.set((1 - k) * 0.7, face + (1 - k) * 7, (1 - k) * 0.6); }, trail: (p) => spr({ p: p.clone(), s0: 0.4, s1: 0.1, life: 0.24, a: 0.45, col: hue(c.hue, 1) }) })
          .then(() => { if (w) { w.at = null; w.t = 0.1; w.life = 0.85; w.v.copy(ball(1.6)).add(V(0, 2.2, 0)).addScaledVector(to, miss ? 4 : -0.6); w.w.set(rnd(-7, 7), rnd(-7, 7), rnd(-7, 7)); } });
      }));
      await all[1];
      if (!miss) {
        const cur = b.clone().addScaledVector(to, -0.9);
        spr({ p: cur.clone().add(V(0.1, -0.18, 0)), tile: 'cursor', life: 0.5, s0: 1.15, s1: 0.8, col: hue('#ffffff', 1.6), fade: 0.3 });
        for (let i = 0; i < 2; i++) spr({ p: cur.clone(), delay: 0.05 + i * 0.07, tile: 'ring', life: 0.36, s0: 0.2, s1: 1.9, col: hue(c.light, 1.8) });
      }
      break;
    }
    default: { const l = lantern(hue(c.hue, 1.6), 0.7, a); await fly(a, b, { ms: 340, head: l }); l.end(); }
  }
}

/** The landing: a flare and a shock where it strikes, a ring over the floor, sparks, and the discipline's own pieces. */
export function land(d, side, { hard = 0.4, crit = false, weak = false, strong = false } = {}) {
  const c = disc(d), at = anchor(side, 0.5), foot = anchor(side, 0), away = reach(side).multiplyScalar(-1), k = weak ? 0.5 : 1;
  const front = at.clone().addScaledVector(away, -0.55), col = hue(c.hue, { Interface: 0.9, Data: 1.3 }[d] ?? 1.8), pale = hue(c.light, 2);
  spr({ p: front.clone(), life: 0.2 + hard * 0.12, s0: 1.2, s1: (2.4 + hard * 3) * k, tile: 'glow', a: 0.42, col, born: 0.01, fade: 1 });
  spr({ p: front.clone(), life: 0.26 + hard * 0.1, s0: 1.4, s1: (5.5 + hard * 6) * k, rot: rnd(-0.4, 0.4), tile: 'flare', col: hue('#ffffff', 1.7), born: 0.01, fade: 0.8 });
  // lines thrown straight out of the blow
  for (let i = 0, n = some((10 + hard * 16) * k); i < n; i++) {
    const v = ball(rnd(13, 20 + hard * 12));
    spr({ p: front.clone().addScaledVector(v, 0.03), v, life: rnd(0.16, 0.3), s0: rnd(0.1, 0.2), s1: 0.02, stretch: 0.13, tile: 'streak', drag: 8, born: 0.01, fade: 0.5, col: i % 2 ? hue('#ffffff', 2) : pale });
  }
  if (!weak) shock(at, col, 1.3 + hard * 1.5, 280 + hard * 160);
  ring(foot, col, { r: (2.2 + hard * 3.2) * k, ms: 420 + hard * 260, rainbow: d === 'Shader' ? 1 : 0, fill: 0.35 });
  if (strong || crit) wait(90).then(() => ring(foot, crit ? hue('#ffe27a', 1.8) : pale, { r: 3.2 + hard * 3.4, ms: 560, w: 0.12, fill: 0 }));
  for (let i = 0, n = some((14 + hard * 46) * k); i < n; i++) {
    const v = ball(rnd(2.5, 6 + hard * 9)).addScaledVector(away, 1.8); v.y = Math.abs(v.y) * 0.8 + 0.6;
    spr({ p: front.clone(), v, life: rnd(0.35, 0.8), s0: rnd(0.1, 0.2), s1: 0.04, stretch: 0.13, tile: 'streak', drag: 1.7, grav: 9, bounce: true, fade: 0.4, col: weak ? hue('#c9d0dc', 1.2) : hue(d === 'Shader' ? pick(PRISM) : pick([c.hue, c.light, '#ffffff']), 2.2) });
  }
  for (let i = 0, n = some(9 + hard * 14); i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(rnd(1.4, 3.2 + hard * 3));
    spr({ p: foot.clone().add(V(Math.cos(a) * 0.6, 0.14, Math.sin(a) * 0.6)), v: v.setY(rnd(0.2, 0.7)), life: rnd(0.6, 1.1), s0: 0.5, s1: rnd(1.2, 2), tile: 'puff', a: 0.32, drag: 2.6, vr: rnd(-1, 1), rot: rnd(0, 6), col: hue('#cfd3e0', 0.8) });
  }
  const throwUp = (lo, hi) => ball(1).setY(0).normalize().multiplyScalar(rnd(lo, hi)).addScaledVector(away, 1.4).setY(rnd(2.4, 5.5 + hard * 3));
  const n = some((12 + hard * 30) * k);
  for (let i = 0; i < n; i++) switch (d) {
    case 'Infra': { const s = rnd(0.09, 0.22); solid(blocks, { p: front.clone(), v: throwUp(1, 4), s: V(s, s, s), life: rnd(1, 1.7), col: hue(i % 3 ? c.hue : c.light) }); break; }
    case 'Game': { const s = rnd(0.08, 0.17); solid(blocks, { p: front.clone(), v: throwUp(1.5, 5), s: V(s, s, s), life: rnd(0.9, 1.6), col: hue(pick([c.hue, c.light, '#ffffff', '#ff4f3a', '#ffd23f'])) }); break; }
    case 'Interface': { const s = rnd(0.12, 0.34); solid(blocks, { p: front.clone(), v: throwUp(1, 4), s: V(s, s * rnd(0.5, 1), 0.025), life: rnd(0.9, 1.5), col: hue(i % 3 ? c.hue : c.light, 0.55) }); break; }
    case 'Data': spr({ p: front.clone(), v: throwUp(1, 3.6), tile: i % 2 ? '0' : '1', s0: rnd(0.22, 0.4), life: rnd(0.8, 1.4), grav: 10, bounce: true, vr: rnd(-6, 6), col: hue(i % 3 ? c.hue : c.light, 1.7), fade: 0.35 }); break;
    case 'Type': spr({ p: front.clone(), v: throwUp(1, 4), tile: GLYPHS[i % 8], s0: rnd(0.3, 0.58), life: rnd(0.8, 1.4), grav: 10, bounce: true, vr: rnd(-9, 9), col: hue(i % 2 ? c.hue : '#ffffff', 1.4), fade: 0.35 }); break;
    case 'Agent': spr({ p: at.clone().add(ball(0.4)), v: ball(rnd(0.8, 3)), tile: 'flare', s0: rnd(0.3, 0.8), s1: 0.1, life: rnd(0.4, 1), drag: 2.4, col: hue(i % 2 ? c.hue : c.light, 1.8), delay: rnd(0, 0.15) }); break;
    default: spr({ p: front.clone(), v: ball(rnd(0.6, 2.6)), tile: 'glow', s0: rnd(0.2, 0.5), s1: 0.05, life: rnd(0.5, 1), drag: 1.6, col: hue(pick(PRISM), 1.6) });
  }
  light(side, c.hue, 0.6 + hard * 1.5);
  if (crit) { glare('#fff0c0', 0.5, 260); punch(side, 1); } else if (hard > 0.3 || strong) { glare(c.light, 0.08 + hard * 0.12); punch(side, 0.35 + hard * 0.6); }
}

// ---------------------------------------------------------------- what is not a blow
const foot = (side) => anchor(side, 0);
/** Motes climbing in a coil round a fighter: `tile` at its heads, light behind them. */
function coil(side, color, { tile = 'glow', n = 30, down = false, size = 0.3 } = {}) {
  const at = foot(side), { x, y } = sizeOf(side), r = x * 0.5 + 0.25, col = hue(color, 1.8);
  for (let i = 0, m = some(n); i < m; i++) {
    const ph = (i % 3) * (Math.PI * 2 / 3), lead = i < 6;
    spr({ delay: i * 0.018, life: 0.85, s0: lead ? size * 1.5 : size * 0.7, s1: size * 0.3, tile: lead || i % 4 === 0 ? tile : 'glow', col, fade: 0.3, rot: down ? Math.PI : 0, at: (p, k) => { const a = ph + k * 6.5, h = down ? 1 - k : k; p.p.set(at.x + Math.cos(a) * r * (1 - k * 0.3), at.y + 0.1 + h * (y + 0.5), at.z + Math.sin(a) * r * (1 - k * 0.3)); } });
  }
}
/** A support move: the discipline's own sign winds up round the caster. */
export function aura(d, side, { color } = {}) {
  const c = disc(d), col = color ?? c.hue;
  ring(foot(side), hue(col, 1.6), { r: 2.4, ms: 700, fill: 0.7 });
  flash(side, col, 0.7, 600); light(side, col, 0.6);
  coil(side, col, { tile: { Infra: 'hex', Agent: 'flare', Data: '1', Game: 'star', Shader: 'flare', Type: 'A', Interface: 'ring' }[d] ?? 'flare' });
}
/** A stat goes up (or down): chevrons rise past the fighter, or sink. */
export function rise(side, up, color) {
  const col = color ?? (up ? '#6ae4ff' : '#ff6a8a'), at = foot(side), { x, y } = sizeOf(side);
  ring(at, hue(col, 1.6), { r: 2.2, ms: 620, fill: 0.6, back: !up });
  flash(side, col, 0.6, 600);
  for (let i = 0, n = some(16); i < n; i++) {
    const a = rnd(0, Math.PI * 2), r = rnd(0.3, 0.6) * x + 0.15;
    spr({ p: V(at.x + Math.cos(a) * r, at.y + (up ? rnd(0, 0.5) : y + rnd(-0.2, 0.5)), at.z + Math.sin(a) * r), v: V(0, (up ? 1 : -1) * rnd(2, 3.4), 0), delay: rnd(0, 0.35), life: rnd(0.5, 0.8), s0: rnd(0.34, 0.6), rot: up ? 0 : Math.PI, tile: 'chevron', col: hue(col, 1.7), fade: 0.4 });
    spr({ p: V(at.x + Math.cos(a) * r, at.y + (up ? 0 : y), at.z + Math.sin(a) * r), v: V(0, (up ? 1 : -1) * rnd(2, 5), 0), delay: rnd(0, 0.35), life: 0.5, s0: 0.1, stretch: 0.3, tile: 'streak', col: hue(col, 1.6) });
  }
}
/** Health comes back. */
export function heal(side) {
  const col = '#5fe3a8', at = foot(side), { x, y } = sizeOf(side);
  ring(at, hue(col, 1.5), { r: 2.2, ms: 800, fill: 0.9 });
  flash(side, col, 0.6, 700); light(side, col, 0.5);
  for (let i = 0, n = some(30); i < n; i++) spr({ p: V(at.x + rnd(-0.55, 0.55) * x, at.y + rnd(0, 0.6) * y, at.z + rnd(-0.2, 0.7)), v: V(0, rnd(0.7, 1.8), 0), delay: rnd(0, 0.45), life: rnd(0.6, 1), s0: i % 3 ? rnd(0.1, 0.24) : rnd(0.28, 0.46), tile: i % 3 ? 'glow' : 'plus', col: hue(i % 2 ? col : '#d8ffe9', 1.6) });
}
/** A card lands and its fighter comes out: a ring, dust, and light thrown up. */
export function arrive(side, color) {
  const at = foot(side), col = hue(color, 1.8);
  ring(at, col, { r: 4, ms: 640, fill: 0.5 });
  wait(110).then(() => ring(at, hue('#ffffff', 1.4), { r: 2.8, ms: 460, w: 0.1, fill: 0 }));
  light(side, color, 1.4);
  for (let i = 0, n = some(40); i < n; i++) { const a = rnd(0, Math.PI * 2), r = rnd(0.7, 1.4); spr({ p: V(at.x + Math.cos(a) * r, at.y + 0.1, at.z + Math.sin(a) * r), v: V(Math.cos(a) * rnd(0.3, 2), rnd(3, 8), Math.sin(a) * rnd(0.3, 2)), delay: rnd(0, 0.12), life: rnd(0.5, 1), s0: 0.12, s1: 0.03, stretch: 0.12, tile: 'streak', grav: 7, drag: 1, col: i % 3 ? col : hue('#ffffff', 2) }); }
  for (let i = 0, n = some(14); i < n; i++) { const a = rnd(0, Math.PI * 2); spr({ p: V(at.x + Math.cos(a), at.y + 0.1, at.z + Math.sin(a)), v: V(Math.cos(a) * 2.6, 0.4, Math.sin(a) * 2.6), life: rnd(0.7, 1.2), s0: 0.6, s1: 1.8, a: 0.3, tile: 'puff', drag: 2.4, rot: rnd(0, 6), col: hue('#cfd3e0', 0.8) }); }
}
/** Knocked out: its colour lifts off it as embers while the stage burns it away. */
export function ko(side, color) {
  const at = anchor(side, 0.5);
  shock(at, hue('#ffffff', 1.4), 2, 420);
  wait(160).then(() => feed(170, () => { const p = surface(side); if (p) spr({ p, v: V(rnd(-0.5, 0.5), rnd(0.8, 2.6), rnd(-0.5, 0.5)), life: rnd(0.7, 1.5), s0: rnd(0.06, 0.16), s1: 0.02, drag: 0.6, grav: -0.8, col: hue(Math.random() < 0.3 ? '#ffffff' : color, 2.2), tile: Math.random() < 0.15 ? 'flare' : 'core' }); }, 950));
}

// a status stays on its fighter for as long as it lasts
const AILING = {
  burn: [34, (p) => spr({ p, v: V(rnd(-0.2, 0.2), rnd(0.8, 1.9), rnd(-0.1, 0.2)), life: rnd(0.5, 1.1), s0: rnd(0.28, 0.6), s1: 0.03, col: hue(pick(['#ff6a2b', '#ffb02b', '#ff3b1f']), 1.7), tile: 'glow' })],
  poison: [12, (p) => spr({ p, v: V(rnd(-0.15, 0.15), rnd(0.4, 0.9), 0.1), life: rnd(0.9, 1.5), s0: 0.08, s1: rnd(0.3, 0.6), col: hue('#b25cff', 2.4), tile: 'bubble', fade: 0.2 })],
  sleep: [1.6, (_p, side) => { const a = anchor(side, 0.95); spr({ p: a, life: 2, s0: 0.24, s1: 0.9, col: hue('#cfdcff', 1.4), tile: 'Z', fade: 0.4, at: (o, k) => o.p.set(a.x + k * 0.9 + Math.sin(k * 9) * 0.12, a.y + k * 1.2, a.z + 0.3), rot: 0.2 }); }],
  stun: [38, (p) => spr({ p, v: ball(rnd(2, 6)), life: rnd(0.1, 0.24), s0: 0.17, stretch: 0.2, col: hue(pick(['#ffd84a', '#ffffff']), 2.4), tile: 'streak' })],
};
const ailing = { player: null, rival: null };
/** Keep a side's status showing on it (null when it has none). */
export function status(side, kind) {
  const was = ailing[side];
  if ((was?.kind ?? null) === (AILING[kind] ? kind : null)) return;
  was?.stop(); ailing[side] = null; tint(side, AILING[kind] ? STATUS[kind].hue : null);
  if (!AILING[kind]) return;
  const [rate, make] = AILING[kind];
  ailing[side] = { kind, stop: feed(rate, () => { const p = surface(side); if (p) make(p.add(camera.position.clone().sub(p).setLength(0.3)), side); }) };
}
/** The win: paper falling round the winner, lit and shadowed like everything else. */
export function confetti(colors, side = 'player') {
  const at = foot(side);
  feed(70, () => solid(blocks, { p: V(at.x + rnd(-4, 4), rnd(4.5, 6.5), at.z + rnd(-3, 2.4)), v: V(rnd(-0.6, 0.6), rnd(-1, 0), rnd(-0.6, 0.6)), s: V(0.11, 0.19, 0.012), grav: 2.4, drag: 1.1, flutter: 7, life: rnd(2.6, 3.8), col: hue(pick(colors)) }), 2800);
}
/** Draw one of everything far out of sight, so its shader is ready before the first turn needs it. */
export async function prime() {
  const far = V(300, 0, 300), up = V(300, 5, 300);
  solid(blocks, { p: up.clone(), life: 0.2 }); solid(panes, { p: up.clone(), life: 0.2 }); spr({ p: up.clone(), life: 0.2 });
  ring(far, hue('#ffffff'), { ms: 200 }); shock(far, hue('#ffffff'), 1, 200); beam(far, up, hue('#ffffff'), { ms: 200 });
  glare('#000000', 0, 200); ghost('player', 0); punch('player', 0.03);
  await new Promise((r) => setTimeout(r, 120));
}
/** Everything off the field, for a new battle. */
export function clear() {
  for (const side of ['player', 'rival']) { status(side, null); held[side].length = 0; }
  live.length = 0; blocks.all.length = 0; panes.all.length = 0;
}
