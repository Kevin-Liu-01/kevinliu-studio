// the canyon at the end of the day: a hall of racks cut into the rock with two great fans in its face, crowds on stacked
// containers, a freight line, a crane that never stops, cables that run light to the court
import * as THREE from 'three';
import { touch, V } from '../gfx.js';
import { rng, C, TAU, noise, fbm, sm, heightAt, scatter, rock, paint, flat, around } from '../land.js';
import { pile, own, people, halos, puffs, flags, ribbon, way, face, polar, beat, paper, confetti, FONT } from '../yard.js';

/** @type {any} */
export default {
  name: 'Rack Canyon',
  sky: { top: '#27477f', mid: '#8e9fd0', low: '#ffcf9c', cloud: 0.55, cloudC: '#ffdcc0', cloudS: '#9a6f94' }, sun: { at: [-9, 7, 6], sky: [-0.5, 0.16, -0.85], c: '#ffdcb4', k: 3.1 }, hemi: ['#b9c6e8', '#9a7c70', 1.1], fog: ['#dfb3a4', 28, 135], exp: 1.02, env: 0.55,
  ground: { a: '#a38672', b: '#b89c86', c: '#86695a', dirt: '#c9ad94', line: '#ffe9cf' }, land: { hills: 0.3, rough: 0, near: 24 },
  grass: { n: 2600, low: '#7a5c30', high: '#c09a4e', tip: '#ecd08a', tall: 0.5, r0: 14, r1: 34 }, air: { n: 70, color: '#ffdfb0', size: 0.04, drift: [0.9, 0.1], rise: 0.02 }, glow: [0.45, 1.12],
  build: canyon,
};
const DARK = '#2b3547', MID = '#4a5a72', PALE = '#aebccd', BLUE = '#4d8dff', AMBER = '#ffb347', RUST = '#b4583a';

/** Rows of lamps on dark shelves; waves of work run through them. */
const RACKS = { head: 'float lamp(vec2 f, float w){ return smoothstep(w, w*.5, abs(f.x - .5))*smoothstep(.34, .2, abs(f.y - .5)); }',
main: `vec2 g = vUv*uGrid; vec2 bay = vec2(fract(g.x/6.), g.y); float shelf = step(.14, fract(g.y)); vec2 cell = vec2(floor(g.x*2.), floor(g.y)); vec2 f = vec2(fract(g.x*2.), fract(g.y));
  float post = step(.035, bay.x)*step(bay.x, .965); vec3 a = mix(vec3(.018, .026, .045), vec3(.05, .066, .1), shelf)*(.6 + .4*post);
  float h = h21(cell + 3.), busy = smoothstep(.45, .8, vn(vec2(cell.x*.09 - uTime*.55, cell.y*.35 + uTime*.12))); float on = step(.32, h)*(.18 + .82*step(.35, fract(h*17. + uTime*(.35 + h*1.4)))); on = max(on*.55, busy*step(.12, h));
  vec3 lc = h > .93 ? vec3(1., .55, .16) : h > .8 ? vec3(.25, 1., .75) : mix(vec3(.16, .42, 1.), vec3(.45, .8, 1.), busy);
  a += lc*lamp(f, .3)*post*on*(1. + busy*1.3 + uCheer*1.6); c.rgb = a;` };

