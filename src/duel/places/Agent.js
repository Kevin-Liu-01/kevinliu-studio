// the garden at night: a great kind machine sits among the trees with a star in its hands, and small helpers carry work
// from it to the pavilions and back; a pool round the court gives back every lantern
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { touch, V } from '../gfx.js';
import { rng, TAU, noise, heightAt, scatter, rock, paint, flat, around } from '../land.js';
import { pile, own, people, halos, ribbon, way, face, polar, beat, paper, confetti, flatRing, tiers, FONT } from '../yard.js';

/** @type {any} */
export default {
  name: 'The Night Garden',
  sky: { top: '#0f1144', mid: '#3d3a94', low: '#a27cc8', cloud: 0.4, cloudC: '#a58be0', cloudS: '#3a3280', stars: 1, moon: 1 }, sun: { at: [-6, 9, 7], sky: [-0.1, 0.44, -0.89], c: '#e2e2ff', k: 2.5 }, hemi: ['#b3b4f4', '#4d5a80', 1.35], fog: ['#7a64b4', 30, 130], exp: 1.05, env: 0.7,
  ground: { a: '#2c5660', b: '#3d7074', c: '#35506e', dirt: '#6c86a0', mow: 1, worn: 0.5, line: '#e6dcff' }, land: { hills: 0.8, rough: 0, near: 26 },
  grass: { n: 24000, low: '#27405c', high: '#4f6f96', tip: '#a7a6de', tall: 0.45, r0: 19, r1: 40 }, air: { n: 90, color: '#ffe9a0', size: 0.07, drift: [0.12, 0.1], rise: 0.06, blink: 1 }, glow: [0.5, 1.15],
  build: garden,
};
const SHELL = '#d9d2f2', SHADE = '#7f78b8', GOLD = '#e8b45a', STONE = '#6d6a9e', PALE = '#9c98cc', NIGHT = '#27244f';

/** The machine's face: two eyes that look about, blink, and laugh when the crowd is loud. */
const FACE = `vec2 q = (vUv - .5)*vec2(4., 2.1); float glint = smoothstep(.02, .0, abs(q.y - q.x*.35 - .75))*.12; vec3 a = mix(vec3(.02, .02, .07), vec3(.07, .06, .2), vUv.y) + glint;
  vec2 look = vec2(sin(uTime*.35)*.24, sin(uTime*.27 + 1.)*.08); float blink = 1. - smoothstep(.93, .97, sin(uTime*.9))*.95, joy = smoothstep(.12, .4, uCheer);
  for (int i = 0; i < 2; i++) { vec2 e = q - vec2(i == 0 ? -.86 : .86, .05) - look; float o = length(e/vec2(.36, .52*blink + .02)); float eye = smoothstep(1.06, .94, o)*(1. - smoothstep(.32, .26, length(e - vec2(.11, .17)))*.65); float arc = smoothstep(.1, .06, abs(length(e + vec2(0., .22)) - .42))*step(-.16, e.y); float v = mix(eye, arc, joy); a += vec3(1.5, 1.02, .46)*v + vec3(.6, .36, .12)*exp(-o*o*.9)*.35; }
  float m = smoothstep(.05, .03, abs(length(q - vec2(look.x, -.22) - vec2(0., 0.)) - .24))*step(q.y, -.34); a += vec3(1.3, .85, .38)*m; vec2 r = abs(q) - vec2(1.62, .67); float d = length(max(r, 0.)) - .33; if (d > 0.) discard; c.rgb = a;`;
