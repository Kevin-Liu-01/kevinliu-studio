// The effects. They are things in the world: bars that break the ground, racks that fall out of the sky, letters with
// weight. Three pools draw almost all of it (sprites from one sheet painted at load, tumbling solids, floor rings), and
// each discipline adds its own props. `attack` plays one move from the wind-up to the moment it lands. All of it runs
// on the scene clock, so a hit-stop holds every spark in the air.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, camera, onFrame, time, V, OUT, NOISE, calm, touch, tear, compile, drawn } from './gfx.js';
import { gust, crowd, hit as struck } from './world.js';
import { gasp } from './crowd.js';
import { rays, stars } from './burst.js';
import * as A from './actors.js';
import { tween, ease, wait } from './clock.js';
import { disc, STATUS } from './palette.js';
import { FACE, poly, holed, slab } from './models/kit.js';

const TAU = Math.PI * 2, { foe, anchor, AT } = A;
export const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
export const pick = (/** @type {any[]} */ a) => a[Math.floor(Math.random() * a.length)];
export const some = (/** @type {number} */ n) => Math.max(1, Math.round(n * (calm.matches ? 0.3 : touch ? 0.6 : 1)));
const colors = new Map();
const col = (/** @type {string} */ h) => { let c = colors.get(h); if (!c) colors.set(h, (c = new THREE.Color(h))); return c; };

// ---------------------------------------------------------------- the sheet
const TILES = ['glow', 'spark', 'star', 'ring', 'puff', 'pixel', '0', '1', 'plus', 'up', 'zz', 'bubble', 'flame', 'bolt', 'burst', 'shard'];
const T = Object.fromEntries(TILES.map((t, i) => [t, i]));
function sheet() {
  const n = touch ? 96 : 128, c = document.createElement('canvas'); c.width = c.height = n * 4; const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
  const cell = (/** @type {string} */ t, /** @type {() => void} */ f) => { const i = T[t] ?? 0; g.save(); g.translate((i % 4) * n + n / 2, Math.floor(i / 4) * n + n / 2); g.scale(n / 128, n / 128); g.beginPath(); g.rect(-62, -62, 124, 124); g.clip(); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
  const rad = (/** @type {[number, string][]} */ st, r = 60) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [a, b] of st) q.addColorStop(a, b); g.fillStyle = q; g.fillRect(-64, -64, 128, 128); };
  const starry = (/** @type {number} */ k, /** @type {number} */ r0, /** @type {number} */ r1) => { g.beginPath(); for (let i = 0; i < k * 2; i++) { const r = i % 2 ? r0 : r1, a = (i / (k * 2)) * TAU - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
  cell('glow', () => rad([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.72)'], [0.5, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']]));
  cell('spark', () => { const q = g.createLinearGradient(-58, 0, 58, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.75, '#fff'); q.addColorStop(1, 'rgba(255,255,255,.5)'); g.fillStyle = q; g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(30, -11, 58, 0); g.quadraticCurveTo(30, 11, -58, 0); g.fill(); });
  cell('star', () => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; g.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); g.quadraticCurveTo(0, 0, Math.cos(a + TAU / 4) * 58, Math.sin(a + TAU / 4) * 58); } g.fill(); });
  cell('ring', () => { g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.stroke(); });
  cell('puff', () => { for (const [x, y, r] of [[0, 4, 34], [-24, 10, 24], [24, 10, 25], [-10, -16, 25], [16, -14, 22]]) { const q = g.createRadialGradient(x, y - 6, 2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.7, 'rgba(236,240,246,.75)'); q.addColorStop(1, 'rgba(220,226,236,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  cell('pixel', () => { g.fillRect(-40, -40, 80, 80); });
  for (const t of ['0', '1']) cell(t, () => { g.font = `900 118px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 6); });
  cell('plus', () => { g.beginPath(); g.roundRect(-15, -48, 30, 96, 8); g.roundRect(-48, -15, 96, 30, 8); g.fill(); });
  cell('up', () => { g.beginPath(); g.moveTo(0, -50); g.lineTo(46, 4); g.lineTo(20, 4); g.lineTo(20, 48); g.lineTo(-20, 48); g.lineTo(-20, 4); g.lineTo(-46, 4); g.closePath(); g.fill(); });
  cell('zz', () => { g.font = `900 112px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 0, 0); });
  cell('bubble', () => { g.globalAlpha = 0.35; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 8; g.stroke(); g.beginPath(); g.arc(-16, -16, 10, 0, TAU); g.fill(); });
  cell('flame', () => { g.beginPath(); g.moveTo(0, -58); g.bezierCurveTo(10, -30, 40, -12, 36, 20); g.bezierCurveTo(32, 50, -32, 50, -36, 20); g.bezierCurveTo(-38, 0, -20, -8, -14, -26); g.bezierCurveTo(-6, -14, 2, -30, 0, -58); g.fill(); });
  cell('bolt', () => { g.beginPath(); g.moveTo(12, -58); g.lineTo(-32, 8); g.lineTo(-4, 8); g.lineTo(-14, 58); g.lineTo(34, -12); g.lineTo(6, -12); g.closePath(); g.fill(); });
  cell('burst', () => starry(11, 30, 60)); cell('shard', () => { g.beginPath(); g.moveTo(-30, 34); g.lineTo(8, -46); g.lineTo(34, 22); g.closePath(); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

// ---------------------------------------------------------------- sprites
const MAX = touch ? 700 : 1600, q0 = new THREE.PlaneGeometry(1, 1), sg = new THREE.InstancedBufferGeometry();
sg.index = q0.index; sg.setAttribute('position', q0.attributes.position); sg.setAttribute('uv', q0.attributes.uv);
const aP = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), aC = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), aM = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), aV = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
for (const [n, a] of /** @type {[string, any][]} */ ([['aP', aP], ['aC', aC], ['aM', aM], ['aV', aV]])) { a.setUsage(THREE.DynamicDrawUsage); sg.setAttribute(n, a); }
// one draw for light and for matter: `add` says how much of what is behind a sprite it hides
const smat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: null } },
  vertexShader: `attribute vec4 aP, aC, aM; attribute vec3 aV; varying vec2 vUv; varying vec4 vC; varying float vAdd;
    void main(){ vec4 mv = viewMatrix*vec4(aP.xyz, 1.); vec2 p = position.xy*aP.w; float a = aM.y; float sp = length(aV);
      if (aM.w > 0. && sp > .01) { vec4 m2 = viewMatrix*vec4(aP.xyz + aV*.01, 1.); vec2 d = m2.xy/m2.z*mv.z - mv.xy; a = atan(d.y, d.x); p.x *= 1. + sp*aM.w; }
      float s = sin(a), c = cos(a); mv.xy += mat2(c, s, -s, c)*p; gl_Position = projectionMatrix*mv; vUv = (vec2(mod(aM.x, 4.), 3. - floor(aM.x/4.)) + uv)/4.; vC = aC; vAdd = aM.z; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec4 vC; varying float vAdd; void main(){ vec4 t = texture2D(map, vUv); float a = t.a*vC.a; if (a < .004) discard; gl_FragColor = vec4(vC.rgb*mix(vec3(1.), t.rgb, 1. - vAdd), 1.); ${OUT} gl_FragColor = vec4(gl_FragColor.rgb*a, a*(1. - vAdd)); }`,
});
const sprites = new THREE.Mesh(sg, smat); sprites.frustumCulled = false; sprites.renderOrder = 6; scene.add(sprites);
/** @type {any[]} */ const live = [];
/**
 * One sprite. `p` place, `v` velocity, `c` colour, `k` brightness (over 1 glows), `s` size [from, to], `life` seconds, `add` 0 solid to 1 light,
 * `g` gravity, `drag`, `spin`, `long` stretch along its way, `floor` bounce.
 */
