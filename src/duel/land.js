// What every place is made with: a sky, a ground with the court drawn into it, wind-blown grass, scattered stones and
// plants, things in the air. No picture files. The places are in `places/`, `world.js` goes to one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scene, touch, calm, V, NOISE, OUT } from './gfx.js';

/** Where the two fighters stand. */
export const AT = { player: V(-2.9, 0, 2.0), rival: V(2.9, 0, -2.0) };
export const TAU = Math.PI * 2;

// ---------------------------------------------------------------- small tools
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.14 + noise(x * 9, y * 9) * 0.07;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const C = (h) => new THREE.Color(h);
/** Paint a whole geometry one colour (vertex colours, so many parts share one material and one draw). */
export function paint(geo, hex, top) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, a = C(hex), b = C(top ?? hex), c = new Float32Array(p.count * 3);
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, h = Math.max(1e-4, g.boundingBox.max.y - y0), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { m.copy(a).lerp(b, (p.getY(i) - y0) / h); c.set([m.r, m.g, m.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  return g;
}
export const move = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
export const flat = (extra = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true, ...extra });

// ---------------------------------------------------------------- the sky
export const skyU = {
  uTop: { value: C('#3a82d8') }, uMid: { value: C('#a9d3f2') }, uLow: { value: C('#e9f2f4') }, uSun: { value: V(0.4, 0.5, -0.6).normalize() }, uSunC: { value: C('#fff2d0') },
  uCloud: { value: 0.5 }, uCloudC: { value: C('#ffffff') }, uCloudS: { value: C('#b4c6dc') }, uStars: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uTime: { value: 0 },
};
export const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({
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
export const gU = {
  uA: { value: C('#5e9c3f') }, uB: { value: C('#7fb64d') }, uC: { value: C('#9a8a5c') }, uDirt: { value: C('#b79f72') }, uLine: { value: C('#ffffff') }, uP: { value: new THREE.Vector2(AT.player.x, AT.player.z) }, uR: { value: new THREE.Vector2(AT.rival.x, AT.rival.z) },
  uPC: { value: C('#ffffff') }, uRC: { value: C('#ffffff') }, uTile: { value: 0 }, uWorn: { value: 1 }, uMow: { value: 0 }, uTime: { value: 0 }, uSpark: { value: 0 },
};
export const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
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
export const windU = { uTime: { value: 0 }, uWind: { value: 1 }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) } };
/** A gust that bends the grass away from a point. */
export function gust(at, amount = 1) { windU.uPush.value.set(at.x, at.z, 0.01, amount); }
export function bladeMat(side = THREE.DoubleSide) {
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
export function grass({ n, low, high, tall = 1, r0 = 5.9, r1 = 27, inner = 0, seed = 1, tip }) {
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
export const land = { hills: 1, rough: 1, near: 9, sink: 0 };
export function heightAt(x, z) {
  const r = Math.hypot(x, z), k = sm(land.near, land.near + 26, r);
  return k * (fbm(x * 0.05 + 7, z * 0.05 + 3) * 13 * land.hills - 2.2 * land.hills + land.sink * k) + sm(6.4, 9.5, r) * (fbm(x * 0.3, z * 0.3) - 0.45) * 1.1 * land.rough;
}
export function groundGeo() {
  const rings = touch ? 60 : 96, segs = touch ? 96 : 144, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) { const r = 120 * Math.pow(i / rings, 1.9); for (let j = 0; j <= segs; j++) { const a = (j / segs) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, heightAt(x, z), z); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Many copies of one geometry, placed by `at(i, R)` → { x, z, s, y?, ry?, lean? } or null to skip. */
export function scatter(geo, mat, n, at, { seed = 7, shadow = true, tint = 0.16 } = {}) {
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
export const around = (r0, r1, half = 2.4) => (_i, R) => { const a = -Math.PI / 2 + (R() * 2 - 1) * half, r = r0 + (r1 - r0) * R(); return { x: Math.cos(a) * r, z: Math.sin(a) * r }; };
export function rock(seed, stretch = 1) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.5 + noise(x * 1.7 + seed + y * 0.8, z * 1.7 + y * 1.3) * 0.62; p.setXYZ(i, x * k, y * k * 0.5 * stretch, z * k); }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- what more than one place uses
/** How loud the crowd is; `crowd()` lifts it and it settles by itself. */
export const mood = { cheer: 0 };
export function crowd(amount = 1) { mood.cheer = Math.max(mood.cheer, amount); }

export function trees(add, { leaf, trunk = '#6d4c34', n, r, s, shadow = false, emissive }) {
  const ball = (x, y, z, k, seed) => { const g = rock(seed); g.scale(k, k * 1.2, k); return move(g, x, y, z); };
  const g = mergeGeometries([move(paint(new THREE.CylinderGeometry(0.1, 0.17, 1.2, 7), trunk), 0, 0.6, 0), paint(mergeGeometries([ball(0, 1.75, 0, 0.95, 1), ball(0.55, 1.35, 0.2, 0.6, 5), ball(-0.5, 1.45, -0.15, 0.66, 9), ball(0.1, 2.35, 0.1, 0.6, 12)]), leaf[0], leaf[1])].map((x) => (x.index ? x.toNonIndexed() : x)));
  add(scatter(g, flat(emissive ? { emissive, emissiveIntensity: 0.25 } : {}), n, (i, R) => ({ ...around(r[0], r[1])(i, R), s: s[0] + R() * (s[1] - s[0]), sink: 0.2 }), { shadow, seed: 11 }));
}

// ---------------------------------------------------------------- what drifts in the air
export function air({ n, color, size, drift, rise, blink = 0 }) {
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
