// Shirushi: a letter squared up from its centre lines, a chart of thirty styles, the red paste, and the stone pressed twice.
import { text, box, typed, caret, ramp } from '../ui.js';
import { plane, fly, beside } from '../parts.js';
import { SEAL, NAME, seal, wear } from '../../seal.js';
import { NOISE, OUT } from '../../gfx.js';
import { rbox, lathe } from '../../models/kit.js';

const RED = '#cf2f20', PAPER = '#fbf6ea', JADE = '#4a9a7c', DEEP = '#20594b';
const INKS = ['#cc3328', '#d9622b', '#8d2440', '#a8322b', '#c9402f'];
/** One of the thirty: the same letter cut, drawn, round, soft or worn. */
function style(/** @type {any} */ g, /** @type {number} */ i, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  const ink = INKS[(i * 3) % 5] ?? RED, open = i % 3 === 1, round = i % 5 === 2, l = i % 2 ? 'in' : (NAME[(i >> 1) % 8] ?? 'S'); g.beginPath(); if (round) g.arc(x + s / 2, y + s / 2, s / 2, 0, 7); else g.roundRect(x, y, s, s, i % 4 === 3 ? s * 0.26 : s * 0.05); if (open) { g.strokeStyle = ink; g.lineWidth = s * 0.07; g.stroke(); } else { g.fillStyle = ink; g.fill(); }
  const m = s * (round ? 0.24 : 0.13); seal(g, l, x + m, y + m, s - m * 2, s - m * 2, open ? ink : PAPER, [1.7, 1.1, 1.4][i % 3], 1, i % 4 === 3);
}
/** A stone with a letter cut in its foot: `h` metres of it, held by that foot. */
function stone(/** @type {any} */ x, /** @type {number} */ i, w = 0.8, h = 1.25) {
  const { THREE } = x, g = new THREE.Group(); g.add(x.mesh(x.geo(`stone${w},${h}`, () => rbox(w, h * 0.62, w, w * 0.07, 3).translate(0, h * 0.33, 0)), x.mat(JADE, { rough: 0.28, glow: 0.05 })), x.mesh(x.geo(`band${w},${h}`, () => rbox(w * 1.06, h * 0.07, w * 1.06, w * 0.03, 2).translate(0, h * 0.62, 0)), x.mat('#e9b949', { metal: 0.9, rough: 0.25 })), x.mesh(x.geo(`knob${w},${h}`, () => lathe([[0, h], [w * 0.2, h * 0.97], [w * 0.3, h * 0.87], [w * 0.2, h * 0.76], [w * 0.26, h * 0.68], [w * 0.4, h * 0.64], [0, h * 0.64]].reverse(), 28)), x.mat(DEEP, { rough: 0.25 })), x.mesh(x.geo(`paste${w}`, () => rbox(w * 0.98, 0.05, w * 0.98, 0.02, 2).translate(0, 0.01, 0)), x.mat(RED, { rough: 0.35, glow: 0.2 })));
  const f = x.mesh(x.geo(`foot${w}`, () => new THREE.PlaneGeometry(w * 0.96, w * 0.96).rotateX(Math.PI / 2).translate(0, -0.018, 0)), x.lit('#ffffff', 0.9, { map: x.pic(`foot${i}`, 128, 128, (/** @type {any} */ c) => { c.fillStyle = RED; c.fillRect(0, 0, 128, 128); seal(c, i % 2 ? 'in' : (NAME[i % 8] ?? 'S'), 14, 14, 100, 100, PAPER, 1.6); }) })); g.add(f); return g;
}
/** What a stone leaves: a red mark that lies on the ground. */
const print = (/** @type {any} */ x, /** @type {string} */ key, /** @type {(c: any, n: number) => void} */ draw) => { const m = x.mesh(x.geo('mark', () => new x.THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), x.lit('#ffffff', 0.95, { map: x.pic(key, 256, 256, (/** @type {any} */ c) => draw(c, 256)), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.renderOrder = 3; return m; };

/** @type {Record<string, any>} */
export const shaders = {
  // red paste: thick, grained with silk, wet on its ridges. `uT` grows it, `uGo` tears it
  paste: { transparent: true, uniforms: { uT: { value: 0 }, uTime: { value: 0 }, uGo: { value: 0 } }, vertexShader: `uniform float uT, uTime, uGo; varying vec3 vN, vP; varying float vH; ${NOISE} void main(){ vec3 d = normalize(position); float a = atan(d.z, d.x), h = fbm(vec2(a*1.6, d.y*2.4) + uTime*.35) + .35*sin(d.y*9. + a*2. - uTime*3.); vH = h; vec3 p = position*(1. + (h - .55)*(.34 + uGo*.9))*uT; vP = p; vec4 w = modelViewMatrix*vec4(p, 1.); vN = normalize(normalMatrix*(d + .55*vec3(cos(a*5. + h*6.), sin(d.y*11.), sin(a*5. + h*6.))*(h - .4))); gl_Position = projectionMatrix*w; }`, fragmentShader: `uniform float uGo, uTime; varying vec3 vN, vP; varying float vH; ${NOISE} void main(){ vec3 n = normalize(vN); float l = clamp(dot(n, normalize(vec3(.4, .8, .5))), 0., 1.), g = vn(vP.xy*34. + vP.z*21.), s = pow(max(0., dot(n, normalize(vec3(.25, .7, .75)))), 26.), r = pow(clamp(1. - n.z, 0., 1.), 2.2); if (uGo > 0. && fbm(vP.xy*3. + 4.) < uGo*.95) discard; vec3 c = mix(vec3(.16, .004, .004), vec3(.68, .035, .02), l*.85 + .15*vH); c = mix(c, vec3(.86, .12, .05), smoothstep(.66, .95, vH)*.5)*(.88 + g*.24) + s*vec3(1., .62, .5)*.42 + r*vec3(.22, .015, .01); gl_FragColor = vec4(c, 1.); ${OUT} }` },
  // the paste laid on the ground by a pour: a seal of it spreads out to `uT`
  pool: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uMap: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform sampler2D uMap; uniform float uT, uA; varying vec2 vUv; ${NOISE} void main(){ vec2 p = vUv - .5; float r = max(abs(p.x), abs(p.y))*2. + (fbm(vUv*9.) - .5)*.35; float a = smoothstep(uT, uT - .1, r)*texture2D(uMap, vUv).a; if (a < .02) discard; float g = vn(vUv*90.), e = smoothstep(.16, 0., uT - r); gl_FragColor = vec4(mix(vec3(.5, .025, .015), vec3(.82, .1, .05), g*.5 + e*.6), a*uA); ${OUT} }` },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // centre lines are ruled round the foe, each is thickened to one even stroke, and the stone comes down on the lot
  async 'seal-script'(x) {
    const { THREE, V } = x, { P, n, yaw } = plane(x), g = new THREE.Group(), U = 0.27, run = /** @type {{ m: any, thin: any, at: number, span: number }[]} */ ([]); g.position.copy(P(0, 1.55, 0.1)); g.rotation.y = yaw;
    const bar = x.geo('bar', () => rbox(1, 1, 1, 0.06, 2)), red = x.mat(RED, { rough: 0.3, glow: 0.55 }), white = x.lit('#fff2d8', 1.35), segs = (SEAL.in ?? []).flatMap((r) => r.slice(1).map((b, i) => [...(r[i] ?? []), ...b]));
    segs.forEach(([ax = 0, ay = 0, bx = 0, by = 0], i) => { const L = Math.hypot(bx - ax, by - ay), h = ay === by, m = new THREE.Group(), q = x.mesh(bar, red), thin = x.mesh(bar, white); q.scale.set((h ? L : 0) * U + 0.3, (h ? 0 : L) * U + 0.3, 0.34); thin.scale.set(h ? L * U : 0.04, h ? 0.04 : L * U, 0.05); m.position.set(((ax + bx) / 2 - 6) * U, (6 - (ay + by) / 2) * U, 0); thin.position.copy(m.position); m.add(q); m.scale.setScalar(0.001); thin.visible = false; g.add(m, thin); run.push({ m, thin, at: i / segs.length, span: 0.32 }); });
    x.see('foe', 380); x.release();
    await x.prop(g, async () => {
      await x.tween(380, (/** @type {number} */ k) => run.forEach((r) => { r.thin.visible = k > r.at * 0.8; }), x.ease.linear);
      await x.tween(680, (/** @type {number} */ k) => run.forEach((r, i) => { const q = Math.min(1, Math.max(0, (k * (1 + r.span) - r.at) / r.span)); if (q > 0 && !r.m.userData.on) { r.m.userData.on = true; const w = g.localToWorld(r.m.position.clone()); x.sparks(w, 4, 0.6); x.spr({ p: w, tile: 'glow', c: '#ff7a5c', k: 1.4, s: [0.9, 0], life: 0.25, add: 0.4 }); } const e = 1 - (1 - q) ** 3; r.m.scale.set(Math.max(0.001, i % 2 ? e : q), Math.max(0.001, i % 2 ? q : e), Math.max(0.001, e)); r.m.position.z = (1 - e) * 0.8; if (q > 0.5) r.thin.visible = false; }), x.ease.linear);
      const st = stone(x, 1, 2.1, 3.1); st.rotation.y = yaw; st.position.copy(P(0, 7, 0));
      await x.prop(st, async () => {
        x.tween(170, (/** @type {number} */ k) => { g.scale.set(1, 1 - k * 0.9, 1 + k * 2); g.position.y = 1.55 - k * 1.43; }, x.ease.in); await x.tween(200, (/** @type {number} */ k) => { st.position.y = 7 - 5.4 * k; }, x.ease.in); g.visible = false;
        const mk = print(x, 'big', (c, N) => { c.fillStyle = RED; c.beginPath(); c.roundRect(4, 4, N - 8, N - 8, 8); c.fill(); c.globalCompositeOperation = 'destination-out'; seal(c, 'doro', 18, 20, 106, 216, '#000', 1.05); seal(c, 'in', 132, 20, 106, 216, '#000', 1.05); wear(c, 4, 4, N - 8, N - 8, '#000', 50, 5); }); mk.position.copy(x.ground).setY(0.03); mk.rotation.y = yaw; mk.scale.setScalar(4.2);
        x.add(mk); x.ring(x.ground, RED, { r: 4, ms: 520 }); x.shock(P(0, 0.8), '#ff8a6a', { r: 2.6 }); x.dust(x.ground, 22, 1.7, '#f0cfc0'); x.gust(x.ground, 1.2); x.shake(0.22); for (let i = 0; i < x.some(22); i++) x.block({ p: P(x.rnd(-1.2, 1.2), 0.4, x.rnd(-0.4, 1)), v: V(x.rnd(-5, 5), x.rnd(2, 7), x.rnd(-3, 4)), c: x.pick([RED, '#ff6a4a', '#8f1a10']), s: V(0.24, 0.24, 0.24), life: 1 }); x.hit(0, 1);
        await x.wait(150); await x.tween(240, (/** @type {number} */ k) => { st.position.copy(P(0, 1.6 + k * 5, 0)).addScaledVector(n, 0); }, x.ease.in); await x.wait(80); await x.tween(160, (/** @type {number} */ k) => mk.scale.setScalar(4.2 * (1 - k) + 0.001), x.ease.in); x.drop(mk);
      });
    });
  },
  // a name typed once fills a shop's chart of thirty; two to four of them come off it as stones
  async 'thirty-styles'(x) {
    const n = Math.max(2, x.hits), s = x.screen({ at: x.mid(0.5, 2.4), w: 4.0, px: [960, 720], body: '#7a1a10', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = PAPER; g.fillRect(0, 0, W, H); box(g, 28, 22, W - 56, 86, 18, '#ffffff', RED, 5); const q = typed('Shirushi', t - 0.08, 34); const w = text(g, q, 56, 67, { size: 56, weight: 800, color: '#2a1512' }); caret(g, 56 + w, 65, t, { h: 54, color: RED }); text(g, '30 styles', W - 52, 67, { size: 36, weight: 700, color: RED, align: 'right' });
      for (let i = 0; i < 30; i++) { const k = ramp(t, 0.24 + i * 0.012, 0.37 + i * 0.012); if (k <= 0) continue; const c = 40 + (i % 6) * 149, r = 128 + Math.floor(i / 6) * 116, z = 104 * (1.35 - 0.35 * k); g.globalAlpha = k; style(g, i, c + 67 - z / 2, r + 52 - z / 2, z); g.globalAlpha = 1; }
    } });
    x.see('show', 280); s.open(200); x.release(); await x.wait(760); x.see('foe', 330); s.aside(300);
    const { P, yaw } = plane(x), left = /** @type {any[]} */ ([]);
    for (let i = 0; i < n; i++) {
      const u = [-0.62, 0.62, -0.1, 0.3][i % 4] ?? 0, d = [0.75, 0.55, 1.05, 0.2][i % 4] ?? 0, st = stone(x, i + 1, 0.82, 1.35), hi = P(u, 3.4, d); st.rotation.set(0, yaw + (i - 1) * 0.3, 0);
      await x.prop(st, async () => { await fly(x, st, s.point(140 + ((i * 5) % 6) * 149, 180 + (i % 5) * 116), hi, { ms: 170, arc: 0.4, spin: [0, 5, 2], s0: 0.2, s1: 1, e: x.ease.out }); await x.tween(110, (/** @type {number} */ k) => { st.position.y = 3.4 - 3.32 * k; }, x.ease.in);
        const mk = print(x, `st${i}`, (c, N) => style(c, [3, 1, 2, 7][i % 4] ?? 0, 14, 14, N - 28)); mk.position.copy(P(u, 0.03 + i * 0.004, d)); mk.rotation.y = st.rotation.y; mk.scale.setScalar(1.5); x.add(mk); left.push(mk); const p = P(u, 0.3, d); x.ring(p, INKS[i % 5], { r: 1.9, ms: 330 }); x.shock(p, '#ff8a6a', { r: 1.2, ms: 200 }); x.dust(p, 6, 0.8, '#f0cfc0'); for (let j = 0; j < x.some(6); j++) x.block({ p, v: x.sph(4).setY(x.rnd(2, 6)), c: x.pick([RED, '#ff7a5c']), s: x.V(0.15, 0.15, 0.15), life: 0.8 }); x.shake(0.07); x.hit(i, n); await x.wait(50); x.tween(140, (/** @type {number} */ k) => { st.position.y = 0.08 + k * 3; st.scale.setScalar(1 - k * 0.5); }, x.ease.in); await x.wait(90); });
    }
    s.close(); await x.wait(220); await x.tween(170, (/** @type {number} */ k) => left.forEach((m) => m.scale.setScalar(1.5 * (1 - k) + 0.001)), x.ease.in); left.forEach((m) => x.drop(m));
  },
  // the pot opens, a ball of red paste is worked up out of it, and all of it is thrown
  async 'seal-paste'(x) {
    const { THREE, V } = x, { P, yaw } = plane(x), sh = x.shader('paste'), pool = x.shader('pool'), pot = new THREE.Group(), at = x.mid(0.4, 0), blob = x.mesh(x.geo('blob', () => new THREE.IcosahedronGeometry(0.72, x.touch ? 14 : 24)), sh), lid = new THREE.Group(); sh.uniforms.uT.value = 0.001; sh.uniforms.uGo.value = 0;
    const cel = x.mat('#cfe3da', { rough: 0.15, glow: 0.05 }), blue = x.mat('#2a5fae', { rough: 0.2 }); pot.add(x.mesh(x.geo('pot', () => lathe([[0, 0], [0.55, 0], [0.62, 0.06], [0.98, 0.3], [1.02, 0.5], [0.94, 0.52], [0.86, 0.36], [0, 0.3]], 48)), cel), x.mesh(x.geo('potr', () => new THREE.TorusGeometry(0.99, 0.035, 10, 60).rotateX(Math.PI / 2).translate(0, 0.42, 0)), blue), x.mesh(x.geo('potp', () => new THREE.CylinderGeometry(0.86, 0.8, 0.12, 40).translate(0, 0.4, 0)), x.mat(RED, { rough: 0.3, glow: 0.25 })), lid); lid.add(x.mesh(x.geo('lid', () => lathe([[1.02, 0.5], [1.0, 0.62], [0.6, 0.8], [0.16, 0.86], [0.18, 0.96], [0, 1.0]], 48)), cel), x.mesh(x.geo('lidr', () => new THREE.TorusGeometry(0.62, 0.03, 10, 50).rotateX(Math.PI / 2).translate(0, 0.8, 0)), blue)); pot.position.copy(at); pot.scale.setScalar(0.001); blob.position.copy(at).setY(0.6);
    pool.uniforms.uMap.value = x.pic('poolm', 256, 256, (/** @type {any} */ c) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(6, 6, 244, 244, 12); c.fill(); c.globalCompositeOperation = 'destination-out'; seal(c, 'in', 30, 30, 196, 196, '#000', 1.5); });
    x.see('show', 280); x.release();
    await x.prop(pot, async () => {
      await x.tween(240, (/** @type {number} */ k) => pot.scale.setScalar(k), x.ease.back); x.dust(at, 8, 0.8); x.tween(260, (/** @type {number} */ k) => { lid.position.set(-k * 1.5, Math.sin(k * Math.PI) * 1.2 + k * -0.3, -k * 0.4); lid.rotation.z = k * 1.5; }, x.ease.out);
      await x.prop(blob, async () => {
        const time = (/** @type {number} */ k) => { sh.uniforms.uTime.value = x.time(); return k; };
        await x.tween(560, (/** @type {number} */ k) => { time(k); sh.uniforms.uT.value = 0.25 + k * 1.05; blob.position.y = 0.6 + k * 1.55; blob.rotation.y = k * 3; if (Math.random() < 0.6) x.spr({ p: at.clone().setY(0.6).add(V(x.rnd(-0.5, 0.5), 0, x.rnd(-0.5, 0.5))), v: V(0, x.rnd(2, 4), 0), tile: 'glow', c: '#ff5a3a', k: 1.1, s: [0.3, 0.05], life: 0.4, add: 0.2 }); }, x.ease.out);
        x.see('foe', 320); x.tween(200, (/** @type {number} */ k) => pot.scale.setScalar(1.001 - k), x.ease.in); const a = blob.position.clone(), b = P(0, 1.35, 0.5); await x.tween(330, (/** @type {number} */ k) => { time(k); blob.position.lerpVectors(a, b, k); blob.position.y += Math.sin(k * Math.PI) * 1.1; blob.scale.set(1 + k * 0.25, 1 - k * 0.1, 1 + k * 0.25); blob.rotation.y += 0.12; x.spr({ p: blob.position.clone().add(x.sph(0.4)), v: x.sph(0.6), tile: 'glow', c: x.pick(['#c9291a', '#ff5a3a']), k: 0.9, s: [0.5, 0.05], life: 0.45, add: 0, g: 5 }); }, x.ease.in);
        const mk = x.mesh(x.geo('poolg', () => new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2)), pool); mk.position.copy(x.ground).setY(0.035); mk.rotation.y = yaw; mk.renderOrder = 3; pool.uniforms.uA.value = 1; x.add(mk); x.tween(330, (/** @type {number} */ k) => { pool.uniforms.uT.value = k * 1.2; }, x.ease.out);
        x.ring(x.ground, '#ff5a3a', { r: 3.2 }); x.shock(b, '#ff6a4a', { r: 2.3 }); for (let i = 0; i < x.some(30); i++) { const v = x.sph(x.rnd(3, 7)); v.y = Math.abs(v.y) + 1; x.spr({ p: b, v, tile: 'glow', c: x.pick(['#b71f12', '#e8432c', '#ff7a5a']), k: 0.95, s: [x.rnd(0.3, 0.7), 0.08], life: x.rnd(0.45, 0.9), add: 0, g: 10 }); } x.hit(0, 1);
        await x.tween(300, (/** @type {number} */ k) => { time(k); sh.uniforms.uGo.value = k; blob.scale.setScalar(1.25 + k * 0.7); }, x.ease.out); blob.visible = false; await x.wait(140); await x.tween(220, (/** @type {number} */ k) => { pool.uniforms.uA.value = 1 - k; }, x.ease.in); x.drop(mk);
      });
    });
  },
  // the first mark is patchy; the same stone, in the same place, presses again, and it is whole
  async 'press-again'(x) {
    const { n } = x.sight(x.side), { at: pos, yaw } = beside(x, 1.6, 1.85); let press = 0;
    const s = x.screen({ at: pos, w: 1.9, px: [640, 640], yaw, body: '#7a1a10', draw(/** @type {any} */ g, W, H) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); if (press) { g.globalAlpha = press > 1 ? 1 : 0.62; box(g, 70, 70, W - 140, H - 140, 16, RED); seal(g, 'doro', 100, 108, 206, 424, PAPER, 1.1); seal(g, 'in', 334, 108, 206, 424, PAPER, 1.1); g.globalAlpha = 1; if (press < 2) { wear(g, 70, 70, W - 140, H - 140, PAPER, 190, 24); } else wear(g, 70, 70, W - 140, H - 140, PAPER, 24, 5); } } });
    const st = stone(x, 1, 1.2, 1.5), far = pos.clone().addScaledVector(n, 1.0).add(x.V(0, 0.5, 0)), on = pos.clone().addScaledVector(n, 0.1); st.rotation.order = 'YXZ'; st.rotation.set(Math.PI / 2, yaw, 0); s.open(200);
    await x.prop(st, async () => {
      st.position.copy(far); await x.tween(200, (/** @type {number} */ k) => st.scale.setScalar(Math.max(0.001, k)), x.ease.back);
      for (const i of [1, 2]) { await x.tween(i > 1 ? 150 : 170, (/** @type {number} */ k) => st.position.lerpVectors(far, on, k), x.ease.in); press = i; x.shake(0.05 * i); x.shock(on, '#ff8a6a', { r: 0.9 + i * 0.4, ms: 240 }); x.sparks(on, 6 * i, 0.7); await x.wait(90); await x.tween(210, (/** @type {number} */ k) => st.position.lerpVectors(on, far, k), x.ease.out); }
      x.release(0); x.A.bob(x.side); x.light(x.from(0.6, 0.5), '#ff9a7a', 34); x.ring(x.home, RED, { r: 3 }); x.ring(x.home, '#5df0a0', { r: 2.2, ms: 560 }); for (let i = 0; i < x.some(16); i++) x.spr({ p: x.from(x.rnd(0.1, 0.9), 0.1), v: x.V(x.rnd(-1.3, 1.3), x.rnd(1, 3), x.rnd(-1.3, 1.3)), tile: x.pick(['plus', 'star']), c: x.pick(['#5df0a0', '#ffffff', '#ffb09a']), k: 1.3, s: [0.1, 0.34, 0.05], life: x.rnd(0.5, 0.9), add: 0.2, rot: 0 }); await x.tween(170, (/** @type {number} */ k) => st.scale.setScalar(1.001 - k), x.ease.in);
    }); await x.wait(100); await s.close();
  },
};
