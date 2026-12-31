// Aurematica: a golden grid that draws itself in five steps, a name that rides its spiral, an index of six collections,
// one control that turns paper to ink, and the lightbox stepped through every photograph there is.
import { text, box, pointer, ramp, line } from '../ui.js';
import { plate, cut, plane, beside } from '../parts.js';
import { arcs, photo } from '../../models/cast/aurematica.js';
import { NOISE, OUT } from '../../gfx.js';
import { rbox, holed, poly, slab, fuse } from '../../models/kit.js';

const GOLD = '#ffc94d', PAPER = '#f6f0e2', INKY = '#14120f', TAU = Math.PI * 2;
const EYE = [1.1708, 0.7236];
/** Where the spiral is `k` (0 its outer end, 1 its eye) of the way in, and how wide its turn is there. */
const along = (/** @type {number} */ k, n = 9) => { const a = arcs(n), q = Math.min(n - 0.001, Math.max(0, k * n)), i = Math.floor(q), [cx = 0, cy = 0, r = 0, t = 0] = a[i] ?? [], w = t + (q - i) * (Math.PI / 2); return { x: cx + Math.cos(w) * r - (EYE[0] ?? 0), y: (EYE[1] ?? 0) - cy - Math.sin(w) * r, r, w }; };
const framed = (/** @type {any} */ x, /** @type {number} */ i, w = 1.1) => plate(x, `print${i}`, [w, w * 0.7, 0.07], '#d9a441', 256, (/** @type {any} */ g, W, H) => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); photo(g, 12, 11, W - 24, H - 34, i); }, { glow: 0.35, r: 0.03, both: true });