/** Water that gives back the lanterns: the look goes on until it meets the wall they stand on. */
const POOL = `vec2 q = vW.xz; vec3 v = normalize(vW - cameraPosition); float t = uTime; vec2 e = vec2(.05, 0.); float h0 = fbm(q*1.3 + t*.22) + .5*vn(q*4.2 - t*.5), hx = fbm((q + e.xy)*1.3 + t*.22) + .5*vn((q + e.xy)*4.2 - t*.5), hz = fbm((q + e.yx)*1.3 + t*.22) + .5*vn((q + e.yx)*4.2 - t*.5);
  vec3 n = normalize(vec3((h0 - hx)*.75, 1., (h0 - hz)*.75)), r = reflect(v, n); r.y = abs(r.y) + .001; float a = dot(r.xz, r.xz), b = dot(q, r.xz), k = (-b + sqrt(max(b*b - a*(dot(q, q) - 146.4), 0.)))/max(a, 1e-4), up = r.y*k; vec2 at = q + r.xz*k; float an = atan(at.y, at.x);
  vec3 sky = mix(vec3(.3, .2, .5), vec3(.045, .045, .2), smoothstep(.0, .55, r.y)); vec3 wall = vec3(.07, .06, .17); vec3 s = mix(wall, sky, smoothstep(1.15, 1.4, up));
  float cell = abs(fract(an*uN/6.28318) - .5); s += vec3(1.5, .86, .32)*smoothstep(.13, .0, cell)*smoothstep(2.1, 1.7, up)*smoothstep(1., 1.4, up)*step(q.y - 9., at.y*0. + 6.); s += vec3(1.1, .62, .2)*exp(-cell*cell*60.)*exp(-pow(abs(up - 1.6), 2.)*2.)*.35;
  float f = pow(clamp(1. - max(dot(-v, n), 0.), 0., 1.), 3.); c.rgb = mix(vec3(.02, .07, .13), s, .3 + .7*f) + vec3(.8, .85, 1.)*pow(max(dot(r, normalize(vec3(-.1, .44, -.89))), 0.), 220.)*.8;`;
/** A pavilion's screen: one job, ticked off line by line. */
const LIST = `vec2 z = vUv; vec3 a = mix(vec3(.05, .045, .15), vec3(.1, .085, .26), z.y); float row = mod(vId, 4.), T = uTime*.32 + vId*1.7, p = mod(T, 6.); float ti = texture2D(uText, vec2(z.x*1.02 - .01, 1. - (row + (1. - (z.y - .74)/.2))*.25)).r*step(.74, z.y)*step(z.y, .94); a = mix(a, vec3(1.05, .82, .45), ti);
  a = mix(a, vec3(.55, .42, .9), step(abs(z.y - .7), .006)*step(.06, z.x)*step(z.x, .94));
  float y = (.64 - z.y)/.15, i = floor(y); if (i >= 0. && i < 4.) { vec2 f = vec2((z.x - .13)*1.5/.15, fract(y) - .5); float done = smoothstep(i + .8, i + 1., p), r = length(f*vec2(1., 1.)); a = mix(a, mix(vec3(.45, .4, .75), vec3(.35, 1.25, .75), done), smoothstep(.36, .3, r)*max(done, smoothstep(.2, .26, r)));
    float w = .32 + .4*h21(vec2(i, floor(T/6.) + vId)), g = clamp((p - i)*1.25, 0., 1.); a = mix(a, mix(vec3(.72, .68, .98), vec3(.5, .47, .75), done), step(abs(f.y), .17)*step(.24, z.x)*step(z.x, .24 + w*g)); }
  vec2 e = min(z, 1. - z); a = mix(vec3(1., .72, .32), a, step(.014, min(e.x*1.5, e.y))); c.rgb = a*(1. + uCheer*.5);`;

