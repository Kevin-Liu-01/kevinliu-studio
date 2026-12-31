// Jarhead: clear commands that go round the AI model, extra Jarheads that split a request, a pointer that finds Save and
// clicks it, and a name it wakes to only after Touch ID. Its special: it rewrites itself in a separate copy, tests the copy, and
// takes it on when the Yes key is pressed.
import { text, box, win, ramp, line, dot } from '../ui.js';
import { OUT, NOISE } from '../../gfx.js';
import { rbox, slab, poly, ball } from '../../models/kit.js';
import { plane } from '../parts.js';

/** A slab with a picture on its face. */
function plate(/** @type {any} */ x, /** @type {string} */ key, /** @type {[number, number, number]} */ [w, h, d], /** @type {string} */ color, /** @type {number} */ px, /** @type {any} */ draw, glow = 0.3) {
  const g = new x.THREE.Group(), r = Math.min(h * 0.24, 0.14), py = Math.round((px * h) / w), pic = x.pic(key, px, py, (/** @type {any} */ c) => { c.fillStyle = color; c.fillRect(0, 0, px, py); draw(c, px, py); });
  g.add(x.mesh(x.geo(`slab${w},${h},${d}`, () => rbox(w, h, d, r)), x.mat(color, { rough: 0.4, glow })));
  const f = x.mesh(x.geo(`face${w},${h}`, () => new x.THREE.PlaneGeometry(w - r * 0.7, h - r * 0.7)), x.mat('#d6dce6', { map: pic, emissiveMap: pic, rough: 0.55, emissive: '#ffffff', emissiveIntensity: glow * 0.5 + 0.06 })); f.position.z = d / 2 + 0.003; g.add(f);
  return g;
}
const word = (/** @type {any} */ x, /** @type {string} */ s, w = 1.5, h = 0.5, color = '#17233f', ink = '#eaf6ff', glow = 0.12) => plate(x, `w:${s}${color}`, [w, h, 0.16], color, 384, (/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H) => text(g, s, W / 2, H * 0.53, { size: H * 0.62, weight: 800, align: 'center', color: ink, max: W * 0.86 }), glow);

const SIX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/** Solid pixels as one shape: `at(x, y, z)` gives a colour or null. The colours are a strip one pixel high. */
function pixels(/** @type {any} */ x, /** @type {string} */ key, /** @type {number[]} */ [w, h, d], /** @type {number} */ s, /** @type {(a: number, b: number, c: number) => string | null} */ at) {
  const { THREE } = x, pal = /** @type {string[]} */ ([]);
  const g = x.geo(key, () => {
    const P = [], N = [], U = [], all = Array.from({ length: w * h * d }, (_, i) => at(i % w, Math.floor(i / w) % h, Math.floor(i / (w * h)))), get = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c) => (a < 0 || b < 0 || c < 0 || a >= w || b >= h || c >= d ? null : all[a + b * w + c * w * h]);
    for (let c = 0; c < d; c++) for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
      const q = get(a, b, c); if (!q) continue; let i = pal.indexOf(q); if (i < 0) i = pal.push(q) - 1;
      for (const [nx, ny, nz] of SIX) {
        if (get(a + nx, b + ny, c + nz)) continue; const f = nx + ny + nz, t = [nz * f, nx * f, ny * f], u = [ny, nz, nx];
        for (const [j, k] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push((a + 0.5 - w / 2 + (nx + t[0] * j + u[0] * k) / 2) * s, (b + 0.5 + (ny + t[1] * j + u[1] * k) / 2) * s, (c + 0.5 - d / 2 + (nz + t[2] * j + u[2] * k) / 2) * s); N.push(nx, ny, nz); U.push((i + 0.5) / 32, 0.5); }
      }
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return o;
  });
  const m = x.pic(`${key}:strip`, 32, 1, (/** @type {any} */ c) => pal.forEach((q, i) => { c.fillStyle = q; c.fillRect(i, 0, 1, 1); })); m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false;
  return x.mesh(g, x.mat('#ffffff', { map: m, rough: 0.35 }));
}
const HUES = [['#0f5f8f', '#1c8fc4', '#35c3f2', '#a5ecff'], ['#0d6b45', '#1fa267', '#43dc8a', '#b4f8d0'], ['#4a2f9c', '#6f4fd6', '#a085ff', '#dccfff']];
/** A small Jarhead in its own colour. */
const small = (/** @type {any} */ x, /** @type {number} */ i) => pixels(x, `small${i}`, [12, 11, 10], 0.072, (a, b, c) => {
  const X = (a - 5.5) / 6, Y = (b - 4.5) / (b > 4 ? 6.3 : 5), Z = (c - 4.5) / 5; if (Math.abs(X) ** 2.4 + Math.abs(Y) ** 2.3 + Math.abs(Z) ** 2.4 >= 1) return null;
  const eye = c > 6 && (a === 3 || a === 4 || a === 7 || a === 8) && b > 3 && b < 8; if (eye) return b === 7 && (a === 3 || a === 7) ? '#ffffff' : '#0a0d18';
  return HUES[i][Math.max(0, Math.min(3, Math.floor((((5.5 - a) / 6) * 0.3 + ((b - 4) / 6) * 0.6 + 0.5) * 3.4 + ((a + b + c) % 2) * 0.4)))];
});