/** The view's right hand `r` and the way to it `n`, at the foe; `p` a point there, `see` the shot of it. */
function eye(/** @type {any} */ x) {
  const s = x.to === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = x.ground;
  return { n, r, yaw: 0.356 * s, p: (/** @type {number} */ a, /** @type {number} */ h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (/** @type {number} */ ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}

/** @type {Record<string, any>} */
export const shaders = {
  // one of eight photographs in a gold frame, lit from above, its back plain
  frames: { side: 2, uniforms: { uMap: { value: null }, uHot: { value: 0 } }, vertexShader: `attribute float cell; varying vec2 vUv; varying float vC, vL; void main(){ vUv = uv; vC = cell; vec4 p = vec4(position, 1.); vec3 n = normal;\n#ifdef USE_INSTANCING\np = instanceMatrix*p; n = mat3(instanceMatrix)*n;\n#endif\nn = normalize(mat3(modelMatrix)*n); vL = .72 + .28*abs(dot(n, normalize(vec3(.3, .7, .6)))); gl_Position = projectionMatrix*modelViewMatrix*p; }`, fragmentShader: `uniform sampler2D uMap; uniform float uHot; varying vec2 vUv; varying float vC, vL; void main(){ vec2 e = min(vUv, 1. - vUv)*vec2(1.5, 1.); float d = min(e.x, e.y); vec3 c; if (d < .055) c = mix(vec3(.95, .55, .12), vec3(1., .82, .42), smoothstep(0., .055, d)); else if (d < .1) c = vec3(.92, .88, .78); else { vec2 q = (vUv - vec2(.0667, .1))/vec2(.8667, .8); if (!gl_FrontFacing) q.x = 1. - q.x; c = texture2D(uMap, (vec2(mod(vC, 4.), 1. - floor(vC/4.)) + q)/vec2(4., 2.)).rgb; } gl_FragColor = vec4(c*vL*(1. + uHot), 1.); ${OUT} }` },
  // a shell half paper, half ink; gold where one becomes the other
  dome: { transparent: true, depthWrite: false, side: 2, uniforms: { uT: { value: 0 }, uA: { value: 0 }, uTime: { value: 0 } }, vertexShader: 'varying vec3 vP, vN, vV; void main(){ vP = position; vec4 w = modelViewMatrix*vec4(position, 1.); vV = normalize(-w.xyz); vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*w; }', fragmentShader: `uniform float uT, uA, uTime; varying vec3 vP, vN, vV; ${NOISE} void main(){ vec3 d = normalize(vP); float f = pow(clamp(1. - abs(dot(normalize(vN), normalize(vV))), 0., 1.), 1.5), e = d.y*.9 + (fbm(d.xz*3. + uTime*.2) - .5)*.35, ink = smoothstep(.03, -.03, e - mix(-1.25, 1.25, uT)), edge = smoothstep(.1, 0., abs(e - mix(-1.25, 1.25, uT))), g = vn(d.xy*70. + d.z*40.); vec2 gr = abs(fract(vec2(atan(d.z, d.x)*3.8197, d.y*5.)) - .5); float ln = smoothstep(.47, .495, max(gr.x, gr.y)); vec3 c = mix(vec3(.96, .92, .82) - g*.06, vec3(.07, .06, .05) + g*.03 + ln*vec3(.9, .66, .2)*.8, ink) + edge*vec3(1.5, 1., .3); float a = (mix(.2, .34, ink) + f*.62 + ln*mix(.05, .35, ink) + edge)*uA; gl_FragColor = vec4(c, clamp(a, 0., .96)); ${OUT} }` },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // five squares, each a golden step smaller, land one inside the last round the foe; a spark traces the curve through them
  async 'golden-grid'(x) {
    const { THREE } = x, { P, yaw } = plane(x), g = new THREE.Group(), S = 2.75, N = 5, flip = x.to === 'rival' ? 1 : -1, all = arcs(N); g.position.copy(P(0, 1.35, 0.35)); g.rotation.y = yaw; g.scale.set(S * flip, S, S);
    const frame = x.geo('frame', () => { const q = 0.5, i = 0.468; return slab(holed(poly([[-q, -q], [q, -q], [q, q], [-q, q]]), poly([[-i, -i], [i, -i], [i, i], [-i, i]], THREE.Path)), 0.05, 0.006, 1, 1); }), arc = x.geo('arc', () => new THREE.TorusGeometry(1, 0.03, 8, 26, Math.PI / 2)), gold = x.mat('#e9b13c', { metal: 0.85, rough: 0.22, glow: 0.25 }), hot = x.lit('#ffd873', 1.6);
    x.see('foe', 360); x.release();
    await x.prop(g, async () => {
      for (let i = 0; i < N; i++) {
        const [cx = 0, cy = 0, r = 0, q = 0] = all[i] ?? [], mx = cx + (r * (Math.cos(q) + Math.cos(q + Math.PI / 2))) / 2 - (EYE[0] ?? 0), my = (EYE[1] ?? 0) - cy - (r * (Math.sin(q) + Math.sin(q + Math.PI / 2))) / 2, m = new THREE.Group(), fr = x.mesh(frame, gold), ph = cut(x, `sq${i}`, 0.93, 0.93, 256, (/** @type {any} */ c, W, H) => photo(c, 0, 0, W, H, i + 1), 0.85); ph.material.depthWrite = true; m.add(fr, ph); m.position.set(mx, my, 1.1); m.scale.setScalar(r * 1.5); g.add(m);
        await x.tween(150, (/** @type {number} */ k) => { m.position.z = 1.1 * (1 - k) - 0.02 * i; m.scale.setScalar(r * (1.5 - 0.5 * k)); m.rotation.z = (1 - k) * (i % 2 ? 0.5 : -0.5); }, x.ease.in);
        const w = g.localToWorld(m.position.clone()); x.shock(w, GOLD, { r: r * 1.8, ms: 220 }); x.sparks(w, 6, 0.8); x.shake(0.03 + i * 0.015); if (i === N - 1) { x.ring(x.ground, GOLD, { r: 3 }); x.light(P(0, 1.4, 1), GOLD, 36); } x.hit(i, N);
        const a = x.mesh(arc, hot); a.position.set(cx - (EYE[0] ?? 0), (EYE[1] ?? 0) - cy, 0.06); a.scale.set(r, r, r * 0.8); a.rotation.z = -q - Math.PI / 2; g.add(a); x.tween(130, (/** @type {number} */ k) => { const t = q + (k * Math.PI) / 2; x.spr({ p: g.localToWorld(x.V(cx + Math.cos(t) * r - (EYE[0] ?? 0), (EYE[1] ?? 0) - cy - Math.sin(t) * r, 0.1)), tile: 'glow', c: '#ffe9a8', k: 1.7, s: [0.5, 0], life: 0.3, add: 0.6 }); }, x.ease.linear); await x.wait(120);
      }
      await x.wait(260); await x.tween(260, (/** @type {number} */ k) => { g.scale.set(S * flip * (1 - k) + 0.001, S * (1 - k) + 0.001, S); g.rotation.z = -k * 2.2; }, x.ease.in);
    });
  },
  // ten letters ride a spiral as tall as the court, each smaller than the last, and vanish into its eye, where the foe is
  async 'spiral-wordmark'(x) {
    const { THREE, V } = x, { P, yaw } = plane(x), H = 3.0, flip = x.to === 'rival' ? 1 : -1, eye = P(0, 1.3, 0.7), { r, n } = plane(x), put = (/** @type {number} */ k, d = 0) => { const q = along(k); return eye.clone().addScaledVector(r, q.x * H * flip).addScaledVector(n, d + (1 - k) * 0.5).add(V(0, q.y * H, 0)); };
    const curve = x.mesh(x.geo(`rail${flip}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => { const q = along(i / 89); return V(q.x * H * flip, q.y * H, (1 - i / 89) * 0.5); })), 260, 0.035, 8)), x.lit('#ffcf5a', 1.55)); curve.position.copy(eye); curve.rotation.y = yaw; const total = curve.geometry.index.count; curve.geometry.setDrawRange(0, 0);
    const word = [...'aurematica'], letters = word.map((l, i) => { const m = cut(x, `L${l}${i > 6}`, 1, 1, 192, (/** @type {any} */ c, W) => { c.font = `800 ${W * 0.92}px "Katagami Round", "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = INKY; c.strokeText(l, W / 2, W * 0.48); c.fillStyle = i > 6 ? '#ffc53d' : '#fffaf0'; c.fillText(l, W / 2, W * 0.48); }, 0.98); m.renderOrder = 8; m.scale.setScalar(0.001); x.add(m); return m; });
    x.see('foe', 420); x.release(0.2);
    try {
      await x.prop(curve, async () => {
        await x.tween(330, (/** @type {number} */ k) => { curve.geometry.setDrawRange(0, Math.floor((total * k) / 24) * 24); x.spr({ p: put(k, 0.1), tile: 'glow', c: '#ffe9a8', k: 1.8, s: [0.7, 0], life: 0.3, add: 0.6 }); }, x.ease.inOut);
        const lag = 0.055, gone = new Set(), z = 1 + lag * 9;
        await x.tween(1150, (/** @type {number} */ q) => { letters.forEach((m, i) => { const k = 0.1 + (q * z - (9 - i) * lag) * 0.9; if (k <= 0.1) { m.scale.setScalar(0.001); return; } if (k >= 1) { if (!gone.has(i)) { gone.add(i); m.scale.setScalar(0.001); x.spr({ p: eye, tile: 'burst', c: i > 6 ? GOLD : '#ffffff', k: 1.4, s: [0.3, 1.1, 0.6], life: 0.14 }); x.sparks(eye, 3, 0.7); } return; } const a = along(k), s = Math.min(1, (k - 0.1) * 9) * (0.22 + (1 - k) * 1.15); m.position.copy(put(k, 0.16)); m.scale.set(s, s, 1); m.rotation.set(0, yaw, flip * -(a.w + Math.PI / 2)); }); }, (/** @type {number} */ t) => t * 0.55 + t ** 2.6 * 0.45);
        x.ring(x.ground, GOLD, { r: 3.6 }); x.ring(x.ground, '#ffffff', { r: 2.2, ms: 320, w: 0.1 }); x.shock(eye, '#ffe08a', { r: 2.5 }); x.light(eye, GOLD, 20); for (let i = 0; i < x.some(20); i++) x.spr({ p: eye, v: x.sph(x.rnd(3, 7)), tile: x.pick(['star', 'spark']), c: x.pick([GOLD, '#ffffff']), k: 1.6, s: [0.32, 0], life: x.rnd(0.35, 0.7), add: 0.4, drag: 1.4, long: 0.2 }); x.hit(0, 1);
        await x.tween(240, (/** @type {number} */ k) => { curve.scale.setScalar(1 - k * 0.98); curve.rotation.z = -k * 3 * flip; }, x.ease.in);
      });
    } finally { letters.forEach((m) => x.drop(m)); }
  },
  // the pointer runs down six collections; a print slides out of each, and the six shut round the foe like a drawer
  async 'collection-index'(x) {
    const at = (/** @type {number} */ t) => Math.min(5, Math.max(0, (t - 0.2) / 0.105)), s = x.screen({ at: x.mid(0.5, 2.35), w: 4.2, px: [1000, 620], body: '#d9a441', round: 8, draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const c = at(t), now = Math.round(c); text(g, 'Collections', 40, 58, { size: 50, weight: 800, color: INKY }); text(g, '93 photographs', 560, 60, { size: 30, color: '#8a7f6a', align: 'right' }); line(g, [[40, 98], [560, 98]], INKY, 4, ramp(t, 0, 0.2));
      box(g, 40, 112 + c * 80, 520, 74, 0, INKY); for (let i = 0; i < 6; i++) { const y = 149 + i * 80, k = Math.max(0, 1 - Math.abs(c - i)); text(g, `0${i + 1}`, 60, y, { size: 32, color: k > 0.5 ? GOLD : '#b08a3a', weight: 700 }); text(g, `Collection ${['one', 'two', 'three', 'four', 'five', 'six'][i]}`, 128 + k * 16, y, { size: 42, weight: 700, color: k > 0.5 ? PAPER : INKY }); if (i > 0) line(g, [[40, 111 + i * 80], [560, 111 + i * 80]], '#d8cfbb', 2); }
      photo(g, 600, 40, 360, 330, now); g.strokeStyle = INKY; g.lineWidth = 5; g.strokeRect(600, 40, 360, 330); for (let i = 0; i < 3; i++) { photo(g, 600 + i * 124, 396, 112, 84, now + i + 1); g.lineWidth = 3; g.strokeRect(600 + i * 124, 396, 112, 84); } text(g, `0${now + 1} / 06`, 960, 536, { size: 38, weight: 800, color: '#b08a3a', align: 'right' }); pointer(g, 470, 156 + c * 80, { s: 2.1 });
    } });
    x.see('show', 280); s.open(200); x.release(); await x.wait(900); x.see('foe', 330); s.aside(300);
    const { P, yaw, r, n } = plane(x), R = 1.45, set = Array.from({ length: 6 }, (_, i) => framed(x, i, 1.4)), spot = (/** @type {number} */ i, /** @type {number} */ rad, turn = 0) => { const q = (i / 6) * TAU + turn; return P(0, 1.05).addScaledVector(r, Math.sin(q) * rad).addScaledVector(n, Math.cos(q) * rad); };
    set.forEach((m) => { m.scale.setScalar(0.001); x.add(m); });
    try {
      await Promise.all(set.map(async (m, i) => { await x.wait(i * 55); const a = s.point(300, 149 + i * 80), b = spot(i, R + 0.7); await x.tween(280, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * 0.9; m.rotation.y = yaw + (i / 6) * TAU + (1 - k) * 5; m.scale.setScalar(0.25 + k * 0.75); }, x.ease.out); }));
      s.close(); await x.tween(210, (/** @type {number} */ k) => set.forEach((m, i) => { m.position.copy(spot(i, R + 0.7 + k * 0.25, k * 0.5)); m.rotation.y = yaw + (i / 6) * TAU + k * 0.5; }), x.ease.inOut);
      await x.tween(130, (/** @type {number} */ k) => set.forEach((m, i) => m.position.copy(spot(i, R + 0.95 - k * 1.05, 0.5 + k * 0.5))), x.ease.in);
      const c = P(0, 1.1, 0.4); x.shock(c, GOLD, { r: 2.1 }); x.ring(x.ground, GOLD, { r: 2.9 }); x.dust(x.ground, 12); for (let i = 0; i < x.some(16); i++) x.block({ p: c, v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick([PAPER, '#d9a441', INKY]), s: x.V(0.34, 0.24, 0.02), life: 1 }); x.hit(0, 1);
      await x.tween(280, (/** @type {number} */ k) => set.forEach((m, i) => { m.position.copy(spot(i, 0.85 + k * 1.8, 1 + k)).y += k * 0.8; m.rotation.x = k * 2; m.scale.setScalar(1 - k * 0.95); }), x.ease.out);
    } finally { set.forEach((m) => x.drop(m)); }
  },
  // the control slides from sun to moon, and a shell of paper turns to ink round whoever pressed it
  async 'paper-and-ink'(x) {
    const { THREE, V } = x, { n } = x.sight(x.side), { at, yaw } = beside(x, 1.75, 1.9, 0.9), sh = x.shader('dome'), g = new THREE.Group(), dome = x.mesh(x.geo('shell', () => new THREE.SphereGeometry(1, 48, 30, 0, TAU, 0, Math.PI * 0.62)), sh), knob = new THREE.Group(); Object.assign(sh.uniforms.uA, { value: 0 }); sh.uniforms.uT.value = 0;
    const paper = x.mat(PAPER, { rough: 0.5, glow: 0.25 }), ink = x.mat(INKY, { rough: 0.35 }), track = x.mesh(x.geo('track', () => rbox(2.0, 0.92, 0.28, 0.45, 6)), paper); g.add(x.mesh(x.geo('rim', () => rbox(2.14, 1.06, 0.2, 0.52, 6)), x.mat('#e0ac3f', { metal: 0.9, rough: 0.22 })), track, knob); knob.add(x.mesh(x.geo('knob', () => new THREE.CylinderGeometry(0.37, 0.37, 0.2, 40).rotateX(Math.PI / 2)), x.mat(GOLD, { rough: 0.25, glow: 0.5 }))); const sun = new THREE.Group(); knob.add(sun); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, m = x.mesh(x.geo('ray', () => rbox(0.05, 0.12, 0.06, 0.02, 2)), x.lit('#fff6d8', 1.1)); m.position.set(Math.cos(q) * 0.26, Math.sin(q) * 0.26, 0.11); m.rotation.z = q - Math.PI / 2; sun.add(m); } const bite = x.mesh(x.geo('bite', () => new THREE.CylinderGeometry(0.29, 0.29, 0.03, 34).rotateX(Math.PI / 2)), ink); bite.position.set(0.17, 0.1, 0.1); bite.scale.setScalar(0.001); knob.add(bite);
    g.position.copy(at); g.rotation.y = yaw; g.scale.setScalar(0.001); knob.position.set(-0.52, 0, 0.16); dome.position.copy(x.home); const H = Math.max(x.size.y * 0.75, 1.7); dome.scale.set(H, H, H); dome.renderOrder = 5;
    await x.prop(g, async () => { await x.tween(230, (/** @type {number} */ k) => g.scale.setScalar(k), x.ease.back);
      await x.prop(dome, async () => {
        x.tween(300, (/** @type {number} */ k) => { sh.uniforms.uA.value = k; sh.uniforms.uTime.value = x.time(); dome.scale.setScalar(H * (0.7 + 0.3 * k)); }, x.ease.out); await x.wait(330);
        await x.tween(230, (/** @type {number} */ k) => { knob.position.x = -0.52 + k * 1.04; knob.rotation.z = -k * 3.1; sun.scale.setScalar(Math.max(0.001, 1 - k)); bite.scale.setScalar(Math.max(0.001, k)); }, x.ease.inOut); track.material = ink; x.spr({ p: g.position.clone().addScaledVector(n, 0.3), tile: 'burst', c: GOLD, k: 1.4, s: [0.5, 2, 1.3], life: 0.18 }); x.release(0); x.A.bob(x.side); x.ring(x.home, GOLD, { r: 3 }); x.light(x.from(0.6, 0.5), GOLD, 30);
        await x.tween(620, (/** @type {number} */ k) => { sh.uniforms.uT.value = k; sh.uniforms.uTime.value = x.time(); dome.rotation.y = k * 0.9; }, x.ease.inOut); x.shock(x.from(0.5, 0), GOLD, { r: 2.4 }); for (let i = 0; i < x.some(12); i++) x.spr({ p: x.from(x.rnd(0.2, 1), 0).add(V(x.rnd(-1, 1), 0, x.rnd(-1, 1))), v: V(0, x.rnd(0.6, 1.8), 0), tile: 'star', c: x.pick([GOLD, '#ffffff']), k: 1.4, s: [0.06, 0.3, 0], life: x.rnd(0.4, 0.8), add: 0.3, rot: 0 });
        x.tween(180, (/** @type {number} */ k) => g.scale.setScalar(1.001 - k), x.ease.in); await x.tween(260, (/** @type {number} */ k) => { sh.uniforms.uA.value = 1 - k; dome.scale.setScalar(H * (1 + k * 0.12)); }, x.ease.in);
      }); });
  },
  // the lightbox is open and the right arrow is held: all ninety-three photographs run past, fly off in a golden spiral round the foe,
  // and the last frame of the roll is the foe itself, taken with a flash
  async 'all-93-frames'(x) {
    const { THREE, V } = x, v = eye(x), N = 93, st = { n: 1 };
    const roll = x.pic('roll', 1024, 512, (/** @type {any} */ g) => { for (let i = 0; i < 8; i++) photo(g, (i % 4) * 256, Math.floor(i / 4) * 256, 256, 256, i); });
    const s = x.screen({ at: x.mid(0.5, 2.45), w: 4.0, px: [1040, 660], body: '#c98f2e', draw(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number} */ t) {
      g.fillStyle = INKY; g.fillRect(0, 0, W, H); const n = Math.round(st.n), slip = t < 0.3 || n >= N ? 0 : (t * 9) % 1; for (const d of [0, 1]) { const X = 190 - slip * 720 + d * 720, i = n + d; g.save(); g.beginPath(); g.rect(176, 30, 688, 480); g.clip(); box(g, X, 40, 660, 460, 4, PAPER); photo(g, X + 20, 60, 620, 396, i); text(g, `${Math.min(N, i)} / ${N}`, X + 630, 478, { size: 30, weight: 700, align: 'right', color: '#7b7262' }); g.restore(); }
      const down = t > 0.2 && (t * 9) % 1 < 0.6; for (const [X, c, on] of /** @type {[number, string, boolean][]} */ ([[86, '\u2190', false], [954, '\u2192', down]])) { box(g, X - 58, 222 + (on ? 10 : 0), 116, 116, 24, on ? GOLD : '#3a342a', '#6f6350', 5); text(g, c, X, 284 + (on ? 10 : 0), { size: 82, weight: 800, align: 'center', color: on ? INKY : PAPER }); } text(g, String(n), 500, 590, { size: 116, weight: 800, align: 'right', color: GOLD }); text(g, 'of 93 photographs', 526, 600, { size: 46, weight: 700, color: PAPER }); } });
    const geo = x.geo('shots', () => { const q = new THREE.PlaneGeometry(1.05, 0.7), o = new THREE.InstancedBufferGeometry(); o.index = q.index; o.attributes = { ...q.attributes }; o.setAttribute('cell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N }, (_, i) => i % 8), 1)); return o; }), m = x.shader('frames'); m.uniforms.uMap.value = roll; m.uniforms.uHot.value = 0; const cloud = x.inst(geo, m, N), O = new THREE.Object3D(), A = V(), B = V(), from = V(), core = x.at(0.5, 0);
    // the way each goes: out of the screen, on to the spiral's outer end, and round in along it. `k` how far the whole roll has run
    const FLY = 900, GAP = 9.5, B0 = Math.log(1.618034) / (Math.PI / 2), reach = Math.max(x.foeSize.x, x.foeSize.y) * 0.5, lay = (/** @type {number} */ ms, hold = 0) => { for (let i = 0; i < N; i++) { const u = (ms - i * GAP) / FLY; if (u <= 0) O.scale.setScalar(0.0001); else {
      const e = Math.min(1, u / 0.42), q = Math.max(0, u - 0.42) * 7.6 * (1 - hold * 0.4) + hold * 2, r = (reach + 0.5) * (1 + 2.3 * Math.exp(-B0 * q * 1.25)) * (1 - hold * 0.78), an = 2.5 - q - i * 0.012; B.copy(core).addScaledVector(v.r, Math.cos(an) * r * 1.12).addScaledVector(v.n, 0.55 + Math.sin(i * 1.9) * 0.55 * (1 - hold)); B.y += Math.sin(an) * r * 0.86 + 0.15; B.y = Math.max(0.35, B.y); const w = e * e * (3 - 2 * e); A.lerpVectors(from, B, w); A.y += Math.sin(w * Math.PI) * 0.5; O.position.copy(A); O.rotation.set(Math.sin(i * 1.3 + ms * 0.004) * 0.25, v.yaw + (1 - w) * 6 + Math.sin(i * 2.1) * 0.35, an + Math.PI / 2 + (1 - w) * 2); O.scale.setScalar((0.5 + 0.5 * w) * (1 - hold * 0.55)); }
      O.updateMatrix(); cloud.setMatrixAt(i, O.matrix); } cloud.instanceMatrix.needsUpdate = true; };
    // the last frame: big enough for the foe, with the camera's corner marks
    const FW = Math.max(2.9, x.foeSize.x + 1.0), FH = Math.max(2.9, x.foeSize.y + 0.7), last = new THREE.Group(); last.add(x.mesh(x.geo(`last${FW.toFixed(1)},${FH.toFixed(1)}`, () => { const a = FW / 2, b = FH / 2, t = 0.2; return slab(holed(poly([[-a, -b, 0.05], [a, -b, 0.05], [a, b, 0.05], [-a, b, 0.05]]), poly([[-a + t, -b + t], [a - t, -b + t], [a - t, b - t], [-a + t, b - t]], THREE.Path)), 0.2, 0.05, 2, 4); }), x.mat('#e9b13c', { metal: 0.75, rough: 0.25, glow: 0.22 })), x.mesh(x.geo(`mark${FW.toFixed(1)},${FH.toFixed(1)}`, () => fuse([-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [rbox(0.5, 0.06, 0.06, 0.02, 1).translate(a * (FW / 2 - 0.62), b * (FH / 2 - 0.36), 0.1), rbox(0.06, 0.5, 0.06, 0.02, 1).translate(a * (FW / 2 - 0.36), b * (FH / 2 - 0.62), 0.1)])))), x.lit('#fff6dc', 1.3))); const tag = x.mesh(x.geo('tag', () => new THREE.PlaneGeometry(1.5, 0.42)), x.mat('#ffffff', { map: x.pic('n93', 384, 108, (/** @type {any} */ g) => { g.fillStyle = INKY; g.fillRect(0, 0, 384, 108); text(g, '93 / 93', 192, 58, { size: 84, weight: 800, align: 'center', color: GOLD }); }), rough: 0.4 })); tag.position.set(0, -FH / 2 + 0.1, 0.16); last.add(tag); last.rotation.y = v.yaw; last.visible = false;
    try {
      x.see('show', 300); s.open(190); x.release(); x.tween(1650, (/** @type {number} */ k) => { st.n = 1 + (N - 1) * k; }, x.ease.inOut); await x.wait(430); from.copy(s.root.position); lay(0); x.add(cloud); v.see(480, 0, 9.0, 1.9, 1.75); s.move({ at: v.p(x.to === 'rival' ? -3.0 : 3.0, 3.0, -0.9), scale: 0.6, yaw: v.yaw }, 480);
      const span = 1360; await x.tween(span, (/** @type {number} */ k) => { from.copy(s.root.position); lay(k * span); }, x.ease.linear);
      await x.tween(250, (/** @type {number} */ k) => { lay(span + k * 250, k); m.uniforms.uHot.value = k * k * 0.7; }, x.ease.in); cloud.visible = false; x.add(last); last.visible = true; const c = x.at(0.5, 0.35); c.y = Math.max(c.y, FH / 2 + 0.08);
      await x.tween(200, (/** @type {number} */ k) => { last.position.copy(c); last.scale.setScalar(1.7 - 0.7 * k); last.rotation.z = (1 - k) * 0.5; }, x.ease.back); await x.wait(130);
      // the shutter
      x.spr({ p: c.clone().addScaledVector(v.n, 1.2), tile: 'burst', c: '#fff6dc', k: 1.7, s: [1.2, 7, 5], life: 0.2, add: 0.35 }); x.light(c, '#fff1c8', 60); if (!x.calm) x.A.flash(x.to, '#ffffff', 1, 260); x.hit(0, 1); x.shake(0.9); x.ring(x.ground, GOLD, { r: 4.4, ms: 500 }); x.shock(c, '#ffe9b0', { r: 2.8 }); x.dust(x.ground, 14, 1.6); s.close(200);
      await x.tween(90, (/** @type {number} */ k) => last.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.08), x.ease.linear); for (let i = 0; i < x.some(24); i++) { const a = (i / 24) * TAU, p = c.clone().addScaledVector(v.r, Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) * 1.4) * FW / 2); p.y += Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) * 1.4) * FH / 2; x.block({ p, v: p.clone().sub(c).setLength(x.rnd(3, 6)).add(V(0, 2, 0)), c: x.pick(['#e9b13c', '#ffdf8e', INKY, PAPER]), s: V(x.rnd(0.2, 0.6), x.rnd(0.1, 0.2), 0.12), life: x.rnd(0.7, 1.2) }); } last.visible = false; await x.wait(270);
    } finally { x.drop(cloud); x.drop(last); }
  },
};
