// Glyphfield: a mark cut from live shaders, a timeline that plays a scene, code and controls that are one thing, and a request
// that comes back as a drawing.
import { text, box, dot, line, typed, caret, ramp, MONO } from '../ui.js';
import { poly, slab, rbox, ball, rod, tor, fuse } from '../../models/kit.js';
import { camera, NOISE, OUT } from '../../gfx.js';

const NIGHT = '#0c1030', VIOLET = '#6f5cf0', LILAC = '#c9b8ff', MINT = '#7fe3c0', CREAM = '#f6f2e8', RED = '#e2492f', INK = '#1a1d33';
/** A tween whose first step is drawn at once, so nothing new shows for a frame where it was made. */
const tw = (/** @type {any} */ x, /** @type {number} */ ms, /** @type {(k: number) => void} */ f, /** @type {any} */ e = x.ease.out) => { f(0); return x.tween(ms, f, e); };
const turn = (/** @type {any} */ m) => { m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0); return m; };
const away = (/** @type {any} */ s, ms = 150) => s.move({ scale: 0.02 }, ms).then(() => { s.root.position.y = -60; return s.close(1); });
const beside = (/** @type {any} */ x, y = 1.5, d = 1.65) => x.home.clone().add(x.side === 'player' ? x.V(d * 0.965, y, -d * 0.26) : x.V(-d * 0.956, y, -d * 0.29));
/** The mark: a square bracket with a bolt hung in it. */
const bracket = () => poly([[-1.05, -1.1, 0.06], [0.98, -1.1, 0.06], [0.98, -0.42, 0.05], [0.55, -0.42, 0.05], [0.55, -0.7, 0.03], [-0.6, -0.7, 0.03], [-0.6, 0.7, 0.03], [0.5, 0.7, 0.03], [0.5, 0.45, 0.05], [0.9, 0.45, 0.05], [0.9, 1.1, 0.06], [-1.05, 1.1, 0.06]]);
const bolt = () => poly([[-0.2, 0.44, 0.02], [0.54, 0.44, 0.02], [0.36, 0.16, 0.01], [0.94, 0.16, 0.02], [0.2, -0.5, 0.01], [0.28, -0.12, 0.01], [-0.28, -0.12, 0.02], [-0.1, 0.12, 0.01], [-0.44, 0.12, 0.02]]);

