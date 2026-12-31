// Ashsong: a drowned village. Nara's three knocks go out over flood water as rings and come up under the foe, a sluice opens
// on a street of small houses, the otter swims the length of the court unseen, and both sit out a sea under the boat.
import { NOISE, OUT } from '../../gfx.js';
import { rbox, cyl, ball, rod, tube, fuse, poly, slab, gearShape, lathe, TAU } from '../../models/kit.js';
import { at } from '../../models/print.js';

const FOAM = '#fff0cf', AQUA = '#7fe3d4', TEAL = '#1f9c9b', GOLD = '#ffc045', OAK = '#8a4431';
// the card's sea: flat bands of teal with cream on every edge
const INKS = 'const vec3 DEEP = vec3(.008, .085, .12), TEAL = vec3(.012, .27, .29), AQUA = vec3(.17, .66, .61), FOAM = vec3(1., .88, .64);';
/** Water that runs along `uv.y` in ribbons: `uK` how far it has come, `uGap` how much of it is missing between them. */
const flow = (/** @type {number} */ n, /** @type {number} */ speed, eave = 9) => ({ transparent: true, side: 2, uniforms: { uTime: { value: 0 }, uK: { value: 1 }, uGap: { value: 0 }, uA: { value: 1 } }, vertexShader: `uniform float uTime; varying vec2 vUv; ${NOISE} void main(){ vUv = uv; vec3 p = position + normal*(vn(vec2(uv.x*14., uv.y*5. - uTime*${speed.toFixed(1)}*1.6)) - .5)*.16; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`, fragmentShader: `uniform float uTime, uK, uGap, uA; varying vec2 vUv; ${NOISE} ${INKS} void main(){ float f = vUv.y - uTime*${speed.toFixed(1)}, n = fbm(vec2(vUv.x*${n.toFixed(1)}, f*1.6)), s = abs(fract(vUv.x*${n.toFixed(1)} + n*1.6) - .5)*2., edge = uK - vUv.y + (n - .45)*.3; float gap = uGap + max(0., vUv.y - ${eave.toFixed(2)})*2.6; if (edge < 0. || s < gap) discard; vec3 c = mix(DEEP, TEAL, step(.3, s)); c = mix(c, AQUA, step(.62, s)); c = mix(c, FOAM, max(step(.86, s)*step(.4, n), 1. - smoothstep(.05, .12, edge))); if (gap > 0.) c = mix(c, FOAM, 1. - smoothstep(gap, gap + .1, s)); gl_FragColor = vec4(c, uA); ${OUT} }` });

/** @type {Record<string, any>} */
export const shaders = {
  // the court under a hand of water: rings that go out from `uC`, a wake drawn behind `uWake`, and nothing yet past `uFront`
  sea: { transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uA: { value: 0 }, uC: { value: 0 }, uWake: { value: -99 }, uFront: { value: 99 }, uR: { value: null }, uS: { value: null } },
    vertexShader: `uniform float uTime, uA, uC, uWake; uniform vec3 uR; uniform vec2 uS; varying vec2 vP; varying float vE, vF; ${NOISE} float hump(float d, float r){ return r < 0. ? 0. : exp(-pow((d - r)/.26, 2.)); }
      void main(){ vec2 q = position.xz, p = q*uS; vP = p; vE = smoothstep(1., .78, length(q) + (vn(p*.9 + 7.) - .5)*.16); float d = distance(p, vec2(uC, 0.)), h = .15 + .05*sin(p.x*2.1 - uTime*3.) + .045*sin(p.y*2.7 + uTime*2.3) + .07*vn(p*1.8 + uTime);
        vF = hump(d, uR.x) + hump(d, uR.y) + hump(d, uR.z); h += vF*.4; float b = uWake - p.x, w = abs(p.y) - max(b, 0.)*.32; float v = b > 0. ? exp(-w*w*16.)*exp(-b*.42) : 0., m = exp(-(b*b*1.6 + p.y*p.y*2.6)); h += v*.34 + m*.55; vF += v*1.1 + m*.8;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p.x, .055 + h*vE*uA, p.y, 1.); }`,
    fragmentShader: `uniform float uTime, uA, uFront; varying vec2 vP; varying float vE, vF; ${NOISE} ${INKS} void main(){ float n = fbm(vP*vec2(.75, 1.25) + vec2(-uTime*.35, uTime*.12)), m = vn(vP*5. + uTime*1.3), e = vE - (1. - uA)*1.1 + (m - .5)*.12, f = uFront - vP.x + (n - .5)*.9; if (e < .06 || f < 0.) discard;
        vec3 c = mix(DEEP, TEAL, smoothstep(.44, .455, n)); c = mix(c, AQUA, smoothstep(.575, .585, n)*.85); c = mix(c, FOAM, smoothstep(.655, .665, n)*.9); c = mix(c, vec3(1., .42, .12), smoothstep(.03, .0, abs(n - .52))*step(.62, m)*.7); c = mix(c, FOAM, smoothstep(.5, .56, vF*.85 + (m - .5)*.3)); c = mix(c, FOAM, max(1. - smoothstep(.12, .17, e), 1. - smoothstep(.16, .26, f))); gl_FragColor = vec4(c, .93); ${OUT} }` },
  // the wall: a breaker with its lip over, painted in stripes that climb it
  wall: { side: 2, uniforms: { uTime: { value: 0 }, uH: { value: 0 } },
    vertexShader: `uniform float uTime, uH; varying vec2 vUv; varying float vY; ${NOISE} void main(){ vUv = uv; float l = abs(uv.x*2. - 1.), k = (.84 + .3*vn(vec2(uv.x*4.5, uTime*1.4)))*(1. - .5*l*l*l); vec3 p = position; vY = p.y; p.x += (vn(vec2(uv.x*3.5 + 9., uTime*1.1)) - .5)*.7*(.4 + p.y*.4) - l*l*.7; p.y *= uH*k; p.x *= .45 + .55*uH; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`,
    fragmentShader: `uniform float uTime, uH; varying vec2 vUv; varying float vY; ${NOISE} ${INKS} void main(){ float n = fbm(vec2(vUv.x*8., vUv.y*3. - uTime*1.5)), s = abs(fract(vUv.x*8. + n*1.9 + vUv.y*1.2) - .5)*2., lip = abs(vUv.y - .66); vec3 c = mix(DEEP, TEAL, step(.34, s)); c = mix(c, AQUA, step(.66, s)); c = mix(c, FOAM, step(.9, s)); c = mix(c*.55, c, smoothstep(.3, 2.3, vY + (vUv.y < .6 ? 1.2 : 0.))); c = mix(c, FOAM, smoothstep(.012, 0., lip - .055 - n*.09)); c = mix(c, FOAM, smoothstep(.012, 0., 1. - vUv.y - .05 - n*.07)); if (vUv.y < .05 + n*.1) discard; gl_FragColor = vec4(c, 1.); ${OUT} }` },
  spout: flow(7, 2.4), pour: flow(12, 1.1, 0.8), jet: flow(9, 2.2), splash: flow(16, 1.8, 0.7),
};