function canyon(add, tick) {
  const B = pile(), F = pile(), PI = Math.PI, glowing = [], R = rng(12);
  // the deck round the court: plates, a hazard edge, lamps let into the floor
  F.ring(6.2, 6.42, 0, TAU, 0, 0.07, MID).ring(6.42, 10.4, 0, TAU, 0, 0.03, '#59667a', { top: '#6d7a8e', faces: 't' }).ring(10.4, 10.62, 0, TAU, 0, 0.09, MID);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; F.ring(6.45, 10.38, a, a + 0.006, 0, 0.036, '#39455a', { faces: 't', seg: 1 }); }
  F.ring(8.36, 8.4, 0, TAU, 0, 0.036, '#39455a', { faces: 't' });
  for (let i = 0; i < 120; i++) { const a = (i / 120) * TAU; F.ring(10.05, 10.35, a, a + 0.026, 0, 0.038, i % 2 ? '#e0a03a' : '#2c3444', { faces: 't', seg: 1 }); }
  for (let i = 0; i < 24; i++) { const [x, z] = polar(((i + 0.5) / 24) * TAU, 6.9); F.box(0.5, 0.05, 0.12, '#6fa8ee', x, 0.02, z, { ry: face(x, z), glow: 1 }); }
  // a low wall, a rail on it and the boards
  const w0 = 0.94 * PI, w1 = 2.06 * PI; B.ring(11.9, 12.3, w0, w1, 0, 1.35, DARK, { top: MID }).ring(11.8, 12.4, w0, w1, 1.35, 1.45, PALE);
  for (let i = 0; i <= 44; i++) { const [x, z] = polar(w0 + ((w1 - w0) * i) / 44, 12.1); B.box(0.07, 0.75, 0.07, PALE, x, 1.45, z); } for (const y of [1.8, 2.16]) B.ring(12.07, 12.13, w0, w1, y, y + 0.06, PALE, { faces: 'tio' });
  add(ribbon([[11.87, w0, w1, 0.5, 1.22]], ['BUILD', 'DEPLOY', 'SCALE', 'OBSERVE', 'ROLL BACK', 'RESTART'], { back: '#141c2c', ink: '#5f8fd8', k: 0.85, speed: 0.4 }));

  // the loading apron at the front: slabs, bays marked out, drums and coils of cable; posts where the wall ends
  F.ring(10.62, 19, 0.05 * PI, 0.95 * PI, 0, 0.02, '#8a7a72', { top: '#94857c', faces: 't' }); for (let i = 0; i <= 18; i++) { const a = (0.05 + i * 0.05) * PI; F.ring(10.62, 19, a, a + 0.004, 0, 0.026, '#5f5450', { faces: 't', seg: 1 }); } F.ring(14.5, 14.56, 0.05 * PI, 0.95 * PI, 0, 0.026, '#5f5450', { faces: 't' });
  for (let i = 0; i < 6; i++) { const a = (0.13 + i * 0.13) * PI, w = 0.085 * PI; F.ring(15, 15.12, a, a + w, 0, 0.03, '#e0a03a', { faces: 't' }).ring(15, 18.4, a, a + 0.008, 0, 0.03, '#e0a03a', { faces: 't', seg: 1 }).ring(15, 18.4, a + w, a + w + 0.008, 0, 0.03, '#e0a03a', { faces: 't', seg: 1 }); const [x, z] = polar(a + w / 2, 16.8); if (i % 2) for (let j = 0; j < 3; j++) F.put(new THREE.TorusGeometry(0.62 - j * 0.05, 0.13, 6, 20).rotateX(PI / 2), j % 2 ? '#2c3444' : '#38465e', x, 0.15 + j * 0.22, z); else for (let j = 0; j < 4; j++) F.drum(0.3, 0.3, 0.7, [RUST, '#4b6f8c', '#c79a4a', '#5d6c84'][(i + j) % 4], x + (j % 2) * 0.72, 0.02, z + Math.floor(j / 2) * 0.7, { n: 12, top: PALE }); }
  for (const a of [w0, w1]) { const [x, z] = polar(a, 12.1); B.box(1, 2.5, 1, MID, x, 0, z, { ry: -a, top: PALE }).box(1.04, 0.16, 1.04, '#7fb4ff', x, 2.1, z, { ry: -a, glow: 1 }); }

  // the crowd stands on stacked containers: each a ribbed box with doors, a rail round the top ones
  const seats = [], CW = 6.1, CH = 2.0, CD = 2.5, coat = ['#5d7186', '#8a4b38', '#4b6f7c', '#a78a5c', '#48566e', '#7d5a4a'];
  const box = (put, hex, y = 0) => { put.box(CW, CH, CD, hex, 0, y, 0, { ao: 0.7 }); for (const x of [-1, 1]) for (const z of [-1, 1]) put.box(0.16, CH + 0.04, 0.16, hex, x * (CW / 2 - 0.05), y, z * (CD / 2 - 0.05), { ao: 0.6 }); for (let i = 0; i < 13; i++) put.box(0.2, CH - 0.4, 0.09, hex, -2.7 + i * 0.45, y + 0.2, CD / 2 + 0.02, { ao: 0.62 }); put.box(CW, 0.14, 0.14, hex, 0, y + CH - 0.14, CD / 2, { ao: 0.9 }).box(CW, 0.14, 0.14, hex, 0, y, CD / 2, { ao: 0.5 }); };
  const stack = (a, r, tall, deep) => {
    const [x, z] = polar(a, r), ry = face(x, z); B.at(x, 0, z, ry, 1, () => {
      for (let j = 0; j < deep; j++) { const h = tall + j; for (let i = Math.max(0, h - 2); i < h; i++) B.at((noise(i * 3 + a * 9, j) - 0.5) * 0.2, 0, -j * (CD + 0.15), 0, 1, () => box(B, coat[Math.floor(noise(a * 31 + i * 7, j * 5) * 17) % 6], i * CH)); const y = h * CH, zz = -j * (CD + 0.15);
        for (let i = 0; i < 6; i++) B.box(0.05, 0.8, 0.05, '#d8a546', -2.9 + i * 1.16, y, zz + 1.16); B.box(5.9, 0.05, 0.05, '#d8a546', 0, y + 0.8, zz + 1.16).box(5.9, 0.04, 0.04, '#d8a546', 0, y + 0.45, zz + 1.16); }
      B.box(0.5, 0.34, 0.12, '#9fc4ee', 2.4, 1.35, 1.33, { glow: 0.55 });
    });
    const c = Math.cos(ry), s = Math.sin(ry), n = touch ? 5 : 10; for (let j = 0; j < deep; j++) for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) { if (R() > 0.92) continue; const lx = -2.75 + ((i + 0.5) / n) * 5.5 + (R() - 0.5) * 0.2, lz = -j * (CD + 0.15) + 0.75 - row * 0.85; seats.push([x + lx * c + lz * s, (tall + j) * CH + (row ? 0.22 : 0), z - lx * s + lz * c, ry]); }
  };
  for (const a of [0.97, 1.095, 1.22, 1.345, 1.46]) stack(a * PI, 15.4, 1, a < 1 ? 3 : 2); for (const a of [1.735, 1.86, 1.985]) stack(a * PI, 15.4, 1, a > 1.9 ? 3 : 2);
  add(people(seats, { tones: ['#d9a35a', '#5d7fae', '#d9d2c6', '#a85a48', '#6d7f96'], dim: 0.75, haze: '#5a3f48', far: 0.26 }));

  // the hero: the hall, its two fans, its racks; it stands on a dock with stairs, pipes down its sides
  const CX = 9.8, CZ = -37, turn = face(CX, CZ, -1.5, 11), k = 0.66;
  const out = (x, y, z, o) => { const c = Math.cos(turn), s = Math.sin(turn); o.position.set(CX + (x * c + z * s) * k, y * k, CZ + (-x * s + z * c) * k); o.rotation.y = turn; o.scale.setScalar(k); return o; };
  const ringG = new THREE.TorusGeometry(3.05, 0.34, 8, 40), ring2 = new THREE.TorusGeometry(3.42, 0.1, 6, 40), FY = 7.3;
  B.at(CX, 0, CZ, turn, k, () => {
    B.box(30, 1.2, 13, '#4d4a52', 0, -0.4, 1, { top: '#8b8a92' }).box(24, 1, 10, '#5a5a64', 0, 0.8, 0.6, { top: '#a09ea4' }); for (let i = 0; i < 5; i++) B.box(7, 0.22, 0.6, '#bdbcc0', 0, 0.62 + i * 0.22, 7.6 - i * 0.5);
    B.box(20, 12, 5, DARK, 0, 1.8, -2.4, { top: '#46566f' }).box(21, 0.6, 6, MID, 0, 13.6, -2.2, { top: PALE }).box(21, 0.5, 5.8, MID, 0, 1.6, -2.1);
    for (const x of [-10, -6.9, 0, 6.9, 10]) B.box(0.7, 12.6, 0.9, MID, x, 1.6, 0.35, { top: '#7d8da5' }).box(0.16, 11.6, 0.1, '#7fb4ff', x, 2, 0.85, { glow: 1.1 });
    for (const x of [-3.45, 3.45]) { B.drum(3.2, 3.2, 0.5, '#0d1420', x, FY, -0.1, { rx: PI / 2, n: 32 }).put(ringG, PALE, x, FY, 0.65).put(ring2, BLUE, x, FY, 0.78, { glow: 1.4 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 4; B.bar([x, FY, 0.95], [x + Math.cos(a) * 3.05, FY + Math.sin(a) * 3.05, 0.95], 0.16, PALE); } B.put(new THREE.TorusGeometry(1.7, 0.07, 5, 28), PALE, x, FY, 0.95); }
    for (let i = 0; i < 26; i++) B.box(0.24, 1.5, 4.4, i % 2 ? '#5a6b84' : '#6f819b', -9.4 + i * 0.75, 14.2, -2.2, { top: PALE });
    // catwalks, a ladder, pipes that come down and go under the floor
    for (const y of [3.2, 11.2]) { B.box(20.4, 0.14, 1.2, PALE, 0, y, 1.25); for (let i = 0; i < 22; i++) B.box(0.05, 0.8, 0.05, '#d8a546', -10 + i * 0.952, y + 0.14, 1.8); B.box(20.2, 0.06, 0.06, '#d8a546', 0, y + 0.94, 1.8).box(20.2, 0.05, 0.05, '#d8a546', 0, y + 0.55, 1.8); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (11 + i * 0.75), c = [RUST, PALE, '#5c7fa6'][i]; B.drum(0.28, 0.28, 11 - i * 1.8, c, x, 0.8, -1.2, { n: 9 }).put(new THREE.TorusGeometry(0.7, 0.28, 8, 9, PI / 2), c, x - s * 0.7, 11.8 - i * 1.8, -1.2, { ry: s > 0 ? 0 : PI }).drum(0.4, 0.4, 0.3, DARK, x, 4 + i, -1.2, { n: 9 }).drum(0.4, 0.4, 0.3, DARK, x, 8 - i, -1.2, { n: 9 }); }
    B.box(5.2, 2.9, 0.3, '#0d1420', 0, 1.8, 0.9).box(5.6, 0.2, 0.6, AMBER, 0, 4.7, 1); for (let i = 0; i < 5; i++) B.box(4.7, 0.42, 0.16, i % 2 ? '#6b7a92' : '#5d6c84', 0, 2 + i * 0.52, 1.05);
    B.truss([-7, 14.2, -2], [-7, 21, -2], 0.7, 0.1, '#c9d3de', 7).truss([7.4, 14.2, -3], [7.4, 19, -3], 0.6, 0.1, '#c9d3de', 5);
  });
  for (const [x, y] of [[-7, 21.1], [7.4, 19.1]]) { const o = out(x, y, -2, new THREE.Object3D()); glowing.push([o.position.x, o.position.y, o.position.z, 3.2, '#ff4a3d', 2.6]); }
  const bays = new THREE.Group(), rackMat = own(RACKS, { uniforms: { uGrid: { value: new THREE.Vector2(9, 15) } } }); for (const x of [-8.45, 8.45]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 11.2), rackMat); m.position.set(x, 7.5, 0.16); bays.add(m); } out(0, 0, 0, bays); add(bays);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 1.35), rackMat); top.position.set(0, 12.7, 0.17); bays.add(top);
  // the blades, and light behind them
  const blade = pile().drum(0.75, 0.55, 0.7, PALE, 0, 0, -0.2, { rx: PI / 2, n: 16 }); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; blade.at(0, 0, 0, 0, 1, () => blade.skin(5, 3, (u, v) => { const r = 0.5 + v * 2.25, q = a + (u - 0.5) * (0.62 - v * 0.1) + v * 0.35; return [Math.cos(q) * r, Math.sin(q) * r, (u - 0.5) * 0.7]; }, (_u, v) => (v > 0.7 ? '#dfe8f2' : '#93a5bd'), { under: '#4f607a' })); }
  const fans = []; for (const x of [-3.45, 3.45]) { const back = out(x, FY, 0.44, new THREE.Mesh(new THREE.CircleGeometry(2.95, 32), own('float r = length(vUv - .5)*2.; c.rgb = mix(vec3(.14, .4, 1.)*(1.1 + uCheer), vec3(.02, .05, .14), smoothstep(.1, 1., r)); c.rgb *= .75 + .25*sin(r*26. - uTime*5.);'))), f = out(x, FY, 0.62, fans.length ? new THREE.Mesh(fans[0].geometry, fans[0].material) : blade.mesh({ rough: 0.35, metal: 0.4 })); f.rotation.order = 'YXZ'; add(back, f); fans.push(f); }
  const name = paper(1024, 128, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAIN HALL   ONE', 512, 68, 980); });
  const sign = out(0, 15.9, 0.1, new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.2), own('float t = texture2D(uText, vUv).r; if (t < .35) discard; c.rgb = vec3(.62, .82, 1.)*(1.25 + uCheer)*t;', { uniforms: { uText: { value: name } } }))); add(sign);
  B.at(CX, 0, CZ, turn, k, () => { B.box(10.2, 0.12, 0.2, PALE, 0, 15.2, -0.05).box(10, 1.4, 0.16, DARK, 0, 15.2, -0.05, { ao: 1 }).box(0.2, 1.2, 0.2, PALE, -4.6, 14.2, -0.1).box(0.2, 1.2, 0.2, PALE, 4.6, 14.2, -0.1); });

  // cables from the hall to the court, with light running along them
  const cable = [], runs = [[-5, 7, 1.52, 12.7], [-3.5, 7, 1.545, 12.7], [4.5, 7, 1.63, 12.7], [6, 7, 1.655, 12.7]];
  for (const [lx, lz, a, r] of runs) { const o = out(lx, 0, lz, new THREE.Object3D()).position, [x, z] = polar(a * PI, r), mx = (o.x + x) / 2 + Math.sin(a * 40) * 3, mz = (o.z + z) / 2; cable.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(o.x, 1.2, o.z), V(o.x + (mx - o.x) * 0.3, 0.2, o.z + 2.5), V(mx, 0.16, mz), V(x, 0.16, z - 1.5), V(x, 0.3, z)]), 40, 0.17, 7)); }
  const cm = own(`float n = max(dot(normalize(vN), normalize(vec3(-.5, .8, .4))), 0.); c.rgb = vec3(.05, .06, .09)*(.6 + n*1.6); float p = fract(vUv.x*3. - uTime*.45); c.rgb += vec3(.25, .62, 1.)*(smoothstep(.72, 1., p)*2. + uCheer*.8)*step(.3, n + .32);`); for (const g of cable) add(new THREE.Mesh(g, cm));

  // the freight line on its viaduct, across the gap and into the rock
  const road = way([[-52, 2.3, -30], [-34, 2.3, -31], [-16, 2.3, -26.5], [2, 2.3, -24.5], [20, 2.3, -25], [38, 2.3, -26], [56, 2.3, -20], [66, 2.3, -50], [40, 2.3, -78], [-20, 2.3, -82], [-60, 2.3, -56]], { n: 300 });
  for (let i = 0; i < 300; i += 2) { const p = road.P[i], q = road.P[i + 2 > 299 ? 0 : i + 2]; if (p.z < -48) continue; const a = Math.atan2(q.x - p.x, q.z - p.z), l = p.distanceTo(q) + 0.05, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2; B.box(1.5, 0.5, l, '#7e6a60', mx, p.y - 0.62, mz, { ry: a, top: '#b49c8a' }).box(0.1, 0.12, l, PALE, mx + Math.cos(a) * 0.5, p.y - 0.12, mz - Math.sin(a) * 0.5, { ry: a }).box(0.1, 0.12, l, PALE, mx - Math.cos(a) * 0.5, p.y - 0.12, mz + Math.sin(a) * 0.5, { ry: a }); if (i % 6 === 0) { const y = heightAt(p.x, p.z) - 0.6; B.box(0.9, p.y - 0.6 - y, 0.7, '#8a7468', p.x, y, p.z, { ry: a, top: '#a58d7e', ao: 0.6 }).box(1.7, 0.35, 0.9, '#a58d7e', p.x, p.y - 0.95, p.z, { ry: a }); } }
  const wag = pile().box(1.5, 0.22, 3.1, DARK, 0, 0.12, 0).box(1.4, 1.25, 2.9, '#ffffff', 0, 0.34, 0, { ao: 0.7 }); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) wag.box(0.07, 1.0, 0.18, '#ffffff', s * 0.72, 0.46, -1.2 + i * 0.4, { ao: 0.6 }); for (const z of [-1, 1]) wag.box(1.3, 0.25, 0.5, '#1c2432', 0, -0.02, z);
  const NW = 11, train = wag.many(NW, { rough: 0.6 }), d = new THREE.Object3D(); for (let i = 0; i < NW; i++) train.setColorAt(i, C(i ? ['#8c5140', '#5e7f98', '#a88a58', '#4e627e', '#8a9099'][i % 5] : '#e6b04a')); add(train);

  // the crane: legs, a beam, a trolley that carries a container across
  const GX = -21, GZ = -27, ga = face(GX, GZ, 2, 8); B.at(GX, 0, GZ, ga, 1, () => { for (const x of [-9, 9]) { for (const z of [-2.6, 2.6]) B.truss([x, 0, z], [x, 12, z * 0.7], 0.8, 0.13, '#e0a03a', 8); B.box(1.6, 0.8, 7.4, '#3a4558', x, 0, 0).bar([x, 6, -2.2], [x, 6, 2.2], 0.3, '#e0a03a'); } B.truss([-13, 12.6, -1.5], [13, 12.6, -1.5], 1.2, 0.15, '#e0a03a', 20).truss([-13, 12.6, 1.5], [13, 12.6, 1.5], 1.2, 0.15, '#e0a03a', 20).box(2.4, 1.8, 2.2, '#3a4558', -8.4, 13.2, 0, { top: PALE }).box(2.1, 0.7, 0.1, '#bfe0ff', -8.4, 14, 1.15, { glow: 0.9 }); for (const x of [-12.8, 12.8]) glowing.push([GX + x * Math.cos(ga), 13.7, GZ - x * Math.sin(ga), 2.2, '#ff4a3d', 2.1]); });
  const hoist = new THREE.Group(), load = pile(), rope = pile().box(0.06, 1, 0.06, '#1c2432', -1.4, 0, 0).box(0.06, 1, 0.06, '#1c2432', 1.4, 0, 0).mesh(), trolley = pile().box(3.4, 0.7, 3.8, '#3a4558', 0, 0, 0, { top: PALE }).mesh(); load.box(3.4, 0.2, 1.2, AMBER, 0, CH, 0); box(load, '#4b7f9c'); const lm = load.mesh(); hoist.add(trolley, rope, lm); hoist.position.set(GX, 0, GZ); hoist.rotation.y = ga; add(hoist);
  for (let i = 0; i < 9; i++) { const lx = -7 + (i % 3) * 6.6, y = Math.floor(i / 6) * CH, lz = 5 + Math.floor((i % 6) / 3) * 3; B.at(GX, 0, GZ, ga, 1, () => B.at(lx * 0.8, 0, -lz, 0, 1, () => box(B, coat[i % 6], y))); }

  // cooling towers with their steam, pylons and wires, dishes that turn
  const steam = []; for (const [x, z, s] of [[-7, -54, 1.15], [-17, -60, 1.35], [36, -52, 1.2]]) { const y = heightAt(x, z) - 1, prof = (v) => (3.6 - 1.5 * Math.sin(Math.min(1, v * 1.25) * PI * 0.62) + Math.max(0, v - 0.75) * 1.4) * s; B.skin(26, 9, (u, v) => { const a = -u * TAU, r = prof(v); return [x + Math.cos(a) * r, y + v * 11 * s, z + Math.sin(a) * r]; }, (_u, v) => (v > 0.88 ? '#b4583a' : v > 0.76 ? '#efe2d2' : '#c3a896'), { under: '#6a5148' }); steam.push([x, y + 10.6 * s, z, 4.6 * s, 13, touch ? 6 : 12]); }
  const out2 = out(0, 15, -2, new THREE.Object3D()).position; steam.push([out2.x - 5, out2.y, out2.z, 1.6, 5, 6], [out2.x + 4, out2.y, out2.z, 1.6, 5, 6]);
  const py = [[-44, -14], [-33, -40], [-4, -64], [26, -62], [46, -36]].map(([x, z]) => { const y = heightAt(x, z) - 0.4; B.truss([x, y, z], [x, y + 15, z], 1, 0.12, '#6d5a5a', 9).bar([x - 3.4, y + 12, z], [x + 3.4, y + 12, z], 0.2, '#6d5a5a').bar([x - 2.4, y + 14, z], [x + 2.4, y + 14, z], 0.18, '#6d5a5a'); glowing.push([x, y + 15.3, z, 1.8, '#ff4a3d', 1.7]); return [x, y, z]; });
  for (let i = 1; i < py.length; i++) for (const o of [-3.3, 3.3]) { const a = py[i - 1], b = py[i]; let last = null; for (let j = 0; j <= 10; j++) { const u = j / 10, p = [a[0] + (b[0] - a[0]) * u + o, a[1] + (b[1] - a[1]) * u + 11.8 - Math.sin(u * PI) * 2.6, a[2] + (b[2] - a[2]) * u]; if (last) B.bar(last, p, 0.035, '#6d5a62'); last = p; } }
  const dish = pile().put(new THREE.SphereGeometry(1.5, 18, 6, 0, TAU, 0, 0.95).rotateX(-PI / 2).translate(0, 0, 1.25), '#8f98a6').put(new THREE.SphereGeometry(1.46, 18, 6, 0, TAU, 0, 0.95).scale(1, -1, 1).rotateX(PI / 2).translate(0, 0, 1.25), '#eef1f4').bar([0, 0, 0], [0, 0, 1.5], 0.08, PALE).ball(0.14, AMBER, 0, 0, 1.5, { glow: 0.8 }).box(0.3, 0.6, 0.3, DARK, 0, -0.5, -0.35), DS = [[-16.8, 7.4, -1.7, 1], [17.2, 7.4, -0.9, 1.1], [28, 0, -34, 2.2], [-30, 0, -16, 2]].map(([x, y, z, s]) => { const g = y || heightAt(x, z) + 3; if (!y) B.drum(0.5, 0.3, g - heightAt(x, z) + 0.6, PALE, x, heightAt(x, z) - 0.6, z); else B.drum(0.2, 0.14, y - 5.8, PALE, x, 5.8, z); return [x, g, z, s]; }), dishes = dish.many(DS.length, { rough: 0.4, side: THREE.DoubleSide }); add(dishes);

  // lamp posts round the back of the stands; flags on the containers
  const masts = []; for (const a of [1.03, 1.16, 1.285, 1.405, 1.505, 1.695, 1.8, 1.925]) { const [x, z] = polar(a * PI, 20.6), t = face(x, z); B.drum(0.11, 0.07, 8.4, MID, x, 0, z, { n: 8 }).bar([x, 8.3, z], [x + Math.sin(t) * 1.3, 8.6, z + Math.cos(t) * 1.3], 0.09, MID).box(0.7, 0.12, 0.3, '#ffe2b0', x + Math.sin(t) * 1.4, 8.5, z + Math.cos(t) * 1.4, { ry: t, glow: 2 }); glowing.push([x + Math.sin(t) * 1.4, 8.45, z + Math.cos(t) * 1.4, 2.4, '#ffbf7a']); masts.push([x, 7.6, z, t + PI / 2, 0.9, 2, a * 100 % 2 > 1 ? '#2f5fae' : '#c77a35']); }
  add(flags(masts, { mark: 0.8 }));
  add(halos([...glowing, ...seats.filter((_, i) => i % 6 === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.4, '#ffffff', 9])], { k: 1.4 }), puffs(steam, { light: '#fff0dc', dark: '#c98f86', dense: 0.62 }));
  add(B.mesh({ rough: 0.62, metal: 0.12 }), F.mesh({ take: true, rough: 0.6, metal: 0.25 }), confetti([BLUE, '#ffffff', AMBER, '#7fe3ff']));

  // the rock: two banks of terraces that close in behind the hall
  const nu = touch ? 90 : 150, nv = 20, wallR = (a) => { const q = Math.abs(a - 1.585 * PI); return 40 + 20 * sm(0.42, 0.05, q) + fbm(Math.cos(a) * 5 + 9, Math.sin(a) * 5) * 13; };
  const strata = ['#7d4636', '#a3634a', '#8b4f3c', '#c08060', '#a86a50', '#d39a74', '#96573f', '#b97758'].map(C), sc = new THREE.Color();
  const cliff = pile().skin(nu, nv, (u, v) => { const a = PI * (0.84 + u * 1.32), ledge = Math.floor(v * 5) / 5 + sm(0, 0.35, (v * 5) % 1) / 5, hi = 6 + fbm(u * 9 + 3, 1.5) * 17 - 6 * sm(0.3, 0.02, Math.abs(a - 1.585 * PI)), crack = noise(u * 70, v * 2.5) * 2.4 + noise(u * 24, 4) * 5, r = wallR(a) + v * 11 * (0.4 + noise(u * 14, Math.floor(v * 5)) * 1.1) - crack * (1 - v * 0.4); return [Math.cos(a) * r, -2 + ledge * hi, Math.sin(a) * r]; }, (u, v) => { sc.copy(strata[Math.floor(v * 17 + noise(u * 12, v * 3) * 1.4) % 8]); return `#${sc.getHexString()}`; }, { flat: true });
  add(cliff.mesh({ rough: 0.95, wear: 0.24, env: 0.6 }));
  // far mesas behind it, paler with distance
  const mesa = pile(); for (let i = 0, y = 0, r = 1; i < 5; i++) { const h = 0.25 + noise(i * 3.3, 1) * 0.35; mesa.drum(r, r * 0.9, h, ['#a5654c', '#c98f6c', '#b0755a', '#dcae86', '#bd8464'][i], 0, y, 0, { n: 9 }); y += h; r *= i % 2 ? 0.86 : 0.97; } const mg = mesa.many(12, { rough: 1 }), Rm = rng(6); for (let i = 0; i < 12; i++) { const q = 1.02 + Rm() * 0.98, [x, z] = polar(PI * (Math.abs(q - 1.58) < 0.13 ? q + (q < 1.58 ? -0.16 : 0.16) : q), 88 + Rm() * 30), s = 9 + Rm() * 9; d.position.set(x, -3, z); d.scale.set(s * 1.3, s * (0.75 + Rm() * 0.7), s * 1.3); d.rotation.set(0, Rm() * 6, 0); d.updateMatrix(); mg.setMatrixAt(i, d.matrix); } add(mg);
  add(scatter(paint(rock(3), '#7d5140', '#c49272'), flat(), touch ? 30 : 70, (i, r) => ({ ...around(21, 42, 2.4)(i, r), s: 0.3 + r() * r() * 2.2, sink: 0.15 }), { shadow: false, seed: 21 }));

  // drones with a parcel each, between the crane, the hall and the stands
  const dr = pile().box(0.7, 0.2, 0.7, PALE, 0, 0, 0).box(0.55, 0.5, 0.55, AMBER, 0, -0.56, 0).ball(0.09, '#7fe3ff', 0, 0.05, 0.38, { glow: 2.5 }); for (const x of [-1, 1]) for (const z of [-1, 1]) dr.bar([0, 0.1, 0], [x * 0.6, 0.18, z * 0.6], 0.07, DARK).drum(0.36, 0.36, 0.025, '#dfe8f2', x * 0.6, 0.22, z * 0.6, { n: 12 });
  const ND = touch ? 5 : 9, drones = dr.many(ND, { rough: 0.4 }), fly = way([[-20, 9.5, -18], [-8, 7.6, -20], [4, 8.6, -22], [14, 7.4, -21], [22, 9.6, -16], [25, 11, -28], [9, 12.5, -31], [-12, 11, -30], [-24, 11.5, -26]], { n: 200 }); add(drones);

  tick((time) => {
    const t = beat(time); d.scale.setScalar(1); d.rotation.set(0, 0, 0);
    for (let i = 0; i < NW; i++) { road.pose(t * 0.022 + 0.09 - i * 0.0135, d); d.updateMatrix(); train.setMatrixAt(i, d.matrix); } train.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < ND; i++) { fly.pose(t * 0.017 + i / ND, d); d.scale.setScalar(0.7); d.position.y += Math.sin(t * 1.4 + i * 2) * 0.25; d.rotation.x = 0; d.rotation.z = Math.sin(t + i) * 0.1; d.updateMatrix(); drones.setMatrixAt(i, d.matrix); } drones.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < DS.length; i++) { const q = DS[i]; d.position.set(q[0], q[1], q[2]); d.scale.setScalar(q[3]); d.rotation.set(-0.55, Math.sin(t * 0.13 + i * 1.9) * 1.3, 0, 'YXZ'); d.updateMatrix(); dishes.setMatrixAt(i, d.matrix); } dishes.instanceMatrix.needsUpdate = true; d.rotation.order = 'XYZ';
    fans[0].rotation.z = -t * 2.1; fans[1].rotation.z = t * 2.1;
    const u = t * 0.11, x = Math.sin(u) * 8, y = 3.2 + 4.6 * (0.5 + 0.5 * Math.cos(u * 2)); hoist.position.set(GX + Math.cos(ga) * x, 0, GZ - Math.sin(ga) * x); trolley.position.y = 13.2; lm.position.y = y; rope.position.y = y + CH; rope.scale.y = 13.2 - y - CH;
  });
}