export function spr(o) { if (live.length >= MAX) live.shift(); live.push({ v: V(), c: '#ffffff', k: 1, s: [0.2, 0], life: 0.6, add: 0.6, g: 0, drag: 0, rot: rnd(0, TAU), spin: 0, long: 0, a: 1, t: 0, tile: 'glow', ...o, p: o.p.clone() }); }

// ---------------------------------------------------------------- solids that tumble
const BMAX = touch ? 90 : 220, bm = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.12), new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0 }), BMAX);
bm.castShadow = true; bm.frustumCulled = false; bm.count = 0; for (let i = 0; i < BMAX; i++) bm.setColorAt(i, col('#ffffff')); scene.add(bm);
/** @type {any[]} */ const blocks = [];
export function block(o) { if (blocks.length >= BMAX) blocks.shift(); blocks.push({ v: V(), c: '#ffffff', s: V(0.2, 0.2, 0.2), life: 1.1, g: 11, r: new THREE.Euler(rnd(0, 6), rnd(0, 6), 0), w: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), t: 0, ...o, p: o.p.clone() }); }

// ---------------------------------------------------------------- rings on the ground, shells of air, the column of light
const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), pool = (/** @type {() => any} */ f, n = 6) => { const a = Array.from({ length: n }, () => { const m = f(); m.visible = false; m.frustumCulled = false; scene.add(m); return m; }); let i = 0; return () => a[i++ % n]; };
const ringM = pool(() => { const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color() }, uT: { value: 0 }, uW: { value: 0.1 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 uC; uniform float uT, uW, uA; varying vec2 vP; ${NOISE} void main(){ float r = length(vP), n = vn(vec2(atan(vP.y, vP.x)*4., uT*3.))*.06; float d = abs(r - uT*.92 - n*uT); float a = smoothstep(uW*(1.15 - uT), 0., d)*(1. - uT*uT)*uA; if (a < .01) discard; gl_FragColor = vec4(mix(uC, vec3(1.6), smoothstep(.55, 1., a)*.6), a); ${OUT} }` })); m.renderOrder = 2; return m; });
export function ring(at, color, { r = 3, ms = 460, w = 0.16, k = 1.5, a = 1 } = {}) { const m = ringM(), u = m.material.uniforms; m.visible = true; m.position.set(at.x, 0.045, at.z); m.scale.setScalar(r); u.uC.value.set(color).multiplyScalar(k); u.uW.value = w; u.uA.value = a; return tween(ms, (t) => { u.uT.value = t; }, ease.out).then(() => { m.visible = false; }); }
const shockM = pool(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color() }, uT: { value: 0 } }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }', fragmentShader: `uniform vec3 uC; uniform float uT; varying vec3 vN, vV; void main(){ float f = pow(clamp(1. - dot(vN, vV), 0., 1.), 2.6); float a = f*(1. - uT)*(1. - uT)*.95; gl_FragColor = vec4(uC, a); ${OUT} }` })); m.renderOrder = 5; return m; }, 4);
export function shock(at, color, { r = 1.8, ms = 300 } = {}) { const m = shockM(), u = m.material.uniforms; m.visible = true; m.position.copy(at); u.uC.value.set(color).lerp(col('#ffffff'), 0.4).multiplyScalar(1.7); return tween(ms, (t) => { u.uT.value = t; m.scale.setScalar(0.25 + r * t); }, ease.out).then(() => { m.visible = false; }); }
const pillarM = pool(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.12, 6, 48, 1, true).translate(0, 3, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color() }, uT: { value: 0 }, uTime: { value: 0 } }, vertexShader: 'varying vec2 vUv; varying float vF; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vF = abs(dot(normalize(normalMatrix*normal), normalize(-mv.xyz + 1e-5))); gl_Position = projectionMatrix*mv; }', fragmentShader: `uniform vec3 uC; uniform float uT, uTime; varying vec2 vUv; varying float vF; ${NOISE} void main(){ float s = vn(vec2(vUv.x*40., vUv.y*2. - uTime*5.)); float a = pow(clamp(1. - vUv.y, 0., 1.), 1.5)*pow(clamp(vF, 0., 1.), 1.4)*(.25 + s*.75)*sin(min(1., uT*1.05)*3.1416); gl_FragColor = vec4(uC*(1.2 + s), clamp(a, 0., 1.)); ${OUT} }` })); m.renderOrder = 5; return m; }, 3);
export function pillar(at, color, { r = 1.3, ms = 620 } = {}) { const m = pillarM(), u = m.material.uniforms; m.visible = true; m.position.set(at.x, 0, at.z); u.uC.value.set(color).lerp(col('#ffffff'), 0.25).multiplyScalar(1.4); return tween(ms, (t) => { u.uT.value = t; u.uTime.value = time(); m.scale.set(r * (1 - t * 0.35), 0.5 + t * 0.5, r * (1 - t * 0.35)); }, ease.linear).then(() => { m.visible = false; }); }

// ---------------------------------------------------------------- each frame
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S0 = V();
const feeds = /** @type {Set<any>} */ (new Set());
/** Something that goes on: `fn(dt)` about `every` seconds until `stop()`. */
function feed(every, fn) { const f = { left: 0, every: every / (calm.matches ? 0.35 : touch ? 0.7 : 1), fn }; feeds.add(f); return () => feeds.delete(f); }
onFrame((dt) => {
  for (const f of feeds) { f.left -= dt; if (f.left <= 0) { f.left = f.every; f.fn(); } }
  for (let i = live.length - 1; i >= 0; i--) { const o = live[i]; o.t += dt; if (o.t >= o.life) { live[i] = live[live.length - 1]; live.pop(); } }
  const n = live.length;
  for (let i = 0; i < n; i++) {
    const o = live[i], t = Math.max(0, o.t / o.life); if (o.t >= 0) { if (o.g) o.v.y -= o.g * dt; if (o.drag) o.v.multiplyScalar(Math.exp(-o.drag * dt)); o.p.addScaledVector(o.v, dt); if (o.p.y < 0.05 && o.g > 0) { o.p.y = 0.05; o.v.y *= -0.35; o.v.x *= 0.6; o.v.z *= 0.6; } o.rot += o.spin * dt; if (o.on) o.on(o, t, dt); }
    const s = o.s.length === 3 ? (t < 0.25 ? o.s[0] + (o.s[1] - o.s[0]) * (t / 0.25) : o.s[1] + (o.s[2] - o.s[1]) * ((t - 0.25) / 0.75)) : o.s[0] + (o.s[1] - o.s[0]) * t, c = col(o.c), fade = o.t < 0 ? 0 : Math.min(1, (1 - t) * 2.5);
    aP.setXYZW(i, o.p.x, o.p.y, o.p.z, Math.max(0, s)); aC.setXYZW(i, c.r * o.k, c.g * o.k, c.b * o.k, o.a * fade); aM.setXYZW(i, T[o.tile] ?? 0, o.rot, o.add, o.long); aV.setXYZ(i, o.v.x, o.v.y, o.v.z);
  }
  sg.instanceCount = n; for (const a of [aP, aC, aM, aV]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
  for (let i = blocks.length - 1; i >= 0; i--) { const o = blocks[i]; o.t += dt; if (o.t >= o.life) { blocks[i] = blocks[blocks.length - 1]; blocks.pop(); } }
  blocks.forEach((o, i) => { o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); const h = o.s.y * 0.5; if (o.p.y < h && o.g) { o.p.y = h; if (o.v.y < 0) { o.v.y *= -0.42; o.v.x *= 0.7; o.v.z *= 0.7; o.w.multiplyScalar(0.55); } } o.r.x += o.w.x * dt; o.r.y += o.w.y * dt; o.r.z += o.w.z * dt; const k = Math.min(1, o.t * 14, (o.life - o.t) * 5); bm.setMatrixAt(i, M4.compose(o.p, Q.setFromEuler(o.r), S0.copy(o.s).multiplyScalar(k))); bm.setColorAt(i, col(o.c)); });
  bm.count = blocks.length; bm.instanceMatrix.needsUpdate = true; if (bm.instanceColor) bm.instanceColor.needsUpdate = true;
  bm.visible = blocks.length > 0;
});

// ---------------------------------------------------------------- common pieces
export const sph = (/** @type {number} */ r = 1) => { const a = rnd(0, TAU), y = rnd(-1, 1), q = Math.sqrt(1 - y * y); return V(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(r); };
export function dust(at, n = 10, spread = 1.4, color = '#e9e2d4') { for (let i = 0; i < some(n); i++) { const a = rnd(0, TAU); spr({ p: V(at.x + Math.cos(a) * 0.4, 0.15, at.z + Math.sin(a) * 0.4), v: V(Math.cos(a) * rnd(1, 3) * spread, rnd(0.3, 1.2), Math.sin(a) * rnd(1, 3) * spread), tile: 'puff', c: color, s: [0.25, rnd(0.7, 1.2)], life: rnd(0.4, 0.8), add: 0, a: 0.6, drag: 4 }); } }
export function sparks(at, d, n = 16, power = 1) { for (let i = 0; i < some(n); i++) { const v = sph(rnd(3, 8) * power); v.y = Math.abs(v.y) * 0.9; spr({ p: at, v, tile: 'spark', c: i % 3 ? d.glow : '#ffffff', k: 1.7, s: [rnd(0.16, 0.3), 0.02], life: rnd(0.25, 0.55), add: 0.5, g: 9, drag: 1.2, long: 0.28 }); } }
/** What every blow has in common: the flare, the shock, the ring, dust off the ground, and the light it throws. */
function blow(side, d, { hard = 0.4, crit = false, strong = false } = {}) {
  const at = anchor(side, 0.52, 0.55), k = 0.75 + hard * 1.1 + (crit ? 0.35 : 0);
  spr({ p: at, tile: 'burst', c: '#ffffff', k: 1.5, s: [0.4 * k, 1.9 * k, 1.5 * k], life: 0.13, add: 0.35 }); spr({ p: at, tile: 'burst', c: d.hue, k: 1.1, s: [0.6 * k, 2.6 * k, 1.8 * k], life: 0.18, add: 0 }); spr({ p: at, tile: 'glow', c: d.glow, k: 1.3, s: [1.4 * k, 3.4 * k], life: 0.22, add: 0.8, a: 0.55 });
  shock(at, d.glow, { r: 1.7 * k }); ring(AT[side], d.hue, { r: 2.4 + 2 * k }); if (hard > 0.3 || crit) ring(AT[side], '#ffffff', { r: 4.4 + 2 * k, ms: 620, w: 0.07, a: 0.8 });
  sparks(at, d, 12 + hard * 26, 0.8 + k * 0.4); dust(AT[side], 7 + hard * 12, 0.9 + k * 0.5); A.light(at, d.glow, 14 + 22 * hard); gust(AT[side], 0.7 + k * 0.7); struck(AT[side], Math.min(1, 0.35 + hard * 0.6 + (crit ? 0.25 : 0)));
  gasp(side, Math.min(1, hard * 1.3 + (crit ? 0.4 : 0)));
  if (crit || strong || hard > 0.34) { tear(at, crit ? 1 : 0.45 + hard * 0.7); crowd(crit || hard > 0.5 ? 1 : 0.5); }
}
/** Light drawn in from all round to a point. */
export function gather(side, d, n = 18, ms = 320) { const t0 = time(), to = () => anchor(side, 0.55, 0.3); for (let i = 0; i < some(n); i++) { const o = sph(rnd(1.5, 2.6)); o.y *= 0.8; const at = to(); spr({ p: at.clone().add(o), tile: i % 4 ? 'spark' : 'star', c: i % 3 ? d.hue : '#ffffff', k: 1.5, s: [i % 4 ? 0.2 : 0.24, 0.05], life: ms / 1000 * rnd(0.6, 1), add: 0.4, long: 0.18, v: o.clone().multiplyScalar(-2.6), t: -rnd(0, ms / 2600) }); } void t0; ring(AT[side], d.hue, { r: 2.2, ms: ms + 80, w: 0.12, a: 0.7 }); A.light(to(), d.glow, 24); }

// ---------------------------------------------------------------- the seven disciplines
const propM = (/** @type {string} */ c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, emissive: c, emissiveIntensity: 0.25, ...o });
/** Put a mesh in the world for as long as `f` runs. */
async function prop(mesh, f) { mesh.castShadow = true; scene.add(mesh); try { await f(mesh); } finally { scene.remove(mesh); } }

// Infra: racks fall out of the sky
const rackG = new RoundedBoxGeometry(1.15, 0.5, 0.95, 2, 0.05);
const rackT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 112; const g = /** @type {any} */ (c.getContext('2d')); g.fillStyle = '#2b3750'; g.fillRect(0, 0, 256, 112); for (let y = 0; y < 3; y++) { g.fillStyle = '#18202f'; g.fillRect(12, 12 + y * 32, 232, 24); for (let x = 0; x < 15; x++) { g.fillStyle = ['#4d8dff', '#8fe3ff', '#59f0a4', '#33425e'][(x * 5 + y * 3 + x * y) % 4]; g.fillRect(22 + x * 14.4, 19 + y * 32, 9, 9); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const rackM = new THREE.MeshStandardMaterial({ map: rackT, emissiveMap: rackT, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4, metalness: 0.2 });
const racks = Array.from({ length: 4 }, () => new THREE.Mesh(rackG, rackM));
// Data: bars break the ground in a line, like a chart being drawn at the foe
const barN = 13, bars = new THREE.InstancedMesh(new RoundedBoxGeometry(0.44, 1, 0.44, 2, 0.05).translate(0, 0.5, 0), propM('#1fcf8f', { emissiveIntensity: 0.4 }), barN); bars.frustumCulled = false; bars.castShadow = true; bars.visible = false; scene.add(bars);
// Type: letters with weight
const LET = [holed(poly([[-0.5, -0.5], [-0.26, -0.5], [-0.17, -0.22], [0.17, -0.22], [0.26, -0.5], [0.5, -0.5], [0.14, 0.5], [-0.14, 0.5]]), poly([[-0.09, 0], [0, 0.28], [0.09, 0]], THREE.Path)), poly([[-0.4, -0.5], [0.4, -0.5], [0.4, -0.29], [-0.15, -0.29], [-0.15, -0.1], [0.3, -0.1], [0.3, 0.1], [-0.15, 0.1], [-0.15, 0.29], [0.4, 0.29], [0.4, 0.5], [-0.4, 0.5]]), poly([[-0.12, -0.5], [0.12, -0.5], [0.12, 0.28], [0.44, 0.28], [0.44, 0.5], [-0.44, 0.5], [-0.44, 0.28], [-0.12, 0.28]]), poly([[-0.48, -0.5], [-0.2, -0.5], [0, -0.17], [0.2, -0.5], [0.48, -0.5], [0.16, 0.02], [0.44, 0.5], [0.17, 0.5], [0, 0.2], [-0.17, 0.5], [-0.44, 0.5], [-0.16, 0.02]])].map((s) => slab(s, 0.28, 0.025, 2, 8, 0));
const letM = [propM('#ffcd2e', { emissiveIntensity: 0.18 }), new THREE.MeshStandardMaterial({ color: '#1b2030', roughness: 0.35 }), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })];
const letters = Array.from({ length: 6 }, (_, i) => new THREE.Mesh(LET[i % 4], letM[i % 3]));
// Interface: windows that shut round the foe, and a click
const winT = ['#22d3e6', '#ff7a59', '#ffcd2e', '#7b6cf6'].map((h, i) => { const c = document.createElement('canvas'); c.width = 256; c.height = 190; const g = /** @type {any} */ (c.getContext('2d')); g.fillStyle = '#fbfdff'; g.fillRect(0, 0, 256, 190); g.fillStyle = '#d8e4ec'; g.fillRect(0, 0, 256, 28); ['#ff7a59', '#ffcd2e', '#35c98a'].forEach((q, k) => { g.fillStyle = q; g.beginPath(); g.arc(18 + k * 18, 14, 5.5, 0, TAU); g.fill(); }); g.fillStyle = h; if (i % 2) g.fillRect(16, 44, 100, 128); else for (let k = 0; k < 5; k++) g.fillRect(20 + k * 45, 172 - 24 - ((k * 37) % 80), 30, 24 + ((k * 37) % 80)); g.fillStyle = '#c3d2dc'; if (i % 2) for (let k = 0; k < 5; k++) g.fillRect(132, 46 + k * 26, k % 2 ? 72 : 106, 11); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
const wins = winT.map((t) => { const g = new THREE.Group(), b = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.12, 0.07, 2, 0.035), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); b.castShadow = true; for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.06), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.4 })); f.position.z = 0.037 * s; if (s < 0) f.rotation.y = Math.PI; g.add(f); } g.add(b); return g; });
const cursor = new THREE.Mesh(slab(poly([[0, 0, 0.02], [0.62, -0.62, 0.04], [0.33, -0.65, 0.02], [0.5, -1.0, 0.03], [0.32, -1.08, 0.03], [0.17, -0.72, 0.02], [0, -0.9, 0.04]]), 0.16, 0.03), new THREE.MeshStandardMaterial({ color: '#16202e', roughness: 0.25 }));
// Shader: a beam with three strands wound round it
const beamU = { uT: { value: 0 }, uL: { value: 1 }, uA: { value: 0 }, uHead: { value: 0 } };
const beam = new THREE.Group(); beam.visible = false; scene.add(beam);
const beamMat = (/** @type {string} */ c, phase = -1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...beamU, uC: { value: new THREE.Color(c) }, uPh: { value: phase } }, vertexShader: 'uniform float uPh, uT, uL, uA; varying float vY; varying float vF; void main(){ vec3 p = position; vY = p.y; float w = smoothstep(0., .12, vY)*(1. + .1*sin(vY*uL*3. - uT*30.)); if (uPh >= 0.) { float a = vY*uL*2.1 - uT*13. + uPh; float r = .5*smoothstep(0., .2, vY); p.x += cos(a)*r; p.z += sin(a)*r; } else { p.xz *= w; } p.xz *= mix(.25, 1., uA); p.y *= uL; vec4 mv = modelViewMatrix*vec4(p, 1.); vF = abs(dot(normalize(normalMatrix*normal), normalize(-mv.xyz + 1e-5))); gl_Position = projectionMatrix*mv; }', fragmentShader: `uniform vec3 uC; uniform float uT, uL, uA, uHead, uPh; varying float vY, vF; ${NOISE} void main(){ if (vY > uHead) discard; float n = vn(vec2(vY*uL*2. - uT*22., vF*3.)); vec3 c = uPh >= 0. ? uC*1.9 : mix(uC*1.5, vec3(2.4), smoothstep(.35, .95, vF + n*.2)); float a = (uPh >= 0. ? 1. : smoothstep(0., .5, vF)*(.7 + n*.5))*uA; gl_FragColor = vec4(c, clamp(a, 0., 1.)); ${OUT} }` });
{ const g = new THREE.CylinderGeometry(0.3, 0.3, 1, 28, 40, true).translate(0, 0.5, 0), s = new THREE.CylinderGeometry(0.05, 0.05, 1, 8, 90, true).translate(0, 0.5, 0); for (const [m, geo] of [[beamMat('#ff3fae'), g], [beamMat('#37e6ff', 0), s], [beamMat('#ffe14a', 2.09), s], [beamMat('#8f6bff', 4.19), s]]) { const o = new THREE.Mesh(/** @type {any} */ (geo), /** @type {any} */ (m)); o.frustumCulled = false; o.renderOrder = 5; beam.add(o); } }
const orbM = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd0ec').multiplyScalar(1.9) }));

const mid = (/** @type {any} */ a, /** @type {any} */ b, /** @type {number} */ t, /** @type {number} */ h) => a.clone().lerp(b, t).add(V(0, Math.sin(t * Math.PI) * h, 0));
/** Each: `go(ctx)` plays its way across; `hit(i)` must be called as blow `i` lands. */
const WAY = /** @type {Record<string, (x: any) => Promise<void>>} */ ({
  async Infra({ side, to, d, hits, miss, hit, power }) {
    A.release(side, 0.35); const base = AT[to].clone(); if (miss) base.add(V(to === 'rival' ? 1.7 : -1.7, 0, 0.8));
    ring(base, d.hue, { r: 1.9, ms: 420, w: 0.2 }); const n = Math.max(hits, power > 75 ? 4 : 3);
    const top = miss ? 0 : A.sizeOf(to).y * 0.62; /** @type {Promise<any>[]} */ const all = [];
    for (let i = 0; i < n; i++) { const r = racks[i % racks.length], ry = rnd(-0.5, 0.5), x = rnd(-0.22, 0.22); all.push(prop(r, async (m) => { m.rotation.set(rnd(-0.2, 0.2), ry, rnd(-0.2, 0.2)); m.scale.setScalar(0.9 + power / 260); await tween(200, (t) => m.position.set(base.x + x, 8.5 - (8.5 - top - 0.3) * t, base.z), ease.in); dust(base, 6, 1); for (let j = 0; j < some(8); j++) { const v = sph(rnd(2, 5)); v.y = rnd(2, 6); block({ p: V(base.x, top + 0.4, base.z), v, c: pick([d.hue, d.light, '#2b3750', '#ffffff']), s: V(rnd(0.12, 0.34), rnd(0.1, 0.2), rnd(0.12, 0.3)), life: rnd(0.8, 1.4) }); } A.shake(0.45); if (!miss) hit(i, n); })); await wait(105); }
    await Promise.all(all);
  },
  async Agent({ side, to, d, hits, miss, hit }) {
    A.release(side, 0.4); const n = Math.max(hits, 5), a = anchor(side, 0.65, 0.6);
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      await wait(i * 42); const b = miss ? anchor(to, 0.6).add(sph(2.2)) : anchor(to, rnd(0.35, 0.7), 0.3), q = (i / n) * TAU + 0.6, c1 = a.clone().add(V(Math.cos(q) * 2.2, 1.4 + Math.sin(q) * 1.7, Math.sin(q) * 1.6)), c2 = b.clone().add(V(Math.cos(q + 2) * 1.9, 0.9 + Math.sin(q + 2) * 1.3, 1.5)), cur = new THREE.CubicBezierCurve3(a, c1, c2, b), tone = i % 2 ? d.hue : d.light; let last = a.clone();
      await tween(380, (t) => { const p = cur.getPoint(t); spr({ p, tile: 'glow', c: d.glow, k: 1.8, s: [0.85, 0.5], life: 0.05, add: 0.7 }); spr({ p, tile: 'star', c: '#ffffff', k: 1.6, s: [0.5, 0.4], life: 0.05, add: 0.2, rot: t * 9 }); for (let j = 0; j < 3; j++) spr({ p: last.clone().lerp(p, j / 3), tile: 'glow', c: tone, k: 1.3, s: [0.36, 0], life: 0.32, add: 0.35 }); last = p; }, ease.in);
      for (let j = 0; j < some(5); j++) spr({ p: b, v: sph(rnd(1, 4)), tile: 'star', c: pick([d.light, d.hue, '#ffffff']), k: 1.5, s: [0.3, 0], life: rnd(0.3, 0.6), add: 0.3, spin: 6, drag: 2 }); if (!miss) hit(i, n);
    }));
  },
  async Data({ side, to, d, hits, miss, hit, power }) {
    A.release(side, 0.4); const a = AT[side].clone(), b = AT[to].clone(); if (miss) b.add(V(to === 'rival' ? 1.4 : -1.4, 0, to === 'rival' ? 1.4 : -0.6)); const n = barN, born = /** @type {number[]} */ ([]), o = new THREE.Object3D(); bars.visible = true; bars.count = n; let shown = 0;
    const h = (/** @type {number} */ i) => (i === n - 1 ? 1.5 + power / 90 : 0.35 + 0.9 * (i / n) + ((i * 37) % 10) * 0.05);
    const grow = tween(780, (t) => { const q = t * 780; for (let i = 0; i < n; i++) { const at = i * 23, u = (q - at) / 120, dn = (q - at - 230) / 230, y = u <= 0 ? 0 : ease.back(Math.min(1, u)) * (dn > 0 ? Math.max(0, 1 - dn * dn) : 1), f = 0.2 + 0.8 * (i / (n - 1)), p = a.clone().lerp(b, f); o.position.set(p.x, -0.02, p.z); o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); const w = i === n - 1 ? 2.1 : 1; o.scale.set(w, Math.max(0.001, h(i) * y), w); o.updateMatrix(); bars.setMatrixAt(i, o.matrix); if (u > 0 && born[i] === undefined) { born[i] = 1; shown = i; for (let j = 0; j < some(3); j++) spr({ p: V(p.x, h(i), p.z), v: V(rnd(-1, 1), rnd(1.5, 4), rnd(-1, 1)), tile: pick(['0', '1']), c: i % 2 ? d.light : d.glow, k: 1.4, s: [0.26, 0.12], life: rnd(0.4, 0.8), add: 0.25, g: 5, rot: 0 }); dust(p, 2, 0.5); } } bars.instanceMatrix.needsUpdate = true; }, ease.linear).then(() => { bars.visible = false; });
    await wait(n * 23 + 45); void shown; for (let i = 0; i < Math.max(1, hits); i++) { if (!miss) hit(i, Math.max(1, hits)); for (let j = 0; j < some(12); j++) spr({ p: anchor(to, 0.4), v: V(rnd(-3, 3), rnd(2, 7), rnd(-3, 3)), tile: pick(['0', '1']), c: pick([d.hue, d.light, '#ffffff']), k: 1.3, s: [0.34, 0.14], life: rnd(0.5, 1), add: 0.2, g: 9, rot: rnd(-0.4, 0.4) }); if (i < hits - 1) await wait(110); } void grow;
  },
  async Game({ side, to, d, hits, miss, hit }) {
    const trail = (/** @type {any} */ p) => { for (let j = 0; j < 4; j++) spr({ p: p.clone().add(sph(0.7)), tile: 'pixel', c: pick([d.hue, '#ffd34d', '#ffffff', '#ff5a4d']), k: 1.2, s: [rnd(0.16, 0.34), 0.05], life: rnd(0.25, 0.5), add: 0.1, rot: 0 }); dust(p, 1, 0.4); };
    if (miss) { A.dodge(to); await A.dash(side, { miss: true, trail }); return; }
    await A.dash(side, { trail }); const n = Math.max(1, hits);
    for (let i = 0; i < n; i++) { hit(i, n); for (let j = 0; j < some(n > 1 ? 7 : 16); j++) { const v = sph(rnd(2, 6)); v.y = rnd(2, 7); block({ p: anchor(to, 0.5, 0.4), v, c: pick([d.hue, '#ffd34d', '#ff5a4d', '#4db8ff', '#ffffff']), s: V(1, 1, 1).multiplyScalar(rnd(0.12, 0.26)), life: rnd(0.7, 1.3) }); } if (i < n - 1) await wait(95); }
  },
  async Shader({ side, to, d, hits, miss, hit }) {
    const a = anchor(side, 0.6, 0.95), b = miss ? anchor(to, 0.7).add(V(to === 'rival' ? 1.9 : -1.6, 0.8, 0)) : anchor(to, 0.5, 0.25), v = b.clone().sub(a), L = v.length() * (miss ? 2.4 : 1);
    A.release(side, 0.2); beam.visible = true; beam.position.copy(a); beam.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); beamU.uL.value = L; beamU.uA.value = 1; beamU.uHead.value = 0; orbM.scale.setScalar(0.36); orbM.position.copy(a); scene.add(orbM);
    const n = Math.max(3, hits), run = tween(640, (t) => { beamU.uT.value = time(); beamU.uHead.value = Math.min(1, t * 5.4); beamU.uA.value = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1; orbM.scale.setScalar(0.36 * beamU.uA.value * (1 + Math.sin(t * 60) * 0.1)); if (beamU.uHead.value >= 1 && !miss) { spr({ p: b.clone().add(sph(0.3)), v: sph(5), tile: 'spark', c: pick(['#37e6ff', '#ffe14a', d.glow, '#ffffff']), k: 1.8, s: [0.26, 0], life: 0.35, add: 0.5, long: 0.2 }); A.light(b, d.glow, 18); } }, ease.linear).then(() => { beam.visible = false; scene.remove(orbM); });
    await wait(125); if (!miss) for (let i = 0; i < n; i++) { hit(i, n); if (i < n - 1) await wait(95); } else await wait(200); void run;
    if (!miss) for (const [c, k] of [['#37e6ff', 0], ['#ffe14a', 70], ['#ff3fae', 140]]) wait(+k).then(() => ring(AT[to], String(c), { r: 4.2, ms: 520, w: 0.08 }));
  },
  async Type({ side, to, d, hits, miss, hit, power }) {
    A.release(side, 0.5); const n = Math.max(hits, power > 75 ? 4 : 3), a = anchor(side, 0.85, 0.5);
    await Promise.all(Array.from({ length: n }, async (_, i) => { await wait(i * 85); const m = letters[i % letters.length], b = miss ? anchor(to, 0.4).add(V((to === 'rival' ? 1.9 : -1.9), 0, rnd(-0.6, 1.2))) : anchor(to, 0.45 + (i % 2) * 0.2, 0.35), s = 1.0 + power / 150; if (!m) return;
      await prop(m, async () => { const w = V(rnd(4, 8), rnd(-6, 6), rnd(3, 7)); await tween(310, (t) => { m.position.copy(mid(a, b, t, 1.7 + (i % 3) * 0.5)); m.rotation.set(w.x * (1 - t), w.y * (1 - t) + (side === 'player' ? 0.5 : -0.5), w.z * (1 - t)); m.scale.setScalar(s * (0.35 + 0.65 * Math.min(1, t * 2.4))); if (t > 0.1) spr({ p: m.position, tile: 'spark', c: d.hue, s: [0.7, 0.1], life: 0.18, add: 0.1, a: 0.6, v: b.clone().sub(a).multiplyScalar(0.6), long: 0.14 }); }, ease.in); if (!miss) hit(i, n);
        const v = V(rnd(-3.5, 3.5), rnd(3, 5.5), rnd(0.5, 3)); let y = v.y; await tween(520, (t) => { const q = t * 0.52; m.position.set(b.x + v.x * q, Math.max(0.35 * s, b.y + y * q - 9 * q * q), b.z + v.z * q); m.rotation.x += 0.12; m.rotation.z += 0.09; m.scale.setScalar(s * (t > 0.75 ? (1 - t) * 4 : 1)); }, ease.linear); }); }).map((p, i) => (i < n ? Promise.race([p, wait(i * 85 + 330)]) : p)));
  },
  async Interface({ side, to, d, hits, miss, hit }) {
    A.release(side, 0.4); const a = anchor(side, 0.7, 0.6), c = anchor(to, 0.5); if (miss) c.x += to === 'rival' ? 2 : -2; const face0 = Math.atan2(camera.position.x - c.x, camera.position.z - c.z); const s = A.sizeOf(to), R = Math.max(s.x, s.z) * 0.5 + 0.55, n = Math.max(1, hits);
    const hold = wait(470 + n * 90), fly = wins.map((w, i) => prop(w, async () => { const q = face0 + (i / 4) * TAU + 0.785, b = V(c.x + Math.sin(q) * R, c.y + 0.1, c.z + Math.cos(q) * R); await wait(i * 38); await tween(290, (t) => { w.position.copy(mid(a, b, t, 1.2 + (i % 2) * 0.8)); w.rotation.set(0, q * t + (1 - t) * 7, (1 - t) * 1.5); w.scale.setScalar(0.4 + 0.75 * t); }, ease.out); await hold; for (let j = 0; j < some(7); j++) { const v = sph(rnd(2, 6)); v.y = rnd(1.5, 6); block({ p: b.clone().add(sph(0.35)), v, c: pick(['#ffffff', d.light, d.hue, '#dfe9ef']), s: V(rnd(0.12, 0.42), rnd(0.1, 0.36), 0.04), life: rnd(0.7, 1.3) }); } }));
    const click = prop(cursor, async () => { const p = V(c.x + Math.sin(face0) * (R + 0.7), c.y + 0.3, c.z + Math.cos(face0) * (R + 0.7)); cursor.rotation.set(0, face0, 0); await wait(260); await tween(170, (t) => { cursor.position.copy(p).add(V(1.6 * (1 - t), 1.5 * (1 - t), 0)); cursor.scale.setScalar(0.95); }, ease.out); for (let i = 0; i < n; i++) { await tween(45, (t) => cursor.scale.setScalar(0.95 - 0.25 * t)); spr({ p, tile: 'ring', c: d.hue, k: 1.4, s: [0.3, 2.4], life: 0.3, add: 0.2 }); if (!miss) hit(i, n); await tween(45, (t) => cursor.scale.setScalar(0.7 + 0.25 * t)); } await wait(80); });
    await Promise.race([click, wait(470 + n * 90)]); void fly;
  },
});

/** Play one attack to the moment its last blow lands. `onHit(i, n)` fires for each blow in time with what is seen. */
export async function attack(name, side, { power = 60, hits = 1, miss = false, onHit = (/** @type {number} */ _i, /** @type {number} */ _n) => {} } = {}) {
  const d = disc(name), to = foe(side); gather(side, d, 14 + power / 8, 260 + power * 0.8);
  await A.windup(side, 230 + power * 0.9);
  if (miss && name !== 'Game') wait(150).then(() => A.dodge(to));
  await (WAY[name] ?? WAY.Infra)?.({ side, to, d, hits, miss, power, hit: onHit });
}
/** The last blow: everything a hit shares, in the discipline's colour. */
export const land = (name, side, o) => blow(side, disc(name), o);
/** A smaller blow on the way to the last one. */
export function tap(name, side) { const d = disc(name), at = anchor(side, rnd(0.35, 0.7), 0.5).add(sph(0.3)); spr({ p: at, tile: 'burst', c: '#ffffff', k: 1.4, s: [0.3, 1.2, 0.9], life: 0.13, add: 0.3 }); spr({ p: at, tile: 'burst', c: d.hue, k: 1.2, s: [0.4, 1.7, 1.2], life: 0.18, add: 0.1 }); sparks(at, d, 6, 0.7); A.light(at, d.glow, 12); }

// ---------------------------------------------------------------- support, statuses, comings and goings
/** Light winds up round a fighter in a colour. */
export function aura(side, color, tile = 'star') { const at = AT[side]; pillar(at, color, { r: 1.35 }); ring(at, color, { r: 2.6, ms: 520 }); for (let i = 0; i < some(26); i++) { const q0 = (i / 26) * TAU * 2, r = rnd(1.0, 1.4); spr({ p: V(at.x, 0.1, at.z), tile: i % 3 ? 'glow' : tile, c: i % 2 ? color : '#ffffff', k: 1.5, s: [0.1, 0.32, 0.05], life: rnd(0.55, 0.85), add: 0.4, t: -i * 0.012, rot: 0, on: (o, t) => { const q = q0 + t * 5; o.p.set(at.x + Math.cos(q) * r * (1 - t * 0.35), 0.1 + t * 2.8, at.z + Math.sin(q) * r * (1 - t * 0.35)); } }); } A.light(anchor(side, 0.5), color, 30); }
export function rise(side, up = true, color = '') { const at = AT[side], c = color || (up ? '#4fd6ff' : '#ff6a5e'); ring(at, c, { r: 2.4 }); for (let i = 0; i < some(12); i++) { const q = rnd(0, TAU), r = rnd(0.5, 1.4); spr({ p: V(at.x + Math.cos(q) * r, up ? 0.2 : 2.6, at.z + Math.sin(q) * r), v: V(0, up ? rnd(2, 3.6) : -rnd(2, 3.4), 0), tile: 'up', c, k: 1.35, s: [0.2, 0.46, 0.3], life: rnd(0.5, 0.8), add: 0.15, rot: up ? 0 : Math.PI, t: -rnd(0, 0.25) }); } }
export function heal(side) { const at = AT[side]; pillar(at, '#5df0a0', { r: 1.2 }); for (let i = 0; i < some(16); i++) { const q = rnd(0, TAU), r = rnd(0.4, 1.4); spr({ p: V(at.x + Math.cos(q) * r, rnd(0.1, 1), at.z + Math.sin(q) * r), v: V(0, rnd(1.2, 2.6), 0), tile: i % 3 ? 'plus' : 'star', c: i % 3 ? '#3fe08c' : '#ffffff', k: 1.35, s: [0.1, 0.36, 0.12], life: rnd(0.6, 1), add: 0.15, rot: 0, t: -rnd(0, 0.3) }); } }
export function arrive(side, color) {
  const at = AT[side], c = anchor(side, 0.5); struck(at, 0.75); gust(at, 1.4); if (!calm.matches) { rays(c, color); tear(c, 0.7); spr({ p: c, tile: 'burst', c: '#ffffff', k: 1.05, s: [1.2, 3.4, 1.4], life: 0.09, add: 0 }); }
  shock(c, color, { r: 2.9, ms: 340 }); ring(at, '#ffffff', { r: 3.2, ms: 340, w: 0.1 }); ring(at, color, { r: 5, ms: 560 }); dust(at, 14, 1.6);
  for (let i = 0; i < some(20); i++) { const v = sph(rnd(6, 13)); v.y = Math.abs(v.y) * 0.8 + 0.5; spr({ p: c, v, tile: 'spark', c: i % 3 ? color : '#ffffff', k: 1.3, s: [0.26, 0.02], life: rnd(0.25, 0.5), add: 0.25, drag: 3.4, long: 0.2 }); }
  for (let i = 0; i < some(12); i++) { const v = sph(rnd(2, 5)); v.y = Math.abs(v.y) + 1.5; spr({ p: c, v, tile: 'star', c: i % 2 ? color : '#ffffff', k: 1.6, s: [0.36, 0], life: rnd(0.5, 1), add: 0.35, g: 6, spin: 4 }); }
}
export function ko(side, color) { const s = A.sizeOf(side); crowd(1); struck(AT[side], 0.8); for (let i = 0; i < some(54); i++) spr({ p: anchor(side, rnd(0, 1)).add(V(rnd(-0.5, 0.5) * s.x, 0, rnd(-0.5, 0.5) * s.z)), v: V(rnd(-0.6, 0.6), rnd(0.8, 3), rnd(-0.6, 0.6)), tile: i % 3 ? 'glow' : 'pixel', c: i % 4 ? color : '#ffffff', k: 1.7, s: [rnd(0.12, 0.3), 0], life: rnd(0.7, 1.5), add: 0.35, t: -rnd(0, 0.75), rot: 0, drag: 0.6 }); wait(320).then(() => { ring(AT[side], color, { r: 3.6, ms: 700 }); dust(AT[side], 12, 1.1); }); }
const lit = /** @type {Record<string, any>} */ ({});
/** Its ability is ready: light climbs round it in its colour until it is used. */
export function charged(side, /** @type {{ hue: string, glow: string } | null} */ d) {
  if ((lit[side]?.hue ?? null) === (d?.hue ?? null)) return; lit[side]?.stop(); lit[side] = null; if (!d) return;
  let q = rnd(0, TAU), n = 0; const round = () => { const s = A.sizeOf(side), r = 0.45 + Math.max(s.x, s.z) * 0.42; q += 2.4; return V(Math.cos(q) * r, 0.06, Math.sin(q) * r).add(anchor(side, 0)); };
  const stop = feed(0.045, () => {
    if (!A.sides[side].out) return; const star = n++ % 5 === 0;
    spr({ p: round(), v: V(0, rnd(0.8, 1.7), 0), tile: star ? 'star' : 'spark', c: star ? '#ffffff' : pick([d.hue, d.glow]), k: 2, s: star ? [0.06, 0.34, 0.02] : [0.12, 0.42, 0.05], life: rnd(0.8, 1.3), add: 0.5, ...(star ? {} : { long: 0.5 }) });
    if (n % 26 === 0) ring(anchor(side, 0).setY(0.02), d.glow, { r: 1.7 + A.sizeOf(side).x * 0.4, ms: 1100, w: 0.09, a: 0.85 });
  });
  lit[side] = { hue: d.hue, stop };
}
const held = /** @type {Record<string, any>} */ ({});
/** What a status looks like while it lasts. */
export function status(side, kind) {
  if (held[side]?.kind === kind) return; held[side]?.stop(); held[side] = null; A.tint(side, kind ? STATUS[kind]?.hue ?? null : null); if (!kind) return;
  const at = AT[side], hue = STATUS[kind]?.hue ?? '#ffffff', near = () => { const s = A.sizeOf(side), q = rnd(0, TAU); return anchor(side, 0).add(V(Math.cos(q) * s.x * 0.5, 0, Math.abs(Math.sin(q)) * (s.z * 0.5 + 0.35) + 0.25)); }; void at;
  const make = /** @type {Record<string, [number, () => void]>} */ ({
    burn: [0.035, () => spr({ p: near().add(V(0, rnd(0.1, 1.2), 0)), v: V(rnd(-0.2, 0.2), rnd(1.2, 2.2), 0), tile: 'flame', c: pick(['#ff6a2b', '#ffb02e', '#ff3b1f']), k: 1.6, s: [0.36, 0.44, 0.04], life: rnd(0.35, 0.65), add: 0.3, rot: 0 })],
    poison: [0.12, () => spr({ p: near().add(V(0, 0.15, 0)), v: V(rnd(-0.15, 0.15), rnd(0.7, 1.3), 0), tile: 'bubble', c: pick(['#b25cff', '#7c2fd0', '#d99bff']), k: 1.1, s: [0.08, 0.34, 0.4], life: rnd(0.8, 1.4), add: 0, rot: 0 })],
    sleep: [0.5, () => { const p = anchor(side, 0.95); spr({ p, v: V(0.35, 0.75, 0), tile: 'zz', c: '#ffffff', s: [0.12, 0.5, 0.62], life: 1.7, add: 0, rot: 0.15, on: (o, t, dt) => { o.p.x += Math.sin(t * 9) * dt * 0.5; } }); }],
    stun: [0.07, () => { const q = rnd(0, TAU), p = anchor(side, rnd(0.1, 1)); p.x += Math.cos(q) * A.sizeOf(side).x * 0.55; p.z += 0.5; spr({ p, tile: 'bolt', c: pick(['#ffd84a', '#fff6c2']), k: 1.7, s: [0.2, 0.5, 0.3], life: 0.13, add: 0.25, rot: rnd(-0.9, 0.9) }); }],
  })[kind] ?? [0.2, () => spr({ p: near(), v: V(0, 1, 0), c: hue, s: [0.2, 0], life: 0.8 })];
  held[side] = { kind, stop: feed(make[0], make[1]) };
}
export function confetti(list, side) { crowd(1.4); const at = AT[side]; let n = 0; const stop = feed(0.04, () => { for (let i = 0; i < 3; i++) block({ p: V(at.x + rnd(-3.6, 3.6), rnd(5, 6.5), at.z + rnd(-2.5, 2)), v: V(rnd(-0.6, 0.6), rnd(-1.6, -0.6), rnd(-0.6, 0.6)), g: 0.8, c: pick(list), s: V(0.2, 0.012, 0.12), life: 3.2, w: V(rnd(-6, 6), rnd(-4, 4), rnd(-6, 6)) }); if (++n > (calm.matches ? 12 : 70)) stop(); }); return stop; }

/** Draw one of everything out of sight, so no blow waits for a shader. */
export async function prime() {
  const map = smat.uniforms.map; if (map && !map.value) map.value = sheet();
  const g = new THREE.Group(), y = -60; for (const m of [...racks, ...letters, ...wins, cursor, orbM]) { m.position.set(0, y, 0); g.add(m); } scene.add(g); const seen = [ringM(), shockM(), pillarM(), beam, bars, A.sides.player.card, ...stars]; for (const m of seen) m.visible = true; block({ p: V(0, y, 0), life: 0.2, g: 0 }); spr({ p: V(0, y, 0), life: 0.2 });
  await compile(scene); await drawn(); for (const m of seen) m.visible = false; g.clear(); scene.remove(g);
}
/** Nothing from the last battle stays. */
export function clear() { live.length = 0; blocks.length = 0; for (const s of ['player', 'rival']) { held[s]?.stop(); held[s] = null; } feeds.clear(); bars.visible = false; beam.visible = false; }
