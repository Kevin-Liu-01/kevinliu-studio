// the ice theatre under the aurora: a cut crystal as tall as a hill turns and throws its colours up; balls of
// seven materials stand on plinths, and the mountains are drawn again and again by a line of light
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { touch, calm, V } from '../gfx.js';
import { rng, TAU, noise, fbm, sm, paint, flat, scatter, rock, around } from '../land.js';
import { pile, own, people, halos, ribbon, face, polar, beat, confetti, flatRing, tiers } from '../yard.js';

/** @type {any} */
export default {
  name: 'Aurora Shelf',
  sky: { top: '#050823', mid: '#16286a', low: '#35559c', cloud: 0, stars: 1, aurora: 1 }, sun: { at: [-5, 10, 7], sky: [0.3, 0.7, 0.5], c: '#cfe0ff', k: 2.3 }, hemi: ['#8fd8ee', '#4a4f9a', 1.25], fog: ['#2f4f96', 30, 150], exp: 1.06, env: 0.85,
  ground: { a: '#7f9bc0', b: '#a3bcd8', c: '#6883b0', dirt: '#b4cbe2', line: '#e9f6ff', spark: 0.95, worn: 0.5 }, land: { hills: 1, rough: 0, near: 27 },
  air: { n: 240, color: '#ffffff', size: 0.045, drift: [0.4, 0.15], rise: -0.55 }, glow: [0.5, 1.15],
  build: ice,
};
const SNOW = '#dcecff', DEEP = '#22397a', ICE = '#5f97d8', INK = '#141d47', PINK = '#ff5fbd';
const HUE = 'vec3 hue(float h){ return .5 + .5*cos(6.28318*(h + vec3(0., .33, .67))); }';

/** Cut ice: dark where you look into it, a rim that splits into colours, a slow light inside. */
const CUT = { head: HUE, main: `vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float f = pow(1. - max(dot(n, v), 0.), 2.2); vec3 r = reflect(-v, n); float up = r.y*.5 + .5;
  vec3 env = mix(vec3(.07, .13, .38), mix(vec3(.2, .75, .85), vec3(.55, .35, 1.), vn(r.xz*1.7 + uTime*.05)), smoothstep(.45, .95, up)); vec3 deep = mix(vec3(.05, .15, .42), vec3(.3, .62, .95), smoothstep(-1., 5., vW.y*.8 + vn(vW.xz*1.4 + n.xz*2.)*3.));
  c.rgb = mix(deep, env*1.25, .25 + .6*f) + hue(dot(n, v)*1.3 + vW.y*.09 + uTime*.05)*f*.5; vec3 l = normalize(vec3(-.45, .8, .5)); c.rgb += vec3(.85, .95, 1.)*pow(max(dot(r, l), 0.), 30.)*1.1; c.rgb += vec3(.12, .3, .55)*max(dot(n, l), 0.); c.rgb *= 1. + uCheer*.35;` };
/** The crystal: bands of thin-film colour running through its facets, a slow heart of light, a hard shine. */
const CRYSTAL = { head: HUE, main: `vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float f = pow(max(1. - max(dot(n, v), 0.), 0.), 2.); vec3 q = vW - uAt; float x = dot(q, uSide), y = q.y;
  float wob = vn(q.xy*.55 + uTime*.15), bands = smoothstep(.42, .5, fract(y*.21 + x*.12 + wob*.6 + uTime*.03))*.5; float heart = exp(-dot(vec2(x*.5, (y - 7.6)*.34), vec2(x*.5, (y - 7.6)*.34)))*(.8 + .2*sin(uTime*1.3) + uCheer*.8);
  c.rgb = mix(vec3(.03, .04, .2), vec3(.1, .22, .6), smoothstep(0., 13., y)*.6 + bands*.4) + hue(dot(n, uSide)*.45 + y*.05 + wob*.4 + uTime*.04)*(.24 + f*.55) + hue(uTime*.05 + y*.06)*heart*.7;
  vec3 r = reflect(-v, n); c.rgb += vec3(.7, .85, 1.)*pow(max(dot(r, normalize(vec3(-.3, .75, .6))), 0.), 14.)*.7 + mix(vec3(.05, .3, .4), vec3(.4, .2, .7), r.x*.5 + .5)*smoothstep(.1, .8, r.y)*.2; c.a = .96;` };
