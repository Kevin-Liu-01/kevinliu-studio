// Emberfold: a trail of fire that folds the road. The rig lies down on its wheels and draws a ring round the foe, buckles the
// tarmac under it like paper, runs up through its gears, sends two burning wheels across the court, and draws a curtain of fire down a
// folded road. Nothing here is quicker than a car that weighs something.
import { text } from '../ui.js';
import { cut, plane, beside } from '../parts.js';
import { flower } from '../../models/cast/emberfold.js';
import { NOISE, OUT } from '../../gfx.js';
import { fuse, lathe, rbox, tor, cyl } from '../../models/kit.js';

const FIRE = '#ff7a1f', DEEP = '#ff3d0a', HOT = '#ffd27a', TAR = '#1a1d27', TAU = Math.PI * 2;
const UV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
/** Fire as this place draws it: four flat tones that lick, from the heat at its foot to a dark red tip. `f` is how hot. */
const TONES = 'vec4 tones(float f){ vec3 c = mix(vec3(.72, .05, .01), vec3(1., .22, .02), smoothstep(.10, .15, f)); c = mix(c, vec3(1., .52, .06), smoothstep(.27, .32, f)); c = mix(c, vec3(1., .85, .38), smoothstep(.47, .53, f)); return vec4(c*1.25, smoothstep(.02, .06, f)); }';

/** @type {Record<string, any>} */
export const shaders = {
  // a wall of flame standing on a circle, drawn from `uTail` to `uHead`
  wall: { transparent: true, depthWrite: false, side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uHead: { value: 0 }, uTail: { value: 0 }, uA: { value: 1 }, uRep: { value: 9 } }, vertexShader: `uniform float uTime; varying vec2 vUv; ${NOISE} void main(){ vUv = uv; vec3 p = position; float w = (vn(vec2(uv.x*22., uv.y*3. - uTime*3.)) - .5)*uv.y; p.xz *= 1. + w*.34; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, fragmentShader: `uniform float uTime, uHead, uTail, uA, uRep; varying vec2 vUv; ${NOISE} ${TONES} void main(){ if (vUv.x > uHead || vUv.x < uTail) discard; float d = smoothstep(0., .1, uHead - vUv.x)*.75 + .25, h = vUv.y/d; if (h > 1.) discard; vec2 q = vec2(vUv.x*uRep, vUv.y*1.5 - uTime*2.1); float n = fbm(q)*.75 + fbm(q*2.6 + 7.)*.42; vec4 c = tones((n - .12 - h*.62)*uA - (1. - uA)*.3); if (c.a < .02) discard; gl_FragColor = c; ${OUT} }` },
  // what it leaves on the floor: six petals, white hot, then red, then gone
  brand: { transparent: true, depthWrite: false, side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uA: { value: 0 } }, vertexShader: UV, fragmentShader: `uniform float uTime, uK, uA; varying vec2 vUv; ${NOISE} void main(){ vec2 p = (vUv - .5)*2.; float r = length(p), a = atan(p.y, p.x), n = fbm(p*5. + uTime*.4); float pet = abs(cos(a*3.))*.62 + .1, in1 = smoothstep(.05, -.02, r - pet*uK*.98 + (n - .5)*.12)*smoothstep(.12, .2, r), rim = smoothstep(.05, .0, abs(r - .9*uK)), bud = smoothstep(.17, .13, r); float heat = max(max(in1*(.55 + n*.6), rim), bud)*uA; if (heat < .03) discard; vec3 c = mix(vec3(.55, .04, .0), vec3(1., .4, .05), smoothstep(.1, .5, heat)); c = mix(c, vec3(1., .85, .45), smoothstep(.62, 1., heat)); gl_FragColor = vec4(c*1.15, min(1., heat*1.7)); ${OUT} }` },
  // two lines of burning rubber, hottest where the wheel is
  skid: { transparent: true, depthWrite: false, side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uT: { value: 0 }, uA: { value: 1 } }, vertexShader: UV, fragmentShader: `uniform float uTime, uT, uA; varying vec2 vUv; ${NOISE} void main(){ if (vUv.x > uT) discard; float n = fbm(vec2(vUv.x*34. - uTime*2., vUv.y*4.)), y = abs(vUv.y - .5)*2., tread = smoothstep(.95, .8, y)*(.65 + .35*step(.5, fract(vUv.x*46. + y*.8))), hot = exp(-(uT - vUv.x)*3.2)*uA; float f = tread*hot*(.6 + n*.8); vec3 c = mix(vec3(.05, .03, .03), vec3(1., .26, .02), smoothstep(.08, .35, f)); c = mix(c, vec3(1., .8, .32), smoothstep(.55, .95, f)); float al = tread*max(.55*uA, smoothstep(.05, .3, f)); if (al < .02) discard; gl_FragColor = vec4(c*1.2, al); ${OUT} }` },
  // fire on a running wheel, swept back from the way it goes
  crown: { transparent: true, depthWrite: false, side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uA: { value: 0 }, uRun: { value: 0 } }, vertexShader: UV, fragmentShader: `uniform float uTime, uA, uRun; varying vec2 vUv; ${NOISE} ${TONES} void main(){ vec2 p = (vUv - vec2(.34 + .16*(1. - uRun), .4))*vec2(4.4, 3.4); float back = max(0., p.x), r = length(vec2(p.x < 0. ? p.x : p.x*mix(1., .38, uRun), p.y - back*.12*uRun)), a = atan(p.y, p.x); if (length(p) < .84) discard; float n = fbm(vec2(p.x*1.5 - uTime*7.*max(.3, uRun), p.y*2.6 + sin(uTime*9. + p.x*2.)*.2))*.8 + fbm(vec2(a*3. + uTime*6., r*3. - uTime*5.))*.4; vec4 c = tones((n - .1 - (r - .85)*1.25)*uA - (1. - uA)*.25); if (c.a < .02) discard; gl_FragColor = c; ${OUT} }` },
  // a curtain of flame, hung in pleats along a line, drawn from `uTail` to `uHead`
  curtain: { transparent: true, depthWrite: false, side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uHead: { value: 0 }, uTail: { value: 0 }, uA: { value: 1 }, uK: { value: 1 } }, vertexShader: `uniform float uTime, uK; varying vec2 vUv; varying float vP; ${NOISE} void main(){ vUv = uv; float s = uv.x*46.; vP = sin(s + uTime*3. + uv.y*1.2); float w = vP*.17 + (vn(vec2(uv.x*18. - uTime, uv.y*2. - uTime*2.4)) - .5)*.7*uv.y; vec3 p = position + normal*w; p.y *= uK; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, fragmentShader: `uniform float uTime, uHead, uTail, uA; varying vec2 vUv; varying float vP; ${NOISE} ${TONES} void main(){ if (vUv.x > uHead || vUv.x < uTail) discard; float d = smoothstep(0., .05, uHead - vUv.x)*.8 + .2, h = vUv.y/d; if (h > 1.) discard; vec2 q = vec2(vUv.x*15., vUv.y*1.7 - uTime*1.9); float n = fbm(q)*.8 + fbm(q*2.4 + 5.)*.42, lead = smoothstep(.07, 0., uHead - vUv.x)*.22; vec4 c = tones((n + .06 + lead - h*.66 + vP*.07)*uA - (1. - uA)*.35); if (c.a < .02) discard; c.rgb *= .84 + .22*vP; gl_FragColor = c; ${OUT} }` },
  // the underside of the road
  molten: { side: 2, forceSinglePass: true, uniforms: { uTime: { value: 0 }, uK: { value: 0 } }, vertexShader: UV, fragmentShader: `uniform float uTime, uK; varying vec2 vUv; ${NOISE} void main(){ vec2 p = vUv*vec2(3., 4.); float n = fbm(p + fbm(p*1.7 + uTime*.35)*1.3), v = smoothstep(.16, .0, abs(n - .5)); vec3 c = mix(vec3(.05, .03, .035), vec3(1., .2, .01), v*uK); c = mix(c, vec3(1., .74, .26), smoothstep(.72, 1., v)*uK); gl_FragColor = vec4(c*1.2, 1.); ${OUT} }` },
};