function garden(add, tick) {
  const B = pile(), F = pile(), PI = Math.PI, glowing = [], R = rng(4), d = new THREE.Object3D();
  // round the court: a gold line, paving set like a star chart, a kerb, the pool and its lilies
  F.ring(6.28, 6.46, 0, TAU, 0, 0.08, GOLD).ring(6.46, 9.3, 0, TAU, 0, 0.03, '#4a4a68', { top: '#5a5a78', faces: 't' }).ring(9.3, 9.7, 0, TAU, 0, 0.26, STONE, { top: PALE });
  for (const r of [7.1, 8.5]) F.ring(r, r + 0.04, 0, TAU, 0, 0.036, '#8d86c8', { faces: 't' });
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, l = i % 4 === 0; F.ring(l ? 6.5 : 7.14, l ? 9.28 : 8.5, a, a + (l ? 0.007 : 0.004), 0, 0.036, '#8d86c8', { faces: 't', seg: 1 }); }
  let was = null; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, r = 7.25 + noise(i % 40, 7) * 1.1, [x, z] = polar(a, r); if (was) F.bar([was[0], 0.04, was[1]], [x, 0.04, z], 0.03, '#c9b4ff', { glow: 0.5 }); F.drum(0.09, 0.07, 0.05, '#ffe9b8', x, 0.02, z, { n: 18, glow: 1 }); was = [x, z]; }
  const NL = 30, pool = new THREE.Mesh(flatRing(9.68, 11.95, 0.1, 128), own(POOL, { uniforms: { uN: { value: NL } } })); add(pool);
  F.ring(9.66, 11.98, 0, TAU, 0, 0.04, '#141a38', { faces: 't' });
  const lily = pile().put(new THREE.CircleGeometry(0.42, 14, 0.25, TAU - 0.5).rotateX(-PI / 2), '#3f8f78').put(new THREE.CircleGeometry(0.28, 12, 0.25, TAU - 0.5).rotateX(-PI / 2), '#57a88a', 0.55, 0.005, 0.2); for (let i = 0; i < 7; i++) lily.put(new THREE.SphereGeometry(0.1, 6, 4).scale(0.55, 1.5, 0.3).translate(0, 0.1, 0.09), '#ff9fd4', 0, 0.03, 0, { ry: (i / 7) * TAU, top: '#ffe6f6', glow: 0.35 }); lily.ball(0.05, '#ffe08a', 0, 0.1, 0, { glow: 1.6 });
  const NP = touch ? 16 : 34, lilies = lily.many(NP), LP = Array.from({ length: NP }, () => { const a = R() * TAU, [x, z] = polar(a, 10.1 + R() * 1.4); return [x, z, R() * 6, 0.6 + R() * 0.6]; }); add(lilies);
  // the wall of lanterns: a stone foot, paper boxes, and words on the wall
  const w0 = 0.93 * PI, w1 = 2.07 * PI; B.ring(12, 12.5, 0, TAU, 0, 0.34, STONE, { top: PALE }).ring(12.02, 12.42, w0, w1, 0, 1.2, '#38346e', { top: PALE }).ring(11.94, 12.5, w0, w1, 1.2, 1.3, GOLD, { top: '#f3cf86' });
  for (let i = 0; i < NL; i++) { const a = ((i + 0.5) / NL) * TAU - PI, front = Math.sin(a) > 0.24, y = front ? 0.34 : 1.3, [x, z] = polar(a, 12.2); B.at(x, y, z, face(x, z), front ? 0.7 : 1, () => B.box(0.44, 0.08, 0.44, NIGHT, 0, 0, 0).box(0.34, 0.5, 0.34, '#ffb45e', 0, 0.08, 0, { glow: 1.0, ao: 1, top: '#ffd99a' }).box(0.5, 0.08, 0.5, NIGHT, 0, 0.58, 0).drum(0.26, 0.04, 0.2, NIGHT, 0, 0.66, 0, { n: 4, ry: PI / 4 })); glowing.push([x, y + 0.34, z, front ? 1.3 : 2, '#ff9f4a', 0]); }
  add(ribbon([[11.99, w0, w1, 0.36, 1.08]], ['PLAN', 'SEARCH', 'WRITE', 'CHECK', 'HAND OFF', 'DONE'], { back: '#231f4a', ink: '#b79ae8', k: 0.85, speed: 0.35 }));

  // the way in at the front: stepping stones and beds of flowers that shine; posts where the wall ends
  for (let i = 0; i < 32; i++) { const a = (0.07 + i * 0.0277) * PI, [x, z] = polar(a, 13.7 + noise(i * 2.3, 4) * 1.1); F.drum(0.4 + noise(i, 8) * 0.22, 0.36, 0.07, '#4f5a80', x, 0, z, { n: 11, ry: i, top: '#6d7a9c' }); }
  for (let i = 0; i < (touch ? 70 : 170); i++) { const a = (0.05 + R() * 0.9) * PI, [x, z] = polar(a, 15.4 + R() * 4), h = 0.2 + R() * 0.35, c = ['#ff9fd4', '#c9b4ff', '#ffd98f'][Math.floor(noise(x * 0.4, z * 0.4) * 3)]; F.drum(0.02, 0.015, h, '#3f7f80', x, 0, z, { n: 4 }).ball(0.1, c, x, h + 0.05, z, { s: [1, 0.8, 1], glow: 0.7 }).drum(0.02, 0.24, 0.05, '#3f7f80', x, 0.04, z, { n: 5 }); }
  for (const a of [w0, w1]) { const [x, z] = polar(a, 12.2); B.box(1, 2, 1, '#38346e', x, 0, z, { ry: -a, top: PALE }).box(1.2, 0.14, 1.2, GOLD, x, 2, z, { ry: -a }).ball(0.36, '#ffb45e', x, 2.5, z, { glow: 1 }); }

  // two banks of hedged steps for the crowd, each person with a light
  const seats = [], bank = (a0, a1, blocks) => { seats.push(...tiers(B, { a0, a1, r0: 13, rows: 5, deep: 0.95, rise: 0.46, y: 1.5, step: '#5b588f', riser: '#2f5a5e', stair: PALE, blocks, gap: 0.6, fill: 0.86 })); B.ring(17.8, 18.5, a0, a1, 0, 4.1, '#234a50', { top: '#4f8f86', ao: 0.5 }); for (let i = 0; i < Math.round((a1 - a0) * 9); i++) { const [x, z] = polar(a0 + ((i + 0.5) / Math.round((a1 - a0) * 9)) * (a1 - a0), 18.15); B.ball(0.62, '#2c5f5e', x, 4.4, z, { top: '#69ad9b', ao: 0.6 }); } };
  bank(0.955 * PI, 1.45 * PI, 5); bank(1.725 * PI, 2.05 * PI, 4);
  add(people(seats, { tones: ['#8f86d8', '#c98fc4', '#5f7fc0', '#d8cdea', '#5a9a9a'], dim: 0.55, stick: '#ffb95c', haze: '#2a2860', far: 0.36 }));

  // the hero
  const CX = 9.9, CZ = -37, turn = face(CX, CZ, -1.5, 11), k = 0.7, BY = 0.9;
  const out = (x, y, z, o) => { const c = Math.cos(turn), s = Math.sin(turn); o.position.set(CX + (x * c + z * s) * k, BY + y * k, CZ + (-x * s + z * c) * k); o.rotation.y = turn; o.scale.setScalar(k); return o; };
  const roundBox = (w, h, l, r) => new RoundedBoxGeometry(w, h, l, touch ? 3 : 5, r), limb = (p0, p1, r, hex) => { const a = V(...p0), b = V(...p1), g = new THREE.CapsuleGeometry(r, a.distanceTo(b), 5, 14); B.put(g, hex, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), ao: 0.8, top: SHELL }); };
  B.at(CX, BY, CZ, turn, k, () => {
    B.drum(8.6, 7.8, 1.6, '#4a477c', 0, -1.4, 0.6, { n: 28, top: PALE }).drum(7.2, 6.8, 0.6, STONE, 0, 0.2, 0.6, { n: 28, top: '#b0acd8' }); for (let i = 0; i < 6; i++) B.box(4.4, 0.32, 0.62, PALE, 0, -1.2 + i * 0.32, 10.4 - i * 0.55);
    // legs crossed, the body with a lamp in it, arms that come round to the front
    for (const s of [-1, 1]) { limb([s * 1.8, 1.7, 0.4], [s * 4.3, 1.75, 2.9], 1.05, SHADE); limb([s * 4.1, 1.55, 3.3], [s * 0.6, 1.45, 4.3], 0.85, SHADE); B.ball(1.18, GOLD, s * 4.35, 1.75, 3.05); limb([s * 3.1, 6.9, 0], [s * 4.35, 4.9, 1.5], 0.78, SHADE); limb([s * 4.35, 4.7, 1.7], [s * 2.1, 4.1, 4.1], 0.68, SHADE); B.ball(1.12, SHELL, s * 3.05, 7.0, 0).ball(0.82, GOLD, s * 4.4, 4.75, 1.6).ball(0.95, SHELL, s * 1.25, 3.95, 4.5, { s: [1.15, 0.55, 1] }); for (let f = 0; f < 4; f++) B.ball(0.3, SHELL, s * (0.75 + f * 0.42), 4.45, 5.25 - f * 0.2, { s: [0.8, 1.5, 0.8] }); }
    B.ball(3.15, SHADE, 0, 4.6, 0, { s: [1, 1.12, 0.86], top: SHELL }).put(new THREE.TorusGeometry(2.9, 0.16, 8, 44).rotateX(PI / 2), GOLD, 0, 3.4, 0, { s: [1, 1, 0.87] }).put(new THREE.TorusGeometry(1.15, 0.17, 8, 32), GOLD, 0, 5.6, 2.42, { rx: -0.2 }).ball(0.95, '#ffbf66', 0, 5.6, 2.2, { s: [1, 1, 0.4], glow: 0.8 }).drum(1.35, 1.1, 1.1, SHADE, 0, 7.6, 0, { n: 20 }).put(new THREE.TorusGeometry(1.28, 0.14, 8, 28).rotateX(PI / 2), GOLD, 0, 8.05, 0);
  });
  const head = pile().put(roundBox(5.6, 3.9, 4, 1.45), SHADE, 0, 1.95, 0, { top: '#f1ecff' }).put(roundBox(4.7, 2.7, 0.5, 0.24), GOLD, 0, 1.9, 1.86).put(roundBox(4.36, 2.36, 0.5, 0.22), '#191640', 0, 1.9, 1.96); for (const s of [-1, 1]) head.drum(0.95, 0.8, 0.5, GOLD, s * 2.72, 1.9, 0, { rz: -s * PI / 2, n: 22 }).drum(0.55, 0.45, 0.62, '#ffcf86', s * 2.76, 1.9, 0, { rz: -s * PI / 2, n: 18, glow: 0.8 }); head.drum(0.14, 0.09, 1.3, GOLD, 0, 3.8, 0, { n: 8 }).ball(0.32, '#ffd38a', 0, 5.25, 0, { glow: 2.2 });
  const hg = out(0, 8.2, 0.2, new THREE.Group()), eyes = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.1), own(FACE)); eyes.position.set(0, 1.9, 2.23); hg.add(head.mesh({ rough: 0.35, metal: 0.1, wear: 0.06 }), eyes); add(hg);
  const starShape = (r, w) => { const s = new THREE.Shape(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 2, b = a + PI / 4; if (!i) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); const e = a + PI / 2; s.quadraticCurveTo(Math.cos(b) * w, Math.sin(b) * w, Math.cos(e) * r, Math.sin(e) * r); } return s; };
  const star = out(0, 5.7, 5, pile().put(new THREE.ExtrudeGeometry(starShape(1.5, 0.3), { depth: 0.2, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.22, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -0.1), '#ffd88f', 0, 0, 0, { glow: 1.15 }).mesh()); add(star); glowing.push([star.position.x, star.position.y, star.position.z, 3.4, '#ff9a38', 0]);
  // a wheel of lamps behind its head, turning like a clock
  const wheel = pile().put(new THREE.TorusGeometry(4.6, 0.16, 8, 64), GOLD).put(new THREE.TorusGeometry(3.7, 0.08, 6, 56), GOLD); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; wheel.bar([Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0], [Math.cos(a) * 5.1, Math.sin(a) * 5.1, 0], i % 2 ? 0.1 : 0.17, GOLD).ball(i % 2 ? 0.18 : 0.3, '#ffd58e', Math.cos(a) * 5.15, Math.sin(a) * 5.15, 0, { glow: 1.6 }); }
  const halo = out(0, 9.9, -2.4, wheel.mesh({ rough: 0.35, metal: 0.4 })); halo.rotation.order = 'YXZ'; add(halo);

  // the pavilions, each with its job on a screen
  const sites = [[1.045, 21.5], [1.2, 22], [1.36, 22], [1.79, 21.5], [1.945, 21.5]].map(([a, r]) => [...polar(a * PI, r), a]);
  const words = paper(512, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textBaseline = 'middle'; ['Plan', 'Search', 'Write', 'Check'].forEach((s, i) => g.fillText(s, 28, 68 + i * 128)); });
  const lists = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.3, 2.2), own(LIST, { uniforms: { uText: { value: words } } }), sites.length); lists.frustumCulled = false;
  sites.forEach(([x, z], i) => { const t = face(x, z, 0, 3); B.at(x, 0, z, t, 1, () => {
    B.drum(3.4, 3.1, 4.1, '#3d3a72', 0, 0, 0, { n: 8, top: PALE }).drum(3.3, 3.3, 0.18, GOLD, 0, 4.1, 0, { n: 8 });
    for (let j = 0; j < 8; j++) { const a = ((j + 0.5) / 8) * TAU, px = Math.cos(a) * 2.7, pz = Math.sin(a) * 2.7; B.drum(0.13, 0.11, 3, SHELL, px, 4.2, pz, { n: 8 }).ball(0.2, '#ffc06a', Math.cos(a) * 3.35, 6.85, Math.sin(a) * 3.35, { s: [1, 1.3, 1], glow: 1.1 }); }
    B.skin(32, 7, (u, v) => { const a = -u * TAU, up = Math.pow(v, 1.7), r = 3.7 * (1 - v) + 0.12, flare = 1 + 0.09 * Math.pow(Math.abs(Math.cos(u * 8 * PI)), 6) * (1 - v); return [Math.cos(a) * r * flare, 7.1 + up * 2.6 + (flare - 1) * 2.2, Math.sin(a) * r * flare]; }, (u, v) => (Math.abs((u * 8) % 1 - 0.5) > 0.46 || v < 0.1 ? GOLD : v > 0.6 ? '#5f58b0' : '#4b4594'), { under: '#8a6a86', lit: 0.4 }).drum(0.16, 0.02, 1.1, GOLD, 0, 9.6, 0, { n: 8 }).ball(0.24, '#ffd58e', 0, 10, 0, { glow: 1.4 }).ball(0.4, '#ffc878', 0, 6.7, 0, { glow: 1.3 });
  }); d.position.set(x + Math.sin(t) * 2.75, 5.55, z + Math.cos(t) * 2.75); d.rotation.set(0, t, 0); d.updateMatrix(); lists.setMatrixAt(i, d.matrix); }); add(lists);

  // the helpers and the ways they fly: from its hands to every pavilion and home again
  const bot = pile().ball(0.42, SHADE, 0, 0, 0, { s: [1.1, 0.95, 1], top: '#ffffff' }).ball(0.33, '#1a1744', 0, 0.02, 0.18, { s: [1.05, 0.72, 0.9] }).put(new THREE.TorusGeometry(0.46, 0.05, 6, 20).rotateX(PI / 2), GOLD, 0, -0.06, 0).drum(0.03, 0.02, 0.24, GOLD, 0, 0.38, 0, { n: 6 }).ball(0.07, '#ffd38a', 0, 0.66, 0, { glow: 2 }).box(0.34, 0.26, 0.34, '#ffbf66', 0, -0.82, 0, { glow: 0.9 }).bar([-0.2, -0.3, 0], [-0.12, -0.6, 0], 0.04, GOLD).bar([0.2, -0.3, 0], [0.12, -0.6, 0], 0.04, GOLD); for (const s of [-1, 1]) bot.ball(0.075, '#9ff0ff', s * 0.14, 0.05, 0.46, { s: [0.8, 1.2, 0.5], glow: 2.2 }).ball(0.16, SHELL, s * 0.5, 0.05, 0, { s: [0.4, 1.1, 0.7] });
  const top = (i, y = 10.8) => [sites[i][0], y, sites[i][1]], NB = touch ? 9 : 18, bots = bot.many(NB, { rough: 0.35 });
  const lanes = [way([[CX - 5.4, 5.6, CZ + 5], [1.5, 8.4, -29], [-5, 8.6, -25], top(2, 10.6), [-13, 9.8, -16], top(1, 10.9), [-20, 9.4, -9], top(0, 10.6), [-26, 13, -10], [-20, 14.5, -24], [-4, 12.2, -35]], { n: 240 }), way([[CX + 5.6, 5.6, CZ + 4], [18.5, 8.6, -27], top(3, 10.6), [21, 9.2, -10], top(4, 10.6), [27, 12.5, -9], [24, 13.6, -24], [20, 10.4, -34]], { n: 200 })]; add(bots);
  const trail = own('float p = fract(vUv.x*uK - uTime*.35), g = smoothstep(.55, 1., p); c = vec4(mix(vec3(.62, .5, 1.), vec3(1.2, .86, .42), g)*(.6 + g + uCheer), (.12 + .6*g)*smoothstep(0., .5, abs(dot(normalize(vN), normalize(cameraPosition - vW)))));', { uniforms: { uK: { value: 9 } }, transparent: true, depthWrite: false }); for (const l of lanes) add(new THREE.Mesh(new THREE.TubeGeometry(l.curve, touch ? 100 : 180, 0.045, 5, true), trail));

  // an armillary sphere at the far left: rings inside rings
  const GX = -22, GZ = -25, rings = []; B.drum(3.4, 2.6, 1.2, STONE, GX, 0, GZ, { n: 20, top: PALE }).drum(1.2, 0.5, 4.2, SHADE, GX, 1.2, GZ, { n: 16 }).put(new THREE.TorusGeometry(5.1, 0.2, 8, 40, PI), GOLD, GX, 9.6, GZ, { rz: PI, ry: 0.4 });
  for (const [r, n] of [[4.6, 0], [3.7, 12], [2.8, 8]]) { const g = pile().put(new THREE.TorusGeometry(r, 0.17, 8, 56), GOLD).put(new THREE.TorusGeometry(r - 0.28, 0.05, 5, 48), PALE); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.ball(0.17, '#ffd58e', Math.cos(a) * r, Math.sin(a) * r, 0.1, { glow: 1.4 }); } if (r < 3) g.ball(1, '#8fc0ff', 0, 0, 0, { glow: 0.75, top: '#e6dcff' }).drum(0.07, 0.07, 5.4, GOLD, 0, -2.7, 0, { n: 6 }); const m = g.mesh({ rough: 0.3, metal: 0.45 }); m.position.set(GX, 9.6, GZ); rings.push(m); add(m); }
  glowing.push([GX, 9.6, GZ, 7, '#8f9cff', 0]);

  // strings of lights from post to post, over the hedges
  const posts = [0.985, 1.11, 1.235, 1.36, 1.475, 1.7, 1.81, 1.92, 2.03].map((a) => { const [x, z] = polar(a * PI, 18.9); B.drum(0.12, 0.08, 7.2, SHADE, x, 0, z, { n: 8 }).ball(0.2, GOLD, x, 7.3, z); return [x, 7.1, z]; });
  for (let i = 1; i < posts.length; i++) { if (i === 5) continue; const a = posts[i - 1], b = posts[i], n = 12, sag = 1.35; let last = null; for (let j = 0; j <= n; j++) { const u = j / n, p = [a[0] + (b[0] - a[0]) * u, a[1] - Math.sin(u * PI) * sag, a[2] + (b[2] - a[2]) * u]; if (last) B.bar(last, p, 0.03, NIGHT); last = p; if (j && j < n) { B.ball(0.11, ['#ffc978', '#ffa9c8', '#ffe2a8'][j % 3], p[0], p[1] - 0.14, p[2], { glow: 1.7 }); glowing.push([p[0], p[1] - 0.14, p[2], 1, '#ff9f5a', 0]); } } }

  // blossom trees: near ones frame the garden, the wood behind goes on up the hills
  const blob = (x, y, z, s, seed) => rock(seed).scale(s, s * 1.25, s).translate(x, y, z), tree = (leaf, tops) => { const p = pile(); let q = [0, 0, 0]; for (const w of [[0.12, 1, 0.05], [-0.1, 2, 0.1], [0.15, 2.8, 0]]) { p.bar(q, w, 0.42 - w[1] * 0.08, '#4a3d6a'); q = w; } p.bar([-0.05, 1.7, 0.05], [-1, 2.7, 0.3], 0.18, '#4a3d6a').bar([0.05, 2, 0.05], [1.1, 2.9, -0.2], 0.18, '#4a3d6a'); for (const [x, y, z, s, e] of [[0, 3.9, 0, 1.7, 1], [-1.4, 3.3, 0.4, 1.25, 5], [1.45, 3.4, -0.2, 1.3, 9], [0.5, 4.9, 0.2, 1.15, 12], [-0.6, 4.6, -0.5, 1.2, 3], [0.2, 3.1, 1.1, 1.05, 7]]) p.put(blob(x, y, z, s, e), leaf, 0, 0, 0, { top: tops, glow: 0.12 }); return p; };
  const stand = (p, list) => { const m = p.many(list.length, { rough: 0.9, flatShading: true }); list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.rotation.set(0, q[4], 0); d.scale.setScalar(q[3]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); d.scale.setScalar(1); add(m); };
  const near = [[-4.6, -26], [-11.5, -27], [20.5, -25], [23.5, -17], [-25.5, -15], [-28, -3], [27, -5]].map(([x, z], i) => [x, 0, z, 1.15 + (i % 3) * 0.2, i * 1.9]), wood = []; for (let i = 0; i < (touch ? 26 : 76); i++) { const a = PI * (0.98 + R() * 1.04), r = 34 + R() * 42, [x, z] = polar(a, r); if (Math.hypot(x - CX, z - CZ) < 10) continue; wood.push([x, heightAt(x, z) - 0.3, z, 1.2 + R() * 1.3, R() * 6]); }
  stand(tree('#a05a9c', '#ffc6e2'), near); stand(tree('#2f4a78', '#7fa0d0'), wood);
  for (const [x, , z, s] of near.slice(0, 5)) for (let i = 0; i < 3; i++) { const a = i * 2.1 + x, px = x + Math.cos(a) * 1.5 * s, pz = z + Math.sin(a) * 1.5 * s, y = 2.3 * s + (i % 2) * 0.5; B.bar([px, y + 1, pz], [px, y + 0.3, pz], 0.03, NIGHT).ball(0.26, '#ffb45e', px, y, pz, { s: [1, 1.25, 1], glow: 1.1 }); glowing.push([px, y, pz, 1.8, '#ff9f4a', 0]); }
  // towers with lit windows, far off
  for (let i = 0; i < 9; i++) { const a = PI * (1.06 + i * 0.105 + noise(i, 3) * 0.05), r = 62 + noise(i, 9) * 22, [x, z] = polar(a, r), y = heightAt(x, z) - 1, h = 9 + noise(i * 2, 5) * 9; if (Math.abs(a - 1.585 * PI) < 0.16) continue; B.at(x, y, z, face(x, z), 1, () => { B.drum(1.9, 1.5, h, '#423d80', 0, 0, 0, { n: 10, top: '#7a72ba' }).drum(2.1, 2.1, 0.4, GOLD, 0, h, 0, { n: 10 }).ball(1.75, '#5f58b0', 0, h + 0.4, 0, { s: [1, 1.15, 1] }).drum(0.1, 0.02, 2, GOLD, 0, h + 2.2, 0, { n: 5 }); for (let j = 0; j < 9; j++) if (noise(i * 3 + j, 2) > 0.35) B.box(0.42, 0.75, 0.1, '#ffcf86', -0.6 + (j % 3) * 0.6, 2 + Math.floor(j / 3) * (h * 0.25), 1.75 - Math.floor(j / 3) * 0.1, { glow: 1.2 }); }); }
  add(scatter(paint(rock(6), '#3f4a80', '#7f86c0'), flat(), touch ? 16 : 36, (i, r) => ({ ...around(20, 40, 2.2)(i, r), s: 0.3 + r() * r() * 1.4, sink: 0.08 }), { shadow: false, seed: 31 }));

  // paper lanterns let go into the sky, always
  const paperL = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.3, 0.75, 8, 1), own('float k = vUv.y; c.rgb = mix(vec3(1.7, .82, .28), vec3(.85, .32, .2), k)*(.8 + .2*sin(uTime*5. + vId*3.));', { vertex: 'float s = fract(vId*.618), k = fract(s*7.3 + uTime*(.012 + s*.008)); w.y += k*34.; w.x += sin(uTime*.2 + vId)*1.6 + k*5.; w.z += cos(uTime*.17 + vId*2.)*1.2; ' }), touch ? 26 : 60); for (let i = 0; i < paperL.count; i++) { const [x, z] = polar(PI * (1.02 + R() * 0.98), 26 + R() * 42); d.position.set(x, 1, z); d.rotation.set(0, R() * 6, 0); d.scale.setScalar(0.8 + R() * 0.8); d.updateMatrix(); paperL.setMatrixAt(i, d.matrix); } paperL.frustumCulled = false; d.scale.setScalar(1); add(paperL);

  add(halos([...glowing, ...seats.filter((_, i) => i % 6 === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.4, '#ffffff', 9])], { k: 0.75, core: 0.25 }), B.mesh({ rough: 0.6 }), F.mesh({ take: true, rough: 0.5 }), confetti(['#ffd38a', '#ff9fd4', '#c9b4ff', '#ffffff']));

  tick((time) => {
    const t = beat(time);
    for (let i = 0; i < NB; i++) { const l = lanes[i % 3 === 2 ? 1 : 0]; l.pose(t * 0.02 + i / NB, d); d.rotation.x = 0; d.rotation.z = Math.sin(t * 1.3 + i) * 0.16; d.position.y += Math.sin(t * 1.7 + i * 2) * 0.18 + 0.75; d.scale.setScalar(0.95); d.updateMatrix(); bots.setMatrixAt(i, d.matrix); } bots.instanceMatrix.needsUpdate = true; d.scale.setScalar(1);
    for (let i = 0; i < NP; i++) { const q = LP[i]; d.position.set(q[0], 0.125 + Math.sin(t * 0.8 + q[2]) * 0.012, q[1]); d.rotation.set(Math.sin(t * 0.7 + q[2]) * 0.03, q[2] + Math.sin(t * 0.1 + q[2]) * 0.4, 0); d.scale.setScalar(q[3]); d.updateMatrix(); lilies.setMatrixAt(i, d.matrix); } lilies.instanceMatrix.needsUpdate = true;
    star.rotation.y = turn + t * 0.7; star.position.y = BY + (5.7 + Math.sin(t * 0.9) * 0.22) * k; halo.rotation.z = t * 0.05;
    hg.rotation.set(Math.sin(t * 0.27) * 0.05 + 0.06, turn + Math.sin(t * 0.35) * 0.13, Math.sin(t * 0.22) * 0.05, 'YXZ');
    rings[0].rotation.set(0.5, t * 0.16, 0); rings[1].rotation.set(t * 0.23, 0.6, 0.3); rings[2].rotation.set(0.4, -t * 0.32, 0.9);
  });
}