/** @type {Record<string, any>} */
export const shaders = {
  // a copy of Jarhead made of lines of code: written from the top down to uT, red lines out and green ones in, solid as uF goes to 1
  copy: { transparent: true, depthWrite: false, side: 2, uniforms: { uT: { value: 0 }, uF: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec3 vP, vN, vV; void main(){ vP = position; vec4 w = modelViewMatrix*vec4(position, 1.); vN = normalize(normalMatrix*normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix*w; }', fragmentShader: `uniform float uT, uF, uA; varying vec3 vP, vN, vV;
    float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
    void main(){ float a = atan(vP.x, vP.z)/6.28318 + .5, row = floor((1. - vP.y)*13.), f = fract((1. - vP.y)*13.), k = (1. - vP.y)*.5; float n = 5., c = floor(a*n), u = fract(a*n); float len = .3 + .6*h1(row*3.7 + c*11.), on = step(.06 + .1*h1(row + c), u)*step(u, len)*smoothstep(.12, .2, f)*smoothstep(.72, .64, f); float cut = uT*1.15;
      if (k > cut) discard; float edge = smoothstep(.09, 0., cut - k); vec3 col = h1(row*1.9 + c) > .62 ? vec3(.12, 1., .5) : vec3(.18, .72, 1.); float fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
      vec3 o = mix(col*(on*1.25 + .12 + fr*.7), vec3(.2, .62, 1.)*(.5 + fr*1.1 + on*.3), uF) + vec3(.6, 1.2, 1.)*edge; float al = clamp(on*.9 + .16 + fr*.5 + edge + uF*.6, 0., 1.)*uA; if (!gl_FrontFacing) al *= .35; gl_FragColor = vec4(o, al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` },
  // a lit road: two rails and chevrons that run along it, drawn as far as uT
  road: { transparent: true, depthWrite: false, side: 2, uniforms: { uT: { value: 0 }, uF: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform float uT, uF, uA; varying vec2 vUv; void main(){ if (vUv.x > uT) discard; float v = abs(vUv.y - .5)*2., rail = smoothstep(.74, .84, v), ch = smoothstep(.42, .5, abs(fract(vUv.x*15. + v*.45 - uF) - .5)*1.02), tip = smoothstep(.09, 0., uT - vUv.x); float a = max(max(rail, ch*.62), max(.24, tip))*uA; gl_FragColor = vec4(mix(vec3(.05, .55, 1.), vec3(.65, .96, 1.), clamp(rail + tip, 0., 1.))*1.25, a); ${OUT} }` },
  // a finger's ridges, lit from the bottom up to uT
  ridges: { transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform float uT; varying vec2 vUv; ${NOISE} void main(){ vec2 p = (vUv - .5)*2.; float e = length(p*vec2(1.25, 1.)); vec2 q = vec2(p.x*1.15, p.y < -.1 ? (p.y + .1)*.35 : p.y + .1); float r = length(q) + (vn(p*2.6 + 3.) - .5)*.1; float l = smoothstep(.2, .34, abs(fract(r*6.5) - .5)); float gap = step(.16, vn(p*vec2(7., 5.) + 9.)); float a = l*gap*smoothstep(.98, .9, e); if (a < .02) discard; float on = smoothstep(uT + .02, uT - .02, vUv.y), edge = smoothstep(.09, 0., abs(vUv.y - uT)); gl_FragColor = vec4(mix(vec3(.2, .28, .38), vec3(.18, .9, 1.)*1.6, on) + edge*vec3(.7, 1., 1.), a); ${OUT} }` },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // its name goes round it as sound, a finger on the pad proves who spoke, and it is awake
  async 'wake-word'(x) {
    const { THREE, V } = x, { r, n, yaw } = x.sight(x.side), g = new THREE.Group(), N = x.touch ? 26 : 36, R = 1.75, out = x.side === 'player' ? 1 : -1;
    const bars = x.inst(x.geo('bar', () => rbox(0.13, 1, 0.13, 0.05, 2).translate(0, 0.5, 0)), x.mat('#22c7ee', { glow: 0.55, rough: 0.3 }), N), M = new THREE.Matrix4(), S = V(), P = V(), Q = new THREE.Quaternion();
    const pad = new THREE.Group(), name = word(x, 'Jarhead', 1.7, 0.52), sh = x.shader('ridges'); sh.uniforms.uT.value = -0.1;
    const rim = x.mesh(x.geo('rim', () => rbox(1.2, 1.44, 0.12, 0.24, 5)), x.mat('#22c7ee', { glow: 0.5 })), face = x.mesh(x.geo('pad', () => rbox(1.08, 1.32, 0.16, 0.2, 5)), x.mat('#0e1626', { rough: 0.25 })), print = x.mesh(x.geo('print', () => new THREE.PlaneGeometry(0.86, 1.04)), sh); print.position.z = 0.086; pad.add(rim, face, print);
    pad.position.copy(x.home).addScaledVector(r, 1.55 * out).addScaledVector(n, 0.75).setY(1.15); pad.rotation.y = yaw - 0.24 * out; pad.scale.setScalar(0.001); name.scale.setScalar(0.001); name.rotation.y = yaw; name.position.copy(x.home).addScaledVector(n, 1.25).addScaledVector(r, 0.15 * out).setY(1.95); g.add(bars, pad, name);
    await x.prop(g, async () => {
      let loud = 0.1; const beat = x.tween(1420, (/** @type {number} */ k) => { const t = k * 1.42, out1 = Math.min(1, (1 - k) * 7); for (let i = 0; i < N; i++) { const q = (i / N) * 6.283, a = Math.abs(Math.sin(i * 1.7 + t * 13) * Math.sin(i * 0.61 - t * 8)); P.set(Math.cos(q) * R, 0, Math.sin(q) * R).add(x.home); S.set(1, Math.max(0.02, (0.12 + a * 1.25 * loud) * out1), 1); bars.setMatrixAt(i, M.compose(P, Q.setFromAxisAngle(V(0, 1, 0), -q), S)); } bars.instanceMatrix.needsUpdate = true; }, x.ease.linear);
      for (let i = 0; i < 3; i++) x.spr({ p: x.from(1.0 + i * 0.13, 0.2).addScaledVector(r, 0.3 + i * 0.22), v: V(0, 0.5, 0), tile: 'zz', c: '#dff6ff', s: [0.2, 0.42], life: 0.5, add: 0, rot: 0, t: -i * 0.06 });
      await x.wait(210); x.tween(200, (/** @type {number} */ k) => { name.scale.setScalar(k); loud = 0.1 + k * 0.9; }, x.ease.back); x.ring(x.home, '#22c7ee', { r: 2.8, ms: 420 });
      await x.wait(190); await x.tween(190, (/** @type {number} */ k) => pad.scale.setScalar(k), x.ease.back);
      await x.tween(430, (/** @type {number} */ k) => { sh.uniforms.uT.value = -0.05 + k * 1.15; loud = 1 - k * 0.5; }, x.ease.inOut);
      x.release(0); x.A.bob(x.side); x.light(x.from(0.6, 0.5), '#5fe6ff', 40); x.ring(x.home, '#5fe6ff', { r: 3.2 }); x.shock(x.from(0.5, 0), '#5fe6ff', { r: 2 }); loud = 1.3;
      for (let i = 0; i < x.some(16); i++) x.spr({ p: x.from(x.rnd(0.2, 0.9), 0), v: x.sph(3.4), tile: 'pixel', c: x.pick(['#5fe6ff', '#ffffff', '#2f7bff']), k: 1.3, s: [0.16, 0], life: x.rnd(0.35, 0.6), add: 0.2, drag: 2, rot: 0 });
      x.tween(260, (/** @type {number} */ k) => { pad.scale.setScalar(1 + k * 0.12); pad.position.y = 1.15 + k * 0.2; name.position.y += 0.012; }); await x.wait(220); x.tween(150, (/** @type {number} */ k) => { pad.scale.setScalar(Math.max(0.001, 1.12 * (1 - k))); name.scale.setScalar(Math.max(0.001, 1 - k)); }, x.ease.in);
      await beat;
    });
  },
  // the command takes the road round the AI model and is there before it has looked up
  async reflex(x) {
    const { THREE, V } = x, near = x.side === 'player' ? 1 : -1, end = x.ground.clone().addScaledVector(x.dir, -0.5).setY(0.07), way = new THREE.CatmullRomCurve3([x.mid(0.13, 0.07), x.mid(0.3, 0.07, near * 0.5), x.mid(0.5, 0.07, near * 1.25), x.mid(0.72, 0.07, near * 0.8), end]);
    const strip = x.geo(`road${x.side}${x.miss}`, () => { const m = 70, P = [], U = [], I = []; for (let i = 0; i <= m; i++) { const p = way.getPointAt(i / m), t = way.getTangentAt(i / m); for (const s of [0.36, -0.36]) { P.push(p.x - t.z * s, 0.07, p.z + t.x * s); U.push(i / m, s > 0 ? 1 : 0); } if (i < m) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); o.setIndex(I); return o; });
    const sh = x.shader('road'), u = sh.uniforms, road = x.mesh(strip, sh), g = new THREE.Group(), pill = word(x, 'click Save', 1.75, 0.54, '#1fa9de', '#04131f'), ms = word(x, '8 ms', 1.5, 0.66, '#1257c9', '#ffffff'); road.frustumCulled = false; road.renderOrder = 2; u.uT.value = 0; u.uA.value = 1;
    const wall = plate(x, 'model', [1.7, 2.3, 0.5], '#1b2336', 420, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => { for (let i = 0; i < 10; i++) { const q = (i / 10) * 6.283; dot(c, W / 2 + Math.cos(q) * 82, 170 + Math.sin(q) * 82, 9 + i * 1.3, `rgba(170,190,230,${0.15 + i * 0.085})`); } text(c, 'AI model', W / 2, 348, { size: 78, weight: 800, align: 'center', color: '#ffffff' }); box(c, 60, 430, W - 120, 74, 37, '#33405e'); text(c, 'thinking', W / 2, 468, { size: 44, align: 'center', color: '#b9c6e6' }); void H; });
    wall.position.copy(x.mid(0.5, -1.3)); wall.rotation.y = -0.06; pill.position.copy(x.mid(0.33, 2.85, near * 0.2)); pill.scale.setScalar(0.001); ms.visible = false; g.add(road, wall, pill, ms);
    await x.prop(g, async () => {
      x.see('show', 280); x.release(0.2); x.tween(280, (/** @type {number} */ k) => { wall.position.y = -1.3 + k * 2.45; }, x.ease.back); x.dust(x.mid(0.5, 0), 8, 0.8); x.tween(520, (/** @type {number} */ k) => { u.uT.value = k; u.uF.value = k * 2; }, x.ease.inOut);
      await x.tween(240, (/** @type {number} */ k) => pill.scale.setScalar(Math.max(0.001, k)), x.ease.back); await x.wait(330);
      const a = pill.position.clone(), p = V(), t = V(); await x.tween(110, (/** @type {number} */ k) => { pill.position.lerpVectors(a, way.getPointAt(0.02).setY(0.45), k); }, x.ease.in); x.see('foe', 330);
      await x.tween(330, (/** @type {number} */ k) => { way.getPointAt(Math.max(0.02, k), p); way.getTangentAt(k, t); pill.position.set(p.x, 0.45 + k * 0.5, p.z); pill.rotation.y = Math.atan2(-t.z * near, t.x * near); pill.scale.set(1 + Math.sin(k * Math.PI) * 0.7, 1 - Math.sin(k * Math.PI) * 0.2, 1); u.uF.value = 2 + k * 3; for (let i = 0; i < 2; i++) x.spr({ p: pill.position.clone().add(x.sph(0.18)), tile: i ? 'pixel' : 'glow', c: i ? '#dffaff' : '#35c3f2', k: 1.4, s: [i ? 0.16 : 0.75, 0], life: 0.26, add: 0.3, rot: 0 }); if (k > 0.45) wall.position.y = 1.15 - (k - 0.45) * 5; }, x.ease.in);
      const at = x.at(0.45, 0.35); pill.visible = wall.visible = false; x.hit(0, 1); x.shock(at, '#5fe6ff', { r: 2.2 }); x.ring(x.ground, '#35c3f2', { r: 3.4 }); for (let i = 0; i < x.some(14); i++) x.block({ p: at, v: x.sph(5).addScaledVector(x.dir, 2).setY(x.rnd(2, 6)), c: x.pick(['#39cdfb', '#ffffff', '#1f6fe0']), s: V(0.16, 0.16, 0.16), life: 0.9 });
      const { yaw, n } = x.sight(); const b = x.at(1.1, 0).addScaledVector(n, 0.7); ms.position.copy(b); ms.scale.setScalar(0.001); ms.rotation.y = yaw; ms.visible = true; x.tween(300, (/** @type {number} */ k) => { u.uA.value = 1 - k; }); await x.tween(170, (/** @type {number} */ k) => { ms.position.copy(b).setY(b.y - 0.5 + k * 0.6); ms.scale.setScalar(Math.max(0.001, k)); }, x.ease.back); await x.wait(210);
    });
  },
  // one request in three parts, each carried off on a thread by a small Jarhead; the threads close round the foe
  async threads(x) {
    const { THREE, V } = x, g = new THREE.Group(), C = ['#35c3f2', '#43dc8a', '#a085ff'], N = x.touch ? 40 : 60, { yaw, n, r: R } = x.sight(), q0 = Math.atan2(-x.dir.z, -x.dir.x), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), FWD = V(0, 0, 1), S = V(1, 1, 1), p = V(), a = V(), b = V(), last = V();
    const ends = [Math.atan2(-R.z, -R.x) - 0.2, Math.atan2(R.z, R.x) + 0.2, Math.atan2(n.z, n.x) + 0.15].map((e, i) => { const s = q0 + (i - 1) * 0.55; return ((((e - s) % 6.283) + 6.283) % 6.283) + 6.283; });
    const ask = word(x, 'one request', 2.3, 0.56), crew = ['Read', 'Find', 'Write'].map((s, i) => { const o = new THREE.Group(), m = small(x, i), tag = word(x, s, 0.92, 0.36, HUES[i][0], '#ffffff'); tag.position.y = 1.12; tag.rotation.y = 0; const cord = x.inst(x.geo('bead', () => rbox(0.11, 0.11, 1, 0.03, 1)), x.mat(C[i], { glow: 0.75 }), N); o.add(m, tag); o.scale.setScalar(0.001); g.add(o, cord); cord.visible = false; return { o, m, tag, cord, tight: 0 }; });
    // where runner `i` is after `k` of its way: out from Jarhead, then round and round
    const way = (/** @type {number} */ i, /** @type {number} */ k, /** @type {number} */ r, /** @type {any} */ to) => { const q = q0 + (i - 1) * 0.55, s = Math.max(0, (k - 0.3) / 0.7) * ends[i]; if (k < 0.3) { a.copy(x.home).addScaledVector(x.dir, 1.1).addScaledVector(x.right, (i - 1) * 0.95); b.set(Math.cos(q) * r, 0, Math.sin(q) * r).add(x.ground); return to.lerpVectors(a, b, k / 0.3); } return to.set(Math.cos(q + s) * r, 0, Math.sin(q + s) * r).add(x.ground); };
    ask.position.copy(x.mid(0.27, 2.45)); ask.scale.setScalar(0.001); g.add(ask);
    await x.prop(g, async () => {
      x.see('both', 260); ask.rotation.y = 0.05; await x.tween(190, (/** @type {number} */ k) => ask.scale.setScalar(Math.max(0.001, k)), x.ease.back); await x.wait(190); x.release(0.3); ask.visible = false;
      for (let i = 0; i < x.some(9); i++) x.block({ p: ask.position, v: x.sph(3).setY(x.rnd(1, 3)), c: '#ffffff', s: V(0.2, 0.14, 0.06), life: 0.7 });
      const top = ask.position.clone(); await x.tween(230, (/** @type {number} */ k) => crew.forEach((c, i) => { way(i, 0, 1.6, p); c.o.position.lerpVectors(top, p, k).setY(top.y * (1 - k) + Math.sin(k * Math.PI) * 0.8); c.o.scale.setScalar(Math.max(0.001, k * 1.15)); }), x.ease.inOut); x.see('foe', 520);
      for (const c of crew) c.cord.visible = true;
      let k = 0; const draw = () => crew.forEach((c, i) => {
        way(i, Math.min(1, k + 0.01), 1.65, a); way(i, k, 1.65, p); const run = k < 1 ? Math.abs(Math.sin(k * 26 + i)) * 0.3 : 0, face = Math.atan2(a.x - p.x, a.z - p.z); c.o.position.set(p.x, run, p.z); c.o.rotation.y = k < 1 ? face : Math.atan2(p.x - x.ground.x, p.z - x.ground.z); c.tag.rotation.y = yaw - c.o.rotation.y; c.o.rotation.z = 0;
        for (let j = 0; j < N; j++) { const e = j / (N - 1), f = Math.min(1, Math.max(0, (e - 0.86) / 0.14)), r = 1.65 - c.tight * 0.95 * (1 - f); way(i, k * e, r, b); const h = (0.55 + i * 0.5 + (e - 0.5) * 0.5) * (1 - f) + 0.4 * f; b.y = h; if (!j) { last.copy(b); c.cord.setMatrixAt(0, M.makeScale(0, 0, 0)); continue; } const l = last.distanceTo(b); S.set(1, 1, l + 0.06); c.cord.setMatrixAt(j, M.compose(last.lerp(b, 0.5), Q.setFromUnitVectors(FWD, last.clone().sub(b).normalize()), S)); last.copy(b); } c.cord.instanceMatrix.needsUpdate = true;
      });
      await x.tween(620, (/** @type {number} */ e) => { k = e; draw(); }, x.ease.inOut);
      const blows = Math.max(3, x.hits); for (let i = 0; i < 3; i++) { const c = crew[i]; await x.tween(110, (/** @type {number} */ e) => { c.tight = e; draw(); }, x.ease.in); const at = x.at(0.25 + i * 0.22, 0.4).addScaledVector(n, 0.3); x.spr({ p: at, tile: 'burst', c: C[i], k: 1.2, s: [0.3, 1.5, 1], life: 0.16, add: 0 }); x.shock(at, C[i], { r: 1.3, ms: 220 }); x.shake(0.25); if (i < blows - 1) { x.hit(i, blows); await x.wait(60); } }
      for (let i = 0; i < x.some(26); i++) { const q = x.rnd(0, 6.28); x.block({ p: V(Math.cos(q) * 0.7, x.rnd(0.5, 1.8), Math.sin(q) * 0.7).add(x.ground), v: V(Math.cos(q) * x.rnd(2, 5), x.rnd(1, 5), Math.sin(q) * x.rnd(2, 5)), c: C[i % 3], s: V(0.12, 0.12, 0.12), life: 0.9 }); } for (const c of crew) c.cord.visible = false; x.hit(blows - 1, blows);
      await x.tween(230, (/** @type {number} */ e) => crew.forEach((c) => { c.o.position.y = Math.sin(e * Math.PI) * 0.7; c.o.scale.setScalar(Math.max(0.001, 1.15 * (1 - e ** 4))); }), x.ease.linear);
    });
  },
  // a screenshot, Save found by its label, and a pointer the size of a door that clicks it
  async 'swift-hands'(x) {
    const { THREE } = x, B = [560, 372, 300, 112], s = x.screen({ at: x.mid(0.5, 2.35), w: 3.9, px: [960, 600], body: '#3b6cf6', draw(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number} */ t) {
      const r = win(g, W, H, { title: 'Untitled note', dark: true }); [0.82, 0.94, 0.7, 0.46].forEach((q, i) => box(g, r.x + 10, r.y + 22 + i * 56, (r.w - 20) * q, 24, 12, i ? '#2a3448' : '#4a5a7c'));
      box(g, 250, B[1], 260, B[3], 26, '#232d40'); text(g, 'Cancel', 380, B[1] + 58, { size: 50, align: 'center', color: '#8794b0' }); const k = ramp(t, 0.3, 0.52); box(g, B[0], B[1], B[2], B[3], 26, '#3b6cf6'); text(g, 'Save', B[0] + 150, B[1] + 58, { size: 58, weight: 800, align: 'center', color: '#fff' });
      if (k > 0) { const m = 22 + (1 - k) * 260, X = B[0] - m, Y = B[1] - m, w = B[2] + m * 2, h = B[3] + m * 2, L = 46; for (const [cx, cy, sx, sy] of [[X, Y, 1, 1], [X + w, Y, -1, 1], [X, Y + h, 1, -1], [X + w, Y + h, -1, -1]]) line(g, [[cx + sx * L, cy], [cx, cy], [cx, cy + sy * L]], '#5fe6ff', 11); }
      const f = ramp(t, 0.1, 0.16) * (1 - ramp(t, 0.18, 0.34)); if (f > 0) { g.globalAlpha = f; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    } });
    x.see('show', 280); s.open(180); x.release(); await x.wait(640); const from = [[B[0], B[1]], [B[0] + B[2], B[1]], [B[0], B[1] + B[3]], [B[0] + B[2], B[1] + B[3]]].map(([a, b]) => s.point(a, b)), key0 = s.point(B[0] + 150, B[1] + 56);
    const { r, n, yaw } = x.sight(), g = new THREE.Group(), c = x.at(0.5, 0), W = 2.5, H = 2.5, ell = x.geo('ell', () => slab(poly([[0, 0], [0.72, 0], [0.72, -0.16], [0.16, -0.16], [0.16, -0.72], [0, -0.72]]), 0.14, 0.02, 2)), L = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => { const m = x.mesh(ell, x.mat('#35c9f6', { glow: 0.8 })); m.scale.set(-a, b, 1); g.add(m); return m; });
    const key = word(x, 'Save', 1.7, 0.72, '#3b6cf6', '#ffffff', 0.15), arrow = new THREE.Group(), pts = [[0, 0], [0, -1.35], [0.35, -1.05], [0.6, -1.6], [0.85, -1.5], [0.6, -0.95], [1.05, -0.95]]; arrow.add(x.mesh(x.geo('arrow', () => slab(poly(pts), 0.26, 0.03, 3)), x.mat('#ffffff', { rough: 0.3, glow: 0.12 })), x.mesh(x.geo('arrowb', () => slab(poly(pts), 0.2, 0.05, 3, 4, 0.07)), x.mat('#0a1226', { rough: 0.4 }))); g.add(key, arrow); arrow.rotation.set(-0.1, yaw, 0.05); arrow.visible = false; key.rotation.y = yaw;
    await x.prop(g, async () => {
      x.see('foe', 330); s.close(180); const to = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => c.clone().addScaledVector(r, (a * W) / 2).addScaledVector(n, 0.9).setY(Math.max(0.16, c.y + (b * H) / 2))), kt = x.at(0.6, 0).addScaledVector(n, 1.25);
      await x.tween(300, (/** @type {number} */ k) => { L.forEach((m, i) => { m.position.lerpVectors(from[i], to[i], k); m.rotation.y = yaw * k; }); key.position.lerpVectors(key0, kt, k); key.scale.setScalar(0.7 + k * 0.3); }, x.ease.inOut); x.spr({ p: kt, tile: 'ring', c: '#35c9f6', k: 1.3, s: [1.6, 3.4], life: 0.25, add: 0.2 });
      const a = kt.clone().addScaledVector(r, 1.5).addScaledVector(n, 2.2).setY(kt.y - 0.9), tip = kt.clone().addScaledVector(n, 0.2).addScaledVector(r, 0.12); arrow.position.copy(a); arrow.scale.setScalar(0.4); arrow.visible = true; await x.tween(210, (/** @type {number} */ k) => { arrow.position.lerpVectors(a, tip, k); arrow.scale.setScalar(0.4 + k * 0.42); }, x.ease.inOut); await x.tween(80, (/** @type {number} */ k) => arrow.position.copy(tip).addScaledVector(n, k * 0.7), x.ease.out);
      await x.tween(80, (/** @type {number} */ k) => { arrow.position.copy(tip).addScaledVector(n, 0.7 - k * 1.15); key.position.copy(kt).addScaledVector(n, -k * 0.55); key.scale.set(1 + k * 0.12, 1 - k * 0.2, 1 - k * 0.5); }, x.ease.in);
      x.hit(0, 1); for (let i = 0; i < 3; i++) x.spr({ p: tip, tile: 'ring', c: i ? '#35c9f6' : '#ffffff', k: 1.4, s: [0.3, 2.6 + i * 1.2], life: 0.3 + i * 0.1, add: 0.15 }); x.ring(x.ground, x.d.hue, { r: 3.6 }); x.kick(x.to, 0.3); const kp = key.position.clone();
      await x.tween(260, (/** @type {number} */ k) => { L.forEach((m, i) => m.position.copy(to[i]).addScaledVector(r, (i % 2 ? 1 : -1) * k * 0.9).setY(to[i].y + (i < 2 ? k * 0.7 : 0))); L.forEach((m, i) => m.scale.set((i % 2 ? -1 : 1) * (1 - k * 0.98), (i < 2 ? 1 : -1) * (1 - k * 0.98), 1)); key.position.copy(kp).setY(kp.y - k * 0.3); key.scale.setScalar(Math.max(0.001, 1 - k)); arrow.position.addScaledVector(n, 0.03); arrow.scale.setScalar(Math.max(0.001, 0.82 * (1 - k ** 3))); }, x.ease.in);
    });
  },
  // a second Jarhead is written line by line beside it, its tests turn green, a key asks, Jarhead's own pointer says yes, and the
  // copy goes into it
  async 'self-rewrite'(x) {
    const { THREE, V } = x, { P, yaw: y0 } = plane(x, x.side), out = x.side === 'player' ? 1 : -1, yaw = y0 + out * 0.4, a = x.A.sides[x.side].a, sh = x.shader('copy'), u = sh.uniforms, c0 = P(2.05 * out, 1.55, 0.1), st = { t: 0, pass: 0, yes: 0 };
    u.uT.value = 0; u.uF.value = 0; u.uA.value = 1;
    const copy = new THREE.Group(), orb = x.mesh(x.geo('copy', () => ball(1, 48)), sh), eyes = [-1, 1].map((s) => { const e = x.mesh(x.geo('ceye', () => ball(1, 18).scale(0.15, 0.24, 0.08)), x.mat('#070a16', { rough: 0.1 })), l = x.mesh(x.geo('cstar', () => slab(poly(Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.025 : 0.085, q = (i / 8) * 6.283; return [Math.sin(q) * r, Math.cos(q) * r]; })), 0.014, 0)), x.lit('#ffffff', 1)); l.position.set(-0.03, 0.09, 0.075); e.add(l); e.position.set(s * 0.33, 0.14, 0.93); e.rotation.y = s * 0.32; e.scale.setScalar(0.001); copy.add(e); return e; }); orb.renderOrder = 5; copy.add(orb); copy.scale.setScalar(0.92); copy.position.copy(c0); copy.rotation.y = yaw;
    const ROWS = [['-', 'wait 400 ms'], ['+', 'listen first'], ['-', 'guess button'], ['+', 'read label'], ['+', 'retry twice']], TESTS = ['voice', 'click', 'typing'];
    const s = x.screen({ at: P(3.65 * out, 1.75, -0.7), w: 1.85, px: [700, 760], body: '#17233f', round: 18, draw(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number} */ t) {
      const r = win(g, W, H, { title: 'jarhead copy', dark: true }); ROWS.forEach(([m, q], i) => { const k = ramp(t, 0.12 + i * 0.11, 0.26 + i * 0.11), add = m === '+'; g.globalAlpha = k; box(g, r.x, r.y + i * 76, r.w, 64, 10, add ? '#0c4a2d' : '#4a1a22'); text(g, `${m} ${q}`, r.x + 20, r.y + 34 + i * 76, { size: 44, mono: true, color: add ? '#a8ffcf' : '#ffb3ba' }); }); g.globalAlpha = 1;
      TESTS.forEach((q, i) => { const on = i < st.pass, w = (r.w - 24) / 3, X = r.x + i * (w + 12); box(g, X, 494, w, 92, 14, on ? '#128a4c' : '#26314a'); text(g, q, X + w / 2, 541, { size: 42, weight: 800, align: 'center', color: on ? '#ffffff' : '#8794b0', max: w - 20 }); }); box(g, r.x, 612, r.w, 116, 18, st.yes ? '#1fc4f4' : '#26314a', '#1fc4f4', 5); text(g, st.yes ? 'applied' : st.pass > 2 ? 'Apply this version?' : 'testing', W / 2, 672, { size: 56, weight: 800, align: 'center', color: st.yes ? '#04131f' : '#eaf6ff' });
    } });
    const key = new THREE.Group(), top = word(x, 'Yes', 1.0, 0.8, '#1fc4f4', '#04131f', 0.35), base = x.mesh(x.geo('kbase', () => rbox(1.16, 0.94, 0.2, 0.09, 3)), x.mat('#17233f', { rough: 0.35 })); top.position.z = 0.2; key.add(base, top); key.position.copy(P(1.0 * out, 0.62, 1.7)); key.rotation.set(-0.3, yaw, 0, 'YXZ'); key.scale.setScalar(0.001);
    const arrow = x.mesh(x.geo('yes', () => slab(poly([[0, 0], [0, -0.95], [0.25, -0.74], [0.42, -1.12], [0.6, -1.05], [0.42, -0.67], [0.74, -0.67]]), 0.16, 0.04, 3, 4)), x.mat('#f4fbff', { rough: 0.25, glow: 0.15 })); arrow.visible = false; arrow.rotation.set(-0.5, yaw, 0, 'YXZ'); x.add(copy); x.add(key); x.add(arrow);
    try {
      x.release(0); x.see([P(3.75 * out, 1.65, 5.35), P(1.7 * out, 1.5, 0)], 320); s.open(180); x.ring(P(2.05 * out, 0, 0.1), '#35c3f2', { r: 1.8 });
      // written
      x.wait(330).then(() => eyes.forEach((e) => x.tween(160, (/** @type {number} */ k) => e.scale.setScalar(Math.max(0.001, k)), x.ease.back)));
      await x.tween(680, (/** @type {number} */ k) => { u.uT.value = k; copy.rotation.y = yaw - (1 - k) * 2.2 * out; if (Math.random() < 0.5) x.spr({ p: x.from(0.6, 0.3), v: c0.clone().sub(x.from(0.6, 0.3)).multiplyScalar(3), tile: 'pixel', c: x.pick(['#5fe6ff', '#2f7bff', '#43dc8a']), k: 1.2, s: [0.14, 0.05], life: 0.33, add: 0.1, rot: 0 }); }, x.ease.inOut);
      // tested
      for (let i = 0; i < 3; i++) { st.pass = i + 1; x.spr({ p: c0, tile: 'ring', c: '#43dc8a', k: 1.2, s: [1.4, 2.7], life: 0.2, add: 0.15 }); await x.tween(95, (/** @type {number} */ k) => { copy.scale.setScalar(0.92 + Math.sin(k * Math.PI) * 0.07); }, x.ease.linear); }
      // asked, and answered
      await x.tween(150, (/** @type {number} */ k) => key.scale.setScalar(Math.max(0.001, k)), x.ease.back); const tip = key.localToWorld(V(0.05, 0.04, 0.34)), from = x.from(0.7, 0.6); arrow.visible = true;
      await x.tween(230, (/** @type {number} */ k) => { arrow.position.lerpVectors(from, tip, k); arrow.position.y += Math.sin(k * Math.PI) * 0.5; arrow.scale.setScalar(0.4 + k * 0.6); }, x.ease.inOut); await x.tween(80, (/** @type {number} */ k) => { top.position.z = 0.2 - k * 0.13; arrow.position.copy(tip).addScaledVector(P(0, 0, 1).sub(P(0, 0, 0)), -k * 0.12); }, x.ease.in);
      st.yes = 1; x.spr({ p: tip, tile: 'ring', c: '#ffffff', k: 1.3, s: [0.3, 2.2], life: 0.3, add: 0.3 }); x.light(tip, '#5fe6ff', 14); x.shake(0.18); x.A.signal(x.side, 'charge', 0.8, 160);
      // taken on
      const me = x.from(0.5, 0); s.close(240); x.tween(200, (/** @type {number} */ k) => { key.scale.setScalar(Math.max(0.001, 1 - k)); arrow.scale.setScalar(Math.max(0.001, 1 - k)); }, x.ease.in);
      await x.tween(330, (/** @type {number} */ k) => { u.uF.value = Math.min(1, k * 1.6); copy.position.lerpVectors(c0, me, k); copy.position.y += Math.sin(k * Math.PI) * 0.35; copy.scale.setScalar(0.92 + k * 0.12); u.uA.value = 1 - Math.max(0, k - 0.8) * 5; for (const e of eyes) e.visible = k < 0.75; }, x.ease.in); copy.visible = false;
      x.A.signal(x.side, 'charge', 0, 300); x.A.bob(x.side); x.light(me, '#5fe6ff', 26); x.shock(me, '#5fe6ff', { r: 2.4 }); x.ring(x.home, '#35c3f2', { r: 3.4 }); x.shake(0.28); for (let i = 0; i < x.some(18); i++) x.spr({ p: me, v: x.sph(x.rnd(3, 5)), tile: 'pixel', c: x.pick(['#5fe6ff', '#ffffff', '#43dc8a']), k: 1.25, s: [0.17, 0], life: x.rnd(0.35, 0.6), add: 0.15, drag: 2, rot: 0 }); await x.wait(260);
    } finally { a.charge = 0; for (const o of [copy, key, arrow]) x.drop(o); }
  },
};
