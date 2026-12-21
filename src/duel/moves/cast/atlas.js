// Atlas: a cover whose fluid pours out of it, a magazine that turns its pages over the foe, one title set in nine
// languages on a drum, and a globe printed in dots.
import { OUT, NOISE } from '../../gfx.js';
import { text, box, dot, ramp } from '../ui.js';
import { TAU, FACE, rbox, cyl, ball, poly, slab } from '../../models/kit.js';

const RUST = '#f26a1b', NAVY = '#16223f', CREAM = '#f6efe2', SKY = '#a9c0ff';
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}

// one fluid, seen twice: flat on the cover, and wound along the jet that leaves it
const FLUID = `uniform float uT; ${NOISE}
  vec3 fluid(vec2 p, vec2 m){ vec2 d = p - m; float w = exp(-dot(d, d)*5.); float a = w*3.2 + uT*.25; p = m + mat2(cos(a), sin(a), -sin(a), cos(a))*d; vec2 q = vec2(fbm(p*1.6 + uT*.35), fbm(p*1.6 + 7.3 - uT*.3)); vec2 r = vec2(fbm(p*1.9 + q*2.6 + uT*.22), fbm(p*1.9 + q*2.6 + 3.1)); float f = fbm(p*1.5 + r*2.4);
    vec3 c = mix(vec3(.012, .035, .16), vec3(.95, .13, .012), smoothstep(.36, .56, f)); c = mix(c, vec3(.98, .8, .55), smoothstep(.55, .7, f + r.x*.12)); c = mix(c, vec3(.16, .3, .95), smoothstep(.56, .7, q.y)*.6); return c + pow(max(r.y - .45, 0.), 1.5)*1.6; }`;
