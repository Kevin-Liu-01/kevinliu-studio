// Emberfold: a roadster that stands up and fights. Its chest is the bonnet, headlights and all; its doors are its forearms; a wheel turns on each
// shoulder and calf; fire runs in every seam and out of the sword in its fist. On `go` it folds: the bonnet swings over its head, the
// shoulders slide forward to be the front axle, the legs lie back as the tail, and it is a car. A wheel turns as far as the ground has passed.
import { THREE, TAU, FACE, sm, rbox, cyl, ball, rod, tube, poly, slab, lathe, gem, holed, mergeGeometries } from '../kit.js';

const PI = Math.PI, NAVY = '#5a62b4', DEEP = '#2b2f63', PALE = '#e6e4f2', ORANGE = '#ff6a1c', GOLD = '#ffb44a', SOOT = '#171a26', STEEL = '#8d99bd', HOT = '#ffd27a';
// what a solid is made of, written into its corners, so all of one moving part is one mesh and one draw:
// camouflage, paint, metal, light, foil, crystal, moving energy, a wet shine, and cloth
const PT = 1, MT = 2, GL = 3, FO = 4, CR = 5, EN = 6, WT = 7, CL = 8;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), C = new THREE.Color();

/** The one surface: every corner says which of the nine it is. `uGlow` drives the lights, `uHot` the energy. */
function surface(/** @type {any} */ k) {
  const m = k.mat('#ffffff', { vertexColors: true, rough: 0.6 }), u = { uGlow: { value: 1 }, uHot: { value: 1 } }, was = m.onBeforeCompile; m.customProgramCacheKey = () => 'nine';
  m.onBeforeCompile = (/** @type {any} */ sh) => {
    was(sh); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBk = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBk; uniform float uGlow, uHot;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float kd = floor(vBk.x/64. + .5); vec2 bk = vec2(vBk.x - kd*64., vBk.y); vec3 own = diffuseColor.rgb;
        if (kd < .5) { float a = fbm(bk*2.3 + 3.), b = fbm(bk*1.9 + 17.), w = .012 + fwidth(a); diffuseColor.rgb = mix(mix(own, own*vec3(.40, .46, .34), smoothstep(.5 - w, .5 + w, a)), min(vec3(1.), own*vec3(1.55, 1.4, 1.15)), smoothstep(.57 - w, .57 + w, b)); diffuseColor.rgb *= .84 + .3*fbm(bk*14.); }
        if (kd > 7.5) { vec2 q = bk*70.; float w = clamp(1.4 - fwidth(q.x)*1.6, 0., 1.); diffuseColor.rgb *= 1. - .1*w*(sin(q.x*6.28)*sin(q.y*6.28)*.5 + .5); diffuseColor.rgb *= .9 + .18*fbm(bk*4.); }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        { roughnessFactor = kd < .5 ? .62 : kd < 1.5 ? .34 : kd < 2.5 ? .4 : kd < 3.5 ? .9 : kd < 4.5 ? .3 : kd < 6.5 ? .1 : kd < 7.5 ? .16 : .82; metalnessFactor = kd < .5 ? .05 : kd < 1.5 ? .12 : kd < 2.5 ? .88 : kd < 3.5 ? 0. : kd < 4.5 ? .78 : kd < 6.5 ? .1 : 0.; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (kd > 2.5 && kd < 3.5) { totalEmissiveRadiance = own*uGlow; diffuseColor.rgb *= .12; } if (kd > 4.5 && kd < 6.5) { totalEmissiveRadiance = own*(kd > 5.5 ? uHot : .4 + .6*uGlow); }')
      .replace('float rimF =', `if (kd > 4.5 && kd < 5.5) { float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 hue = .5 + .5*cos(6.28318*(nv*1.3 + normal.x*.4 + vec3(0., .33, .67))); outgoingLight = outgoingLight*(.5 + .7*pow(1. - nv, 1.5)) + own*hue*.35 + vec3(.45)*pow(1. - nv, 4.); }
          if (kd > 5.5 && kd < 6.5) { float f = fbm(vWp.xy*3.2 + vec2(vWp.z*2., -uKit*1.8)), nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); outgoingLight = totalEmissiveRadiance*(.45 + .9*f + .7*nv*nv); }
          if (kd > 3.5 && kd < 4.5) { float b = dot(vWp, vec3(.9, 1.3, .7))*1.1 + dot(normal, vec3(1.7, 2.3, .6)); vec3 hue = .5 + .5*cos(6.28318*(b + vec3(0., .33, .67))); outgoingLight = outgoingLight*(.66 + .5*hue) + hue*.13; }
          float rimF =`);
  };
  return { m, u };
}
/** Solids gathered for one moving part: `put(what, colour or null for the solid's own, solid, x, y, z, rx, ry, rz)`, then `seal(group)` makes them one mesh. */
function yard(/** @type {any} */ k) {
  const { m, u } = surface(k); let gs = /** @type {any[]} */ ([]); const top = new THREE.Matrix4();
  const put = (/** @type {number} */ kind, /** @type {string | null} */ color, /** @type {any} */ g0, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const soft = g0.type === 'RoundedBoxGeometry', g = g0.index ? g0.toNonIndexed() : g0; if (kind === CR) g.computeVertexNormals();
    const p = g.attributes.position.array, N = g.attributes.normal.array, n = p.length / 3, uv = new Float32Array(n * 2), was = color ? null : g.attributes.color.array, c = new Float32Array(n * 3); if (color) C.set(color);
    for (let i = 0; i < n; i++) { const q = i * 3, t = Math.floor(i / 3) * 9, nx = Math.abs(N[t] + N[t + 3] + N[t + 6]), ny = Math.abs(N[t + 1] + N[t + 4] + N[t + 7]), nz = Math.abs(N[t + 2] + N[t + 5] + N[t + 8]), side = nx > ny && nx > nz, up = !side && ny > nz; uv[i * 2] = kind * 64 + (side ? p[q + 2] : p[q]); uv[i * 2 + 1] = up ? p[q + 2] : p[q + 1];
      const e = soft && kind < 3 ? 0.16 * Math.min(1, Math.max(0, (0.985 - Math.max(Math.abs(N[q]), Math.abs(N[q + 1]), Math.abs(N[q + 2]))) * 5)) : 0; for (let j = 0; j < 3; j++) { const v = was ? was[q + j] : j ? (j > 1 ? C.b : C.g) : C.r; c[q + j] = v + (1 - v) * e; } }
    g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(1, 1, 1))); g.applyMatrix4(top);
    if (kind < 3 || kind > 6) { const w = g.attributes.normal; for (let i = 0; i < n; i++) { const d = 1 - 0.3 * Math.max(0, -w.getY(i)); c[i * 3] *= d; c[i * 3 + 1] *= d; c[i * 3 + 2] *= d; } }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', g.attributes.position); out.setAttribute('normal', g.attributes.normal); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(c, 3)); gs.push(out);
  };
  return { put, u, m, /** Everything put after this is moved by it; none for no move. */ from(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { top.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(s, s, s)); }, take() { top.identity(); const g = mergeGeometries(gs); gs = []; return g; }, seal(/** @type {any} */ parent) { top.identity(); if (!gs.length) return null; const o = k.mesh(mergeGeometries(gs), m, 0, 0, 0, parent); gs = []; return o; } };
}
const tor = (/** @type {number} */ r, /** @type {number} */ t, n = 40, arc = TAU, s = t > 0.03 ? 10 : 6) => new THREE.TorusGeometry(r, t, s, n, arc);
const round = (/** @type {number} */ n, /** @type {(q: number, i: number) => void} */ f, off = 0) => { for (let i = 0; i < n; i++) f(((i + off) / n) * TAU, i); };
/** The fire's mark: six petals round a bud. */
export function flower(/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, petal = '#ff7a1f', bud = '#fff3c4') {
  c.save(); c.translate(x, y); c.fillStyle = petal; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.29, r * 0.4, 0, 0, 7); c.fill(); } c.fillStyle = bud; c.beginPath(); c.arc(0, 0, r * 0.27, 0, 7); c.fill(); c.restore();
}
/** One lick of flame on a painted panel, from (x, y) towards +y. */
const lick = (/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) => { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.1, y + h * 0.45, x + w * 0.35, y + h * 0.5, x - w * 0.15, y + h); c.bezierCurveTo(x + w * 0.9, y + h * 0.72, x + w * 1.15, y + h * 0.35, x + w, y); c.closePath(); c.fill(); };
function paint(/** @type {any} */ c) {
  // the bonnet: midnight paint, flames running back from the nose, a stripe, its number. v = 0 is the windscreen's edge
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#474d9c'); g.addColorStop(1, '#6970c4'); c.fillStyle = g; c.fillRect(0, 0, 512, 640); c.save(); c.translate(0, 640); c.scale(1, -1);
  for (const [col, k] of /** @type {[string, number][]} */ ([['#ff4a10', 1], ['#ff8a1e', 0.76], ['#ffd061', 0.5]])) { c.fillStyle = col; c.fillRect(0, 0, 512, 90 * k); for (const [x = 0, w = 0, h = 0] of [[40, 46, 420], [118, 40, 300], [186, 34, 390], [326, 34, 390], [394, 40, 300], [472, 46, 420], [256, 40, 210]]) lick(c, x, 88 * k, w * (0.55 + k * 0.45), h * k); } c.restore();
  c.strokeStyle = 'rgba(10,14,34,.75)'; c.lineWidth = 7; c.beginPath(); c.moveTo(130, 0); c.lineTo(96, 640); c.moveTo(382, 0); c.lineTo(416, 640); c.stroke(); c.font = `900 150px ${FACE}`; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.fillText('07', 256, 150);
  // a door
  c.fillStyle = '#5a62b4'; c.fillRect(512, 0, 512, 512); c.fillStyle = ORANGE; c.fillRect(512, 330, 512, 60); c.fillStyle = GOLD; c.fillRect(512, 398, 512, 14); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(768, 190, 128, 0, 7); c.fill(); flower(c, 768, 190, 112, '#ff5a12', '#ffb44a'); c.strokeStyle = 'rgba(10,14,34,.8)'; c.lineWidth = 9; c.strokeRect(532, 20, 472, 472);
  // its name, and the rev band
  c.fillStyle = SOOT; c.fillRect(0, 640, 1024, 150); c.fillStyle = '#ffffff'; c.font = `900 128px ${FACE}`; c.fillText('EMBERFOLD', 512, 760); c.fillStyle = SOOT; c.fillRect(512, 512, 512, 128); c.fillStyle = HOT; c.font = `800 78px ${FACE}`; c.fillText('BURN LOOP', 768, 604);
  // the windscreen: night sky and a bar of light in it
  const h = c.createLinearGradient(0, 790, 300, 1024); h.addColorStop(0, '#0c1226'); h.addColorStop(0.4, '#29407e'); h.addColorStop(0.47, '#b8d0ff'); h.addColorStop(0.55, '#3a5aa8'); h.addColorStop(1, '#0a0f20'); c.fillStyle = h; c.fillRect(0, 790, 512, 234);
}
/** A painted skin: a grid laid over `f(u, v)`, wearing the rectangle [x, y, w, h] of the sheet. */
function skin(/** @type {number} */ nx, /** @type {number} */ ny, /** @type {(u: number, v: number) => number[]} */ f, /** @type {number[]} */ [sx = 0, sy = 0, sw = 1, sh = 1]) {
  const p = [], u = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { p.push(...f(i / nx, j / ny)); u.push((sx + (i / nx) * sw) / 1024, 1 - (sy + (j / ny) * sh) / 1024); if (i < nx && j < ny) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const flame = (/** @type {number} */ w, /** @type {number} */ h, d = 0.04) => slab(poly([[-w, 0, w * 0.3], [w, 0, w * 0.3], [w * 0.75, h * 0.45, w * 0.3], [w * 0.1, h, 0.004], [w * 0.05, h * 0.6, w * 0.1], [-w * 0.75, h * 0.42, w * 0.3]]), d, 0.01, 1, 4);

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), W = yard(k), { put } = W, map = k.tex(1024, 1024, paint), coat = k.mat('#ffffff', { map, rough: 0.24, metal: 0.25, coat: 1 });
  const HIP = 1.46, base = k.group(0, HIP, 0, g), b = k.group(0, 0, 0, base), PL = (/** @type {number[][]} */ p, /** @type {number} */ s) => p.map(([x = 0, y = 0, r = 0]) => [x * s, y, r]);
  /** The same outline on both sides. */
  const pair = (/** @type {number} */ kind, /** @type {string} */ col, /** @type {number[][]} */ p, /** @type {number} */ d, /** @type {number} */ bev, y = 0, z = 0, ry = 0) => { for (const s of [-1, 1]) put(kind, col, slab(poly(PL(p, s)), d, bev, 1, 4), 0, y, z, 0, s * ry); };
  // -------------------------------------------------------------- a wheel, axle along x: tyre with blocks, a dished rim, five blades, a hot brake
  const wheel = (/** @type {any} */ to, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r, /** @type {number} */ s) => {
    const q = k.group(x, y, z, to), w = r * 0.62; put(PT, SOOT, lathe([[r * 0.66, -w / 2], [r * 0.92, -w / 2], [r * 0.975, -w * 0.34], [r * 0.975, w * 0.34], [r * 0.92, w / 2], [r * 0.66, w / 2]], 30).rotateZ(PI / 2)); round(18, (e) => put(PT, '#2a2e3e', new THREE.BoxGeometry(w * 0.84, r * 0.06, r * 0.17).translate(0, r * 0.97, 0), 0, 0, 0, e));
    put(MT, '#3b4362', cyl(r * 0.67, w * 0.3, 28).rotateZ(PI / 2)); put(FO, GOLD, tor(r * 0.665, r * 0.05, 32).rotateY(PI / 2), s * w * 0.48, 0, 0); put(GL, ORANGE, tor(r * 0.46, r * 0.04, 28).rotateY(PI / 2), s * w * 0.2, 0, 0);
    round(5, (e) => put(MT, PALE, slab(poly([[-r * 0.13, r * 0.08], [r * 0.13, r * 0.08], [r * 0.075, r * 0.64], [-r * 0.02, r * 0.66]]), 0.045, 0.012, 1, 2).rotateY(PI / 2), s * w * 0.36, 0, 0, e)); put(FO, ORANGE, cyl(r * 0.17, w * 0.3, 6).rotateZ(PI / 2), s * w * 0.36, 0, 0); W.seal(q); return { q, r };
  };
  // -------------------------------------------------------------- the trunk: pelvis, a spine of rings with fire between, the frame of the chest
  put(PT, NAVY, rbox(0.62, 0.28, 0.46, 0.08, 2), 0, 0.02, 0); put(FO, ORANGE, slab(poly([[-0.17, 0.12, 0.02], [0.17, 0.12, 0.02], [0.1, -0.06, 0.02], [0, -0.2, 0.02], [-0.1, -0.06, 0.02]]), 0.1, 0.025, 1, 3), 0, 0.02, 0.24); pair(PT, DEEP, [[0.14, 0.12, 0.03], [0.44, 0.1, 0.04], [0.5, -0.22, 0.05], [0.24, -0.3, 0.04]], 0.1, 0.03, 0, 0.23, 0.35);
  for (let i = 0; i < 3; i++) { put(MT, '#4a5274', rbox(0.56 + i * 0.05, 0.075, 0.42, 0.03, 1), 0, 0.23 + i * 0.105, 0); put(EN, '#ff7a22', rbox(0.5 + i * 0.05, 0.03, 0.4, 0.01, 1), 0, 0.283 + i * 0.105, 0); }
  put(PT, DEEP, slab(poly([[-0.4, 0.5, 0.05], [0.4, 0.5, 0.05], [0.74, 0.78, 0.06], [0.72, 1.14, 0.08], [0.32, 1.24, 0.05], [-0.32, 1.24, 0.05], [-0.72, 1.14, 0.08], [-0.74, 0.78, 0.06]]), 0.6, 0.06, 1, 4)); put(EN, '#ff6a14', rbox(0.7, 0.5, 0.05, 0.02, 1), 0, 0.82, 0.36); for (let i = 0; i < 5; i++) put(MT, '#2b3150', rbox(0.76, 0.045, 0.06, 0.012, 1), 0, 0.62 + i * 0.1, 0.385);
  pair(PT, NAVY, [[0.5, 1.2, 0.03], [0.78, 1.1, 0.05], [0.86, 0.72, 0.05], [0.66, 0.56, 0.04], [0.6, 0.86, 0.04]], 0.3, 0.05, 0, 0.12, 0.12); pair(FO, ORANGE, [[0.66, 0.64, 0.02], [0.8, 0.76, 0.02], [0.79, 0.81, 0.02], [0.65, 0.7, 0.02]], 0.06, 0.012, 0, 0.29, 0.12);
  put(MT, SOOT, cyl(0.17, 0.2, 18), 0, 1.28, 0); for (const s of [-1, 1]) put(MT, STEEL, rod([s * 0.5, 0.96, 0], [s * 0.92, 0.96, 0.02], 0.1, 14));
  // its back is the car's top: a canopy in a gilt frame, the sills, two pipes, and the tail plate with its wing
  put(PT, NAVY, slab(poly([[-0.42, 0.06, 0.05], [0.42, 0.06, 0.05], [0.6, 0.42, 0.06], [0.6, 1.1, 0.08], [0.46, 1.22, 0.05], [-0.46, 1.22, 0.05], [-0.6, 1.1, 0.08], [-0.6, 0.42, 0.06]]), 0.2, 0.06, 1, 4), 0, 0, -0.38); put(FO, GOLD, slab(poly([[-0.4, 0.3, 0.14], [0.4, 0.3, 0.14], [0.47, 1.02, 0.12], [-0.47, 1.02, 0.12]]), 0.05, 0.02, 1, 6), 0, 0, -0.5);
  pair(CL, ORANGE, [[0.47, 0.2, 0.02], [0.56, 0.36, 0.02], [0.56, 1.14, 0.02], [0.51, 1.17, 0.02], [0.51, 0.38, 0.02], [0.43, 0.2, 0.02]], 0.05, 0.012, 0, -0.475); pair(PT, PALE, [[0.6, 0.36, 0.03], [0.76, 0.46, 0.03], [0.78, 0.98, 0.05], [0.64, 1.1, 0.03]], 0.16, 0.03, 0, -0.32, -0.15); pair(GL, '#ff3a1c', [[0.63, 0.44, 0.01], [0.72, 0.5, 0.01], [0.73, 0.62, 0.01], [0.64, 0.58, 0.01]], 0.05, 0.01, 0, -0.41, -0.15);
  put(PT, NAVY, slab(poly([[-0.4, 0.06, 0.04], [0.4, 0.06, 0.04], [0.3, -0.6, 0.06], [-0.3, -0.6, 0.06]]), 0.08, 0.03, 1, 4), 0, 0, -0.42, 0.12); for (const s of [-1, 1]) { put(MT, STEEL, rbox(0.035, 0.14, 0.18, 0.01, 1), s * 0.24, -0.5, -0.56, 0.12); put(MT, STEEL, lathe([[0.05, 0.16], [0.095, 0.1], [0.095, -0.1], [0.13, -0.24], [0.1, -0.24], [0.07, -0.08], [0, -0.06]], 18), s * 0.27, 0.12, -0.52, 0.22); put(GL, ORANGE, cyl(0.075, 0.02, 16), s * 0.27, 0.0, -0.55, 0.22); } put(CL, ORANGE, slab(poly([[-0.62, -0.05, 0.02], [0.62, -0.05, 0.02], [0.56, 0.09, 0.03], [-0.56, 0.09, 0.03]]), 0.045, 0.014, 1, 3), 0, -0.52, -0.66, 0.5);
  W.seal(b);
  const jets = [-1, 1].map((s) => { const j = k.group(s * 0.27, -0.08, -0.565, b); j.rotation.x = 0.22; put(EN, '#ff7420', lathe([[0, 0], [0.085, -0.03], [0.1, -0.16], [0.045, -0.4], [0, -0.62]].reverse(), 12)); put(GL, '#ffe2a0', lathe([[0, 0], [0.045, -0.03], [0.05, -0.1], [0, -0.3]].reverse(), 10), 0, 0, -0.06); W.seal(j)?.traverse((/** @type {any} */ o) => { o.castShadow = false; }); return j; });
  const glass = (/** @type {number} */ u, /** @type {number} */ v) => { const x = (0.5 - u) * 0.84, y = 0.99 - v * 0.66; return [x * (1 - v * 0.1), y, -0.52 - Math.max(0, Math.sin(v ** 0.75 * PI)) ** 0.7 * 0.24 * (1 - (2 * u - 1) ** 4)]; };
  k.mesh(mergeGeometries([skin(14, 14, glass, [0, 790, 512, 234]), skin(2, 1, (u, v) => [(0.5 - u) * 0.56, -0.1 - v * 0.17, -0.512 + (-0.1 - v * 0.17) * -0.12], [0, 640, 1024, 150])]), coat, 0, 0, 0, b);
  // -------------------------------------------------------------- the bonnet: it hangs on the chest from a hinge at the neck
  const hood = k.group(0, 1.2, -0.02, b), wide = (/** @type {number} */ v) => 0.46 + 0.17 * Math.sin(Math.min(1, v * 1.15) * PI * 0.62), rise = (/** @type {number} */ e, /** @type {number} */ v) => 0.5 + 0.1 * Math.sin(v * PI * 0.8) - 0.09 * e * e * e * e - 0.05 * v * v + (Math.abs(e) < 0.44 ? 0.025 : 0);
  k.mesh(skin(22, 16, (u, v) => { const e = u * 2 - 1; return [e * wide(v), -0.02 - v * 0.94, rise(e, v)]; }, [0, 0, 512, 640]), coat, 0, 0, 0, hood);
  put(PT, NAVY, slab(poly([[-0.45, -0.03, 0.03], [0.45, -0.03, 0.03], [0.62, -0.5, 0.1], [0.62, -0.94, 0.05], [-0.62, -0.94, 0.05], [-0.62, -0.5, 0.1]]), 0.1, 0.02, 1, 4), 0, 0, 0.42);
  // the nose: grille, splitter, two headlights under angry lids
  put(PT, DEEP, rbox(1.2, 0.13, 0.26, 0.04, 2), 0, -0.99, 0.38); for (let i = 0; i < 9; i++) put(MT, STEEL, rbox(0.022, 0.05, 0.15, 0.006, 1), (i - 4) * 0.055, -1.05, 0.39); put(FO, GOLD, tube([[-0.62, -0.92, 0.3], [-0.5, -1.07, 0.26], [0, -1.1, 0.25], [0.5, -1.07, 0.26], [0.62, -0.92, 0.3]], 0.026, 26));
  for (const s of [-1, 1]) { put(MT, SOOT, slab(poly(PL([[0.24, -0.95, 0.03], [0.6, -0.78, 0.04], [0.62, -0.62, 0.03], [0.3, -0.8, 0.03]], s)), 0.12, 0.02, 1, 3), 0, 0, 0.54, 0.05); put(GL, '#fff0cc', slab(poly(PL([[0.31, -0.9, 0.02], [0.57, -0.77, 0.03], [0.58, -0.7, 0.02], [0.34, -0.83, 0.02]], s)), 0.05, 0.014, 1, 3), 0, 0, 0.605, 0.05); put(FO, GOLD, rod([s * 0.25, -0.79, 0.6], [s * 0.63, -0.6, 0.58], 0.022, 8)); }
  // its mark on the bonnet, alight
  W.from(0, -0.48, 0.63); put(FO, GOLD, tor(0.2, 0.026, 36)); put(PT, SOOT, cyl(0.19, 0.03, 32).rotateX(PI / 2), 0, 0, -0.01); round(6, (e) => put(EN, '#ff6a14', ball(0.055, 10).scale(0.8, 1.15, 0.5).translate(0, 0.108, 0.015), 0, 0, 0, 0, 0, e)); put(GL, '#ffe9b0', ball(0.05, 12).scale(1, 1, 0.6), 0, 0, 0.02); W.from(); W.seal(hood);
  // -------------------------------------------------------------- the shoulders: an arch over a wheel, on a slide
  const pods = [-1, 1].map((s) => { const o = k.group(0, 0, 0, b); put(MT, STEEL, cyl(0.08, 0.36, 14).rotateZ(PI / 2), s * -0.12, 0, 0);
    const arch = (/** @type {number} */ r, /** @type {number} */ w, /** @type {number} */ d) => slab(poly([...Array.from({ length: 15 }, (_, i) => { const e = -0.35 + (i / 14) * 3.5; return [Math.cos(e) * r, Math.sin(e) * r]; }), ...Array.from({ length: 15 }, (_, i) => { const e = 3.15 - (i / 14) * 3.5; return [Math.cos(e) * (r - d), Math.sin(e) * (r - d)]; })]), w, 0.018, 1, 2).rotateY(PI / 2).rotateX(-0.7);
    put(PT, ORANGE, arch(0.55, 0.4, 0.09)); put(FO, GOLD, arch(0.565, 0.04, 0.05), s * 0.21, 0, 0); put(PT, PALE, slab(poly([[-0.16, 0, 0.03], [0.2, 0.02, 0.03], [0.32, 0.34, 0.01], [-0.02, 0.17, 0.05]]), 0.3, 0.03, 1, 3).rotateY(PI / 2), 0, 0.42, -0.22, -0.2); put(EN, '#ff7a22', rbox(0.3, 0.03, 0.18, 0.01, 1), 0, 0.53, -0.09, -0.05); W.seal(o); return { o, s, w: wheel(o, s * 0.03, 0, 0, 0.43, s) }; });
  // -------------------------------------------------------------- the head: a racing driver's helmet, two eyes alight behind its glass, a plume of flame
  const head = k.group(0, 1.52, 0.04, b); put(PT, PALE, ball(0.31, 30).scale(0.98, 1.04, 1.12), 0, 0.03, -0.03); put(PT, PALE, slab(poly([[-0.24, 0.02, 0.05], [0.24, 0.02, 0.05], [0.25, -0.1, 0.06], [0.13, -0.29, 0.06], [-0.13, -0.29, 0.06], [-0.25, -0.1, 0.06]]), 0.26, 0.07, 2, 5), 0, -0.02, 0.15, 0.1);
  put(WT, '#0a0d1c', ball(0.31, 32).scale(1.01, 0.56, 1.0), 0, 0.085, 0.085); for (const y of [0.0, 0.17]) put(PT, ORANGE, tor(y ? 0.297 : 0.308, 0.016, 30, PI).rotateX(PI / 2).scale(1, 1, 1.23), 0, y, 0.01); for (const x of [-0.1, -0.05, 0, 0.05, 0.1]) put(EN, '#ff7a22', rbox(0.02, 0.075, 0.02, 0.006, 1), x, -0.17, 0.352, 0.1, 0, x * -1.4);
  for (const q of [-1, 0, 1]) put(PT, q ? ORANGE : NAVY, new THREE.TorusGeometry(0.327, q ? 0.017 : 0.034, 6, 24, 2.7).rotateY(PI / 2).rotateX(0.62), q * 0.085, 0.03, -0.03);
  for (const s of [-1, 1]) {
    put(GL, '#ffcf8a', slab(poly(PL([[-0.105, -0.055, 0.006], [0.1, 0.035, 0.012], [0.09, 0.105, 0.012], [-0.075, 0.035, 0.01]], s)), 0.05, 0.008, 1, 3), s * 0.13, 0.075, 0.374, -0.08, s * 0.44); put(FO, GOLD, cyl(0.1, 0.07, 24).rotateZ(PI / 2), s * 0.29, 0.05, -0.03); put(GL, ORANGE, cyl(0.045, 0.085, 6).rotateZ(PI / 2), s * 0.293, 0.05, -0.03); put(MT, SOOT, slab(poly([[0.1, 0, 0.02], [-0.12, 0.02, 0.02], [-0.3, 0.11, 0.01], [-0.12, 0.09, 0.03], [0.08, 0.07, 0.02]]), 0.05, 0.012, 1, 3).rotateY(-PI / 2), s * 0.17, 0.24, -0.1, 0, s * 0.1);
  }
  for (const [z, w, h, lean] of [[0.02, 0.09, 0.3, -0.75], [-0.14, 0.11, 0.42, -1.05], [-0.28, 0.1, 0.36, -1.5]]) put(FO, z === -0.14 ? GOLD : ORANGE, flame(w ?? 0, h ?? 0, 0.05).rotateY(PI / 2), 0, 0.33 + Math.min(0, (z ?? 0) + 0.1) * 0.45, z, lean); W.seal(head);
  const halo = k.group(0, 0.12, -0.3, head); put(FO, GOLD, tor(0.4, 0.022, 48)); round(6, (e) => { put(FO, ORANGE, flame(0.09, 0.27, 0.035), Math.sin(e) * 0.4, Math.cos(e) * 0.4, 0, 0, 0, -e); put(EN, '#ff8a2a', flame(0.045, 0.16, 0.05), Math.sin(e) * 0.415, Math.cos(e) * 0.415, 0, 0, 0, -e); }); W.seal(halo);
  // -------------------------------------------------------------- arms: a door on each forearm, a fist closed round a bar
  /** A robot's fist about a bar that runs along z, hung from the wrist at the origin. */
  const fist = (/** @type {number} */ s) => { put(MT, SOOT, cyl(0.075, 0.12, 14), 0, 0.0, 0); put(PT, DEEP, rbox(0.1, 0.23, 0.32, 0.03, 2), s * 0.095, -0.15, 0); put(FO, GOLD, rbox(0.03, 0.12, 0.26, 0.01, 1), s * 0.155, -0.12, 0);
    for (let i = 0; i < 4; i++) { const z = -0.12 + i * 0.08; put(MT, '#4a5274', rbox(0.15, 0.07, 0.068, 0.02, 1), s * 0.03, -0.245, z, 0, 0, s * 0.15); put(MT, STEEL, rbox(0.065, 0.13, 0.066, 0.02, 1), s * -0.065, -0.19, z, 0, 0, s * 0.1); put(MT, '#4a5274', rbox(0.09, 0.05, 0.062, 0.018, 1), s * -0.035, -0.095, z, 0, 0, s * -0.2); } put(MT, STEEL, rbox(0.14, 0.066, 0.075, 0.022, 1), s * -0.02, -0.05, 0.12, 0, s * 0.3, s * -0.35); };
  const arms = [-1, 1].map((s) => { const p = k.group(s * 0.84, 0.94, 0.03, b), e = k.group(0, -0.48, 0, p), h = k.group(0, -0.5, 0, e);
    put(MT, STEEL, ball(0.15, 16)); put(PT, NAVY, rbox(0.25, 0.3, 0.27, 0.06, 2), s * 0.02, -0.22, 0); put(EN, '#ff7a22', rbox(0.262, 0.025, 0.282, 0.008, 1), s * 0.02, -0.29, 0); put(MT, SOOT, cyl(0.085, 0.5, 14), 0, -0.24, 0); W.seal(p);
    put(MT, STEEL, cyl(0.125, 0.28, 16).rotateZ(PI / 2)); put(FO, ORANGE, cyl(0.07, 0.3, 6).rotateZ(PI / 2)); put(PT, DEEP, lathe([[0, -0.46], [0.12, -0.46], [0.165, -0.38], [0.18, -0.16], [0.12, -0.04], [0, -0.04]], 8).rotateY(PI / 8)); put(MT, SOOT, slab(poly([[-0.25, 0.1, 0.05], [0.2, 0.14, 0.05], [0.27, -0.2, 0.04], [0.2, -0.52, 0.05], [-0.22, -0.52, 0.05]]), 0.07, 0.02, 1, 4).rotateY(PI / 2), s * 0.21, 0, 0); put(FO, GOLD, tube([[s * 0.255, 0.13, -0.18], [s * 0.255, -0.2, -0.265], [s * 0.255, -0.51, -0.19]], 0.018, 14)); W.seal(e);
    k.mesh(skin(4, 6, (u, v) => { const z = (0.5 - u) * s, y = 0.12 - v * 0.62; return [s * (0.252 + 0.03 * Math.sin(v * PI) * (1 - (2 * u - 1) ** 2)), y, z * 0.42]; }, [512, 0, 512, 512]), coat, 0, 0, 0, e);
    if (s > 0) { fist(s); put(MT, SOOT, cyl(0.035, 0.3, 10).rotateX(PI / 2), 0, -0.16, 0); W.seal(h); } return { p, e, h, s }; }), R = arms[0], L = arms[1];
  // -------------------------------------------------------------- the sword: its grip through the middle of the fist, a brake disc for a guard, a blade of fire
  const hand = R?.h ?? b, sword = k.group(0, -0.16, 0, hand); W.from(0, 0.16, 0); fist(-1); W.from(); put(PT, SOOT, cyl(0.042, 0.46, 12).rotateX(PI / 2), 0, 0, -0.02); for (let i = 0; i < 6; i++) put(MT, GOLD, tor(0.044, 0.008, 12), 0, 0, -0.17 + i * 0.06); put(FO, ORANGE, gem(0.075, 1), 0, 0, -0.29);
  put(MT, STEEL, slab(holed(poly(Array.from({ length: 28 }, (_, i) => { const e = (i / 28) * TAU, r = i % 4 < 2 ? 0.185 : 0.16; return [Math.cos(e) * r, Math.sin(e) * r]; })), ...Array.from({ length: 6 }, (_, i) => poly(Array.from({ length: 8 }, (_, j) => [Math.cos((i / 6) * TAU) * 0.11 - Math.cos((j / 8) * TAU) * 0.024, Math.sin((i / 6) * TAU) * 0.11 + Math.sin((j / 8) * TAU) * 0.024]), THREE.Path))), 0.05, 0.008, 1, 2), 0, 0, 0.21); put(MT, SOOT, slab(poly([[0.22, -0.1, 0.02], [0.44, -0.075, 0.02], [0.98, -0.035, 0.01], [0.98, 0.035, 0.01], [0.44, 0.075, 0.02], [0.22, 0.1, 0.02]]), 0.07, 0.02, 1, 3).rotateY(-PI / 2)); put(FO, GOLD, rod([0, 0, 0.24], [0, 0, 0.98], 0.045, 6)); W.seal(sword);
  const blade = k.group(0, 0, 0.3, sword), edge = poly([[0, -0.17, 0.03], [0.3, -0.2, 0.05], [0.62, -0.15, 0.05], [0.86, -0.19, 0.04], [1.2, -0.12, 0.05], [1.42, -0.12, 0.03], [1.92, 0.04, 0.005], [1.5, 0.11, 0.06], [1.24, 0.1, 0.05], [0.98, 0.19, 0.03], [0.7, 0.14, 0.05], [0.4, 0.21, 0.04], [0.16, 0.15, 0.05], [0, 0.17, 0.03]]);
  put(EN, '#ff5a10', slab(edge, 0.06, 0.02, 1, 5).scale(1, 1.3, 1).rotateY(-PI / 2)); put(EN, '#ffa030', slab(edge, 0.05, 0.02, 1, 5).scale(0.88, 0.86, 1.7).rotateY(-PI / 2)); put(GL, '#fff0c0', slab(poly([[0.05, -0.05], [0.9, -0.045], [1.5, 0.02], [0.9, 0.045], [0.05, 0.05]]), 0.11, 0.01, 1, 3).rotateY(-PI / 2)); W.seal(blade); const port = k.group(0, 0, 1.75, blade); port.name = 'port';
  // -------------------------------------------------------------- legs: a wheel on each calf, tail lights at the heel
  const legs = [-1, 1].map((s) => { const p = k.group(s * 0.36, -0.04, 0, base), n = k.group(s * 0.02, -0.62, 0.02, p), f = k.group(0, -0.66, 0, n);
    put(MT, STEEL, ball(0.17, 16)); put(MT, SOOT, cyl(0.1, 0.6, 14), 0, -0.32, 0.01); put(PT, NAVY, slab(poly([[-0.18, 0.02, 0.05], [0.2, 0.06, 0.05], [0.24, -0.3, 0.06], [0.16, -0.5, 0.04], [-0.14, -0.5, 0.04], [-0.2, -0.28, 0.06]]).clone(), 0.36, 0.05, 1, 4), s * 0.02, 0, 0.01); put(PT, PALE, slab(poly([[-0.11, -0.04, 0.03], [0.11, -0.04, 0.03], [0.14, -0.3, 0.03], [0, -0.44, 0.02], [-0.14, -0.3, 0.03]]), 0.07, 0.025, 1, 3), s * 0.02, 0, 0.215); put(EN, '#ff7a22', rbox(0.36, 0.025, 0.35, 0.008, 1), s * 0.01, -0.515, 0.01); W.seal(p);
    put(MT, STEEL, cyl(0.12, 0.34, 18).rotateZ(PI / 2)); put(FO, ORANGE, slab(poly([[-0.13, 0.12, 0.02], [0, 0.24, 0.01], [0.13, 0.12, 0.02], [0.15, -0.06, 0.03], [0, -0.17, 0.02], [-0.15, -0.06, 0.03]]), 0.12, 0.03, 1, 3), 0, 0, 0.16, -0.08);
    put(PT, NAVY, slab(poly([[-0.12, -0.04, 0.04], [0.13, -0.06, 0.04], [0.24, -0.3, 0.06], [0.2, -0.62, 0.05], [-0.18, -0.62, 0.05], [-0.29, -0.3, 0.08]]), 0.36, 0.05, 1, 4).rotateY(-PI / 2), 0, 0, 0); put(PT, PALE, slab(poly([[-0.1, -0.14, 0.02], [0.1, -0.14, 0.02], [0.13, -0.42, 0.03], [0.07, -0.6, 0.02], [-0.07, -0.6, 0.02], [-0.13, -0.42, 0.03]]), 0.07, 0.024, 1, 3), 0, 0, 0.235, -0.03); put(EN, '#ff7a22', rbox(0.03, 0.34, 0.02, 0.008, 1), 0, -0.36, 0.28, -0.03);
    put(PT, DEEP, rbox(0.4, 0.44, 0.07, 0.03, 1), 0, -0.36, -0.27); for (const x of [-0.1, 0.1]) put(GL, '#ff3a1c', rbox(0.13, 0.07, 0.03, 0.012, 1), x, -0.52, -0.31); put(MT, STEEL, cyl(0.07, 0.26, 12).rotateZ(PI / 2), s * 0.24, -0.34, -0.03); W.seal(n); const w = wheel(n, s * 0.42, -0.34, -0.03, 0.39, s);
    put(MT, SOOT, ball(0.11, 14)); put(PT, NAVY, slab(poly([[-0.24, -0.16, 0.03], [0.46, -0.16, 0.03], [0.44, -0.07, 0.04], [0.16, 0.08, 0.05], [-0.2, 0.04, 0.05]]), 0.32, 0.04, 1, 4).rotateY(-PI / 2)); put(FO, GOLD, slab(poly([[-0.17, -0.14, 0.03], [0.17, -0.14, 0.03], [0.13, -0.02, 0.03], [-0.13, -0.02, 0.03]]), 0.1, 0.03, 1, 3), 0, -0.005, 0.43, -0.5); put(PT, DEEP, rbox(0.42, 0.06, 0.78, 0.02, 1), 0, -0.165, 0.11); put(PT, ORANGE, rbox(0.12, 0.012, 0.7, 0.004, 1), 0, -0.196, 0.11); put(GL, '#ff3a1c', rbox(0.34, 0.012, 0.06, 0.004, 1), 0, -0.196, 0.43); W.seal(f); return { p, n, f, w, s }; });
  // -------------------------------------------------------------- embers off the blade
  const EM = 22, bits = new THREE.InstancedMesh(gem(0.026, 1), k.lit('#ff9a3c', 1.5), EM), at = new THREE.Vector3(), was = new THREE.Vector3(), now = new THREE.Vector3(), fwd = new THREE.Vector3(), one = new THREE.Matrix4(), size = new THREE.Vector3(), spin = new THREE.Quaternion(); bits.frustumCulled = false; blade.add(bits);

  let last = 0, fold = 0, run = 0, seen = false;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)), go = a.go ?? 0; last = t; fold += (Math.min(1, Math.max(0, go)) - fold) * (1 - Math.exp(-dt * 20));
    const f = sm(0, 1, fold), up = 1 - f, h = a.hurt * up, j = a.hurt * Math.sin(t * 58), breath = Math.sin(t * 1.9), c = a.charge * up, hit = a.strike * up, mid = Math.sin(f * PI), late = sm(0.35, 1, f);
    // the ground covered since the last frame, along its nose, turns the wheels; past 1 `go` spins them where they stand
    now.setFromMatrixPosition(g.matrixWorld); fwd.setFromMatrixColumn(g.matrixWorld, 2); const big = fwd.length() || 1; if (seen) { const d = at.subVectors(now, was).dot(fwd) / big; if (Math.abs(d) < 0.8) run += d / big; } was.copy(now); seen = true; run += dt * Math.max(0, go - 1) * 5;
    for (const { w } of pods) w.q.rotation.x = run / w.r; for (const { w } of legs) w.q.rotation.x = run / w.r;
    // standing on two feet, or lying on four wheels
    base.position.set(j * 0.04, HIP * up + 0.55 * f + breath * 0.012 * up - c * 0.17 - hit * 0.1 - h * 0.08 + mid * 0.2, f * -0.4 + hit * 0.26 - c * 0.12);
    b.rotation.set((0.05 + c * 0.02 + hit * 0.3 - h * 0.28) * up + f * (PI / 2 + 0.02), (0.26 + Math.sin(t * 0.6) * 0.04 - c * 0.62 + hit * 0.72) * up, (j * 0.05 - 0.03 + c * 0.05) * up); b.position.y = breath * 0.012 * up;
    hood.rotation.x = -PI * sm(0.05, 0.95, f) - c * 0.13 - hit * 0.05; hood.position.y = 1.2 - f * 0.05;
    for (const { o, s } of pods) { o.position.set(s * (1.17 - f * 0.27), 0.98 + late * 0.78 + breath * 0.008 * up, -0.02 + f * 0.14); o.rotation.set(-late * 0.55 + c * 0.1, 0, s * (0.1 * up + c * 0.1)); }
    head.position.set(0, 1.52 - f * 0.12, 0.04 - f * 0.02); head.rotation.set((-0.06 - c * 0.08 - hit * 0.22 + h * 0.3 + breath * 0.012) * up, (-0.2 + Math.sin(t * 0.6 + 0.6) * 0.1 + c * 0.55 - hit * 0.62) * up, j * 0.06); head.scale.setScalar(1.3 - f * 0.46); halo.rotation.z = t * 0.25 + c * 1.2; halo.scale.setScalar(Math.max(0.001, 1 - f * 1.4) * (1 + c * 0.16));
    // the sword arm: it carries the blade at the shoulder, winds it back over the head and cuts down with it; the other guards
    if (R && L) {
      R.p.rotation.set((0.1 - breath * 0.03 - c * 2.0 - hit * 1.05 + h * 0.4) * up, (-0.45 + c * 0.35 + hit * 0.5) * up, (-0.55 - c * 0.2 + hit * 0.5 - h * 0.3) * up - f * 0.02); R.e.rotation.set((-1.25 + breath * 0.03 - c * 0.35 + hit * 1.02) * up - f * 0.02, 0, (0.1 * c) * up); R.h.rotation.set((-0.42 + c * 1.75 + hit * 0.95 + h * 0.5) * up + f * 1.3, (-0.85 + c * 0.35 + hit * 0.8) * up, 0);
      L.p.rotation.set((-0.42 + breath * 0.03 - c * 0.7 + hit * 1.1 - h * 0.3) * up, (-0.2 - c * 0.2) * up, (0.34 + c * 0.1 + h * 0.3) * up + f * 0.02); L.e.rotation.set((-1.5 + breath * 0.04 + c * 0.75 + hit * 0.35) * up - f * 0.02, 0, -0.35 * up); L.h.rotation.set(0.1 * up, 0, 0);
    }
    for (const { p, n, f: q, w, s } of legs) { const fore = s > 0; p.rotation.set((fore ? -0.42 - c * 0.26 - hit * 0.42 : 0.24 + c * 0.05 + hit * 0.36) * up + f * PI / 2, s * 0.22 * up, s * 0.19 * up); n.rotation.x = (fore ? 0.5 + c * 0.42 + hit * 0.34 : 0.12 + c * 0.34 + hit * 0.02) * up; q.rotation.set((fore ? -0.08 - c * 0.16 + hit * 0.08 : -0.36 - c * 0.39 - hit * 0.38) * up + f * 1.45, 0, -s * 0.19 * up); w.q.position.z = -0.03 + f * 0.17; }
    blade.visible = f < 0.9; const lit = Math.max(0.001, (1 - f * 1.15) * (1 - h * 0.35)); blade.scale.set(1 + Math.sin(t * 23) * 0.05 + c * 0.3, (1 + Math.sin(t * 17) * 0.05 + c * 0.22 + hit * 0.25) * lit, (0.94 + Math.sin(t * 9) * 0.02 + c * 0.14 + hit * 0.16) * lit);
    for (let i = 0; i < EM; i++) { const v = (t * (0.5 + (i % 5) * 0.09) + i * 0.381) % 1; at.set(Math.sin(i * 2.4 + v * 5) * (0.05 + v * 0.22), Math.sin(i * 7.1) * 0.12 + (i % 2 ? 1 : -1) * v * 0.2, ((i * 0.618) % 1) * 1.5 + v * 0.55); bits.setMatrixAt(i, one.compose(at, spin, size.setScalar(Math.max(0.001, (1 - v) * (0.7 + (i % 3) * 0.35))))); } bits.instanceMatrix.needsUpdate = true;
    const burn = Math.max(0, a.charge * 0.6 * up + f * 0.75 + Math.max(0, go - 1) * 0.6 + hit * 0.6), beat = 0.86 + Math.sin(t * 41) * 0.14; for (const o of jets) { o.visible = burn > 0.02; o.scale.set(0.7 + burn * 0.4, Math.max(0.001, burn * beat), 0.7 + burn * 0.4); }
    W.u.uGlow.value = (1.0 + Math.sin(t * 3.1) * 0.06 + a.charge * 0.4 + f * 0.1) * (a.hurt > 0.05 ? (Math.sin(t * 70) > 0 ? 1 : 0.3) : 1); W.u.uHot.value = 0.95 + Math.sin(t * 2.3) * 0.08 + a.charge * 0.6 + a.strike * 0.4 - a.hurt * 0.5;
  } };
}