/** Seven materials, one to a ball. */
const BALLS = { head: `${HUE} float hexd(vec2 p){ p = abs(p); return max(p.x*.866 + p.y*.5, p.y); }`, main: `vec3 n = normalize(vN), v = normalize(cameraPosition - vW), l = normalize(vec3(-.45, .75, .55)), r = reflect(-v, n); float t = uTime, k = mod(vId, 7.), d = max(dot(n, l), 0.), f = pow(1. - max(dot(n, v), 0.), 3.); vec2 u = vec2(atan(n.x, n.z), asin(clamp(n.y, -1., 1.))); vec3 a;
  if (k < .5) { float w = fbm(n.xy*2.6 + n.z*1.7 + t*.16), w2 = fbm(n.yz*3. + w*3. - t*.1); a = mix(vec3(.03, .1, .35), mix(vec3(.1, .8, .95), vec3(1., .3, .7), smoothstep(.4, .75, w2)), smoothstep(.3, .7, w + w2*.3)); a = a*(.45 + d*.8) + pow(max(dot(r, l), 0.), 40.); }
  else if (k < 1.5) { float s = .5 + .5*sin(r.y*9. + r.x*3. + t*.7); a = mix(vec3(.1, .08, .2), vec3(1., .78, .45), smoothstep(.2, .85, r.y*.5 + .5 + s*.18)); a += vec3(1., .8, .5)*pow(max(dot(r, l), 0.), 24.)*1.3; }
  else if (k < 2.5) { float b = floor(d*3.9)/3.; a = mix(vec3(.45, .05, .32), vec3(1., .42, .75), b); a = mix(a, vec3(1.1), step(.965, dot(r, l))); a *= step(.28, dot(n, v)); }
  else if (k < 3.5) { vec2 g = abs(fract(u*vec2(16., 16.)/3.1416) - .5); float e = smoothstep(.42, .49, max(g.x, g.y)); a = vec3(.02, .06, .1) + vec3(.2, 1.1, .85)*e*(.45 + .8*smoothstep(.3, 0., abs(fract(n.y*.5 + .5 - t*.18) - .5))); }
  else if (k < 4.5) a = n*.5 + .5;
  else if (k < 5.5) { a = hue(dot(n, v)*1.6 + n.y*.35 + t*.09)*(.35 + f*1.1) + vec3(.7, .85, 1.)*pow(max(dot(r, l), 0.), 50.)*1.4; }
  else { vec2 g = u*vec2(9., 9.); float h = h21(floor(g)); vec2 q = fract(g) - .5; float s = smoothstep(.02, -.02, length(q) - .12 - .34*(.5 + .5*sin(t*1.6 + n.y*5. + n.x*3.))); a = mix(vec3(.08, .07, .22), mix(vec3(1., .82, .25), vec3(1., .5, .2), h*.6), s)*(.45 + d*.75); }
  c.rgb = a*(1. + uCheer*.4) + vec3(.3, .6, 1.)*f*.35;` };
/** The range: snow and rock, and a line of light that draws its wires, then its slopes, then its paint. */
const RANGE = { head: 'varying float vHi; varying vec2 vGrid;', main: `vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.) n = -n; float s = smoothstep(.35, .75, n.y + (vn(vW.xz*.4) - .5)*.3 + vHi*.012 - .1); vec3 lit = mix(vec3(.12, .17, .38), vec3(.62, .78, 1.), s)*(.38 + .75*max(dot(n, normalize(vec3(-.6, .6, .5))), 0.)); lit += mix(vec3(.05, .5, .4), vec3(.35, .12, .6), .5 + .5*sin(vW.x*.05 + uTime*.1))*s*.28*smoothstep(0., 20., vHi);
  float p = fract(vGrid.x*.5 - uTime*.021), a = smoothstep(0., .012, p)*smoothstep(.19, .178, p); vec2 g = abs(fract(vGrid*vec2(132., 22.)) - .5), w = fwidth(vGrid*vec2(132., 22.)); float e = max(smoothstep(.5 - w.x*1.3, .5, g.x), smoothstep(.5 - w.y*1.3, .5, g.y)); float dg = abs(fract((vGrid.x*132. - vGrid.y*22.)) - .5); e = max(e, smoothstep(.5 - fwidth(vGrid.x*132. - vGrid.y*22.)*1.3, .5, dg)); vec3 wire = vec3(.02, .03, .1) + vec3(.25, .85, 1.1)*e; vec3 nor = n*.5 + .5; vec3 pass = p < .1 ? wire : nor*.75;
  c.rgb = mix(lit, pass, a); c.rgb += vec3(.9, .5, 1.)*(smoothstep(.006, 0., abs(p - .006)) + smoothstep(.004, 0., abs(p - .1)) + smoothstep(.006, 0., abs(p - .184)))*1.2;` };