export const shaders = {
  cover: { uniforms: { uT: { value: 0 }, uM: { value: null }, uP: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform sampler2D uM; uniform vec2 uP; varying vec2 vUv; ${FLUID} void main(){ vec3 c = fluid(vUv*vec2(1., 1.32), uP); vec4 t = texture2D(uM, vUv); c = mix(c, vec3(.82), t.a); gl_FragColor = vec4(c, 1.); ${OUT} }` },
  jet: { transparent: true, depthWrite: true, uniforms: { uT: { value: 0 }, uA: { value: null }, uB: { value: null }, uC: { value: null }, uHead: { value: 0 }, uTail: { value: 0 }, uR: { value: 0.5 } }, vertexShader: `uniform vec3 uA, uB, uC; uniform float uHead, uTail, uR, uT; varying vec2 vUv; varying vec3 vN, vV; ${NOISE}
      vec3 at(float k){ return mix(mix(uA, uB, k), mix(uB, uC, k), k); }
      void main(){ float k = position.y; vec3 c = at(k), t = normalize(at(k + .01) - at(k - .01)), s = normalize(cross(t, vec3(0., 1., 0.))), u = cross(s, t); vec3 o = s*position.x + u*position.z; float a = atan(position.z, position.x);
        float w = uR*(1.15 - 1.1*k*(1. - k))*(1. + .34*(vn(vec2(a*1.6 + 4., k*7. - uT*9.)) - .5) + .16*sin(a*3. + k*16. - uT*14.)); w *= smoothstep(uHead + .02, uHead - .2, k)*smoothstep(uTail - .02, uTail + .22, k);
        vN = normalize(mat3(viewMatrix)*o); vec4 mv = viewMatrix*vec4(c + o*w, 1.); vV = -mv.xyz; vUv = vec2(a/3.14159, k); gl_Position = projectionMatrix*mv; }`, fragmentShader: `uniform float uHead, uTail; varying vec2 vUv; varying vec3 vN, vV; ${FLUID}
      void main(){ if (vUv.y > uHead || vUv.y < uTail) discard; vec3 n = normalize(vN), v = normalize(vV); vec2 p = vec2(abs(vUv.x)*.9, vUv.y*3.4 - uT*3.2); vec3 c = fluid(p, vec2(.4, floor(p.y) + .5)); float d = clamp(dot(n, normalize(vec3(.3, .8, .5))), 0., 1.); c *= .55 + .75*d; c += pow(clamp(dot(reflect(-v, n), normalize(vec3(.2, .8, .5))), 0., 1.), 26.)*1.3; c += pow(clamp(1. - dot(n, v), 0., 1.), 3.)*vec3(.9, .5, .7)*.5; gl_FragColor = vec4(c, 1.); ${OUT} }` },
};
const TITLES = ['Hello, world', 'Bonjour le monde', 'Hallo, Welt', 'Hola, mundo', 'こんにちは', 'Olá, mundo', '안녕하세요', 'Ciao, mondo', '你好，世界'];
// the system's faces for these are read from disk once, here, and not in the middle of the move
if (typeof document !== 'undefined') { const g = document.createElement('canvas').getContext('2d'); if (g) for (const w of TITLES) text(g, w, 0, 40, { size: 40, weight: 800 }); }
/** Land from sea, near enough for dots: blobs of latitude and longitude. */
const LAND = [[50, -100, 17, 32], [66, -110, 9, 45], [38, -98, 12, 23], [20, -101, 8, 9], [72, -42, 9, 16], [-8, -58, 15, 17], [-28, -64, 17, 8], [50, 15, 12, 22], [63, 20, 8, 10], [40, -4, 5, 6], [18, 8, 14, 23], [2, 24, 13, 13], [-20, 25, 14, 11], [62, 95, 13, 62], [45, 75, 12, 34], [33, 105, 13, 20], [22, 79, 12, 8], [25, 46, 9, 10], [15, 102, 8, 6], [37, 139, 6, 3], [-3, 116, 5, 19], [-25, 134, 10, 18], [-42, 173, 5, 3], [54, -3, 5, 3], [43, 142, 3, 3]];
const land = (la, lo) => LAND.some(([a, b, h, w]) => ((la - a) / h) ** 2 + ((lo - b) / w) ** 2 < 1);

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the pointer stirs the cover; it opens, and three colours pour across the court
  async 'fluid-cover'(x) {
    const { THREE } = x, sm = x.shader('cover'), jm = x.shader('jet'), at = x.mid(0.4, 1.95), g = new THREE.Group(), yaw = x.side === 'player' ? 0.1 : -0.1, W = 2.15, H = 2.85, stir = new THREE.Vector2(0.5, 0.7), hinge = new THREE.Group(); let on = true;
    sm.uniforms.uM.value = x.pic('mast', 512, 680, (c) => { c.fillStyle = '#fff'; c.font = `800 128px ${FACE}`; c.fillText('Atlas', 34, 132); c.fillRect(34, 610, 444, 6); c.font = `700 34px ${FACE}`; c.fillText('Issue 04', 34, 658); c.textAlign = 'right'; c.fillText('Fluid', 478, 658); }); sm.uniforms.uP.value = stir;
    g.add(x.mesh(x.geo('back', () => rbox(W, H, 0.1, 0.03).translate(0, 0, -0.1)), x.mat(NAVY)), x.mesh(x.geo('leaf', () => rbox(W - 0.08, H - 0.08, 0.1, 0.02).translate(0, 0, -0.02)), x.mat(CREAM, { rough: 0.85 }))); hinge.position.set(-W / 2, 0, 0.05); hinge.add(x.mesh(x.geo('front', () => rbox(W, H, 0.05, 0.02).translate(W / 2, 0, 0)), x.mat(RUST))); const f = x.mesh(x.geo('cover', () => new THREE.PlaneGeometry(W - 0.03, H - 0.03)), sm); f.position.set(W / 2, 0, 0.027); hinge.add(f); g.add(hinge); g.position.copy(at); g.rotation.y = yaw;
    const cur = x.mesh(x.geo('cursor', () => slab(poly([[0, 0, 0.02], [0.4, -0.4, 0.03], [0.21, -0.42, 0.01], [0.32, -0.64, 0.02], [0.2, -0.69, 0.02], [0.11, -0.46, 0.01], [0, -0.57, 0.03]]), 0.1, 0.02)), x.mat('#ffffff', { rough: 0.25 })); hinge.add(cur);
    const clock = (async () => { while (on) await x.tween(100, () => { sm.uniforms.uT.value = jm.uniforms.uT.value = x.time(); }, x.ease.linear); })();
    x.see('show', 300);
    await x.prop(g, async () => {
      x.tween(260, (k) => { g.scale.setScalar(Math.max(0.01, k)); g.rotation.y = yaw - (1 - k) * 2.4; }, x.ease.back); x.release();
      await x.tween(660, (k) => { const q = k * 9; stir.set(0.52 + Math.cos(q) * 0.24, 0.72 + Math.sin(q) * 0.3); cur.position.set(stir.x * W, (stir.y / 1.32 - 0.5) * H, 0.09); }, x.ease.linear);
      cur.visible = false; x.see('foe', 380); x.tween(260, (k) => { hinge.rotation.y = -1.9 * k; g.rotation.y = yaw + (x.side === 'player' ? 0.55 : -0.55) * k; g.scale.setScalar(1 - k * 0.25); }, x.ease.out);
      const u = jm.uniforms, b = x.at(0.5, 0.1); u.uA.value = at.clone().addScaledVector(x.dir, -0.25); u.uB.value = at.clone().lerp(b, 0.5).add(x.V(0, 0.95, 0)); u.uC.value = b; u.uHead.value = 0; u.uTail.value = -0.25; u.uR.value = 0.62;
      const jet = x.mesh(x.geo('jet', () => new THREE.CylinderGeometry(1, 1, 1, 36, 70, true).translate(0, 0.5, 0)), jm); jet.frustumCulled = false;
      const splash = (n, hard) => { for (let i = 0; i < x.some(n); i++) x.spr({ p: b, v: x.sph(x.rnd(3, 7) * hard).setY(x.rnd(1, 6)), tile: 'bubble', c: x.pick([RUST, '#ffd9a0', '#2f56e0', NAVY]), k: 1.15, s: [x.rnd(0.24, 0.5), 0.08], life: x.rnd(0.4, 0.8), add: 0, a: 0.95, g: 10 }); x.spr({ p: b, tile: 'puff', c: x.pick([RUST, '#3f63f0']), s: [0.6, 1.9], life: 0.3, add: 0, a: 0.8 }); };
      await x.prop(jet, async () => {
        await x.tween(300, (k) => { u.uHead.value = 0.05 + k * 1.05; }, x.ease.in); x.hit(0, 3); splash(16, 0.8); x.ring(x.ground, RUST, { r: 2.6 });
        await x.wait(130); x.hit(1, 3); splash(16, 1); x.shake(0.4); x.ring(x.ground, '#3f63f0', { r: 3.1 });
        await x.tween(200, (k) => { u.uTail.value = -0.25 + k * 1.05; u.uR.value = 0.62 + k * 0.5; g.scale.setScalar(0.75 - k * 0.6); }, x.ease.in);
        splash(30, 1.25); x.ring(x.ground, '#ffd9a0', { r: 4 }); x.hit(2, 3); await x.tween(50, (k) => { u.uTail.value = 0.8 + k * 0.4; });
      });
    }).finally(() => { on = false; }); await clock;
  },
  // a magazine slides under the foe and opens; each page turned at the spine comes down on it
  async 'magazine-pages'(x) {
    const { THREE } = x, v = eye(x), n = Math.max(1, x.hits), PW = 2.15, PH = 2.9, S = 14, g = new THREE.Group(), left = new THREE.Group(), base = v.p(1.02, 0.03), away = x.home.clone().lerp(x.ground, 0.25).setY(0.03), leaves = [];
    const print = (i) => x.pic(`page${i % 4}`, 384, 512, (c) => { c.fillStyle = CREAM; c.fillRect(0, 0, 384, 512); const hue = [RUST, '#3f63c8', '#c23a6b', '#1d7a6b'][i % 4]; text(c, ['Type', 'Light', 'Maps', 'Words'][i % 4], 26, 62, { size: 74, weight: 800, color: NAVY }); c.fillStyle = hue; c.fillRect(26, 112, 332, i % 2 ? 92 : 150); c.fillStyle = 'rgba(255,255,255,.75)'; if (i % 2) for (let k = 0; k < 7; k++) dot(c, 60 + k * 44, 158, 16 - Math.abs(k - 3) * 3, '#ffffffcc'); else { c.beginPath(); c.arc(190, 250, 104, Math.PI, 0); c.fill(); } for (let q = 0; q < 2; q++) for (let k = i % 2 ? 0 : 3; k < 14; k++) box(c, 26 + q * 174, 226 + k * 19, k % 5 === 4 ? 96 : 158, 9, 4, '#6d6a72'); });
    const blank = (i) => { const f = x.mesh(x.geo('flat', () => new THREE.PlaneGeometry(PW - 0.08, PH - 0.08).rotateX(-Math.PI / 2)), x.mat('#d9d6cf', { map: print(i), rough: 0.8 })); return f; }, half = (s) => { const h = new THREE.Group(); h.add(x.mesh(x.geo(`stock${s}`, () => rbox(PW, 0.05, PH + 0.08, 0.02).translate((s * PW) / 2, 0.03, 0)), x.mat(RUST)), x.mesh(x.geo(`block${s}`, () => rbox(PW - 0.05, 0.1, PH, 0.03).translate((s * PW) / 2, 0.1, 0)), x.mat(CREAM, { rough: 0.85 }))); const f = blank(s > 0 ? 0 : 1); f.position.set((s * PW) / 2, 0.153, 0); h.add(f); return h; };
    const R = half(1), L = half(-1); left.add(L); g.add(R, left); g.rotation.y = v.yaw; left.rotation.z = -Math.PI + 0.08; left.position.y = 0.12;
    /** A sheet with both sides printed, bent a little more at its edge than at the spine. */
    const leaf = (i) => { const q = x.geo(`leaf${i}`, () => { const b = new THREE.BufferGeometry(), idx = [], uv = []; for (let s = 0; s < 2; s++) for (let k = 0; k <= S; k++) for (let z = 0; z < 2; z++) uv.push(s ? 1 - k / S : k / S, 1 - z); for (let s = 0; s < 2; s++) for (let k = 0; k < S; k++) { const a = (s * (S + 1) + k) * 2; idx.push(...(s ? [a, a + 2, a + 1, a + 2, a + 3, a + 1] : [a, a + 1, a + 2, a + 2, a + 1, a + 3])); } b.setIndex(idx); b.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); for (const w of ['position', 'normal']) b.setAttribute(w, new THREE.BufferAttribute(new Float32Array((S + 1) * 12), 3)); return b; }), m = x.mesh(q, x.mat('#d9d6cf', { map: print(i + 2), rough: 0.8 })); m.frustumCulled = false;
      const bend = (th, curl) => { const P = q.attributes.position, N = q.attributes.normal; let X = 0, Y = 0.17; for (let k = 0; k <= S; k++) { const a = th + curl * (k / S - 0.35); if (k) { X += Math.cos(a) * (PW / S); Y += Math.sin(a) * (PW / S); } const nx = -Math.sin(a), ny = Math.cos(a); for (let s = 0; s < 2; s++) for (let z = 0; z < 2; z++) { const o = (s * (S + 1) + k) * 2 + z, w = s ? -1 : 1; P.setXYZ(o, X + nx * w * 0.006, Math.max(0.16, Y) + ny * w * 0.006, (z - 0.5) * PH); N.setXYZ(o, nx * w, ny * w, 0); } } P.needsUpdate = N.needsUpdate = true; }; bend(0, 0); return { m, bend }; };
    v.see(420, 0.75, 7.4, 3.5, 0.95); x.release();
    await x.prop(g, async () => {
      await x.tween(290, (k) => { g.position.lerpVectors(away, base, k); g.rotation.y = v.yaw + (1 - k) * 4; g.scale.setScalar(0.3 + 0.7 * k); }, x.ease.out); x.dust(base, 8, 1.1);
      await x.tween(200, (k) => { left.rotation.z = (-Math.PI + 0.08) * (1 - k); left.position.y = 0.12 * (1 - k); }, x.ease.inOut); x.dust(x.ground, 6, 1);
      const turn = async (i, last) => { const { m, bend } = leaf(i); g.add(m); m.castShadow = true; leaves.push(m);
        await x.tween(125, (k) => bend(k * 1.35, -1.5 * Math.sin(k * Math.PI * 0.6)), x.ease.inOut); await x.tween(85, (k) => bend(1.35 + k * 0.72, -1.3 * (1 - k) + k * 0.55), x.ease.in);
        const p = x.at(0.72, 0.1); x.spr({ p, tile: 'burst', c: CREAM, k: 1.2, s: [0.5, 1.9, 1.3], life: 0.15, add: 0 }); for (let j = 0; j < x.some(6); j++) x.block({ p, v: x.sph(4).setY(x.rnd(2, 5)), c: x.pick([CREAM, RUST, NAVY]), s: x.V(x.rnd(0.14, 0.34), 0.02, x.rnd(0.1, 0.26)), life: 1 }); x.shake(0.35); x.hit(i, n);
        const go = x.tween(65, (k) => bend(2.07 + k * 1.07, 0.55 * (1 - k)), x.ease.in).then(() => { x.dust(x.ground, 5, 0.9); }); if (last) await x.wait(60); else await go; };
      for (let i = 0; i < n; i++) await turn(i, i === n - 1);
      await x.wait(130); await x.tween(120, (k) => { g.scale.set(1 - k * 0.15, 1, Math.max(0.01, 1 - k)); }, x.ease.in);
    });
  },
  // the dial runs through nine languages, resetting the title in each, then rolls the length of the court
  async 'translated-titles'(x) {
    const { THREE } = x, s = x.side === 'player' ? 1 : -1, ax = x.right.clone().multiplyScalar(s), roll = Math.atan2(-ax.z, ax.x), n = 9, r = 1.0, LW = 3.0, side = 2 * r * Math.tan(Math.PI / n), g = new THREE.Group(), drum = new THREE.Group(), show = x.mid(0.4, 2.05), tones = [RUST, CREAM, NAVY];
    const map = x.pic('titles', 640, 9 * 134, (c) => TITLES.forEach((w, i) => { const y = i * 134, t = i % 3; c.fillStyle = tones[t]; c.fillRect(0, y, 640, 134); text(c, w, 320, y + 70, { size: 80, weight: 800, align: 'center', color: t === 1 ? NAVY : CREAM, max: 580 }); }));
    drum.add(x.mesh(x.geo('ends', () => cyl(r * 1.02, LW + 0.16, 48).rotateZ(Math.PI / 2)), x.mat('#223057', { rough: 0.35 })), x.mesh(x.geo('hub', () => cyl(0.34, LW + 0.34, 32).rotateZ(Math.PI / 2)), x.mat(RUST, { rough: 0.3 })), x.mesh(x.geo('rims', () => { const a = cyl(r * 1.12, 0.1, 48).rotateZ(Math.PI / 2), b = a.clone(); a.translate(LW / 2 + 0.06, 0, 0); b.translate(-LW / 2 - 0.06, 0, 0); const q = [a, b].map((k) => k.toNonIndexed()), out = new THREE.BufferGeometry(); for (const w of ['position', 'normal', 'uv']) out.setAttribute(w, new THREE.Float32BufferAttribute([...q[0].attributes[w].array, ...q[1].attributes[w].array], q[0].attributes[w].itemSize)); return out; }), x.mat('#dfe6ff', { rough: 0.25, metal: 0.3 })));
    for (let i = 0; i < n; i++) { const p = new THREE.Group(), f = x.mesh(x.geo(`title${i}`, () => { const q = new THREE.PlaneGeometry(LW - 0.08, side - 0.05), u = q.attributes.uv; for (let k = 0; k < 4; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) / 9); return q; }), x.mat('#ffffff', { map, rough: 0.5 })); p.add(x.mesh(x.geo('plank', () => rbox(LW, side - 0.02, 0.12, 0.03)), x.mat(tones[i % 3], { rough: 0.5 }))); f.position.z = 0.062; p.add(f); const a = (i / n) * TAU; p.position.set(0, Math.sin(a) * (r + 0.02), Math.cos(a) * (r + 0.02)); p.rotation.x = -a; drum.add(p); }
    g.add(drum); g.position.copy(show); g.rotation.order = 'YXZ'; const y0 = 0.05 * s; x.see('show', 300); x.release();
    await x.prop(g, async () => {
      x.tween(200, (k) => g.scale.setScalar(Math.max(0.01, k)), x.ease.back);
      let at = 0; for (const [step, ms] of [[3, 150], [3, 170], [2, 170], [1, 170]]) { const a0 = at; at += step; await x.tween(ms, (k) => { drum.rotation.x = ((a0 + step * k) / n) * TAU; g.rotation.y = y0; }, x.ease.inOut); x.shake(0.1); }
      const a = drum.rotation.x, foot = x.home.clone().lerp(x.ground, 0.47).setY(r + 0.12), end = x.ground.clone().addScaledVector(x.dir, -1.35).setY(r + 0.12), top = x.at(1, 0); top.y += r * 0.55; x.see('foe', 430);
      await x.tween(200, (k) => { g.position.lerpVectors(show, foot, k); g.position.y = show.y + (r + 0.12 - show.y) * k + Math.sin(k * Math.PI) * 0.5; g.rotation.y = y0 + (roll - y0) * k; drum.rotation.x = a - s * k * 1.5; }, x.ease.in); x.dust(foot, 10, 1.2); x.shake(0.35);
      const run = foot.distanceTo(end); await x.tween(270, (k) => { g.position.lerpVectors(foot, end, k); drum.rotation.x = a - s * (1.5 + (run * k) / r); if (k > 0.1) x.spr({ p: g.position.clone().setY(0.2), tile: 'puff', c: '#e9e2d4', s: [0.4, 1], life: 0.35, add: 0, a: 0.5 }); }, x.ease.in);
      x.hit(0, 2); x.shake(0.5); const a2 = drum.rotation.x, over = x.ground.clone().setY(top.y);
      await x.tween(130, (k) => { g.position.lerpVectors(end, over, k); drum.rotation.x = a2 - s * k * 1.5; }, x.ease.out); await x.tween(80, (k) => { g.position.y = over.y - k * r * 0.75; g.scale.setScalar(1 + k * 0.05); }, x.ease.in);
      for (let i = 0; i < x.some(18); i++) x.block({ p: g.position.clone().addScaledVector(ax, x.rnd(-1.3, 1.3)), v: x.sph(5).setY(x.rnd(2, 6)), c: tones[i % 3], s: x.V(x.rnd(0.3, 0.8), 0.24, 0.07), life: x.rnd(0.8, 1.3) }); x.dust(x.ground, 14, 1.3); x.hit(1, 2);
    });
  },
  // a globe of dots turns to the city, its pin drops with the coordinates, and it stands still
  async 'dot-globe'(x) {
    const { THREE } = x, v = eye(x, x.side), R = 1.05, c = v.p(1.7, 1.42, 0.4), total = x.touch ? 900 : 1700, M = new THREE.Matrix4(), dry = [], wet = [], la = 35.68, lo = 139.69;
    const spot = (a, o, r = R) => { const p = (a * Math.PI) / 180, t = (o * Math.PI) / 180; return x.V(Math.sin(t) * Math.cos(p) * r, Math.sin(p) * r, Math.cos(t) * Math.cos(p) * r); };
    for (let i = 0; i < total; i++) { const y = 1 - ((i + 0.5) / total) * 2, a = (Math.asin(y) * 180) / Math.PI, o = (((i * 137.508) % 360) - 180); if (land(a, o)) dry.push([a, o]); else if (i % 4 === 0) wet.push([a, o]); }
    v.see(320, 0.95, 6.1, 1.6, 1.4); const g = new THREE.Group(), pinned = new THREE.Group(), core = x.mesh(x.geo('core', () => ball(R * 0.955, 40)), x.mat(NAVY, { rough: 0.3 })); g.add(core); g.position.copy(c); g.rotation.order = 'XYZ';
    const put = (list, m, key, r) => { const o = x.inst(x.geo(key, () => new THREE.CircleGeometry(r, 7)), m, list.length), D = new THREE.Object3D(); list.forEach(([a, q], i) => { D.position.copy(spot(a, q, R * 0.985)); D.lookAt(spot(a, q, R * 3)); D.updateMatrix(); o.setMatrixAt(i, M.copy(D.matrix)); }); g.add(o); return o; };
    const A = put(dry, x.lit(RUST, 1.25), 'dry', 0.037), B = put(wet, x.lit('#6f8ce0', 0.8), 'wet', 0.017);
    const pin = new THREE.Group(), cone = x.mesh(x.geo('cone', () => new THREE.ConeGeometry(0.13, 0.42, 24).rotateX(Math.PI).translate(0, 0.21, 0)), x.mat('#ffffff', { rough: 0.3 })), head = x.mesh(x.geo('head', () => ball(0.19, 24).translate(0, 0.5, 0)), x.mat('#ff3b5c', { rough: 0.2, glow: 0.3 })); pin.add(cone, head); pinned.add(pin); g.add(pinned); pinned.position.copy(spot(la, lo)); pinned.quaternion.setFromUnitVectors(x.V(0, 1, 0), spot(la, lo, 1)); pin.visible = false;
    const aim = v.yaw + 0.08 - (lo * Math.PI) / 180, s = x.screen({ at: v.p(1.9, 0.42, 1.55), w: 1.75, px: [760, 250], body: RUST, draw(q, W, H, t) { q.fillStyle = NAVY; q.fillRect(0, 0, W, H); const k = ramp(t, 0.02, 0.5), w = (n) => ((1 - k) * 40 + n).toFixed(2); text(q, k < 0.98 ? '. . .' : '東京  Tokyo', 40, 78, { size: 78, weight: 800, color: '#dfe4f2' }); text(q, `${w(la)}° N  ${w(lo)}° E`, 40, 182, { size: 54, mono: true, color: SKY }); } });
    try {
      await x.prop(g, async () => {
        s.open(220); x.release(0); g.rotation.x = 0.22;
        await x.tween(760, (k) => { g.rotation.y = aim - (1 - k) * 7.5; g.scale.setScalar(Math.max(0.01, Math.min(1, k * 1.35))); }, x.ease.out);
        pin.visible = true; await x.tween(170, (k) => { pin.position.y = (1 - k) * 1.6; }, x.ease.in); const tip = pinned.getWorldPosition(x.V());
        x.spr({ p: tip, tile: 'ring', c: '#ffffff', k: 1.4, s: [0.1, 1.5], life: 0.35, add: 0.3 }); x.spr({ p: tip, tile: 'star', c: '#ffd0a0', k: 1.6, s: [0.3, 1, 0], life: 0.3, add: 0.3 }); x.light(tip, RUST, 14); x.A.bob(x.side); x.ring(x.home, x.d.hue, { r: 2.6 });
        x.tween(180, (k) => { pin.scale.set(1 + Math.sin(k * 9) * 0.12 * (1 - k), 1 - Math.sin(k * 9) * 0.18 * (1 - k), 1); }); await x.wait(330);
        const a = x.from(0.55, 0.1); s.close(170); await x.tween(210, (k) => { g.position.lerpVectors(c, a, k); g.scale.setScalar(Math.max(0.01, 1 - k)); }, x.ease.in); x.shock(a, RUST, { r: 1.9 });
      });
    } finally { A.dispose(); B.dispose(); }
  },
};
