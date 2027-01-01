// How a fighter leaves its card. The card is printed on pieces: light comes through the cracks between them, then they fly apart. Behind
// the fighter a star of hard rays opens and is gone in half a second. Nothing here is a haze: every edge is sharp, so the fighter is
// seen from the first frame it is there.
import * as THREE from 'three';
import { scene, camera, V, OUT } from './gfx.js';
import { tween, ease } from './clock.js';

const CW = 1.25, CH = 1.75, NX = 5, NY = 7;
/** The card cut in pieces: each corner knows its piece's middle, and how far it is from the edge across from it. */
function pieces() {
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, pt = /** @type {number[][]} */ ([]);
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) pt.push([(x + (x > 0 && x < NX ? (r() - 0.5) * 0.78 : 0)) / NX, (y + (y > 0 && y < NY ? (r() - 0.5) * 0.78 : 0)) / NY]);
  const pos = [], uv = [], mid = [], far = [], id = (/** @type {number} */ x, /** @type {number} */ y) => y * (NX + 1) + x;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const q = [id(x, y), id(x + 1, y), id(x + 1, y + 1), id(x, y + 1)], cut = r() < 0.5 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]];
    for (const t of cut) {
      const c = t.map((i) => pt[q[i] ?? 0] ?? [0, 0]).map(([u = 0, v = 0]) => [u, v, (u - 0.5) * CW, (v - 0.5) * CH]), [a = [], b = [], d = []] = c, x2 = (/** @type {number[]} */ p, /** @type {number} */ i) => p[i] ?? 0;
      const area = Math.abs((x2(b, 2) - x2(a, 2)) * (x2(d, 3) - x2(a, 3)) - (x2(d, 2) - x2(a, 2)) * (x2(b, 3) - x2(a, 3))), mx = (x2(a, 2) + x2(b, 2) + x2(d, 2)) / 3, my = (x2(a, 3) + x2(b, 3) + x2(d, 3)) / 3, k = r();
      [a, b, d].forEach((p, i) => { const m = [a, b, d][(i + 1) % 3] ?? [], n = [a, b, d][(i + 2) % 3] ?? [], h = area / Math.hypot(x2(m, 2) - x2(n, 2), x2(m, 3) - x2(n, 3)); pos.push(x2(p, 2), x2(p, 3), 0); uv.push(x2(p, 0), x2(p, 1)); mid.push(mx, my, k); far.push(i === 0 ? h : 0, i === 1 ? h : 0, i === 2 ? h : 0); });
    }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of /** @type {[string, number[], number][]} */ ([['position', pos, 3], ['uv', uv, 2], ['aMid', mid, 3], ['aFar', far, 3]])) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeVertexNormals(); return g;
}
/** A card that can break: `crack` 0 to 1 opens the light in it, `apart` 0 to 1 throws its pieces. */
export function breaking() {
  const u = { uCrack: { value: 0 }, uApart: { value: 0 }, uHue: { value: new THREE.Color('#ffffff') } }, m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMid, aFar; uniform float uApart; varying vec3 vFar; varying float vK; varying vec2 vAt;').replace('#include <begin_vertex>', `
      vec3 transformed = position; vFar = aFar; vK = aMid.z; vAt = position.xy;
      if (uApart > 0.) { float k = aMid.z, k2 = fract(k*37.7), e = 1. - pow(1. - uApart, 2.6), a = uApart*(5. + k*9.)*(k2 > .5 ? 1. : -1.); vec3 l = position - vec3(aMid.xy, 0.), ax = normalize(vec3(k - .5, k2 - .5, fract(k*91.3) - .5) + .01);
        l = l*cos(a) + cross(ax, l)*sin(a) + ax*dot(ax, l)*(1. - cos(a)); l *= (1. - .3*k2)*(1. - smoothstep(.55, 1., uApart));
        vec3 way = vec3(normalize(aMid.xy + vec2(k - .5, k2 - .4)*.3)*(1.3 + k*2.3), (k2 - .42)*4.2); transformed = vec3(aMid.xy, 0.) + way*e + vec3(0., .5*e - 1.5*uApart*uApart, 0.) + l; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCrack, uApart; uniform vec3 uHue; varying vec3 vFar; varying float vK; varying vec2 vAt;').replace('#include <opaque_fragment>', `
      if (uCrack > 0.) { float d = min(vFar.x, min(vFar.y, vFar.z)), px = fwidth(d) + 1e-5, open = clamp(uCrack*1.7 - length(vAt)*.85, 0., 1.), w = .002 + .008*open*open;
        float line = (1. - smoothstep(w, w + px*1.5, d))*step(.01, open), near = exp(-d*34.)*open; outgoingLight = mix(outgoingLight*(1. - .4*open), uHue, near*.55); outgoingLight = mix(outgoingLight, mix(uHue*1.2, vec3(1.15), .55), line);
        outgoingLight = mix(outgoingLight, mix(vec3(1.05), uHue*1.1, vK), smoothstep(.0, .04, uApart)*(1. - smoothstep(.05, .3, uApart))*.7); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'cardbreak';
  const o = new THREE.Mesh(pieces(), m); o.visible = false; o.castShadow = true; o.frustumCulled = false; return Object.assign(o, { u });
}

// ---------------------------------------------------------------- the star of rays behind it
const rayU = () => ({ uC: { value: new THREE.Color() }, uT: { value: 0 }, uS: { value: 0 } });
const star = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rayU(), vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `
  uniform vec3 uC; uniform float uT, uS; varying vec2 vP; float h(float n){ return fract(sin(n*127.1 + uS*3.7)*43758.5453); }
  /** One set of rays: n of them, each its own width and reach; hard edges, one pixel soft. */
  float rays(float a, float r, float n, float seed, float out_, float in_){ float x = a*n, i = floor(x), f = abs(fract(x) - .5), k = h(i + seed), far = out_*(.5 + .5*k), near = in_*(.55 + .45*h(i + seed + 9.)); float w = .5*(.35 + .6*h(i + seed + 4.))*smoothstep(far, far*.35, r)*smoothstep(near*.8, near*1.25 + .02, r + .02); float px = n/(6.2832*max(r, .02))*fwidth(r); return smoothstep(w, w - px*1.4, f)*step(.001, w); }
  void main(){ float r = length(vP), a = atan(vP.y, vP.x)/6.2832 + .5, out_ = 1. - pow(1. - min(1., uT*2.6), 3.), in_ = pow(smoothstep(.18, 1., uT), .8)*1.25;
    float big = rays(a, r, 17., 0., out_, in_), thin = rays(fract(a + .013), r, 41., 50., out_*.96, in_*.9); vec3 c = mix(uC*.42, uC*.95, big); c = mix(c, mix(vec3(1.), uC, .25), thin*.9); float al = max(big*.92, thin);
    if (al < .01) discard; gl_FragColor = vec4(c, al); ${OUT} }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m; });
let turn = 0;
export const stars = star;
/** Rays open behind `at`, seen from where the camera is, and fly outward. */
export function rays(/** @type {any} */ at, /** @type {string} */ color, { r = 4.2, ms = 520 } = {}) {
  const m = star[turn++ % star.length]; if (!m) return Promise.resolve(); const u = m.material.uniforms; m.visible = true; u.uC.value.set(color);
  return tween(ms, (t) => { m.position.copy(at).addScaledVector(V().copy(at).sub(camera.position).normalize(), 1.3); m.quaternion.copy(camera.quaternion); m.scale.setScalar(r); u.uT.value = t; u.uS.value = Math.floor(t * 9) % 3; }, ease.linear).then(() => { m.visible = false; });
}