/** A polished floor: the sky's colours lie in it, and cracks run under it. */
const GLASS = { head: HUE, main: `vec2 q = vW.xz; vec3 v = normalize(vW - cameraPosition); vec2 e = vec2(.08, 0.); float h = vn(q*1.6); vec3 n = normalize(vec3((h - vn((q + e.xy)*1.6))*.18, 1., (h - vn((q + e.yx)*1.6))*.18)); vec3 r = reflect(v, n); vec2 s = r.xz/(abs(r.y) + .25);
  float au = pow(max(0., 1. - abs(fract(s.y*.35 + sin(s.x*.9 + uTime*.12)*.22 + fbm(s*.8 + uTime*.03)*.5) - .5)*2.6), 2.); vec3 sky = mix(vec3(.2, .34, .62), vec3(.03, .05, .2), smoothstep(0., .6, r.y)) + mix(vec3(.1, .95, .65), vec3(.75, .25, 1.), smoothstep(.1, .6, r.y))*au*.55*smoothstep(.02, .2, r.y);
  float cr = min(abs(vn(q*.9 + 4.) - .5), abs(vn(q*2.3 + 9.) - .5)*1.4), crack = smoothstep(.022, .0, cr); float f = pow(clamp(1. - max(dot(-v, n), 0.), 0., 1.), 2.); c.rgb = mix(mix(vec3(.05, .13, .34), vec3(.13, .29, .56), fbm(q*.8)), sky, .3 + .55*f) + vec3(.35, .55, .85)*crack*.3; float frost = smoothstep(.55, .8, fbm(q*1.1 + 20.)); c.rgb = mix(c.rgb, vec3(.55, .7, .92), frost*.45);
  float ring = length(q), an = atan(q.y, q.x); float w = smoothstep(.05, .02, abs(ring - 7.9)); c.rgb += hue(an/6.28318*2. + uTime*.08)*w*(.8 + uCheer);` };