// six materials in one program: `uM` picks one, or the place along the beam does
export const shaders = {
  lab: {
    uniforms: { uT: { value: 0 }, uM: { value: 0 }, uHead: { value: 9 }, uTail: { value: -9 }, uFlow: { value: 0 } },
    vertexShader: 'attribute float aM; varying vec3 vP, vN, vV; varying float vM; void main(){ vP = position; vM = aM; vec4 mv = modelViewMatrix*vec4(position, 1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uT, uM, uHead, uTail, uFlow; varying vec3 vP, vN, vV; varying float vM; ${NOISE}
      vec3 look(float m, vec2 p, vec3 n, float f){
        if (m < .5) { float v = fbm(p*1.7 + uT*.5); float l = abs(fract(v*7. - uT*.6) - .5)*2.; return mix(vec3(.13, .08, .55), vec3(.45, 1.5, 1.05), smoothstep(.55, .95, l)) + vec3(.4, .2, .9)*v*.6; }
        if (m < 1.5) { vec2 q = p*9.; vec2 c = fract(q) - .5; float r = .16 + .34*vn(floor(q)*.35 + uT*1.4); float d = max(abs(c.x), abs(c.y)); return mix(vec3(.05, .06, .2), vec3(.62, .5, 1.5), step(d, r)); }
        if (m < 2.5) { float g = sin(n.y*9. + n.x*6. + uT*2.)*.5 + .5; return mix(vec3(.16, .18, .3), vec3(1.5, 1.45, 1.6), pow(max(g, 0.), 2.2)); }
        if (m < 3.5) { float v = sin(p.x*4. + uT*3.) + sin(p.y*5. - uT*2.) + sin(length(p)*6. - uT*4.); return .62 + .6*cos(vec3(0., 2.1, 4.2) + v*1.5); }
        if (m < 4.5) { float s = step(.5, fract((p.x + p.y)*2.6 - uT*1.6)); return mix(vec3(1.5, .32, .22), vec3(1.45, 1.35, 1.1), s); }
        float w = fbm(vec2(p.x*3., p.y*1.4 - uT*2.2)); return mix(vec3(.6, .06, .3), vec3(2., 1.1, .3), smoothstep(.3, .75, w)); }
      void main(){ if (vP.z > uHead || vP.z < uTail) discard;
        vec3 n = normalize(vN); float f = pow(clamp(1. - abs(dot(n, normalize(vV))), 0., 1.), 2.4), m = vM > .5 ? vM - 1. : uFlow > .5 ? mod(floor(vP.z*5. - uT*5.5), 6.) : uM;
        vec2 p = uFlow > .5 ? vec2(vP.z*7., vP.x + vP.y) : vP.xy; vec3 c = look(m, p, n, f); c *= .62 + .5*clamp(n.y*.6 + n.z*.5 + .3, 0., 1.); c += vec3(.8, .7, 1.2)*f*.7;
        if (uFlow > .5) c += vec3(1.6, 1.3, 2.)*smoothstep(.1, 0., uHead - vP.z); gl_FragColor = vec4(c, 1.); ${OUT} }`,
  },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // six swatches turn round the logo and it wears each; then the logo is driven through the foe as one long bar of moving shader
  async 'material-lab'(x) {
    const { THREE: T } = x, m = x.shader('lab'), u = m.uniforms, flat = (/** @type {any} */ g, /** @type {number} */ k) => { g.setAttribute('aM', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; };
    const g = new T.Group(), logo = x.mesh(x.geo('logo', () => flat(fuse(slab(bracket(), 0.5, 0.06, 3, 6, 0), slab(bolt(), 0.62, 0.05, 3, 6)), 0)), m), sw = Array.from({ length: 6 }, (_, i) => { const b = new T.Group(); b.add(x.mesh(x.geo(`sw${i}`, () => flat(ball(0.27, 24), i + 1)), m), x.mesh(x.geo('rim', () => tor(0.33, 0.03, 32)), x.mat('#ffffff', { rough: 0.25 }))); g.add(b); return b; });
    g.add(logo); g.position.copy(x.mid(0.42, 1.95)); turn(g); u.uHead.value = 9; u.uTail.value = -9; u.uFlow.value = 0; u.uM.value = 0; x.see('show', 300);
    const t0 = x.time(), clock = () => { u.uT.value = x.time() - t0 + 3; };
    await x.prop(g, async () => {
      await tw(x, 700, (/** @type {number} */ k) => { clock(); const i = Math.min(5, Math.floor(Math.max(0, k - 0.14) * 7)), f = ((k - 0.14) * 7) % 1; u.uM.value = i; logo.scale.setScalar(0.92 * Math.min(1, x.ease.back(Math.min(1, k * 5))) * (1 + (f > 0 ? (1 - f) * 0.1 : 0))); logo.rotation.y = Math.sin(k * 6) * 0.3; sw.forEach((b, j) => { const q = (j / 6) * 6.283 + 1.57 - k * 1.1, on = j === i ? 1.45 : 1; b.position.set(Math.cos(q) * 1.85, Math.sin(q) * 1.5, 0.15); b.scale.setScalar(on * Math.min(1, Math.max(0.01, k * 7 - j * 0.5))); }); }, x.ease.linear);
      x.release(0.3); x.see('foe', 260); const a = g.position.clone(), b = x.from(0.6, 1.5), q0 = g.quaternion.clone(), aim = new T.Object3D(); aim.position.copy(b); aim.lookAt(x.at(0.52)); await tw(x, 150, (/** @type {number} */ k) => { clock(); g.position.lerpVectors(a, b, k); g.quaternion.slerpQuaternions(q0, aim.quaternion, k); logo.scale.setScalar(0.92 - k * 0.54); logo.rotation.y *= 0.8; sw.forEach((s) => s.scale.multiplyScalar(0.72)); }, x.ease.in);
    });
    // the bar: the logo's own outline, as long as the way to the foe
    const a = x.from(0.6, 1.3), b = x.at(0.52, x.miss ? -3 : 0), L = a.distanceTo(b), bar = x.mesh(x.geo('bar', () => flat(fuse(slab(bracket(), 1, 0.001, 1, 4, 0).translate(0, 0, 0.5), slab(bolt(), 1, 0.001, 1, 4, 0).translate(0, 0, 0.5)), 0)), m); bar.position.copy(a); bar.lookAt(b); u.uFlow.value = 1; u.uHead.value = 0;
    await x.prop(bar, async () => {
      const run = tw(x, 640, (/** @type {number} */ k) => { clock(); const S = 0.38 * (k < 0.12 ? 0.7 + k * 2.5 : k > 0.8 ? 1 - (k - 0.8) * 4.6 : 1 + Math.sin(k * 70) * 0.05); bar.scale.set(Math.max(0.01, S), Math.max(0.01, S), L); bar.rotateZ(0.045); u.uHead.value = Math.min(1.02, k * 6.2); u.uTail.value = k > 0.72 ? (k - 0.72) * 3 : -1; if (k > 0.16 && k < 0.85) { x.spr({ p: x.at(0.5).add(x.sph(0.3)), v: x.sph(5), tile: x.pick(['pixel', 'spark', 'star']), c: x.pick([LILAC, MINT, '#ff5cb8', '#ffd98a']), k: 1.4, s: [0.3, 0], life: 0.4, add: 0.25, long: 0.12 }); x.light(x.at(0.5), VIOLET, 16); } }, x.ease.linear);
      await x.wait(125); for (let i = 0; i < 4; i++) { x.ring(x.ground, [VIOLET, MINT, '#ff5cb8', LILAC][i], { r: 2 + i * 0.6, ms: 360, w: 0.1 }); x.hit(i, 4); if (i < 3) await x.wait(105); } await run;
    });
  },
  // a timeline is laid to the foe; the playhead scrubs, then plays: the bolt leaps from key to key, its last frames still in the air
  async 'motion-study'(x) {
    const { THREE: T, V } = x, a = x.home.clone().addScaledVector(x.dir, 1.5), b = x.ground.clone(), yaw = Math.atan2(x.dir.x, x.dir.z), L = a.distanceTo(b), n = 6, keys = [0, 0.2, 0.38, 0.58, 0.8, 1], off = x.right.clone().multiplyScalar(x.side === 'player' ? 0.55 : -0.55);
    const rail = new T.Group(), bar = x.mesh(x.geo('rail', () => rbox(0.5, 0.1, 1, 0.04).translate(0, 0.05, 0.5)), x.mat(INK, { rough: 0.4 })), face = x.pic('ticks', 64, 1024, (/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H) => { g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, W, H); g.fillStyle = INK; for (let i = 0; i <= 40; i++) g.fillRect(0, (i * H) / 40 - 3, i % 5 ? 20 : 40, 6); }), top = x.mesh(x.geo('railt', () => new T.PlaneGeometry(0.4, 1).rotateX(-Math.PI / 2).translate(0, 0.105, 0.5)), x.mat('#ffffff', { map: face, rough: 0.6 }));
    rail.add(bar, top); rail.position.copy(a).add(off); rail.rotation.y = yaw; const at = (/** @type {number} */ k) => a.clone().add(off).addScaledVector(x.dir, L * k);
    const dia = keys.map(() => { const d = x.mesh(x.geo('dia', () => new T.OctahedronGeometry(0.24)), x.mat(RED, { rough: 0.25, glow: 0.25 })); d.scale.setScalar(0.001); return d; }), head = new T.Group(); head.add(x.mesh(x.geo('ph', () => fuse(rbox(0.06, 2.3, 0.06, 0.02).translate(0, 1.15, 0), rbox(0.34, 0.34, 0.2, 0.05).translate(0, 2.35, 0))), x.lit(RED, 1.25)));
    const S = 1.55, flying = x.geo('fly', () => slab(bolt(), 0.34, 0.05, 3, 6).translate(-0.22, 0, 0)), thin = x.geo('thin', () => slab(bolt(), 0.06, 0.012, 1, 6).translate(-0.22, 0, 0)), body = x.mesh(flying, x.mat('#fffdf6', { rough: 0.18, glow: 0.15 })), ghosts = keys.slice(0, -1).map((_, i) => { const o = x.mesh(thin, x.mat(['#4a3bd0', VIOLET, '#8a78f5', '#a493fa', LILAC][i], { rough: 0.5, glow: 0.35 })); o.visible = false; return o; });
    const all = new T.Group(); all.add(rail, head, body, ...dia, ...ghosts); const hop = [0, 0.9, 1.25, 1.7, 2.7], place = (/** @type {any} */ m, /** @type {number} */ k) => { let i = 0; while (i < n - 2 && k > keys[i + 1]) i++; const f = Math.min(1, (k - keys[i]) / (keys[i + 1] - keys[i])); m.position.copy(at(k)).sub(off.clone().multiplyScalar(k)); m.position.y = 0.95 + Math.sin(f * Math.PI) * hop[i] * 0.55 + (i === n - 2 ? (1 - f) * 0.2 : 0); m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z) + (i === n - 2 ? f * 6.283 : 0), (0.5 - f) * -0.7 * (x.side === 'player' ? 1 : -1)); m.scale.setScalar(S * (0.62 + k * 0.38)); };
    const play = (/** @type {number} */ k) => { place(body, k); head.position.copy(at(k)); };
    x.see([V(x.side === 'player' ? -1.4 : 1.2, 2.7, 10), V(0, 1.35, -0.4)], 300);
    await x.prop(all, async () => {
      play(0); await tw(x, 260, (/** @type {number} */ k) => { rail.scale.set(1, 1, Math.max(0.01, L * k)); keys.forEach((q, i) => { const p = Math.min(1, Math.max(0.001, (k - q * 0.8) * 5)); dia[i].position.copy(at(q)).setY(0.36); dia[i].scale.setScalar(p); }); body.scale.setScalar(S * 0.62 * k + 0.01); });
      await tw(x, 230, (/** @type {number} */ k) => play(k * 0.36), x.ease.inOut); await tw(x, 150, (/** @type {number} */ k) => play(0.36 * (1 - k)), x.ease.inOut); x.release(0.3); let seen = -1; x.wait(280).then(() => x.see('foe', 330));
      await tw(x, 620, (/** @type {number} */ k) => { const q = k < 0.7 ? k * 1.143 : 0.8 + ((k - 0.7) / 0.3) ** 2 * 0.2; play(q); for (let i = seen + 1; i < n - 1 && q >= keys[i]; i++) { seen = i; ghosts[i].visible = true; place(ghosts[i], Math.min(1, keys[i] + (i ? 0.09 : 0))); x.spr({ p: dia[i].position, tile: 'ring', c: RED, k: 1.4, s: [0.2, 1.3], life: 0.25, add: 0.2 }); } dia.forEach((d, i) => { d.rotation.y = q * 9; d.scale.setScalar(i <= seen ? 1.35 : 1); }); }, x.ease.linear);
      const h = x.at(0.5, 0.3); x.hit(0, 1); x.shake(0.5); for (let i = 0; i < x.some(12); i++) x.spr({ p: h, v: x.sph(5).setY(x.rnd(2, 6)), tile: x.pick(['pixel', 'star']), c: x.pick([RED, LILAC, CREAM, VIOLET]), k: 1.2, s: [0.3, 0.05], life: x.rnd(0.4, 0.8), g: 8, add: 0.05 });
      await tw(x, 170, (/** @type {number} */ k) => { body.position.y += 0.02; body.scale.setScalar(Math.max(0.01, S * (1 - k))); ghosts.forEach((o, i) => o.scale.setScalar(Math.max(0.01, S * (0.62 + keys[i] * 0.38) * (1 - k)))); rail.scale.y = head.scale.y = Math.max(0.01, 1 - k); dia.forEach((d) => d.scale.setScalar(Math.max(0.01, 1.35 * (1 - k)))); });
    });
  },
  // code on the left, its controls on the right: a number is retyped, the knob and the shape follow, and the layers close round whoever did it
  async 'editable-layers'(x) {
    const { THREE: T } = x, set = (/** @type {number} */ t) => ramp(t, 0.46, 0.8), s = x.screen({ at: beside(x, 1.3, 1.85), w: 2.2, px: [940, 620], draw(/** @type {any} */ g, W, H, t) {
      const k = set(t), v = Math.round(8 + k * 56); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); g.fillStyle = CREAM; g.fillRect(500, 0, W - 500, H); text(g, '{', 34, 60, { size: 46, mono: true, color: LILAC }); [['shape', '"mark"'], ['radius', ''], ['layers', '3']].forEach(([a, b], i) => { const y = 150 + i * 118; if (i === 1) box(g, 20, y - 48, 460, 96, 14, '#232a63', VIOLET, 4); const w = text(g, `${a}: `, 60, y, { size: 44, mono: true, color: MINT }); const q = i === 1 ? (t < 0.3 ? '8' : typed('64', t - 0.3, 14) || '') : b, w2 = text(g, q, 60 + w, y, { size: 44, mono: true, color: '#ffd98a' }); if (i === 1) caret(g, 62 + w + w2, y, t, { h: 52, color: '#e8ebf4' }); }); text(g, '}', 34, 500, { size: 46, mono: true, color: LILAC });
      const r = 14 + k * 92; for (let i = 2; i >= 0; i--) box(g, 580 + i * 26, 76 + i * 26, 220, 220, r, [VIOLET, LILAC, MINT][i], INK, 5); text(g, 'Radius', 540, 440, { size: 42, weight: 700 }); text(g, String(v), W - 40, 440, { size: 44, weight: 800, align: 'right', mono: true, color: RED }); line(g, [[548, 520], [W - 48, 520]], '#cfc9ba', 14); line(g, [[548, 520], [548 + 344 * (0.1 + k * 0.72), 520]], RED, 14); dot(g, 548 + 344 * (0.1 + k * 0.72), 520, 26, RED);
    } });
    s.open(200); await x.wait(430); x.release(0); const w = Math.max(x.size.x, x.size.z) * 0.5 + 0.18, tone = [MINT, LILAC, VIOLET], pl = tone.map((c, i) => { const o = new T.Group(); o.add(x.mesh(x.geo('frame', () => fuse(...[[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([a, b, d, e]) => rod([a, 0, b], [d, 0, e], 0.02, 8)), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => rbox(0.11, 0.11, 0.11, 0.02).translate(a, 0, b)))), x.mat(c, { rough: 0.25, glow: 0.5 })), x.mesh(x.geo('pane', () => new T.PlaneGeometry(1.96, 1.96).rotateX(-Math.PI / 2)), x.lit(c, 1, { transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide }))); o.position.copy(x.home).setY(0.05); o.rotation.y = 0.5 + i * 0.3; o.scale.setScalar(0.01); return o; });
    const all = new T.Group(); all.add(...pl); const H = x.size.y;
    await x.prop(all, async () => {
      await tw(x, 520, (/** @type {number} */ k) => pl.forEach((o, i) => { const q = Math.min(1, Math.max(0.01, k * 1.5 - i * 0.2)); o.scale.setScalar(w * x.ease.back(q)); o.position.y = 0.06 + q * H * (0.12 + i * 0.42); o.rotation.y = 0.5 + (1 - q) * (2 + i); if (Math.random() < 0.3) x.spr({ p: o.position.clone().add(x.V(x.rnd(-w, w), 0, x.rnd(-w, w))), v: x.V(0, 1.4, 0), tile: 'pixel', c: tone[i], k: 1.2, s: [0.12, 0], life: 0.5, add: 0.3, rot: 0 }); }), x.ease.linear);
      away(s, 200); await tw(x, 260, (/** @type {number} */ k) => pl.forEach((o, i) => { o.position.y = 0.06 + H * (0.12 + i * 0.42) * (1 - k) + H * 0.52 * k; o.scale.setScalar(Math.max(0.01, w * (1 - k * 0.55))); o.rotation.y = 0.5 + k * 2.4; }), x.ease.in);
    });
    x.A.flash(x.side, LILAC, 0.8, 260); x.ring(x.home, x.d.hue, { r: 2.6 }); x.shock(x.from(0.5, 0), MINT, { r: 1.8 }); x.A.bob(x.side); for (let i = 0; i < x.some(10); i++) x.spr({ p: x.from(0.5, 0), v: x.sph(3).setY(x.rnd(1, 4)), tile: 'pixel', c: x.pick(tone), k: 1.3, s: [0.2, 0], life: x.rnd(0.4, 0.7), g: 4, add: 0.2 }); await x.wait(90);
  },
  // one request, one drawing back: its squares lift off the page and break over the foe like surf
  async 'agent-api'(x) {
    const { THREE: T, V } = x, C = 26, R = 13, cell = 32, x0 = 64, y0 = 176, tone = (/** @type {number} */ i, /** @type {number} */ j) => i + j * 1.15 > 21, size = (/** @type {number} */ i, /** @type {number} */ j) => (tone(i, j) ? 0.55 + 0.35 * Math.min(1, (i + j * 1.15 - 21) / 12) : 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(i * 0.42 + j * 0.55)) * Math.min(1, (i + 6) / 18));
    let gone = 0; const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.9, px: [960, 620], draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); box(g, 28, 26, W - 56, 104, 22, '#1a2154', VIOLET, 4); g.font = `700 44px ${MONO}`; const q = typed('draw a background', t - 0.08, 62), w = text(g, `> ${q}`, 58, 80, { size: 44, mono: true, color: '#e8ebf4' }); if (t < 0.4) caret(g, 58 + w, 80, t, { color: MINT }); else { box(g, W - 220, 46, 164, 64, 32, MINT); text(g, '.svg', W - 138, 80, { size: 40, mono: true, weight: 700, align: 'center', color: NIGHT }); }
      const k = (t - 0.38) * 3.6; for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const on = Math.min(1, Math.max(0, k * 1.5 - (i / C) * 0.9)); if (on <= 0 || i / C < gone) continue; const z = cell * size(i, j) * on; g.fillStyle = tone(i, j) ? MINT : '#8d7bff'; g.fillRect(x0 + (i + 0.5) * cell - z / 2, y0 + (j + 0.5) * cell - z / 2, z, z); }
    } });
    x.see('show', 300); s.open(190); x.release(); await x.wait(740); const from = /** @type {any[]} */ ([]); for (let j = 0; j < R; j += x.touch ? 2 : 1) for (let i = 0; i < C; i += 1) from.push({ i, j, a: s.point(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell), z: size(i, j), m: tone(i, j) });
    const sq = x.geo('sq', () => rbox(1, 1, 0.5, 0.1, 1)), two = [false, true].map((m) => { const list = from.filter((p) => p.m === m), o = x.inst(sq, x.mat(m ? MINT : '#8d7bff', { rough: 0.35, glow: 0.35 }), list.length); o.userData.list = list; return o; }), all = new T.Group(); all.add(...two);
    const O = new T.Object3D(), c = x.at(0.45), top = V(), sway = x.right, W = Math.max(x.foeSize.x, x.foeSize.z) * 0.55 + 0.5, q0 = camera.quaternion.clone();
    await x.prop(all, async () => {
      x.wait(250).then(() => { x.see('foe', 330); s.aside(260); }); let hits = 0; const hit = [0.62, 0.76, 0.92];
      await tw(x, 860, (/** @type {number} */ k) => { gone = Math.min(1.1, k * 2.6);
        for (const o of two) { o.userData.list.forEach((/** @type {any} */ p, /** @type {number} */ n) => { const u = (p.i / C), v = p.j / R - 0.5, d = Math.min(1, Math.max(0, (k - u * 0.32) / 0.6)), e = d * d; top.copy(c).addScaledVector(sway, v * 2 * W).add(V(0, (1 - Math.abs(v) * 1.2) * 0.9 - 0.3, 0)); O.position.lerpVectors(p.a, top, e); O.position.y += Math.sin(d * Math.PI) * (1.5 + v * 0.7) - (d > 0.9 ? (d - 0.9) * 6 : 0); O.position.addScaledVector(sway, Math.sin(d * 6 + p.j) * 0.12); O.quaternion.copy(q0); O.rotateX(d * 7 + p.j * 0.2); O.rotateY(d * 5); O.scale.setScalar(Math.max(0.0001, 0.13 * p.z * (d <= 0 ? 1 : 1 + d * 1.1) * (d >= 1 ? 0 : 1))); O.updateMatrix(); o.setMatrixAt(n, O.matrix); }); o.instanceMatrix.needsUpdate = true; }
        while (hits < 3 && k >= hit[hits]) { x.ring(x.ground, hits % 2 ? '#8d7bff' : MINT, { r: 2 + hits * 0.7, ms: 340, w: 0.12 }); for (let i = 0; i < x.some(9); i++) x.block({ p: x.at(0.5, 0.3), v: x.sph(5).setY(x.rnd(1.5, 6)), c: x.pick([MINT, '#8d7bff']), s: V(0.16, 0.16, 0.08), life: x.rnd(0.5, 1) }); x.hit(hits, 3); hits++; }
      }, x.ease.linear);
    }); away(s, 120); await x.wait(30);
  },
};
