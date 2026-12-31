// Entropic: marbles let loose between two glass walls, a grid of pixels that heats until all of it glows, an assistant that is
// certain and wrong, a burner turned past the end of its dial, and a cube that is twisted until nothing the foe had built up is left.
import { text, box, dot, chip, ramp, typed, meter, caret } from '../ui.js';
import { plate, plane, fly, beside } from '../parts.js';
import { swirl } from '../../models/cast/entropic.js';
import { NOISE, OUT } from '../../gfx.js';
import { rbox, cyl, tube, fuse } from '../../models/kit.js';

const IVORY = '#ffe8bc', COAL = '#15101c', GOLD = '#ffc134', FIRE = '#ff6a1c', RED = '#e02a1a', TAU = Math.PI * 2, HOT = ['#ffd873', '#ff8a1f', '#ff4a14', '#ffffff'];
/** A marble of the model's own glass. */
const marble = (/** @type {any} */ x, r = 0.3) => { const m = x.mesh(x.geo('marble', () => new x.THREE.SphereGeometry(1, 30, 20)), x.mat('#ffffff', { rough: 0.06, map: x.pic('swirl', 512, 256, (/** @type {any} */ c, /** @type {number} */ w, /** @type {number} */ h) => swirl(c, 0, 0, w, h)), emissive: '#ff5a1c', emissiveIntensity: 0.22 })); m.scale.setScalar(r); return m; };
const wall = () => ({ transparent: true, depthWrite: false, side: 2, uniforms: { uA: { value: 0 }, uP: { value: null }, uT: { value: 9 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform float uA, uT; uniform vec2 uP; varying vec2 vUv; void main(){ if (vUv.y > uA) discard; vec2 p = vUv*vec2(6.4, 2.6), g = abs(fract(p*2.) - .5); float line = smoothstep(.465, .495, max(g.x, g.y)), d = distance(p, uP), w = smoothstep(.22, 0., abs(d - uT*5.5))*max(0., 1. - uT*1.7), cell = step(distance(floor(p*2.)/2. + .25, uP), uT*5.5)*max(0., 1. - uT*2.2)*step(d, 2.1); float top = smoothstep(.985, 1., vUv.y) + smoothstep(.05, 0., abs(vUv.y - uA))*step(uA, .99); vec3 c = mix(vec3(.55, .85, 1.), vec3(1., .5, .12), clamp(w + cell, 0., 1.)); gl_FragColor = vec4(c*(1. + w*.6), clamp(.07 + line*.22 + w*.75 + cell*.35 + top*.7, 0., .92)); ${OUT} }` });

/** @type {Record<string, any>} */
export const shaders = {
  left: wall(), right: wall(),
  // a field of pixels: each cell warms when the heat reaches it, rises as it does, and shows its temperature
  heat: { uniforms: { uT: { value: 0 }, uTime: { value: 0 }, uAll: { value: 0 }, uCold: { value: 0 }, uUp: { value: 0 }, uFrom: { value: null }, uFoe: { value: null }, uMiss: { value: 0 } }, vertexShader: `attribute vec2 aC; uniform float uT, uTime, uAll, uCold, uUp, uMiss; uniform vec2 uFrom, uFoe; varying float vH, vE, vTop; varying vec3 vP; ${NOISE}
    void main(){ float n = h21(aC*3.7 + 1.3), f = fbm(aC*.9 + 3.), d = distance(aC, uFrom), front = uT*11.5 - d*(.72 + f*.95) - n*.9; float h = clamp(front*.42, 0., 1.); h = clamp(h*(.56 + .44*vn(aC*1.6 + uTime*2.2)) + uAll*(.12 + .3*n), 0., 1.)*(1. - uCold*(.75 + .25*n))*mix(1., smoothstep(1.25, 1.9, distance(aC, uFoe)), uMiss); vH = h; vTop = step(.5, normal.y); vE = max(abs(position.x), abs(position.z)); vP = position; float away = smoothstep(.7, 1.7, distance(aC, uFoe)), rim = smoothstep(4.3, 3.6, max(abs(aC.x), abs(aC.y))); vec3 p = position; p.xz *= .94; p.y *= (.05 + h*(.09 + .3*away*n) + uAll*away*n*.28*(1. - uCold)*(1. - uMiss))*uUp; p.xz += aC; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, fragmentShader: `uniform float uUp; varying float vH, vE, vTop; varying vec3 vP;
    vec3 heat(float h){ vec3 c = mix(vec3(.028, .016, .06), vec3(.26, .03, .3), smoothstep(.0, .22, h)); c = mix(c, vec3(.85, .08, .1), smoothstep(.18, .42, h)); c = mix(c, vec3(1.15, .36, .03), smoothstep(.4, .66, h)); c = mix(c, vec3(1.25, .8, .14), smoothstep(.64, .86, h)); return mix(c, vec3(1.5, 1.22, .55), smoothstep(.86, 1., h)); }
    void main(){ vec3 c = heat(vH); float e = smoothstep(.115, .15, vE); c = vTop > .5 ? mix(c, c*.5 + vec3(.07, .035, .12)*(1. - vH), e) : heat(vH*.8)*(.3 + .45*vP.y); gl_FragColor = vec4(c, 1.); ${OUT} }` },
};
const N = 25, CELL = 0.34;
/** The field: one small block a pixel, in one shape. */
const field = (/** @type {any} */ x) => x.geo('field', () => {
  const b = new x.THREE.BoxGeometry(CELL, 1, CELL).translate(0, 0.5, 0).toNonIndexed(), P = b.attributes.position.array, Q = b.attributes.normal.array, top = [...Array(P.length / 3).keys()].filter((v) => Q[v * 3 + 1] > -0.5), n = N * N * top.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cell = new Float32Array(n * 2); let o = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const v of top) { for (let q = 0; q < 3; q++) { pos[o * 3 + q] = P[v * 3 + q]; nor[o * 3 + q] = Q[v * 3 + q]; } cell[o * 2] = (i - (N - 1) / 2) * CELL; cell[o * 2 + 1] = (j - (N - 1) / 2) * CELL; o++; }
  const g = new x.THREE.BufferGeometry(); for (const [k, a, z] of [['position', pos, 3], ['normal', nor, 3], ['aC', cell, 2]]) g.setAttribute(k, new x.THREE.BufferAttribute(a, z)); return g;
});

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // two glass walls come up along the field; marbles go wall to wall to floor, and one a blow finds the foe
  async 'marble-cloud'(x) {
    const { THREE } = x, n = x.hits, R = 2.35, L = 6.4, H = 2.6, yaw = Math.atan2(-x.dir.z, x.dir.x), mids = x.mid(0.52, 0), sides = [['left', -1], ['right', 1]].map(([key, s = 1]) => {
      const sh = x.shader(key), g = new THREE.Group(), pane = x.mesh(x.geo('pane', () => new THREE.PlaneGeometry(L, H).translate(0, H / 2, 0)), sh), posts = x.mesh(x.geo('posts', () => fuse(rbox(0.12, H + 0.1, 0.12, 0.03, 2).translate(-L / 2, H / 2, 0), rbox(0.12, H + 0.1, 0.12, 0.03, 2).translate(L / 2, H / 2, 0), rbox(L + 0.3, 0.12, 0.3, 0.04, 2).translate(0, 0.06, 0))), x.mat(COAL, { rough: 0.25 })), lip = x.mesh(x.geo('lip', () => fuse(rbox(L + 0.34, 0.035, 0.34, 0.015, 1).translate(0, 0.1, 0), rbox(0.15, 0.07, 0.15, 0.02, 1).translate(-L / 2, H + 0.05, 0), rbox(0.15, 0.07, 0.15, 0.02, 1).translate(L / 2, H + 0.05, 0))), x.mat('#f0b44c', { rough: 0.25, metal: 0.85 })); pane.renderOrder = 5;
      g.add(pane, posts, lip); g.position.copy(mids).addScaledVector(x.right, Number(s) * R); g.rotation.y = yaw; Object.assign(sh.uniforms.uA, { value: 0 }); sh.uniforms.uP.value = new THREE.Vector2(); sh.uniforms.uT.value = 9; return { g, sh, s: Number(s), last: -9 };
    });
    const knock = (/** @type {number} */ s, /** @type {any} */ p) => { const w = sides[s < 0 ? 0 : 1]; if (!w || w.g.scale.y < 0.9) return; w.last = x.time(); const along = p.clone().sub(mids).dot(x.dir); w.sh.uniforms.uP.value.set(along + L / 2, p.y); x.spr({ p, tile: 'burst', c: '#ffd873', k: 1.3, s: [0.2, 1.1, 0.7], life: 0.16 }); x.sparks(p, 5, 0.6); };
    const pt = (/** @type {number} */ k, /** @type {number} */ h, /** @type {number} */ s) => mids.clone().addScaledVector(x.dir, (k - 0.52) * L).addScaledVector(x.right, s * (R - 0.25)).setY(h);
    /** A marble along straight runs, `ms` each: what it does at a corner is told by its side. */
    const run = async (/** @type {number} */ r, /** @type {[any, number][]} */ way, /** @type {number} */ ms, keep = false) => {
      const m = marble(x, r); x.add(m);
      try { for (let i = 1; i < way.length; i++) { const [a] = way[i - 1] ?? [], [b, s = 0] = way[i] ?? []; await x.tween(ms, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * 0.16; m.rotation.x += 0.28; m.rotation.z += 0.2; if (r > 0.2 || Math.random() < 0.4) x.spr({ p: m.position, tile: 'glow', c: x.pick(['#ff8a1f', '#ff4a14']), k: 1.4, s: [r * 2.1, 0], life: 0.17, add: 0.6 }); }, x.ease.linear); if (s) knock(s, b); } if (keep) return m; } finally { if (!keep) x.drop(m); }
      return m;
    };
    const every = (/** @type {number} */ now) => sides.forEach((w) => { w.sh.uniforms.uT.value = Math.max(0, now - w.last); });
    let on = true; const watch = (async () => { while (on) { every(x.time()); await x.wait(16); } })();
    x.see('both', 300);
    try {
      await x.prop(sides[0]?.g, () => x.prop(sides[1]?.g, async () => {
        await x.tween(240, (/** @type {number} */ k) => sides.forEach((w) => { w.g.scale.y = Math.max(0.001, k); w.sh.uniforms.uA.value = Math.min(1, k); }), x.ease.back); x.release(); x.kick(x.side, 0.3);
        // the cloud: small ones that only make a racket
        for (let i = 0; i < x.some(9); i++) { const s = i % 2 ? 1 : -1; x.wait(i * 45).then(() => run(0.1 + (i % 3) * 0.04, [[x.from(0.7, 0.4), 0], [pt(x.rnd(0.2, 0.42), x.rnd(0.7, 2.2), s), s], [pt(x.rnd(0.45, 0.68), x.rnd(0.5, 1.9), -s), -s], [pt(x.rnd(0.7, 0.95), x.rnd(0.4, 1.6), s), s], [pt(0.6, 0.15, -s * 0.2), 0]], 135)).catch(() => {}); }
        const shots = Array.from({ length: n }, async (_, i) => {
          const s = i % 2 ? 1 : -1, end = x.at(0.35 + (i % 3) * 0.2, 0.25); await x.wait(90 + i * 230); if (i === n - 1) x.wait(310).then(() => { x.see('foe', 240); return x.tween(200, (/** @type {number} */ k) => sides.forEach((w) => { w.g.scale.y = Math.max(0.001, 1 - k); w.g.visible = k < 0.97; }), x.ease.in); });
          const m = await run(0.32, [[x.from(0.7, 0.5), 0], [pt(0.3 + (i % 2) * 0.08, 1.7 - (i % 3) * 0.3, s), s], [pt(0.6 + (i % 2) * 0.06, 1.1 + (i % 3) * 0.3, -s), -s], [end, 0]], 150, true);
          if (!x.miss) { x.spr({ p: end, tile: 'burst', c: '#ffd873', k: 1.4, s: [0.5, 2.2, 1.5], life: 0.17 }); x.shock(end, FIRE, { r: 1.4, ms: 220 }); x.sparks(end, 12, 0.9); x.shake(0.06 + i * 0.03); if (i === n - 1) x.ring(x.ground, FIRE, { r: 3.2 }); }
          x.hit(i, n);
          // spent, it hops off the foe (or past it) and rolls away
          const off = x.right.clone().multiplyScalar(s * -1.7).add(x.dir.clone().multiplyScalar(x.miss ? 2.2 : -0.7)), a = m.position.clone(); await x.tween(360, (/** @type {number} */ k) => { m.position.copy(a).addScaledVector(off, k); m.position.y = Math.max(0.32, a.y * (1 - k) + Math.sin(k * Math.PI) * 0.9); m.rotation.x += 0.2; m.scale.setScalar(0.32 * (k > 0.75 ? Math.max(0.01, (1 - k) / 0.25) : 1)); }, x.ease.linear).finally(() => x.drop(m));
        });
        await Promise.all(shots);
      }));
    } finally { on = false; await watch; }
  },

  // one warm pixel is dropped on a cold grid; the heat goes from cell to cell until there is nothing left to warm
  async 'heat-death'(x) {
    const { THREE, V } = x, sh = x.shader('heat'), u = sh.uniforms, g = x.mesh(field(x), sh), mid = x.ground.clone().addScaledVector(x.dir, -1.15), rel = (/** @type {any} */ p) => new THREE.Vector2(p.x - mid.x, p.z - mid.z), drop = x.ground.clone().addScaledVector(x.dir, -3.6).addScaledVector(x.right, -0.7).setY(0.25);
    g.position.set(mid.x, 0.015, mid.z); g.frustumCulled = false; for (const k of ['uT', 'uAll', 'uCold', 'uUp']) u[k].value = 0; u.uFrom.value = rel(drop); u.uFoe.value = rel(x.A.AT[x.to]); u.uMiss.value = x.miss ? 1 : 0;
    x.see('both', 300);
    await x.prop(g, async () => {
      const px = x.mesh(x.geo('px', () => rbox(0.36, 0.36, 0.36, 0.04, 2)), x.lit('#ff8a2a', 1.5)); x.tween(260, (/** @type {number} */ k) => { u.uUp.value = k; }, x.ease.out); x.add(px);
      try { await fly(x, px, x.from(0.75, 0.5), drop, { ms: 330, arc: 1.1, spin: [5, 3, 4], s0: 0.5, s1: 1 }); } finally { x.drop(px); } x.release();
      x.spr({ p: drop, tile: 'burst', c: GOLD, k: 1.4, s: [0.3, 1.4, 0.9], life: 0.18 }); x.sparks(drop, 8, 0.6); x.light(drop.clone().setY(1), FIRE, 10);
      const spread = x.tween(1150, (/** @type {number} */ k) => { u.uT.value = 0.06 + k * 0.94; u.uTime.value = x.time(); if (Math.random() < 0.55 * k + 0.1) { const q = drop.clone().lerp(x.ground, x.rnd(0, Math.min(1, k * 1.5))).addScaledVector(x.right, x.rnd(-2.6, 2.6) * k); x.spr({ p: q.setY(0.4), v: V(x.rnd(-0.2, 0.2), x.rnd(1.2, 2.8), x.rnd(-0.2, 0.2)), tile: 'pixel', c: x.pick(HOT), k: 1.5, s: [x.rnd(0.1, 0.2), 0.03], life: x.rnd(0.4, 0.8), add: 0.4, rot: 0 }); } }, x.ease.inOut);
      await x.wait(430); x.see('foe', 520); await spread;
      // every pixel glows
      const c = x.at(0.5, 0.2); x.tween(130, (/** @type {number} */ k) => { u.uAll.value = k; u.uTime.value = x.time(); }, x.ease.out); await x.wait(70); x.pillar(c.clone().setY(0), GOLD, { r: 1.35, ms: 420 }); x.shock(c, '#ffb24a', { r: 3 }); x.ring(x.ground, GOLD, { r: 4.4 }); x.light(c, FIRE, 18); x.shake(0.2);
      for (let i = 0; i < x.some(34); i++) { const a = x.rnd(0, TAU), r = x.rnd(0.4, 2.6); x.spr({ p: x.ground.clone().add(V(Math.cos(a) * r, 0.3, Math.sin(a) * r)), v: V(Math.cos(a) * 0.8, x.rnd(3, 7.5), Math.sin(a) * 0.8), tile: 'pixel', c: x.pick(HOT), k: 1.5, s: [x.rnd(0.16, 0.34), 0.04], life: x.rnd(0.4, 0.85), add: 0.35, g: 4, rot: 0 }); } x.hit(0, 1);
      await x.wait(200); await x.tween(300, (/** @type {number} */ k) => { u.uCold.value = k; u.uTime.value = x.time(); }, x.ease.inOut); await x.tween(170, (/** @type {number} */ k) => { u.uUp.value = 1 - k; }, x.ease.in);
    });
  },

  // asked a sum, the assistant answers with a day of the week, a hundred per cent sure. The answer is heavy
  async 'wrong-answer'(x) {
    const { THREE } = x, face = (/** @type {any} */ g, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ r) => { box(g, a - r, b - r, r * 2, r * 2, r * 0.4, COAL, '#f0b44c', 5); const q = r * 0.42; box(g, a - r * 0.66, b - r * 0.5, q, r * 1.15, 3, IVORY); box(g, a - r * 0.66, b + r * 0.25, r * 1.3, q, 3, IVORY); g.save(); g.translate(a + r * 0.38, b - r * 0.4); g.rotate(0.4); box(g, -q / 2, -q / 2, q, q, 3, IVORY); g.restore(); };
    const s = x.screen({ at: x.mid(0.5, 2.3), w: 4.0, px: [960, 640], body: COAL, draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#fff8ea'; g.fillRect(0, 0, W, H); box(g, 0, 0, W, 84, 0, COAL); face(g, 52, 42, 28); text(g, 'Lab assistant', 100, 44, { size: 40, weight: 800, color: '#ffffff' }); chip(g, 'Certain', W - 176, 43, { fill: GOLD, color: COAL, size: 30 });
      const a = ramp(t, 0.02, 0.2); g.globalAlpha = a; box(g, W - 420, 112 + (1 - a) * 20, 384, 92, 34, '#ffd9a8'); text(g, 'What is 7 x 8?', W - 228, 160 + (1 - a) * 20, { size: 46, weight: 700, align: 'center', color: COAL, max: 330 }); g.globalAlpha = 1;
      if (t > 0.24) { box(g, 36, 232, 640, 210, 34, '#ffffff', '#eadcc4', 4); face(g, 90, 284, 26); if (t < 0.42) for (let i = 0; i < 3; i++) dot(g, 160 + i * 34, 288 + Math.sin(t * 22 - i) * 7, 10, '#c9b697'); else { text(g, typed('Easy. 7 x 8 is', t - 0.42, 60), 136, 286, { size: 44, weight: 600, color: COAL }); const w = typed('Tuesday.', t - 0.66, 38); if (w) { const n = text(g, w, 66, 380, { size: 92, weight: 800, color: RED }); if (w.length < 8) caret(g, 66 + n, 380, t, { h: 78, color: RED }); } } }
      const k = ramp(t, 0.9, 1.12); if (k > 0) { g.globalAlpha = Math.min(1, k * 2); text(g, 'How sure', 40, 500, { size: 38, weight: 700, color: '#6b5a4a' }); text(g, `${Math.round(k * 100)} %`, W - 40, 500, { size: 46, weight: 800, align: 'right', mono: true, color: RED }); meter(g, 40, 532, W - 80, 34, k, { fill: RED, back: '#f0e2c8' }); text(g, 'I checked it twice.', 40, 604, { size: 36, weight: 600, color: '#6b5a4a' }); g.globalAlpha = 1; }
    } });
    x.see('show', 280); s.open(200); x.release(); await x.wait(1130);
    const { P, yaw } = plane(x), D = x.to === 'player' ? 1.15 : 0.9, g = new THREE.Group(), tile = plate(x, 'tuesday', [2.9, 0.92, 0.62], IVORY, 768, (/** @type {any} */ c, W, H) => { c.fillStyle = IVORY; c.fillRect(0, 0, W, H); text(c, 'Tuesday.', W / 2, H * 0.54, { size: 176, weight: 800, align: 'center', color: '#1a1016', max: W * 0.86 }); }, { glow: 0.42, r: 0.1, both: true }), rim = x.mesh(x.geo('rim', () => rbox(3.02, 1.04, 0.3, 0.1, 3)), x.mat('#f0b44c', { metal: 0.85, rough: 0.25 })); g.add(tile, rim); g.rotation.y = yaw;
    const from = s.point(270, 380), over = P(x.miss ? 1.5 : 0, 2.95, D), land = P(x.miss ? 1.5 : 0, x.miss ? 0.5 : 1.25, D);
    x.see('foe', 330); s.aside(300);
    await x.prop(g, async () => {
      await fly(x, g, from, over, { ms: 330, arc: 0.4, spin: [0, TAU, 0], s0: 0.3, s1: 1, e: x.ease.out }); await x.tween(120, (/** @type {number} */ k) => { g.position.y = over.y + Math.sin(k * Math.PI * 0.5) * 0.12; g.rotation.z = Math.sin(k * Math.PI) * 0.06; }, x.ease.out);
      const y0 = g.position.y; await x.tween(150, (/** @type {number} */ k) => { g.position.y = y0 + (land.y - y0) * k; }, x.ease.in);
      if (!x.miss) { x.shock(land, '#ffd873', { r: 2.6 }); x.spr({ p: land, tile: 'burst', c: GOLD, k: 1.4, s: [0.8, 3.4, 2.4], life: 0.2 }); } x.dust(x.ground, 18, 1.6); x.ring(x.ground, FIRE, { r: 3.8 }); x.shake(0.22); x.gust(x.ground, 0.9); x.hit(0, 1);
      // it bounces, unconvinced, and comes apart into the blocks it was made of
      await x.tween(230, (/** @type {number} */ k) => { g.position.y = land.y + Math.sin(k * Math.PI) * 0.26; g.rotation.z = -k * 0.13; }, x.ease.linear); s.close(); await x.wait(120);
      for (let i = 0; i < x.some(24); i++) { const w = P((x.miss ? 1.5 : 0) + x.rnd(-1.4, 1.4), land.y + x.rnd(-0.4, 0.4), D), z = x.rnd(0.16, 0.34); x.block({ p: w, v: x.sph(3).setY(x.rnd(1, 5)), c: i % 5 ? IVORY : i % 2 ? COAL : GOLD, s: x.V(z, z, z), life: x.rnd(0.7, 1.1) }); } g.visible = false; await x.wait(130);
    });
  },

  // the dial has ten marks; it is turned to eleven. A coil under its feet goes from black to white
  async 'more-heat'(x) {
    const { THREE, V } = x, tall = innerHeight > innerWidth, Z = tall ? 0.6 : 0.84, spot = tall ? beside(x, 1.05, 1.16, 0.7) : beside(x, 1.3, 1.72, 0.3), g = new THREE.Group(), knob = new THREE.Group(), A = Math.PI * 1.25, step = (Math.PI * 1.5) / 10;
    const front = plate(x, 'dial', [2.1, 2.3, 0.34], COAL, 640, (/** @type {any} */ c, W, H) => { c.fillStyle = COAL; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H * 0.55); for (let i = 0; i <= 11; i++) { const a = A - i * step, X = Math.cos(a), Y = -Math.sin(a), h = i / 10; c.strokeStyle = i > 10 ? '#ffffff' : i > 7 ? '#ff3a1c' : i > 4 ? '#ff9a2a' : IVORY; c.lineWidth = 11; c.beginPath(); c.moveTo(X * 196, Y * 196); c.lineTo(X * (222 + h * 8), Y * (222 + h * 8)); c.stroke(); text(c, String(i), X * 262, Y * 262, { size: i > 10 ? 58 : 40, weight: 800, align: 'center', color: i > 10 ? '#ff5a2a' : IVORY }); } c.restore(); text(c, 'HEAT', W / 2, 54, { size: 56, weight: 800, align: 'center', color: '#ffc134' }); }, { glow: 0.6, r: 0.16 }), edge = x.mesh(x.geo('edge', () => rbox(2.2, 2.4, 0.2, 0.18, 4)), x.mat('#f0b44c', { metal: 0.85, rough: 0.25 }));
    knob.add(x.mesh(x.geo('knob', () => fuse(cyl(0.52, 0.2, 44, 0.46).rotateX(Math.PI / 2), rbox(0.2, 0.94, 0.2, 0.07, 3).translate(0, 0, 0.14))), x.mat(IVORY, { rough: 0.3 })), x.mesh(x.geo('hand', () => rbox(0.07, 0.34, 0.05, 0.02, 2).translate(0, 0.3, 0.25)), x.mat(RED, { rough: 0.3, glow: 0.7 }))); knob.position.set(0, -0.115, 0.26); g.add(edge, front, knob); g.position.copy(spot.at); g.rotation.y = spot.yaw; const set = (/** @type {number} */ v) => { knob.rotation.z = A - v * step - Math.PI / 2; };
    // the burner: a flat spiral under the one who asked for it
    const iron = x.geo('iron', () => new THREE.MeshBasicMaterial({ color: '#1a0f12' })), coil = x.mesh(x.geo('coil', () => tube(Array.from({ length: 64 }, (_, i) => { const q = (i / 63) * TAU * 3.2, r = 0.42 + (i / 63) * 1.2; return [Math.cos(q) * r, 0, Math.sin(q) * r]; }), 0.075, 220)), iron); coil.position.copy(x.home).setY(0.07); const cold = new THREE.Color('#1a0f12'), red = new THREE.Color('#d42408'), hot = new THREE.Color('#ff9a30').multiplyScalar(1.35), glow = (/** @type {number} */ k) => iron.color.copy(cold).lerp(red, Math.min(1, k * 1.7)).lerp(hot, Math.max(0, k * 1.7 - 0.7)); glow(0); set(3);
    const flame = (/** @type {number} */ k) => { for (let i = 0; i < (k > 0.85 ? 2 : 1); i++) { if (Math.random() > k) continue; const q = x.rnd(0, TAU), r = x.rnd(1.15, 1.6); x.spr({ p: x.home.clone().add(V(Math.cos(q) * r, 0.15, Math.sin(q) * r)), v: V(0, x.rnd(0.8, 1.6 + k * 1.6), 0), tile: 'flame', c: x.pick(k > 0.8 ? ['#ffd873', '#ff8a1f', '#ff4a14'] : ['#ff6a1c', '#d42408']), k: 1.4, s: [0.26 + k * 0.16, 0.34 + k * 0.26, 0.04], life: x.rnd(0.3, 0.55), add: 0.3, rot: 0 }); } };
    x.see('me', 300); g.scale.setScalar(0.001); coil.scale.setScalar(0.001);
    await x.prop(coil, () => x.prop(g, async () => {
      await x.tween(240, (/** @type {number} */ k) => { g.scale.setScalar(Math.max(0.001, k * Z)); coil.scale.set(Math.max(0.001, k), 1, Math.max(0.001, k)); }, x.ease.back);
      // click, click, and then all the way
      for (const [a, b] of [[3, 5], [5, 7]]) { await x.tween(130, (/** @type {number} */ k) => { const v = (a ?? 0) + ((b ?? 0) - (a ?? 0)) * k; set(v); glow((v - 3) / 8); flame((v - 3) / 8); }, x.ease.back); x.spr({ p: knob.getWorldPosition(V()).add(V(0, 0, 0.3)), tile: 'ring', c: GOLD, k: 1.2, s: [0.6, 1.4], life: 0.16, add: 0.3 }); await x.wait(70); }
      await x.tween(330, (/** @type {number} */ k) => { set(7 + k * 4); glow(0.5 + k * 0.5); flame(0.4 + k * 0.6); }, x.ease.back); x.release(0.2); x.A.bob(x.side); x.shock(x.from(0.5, 0), FIRE, { r: 2.4, ms: 420 }); x.ring(x.home, GOLD, { r: 3.2 }); x.rise(x.side, true, FIRE); x.light(x.from(0.4, 1), FIRE, 9); x.shake(0.08);
      const at = g.position.clone(); await x.tween(420, (/** @type {number} */ k) => { set(11 + Math.sin(k * 60) * 0.12); g.position.x = at.x + Math.sin(k * 70) * 0.025 * (1 - k); glow(1); flame(1); }, x.ease.linear);
      await x.tween(190, (/** @type {number} */ k) => { g.scale.setScalar(Math.max(0.001, Z * (1 - k))); coil.scale.set(Math.max(0.001, 1 - k), 1, Math.max(0.001, 1 - k)); }, x.ease.in);
    }));
  },

  // a cube in three neat bands comes off its head and hangs over the foe, whose barrier and boosts are there to see. Every twist mixes the
  // bands and takes a third of them; on the last there is nothing in order and nothing left, and the cube comes down
  async 'clausius-5'(x) {
    const { THREE, V } = x, { r, yaw } = plane(x), c = x.ground, n3 = 27, E = 0.44, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), O = V(), C = new THREE.Color(), rnd3 = (/** @type {number} */ i, /** @type {number} */ k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };
    // the cube
    const cube = x.inst(x.geo('cubie', () => rbox(E - 0.025, E - 0.025, E - 0.025, 0.05, 2)), x.mat('#ffffff', { rough: 0.2, glow: 0.16 }), n3), trim = x.inst(x.geo('cubietrim', () => fuse(...[0, 1, 2].map((a) => { const b = rbox(E * 0.5, E * 0.5, E - 0.006, 0.02, 1); return a === 1 ? b.rotateX(Math.PI / 2) : a ? b.rotateY(Math.PI / 2) : b; }))), x.lit('#ffffff', 1.15), n3), at = Array.from({ length: n3 }, (_, i) => V(((i % 3) - 1) * E, ((Math.floor(i / 3) % 3) - 1) * E, (Math.floor(i / 9) - 1) * E)), qs = at.map(() => new THREE.Quaternion()), hub = V(), spin = new THREE.Quaternion(), axis = V(); let size = 0.3, burst = 0;
    at.forEach((p, i) => { const b = Math.round(p.y / E) + 1; cube.setColorAt(i, C.set(b === 2 ? IVORY : b ? '#ff8a1f' : '#2a2040')); trim.setColorAt(i, C.set(b === 2 ? '#ffc85a' : b ? '#ffe9b8' : '#ff5a14')); }); const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, yaw + 0.6, 0));
    const show = () => at.forEach((p, i) => { O.copy(p).multiplyScalar(size * (1 + burst * 2.2)).applyQuaternion(spin).applyQuaternion(tilt).add(hub); if (burst) O.y -= burst * burst * 1.1; Q.copy(tilt).multiply(spin).multiply(qs[i] ?? spin); const z = size * (1 - burst * 0.75); cube.setMatrixAt(i, M.compose(O, Q, S.setScalar(Math.max(0.001, z)))); trim.setMatrixAt(i, M); cube.instanceMatrix.needsUpdate = trim.instanceMatrix.needsUpdate = true; });
    /** One slice, a quarter turn or more, about an axis. */
    const twist = async (/** @type {'x' | 'y' | 'z'} */ ax, /** @type {number} */ row, /** @type {number} */ turns, /** @type {number} */ ms) => { axis.set(ax === 'x' ? 1 : 0, ax === 'y' ? 1 : 0, ax === 'z' ? 1 : 0); const some = at.map((_, i) => i).filter((i) => Math.round((at[i]?.[ax] ?? 0) / E) === row), a = some.map((i) => at[i]?.clone() ?? V()), q0 = some.map((i) => qs[i]?.clone() ?? new THREE.Quaternion()), q = new THREE.Quaternion(); await x.tween(ms, (/** @type {number} */ k) => { q.setFromAxisAngle(axis, k * turns * Math.PI / 2); some.forEach((i, j) => { at[i]?.copy(a[j] ?? axis).applyQuaternion(q); qs[i]?.copy(q).multiply(q0[j] ?? q); }); show(); }, x.ease.inOut); };
    // what the foe has: a barrier of tiles, and three arrows up
    const T = 54, tiles = x.inst(x.geo('ward', () => rbox(0.44, 0.44, 0.05, 0.04, 1)), x.geo('wardglass', () => new THREE.MeshBasicMaterial({ color: '#6fc4ff', transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), T), spots = Array.from({ length: T }, (_, i) => { const h = 0.04 + ((i + 0.5) / T) * 0.92, q = i * 2.39996, w = Math.sqrt(1 - h * h); return { d: V(Math.cos(q) * w, h, Math.sin(q) * w), out: i % 3, k: rnd3(i, 1) }; }); let ward = 0; const gone = [0, 0, 0], back = V();
    const guard = () => { spots.forEach(({ d, out, k }, i) => { const g = gone[out] ?? 0; O.copy(d).multiplyScalar(1.72 * (0.6 + ward * 0.4) + g * (0.5 + k * 1.6)); O.y = O.y * 1.42 + g * (1.6 * k - 2.2 * g); Q.setFromUnitVectors(back.set(0, 0, 1), d); if (g) Q.multiply(new THREE.Quaternion().setFromAxisAngle(axis.set(k, 1 - k, 0.3).normalize(), g * 5)); tiles.setMatrixAt(i, M.compose(O.add(c), Q, S.setScalar(Math.max(0.0001, ward * (1 - g))))); }); tiles.instanceMatrix.needsUpdate = true; }; tiles.renderOrder = 5;
    const arrows = [0, 1, 2].map((i) => { const g = new THREE.Group(), m = x.mesh(x.geo('boost', () => { const s = new THREE.Shape(); for (const [k, [a = 0, b = 0]] of [[-0.12, -0.34], [0.12, -0.34], [0.12, 0.02], [0.28, 0.02], [0, 0.36], [-0.28, 0.02], [-0.12, 0.02]].entries()) { if (k) s.lineTo(a, b); else s.moveTo(a, b); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.05); }), x.lit('#5df0a0', 1.2)); g.add(m); g.position.copy(c).addScaledVector(r, (i - 1) * 1.35).setY(i === 1 ? 2.75 : 2.95).addScaledVector(x.dir, 0.2); g.rotation.y = yaw; g.scale.setScalar(0.001); return g; });
    // the result, being rewritten
    let step = 0; const at0 = beside(x, 1.95, 1.85, 0.15), GL = '#%&@?!*+=<>/7x3', mess = (/** @type {string} */ w, /** @type {number} */ t, /** @type {number} */ s0) => [...w].map((q, i) => (q === ' ' || rnd3(i + 7, s0 + 2) > step / 3 ? q : GL[Math.floor(rnd3(i, Math.floor(t * 14) + s0) * GL.length)])).join('');
    const s = x.screen({ at: at0.at, yaw: at0.yaw, w: 2.55, px: [880, 640], body: COAL, draw(/** @type {any} */ g, W, H, t) { g.fillStyle = '#fff8ea'; g.fillRect(0, 0, W, H); box(g, 0, 0, W, 104, 0, COAL); text(g, 'Clausius 5.5', 36, 54, { size: 56, weight: 800, color: '#ffffff' }); chip(g, step > 2 ? 'Scrambled' : 'Working', W - 252, 53, { fill: step > 2 ? RED : GOLD, color: step > 2 ? '#ffffff' : COAL, size: 36 }); for (const [i, [w, v]] of [['Barrier', 'up'], ['Attack', '+2'], ['Speed', '+1']].entries()) { const y = 200 + i * 148, off = step > 2; if (i) { g.fillStyle = '#eadcc4'; g.fillRect(36, y - 76, W - 72, 5); } text(g, off ? (w ?? '') : mess(w ?? '', t, i), 44, y, { size: 78, weight: 700, color: off ? '#a8987f' : COAL }); text(g, off ? (i ? '0' : 'gone') : mess(v ?? '', t, i + 4), W - 44, y, { size: 92, weight: 800, align: 'right', color: off ? RED : '#138a55' }); } } });
    const top = c.clone().setY(3.75).addScaledVector(x.dir, -0.25), start = x.from(0.95, 0.2), pop = (/** @type {number} */ n) => { step = n + 1; const p = hub.clone(); x.spr({ p, tile: 'burst', c: '#ffd873', k: 1.2, s: [0.4, 2.2, 1.4], life: 0.16 }); x.sparks(p, 8, 0.7); x.shake(0.07 + n * 0.03); x.tween(420, (/** @type {number} */ k) => { gone[n] = k; }, x.ease.in); const a = arrows[n]; if (a) { const y = a.position.y; x.tween(400, (/** @type {number} */ k) => { a.rotation.z = Math.min(1, k * 2.4) * Math.PI; a.position.y = y - k * k * 2.6; a.scale.setScalar(Math.max(0.001, 1 - k * k)); }, x.ease.linear); for (let i = 0; i < x.some(7); i++) x.spr({ p: a.position.clone(), v: x.sph(1.6), tile: 'pixel', c: x.pick(['#5df0a0', '#ff5a3c']), k: 1.4, s: [0.18, 0.02], life: 0.5, g: 5, add: 0.3 }); } };
    hub.copy(start); show(); guard(); let on = true; const watch = (async () => { while (on) { guard(); await x.wait(16); } })();
    try { await x.prop(tiles, () => x.prop(cube, () => x.prop(trim, () => x.prop(arrows[0], () => x.prop(arrows[1], () => x.prop(arrows[2], async () => {
      x.see('me', 260); x.A.signal(x.side, 'charge', 1, 300); s.open(200); await x.tween(330, (/** @type {number} */ k) => { size = 0.15 + k * 0.45; hub.copy(start).setY(start.y + k * 1.1); spin.setFromAxisAngle(axis.set(0, 1, 0), k * 2); show(); }, x.ease.back);
      // over to the foe, with what it has built lit up as the cube arrives
      const from = hub.clone(); x.A.signal(x.side, 'charge', 0, 200); x.A.signal(x.side, 'strike', 1, 200); x.see([x.mid(0.74, 2.7).add(plane(x).P(0, 0, 9.3).sub(c)), x.mid(0.68, 2.2)], 460);
      await x.tween(480, (/** @type {number} */ k) => { hub.lerpVectors(from, top, k); hub.y += Math.sin(k * Math.PI) * 0.7; size = 0.6 + k * 0.4; spin.setFromAxisAngle(axis.set(0, 1, 0), 2 + k * 4.283); ward = x.ease.out(Math.min(1, k * 1.5)); arrows.forEach((a, i) => a.scale.setScalar(Math.max(0.001, x.ease.back(Math.min(1, Math.max(0, k * 1.8 - i * 0.25)))))); show(); }, x.ease.inOut); spin.identity(); x.A.signal(x.side, 'strike', 0, 300);
      await twist('x', 1, 1, 210); pop(0); await twist('z', -1, -1, 190); await twist('y', 1, 1, 150); pop(1); await twist('x', -1, 1, 140); await twist('z', 1, 2, 190); pop(2);
      // nothing left between them: down it comes, and comes apart
      x.see('foe', 260); s.aside(260); const y0 = hub.y, to = x.miss ? 0.7 : x.at(0.72, 0).y; await x.wait(90); await x.tween(210, (/** @type {number} */ k) => { hub.y = y0 + Math.sin(k * Math.PI) * 0.16 * (1 - k) + (to - y0) * k * k; if (x.miss) hub.addScaledVector(r, 0.06); spin.setFromAxisAngle(axis.set(1, 0.3, 0).normalize(), k * 1.2); size = 1 + k * 0.2; show(); }, x.ease.linear);
      const m = hub.clone(); x.hit(0, 1); x.shock(m, FIRE, { r: 2.8 }); x.ring(c, GOLD, { r: 4.4 }); x.light(m, FIRE, 20); x.shake(0.24); x.dust(c, 14, 1.7); x.spr({ p: m, tile: 'burst', c: '#ffe9b0', k: 1.4, s: [0.8, 3.6, 2.4], life: 0.2 }); for (let i = 0; i < x.some(26); i++) { const z = x.rnd(0.12, 0.3); x.block({ p: m.clone().add(x.sph(0.5)), v: x.sph(5).setY(x.rnd(2, 7)), c: x.pick([IVORY, COAL, '#ff8a1f', GOLD]), s: V(z, z, z), life: x.rnd(0.7, 1.1) }); }
      s.close(); await x.tween(430, (/** @type {number} */ k) => { burst = k; size = 1.2 * (1 - k * 0.5); show(); }, x.ease.out);
    })))))); } finally { on = false; await watch; }
  },
};