function ice(add, tick) {
  const B = pile(), F = pile(), PI = Math.PI, glowing = [], R = rng(9), d = new THREE.Object3D();
  // the floor: a kerb of snow, polished ice, a bank of snow
  F.ring(6.25, 6.48, 0, TAU, 0, 0.09, SNOW).ring(10.1, 10.5, 0, TAU, 0, 0.12, SNOW);
  add(new THREE.Mesh(flatRing(6.46, 10.12, 0.035, 128), own(GLASS)));
  // the wall: cut blocks of ice with a cap of snow, and the boards
  const w0 = 0.93 * PI, w1 = 2.07 * PI; B.ring(12, 12.4, w0, w1, 0, 1.4, DEEP, { top: SNOW }).ring(11.92, 12.5, w0, w1, 1.4, 1.54, '#b9d2f2', { top: '#f2f8ff' });
  add(ribbon([[11.96, w0, w1, 0.5, 1.3]], ['VERTEX', 'FRAGMENT', 'NOISE', 'NORMAL', 'LIGHT', 'BLOOM'], { back: '#131b45', ink: '#7fb0f0', k: 0.85, speed: 0.4 }));

  // the theatre: steps cut in the ice, a light in every hand that takes its colour from where it is
  const seats = []; for (const [a0, a1, n] of [[0.955 * PI, 1.45 * PI, 5], [1.725 * PI, 2.05 * PI, 4]]) { seats.push(...tiers(B, { a0, a1, r0: 12.9, rows: 7, deep: 0.85, rise: 0.4, y: 1.6, step: '#9dbfe8', riser: '#465a94', stair: SNOW, blocks: n, gap: 0.62, fill: 0.88 })); B.ring(18.9, 19.6, a0, a1, 0, 4.6, '#38488a', { top: SNOW }); for (let i = 0; i < 2; i++) B.ring(12.86, 12.9, a0, a1, 0.3 + i * 0.6, 0.34 + i * 0.6, '#7fd6ff', { faces: 'i', glow: 0.5 }); }
  add(people(seats, { tones: ['#5f78c4', '#c9d6ee', '#8a5fb8', '#4a96b0', '#d07aa8'], dim: 0.55, stick: 'rainbow', haze: '#1f3070', far: 0.34 }));

  // cut ice: ribs that lean over the crowd, clusters between, all one draw
  const K = pile(), shard = (x, y, z, h, r, lean, ry, n = 6) => K.at(x, y, z, ry, 1, () => K.put(new THREE.CylinderGeometry(r * 0.72, r, h * 0.8, n, 1).translate(0, h * 0.4, 0), ICE, 0, 0, 0, { rx: lean }).put(new THREE.ConeGeometry(r * 0.72, h * 0.28, n).translate(0, h * 0.94, 0), SNOW, 0, 0, 0, { rx: lean }));
  const rib = (a, r, h, s = 1) => { const [x, z] = polar(a, r), ry = face(x, z); let p = [0, 0]; const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([Math.pow(u, 2.1) * 5.2 * s, Math.sin(u * 1.45) * h]); } K.at(x, 0, z, ry, 1, () => { K.skin(4, 9, (u, v) => { const i = Math.min(9, Math.round(v * 9)), q = pts[i], w = (1 - v * 0.93) * 0.85 * s, an = u * TAU + PI / 4; return [Math.cos(an) * w, q[1] + Math.sin(an) * w * 0.35 * v, q[0] + Math.sin(an) * w * (1 - v * 0.3)]; }, ICE, { flat: true }); }); p = pts[9]; const c = Math.cos(ry), sn = Math.sin(ry); glowing.push([x + p[0] * sn, p[1], z + p[0] * c, 1.6, '#7fd6ff', 1.2]); };
  for (const a of [0.965, 1.05, 1.135, 1.22, 1.305, 1.39, 1.462]) rib(a * PI, 20.6, 8.6 + noise(a * 20, 1) * 1.6); for (const a of [1.715, 1.8, 1.885, 1.97, 2.045]) rib(a * PI, 20.6, 8.6 + noise(a * 20, 2) * 1.6);
  const bunch = (x, z, s, seed) => { const q = rng(seed); shard(x, -0.3, z, 3.4 * s, 0.62 * s, 0.05, q() * 6); for (let i = 0; i < 6; i++) shard(x, -0.3, z, (1.3 + q() * 1.6) * s, (0.25 + q() * 0.2) * s, 0.35 + q() * 0.4, (i / 6) * TAU + q()); };
  [[-4.5, -24, 1.0], [-3, -31, 1.5], [22.5, -26, 1.6], [-10, -27, 1.6], [-25, -13, 1.7], [-27, -24, 2.2], [26, -13, 1.9], [30, -27, 2.4], [-16, -38, 2.4], [22, -42, 2.6], [-24.5, -1, 1.3], [24, -1.5, 1.2]].forEach(([x, z, s], i) => bunch(x, z, s, 40 + i));

  // the hero: a crystal over its plinth
  const CX = 9.6, CZ = -36, turn = face(CX, CZ, -1.5, 11), side = V(Math.cos(turn), 0, -Math.sin(turn));
  B.drum(8.4, 7.6, 1.2, '#4a6bb0', CX, -0.5, CZ, { n: 24, top: SNOW }).drum(6.6, 6.2, 0.6, '#5f86c8', CX, 0.7, CZ, { n: 24, top: '#eef6ff' }); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; B.box(0.5, 0.22, 0.14, '#8fe0ff', CX + Math.cos(a) * 6.45, 0.9, CZ + Math.sin(a) * 6.45, { ry: -a + PI / 2, glow: 1.4 }); }
  // six-sided, cut to a point at both ends, turning over its plinth
  const MID = 7.1, R6 = 3.5, pg = mergeGeometries([new THREE.ConeGeometry(R6, 4.1, 6, 1, true).translate(0, 3.15, 0), new THREE.CylinderGeometry(R6, R6 * 0.86, 2.2, 6, 1, true), new THREE.ConeGeometry(R6 * 0.86, 3.5, 6, 1, true).rotateX(PI).translate(0, -2.85, 0)]);
  const gem = new THREE.Group(), edge = pile(), rim = (/** @type {number} */ r, /** @type {number} */ y) => Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * TAU) * r, y, Math.cos((i / 6) * TAU) * r]), top6 = rim(R6, 1.1), low6 = rim(R6 * 0.86, -1.1);
  for (let i = 0; i < 6; i++) { const k = (i + 1) % 6; for (const [a, b] of [[top6[i], top6[k]], [low6[i], low6[k]], [top6[i], low6[i]], [top6[i], [0, 5.2, 0]], [low6[i], [0, -4.6, 0]]]) edge.bar(a, b, 0.09, '#cfeaff', { glow: 1.4 }); }
  gem.add(new THREE.Mesh(pg, own(CRYSTAL, { uniforms: { uAt: { value: V(CX, -1.2, CZ) }, uSide: { value: side } }, transparent: true })), edge.mesh()); gem.position.set(CX, MID, CZ); add(gem); tick((t) => { gem.rotation.y = t * (calm.matches ? 0.03 : 0.22); gem.position.y = MID + Math.sin(t * 0.5) * 0.25; });
  // a watch tower at the far left, its lamp on the crystal
  const TX = -23, TZ = -25, th = 11.4, aim = Math.atan2(CX - TX, CZ - TZ);
  B.drum(3.4, 2.7, 1.4, '#4a6bb0', TX, 0, TZ, { n: 8, top: SNOW }).drum(1.9, 1.15, 8.6, '#33508f', TX, 1.4, TZ, { n: 8, top: '#9cc0ee' }); for (let i = 0; i < 4; i++) B.drum(2.0 - i * 0.17, 2.0 - i * 0.17, 0.16, '#8fe0ff', TX, 2.6 + i * 2, TZ, { n: 8, glow: 0.9 });
  B.drum(2.5, 2.5, 0.3, SNOW, TX, 9.8, TZ, { n: 16 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; B.box(0.06, 0.8, 0.06, SNOW, TX + Math.cos(a) * 2.35, 10.1, TZ + Math.sin(a) * 2.35); } B.put(new THREE.TorusGeometry(2.35, 0.05, 5, 32).rotateX(PI / 2), SNOW, TX, 10.9, TZ);
  B.at(TX, th, TZ, aim, 1, () => { B.put(new THREE.CylinderGeometry(1.0, 0.8, 2.6, 18).rotateX(PI / 2), INK, 0, 0, 0.2, { top: '#4a63a8' }).put(new THREE.TorusGeometry(1.02, 0.14, 8, 28), SNOW, 0, 0, 1.5).put(new THREE.CircleGeometry(0.92, 24), '#ffffff', 0, 0, 1.54, { glow: 1.6 }).box(0.4, 1.5, 1, SNOW, -1.05, -1.4, 0).box(0.4, 1.5, 1, SNOW, 1.05, -1.4, 0); }); glowing.push([TX + Math.sin(aim) * 1.7, th, TZ + Math.cos(aim) * 1.7, 6, '#cfe4ff', 0]);
  // light you can see: the crystal's crown, and lamps that sweep over the seats
  const beam = own({ head: HUE, main: 'float e = abs(vUv.x - .5)*2.; float dust = .75 + .5*vn(vec2(vUv.y*46. - uTime*1.1, vUv.x*4. + uTime*.2)); float a = pow(max(0., 1. - e), 1.6); vec3 k = vHue < 0. ? vec3(1.2, 1.25, 1.4) : (.15 + 1.1*hue(vHue)); c = vec4(k*dust, a*vStr*mix(1., 1. - vUv.y, step(0., vHue))*(1. + uCheer*.6));' }, { head: 'attribute float hueA; attribute float strA; varying float vHue; varying float vStr;'.replace(/attribute[^;]*; /g, ''), attrs: 'attribute float hueA; attribute float strA; ', vertex: 'vHue = hueA; vStr = strA;', transparent: true, depthWrite: false, side: THREE.DoubleSide });
  beam.fragmentShader = beam.fragmentShader.replace('varying vec2 vUv;', 'varying float vHue, vStr; varying vec2 vUv;');
  const bp = [], bu = [], bh = [], bs = [], bn = [], bi = [], eye = V(-1, 2.4, 10), strip = (p0, p1, wa, wb, h, str) => { const dir = p1.clone().sub(p0), sideV = dir.clone().cross(p0.clone().lerp(p1, 0.5).sub(eye)).normalize(), o = bp.length / 3; for (const [p, w, y] of [[p0, wa, 0], [p1, wb, 1]]) for (const s of [-1, 1]) { bp.push(p.x + sideV.x * w * s, p.y + sideV.y * w * s, p.z + sideV.z * w * s); bu.push(s / 2 + 0.5, y); bh.push(h); bs.push(str); bn.push(0, 1, 0); } bi.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); };
  // colours thrown up and out of the crystal like a crown
  for (let i = 0; i < 9; i++) { const u = i / 8, a = PI * (0.1 + u * 0.8), o = V(CX, MID + 0.4, CZ); strip(o.clone().addScaledVector(side, Math.cos(a) * 3.2).add(V(0, Math.sin(a) * 3.6, 0)), o.clone().addScaledVector(side, Math.cos(a) * 30).add(V(0, Math.sin(a) * 30, -6)), 0.2, 2.3, u * 0.86, 0.5); }
  const bg = new THREE.BufferGeometry(); for (const [n, a, k] of /** @type {any[]} */ ([['position', bp, 3], ['uv', bu, 2], ['hueA', bh, 1], ['strA', bs, 1], ['normal', bn, 3]])) bg.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); bg.setIndex(bi); const beams = new THREE.Mesh(bg, beam); beams.frustumCulled = false; beams.renderOrder = 3; add(beams);
  const cone = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), sweeps = new THREE.InstancedMesh(cone, own({ head: HUE, main: 'float e = abs(vUv.x - .5)*2.; c = vec4(.2 + hue(vId*.17 + uTime*.05), pow(max(0., 1. - e), 1.5)*(1. - vUv.y)*(.09 + uCheer*.6));' }, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 8); sweeps.frustumCulled = false; sweeps.renderOrder = 3; add(sweeps);
  const SW = [1.0, 1.12, 1.24, 1.36, 1.46, 1.72, 1.85, 1.98].map((a) => { const [x, z] = polar(a * PI, 20.2); B.drum(0.4, 0.3, 0.5, INK, x, 4.6, z, { n: 10, top: '#4a63a8' }).ball(0.26, '#dff4ff', x, 5.15, z, { glow: 0.7 }); return [x, 5.1, z, Math.atan2(x + 1.5, z - 11)]; });

  // seven balls of seven materials: on plinths at the side of the gap, and up behind the seats
  const BP = [[1.472, 14.2, 0.85], [1.528, 18.8, 0.9], [1.965, 19.25, 1], [1.09, 19.25, 1], [1.262, 19.25, 1], [1.43, 19.25, 1], [1.84, 19.25, 1]].map(([a, r, s]) => { const [x, z] = polar(a * PI, r), h = r > 19 ? 5.2 : 1.5; B.drum(s * 0.85, s * 0.6, h, '#4668b0', x, 0, z, { n: 12, top: SNOW }).drum(s * 0.8, s * 0.8, 0.16, SNOW, x, h, z, { n: 16 }); return [x, h + 0.35 + s, z, s]; }), balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 26), own(BALLS), 7); balls.frustumCulled = false; add(balls);

  // the range, and snow over everything near
  const nu = touch ? 80 : 132, nv = 22, range = new THREE.PlaneGeometry(1, 1, nu, nv), rp = range.attributes.position, hi = new Float32Array(rp.count); for (let i = 0; i < rp.count; i++) { const u = rp.getX(i) + 0.5, v = rp.getY(i) + 0.5, a = PI * (0.86 + u * 1.28), ridge = Math.pow(Math.max(0, 1 - Math.abs(v - 0.55) / 0.55), 1.25), n1 = 1 - Math.abs(noise(u * 16 + 3, v * 1.6) * 2 - 1), n2 = 1 - Math.abs(noise(u * 41, v * 6 + 5) * 2 - 1), r = 58 + v * 52, y = -3 + ridge * (8 + n1 * 13 + n2 * 5 + fbm(u * 60, v * 20) * 5) * (0.72 + 0.6 * sm(0.05, 0.16, Math.abs(u - 0.56))); hi[i] = y; rp.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); }
  range.setAttribute('hiA', new THREE.BufferAttribute(hi, 1)); const rm = own(RANGE, { head: 'varying float vHi; varying vec2 vGrid;', attrs: 'attribute float hiA; ', vertex: 'vHi = hiA; vGrid = uv;', side: THREE.DoubleSide }), peaks = new THREE.Mesh(range, rm); add(peaks);
  add(scatter(paint(rock(4), '#6f92cc', '#eef6ff'), flat({ roughness: 0.7 }), touch ? 40 : 90, (i, r) => ({ ...around(21, 44, 2.3)(i, r), s: 0.4 + r() * r() * 2.4, sink: 0.2 }), { shadow: false, seed: 9 }));
  const fir = pile().drum(0.14, 0.1, 0.7, '#2a2f5c', 0, 0, 0, { n: 6 }); for (let i = 0; i < 4; i++) fir.put(new THREE.ConeGeometry(1.05 - i * 0.22, 1.1, 8).translate(0, 0.55, 0), '#24507a', 0, 0.55 + i * 0.62, 0, { top: '#dcecff', ry: i }); add(scatter(fir.geo(), flat({ roughness: 0.9 }), touch ? 34 : 80, (i, r) => { const q = around(27, 58, 2.3)(i, r); return Math.abs(Math.atan2(q.x + 1.5, 11 - q.z) - 0.23) < 0.2 ? null : { ...q, s: 0.8 + r() * 1.2, sink: 0.15 }; }, { shadow: false, seed: 23 }));
  // the way in at the front: low drifts with small lit crystals standing in them; posts where the wall ends
  for (let i = 0; i < (touch ? 26 : 54); i++) { const [x, z] = polar((0.06 + R() * 0.88) * PI, 13.4 + R() * 5.6), s = 0.4 + R() * 0.45; F.ball(s, '#8fb0dc', x, -s * 0.1, z, { s: [1.4, 0.3, 1], ry: R() * 6, top: '#cfe0f6' }); if (i % 3) for (let j = 0; j < 4; j++) F.put(new THREE.ConeGeometry(0.11, 0.6, 5).translate(0, 0.3, 0), '#4a7be0', x + (R() - 0.5) * s, 0, z + (R() - 0.5) * s, { top: ['#a8f4ff', '#ffb6e6', '#d3c2ff'][i % 3], glow: 0.45, rx: (R() - 0.5) * 0.7, rz: (R() - 0.5) * 0.7, s: 0.6 + R() * 0.7 }); }
  for (const a of [w0, w1]) { const [x, z] = polar(a, 12.2); B.box(1, 2.2, 1, DEEP, x, 0, z, { ry: -a, top: ICE }).box(1.16, 0.22, 1.16, '#b9d2f2', x, 2.2, z, { ry: -a, top: '#f2f8ff' }); shard(x, 2.3, z, 1.1, 0.26, 0, a); }
  // drifts along the foot of the wall, icicles under its cap
  for (const [a, b] of [[0.94, 1.18], [1.2, 1.5], [1.52, 1.78], [1.8, 2.06]]) B.skin(26, 4, (u, v) => { const t = PI * (b - (b - a) * u), r = 10.7 + v * 1.4, [x, z] = polar(t, r); return [x, Math.pow(v, 1.4) * (0.3 + noise(t * 5, 2) * 0.35) * Math.sin(u * PI) ** 0.4, z]; }, (_u, v) => (v > 0.5 ? '#eaf4ff' : '#b4cdee'));
  for (let i = 0; i < (touch ? 60 : 150); i++) { const [x, z] = polar(w0 + R() * (w1 - w0), 11.93), h = 0.08 + R() * R() * 0.34; B.put(new THREE.ConeGeometry(0.035, h, 4).rotateX(PI).translate(0, -h / 2, 0), '#a9d4ff', x, 1.42, z); }

  add(new THREE.Mesh(K.geo(), own(CUT)), halos([...glowing, ...seats.filter((_, i) => i % 6 === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.4, '#ffffff', 9])], { k: 0.9, core: 0.4 }), B.mesh({ rough: 0.42 }), F.mesh({ take: true, rough: 0.6 }), confetti([PINK, '#7fe3ff', '#ffe066', '#ffffff', '#9a7bff']));
  tick((time) => {
    const t = beat(time);
    for (let i = 0; i < 7; i++) { const q = BP[i]; d.position.set(q[0], q[1] + Math.sin(t * 0.9 + i * 1.3) * 0.14, q[2]); d.rotation.set(0, t * 0.2 + i, 0); d.scale.setScalar(q[3]); d.updateMatrix(); balls.setMatrixAt(i, d.matrix); } balls.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 8; i++) { const q = SW[i]; d.position.set(q[0], q[1], q[2]); d.rotation.set(0, q[3] + PI, Math.sin(t * 0.4 + i * 1.1) * 0.55, 'YXZ'); d.scale.set(3.4, 17, 1); d.updateMatrix(); sweeps.setMatrixAt(i, d.matrix); } sweeps.instanceMatrix.needsUpdate = true; d.rotation.order = 'XYZ';
  });
}