// what the props are painted with: a strip of colours, each darker toward its foot. One picture on one plain surface, which the
// battle has compiled before its first turn; colours kept at the corners would be a new program, and a pause the first time
const PAINTS = ['#8ea3a0', '#a9b8ae', '#d9d3b8', '#2f6f63', '#7a3727', '#e8cf9c', '#5c2a22', '#8a4431', '#7a3a2a', '#3a4a52', '#d8b25a', '#c8442e', '#3a1a17', '#f2d9a6', '#1f7f80', '#7fb7b0', '#ffd27a', '#e9a15a', '#24555e', '#8a2f22', '#2e1512', '#9a5a40', '#ffe08a', '#ff7a59', '#ffb03a', '#e8508c', '#fff0cf'];
function dye(/** @type {any} */ g0, /** @type {string} */ hex, foot = 0.8) {
  const geo = g0.index ? g0.toNonIndexed() : g0, p = geo.attributes.position, uv = geo.attributes.uv, u = (PAINTS.indexOf(hex) + 0.5) / PAINTS.length; let lo = Infinity, hi = -Infinity; for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); }
  // the strip runs from black at 0 to the full colour at 1
  for (let i = 0; i < p.count; i++) uv.setXY(i, u, 0.02 + 0.96 * (foot + ((1 - foot) * (p.getY(i) - lo)) / (hi - lo || 1))); return geo;
}
const painted = (/** @type {any} */ x) => x.mat('#ffffff', { rough: 0.58, map: x.pic('paints', PAINTS.length * 8, 128, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => PAINTS.forEach((h, i) => { for (let y = 0; y < H; y++) { const v = 1 - y / (H - 1), k = v ** 0.4545; c.fillStyle = `rgb(${[1, 3, 5].map((q) => Math.round(parseInt(h.slice(q, q + 2), 16) * k)).join()})`; c.fillRect((i * W) / PAINTS.length, y, W / PAINTS.length, 1); } })) });
const nara = (/** @type {any} */ x) => x.A.sides[x.side].m?.root.getObjectByName('nara')?.userData ?? {};
/** Drops off broken water. */
const spray = (/** @type {any} */ x, /** @type {any} */ p, n = 14, k = 1) => { for (let i = 0; i < x.some(n); i++) { const v = x.sph(x.rnd(1.5, 4) * k); v.y = Math.abs(v.y) * 1.3 + 1.5 * k; x.spr({ p: p.clone().add(x.sph(0.3 * k)), v, tile: i % 4 ? 'glow' : 'bubble', c: x.pick([FOAM, AQUA, FOAM, TEAL]), k: 1, s: [x.rnd(0.12, 0.34) * k, 0.03], life: x.rnd(0.4, 0.8), add: 0, g: 10 }); } };
/** A crown thrown up where something heavy goes through the surface. */
async function crown(/** @type {any} */ x, /** @type {any} */ p, k = 1) {
  const sh = x.shader('splash'), m = new x.THREE.Mesh(x.geo('crown', () => lathe([[0.72, 0], [0.78, 0.35], [0.95, 0.8], [1.3, 1.2], [1.62, 1.32]], 40)), sh); m.position.copy(p).setY(0.05); m.renderOrder = 3; sh.uniforms.uA.value = 1;
  await x.prop(m, async () => { await x.tween(170, (/** @type {number} */ q) => { m.scale.set(k * (0.5 + q * 0.5), k * Math.max(0.02, q), k * (0.5 + q * 0.5)); sh.uniforms.uK.value = q * 1.35; sh.uniforms.uGap.value = 0.12; }, x.ease.out); await x.tween(260, (/** @type {number} */ q) => { sh.uniforms.uGap.value = 0.12 + q * 0.9; m.scale.set(k * (1 + q * 0.35), k * (1 - q * 0.7), k * (1 + q * 0.35)); }, x.ease.in); });
}
/** The flooded court, lying along the line between the two. `sea.at(k)` is how far along it a point `k` of the way is. */
function flood(/** @type {any} */ x) {
  const { THREE } = x, sh = x.shader('sea'), u = sh.uniforms, far = x.home.distanceTo(x.ground), m = new THREE.Mesh(x.geo('sea', () => new THREE.PlaneGeometry(2, 2, x.touch ? 84 : 130, x.touch ? 44 : 64).rotateX(-Math.PI / 2)), sh);
  m.frustumCulled = false; m.renderOrder = 2; m.position.copy(x.mid(0.5, 0)); m.rotation.y = Math.atan2(-x.dir.z, x.dir.x); u.uS.value = new THREE.Vector2(far / 2 + 2.6, 3.3); u.uR.value = x.V(-1, -1, -1); u.uC.value = -far / 2; u.uWake.value = -99; u.uFront.value = 99; u.uA.value = 0;
  return { m, u, far, along: (/** @type {number} */ k) => (k - 0.5) * far };
}
/** The breaker's skin: `u` across it, `v` from its back foot over the lip to its front foot. Forward is +x. */
const breaker = (/** @type {any} */ x) => x.geo('breaker', () => { const { THREE } = x, line = new THREE.CatmullRomCurve3([[-3.4, 0], [-2.3, 0.32], [-1.35, 1.15], [-0.6, 2.05], [0.05, 2.62], [0.7, 2.66], [1.16, 2.22], [1.14, 1.86], [0.72, 2.02], [0.3, 1.6], [0.14, 0.9], [0.36, 0.28], [1.0, 0]].map(([a, b]) => x.V(a, b, 0))), A = 44, B = 46, P = [], U = [], I = []; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const p = line.getPointAt(j / B); P.push(p.x, p.y, (i / A - 0.5) * 5.4); U.push(i / A, j / B); if (i < A && j < B) { const a = i * (B + 1) + j; I.push(a, a + 1, a + B + 1, a + 1, a + B + 2, a + B + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; });
const HOUSES = [['#f2d9a6', '#c8442e', '#1f7f80'], ['#7fb7b0', '#7a3727', '#ffd27a'], ['#e9a15a', '#24555e', '#8a2f22']];
/** A house of the village: plaster, a gable roof with a ridge, a chimney, a door, lit panes on both sides. */
const house = (/** @type {any} */ x, /** @type {number} */ i) => x.geo(`house${i}`, () => { const [wall = '', roof = '', door = ''] = HOUSES[i % 3] ?? [], w = 0.86, h = 0.62 + (i % 2) * 0.24, d = 1.0; return fuse(dye(rbox(w, h, d, 0.03, 2).translate(0, h / 2, 0), wall, 0.75), dye(slab(poly([[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0], [0, 0.52]]), d + 0.2, 0.03, 2, 4).translate(0, h - 0.02, 0), roof, 0.72), dye(rbox(0.09, 0.07, d + 0.26, 0.02, 2).translate(0, h + 0.5, 0), '#2e1512'), dye(rbox(0.15, 0.4, 0.15, 0.02, 2).translate(0.24, h + 0.42, -0.2), '#9a5a40'), ...[1, -1].flatMap((s) => [dye(rbox(0.2, 0.36, 0.04, 0.02, 2).translate(-0.18, 0.18, (s * d) / 2), door), dye(rbox(0.24, 0.22, 0.04, 0.02, 2).translate(0.18, h * 0.55, (s * d) / 2), '#ffe08a'), dye(rbox(0.04, 0.22, 0.3, 0.02, 2).translate((s * w) / 2, h * 0.55, 0.1), '#ffe08a')])); });

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the court floods; Nara knocks three times on the boat, each knock crosses the water as a ring and comes up under the foe
  async 'three-knocks'(x) {
    const { THREE, V } = x, N = x.hits, sea = flood(x), n = nara(x), R = sea.u.uR.value, sh = x.shader('spout'), yaw = Math.atan2(x.dir.x, x.dir.z), top = x.home.clone().setY(2.1);
    const run = { on: true }, clock = (async () => { while (run.on) { sea.u.uTime.value = sh.uniforms.uTime.value = x.time(); await x.wait(16); } })(); Object.assign(sh.uniforms.uK, { value: 1.4 }); sh.uniforms.uGap.value = 0;
    // the call, as she counts it: three strokes over her head
    const call = new THREE.Group(), marks = Array.from({ length: N }, (_, i) => { const m = x.mesh(x.geo('stroke', () => rbox(0.13, 0.52, 0.09, 0.05, 3)), x.mat('#5c2a22', { rough: 0.5 })); m.position.x = (i - (N - 1) / 2) * 0.27; m.rotation.z = -0.12; call.add(m); return m; }); call.position.copy(x.home).addScaledVector(x.dir, 1.05).setY(2.42); call.rotation.y = x.sight(x.side).yaw; call.scale.setScalar(0.001);
    try {
      x.see('me', 300); x.A.signal(x.side, 'charge', 0, 220);
      await x.prop(sea.m, () => x.prop(call, async () => {
        x.tween(260, (/** @type {number} */ k) => call.scale.setScalar(Math.max(0.001, k)), x.ease.back); x.tween(180, (/** @type {number} */ k) => { n.tap = -k; }); await x.tween(300, (/** @type {number} */ k) => { sea.u.uA.value = k; });
        const lands = Array.from({ length: N }, async (_, i) => {
          await x.wait(i * 290); await x.tween(70, (/** @type {number} */ k) => { n.tap = -1 + k * 2; }, x.ease.in);
          x.sparks(top, 8, 0.7); x.shake(0.05); x.spr({ p: top, tile: 'ring', c: GOLD, k: 1.6, s: [0.3, 1.9], life: 0.3, add: 0.4 }); { const m = marks[i]; if (m) { m.material = x.lit(GOLD, 1.3); x.tween(200, (/** @type {number} */ k) => m.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.5)); } } if (i < N - 1) x.wait(60).then(() => x.tween(130, (/** @type {number} */ k) => { n.tap = 1 - k * 2; }));
          if (i === 0) x.see('both', 420); if (i === N - 1) x.wait(170).then(() => x.see('foe', 330));
          // the ring, with the sound standing on it as two arcs
          const arcs = new THREE.Group(); [0.62, 0.92].forEach((r, j) => { const m = x.mesh(x.geo(`arc${j}`, () => new THREE.TorusGeometry(r, 0.045 - j * 0.008, 10, 34, 2.1).rotateZ(Math.PI / 2 - 1.05)), x.lit(j ? FOAM : GOLD, 1.25)); m.position.z = -j * 0.22; arcs.add(m); }); arcs.rotation.y = yaw; const key = ['x', 'y', 'z'][i] ?? 'z';
          await x.prop(arcs, () => x.tween(470, (/** @type {number} */ k) => { const d = 0.9 + k * (sea.far - 1.3); R[key] = d; arcs.position.copy(x.home).addScaledVector(x.dir, d).setY(0.35 + Math.sin(k * Math.PI) * 0.25); arcs.scale.setScalar(0.6 + k * 0.75); if (Math.random() < 0.5) x.spr({ p: arcs.position.clone().setY(0.4).addScaledVector(x.right, x.rnd(-1.2, 1.2)), v: V(0, x.rnd(1, 2.4), 0), tile: 'glow', c: FOAM, s: [0.16, 0.03], life: 0.4, add: 0, g: 7 }); }, x.ease.inOut));
          // the answer, from below
          const last = i === N - 1, a = i * 2.1 + 0.4, p = x.ground.clone().add(V(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5)), col = new THREE.Mesh(x.geo('spout', () => lathe([[0.62, 0], [0.4, 0.22], [0.33, 0.8], [0.36, 1.5], [0.5, 2.05], [0.78, 2.3], [0.9, 2.16]], 30)), sh), big = last ? 1.32 : 0.86 + i * 0.12; x.tween(260, (/** @type {number} */ k) => { R[key] = sea.far - 0.4 + k * 2.4; });
          x.wait(40).then(() => { spray(x, p.clone().setY(1.5 * big), last ? 24 : 11, last ? 1.25 : 0.9); x.shock(x.at(0.45, 0.2), last ? FOAM : AQUA, { r: last ? 2.4 : 1.4, ms: 240 }); x.shake(last ? 0.2 : 0.09); if (last) { x.light(x.at(0.6, 0.6), AQUA, 14); x.kick(x.side, 0.2); } x.hit(i, N); });
          col.position.copy(p); col.renderOrder = 3; await x.prop(col, async () => { await x.tween(130, (/** @type {number} */ k) => col.scale.set(big, big * Math.max(0.02, k), big), x.ease.back); await x.wait(last ? 150 : 90); await x.tween(210, (/** @type {number} */ k) => col.scale.set(big * (1 + k * 0.7), big * (1 - k * 0.98), big * (1 + k * 0.7)), x.ease.in); }); R[key] = -1;
        });
        await Promise.all(lands); x.tween(160, (/** @type {number} */ k) => { n.tap = 1 - k; }); x.tween(200, (/** @type {number} */ k) => call.scale.setScalar(Math.max(0.001, 1 - k)), x.ease.in); await x.tween(240, (/** @type {number} */ k) => { sea.u.uA.value = 1 - k; });
      }));
    } finally { run.on = false; n.tap = 0; await clock; }
  },

  // a sluice stands at the head of a street; its wheel turns, the gate goes up, and the sea takes the street with it
  async floodgate(x) {
    const { THREE, V } = x, sea = flood(x), wall = x.shader('wall'), jet = x.shader('jet'), yaw = Math.atan2(x.dir.x, x.dir.z), wood = painted(x), g = new THREE.Group(), run = { on: true }, G0 = 0.37; g.position.copy(x.mid(G0, 0)); g.rotation.y = yaw;
    const clock = (async () => { while (run.on) { sea.u.uTime.value = wall.uniforms.uTime.value = jet.uniforms.uTime.value = x.time(); await x.wait(16); } })();
    // stone piers, a beam across, a rack up the gate and the wheel that drives it
    g.add(x.mesh(x.geo('piers', () => fuse(...[-1, 1].flatMap((s) => [...Array.from({ length: 5 }, (_, i) => dye(rbox(0.5 - (i % 2) * 0.05, 0.56, 0.8 - (i % 2) * 0.07, 0.06, 2).translate(s * 1.72, 0.28 + i * 0.53, 0), i % 2 ? '#8ea3a0' : '#a9b8ae', 0.85)), dye(rbox(0.62, 0.14, 0.94, 0.05, 2).translate(s * 1.72, 2.74, 0), '#d9d3b8'), dye(rbox(0.52, 0.2, 0.82, 0.05, 2).translate(s * 1.72, 0.3, 0), '#2f6f63')]), dye(rbox(4.0, 0.3, 0.46, 0.05, 2).translate(0, 2.96, 0), '#7a3727'), dye(rbox(4.04, 0.07, 0.5, 0.02, 2).translate(0, 3.12, 0), '#e8cf9c'), ...[-1, 1].map((s) => dye(rod([s * 1.1, 2.9, 0], [s * 1.5, 2.4, 0], 0.07, 8), '#5c2a22')))), wood));
    const gate = x.mesh(x.geo('gate', () => fuse(...Array.from({ length: 7 }, (_, i) => dye(rbox(0.41, 2.45, 0.16, 0.03, 2).translate((i - 3) * 0.42, 1.23, 0), i % 2 ? OAK : '#7a3a2a', 0.6)), ...[0.4, 1.3, 2.25].flatMap((y) => [dye(rbox(2.96, 0.17, 0.24, 0.03, 2).translate(0, y, 0), '#3a4a52'), ...[-1.2, -0.4, 0.4, 1.2].flatMap((u) => [1, -1].map((s) => dye(ball(0.05, 8).translate(u, y, s * 0.12), '#d8b25a')))]), dye(rbox(0.16, 2.5, 0.1, 0.02, 2).translate(0, 3.2, -0.16), '#3a4a52'), ...Array.from({ length: 12 }, (_, i) => dye(rbox(0.22, 0.09, 0.12, 0.02, 1).translate(0, 2.1 + i * 0.2, -0.17), '#d8b25a')))), wood); g.add(gate);
    const wheel = x.mesh(x.geo('winch', () => fuse(dye(new THREE.TorusGeometry(0.62, 0.07, 10, 40), '#c8442e'), ...[0, 1, 2, 3].map((i) => dye(rbox(1.5, 0.07, 0.07, 0.03, 2).rotateZ((i * Math.PI) / 4), '#e8cf9c')), dye(slab(gearShape(14, 0.25, 0.32, 0.06), 0.14, 0.015, 1, 4).translate(0, 0, -0.14), '#d8b25a'), dye(cyl(0.12, 0.3, 18).rotateX(Math.PI / 2), '#3a4a52'))), wood); const w2 = wheel.clone(); wheel.position.set(0, 3.12, 0.4); w2.position.set(0, 3.12, -0.4); g.add(wheel, w2);
    // the street, two poles and a wire
    const street = [[0.52, -1.5, 0], [0.55, 0.2, 1], [0.6, 1.75, 2], [0.68, -0.9, 1], [0.72, 0.85, 0], [0.74, -2.1, 2]].slice(0, x.touch ? 4 : 6).map(([k = 0, s = 0, i = 0], q) => { const m = x.mesh(house(x, i), wood), p = x.mid(k, 0, s); m.position.copy(p); m.rotation.y = yaw + (q % 2 ? 0.35 : -0.3) + q; m.scale.setScalar(0.001); x.add(m); return { m, p, k, s, q, gone: 0 }; });
    const poles = x.mesh(x.geo('poles', () => fuse(...[-0.9, 0.9].flatMap((z) => [dye(rod([-2.45, 0, z], [-2.4, 2.5, z], 0.05, 8), '#3a1a17'), dye(rod([-2.85, 2.2, z], [-1.95, 2.2, z], 0.035, 6), '#3a1a17')]), ...[-2.8, -2.0].map((a) => dye(tube([[a, 2.22, -0.9], [a, 1.85, 0], [a, 2.22, 0.9]], 0.014, 14), '#3a1a17')))), wood); poles.position.copy(x.mid(0.66, 0)); poles.rotation.y = yaw + (x.side === 'player' ? Math.PI : 0); poles.scale.setScalar(0.001);
    const wave = new THREE.Mesh(breaker(x), wall); wave.rotation.y = Math.atan2(-x.dir.z, x.dir.x); wave.frustumCulled = false; wave.visible = false; wall.uniforms.uH.value = 0; Object.assign(jet.uniforms.uK, { value: 0 }); jet.uniforms.uGap.value = 0; jet.uniforms.uA.value = 1; sea.u.uFront.value = -99; sea.u.uA.value = 0;
    // what first comes under the gate: a tongue of water
    const tongue = new THREE.Mesh(x.geo('tongue', () => { const P = new THREE.PlaneGeometry(2.7, 1, 26, 22), a = P.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / 1.35, v = a.getY(i) + 0.5; a.setXYZ(i, u * (1.35 + v * 1.1), 0.07 + (0.34 + 0.22 * (1 - u * u)) * Math.max(0, 1 - v * 0.8) * (1 - Math.abs(u) ** 6 * 0.9), v * 3.1); } P.computeVertexNormals(); return P; }), jet); tongue.position.z = 0.05; tongue.visible = false; g.add(tongue);
    g.position.y = -3.9; const front = x.side === 'player' ? 1 : -1; x.see([x.mid(0.92, 2.5, 6.2 * front), x.mid(0.4, 1.35, 0)], 320);
    try {
      await x.prop(g, () => x.prop(sea.m, () => x.prop(poles, () => x.prop(wave, async () => {
        street.forEach(({ m, q }) => { x.wait(60 + q * 28).then(() => x.tween(220, (/** @type {number} */ k) => m.scale.set(0.8, Math.max(0.001, k * 0.8), 0.8), x.ease.back)); }); x.tween(300, (/** @type {number} */ k) => poles.scale.setScalar(Math.max(0.001, k)), x.ease.back);
        await x.tween(300, (/** @type {number} */ k) => { g.position.y = -3.9 * (1 - k); }, x.ease.out); x.dust(g.position, 12, 1.4); x.shake(0.1); x.release(0.25);
        // the wheel, a crack of water, then all of it
        tongue.visible = true; const lip = () => g.localToWorld(V(x.rnd(-1.2, 1.2), 0.3, 0.3));
        await x.tween(520, (/** @type {number} */ k) => { wheel.rotation.z = -k * 8; w2.rotation.z = -k * 8; gate.position.y = k * 0.75; jet.uniforms.uK.value = k * 1.25; for (let i = 0; i < 2; i++) x.spr({ p: lip(), v: x.dir.clone().multiplyScalar(x.rnd(2, 5)).setY(x.rnd(0.6, 2)), tile: 'glow', c: x.pick([FOAM, AQUA]), s: [0.24, 0.04], life: 0.45, add: 0, g: 8 }); }, x.ease.inOut);
        x.see('both', 460); x.shake(0.16); const from = G0 + 0.03, to = x.miss ? 0.94 : 0.93; wave.visible = true; let foe = false;
        const lift = x.tween(300, (/** @type {number} */ k) => { gate.position.y = 0.75 + k * 1.75; wheel.rotation.z = -8 - k * 7; w2.rotation.z = wheel.rotation.z; }, x.ease.out);
        await x.tween(760, (/** @type {number} */ k) => {
          const q = from + (to - from) * k, front = x.mid(q, 0); wave.position.copy(front); wall.uniforms.uH.value = Math.min(1, k * 2.6) ** 0.7; tongue.visible = k < 0.25; sea.u.uFront.value = sea.along(q) - 0.2; sea.u.uA.value = 1; if (k > 0.55 && !foe) { foe = true; x.see('foe', 360); x.tween(340, (/** @type {number} */ t) => { g.position.y = -4.8 * t; }, x.ease.inOut); }
          for (const h of street) { if (q > h.k - 0.13) h.gone = Math.min(1, h.gone + 0.045); const r = h.gone; if (r > 0) { const c = Math.max(h.k, q - 0.2 - (h.q % 3) * 0.06); h.m.position.copy(x.mid(c, Math.sin(Math.min(1, r * 1.2) * Math.PI) * 1.3 - r * 0.2, h.s * (1 + r * 0.35))); h.m.rotation.x = r * (h.q % 2 ? 1.3 : -0.9); h.m.rotation.z = r * (h.q % 3 - 1) * 1.1; } }
          if (q > 0.5) { const r = Math.min(1, (q - 0.5) * 4.5); poles.rotation.x = r * 1.2; poles.position.y = -r * r * 3; poles.visible = r < 1; }
          for (let i = 0; i < 2; i++) x.spr({ p: x.mid(q + 0.12, 2.35, x.rnd(-2.1, 2.1)), v: x.dir.clone().multiplyScalar(x.rnd(1, 3.4)).setY(x.rnd(0.4, 2.4)), tile: 'glow', c: x.pick([FOAM, FOAM, AQUA]), s: [x.rnd(0.18, 0.4), 0.04], life: 0.5, add: 0, g: 9 });
        }, (/** @type {number} */ t) => t * t * (1.7 - 0.7 * t)); await lift;
        // it breaks
        const c = x.at(0.5, 0.2); spray(x, c, 34, 1.5); spray(x, c.clone().setY(2.4), 18, 1.2); x.shock(c, FOAM, { r: 3 }); x.ring(x.ground, AQUA, { r: 4.4 }); x.light(c, AQUA, 16); x.shake(0.34); x.kick(x.side, 0.3); for (let i = 0; i < x.some(12); i++) x.block({ p: c, v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick([OAK, '#c8442e', '#f2d9a6', '#e8cf9c']), s: V(x.rnd(0.12, 0.5), 0.1, 0.16), life: 1 }); x.hit(0, 1);
        for (const h of street) { const s0 = h.m.scale.x, y0 = h.m.position.y; x.tween(210, (/** @type {number} */ k) => { h.m.scale.setScalar(Math.max(0.001, s0 * (1 - k))); h.m.position.y = y0 - k; }, x.ease.in); } const p0 = wave.position.clone(); await x.tween(420, (/** @type {number} */ k) => { wave.position.copy(p0).addScaledVector(x.dir, k * 1.5); wall.uniforms.uH.value = 1 - k * 0.97; }, x.ease.inOut); wave.visible = false;
        await x.tween(280, (/** @type {number} */ k) => { sea.u.uA.value = 1 - k; });
      }))));
    } finally { run.on = false; for (const { m } of street) x.drop(m); await clock; }
  },

  // the otter goes under at its own end, a wake crosses the court, and it comes up through coral beneath the foe
  async 'reef-dive'(x) {
    const { V } = x, spl = x.shader('splash').uniforms, S = x.A.sides[x.side], pose = S.pose, body = S.m.root, sea = flood(x), run = { on: true }, clock = (async () => { while (run.on) { sea.u.uTime.value = spl.uTime.value = x.time(); await x.wait(16); } })(), reach = x.ground.clone().addScaledVector(x.dir, x.miss ? -0.6 : -1.15);
    /** Put it at a point of the world, pitched nose down by `r`. */
    const put = (/** @type {any} */ p, r = 0) => { pose.position.copy(p).sub(S.root.position); body.rotation.x = r; };
    // coral, waiting under the floor round the foe
    const reef = Array.from({ length: x.touch ? 6 : 9 }, (_, i) => { const m = x.mesh(x.geo(`coral${i % 3}`, () => { const c = ['#ff7a59', '#ffb03a', '#e8508c'][i % 3] ?? '', out = /** @type {any[]} */ ([]), grow = (/** @type {number[]} */ [a = 0, b = 0, d = 0], /** @type {number} */ t, /** @type {number} */ l, /** @type {number} */ r, /** @type {number} */ n) => { const e = [a + Math.sin(t) * l, b + Math.cos(t) * l, d + Math.sin(t * 2.3 + n) * l * 0.35]; out.push(dye(rod([a, b, d], e, r, 8), c, 0.85), dye(ball(r * 1.12, 10).translate(e[0], e[1], e[2]), n ? c : FOAM)); if (n) { grow(e, t - 0.5, l * 0.72, r * 0.74, n - 1); grow(e, t + 0.45, l * 0.72, r * 0.74, n - 1); } }; grow([0, -0.1, 0], 0, 0.5, 0.11, 2); return fuse(out); }), painted(x)), a = (i / (x.touch ? 6 : 9)) * TAU + 0.3, r = 1.15 + (i % 2) * 0.4; m.position.copy(x.ground).add(V(Math.cos(a) * r, 0, Math.sin(a) * r)); m.rotation.set(Math.sin(a) * 0.4, a * 2, -Math.cos(a) * 0.4); m.scale.setScalar(0.001); x.add(m); return { m, k: 0.85 + (i % 3) * 0.25 }; });
    try {
      x.see('both', 260); x.A.signal(x.side, 'charge', 0, 120);
      await x.prop(sea.m, async () => {
        x.tween(200, (/** @type {number} */ k) => { sea.u.uA.value = k; }); S.a.go = 0.8; S.blob.visible = false;
        // over and in
        let wet = false; await x.tween(400, (/** @type {number} */ k) => { const p = x.home.clone().addScaledVector(x.dir, k * 1.5 - 0.2 * (1 - k)); p.y = Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.67) * 1.15 - Math.max(0, k - 0.5) * 9.4; put(p, -0.45 + k * 1.75); if (k > 0.6 && !wet) { wet = true; const q = x.home.clone().addScaledVector(x.dir, 1.5).setY(0.4); spray(x, q, 26, 1.15); crown(x, q, 0.95); x.ring(q, FOAM, { r: 2.6 }); x.shake(0.12); } }, x.ease.linear);
        body.visible = false; let near = false; const s0 = sea.along(0.22), s1 = sea.along(0.86);
        await x.tween(300, (/** @type {number} */ k) => { sea.u.uWake.value = s0 + (s1 - s0) * k; const p = x.mid(0.22 + 0.64 * k, 0.5); for (let i = 0; i < 2; i++) x.spr({ p: p.clone().addScaledVector(x.right, x.rnd(-0.5, 0.5)), v: V(x.rnd(-1, 1), x.rnd(1, 3), x.rnd(-1, 1)), tile: i ? 'bubble' : 'glow', c: x.pick([FOAM, AQUA]), s: [0.24, 0.04], life: 0.45, add: 0, g: 7 }); if (k > 0.35 && !near) { near = true; x.see('foe', 300); } }, x.ease.inOut);
        // up
        reef.forEach(({ m, k }, i) => { x.wait(i * 9).then(() => x.tween(170, (/** @type {number} */ t) => m.scale.setScalar(Math.max(0.001, t * k)), x.ease.back)); }); body.visible = true; S.a.go = 0; S.a.strike = 1; let hit = false;
        await x.tween(190, (/** @type {number} */ k) => { put(reach.clone().setY(-2.6 + k * 3.7), -0.95 + k * 0.25); if (k > 0.62 && !hit) { hit = true; const c = x.at(0.45, 0.2); spray(x, c.clone().setY(0.5), 34, 1.5); crown(x, reach.clone().lerp(x.ground, 0.4), 1.25); x.shock(c, FOAM, { r: 2.6 }); x.ring(x.ground, AQUA, { r: 3.8 }); x.light(c, AQUA, 14); x.shake(0.26); x.kick(x.side, 0.24); x.hit(0, 1); } }, x.ease.out);
        await x.wait(90); sea.u.uWake.value = -99; x.see('both', 420);
        const top = reach.clone().setY(1.1); await x.tween(470, (/** @type {number} */ k) => { const p = top.clone().lerp(x.home, k); p.y = 1.1 * (1 - k) + Math.sin(k * Math.PI) * 1.5; put(p, -0.7 * (1 - k) ** 1.5); S.a.strike = 1 - k; for (const { m, k: q } of reef) m.scale.setScalar(Math.max(0.001, q * (1 - k * 1.3))); }, x.ease.inOut);
        spray(x, x.home.clone().setY(0.3), 16, 0.9); x.ring(x.home, FOAM, { r: 2.4 }); x.shake(0.08); await x.tween(200, (/** @type {number} */ k) => { sea.u.uA.value = 1 - k; });
      });
    } finally { run.on = false; S.blob.visible = body.visible = true; body.rotation.x = 0; pose.position.set(0, 0, 0); pose.scale.setScalar(1); S.a.go = S.a.strike = 0; for (const { m } of reef) x.drop(m); await clock; }
  },

  // the boat's edge comes up, Nara goes under it, strakes drop into a roof over both, and a sea breaks on it and runs off
  async 'take-shelter'(x) {
    const { THREE, V } = x, n = nara(x), sh = x.shader('pour'), g = new THREE.Group(), run = { on: true }, clock = (async () => { while (run.on) { sh.uniforms.uTime.value = x.time(); await x.wait(16); } })(); g.position.copy(x.home); g.rotation.y = Math.atan2(x.dir.x, x.dir.z); n.side = x.side === 'player' ? -1 : 1;
    const SP = 6, LEN = 4.5, W = 1.85, H = 2.62, bend = (/** @type {number} */ v, /** @type {number} */ u, out = 0) => { const a = (v - 0.5) * 2.05, t = Math.sqrt(Math.max(0.02, 1 - Math.abs(u) ** 3 * 0.62)); return [Math.sin(a) * (W + out) * t, (Math.cos(a) * (H + out) + 0.12) * (0.88 + 0.12 * t), (u * LEN) / 2]; };
    const strakes = Array.from({ length: SP }, (_, i) => { const m = x.mesh(x.geo(`strake${i}`, () => { const q = new THREE.BoxGeometry(1, 1, 1, 3, 1, 18), a = q.attributes.position; for (let j = 0; j < a.count; j++) { const [p = 0, y = 0, z = 0] = bend((i + a.getX(j) * 1.0 + 0.5) / SP, a.getZ(j) * 2, a.getY(j) * 0.1 + (i < 3 ? 1 : -1) * a.getX(j) * 0.09); a.setXYZ(j, p, y, z); } q.computeVertexNormals(); return q; }), x.mat('#ffffff', { rough: 0.6, map: x.pic(`grain${i % 2}`, 256, 64, (/** @type {any} */ c) => { c.fillStyle = i % 2 ? '#a5562f' : '#8a4431'; c.fillRect(0, 0, 256, 64); c.strokeStyle = 'rgba(48,18,14,.5)'; c.lineWidth = 2; for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(0, 8 + j * 12); c.bezierCurveTo(80, 2 + j * 13, 170, 16 + j * 11, 256, 8 + j * 12); c.stroke(); } c.fillStyle = '#2f120f'; for (const u of [10, 90, 170, 246]) for (const v of [12, 52]) { c.beginPath(); c.arc(u, v, 4, 0, 7); c.fill(); } }) })); m.visible = false; g.add(m); return m; });
    const ribs = x.mesh(x.geo('ribs', () => fuse([-0.62, 0, 0.62].map((u) => dye(tube(Array.from({ length: 13 }, (_, i) => bend(i / 12, u, -0.1)), 0.06, 30), '#5c2a22', 0.8)))), painted(x)); ribs.scale.set(1, 0.001, 1); g.add(ribs);
    const skin = new THREE.Mesh(x.geo('runoff', () => { const q = new THREE.PlaneGeometry(1, 2, 44, 40), a = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 1.96, w = a.getY(i), k = Math.abs(w), over = Math.max(0, k - 0.82) / 0.18, [p = 0, y = 0, z = 0] = bend(0.5 + Math.sign(w) * Math.min(k, 0.82) * 0.62, u, 0.12); a.setXYZ(i, p + Math.sign(w) * over * 0.22, y - over * over * 0.8, z); uv.setXY(i, a.getZ(i) / LEN + 0.5, k); } q.computeVertexNormals(); return q; }), sh); skin.renderOrder = 3; skin.visible = false; g.add(skin); Object.assign(sh.uniforms.uK, { value: 0 }); sh.uniforms.uGap.value = 0.12; sh.uniforms.uA.value = 0.96;
    // the light she takes under with her
    const lamp = x.mesh(x.geo('lamp', () => fuse(cyl(0.1, 0.04, 14), cyl(0.1, 0.04, 14).translate(0, 0.26, 0), ...[0, 1, 2, 3].map((i) => cyl(0.012, 0.26, 6).translate(Math.cos(i * 1.57) * 0.08, 0.13, Math.sin(i * 1.57) * 0.08)))), x.mat('#3a4a52', { metal: 0.6 })), wick = x.mesh(x.geo('wick', () => at(ball(0.065, 14), 0, 0.13, 0)), x.lit(GOLD, 1.7)); lamp.add(wick); lamp.position.set(n.side * 1.45, 0.02, 1.0); lamp.scale.setScalar(0.001); g.add(lamp);
    try {
      { const [eye, look] = x.side === 'player' ? [V(-0.9, 2.0, 11.2), V(-2.75, 1.5, 2)] : [V(0.4, 2.0, 6.6), V(2.75, 1.5, -2)]; x.see([innerHeight > innerWidth ? look.clone().lerp(eye, 0.72) : eye, look], 300); } x.A.signal(x.side, 'charge', 0.35, 200);
      await x.prop(g, async () => {
        x.tween(400, (/** @type {number} */ k) => { n.duck = k; }, x.ease.inOut); x.wait(230).then(() => x.tween(180, (/** @type {number} */ k) => { lamp.scale.setScalar(Math.max(0.001, k * 1.25)); }, x.ease.back)); await x.tween(260, (/** @type {number} */ k) => { ribs.scale.y = Math.max(0.001, k); }, x.ease.back);
        const order = [0, 5, 1, 4, 2, 3]; await Promise.all(order.map(async (i, q) => { const m = strakes[i]; if (!m) return; await x.wait(q * 48); m.visible = true; const s = i < 3 ? -1 : 1; await x.tween(170, (/** @type {number} */ k) => { m.position.set(s * (1 - k) * 2.2, (1 - k) * 2.6, (1 - k) * (q - 2) * 0.5); m.rotation.z = -s * (1 - k) * 1.3; }, x.ease.in); const p = g.localToWorld(V(...bend((i + 0.5) / SP, 0.3))); x.shake(0.05); for (let j = 0; j < 3; j++) x.block({ p, v: x.sph(2.5).setY(x.rnd(1, 3)), c: x.pick([OAK, '#e8cf9c']), s: V(0.12, 0.04, 0.05), life: 0.6 }); }));
        // the sea comes down on it
        skin.visible = true; const over = x.home.clone().setY(3.1); x.shake(0.16); x.ring(x.home, AQUA, { r: 3.2 }); x.light(over, AQUA, 9); spray(x, over, 26, 1.1);
        await x.tween(420, (/** @type {number} */ k) => { sh.uniforms.uK.value = k * 1.4; const q = x.rnd(0, TAU); x.spr({ p: x.home.clone().add(V(Math.cos(q) * x.rnd(0, 1.6), 5, Math.sin(q) * x.rnd(0, 1.6))), v: V(0, -9, 0), tile: 'spark', c: x.pick([FOAM, AQUA]), k: 1.1, s: [0.4, 0.3], life: 0.22, add: 0, long: 0.6 }); }, x.ease.out);
        for (let i = 0; i < x.some(12); i++) { const q = (i / 12) * TAU; x.spr({ p: x.home.clone().add(V(Math.cos(q) * 2, 0.2, Math.sin(q) * 2)), v: V(Math.cos(q) * 1.6, x.rnd(1, 2.4), Math.sin(q) * 1.6), tile: 'glow', c: x.pick([FOAM, AQUA]), s: [0.3, 0.05], life: 0.5, add: 0, g: 8 }); }
        await x.tween(300, (/** @type {number} */ k) => { sh.uniforms.uGap.value = 0.12 + k * 0.9; }, x.ease.in); skin.visible = false;
        // the roof goes back to the boat; what is left of it is the barrier
        x.A.signal(x.side, 'charge', 0, 260); x.tween(330, (/** @type {number} */ k) => { n.duck = 1 - k; }, x.ease.inOut); x.shock(x.home.clone().setY(1.2), AQUA, { r: 2.4 }); await x.tween(260, (/** @type {number} */ k) => { g.scale.set(1 - k * 0.45, Math.max(0.001, 1 - k * 0.75), 1 - k * 0.45); }, x.ease.in);
      }); await x.wait(80);
    } finally { run.on = false; n.duck = 0; await clock; }
  },
};