/** The rig itself, to drive: it leaves its place on a path and always comes home. */
function rig(/** @type {any} */ x) {
  const s = x.A.sides[x.side], yaw = s.turn.rotation.y, { pose, turn, root } = s, gap = (/** @type {number} */ a, /** @type {number} */ b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return {
    s, yaw,
    /** Lie down on four wheels (1), or stand (0). */
    async fold(to = 1, ms = 220) { s.a.charge = 0; const z = pose.scale.clone(), p = pose.position.clone(), f = s.a.go; await x.tween(ms, (/** @type {number} */ k) => { s.a.go = f + (to - f) * k; pose.scale.set(z.x + (1 - z.x) * k, z.y + (1 - z.y) * k, z.z + (1 - z.z) * k); pose.position.set(p.x * (1 - k), Math.sin(k * Math.PI) * 0.35, p.z * (1 - k)); }, x.ease.inOut); },
    /** Follow a curve in the world, nose first. */
    async drive(/** @type {any} */ curve, /** @type {number} */ ms, e = x.ease.linear, on = (/** @type {any} */ _p, /** @type {number} */ _k) => {}, from = 0, to = 1) { await x.tween(ms, (/** @type {number} */ k) => { const q = from + (to - from) * k, p = curve.getPointAt(Math.min(1, q)), v = curve.getTangentAt(Math.min(1, q)), want = Math.atan2(v.x, v.z), d = gap(turn.rotation.y, want); turn.rotation.y += d * 0.45; pose.rotation.z = Math.max(-0.16, Math.min(0.16, d * 0.6)); root.position.set(p.x, 0, p.z); on(p, k); }, e); pose.rotation.z = 0; },
    /** Home, and up on its feet, the way it stood. */
    async home(ms = 380) { const p = root.position.clone(), a = turn.rotation.y, d = gap(a, yaw); await x.tween(ms, (/** @type {number} */ k) => { root.position.lerpVectors(p, x.home, k); pose.position.set(0, Math.sin(k * Math.PI) * 0.7, 0); turn.rotation.y = a + d * k; s.a.go = 1 - Math.min(1, k * 1.4); }, x.ease.inOut); },
    /** Whatever happened, as it was. */
    reset() { root.position.copy(x.home); pose.position.set(0, 0, 0); pose.rotation.set(0, 0, 0); pose.scale.setScalar(1); turn.rotation.y = yaw; s.a.go = 0; s.a.strike = 0; s.a.charge = 0; },
  };
}
/** Fire coming off something that passes `p`. */
const burn = (/** @type {any} */ x, /** @type {any} */ p, n = 2, r = 0.3, up = 1.6) => { for (let i = 0; i < n; i++) x.spr({ p: x.V(p.x + x.rnd(-r, r), 0.12 + x.rnd(0, 0.2), p.z + x.rnd(-r, r)), v: x.V(x.rnd(-0.4, 0.4), x.rnd(0.5, 1) * up, x.rnd(-0.4, 0.4)), tile: 'flame', c: x.pick([FIRE, DEEP, HOT]), k: 1.3, s: [x.rnd(0.35, 0.6), 0.05], life: x.rnd(0.25, 0.5), add: 0.25, rot: 0 }); };
/** A strip of floor along a curve, for the marks a wheel leaves. */
function strip(/** @type {any} */ x, /** @type {any} */ curve, w = 0.4, y = 0.05, n = 60) { const P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), v = curve.getTangentAt(i / n), l = Math.hypot(v.x, v.z) || 1, a = (-v.z / l) * w * 0.5, b = (v.x / l) * w * 0.5; P.push(p.x + a, y, p.z + b, p.x - a, y, p.z - b); U.push(i / n, 0, i / n, 1); if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const g = new x.THREE.BufferGeometry(); g.setAttribute('position', new x.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new x.THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
/** A curtain hung on a curve: a ribbon standing on it, `h` high, with the way it faces in its normals. */
function hang(/** @type {any} */ x, /** @type {any} */ curve, h = 2.6, n = 150, m = 8) { const P = [], U = [], A = [], I = []; for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), v = curve.getTangentAt(i / n), l = Math.hypot(v.x, v.z) || 1; for (let j = 0; j <= m; j++) { P.push(p.x, (j / m) * h, p.z); A.push(-v.z / l, 0, v.x / l); U.push(i / n, j / m); if (i < n && j < m) { const o = i * (m + 1) + j; I.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } } } const g = new x.THREE.BufferGeometry(); g.setAttribute('position', new x.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new x.THREE.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new x.THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
const wallOf = (/** @type {any} */ x) => x.mesh(x.geo('wall', () => new x.THREE.CylinderGeometry(1, 1, 1, 72, 8, true).translate(0, 0.5, 0)), x.shader('wall'));
const brandOf = (/** @type {any} */ x) => { const m = x.mesh(x.geo('brand', () => new x.THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), x.shader('brand')); m.position.copy(x.ground).setY(0.06); return m; };
/** A wheel of its own, `r` 0.62, that rolls along +z. */
function wheel(/** @type {any} */ x) {
  const { THREE } = x, g = new THREE.Group(), q = new THREE.Group(), X = Math.PI / 2, r = 0.62, crown = x.mesh(x.geo('crown', () => new THREE.PlaneGeometry(2.75, 2.12).translate(0.44, 0.21, 0).rotateY(X)), x.shader('crown')), crown2 = x.mesh(crown.geometry, crown.material);
  q.add(x.mesh(x.geo('tyre', () => fuse(lathe([[0.38, -0.2], [0.56, -0.2], [0.61, -0.14], [0.61, 0.14], [0.56, 0.2], [0.38, 0.2], [0.38, -0.2]], 40).rotateZ(X), ...Array.from({ length: 16 }, (_, i) => rbox(0.34, 0.07, 0.13, 0.02, 1).translate(0, 0.6, 0).rotateX((i / 16) * TAU)))), x.mat(TAR, { rough: 0.6 })),
    x.mesh(x.geo('rim', () => fuse(cyl(0.39, 0.2, 32).rotateZ(X), ...[-1, 1].flatMap((s) => [tor(0.38, 0.035, 34).rotateY(X).translate(s * 0.19, 0, 0), ...Array.from({ length: 5 }, (_, i) => rbox(0.06, 0.34, 0.11, 0.02, 1).translate(s * 0.13, 0.2, 0).rotateX((i / 5) * TAU))]))), x.mat('#c6d1f2', { metal: 0.7, rough: 0.28 })), x.mesh(x.geo('hub', () => fuse(cyl(0.11, 0.42, 20).rotateZ(X), ...[-1, 1].map((s) => tor(0.29, 0.024, 30).rotateY(X).translate(s * 0.115, 0, 0)))), x.lit(FIRE, 1.5)));
  // the fire sits just outside each wall, so it is there from either side
  crown.position.x = 0.13; crown2.position.x = -0.13; g.add(q, crown, crown2); g.position.y = r; return { g, spin: (/** @type {number} */ k) => { q.rotation.x = k; }, r };
}

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // it folds, drives out and once round the foe; the fire it leaves stands up behind it, and when the ends meet the ring shuts
  async 'burn-loop'(x) {
    const { THREE, V } = x, { P } = plane(x), car = rig(x), wall = wallOf(x), brand = brandOf(x), w = wall.material.uniforms, bu = brand.material.uniforms, R = 1.98, c = x.ground, a0 = Math.atan2(x.home.z - c.z, x.home.x - c.x) + 0.55, on = (/** @type {number} */ a, r = R) => V(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r);
    // it comes in along the circle's edge, so there is no corner where the loop starts
    const out = new THREE.CatmullRomCurve3([x.home.clone(), x.home.clone().lerp(on(a0), 0.55).addScaledVector(x.right, x.side === 'player' ? 0.35 : 0.35), on(a0 - 0.12), on(a0 + 0.12)]), lap = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => on(a0 + 0.12 + (i / 24) * TAU)));
    wall.position.copy(c); wall.scale.set(R, 0.95, R); wall.rotation.y = Math.PI / 2 - (a0 + 0.12) ; wall.scale.x = -R; w.uHead.value = w.uTail.value = 0; w.uA.value = 1; bu.uA.value = 0; bu.uK.value = 0; brand.scale.setScalar(R);
    const clock = () => { w.uTime.value = bu.uTime.value = x.time(); };
    try {
      await car.fold(1, 200); x.dust(x.home, 8, 1); look(x, P(-0.6, 4.1, 7.2), P(0, 0.55, 0.2), 420);
      await car.drive(out, 640, x.ease.in, (p) => burn(x, p, 1));
      await x.prop(wall, () => x.prop(brand, async () => {
        await car.drive(lap, 1240, (/** @type {number} */ k) => k * (1.18 - 0.18 * k), (p, k) => { w.uHead.value = Math.max(0, k - 0.045); clock(); burn(x, p, 1, 0.25); if (Math.random() < 0.4) x.spr({ p: V(p.x, 0.2, p.z), tile: 'puff', c: '#c9b9ae', s: [0.3, 0.9], life: 0.5, add: 0, a: 0.4 }); });
        w.uHead.value = 1.01; x.shake(0.06); x.light(c.clone().setY(1), FIRE, 14); const back = car.home(760);
        // shut: narrower, taller, turning
        const r0 = wall.rotation.y; x.see('foe', 300); await x.tween(300, (/** @type {number} */ k) => { const r = R - (R - 0.95) * k; wall.scale.set(-r, 0.95 + k * 1.95, r); wall.rotation.y = r0 + k * 3; bu.uK.value = k; bu.uA.value = k; clock(); }, x.ease.in);
        const m = x.at(0.5, 0.2); x.shock(m, FIRE, { r: 2.6 }); x.ring(c, DEEP, { r: 3.8 }); x.light(m, FIRE, 18); x.shake(0.14); for (let i = 0; i < x.some(26); i++) { const q = x.rnd(0, TAU); x.spr({ p: V(c.x + Math.cos(q) * 0.9, x.rnd(0.1, 1.6), c.z + Math.sin(q) * 0.9), v: V(Math.cos(q) * x.rnd(0.6, 2.4), x.rnd(1.5, 5), Math.sin(q) * x.rnd(0.6, 2.4)), tile: i % 3 ? 'flame' : 'spark', c: x.pick([FIRE, DEEP, HOT]), k: 1.4, s: [x.rnd(0.35, 0.8), 0.04], life: x.rnd(0.35, 0.7), add: 0.3, rot: 0, drag: 1.4 }); } x.hit(0, 1);
        const r1 = wall.rotation.y; await Promise.all([back, x.tween(480, (/** @type {number} */ k) => { const r = 0.95 + k * 0.5; wall.scale.set(-r, 2.9 + k * 0.7, r); wall.rotation.y = r1 + k * 2.2; w.uA.value = 1 - k; bu.uA.value = 1 - k * k; clock(); }, x.ease.linear)]);
      }));
    } finally { car.reset(); }
  },
  // a line of fire runs out and closes a loop; inside it the road is paper, creased twice, and it shuts on the foe like a book
  async 'ground-fold'(x) {
    const { THREE, V } = x, { yaw } = plane(x), wall = wallOf(x), w = wall.material.uniforms, molten = x.shader('molten'), W = 2.7, H = 1.12, T = 0.13, LEN = [2.55, 1.35, 1.35], root = new THREE.Group();
    const tar = x.mat('#ffffff', { rough: 0.8, map: x.pic('road', 512, 512, (/** @type {any} */ c) => { c.fillStyle = '#343946'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.16)'; c.fillRect((i * 193) % 512, (i * 71 + ((i * i) % 97)) % 512, 4, 4); } c.fillStyle = '#e9edf5'; c.fillRect(0, 34, 512, 15); c.fillRect(0, 463, 512, 15); c.fillStyle = '#ffb52e'; c.fillRect(96, 244, 320, 24); }) }), hot = x.lit(FIRE, 1.35), mats = [hot, hot, tar, molten, hot, hot];
    const slab = (/** @type {number} */ L) => x.mesh(x.geo(`slab${L}`, () => new THREE.BoxGeometry(L - 0.03, T, W).translate(L / 2, 0, 0)), mats), bar = () => x.mesh(x.geo('crease', () => cyl(0.085, W + 0.06, 12).rotateX(Math.PI / 2)), x.lit(HOT, 1.4));
    const floor = slab(H * 2); floor.position.x = -H; root.add(floor); const wings = [0, 1].map((i) => { const g = new THREE.Group(); g.rotation.y = i * Math.PI; root.add(g); return LEN.map((L) => { const p = new THREE.Group(), c = bar(); p.add(slab(L), c); g.add(p); return { p, c, L }; }); });
    /** Lay each wing by its three angles, end to end. */
    const pose = (/** @type {number[]} */ q, heat = 1) => { for (const wing of wings) { let u = H, v = 0; wing.forEach(({ p, c, L }, i) => { const a = q[i] ?? 0; p.position.set(u, v, 0); p.rotation.z = a; c.scale.set(heat, heat, 1); u += Math.cos(a) * L; v += Math.sin(a) * L; }); } };
    root.position.copy(x.ground); root.rotation.y = yaw + 0.24; root.scale.set(1, 1, 0.001); pose([0, 0, 0], 0.001); molten.uniforms.uK.value = 0; const R = 2.0; wall.position.copy(x.ground); wall.scale.set(R, 0.7, R); wall.rotation.y = Math.atan2(-x.dir.x, -x.dir.z); w.uHead.value = w.uTail.value = 0; w.uA.value = 1;
    const clock = () => { w.uTime.value = molten.uniforms.uTime.value = x.time(); }, a = x.home.clone().addScaledVector(x.dir, 1), b = x.ground.clone().addScaledVector(x.dir, -R);
    x.release(0.3); x.shake(0.05); x.dust(a, 8, 1.1); x.see('both', 260);
    let last = 0; await x.tween(230, (/** @type {number} */ k) => { for (; last < k; last += 0.07) burn(x, a.clone().lerp(b, last), 2, 0.12, 2.2); }, x.ease.in);
    await x.prop(wall, () => x.prop(root, async () => {
      x.see('foe', 340); await x.tween(300, (/** @type {number} */ k) => { w.uHead.value = k * 1.01; root.scale.set(1, 1, Math.max(0.001, k)); root.position.y = -0.05 + k * 0.1; clock(); }, x.ease.inOut); x.shake(0.05);
      // the creases light; the road strains, then gives
      await x.tween(150, (/** @type {number} */ k) => { pose([0.03 * k, 0, 0], k); molten.uniforms.uK.value = k; clock(); }, x.ease.out);
      await x.tween(330, (/** @type {number} */ k) => { pose([0.95 * k, 0.5 * k - 1.35 * k, -0.62 * k], 1); clock(); if (Math.random() < 0.6) { const s = x.pick([-1, 1]); x.spr({ p: x.ground.clone().add(V(Math.cos(yaw) * s * H, 0.15, -Math.sin(yaw) * s * H)), v: V(x.rnd(-1, 1), x.rnd(1.5, 3.5), x.rnd(-1, 1)), tile: 'spark', c: x.pick([FIRE, HOT]), k: 1.6, s: [0.25, 0], life: 0.4, g: 6, long: 0.2 }); } x.dust(x.ground, k > 0.4 && Math.random() < 0.25 ? 2 : 0, 1.6); }, x.ease.inOut);
      await x.tween(125, (/** @type {number} */ k) => { pose([0.95 + (1.98 - 0.95) * k, -0.85 - 0.36 * k, -0.62 - 0.28 * k], 1 + k * 0.4); clock(); }, x.ease.in);
      const c = x.at(0.55, 0.3); x.shock(c, FIRE, { r: 2.9 }); x.ring(x.ground, DEEP, { r: 4.4 }); x.ring(x.ground, HOT, { r: 3, ms: 320 }); x.light(c, FIRE, 19); x.shake(0.24); x.dust(x.ground, 16, 1.9, '#cdbfb2'); for (let i = 0; i < x.some(20); i++) x.block({ p: c.clone().add(x.sph(0.6)), v: x.sph(5).setY(x.rnd(2, 7.5)), c: x.pick(['#343946', '#343946', '#23262f', FIRE, '#ffb52e']), s: V(x.rnd(0.16, 0.42), 0.1, x.rnd(0.14, 0.34)), life: 1.1 }); for (let i = 0; i < x.some(18); i++) x.spr({ p: c.clone().setY(2.1), v: x.sph(x.rnd(2, 5)).setY(x.rnd(1, 6)), tile: x.pick(['flame', 'spark']), c: x.pick([FIRE, HOT, DEEP]), k: 1.5, s: [x.rnd(0.3, 0.6), 0], life: x.rnd(0.35, 0.7), add: 0.3, g: 6, rot: 0 }); x.hit(0, 1);
      await x.wait(130); await x.tween(300, (/** @type {number} */ k) => { pose([1.98 * (1 - k), -1.21 * (1 - k), -0.9 * (1 - k)], 1.4 * (1 - k) + 0.001); w.uA.value = 1 - k; clock(); }, x.ease.inOut); x.dust(x.ground, 8, 1.8);
      await x.tween(170, (/** @type {number} */ k) => { root.scale.set(1, 1, Math.max(0.001, 1 - k)); root.position.y = 0.05 - k * 0.1; clock(); }, x.ease.in);
    }));
  },
  // down on its wheels beside a rev counter: three gears, a dip of the needle at each, and up again faster
  async 'gear-shift'(x) {
    const { THREE, V } = x, car = rig(x), { at, yaw } = beside(x, 1.95, 1.62, 0.2), g = new THREE.Group(), A0 = 2.2, SPAN = 4.4, needle = new THREE.Group(), X = Math.PI / 2;
    const face = x.mesh(x.geo('dial', () => new THREE.CircleGeometry(0.98, 56).translate(0, 0, 0.085)), x.mat('#ffffff', { rough: 0.45, emissive: '#ffffff', emissiveIntensity: 0.35, map: x.pic('dial', 640, 640, dial), emissiveMap: x.pic('dial', 640, 640, dial) }));
    g.add(x.mesh(x.geo('can', () => cyl(1.06, 0.16, 56).rotateX(X)), x.mat('#6576ae', { metal: 0.3, rough: 0.3 })), x.mesh(x.geo('bezel', () => tor(1.04, 0.075, 64).translate(0, 0, 0.08)), x.mat('#f0b440', { metal: 0.8, rough: 0.25 })), face, needle); needle.position.z = 0.16; needle.add(x.mesh(x.geo('needle', () => { const s = new THREE.Shape(); s.moveTo(-0.045, -0.06); s.lineTo(0.045, -0.06); s.lineTo(0.012, 0.8); s.lineTo(-0.012, 0.8); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); }), x.lit('#ff5a1a', 1.5)), x.mesh(x.geo('cap', () => cyl(0.12, 0.09, 26).rotateX(X)), x.mat('#f0b440', { metal: 0.8, rough: 0.25 })));
    const gears = [1, 2, 3].map((n) => { const m = cut(x, `gear${n}`, 0.5, 0.5, 192, (/** @type {any} */ c, W, H) => text(c, String(n), W / 2, H * 0.54, { size: 170, weight: 800, align: 'center', color: '#ffffff' }), 1.05); m.position.set(0, -0.5, 0.13); m.visible = n === 1; g.add(m); return m; }), lamps = [0, 1, 2, 3, 4].map((i) => { const on = x.mesh(x.geo('lamp', () => new THREE.SphereGeometry(0.062, 14, 10)), x.lit(i < 2 ? '#35e08a' : i < 4 ? '#ffb52e' : '#ff3b1e', 1.5)), a = 0.5 - i * 0.25; on.position.set(Math.sin(a) * -1.26, Math.cos(a) * 1.26, 0.06); g.add(on); return on; });
    const set = (/** @type {number} */ k) => { needle.rotation.z = A0 - SPAN * k + Math.sin(x.time() * 60) * 0.012 * k; lamps.forEach((m, i) => { m.scale.setScalar(k > 0.42 + i * 0.12 ? 1 : 0.35); }); }; set(0);
    g.position.copy(at); g.rotation.y = yaw; g.scale.setScalar(0.001); const { pose } = car.s, tail = () => x.home.clone().addScaledVector(x.dir, -1.05);
    look(x, x.home.clone().add(V(x.side === 'player' ? 1.9 : -2.1, 1.7, 6.2)), at.clone().lerp(x.home, 0.45).setY(1.4), 300);
    try {
      await x.prop(g, async () => {
        await Promise.all([car.fold(1, 230), x.tween(230, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.001, k)), x.ease.back)]); x.dust(x.home, 8, 1.1);
        for (let i = 0; i < 3; i++) {
          gears.forEach((m, j) => { m.visible = i === j; }); const from = i ? 0.34 : 0.05, kick = 0.1 + i * 0.05;
          await x.tween(330 - i * 45, (/** @type {number} */ k) => { set(from + (0.97 - from) * k); car.s.a.go = 1 + k * 0.7; pose.position.set(x.rnd(-1, 1) * 0.012, x.rnd(0, 1) * 0.018, 0); gears[i]?.scale.setScalar(0.5 * (1 + Math.max(0, 1 - k * 5) * 0.7)); if (Math.random() < 0.75) x.spr({ p: tail().add(V(x.rnd(-0.6, 0.6), 0.1, x.rnd(-0.4, 0.4))), v: x.dir.clone().multiplyScalar(-x.rnd(1, 3)).setY(x.rnd(0.4, 1.1)), tile: 'puff', c: '#efe9e2', s: [0.25, x.rnd(0.7, 1.2)], life: 0.5, add: 0, a: 0.55 }); if (k > 0.5) burn(x, tail(), 1, 0.35, 1.1); }, x.ease.out);
          // the change: the needle drops, the nose comes up, a flame from both pipes
          x.ring(x.home, i === 2 ? '#4fd6ff' : FIRE, { r: 2.2 + i * 0.5, ms: 300 }); for (let j = 0; j < x.some(7); j++) x.spr({ p: tail().setY(0.55), v: x.dir.clone().multiplyScalar(-x.rnd(1, 4)).add(V(x.rnd(-0.4, 0.4), x.rnd(0, 0.9), x.rnd(-0.4, 0.4))), tile: 'flame', c: x.pick([FIRE, HOT]), k: 1.5, s: [0.55, 0.05], life: 0.32, add: 0.3 });
          if (i < 2) await x.tween(75, (/** @type {number} */ k) => { set(0.97 - 0.63 * k); pose.position.set(0, Math.sin(k * Math.PI) * kick, 0); car.s.root.position.copy(x.home).addScaledVector(x.dir, kick * 2.4 * Math.sin(k * Math.PI)); }, x.ease.linear);
        }
        // up on its feet, turning once as it rises
        const y = car.s.turn.rotation.y; x.rise(x.side, true, '#4fd6ff'); x.ring(x.home, '#4fd6ff', { r: 3, ms: 420 }); x.tween(260, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.001, 1 - k)), x.ease.in);
        await x.tween(430, (/** @type {number} */ k) => { car.s.a.go = 1 - Math.min(1, k * 1.5); pose.position.set(0, Math.sin(k * Math.PI) * 0.75, 0); car.s.turn.rotation.y = y + k * TAU; }, x.ease.inOut);
      });
    } finally { car.reset(); }
  },
  // two wheels drop from the shoulders, burn where they stand, then cross at the foe, one from each side
  async 'wheel-rush'(x) {
    const { THREE, V } = x, N = Math.max(1, x.hits), sk = x.shader('skid'), cr = x.shader('crown'), s = x.A.sides[x.side], c = x.ground, side = (/** @type {number} */ i) => (i % 2 ? -1 : 1), all = [0, 1].map((i) => { const q = side(i), a = x.home.clone().addScaledVector(x.right, q * 1.45).addScaledVector(x.dir, 0.5), b = c.clone(), far = c.clone().addScaledVector(x.dir, 2.7).addScaledVector(x.right, -q * 3.0); return { q, a, w: wheel(x), curve: new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).addScaledVector(x.right, q * 1.25), b, far], false, 'centripetal'), turn: 0 }; });
    const marks = all.map(({ curve }) => new THREE.Mesh(strip(x, curve), sk)), shoulder = (/** @type {any} */ o) => x.from(0.75, 0.1).addScaledVector(x.right, o.q * 1.0), aim = (/** @type {any} */ o, /** @type {number} */ k) => { const v = o.curve.getTangentAt(k); o.w.g.rotation.y = Math.atan2(v.x, v.z); };
    cr.uniforms.uA.value = 0; cr.uniforms.uRun.value = 0; sk.uniforms.uT.value = 0; sk.uniforms.uA.value = 1; const clock = () => { cr.uniforms.uTime.value = sk.uniforms.uTime.value = x.time(); }; for (const m of marks) x.add(m); for (const o of all) { o.w.g.scale.setScalar(0.4); o.w.g.position.copy(shoulder(o)); aim(o, 0); x.add(o.w.g); }
    try {
      look(x, x.home.clone().addScaledVector(x.dir, -3.9).add(V(x.side === 'player' ? -1.3 : 0.9, 2.5, x.side === 'player' ? 1.6 : 1.4)), x.home.clone().lerp(c, x.side === 'player' ? 0.55 : 0.2).setY(0.9), 360);
      // out of the wings, down, a bounce
      const from = all.map((o) => o.w.g.position.clone()); s.a.charge = 0; x.release(0.12); await x.tween(260, (/** @type {number} */ k) => { all.forEach((o, i) => { const g = o.w.g; g.position.lerpVectors(from[i], o.a, k); g.position.y = from[i].y + (o.w.r - from[i].y) * k * k; g.scale.setScalar(0.4 + k * 0.6); o.w.spin((o.turn = k * 5)); }); clock(); }, x.ease.linear); for (const o of all) x.dust(o.a, 5, 0.8);
      // held on the spot, spinning, until they catch
      await x.tween(330, (/** @type {number} */ k) => { cr.uniforms.uA.value = Math.min(1, k * 1.3); all.forEach((o) => { o.turn += 0.05 + k * 0.28; o.w.spin(o.turn); o.w.g.position.y = o.w.r + Math.abs(Math.sin(k * 24)) * 0.03; if (Math.random() < 0.7) x.spr({ p: V(o.a.x, 0.12, o.a.z), v: x.dir.clone().multiplyScalar(-x.rnd(1.5, 3.5)).setY(x.rnd(0.3, 1.2)), tile: 'puff', c: '#eee6dd', s: [0.25, x.rnd(0.7, 1.3)], life: 0.5, add: 0, a: 0.5 }); if (k > 0.3 && Math.random() < 0.8) { const q = x.rnd(0.2, 2.9); x.spr({ p: V(o.a.x, o.w.r + Math.sin(q) * o.w.r, o.a.z).addScaledVector(x.dir, Math.cos(q) * o.w.r), v: V(0, x.rnd(0.8, 2), 0).addScaledVector(x.dir, -x.rnd(0.5, 1.5)), tile: 'flame', c: x.pick([FIRE, HOT, DEEP]), k: 1.4, s: [x.rnd(0.35, 0.6), 0.04], life: x.rnd(0.2, 0.34), add: 0.3 }); } if (k > 0.4) x.spr({ p: V(o.a.x, 0.1, o.a.z), v: x.dir.clone().multiplyScalar(-x.rnd(2, 5)).setY(x.rnd(0.6, 2)), tile: 'spark', c: x.pick([FIRE, HOT]), k: 1.6, s: [0.25, 0], life: 0.35, g: 6, long: 0.25 }); }); clock(); }, x.ease.linear);
      x.see('foe', 330); const MS = 1120, AT = 0.6, LAG = 260, lands = Array.from({ length: N }, (_, i) => MS * AT + LAG * i); let done = 0;
      // each crosses the foe at its own moment, throws it a different way, and runs out into the stands' light
      await x.tween(MS + LAG * (N - 1) + 90, (/** @type {number} */ k) => {
        const t = k * (MS + LAG * (N - 1) + 90); clock(); cr.uniforms.uRun.value = Math.min(1, t / 140); sk.uniforms.uT.value = Math.min(1, t / MS) ** 1.15; const was = new THREE.Vector3();
        all.forEach((o, i) => { const u = Math.min(1, Math.max(0, (t - LAG * (i % N)) / MS)), e = u < AT ? (u / AT) ** 1.5 * 0.62 : 0.62 + ((u - AT) / (1 - AT)) * 0.38, p = o.curve.getPointAt(Math.min(0.999, e)), g = o.w.g; was.copy(g.position).setY(0); o.turn += was.distanceTo(p) / o.w.r; g.position.set(p.x, o.w.r + (u > AT ? Math.sin(((u - AT) / (1 - AT)) * Math.PI) * 1.1 : 0), p.z); aim(o, Math.min(0.999, e)); g.rotation.z = o.q * 0.2 * Math.sin(u * Math.PI); o.w.spin(o.turn); g.scale.setScalar(u > 0.86 ? Math.max(0.001, (1 - u) / 0.14) : 1); if (u > 0 && u < 0.95) burn(x, p, 1, 0.15, 1.4); });
        while (done < N && t >= (lands[done] ?? 0)) { const i = done++, q = side(i), m = x.at(0.4 + (i % 2) * 0.12, 0.35).addScaledVector(x.right, q * 0.25), tip = i === N - 1; x.spr({ p: m, tile: 'burst', c: HOT, k: 1.4, s: [0.6, 2.5, 1.7], life: 0.18 }); x.shock(m, FIRE, { r: tip ? 2.4 : 1.5, ms: 240 }); x.sparks(m, 12); for (let j = 0; j < x.some(12); j++) x.spr({ p: m, v: x.right.clone().multiplyScalar(-q * x.rnd(2, 6)).add(x.sph(1.6)).setY(x.rnd(0.5, 4)), tile: 'flame', c: x.pick([FIRE, DEEP, HOT]), k: 1.4, s: [x.rnd(0.3, 0.6), 0.03], life: x.rnd(0.3, 0.55), add: 0.3, drag: 1.5 }); x.light(m, FIRE, 16); x.shake(tip ? 0.16 : 0.08); if (tip) x.ring(c, DEEP, { r: 3.6 }); x.hit(i, N); }
      }, x.ease.linear);
      await x.tween(170, (/** @type {number} */ k) => { sk.uniforms.uA.value = 1 - k; clock(); }, x.ease.linear);
    } finally { for (const o of all) x.drop(o.w.g); for (const m of marks) { x.drop(m); m.geometry.dispose(); } }
  },
  // the road between them comes up in pleats like a folded map; the sword comes down, and two curtains of fire are drawn along its edges,
  // pressing every fold flat and hot as they pass, till they meet behind the foe and close on it
  async firestorm(x) {
    const { THREE, V } = x, { P, r } = plane(x), N = 12, c = x.ground, S0 = 1.15, LEN = 7.046 - S0 + 0.9, step = LEN / N, W = 2.5, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S = V(), O = V(), yaw = Math.atan2(x.dir.x, x.dir.z), C = new THREE.Color(), brand = brandOf(x), bu = brand.material.uniforms;
    const tar = x.mat('#ffffff', { rough: 0.8, map: x.pic('track', 512, 256, (/** @type {any} */ g) => { g.fillStyle = '#343946'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.16)'; g.fillRect((i * 193) % 512, (i * 71 + ((i * i) % 97)) % 256, 4, 4); } g.fillStyle = '#ff7a1f'; g.fillRect(0, 0, 30, 256); g.fillRect(482, 0, 30, 256); g.fillStyle = '#e9edf5'; g.fillRect(40, 0, 10, 256); g.fillRect(462, 0, 10, 256); g.fillStyle = '#ffb52e'; g.fillRect(244, 40, 24, 176); }) });
    const road = x.inst(x.geo('leaf', () => new THREE.BoxGeometry(W, 0.07, 1)), tar, N), seam = x.inst(x.geo('leafseam', () => cyl(0.05, W + 0.06, 8).rotateZ(Math.PI / 2)), x.lit('#ffffff', 1.3), N + 1), shape = new Float32Array(N + 1), heat = new Float32Array(N + 1); let laid = 0;
    /** Lay the leaves between the seams: seam i is at `shape[i]` high, and shines with `heat[i]`. */
    const lay = () => { for (let i = 0; i <= N; i++) { const on = Math.min(1, Math.max(0, laid * (N + 3) - i)), y = 0.05 + (shape[i] ?? 0), z = S0 + i * step; O.copy(x.home).addScaledVector(x.dir, z).setY(y); E.set(0, yaw, 0); Q.setFromEuler(E); const q = Math.max(0.0001, on), v = heat[i] ?? 0; seam.setMatrixAt(i, M.compose(O, Q, S.set(q, q * (0.8 + v * 0.9), q * (0.8 + v * 0.9)))); seam.setColorAt(i, C.setRGB(0.3 + v * 1.1, 0.1 + v * 0.45, 0.03 + v * 0.14)); if (i < N) { const y1 = 0.05 + (shape[i + 1] ?? 0), a = Math.atan2(y1 - y, step); O.copy(x.home).addScaledVector(x.dir, z + step / 2).setY((y + y1) / 2); E.set(-a, yaw, 0); road.setMatrixAt(i, M.compose(O, Q.setFromEuler(E), S.set(q, q, Math.hypot(step, y1 - y) * q))); } } for (const m of [road, seam]) m.instanceMatrix.needsUpdate = true; if (seam.instanceColor) seam.instanceColor.needsUpdate = true; };
    // the two lines the curtains hang on: out from the blade, along the road's edge, and round behind the foe
    const sh = x.shader('curtain'), u = sh.uniforms, drapes = [-1, 1].map((q) => x.mesh(x.geo(`drape${x.side}${q}`, () => { const at = (/** @type {number} */ f, /** @type {number} */ w) => x.home.clone().addScaledVector(x.dir, f).addScaledVector(x.right, q * w); return hang(x, new THREE.CatmullRomCurve3([at(1, 0.35), at(1.9, 1.2), at(4, 1.42), at(5.9, 1.62), at(7.0, 1.72), at(8.1, 1.3), at(8.7, 0)], false, 'centripetal'), 2.7); }), sh));
    const eye = P(0, 1, 8), wide = drapes.map((_, i) => x.right.clone().multiplyScalar(i ? 1 : -1).dot(eye.clone().sub(c)) > 0); drapes.forEach((m, i) => { m.scale.y = wide[i] ? 0.42 : 1; m.renderOrder = wide[i] ? 6 : 4; }); u.uHead.value = u.uTail.value = 0; u.uA.value = 1; u.uK.value = 1; bu.uA.value = 0; bu.uK.value = 0; brand.scale.setScalar(1.9);
    const clock = () => { u.uTime.value = bu.uTime.value = x.time(); }, crest = (/** @type {number} */ i) => (i % 2 ? 0.78 : 0.02); road.castShadow = road.receiveShadow = true; lay();
    await x.prop(road, () => x.prop(seam, () => x.prop(drapes[0], () => x.prop(drapes[1], () => x.prop(brand, async () => {
      x.see([x.mid(0.4, 3.1).addScaledVector(r, x.side === 'player' ? -1.2 : 1.2).add(P(0, 0, 8.4).sub(c)), x.mid(0.46, 0.95)], 420); x.A.signal(x.side, 'charge', 1, 520);
      // laid out flat, then every other seam pulls up
      await x.tween(420, (/** @type {number} */ k) => { laid = k; lay(); }, x.ease.out);
      await x.tween(400, (/** @type {number} */ k) => { for (let i = 1; i < N; i++) { const q = Math.min(1, Math.max(0, k * 1.8 - (i / N) * 0.8)); shape[i] = crest(i) * x.ease.back(q); heat[i] = q * 0.35; } lay(); }, x.ease.linear); x.shake(0.06);
      // down comes the sword
      x.A.signal(x.side, 'charge', 0, 150); x.A.signal(x.side, 'strike', 1, 170); x.light(x.from(0.6, 1.2), FIRE, 18); let n = 0, close = false;
      await x.tween(1080, (/** @type {number} */ k) => {
        clock(); u.uHead.value = k * 1.01; const f = S0 + k * 1.28 * LEN; for (let i = 0; i <= N; i++) { const d = f - (S0 + i * step), hot = d > 0 ? Math.max(0.3, 1 - d * 0.16) : 0.35 + Math.exp(d * 2.2) * 0.5; heat[i] = hot; shape[i] = i % 2 && i < N ? crest(i) * (d > 0 ? Math.max(0, 1 - d * 1.5) : 1 + Math.exp(d * 2.6) * 0.45) : 0.02; } lay();
        if (k > n * 0.045) { n++; const g = Math.min(8, f); for (const q of [-1, 1]) { const p = x.home.clone().addScaledVector(x.dir, g).addScaledVector(x.right, q * 1.45); burn(x, p, 2, 0.25, 2.6); x.spr({ p: p.setY(0.6), v: x.dir.clone().multiplyScalar(x.rnd(1, 3)).setY(x.rnd(1, 4)), tile: 'spark', c: x.pick([FIRE, HOT]), k: 1.6, s: [0.28, 0], life: 0.5, g: 5, long: 0.2 }); } } if (k > 0.55 && !close) { close = true; x.see('foe', 520); }
      }, (/** @type {number} */ k) => k * k * (3 - 2 * k) * 0.55 + k * 0.45);
      x.A.signal(x.side, 'strike', 0, 380);
      // they meet behind it: the whole curtain goes up at once, six petals under it
      const m = x.at(0.5, 0.2); x.hit(0, 1); x.shock(m, FIRE, { r: 3 }); x.ring(c, DEEP, { r: 4.6 }); x.pillar(c, FIRE, { r: 1.2, h: 5, ms: 420 }); x.light(m, FIRE, 24); x.shake(0.26); x.dust(c, 12, 1.8, '#cdbfb2');
      for (let i = 0; i < x.some(30); i++) { const q = x.rnd(0, TAU); x.spr({ p: V(c.x + Math.cos(q) * 1.4, x.rnd(0.1, 1.4), c.z + Math.sin(q) * 1.4), v: V(-Math.cos(q) * x.rnd(0.4, 2), x.rnd(2, 6.5), -Math.sin(q) * x.rnd(0.4, 2)), tile: i % 3 ? 'flame' : 'spark', c: x.pick([FIRE, DEEP, HOT]), k: 1.4, s: [x.rnd(0.4, 0.95), 0.04], life: x.rnd(0.4, 0.8), add: 0.3, rot: 0, drag: 1.2 }); }
      await x.tween(560, (/** @type {number} */ k) => { clock(); u.uK.value = 1 + Math.sin(Math.min(1, k * 1.7) * Math.PI) * 0.55; u.uTail.value = k * k * 0.75; u.uA.value = 1 - k * k; bu.uK.value = Math.min(1, k * 3); bu.uA.value = 1 - k * k; for (let i = 0; i <= N; i++) heat[i] = 0.6 * (1 - k); laid = 1 - Math.max(0, k * 1.6 - 0.6); lay(); }, x.ease.linear);
    })))));
  },
};
/** A shot of its own. An upright screen is held further back than this needs, so it starts nearer there. */
const look = (/** @type {any} */ x, /** @type {any} */ from, /** @type {any} */ to, /** @type {number} */ ms) => x.see([innerHeight > innerWidth ? to.clone().lerp(from, 0.76) : from, to], ms);
/** The rev counter's face: nine marks, the last two red. */
function dial(/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) {
  c.fillStyle = '#10131c'; c.fillRect(0, 0, W, H); const m = W / 2, r = W * 0.43; c.lineWidth = 26; c.strokeStyle = '#e23a14'; const a = (/** @type {number} */ k) => -Math.PI / 2 - 2.2 + 4.4 * k; c.beginPath(); c.arc(m, m, r + 4, a(0.76), a(1)); c.stroke();
  for (let i = 0; i <= 45; i++) { const q = a(i / 45), big = i % 5 === 0; c.strokeStyle = i > 34 ? '#ff8a5a' : '#e9eefb'; c.lineWidth = big ? 10 : 4; c.beginPath(); c.moveTo(m + Math.cos(q) * r, m + Math.sin(q) * r); c.lineTo(m + Math.cos(q) * (r - (big ? 40 : 20)), m + Math.sin(q) * (r - (big ? 40 : 20))); c.stroke(); if (big) text(c, String(i / 5), m + Math.cos(q) * (r - 78), m + Math.sin(q) * (r - 78), { size: 54, weight: 800, align: 'center', color: i > 34 ? '#ff8a5a' : '#ffffff' }); }
  flower(c, m, m - 92, 38); c.strokeStyle = '#59658c'; c.lineWidth = 6; c.beginPath(); c.roundRect(m - 66, m + 92, 132, 140, 22); c.stroke();
}
