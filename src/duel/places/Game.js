// the fairground stadium: two roofed stands, a cabinet as tall as a house that plays its own game, and a coaster round it all.
import * as THREE from 'three';
import { touch, V } from '../gfx.js';
import { rng, C, TAU, trees, heightAt, hash } from '../land.js';
import { drum, beat, face, polar, pile, own, paper, FONT, people, halos, flags, confetti, ribbon, tiers, way } from '../yard.js';

// ---------------------------------------------------------------- the place
/** @type {any} */
export default {
  name: 'The Grand Arcade',
  sky: { top: '#2a74d6', mid: '#86c2f0', low: '#dff0f6', cloud: 0.6, cloudC: '#ffffff', cloudS: '#a9bfdb' }, sun: { at: [-7, 11, 7], c: '#fff0d2', k: 3.2 }, hemi: ['#cfe4ff', '#8a8a72', 1.15], fog: ['#cde4f2', 34, 150], exp: 1.08, env: 0.5,
  ground: { a: '#3f8a3a', b: '#62a848', c: '#7f9a48', dirt: '#b99f6c', line: '#ffffff', mow: 1, worn: 0.55 }, land: { hills: 0.9, rough: 0, near: 27 },
  grass: { n: 26000, low: '#2f6a2a', high: '#6aa945', tip: '#b9dc7c', tall: 0.3, r0: 9.9, r1: 13 }, air: { n: 50, color: '#fffbe0', size: 0.05, drift: [0.25, 0.05], rise: 0.05 }, glow: [0.35, 1.05],
  build: fairground,
};
const NAVY = '#22406e', STEEL = '#dfe7ee', ORANGE = '#ff8a1f', CREAM = '#fff3dc', RED = '#e8463a';

/** The game on the cabinet, drawn in square dots: hills, bricks, coins, one who runs and jumps. */
const GAME = { head: `
  float sprite(ivec2 p, int k){ if (p.x < 0 || p.y < 0 || p.x > 7 || p.y > 7) return 0.; int r[8]; if (k == 0) r = int[8](102, 60, 126, 90, 60, 60, 36, 0); else if (k == 1) r = int[8](195, 60, 126, 90, 60, 60, 36, 0); else r = int[8](36, 126, 255, 219, 255, 126, 60, 0); return float((r[p.y] >> p.x) & 1); }`,
main: `vec2 q = floor(vUv*vec2(144., 88.)); float t = uTime, s = floor(t*26.), gx = q.x + s;
  vec3 a = mix(vec3(.12, .42, .95), vec3(.45, .85, 1.), floor(q.y/8.)*8./88.);
  a = mix(a, vec3(1., .93, .55), step(length(q - vec2(112., 68.)), 9.));
  float cl = vn(vec2(floor((q.x + s*.12)/4.)*.32, floor(q.y/4.)*.5)); a = mix(a, vec3(.95, .98, 1.), step(.72, cl)*step(52., q.y));
  float h1 = 30. + 13.*sin((q.x + floor(s*.25))*.045) + 5.*sin((q.x + floor(s*.25))*.13); a = mix(a, vec3(.1, .5, .62), step(q.y, h1));
  float h2 = 20. + 9.*sin((q.x + floor(s*.5))*.07 + 2.); a = mix(a, vec3(.1, .62, .4), step(q.y, h2));
  vec2 b = vec2(mod(gx, 8.), mod(q.y, 8.)); vec3 brick = mix(vec3(.85, .4, .16), vec3(.36, .13, .08), step(6.5, max(b.x, b.y))); brick = mix(brick, vec3(1., .66, .3), step(b.x, .5)*step(.5, 1.));
  a = mix(a, brick, step(q.y, 13.)); a = mix(a, vec3(.35, .85, .25), step(q.y, 15.)*step(13., q.y));
  float cell = floor(gx/36.), hs = h21(vec2(cell, 3.)), py = 36. + floor(hs*3.)*8., in1 = mod(gx, 36.);
  a = mix(a, mix(brick, vec3(1., .78, .15)*(1. - .3*step(6.5, max(b.x, b.y))), step(.5, h21(vec2(floor(gx/8.), 7.)))), step(.35, hs)*step(8., in1)*step(in1, 31.)*step(py, q.y)*step(q.y, py + 7.));
  vec2 co = vec2(mod(gx, 12.) - 6., q.y - py - 14.); co.x /= max(.25, abs(cos(t*5.))); a = mix(a, vec3(1., .85, .2), step(length(co), 4.)*step(.35, hs)*step(8., in1)*step(in1, 31.));
  float j = fract(t*.72), y = 16. + floor(88.*j*(1. - j)); ivec2 m = ivec2((q - vec2(40., y))/2.); float run = step(.5, fract(t*6.)); float o = sprite(m, run > .5 ? 0 : 1); a = mix(a, mix(vec3(1., .3, .2), vec3(1., .85, .6), step(6., float(m.y))), o);
  ivec2 e = ivec2(vec2(mod(gx*1. + floor(t*9.), 97.), q.y - 16.)/1.4); a = mix(a, vec3(.6, .2, .9), sprite(e, 2));
  a = mix(a, vec3(.05, .06, .14), step(80., q.y)); a = mix(a, vec3(1., .4, .3), step(80.5, q.y)*step(82., q.y)*step(q.y, 86.)*step(mod(q.x, 9.), 5.)*step(q.x, 27.)); a = mix(a, vec3(1., .85, .2), step(82., q.y)*step(q.y, 86.)*step(72., q.x)*step(q.x, 72. + mod(floor(t*3.), 66.)));
  vec2 z = vUv*vec2(144., 88.); a *= .82 + .18*smoothstep(0., .35, min(min(fract(z.x), 1. - fract(z.x)), min(fract(z.y), 1. - fract(z.y))));
  a = mix(a, .5 + .5*cos(6.28*(floor(length(q - vec2(72., 44.))/6.)*.13 - t*1.5 + vec3(0., .33, .67))), smoothstep(.45, .8, uCheer)*.55);
  c.rgb = a*1.12;` };

function fairground(add, tick) {
  const B = pile(), F = pile(), PI = Math.PI;
  // round the court: a kerb, a running track, a hedge, the boards
  F.ring(6.3, 6.5, 0, TAU, 0, 0.09, '#d8cfbd').ring(6.5, 9.5, 0, TAU, 0, 0.035, '#b9583f', { top: '#c9694c', faces: 't' }).ring(9.5, 9.7, 0, TAU, 0, 0.09, '#d8cfbd');
  for (const r of [7.25, 8.0, 8.75]) F.ring(r, r + 0.06, 0, TAU, 0, 0.042, '#f7e8d8', { faces: 't' });
  for (let i = 0; i < 24; i++) F.ring(6.55, 9.45, (i / 24) * TAU, (i / 24) * TAU + (i % 6 ? 0.008 : 0.03), 0, 0.043, '#f7e8d8', { faces: 't', seg: 1 });
  const wall = [0.93 * PI, 2.07 * PI]; B.ring(12, 12.35, wall[0], wall[1], 0, 1.5, NAVY, { top: STEEL }).ring(11.95, 12.4, wall[0], wall[1], 1.5, 1.6, STEEL);
  add(ribbon([[11.97, wall[0], wall[1], 0.62, 1.42]], ['PRESS START', 'PLAYER ONE', 'PLAYER TWO', 'READY', 'NEXT ROUND', 'EXTRA LIFE'], { back: '#1b3560', ink: '#8fa8d0', k: 0.8, speed: 0.4 }));
  // the two stands
  const seats = [], pole = [], drop = [], lamps = [];
  const stand = (a0, a1, blocks) => {
    const rows = 9, r0 = 12.9, deep = 0.78, rise = 0.4, y = 1.6, r1 = r0 + rows * deep, yb = y + rows * rise;
    seats.push(...tiers(B, { a0, a1, r0, rows, deep, rise, y, step: '#aebccb', riser: '#7d90a8', bench: '#4f6a92', stair: '#d6dee6', blocks, tone: (b, _i, R) => (R() < 0.62 ? b % 2 : 2 + Math.floor(R() * 4)) }));
    B.ring(r1, r1 + 0.4, a0, a1, 0, yb + 1.2, '#38588a', { top: STEEL }).ring(r1 + 0.42, r1 + 0.5, a0, a1, 1.2, 1.5, ORANGE).ring(r1 - 0.05, r1 + 0.02, a0, a1, yb + 0.15, yb + 0.3, ORANGE);
    // the roof hangs from ribs that rise behind it
    const roof = (k) => ({ r: r1 + 1.3 - k * 6.6, y: yb + 1.9 + Math.sin(k * 1.9) * 1.35 }), bays = blocks * 2, w = (a1 - a0) / bays;
    B.skin(bays * 4, 7, (u, v) => { const q = roof(v), a = a1 - u * (a1 - a0), sag = Math.cos(u * bays * TAU) * 0.1; const [x, z] = polar(a, q.r); return [x, q.y + sag, z]; }, (u) => (Math.floor(u * bays * 0.999) % 2 ? CREAM : ORANGE), { under: (u) => (Math.floor(u * bays * 0.999) % 2 ? '#d8c2a0' : '#c0703a'), lit: 0.3 });
    for (let i = 0; i <= bays; i++) {
      const a = a0 + i * w, P = [0, 0.33, 0.66, 1].map((k) => { const q = roof(k), [x, z] = polar(a, q.r); return [x, q.y + 0.14, z]; }), [fx, fz] = polar(a, r1 + 1.5), [mx, mz] = polar(a, r1 + 2.1);
      B.bar([fx, 0, fz], [mx, yb + 3.6, mz], 0.26, STEEL).bar([mx, yb + 3.6, mz], P[1], 0.1, STEEL).bar([mx, yb + 3.6, mz], P[2], 0.08, STEEL).bar([fx, yb + 1.9, fz], P[0], 0.2, STEEL); for (let k = 0; k < 3; k++) B.bar(P[k], P[k + 1], 0.16, STEEL);
      if (i % 2 === 0) { B.box(0.07, 2.4, 0.07, STEEL, mx, yb + 3.6, mz); pole.push([mx, yb + 5.9, mz, 0.35, 1.7, 1.0, [ORANGE, NAVY, '#ffc53d', RED][(i / 2) % 4]]); }
      const [lx, lz] = polar(a, roof(1).r + 0.05); B.box(0.5, 0.2, 0.24, '#fff6dd', lx, roof(1).y - 0.25, lz, { ry: face(lx, lz), glow: 1.6 }); lamps.push([lx, roof(1).y - 0.15, lz, 1.1, '#ffdf9e']);
      if (i < bays) { const [bx, bz] = polar(a + w / 2, r1 - 0.12); drop.push([bx, yb + 1.15, bz, face(bx, bz), 1.0, 1.5, i % 2 ? NAVY : RED]); }
    }
    const e = roof(1); B.ring(e.r - 0.12, e.r + 0.06, a0, a1, e.y - 0.18, e.y + 0.2, STEEL, { faces: 'tiobe' });
    // end walls and the way in under the seats
    for (const [a, s] of [[a0, 1], [a1, -1]]) { const [x, z] = polar(a - s * 0.012, r0 + rows * deep * 0.5); B.at(x, 0, z, -a + PI / 2, 1, () => B.box(0.24, 1.2, rows * deep, '#31507f', 0, 0, 0)); }
    for (let i = 0; i < blocks; i++) B.ring(r0 - 0.04, r0 + 0.02, a0 + ((i + 0.5) / blocks) * (a1 - a0) - 0.05, a0 + ((i + 0.5) / blocks) * (a1 - a0) + 0.05, 0, 0.95, '#101b30', { seg: 2, faces: 'i' });
  };
  stand(0.955 * PI, 1.445 * PI, 6); stand(1.73 * PI, 2.06 * PI, 4);
  add(people(seats, { tones: ['#e89a55', '#3f6296', '#e8dfd0', '#c4645a', '#dcb56a', '#6d86a8'], dim: 0.72, haze: '#2c4468', far: 0.3 }));
  add(halos([...lamps, ...seats.filter((_, i) => i % (touch ? 9 : 7) === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.5, '#ffffff', 9])], { k: 1.6 }));

  // the hero: a cabinet 13 m tall
  const CX = 9.4, CZ = -34, turn = face(CX, CZ, -1.5, 11), k = 0.8;
  const side = new THREE.Shape(); [[-3.2, 0], [2.3, 0], [2.3, 4], [3.7, 4.9], [3.6, 5.6], [1.7, 6.2], [0.85, 10.5], [2.7, 11.1], [2.7, 13.1], [2.2, 13.5], [-2.6, 13.5], [-3.2, 12.9]].forEach(([x, y], i) => (i ? side.lineTo(x, y) : side.moveTo(x, y))); side.closePath();
  const panel = new THREE.ExtrudeGeometry(side, { depth: 0.45, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 2 }).translate(0, 0, -0.22).rotateY(-PI / 2), trim = new THREE.ExtrudeGeometry(side, { depth: 0.16, bevelEnabled: false }).translate(0, 0, -0.08).rotateY(-PI / 2);
  B.at(CX, 0, CZ, turn, k, () => {
    B.box(16, 0.5, 11, '#8fa3b8', 0, 0, 0.6, { top: '#c6d2dd' }).box(13.4, 0.5, 9, '#7d92aa', 0, 0.5, 0.4, { top: '#d6e0e8' });
    B.at(0, 1, 0, 0, 1, () => {
      for (const s of [-1, 1]) { B.put(panel, '#1c3a72', s * 4.35, 0, 0, { top: '#2b60b8' }).put(trim, '#ffc53d', s * 4.35, 0, 0, { s: [1, 1.006, 1.03], glow: 0.35 }); for (let i = 0; i < 3; i++) B.bar([s * 4.72, 1 + i * 1.1, 2.1], [s * 4.72, 8.4 + i * 1.1, -2.9], 0.5 - i * 0.05, [ORANGE, '#ffc53d', RED][i]); }
      B.box(8.3, 4.2, 5, '#24427a', 0, 0, -0.5, { top: '#2f569c' }).box(8.3, 13, 1.5, '#1b2f58', 0, 0, -2.2);
      B.box(3.4, 2.7, 0.2, '#16264a', 0, 0.6, 2.05).box(3.8, 0.14, 0.26, '#ffc53d', 0, 3.3, 2.05); for (const x of [-0.8, 0.8]) B.box(1.1, 1.5, 0.12, '#101a30', x, 1.4, 2.16).box(0.5, 0.75, 0.1, '#ff6a2b', x, 1.8, 2.22, { glow: -1.8 });
      B.skin(1, 1, (u, v) => [-4.15 + u * 8.3, 4.35 + (v < 0.5 ? 0.45 : 1.65), v < 0.5 ? 3.5 : 1.7], '#ffb25a').box(8.3, 0.7, 0.3, ORANGE, 0, 4.2, 3.3);
      B.box(8.3, 0.5, 2, '#16264a', 0, 10.6, 0.7).box(8.3, 2.3, 4.2, '#1b2f58', 0, 11, 0.3).box(8.3, 0.35, 5.4, '#2b60b8', 0, 13.2, -0.2);
      B.box(8.3, 4.6, 0.3, '#0c1224', 0, 6.05, 1.12, { rx: -0.2 });
      const btn = [['#ff4a3d', 1.0, 0], ['#ffc53d', 2.0, 0.25], ['#3ecf7a', 3.0, 0.15], ['#3f9cff', 1.2, 0.85], ['#ff8fc0', 2.2, 1.1], ['#fff3dc', 3.2, 1.0]]; for (const [c, x, z] of btn) B.drum(0.42, 0.42, 0.2, '#1b2f58', x, 5.42 + z * 0.42, 2.62 - z * 0.62 - 0.05, { rx: 0.58, n: 18 }).drum(0.34, 0.3, 0.36, c, x, 5.45 + z * 0.42, 2.62 - z * 0.62, { rx: 0.58, n: 18, glow: 0.5 });
      B.drum(0.95, 0.8, 0.25, '#1b2f58', -2.2, 5.45, 2.4, { rx: 0.58, n: 24 });
    });
  });
  const stick = pile().drum(0.17, 0.14, 1.7, '#e9eef4', 0, 0, 0).ball(0.62, '#f0382e', 0, 1.95, 0, { top: '#ff7a6a' }).mesh({ rough: 0.25 }); stick.scale.setScalar(k); add(stick);
  const out = (x, y, z, o) => { const c = Math.cos(turn), s = Math.sin(turn); o.position.set(CX + (x * c + z * s) * k, y * k, CZ + (-x * s + z * c) * k); return o; };
  out(-2.2, 6.6, 2.4, stick);
  const glass = out(0, 9.4, 1.42, new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.1), own(GAME))); glass.rotation.set(-0.2, turn, 0, 'YXZ'); glass.scale.setScalar(k); add(glass);
  // words: the marquee, the airship and the big board are three rows of one sheet
  const sheet = paper(1024, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['GRAND ARCADE', 118], ['GOOD GAME', 128], ['MAKE SOME NOISE', 100]].forEach(([s, z], i) => { g.font = `900 ${z}px ${FONT}`; g.fillText(String(s), 512, 88 + i * 170, 980); }); });
  const sign = (row, back, ink, extra = '') => own(`vec2 q = vec2(vUv.x, 1. - (float(${row}) + 1. - vUv.y)*.332); float t = texture2D(uText, q).r; c.rgb = mix(uBack, uInk, t); ${extra}`, { uniforms: { uText: { value: sheet }, uBack: { value: C(back) }, uInk: { value: C(ink).multiplyScalar(1.3) } } });
  const top = out(0, 13.1, 2.78, new THREE.Mesh(new THREE.PlaneGeometry(8.1, 1.75), sign(0, '#c8281e', '#fff1c4', 'float e = min(min(vUv.x*8.1, (1. - vUv.x)*8.1), min(vUv.y*1.75, (1. - vUv.y)*1.75)); float d = step(.5, fract((vUv.x*8.1 + vUv.y*1.75)*1.6 - uTime*1.5)); c.rgb = mix(c.rgb, vec3(1.5, 1.15, .4), step(e, .13)*d); c.rgb *= .9 + .25*uCheer;'))); top.rotation.y = turn; top.scale.setScalar(k); add(top);

  // the coaster: out from behind the left stand, across the gap, round the back
  const road = way([[-35, 5, -8], [-31, 10.5, -21], [-24, 3.2, -29], [-13, 2.4, -25], [-2, 3.4, -23.4], [9, 4.2, -22.6], [20, 3.0, -21.5], [31, 7, -19], [38, 9.5, -30], [27, 5, -43], [8, 12.5, -47], [-8, 5, -42], [-22, 12.5, -45], [-35, 6, -34], [-42, 3, -20]], { fall: 26 }), RAIL = '#f4f7fa', N = road.P.length - 1;
  for (const [o, r, c] of [[0.42, 0.075, RAIL], [-0.42, 0.075, RAIL], [0, 0.17, RED]]) {
    const pts = road.P.filter((_, i) => i % 3 === 0 && i < N).map((p, i, l) => { const q = l[(i + 1) % l.length], dx = q.x - p.x, dz = q.z - p.z, w = Math.hypot(dx, dz) || 1; return V(p.x - (dz / w) * o, p.y - (o ? 0 : 0.42), p.z + (dx / w) * o); });
    B.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), touch ? 140 : 280, r, 5, true), c);
  }
  for (let i = 0; i < N; i += 3) { const p = road.P[i], q = road.P[(i + 1) % N], a = Math.atan2(q.x - p.x, q.z - p.z); B.box(1.0, 0.07, 0.14, RAIL, p.x, p.y - 0.12, p.z, { ry: a }).box(0.1, 0.36, 0.1, RED, p.x, p.y - 0.45, p.z, { ry: a }); if (i % 12 === 0) { const y = heightAt(p.x, p.z) - 0.5; if (Math.abs(p.x - CX) < 6 && p.z > -36) { B.bar([p.x, p.y - 0.4, p.z], [p.x, y, p.z], 0.2, RAIL); continue; } const c = Math.cos(a) * 1.1, s = -Math.sin(a) * 1.1; B.bar([p.x, p.y - 0.4, p.z], [p.x + c, y, p.z + s], 0.16, RAIL).bar([p.x, p.y - 0.4, p.z], [p.x - c, y, p.z - s], 0.16, RAIL); if (p.y > 5) B.bar([p.x + c * 0.5, (p.y + y) / 2, p.z + s * 0.5], [p.x - c * 0.5, (p.y + y) / 2, p.z - s * 0.5], 0.12, RAIL); } }
  const car = pile().box(1.0, 0.5, 1.5, '#ff8a1f', 0, 0.05, 0, { top: '#ffb04a' }).box(1.06, 0.16, 1.56, CREAM, 0, 0.42, 0).box(0.9, 0.7, 0.2, '#22406e', 0, 0.4, -0.6); for (const x of [-0.25, 0.25]) car.drum(0.15, 0.13, 0.4, x > 0 ? '#3f9cff' : '#ffe08a', x, 0.45, -0.1).ball(0.17, '#c98a63', x, 1.0, -0.1).bar([x - 0.12, 0.8, -0.1], [x - 0.16, 1.4, 0.05], 0.07, '#c98a63').bar([x + 0.12, 0.8, -0.1], [x + 0.16, 1.4, 0.05], 0.07, '#c98a63');
  const cars = car.many(12, { rough: 0.35 }), d = new THREE.Object3D(); add(cars);

  // the big wheel, and its cabins that stay level
  const WX = -24, WZ = -40, WR = 9, wa = face(WX, WZ), wheel = pile(), W = 14;
  for (const z of [-0.8, 0.8]) { wheel.put(new THREE.TorusGeometry(WR, 0.16, 6, 56), CREAM, 0, 0, z).put(new THREE.TorusGeometry(WR * 0.62, 0.09, 6, 40), ORANGE, 0, 0, z); for (let i = 0; i < W; i++) { const a = (i / W) * TAU; wheel.bar([0, 0, z * 0.6], [Math.cos(a) * WR, Math.sin(a) * WR, z], 0.13, i % 2 ? RED : CREAM); } }
  for (let i = 0; i < W * 2; i++) { const a = (i / W / 2) * TAU; wheel.ball(0.17, '#ffe39a', Math.cos(a) * WR, Math.sin(a) * WR, 1.02, { glow: -2.2 }); } wheel.put(new THREE.CylinderGeometry(0.9, 0.9, 2.4, 20).rotateX(PI / 2), ORANGE);
  const wm = wheel.mesh({ rough: 0.5 }), hub = new THREE.Group(); hub.position.set(WX, 11.4, WZ); hub.rotation.y = wa; hub.add(wm); add(hub);
  B.at(WX, 0, WZ, wa, 1, () => { for (const z of [-1.5, 1.5]) for (const x of [-4.4, 4.4]) B.bar([0, 11.4, z], [x, -0.5, z * 1.7], 0.4, STEEL); B.box(12, 1.2, 6, '#5d7ba6', 0, -0.4, 0, { top: '#c6d2dd' }); });
  const cab = pile().box(1.5, 0.75, 1.2, CREAM, 0, -1.5, 0, { top: '#ffffff' }).drum(1.05, 0.25, 0.5, '#ffffff', 0, -0.55, 0, { n: 8 }).box(0.08, 1, 0.08, STEEL, -0.6, -1.4, 0).box(0.08, 1, 0.08, STEEL, 0.6, -1.4, 0).many(W, { rough: 0.5 }), hues = [ORANGE, '#3f9cff', '#ffc53d', RED, '#3ecf7a'].map(C); for (let i = 0; i < W; i++) cab.setColorAt(i, hues[i % 5]); hub.add(cab);

  // the big board on legs at the far left, and four masts
  const SX = -20.5, SZ = -20, sa = face(SX, SZ, 3, 6); B.at(SX, 0, SZ, sa, 1, () => { B.truss([-4.4, 0, -0.6], [-4.4, 8.6, -0.6], 0.8, 0.12, STEEL, 9).truss([4.4, 0, -0.6], [4.4, 8.6, -0.6], 0.8, 0.12, STEEL, 9).box(11, 5, 0.7, '#1a2f56', 0, 7.7, 0, { top: '#2b4f8c' }).box(11.4, 0.3, 1.1, ORANGE, 0, 12.7, 0.1).box(11.4, 0.2, 1, STEEL, 0, 7.5, 0.1); for (let i = 0; i < 6; i++) B.box(0.8, 0.3, 0.5, '#fff6dd', -4.6 + i * 1.84, 13, 0.4, { glow: 1.4 }); });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 4.5), own({ main: `vec2 z = vUv*vec2(10.4, 4.5); vec3 a = mix(vec3(.04, .1, .24), vec3(.07, .2, .42), vUv.y); float n = 26., i = floor(vUv.x*n), h = .12 + .3*vn(vec2(i*.7, uTime*2.4)) + uCheer*.5*h21(vec2(i, floor(uTime*9.))); float on = step(vUv.y*1.7, h)*step(.16, fract(vUv.x*n))*step(.2, fract(vUv.y*22.)); a = mix(a, mix(vec3(1., .5, .1), vec3(1., .85, .3), vUv.y*2.4)*1.1, on);
    vec2 q = vec2(vUv.x, 1. - (3. - (vUv.y - .42)/.5)*.332); float t = step(.42, vUv.y)*step(vUv.y, .92)*texture2D(uText, q).r; a = mix(a, vec3(1.25, 1.18, 1.)*(1. + uCheer*.5), t); a = mix(a, vec3(1., .54, .12), step(abs(vUv.y - .375), .008)); c.rgb = a;` }, { uniforms: { uText: { value: sheet } } })); board.position.set(SX + Math.sin(sa) * 0.37, 10.2, SZ + Math.cos(sa) * 0.37); board.rotation.y = sa; add(board);
  const flood = []; for (const a of [1.06, 1.475, 1.7, 1.955]) { const [x, z] = polar(a * PI, 24.5), t = face(x, z); B.truss([x, 0, z], [x, 13.6, z], 0.7, 0.1, '#c2ced9', 12).at(x, 13.6, z, t, 1, () => { B.box(4, 2.3, 0.3, '#b9c6d2', 0, 0, 0.35, { rx: 0.25 }); for (let i = 0; i < 12; i++) B.box(0.66, 0.5, 0.2, '#fffbe8', -1.43 + (i % 4) * 0.95, 0.16 + Math.floor(i / 4) * 0.72, 0.5 + Math.floor(i / 4) * 0.18, { rx: 0.25, glow: 1.5 }); }); flood.push([x + Math.sin(t), 14.8, z + Math.cos(t), 5, '#fff0c8']); }
  add(halos(flood, { k: 0.5, core: 0 }));
  // a town of painted houses on the hills
  const R = rng(19); for (let i = 0; i < (touch ? 22 : 44); i++) { const a = PI * (1 + R()), r = 44 + R() * 26, [x, z] = polar(a, r), y = heightAt(x, z) - 0.3, w = 1.8 + R() * 1.4, h = 1.5 + R() * 1.6; B.at(x, y, z, face(x, z) + (R() - 0.5), 1, () => { B.box(w, h, w, ['#fbeed8', '#f6d9b4', '#e9f0f4', '#f3c9b0'][i % 4], 0, 0, 0).put(drum(4, 0.05), i % 3 ? '#d1563f' : '#3a6aa8', 0, h, 0, { ry: PI / 4, s: [w * 0.86, 1.3, w * 0.86] }).box(0.4, 0.5, 0.05, '#37507a', -w * 0.22, h * 0.45, w / 2).box(0.4, 0.5, 0.05, '#37507a', w * 0.22, h * 0.45, w / 2); }); }
  // the way in at the front: paving, low beds of flowers, posts where the wall ends
  F.ring(13.2, 15.4, 0.06 * PI, 0.94 * PI, 0, 0.03, '#cbb894', { top: '#d8c8a6', faces: 'ti' }).ring(13.1, 13.24, 0.06 * PI, 0.94 * PI, 0, 0.08, '#a8937a').ring(15.36, 15.5, 0.06 * PI, 0.94 * PI, 0, 0.08, '#a8937a'); for (let i = 0; i < 40; i++) { const a = (0.07 + i * 0.022) * PI; F.ring(13.24, 15.36, a, a + 0.004, 0, 0.034, '#a8937a', { faces: 't', seg: 1 }); }
  for (let i = 0; i < 7; i++) { const a = (0.1 + i * 0.118) * PI; F.ring(16.2, 17.6, a, a + 0.27, 0, 0.3, CREAM, { top: '#7a5a3c' }).ring(16.3, 17.5, a + 0.01, a + 0.26, 0.3, 0.46, '#3c7d36', { top: '#66ac48' }); for (let j = 0; j < (touch ? 14 : 34); j++) { const [x, z] = polar(a + 0.02 + hash(i, j) * 0.23, 16.42 + hash(j, i + 9) * 0.96); F.ball(0.09, ['#ff8a5a', '#ffd34a', '#fff6e8', '#f0608a'][(i + (j % 2)) % 4], x, 0.5, z); } }
  for (const a of wall) { const [x, z] = polar(a, 12.18); B.box(0.95, 2.3, 0.95, NAVY, x, 0, z, { ry: -a, top: '#3a66a8' }).box(1.15, 0.2, 1.15, STEEL, x, 2.3, z, { ry: -a }).ball(0.42, ORANGE, x, 2.86, z, { glow: 0.5 }); }
  // a clipped hedge at the foot of the boards
  for (const [a, b] of [[0.94, 1.2], [1.215, 1.49], [1.51, 1.75], [1.77, 2.06]]) B.ring(11.1, 11.8, a * PI, b * PI, 0, 0.55, '#2f6d33', { top: '#5fa347', ao: 0.55 });
  add(B.mesh({ rough: 0.7 }), F.mesh({ take: true, rough: 0.85 }), flags(pole), flags(drop, { hang: true }), confetti([ORANGE, '#ffc53d', '#3f9cff', '#ffffff', RED, '#3ecf7a']));

  // an airship, and balloons a long way off
  const ship = pile().ball(1, CREAM, 0, 0, 0, { s: [5.2, 1.7, 1.7], top: '#ffffff', ao: 0.7 }).put(new THREE.TorusGeometry(1.69, 0.05, 5, 32).rotateY(PI / 2), ORANGE, 0.6, 0, 0).box(1.9, 0.7, 0.8, NAVY, 0.3, -2.25, 0).box(1.6, 0.25, 0.86, '#bfe4ff', 0.4, -1.95, 0); for (const [y, z, x] of [[1.2, 0, 0], [-1.2, 0, 0], [0, 1.2, PI / 2], [0, -1.2, PI / 2]]) ship.box(1.5, 1.7, 0.14, ORANGE, -4.4, y - 0.85 * Math.cos(x), z, { rx: x });
  const air = new THREE.Group(), text = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.15), sign(1, '#fff6e4', '#1f3f74')); text.position.set(0.2, -0.1, 1.72); air.add(ship.mesh({ rough: 0.6 }), text); air.scale.setScalar(1.1); add(air);
  const bal = pile().ball(1, '#ffffff', 0, 0, 0, { s: [1, 1.12, 1] }).drum(0.35, 0.86, 0.75, '#ffffff', 0, -1.35, 0, { n: 14 }).box(0.4, 0.32, 0.4, '#8a5a34', 0, -2.05, 0); for (const [x, z] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) bal.bar([x * 0.18, -1.75, z * 0.18], [x * 0.25, -1.3, z * 0.25], 0.03, '#8a5a34');
  const BA = [[-14, 17, -62, 2.2], [20, 20, -70, 2.6], [27, 14, -52, 1.9], [-38, 19, -50, 2.5], [2, 25, -84, 2.7], [-52, 15, -30, 2.4], [44, 21, -40, 2.4]], bals = bal.many(BA.length, { rough: 0.6 }); BA.forEach((_, i) => bals.setColorAt(i, hues[i % 5])); add(bals);
  trees(add, { leaf: ['#3c7d33', '#86c04c'], n: touch ? 40 : 80, r: [33, 82], s: [1.8, 3.2] });
  tick((time) => {
    const t = beat(time); for (let i = 0; i < 12; i++) { road.pose(t * 0.03 + (i < 6 ? 0 : 0.52) - (i % 6) * 0.0068, d); d.updateMatrix(); cars.setMatrixAt(i, d.matrix); } cars.instanceMatrix.needsUpdate = true;
    d.rotation.set(0, 0, 0); d.scale.setScalar(1); wm.rotation.z = t * 0.12; for (let i = 0; i < W; i++) { const a = (i / W) * TAU + t * 0.12; d.position.set(Math.cos(a) * WR, Math.sin(a) * WR, 0); d.rotation.z = Math.sin(t * 1.1 + i) * 0.06; d.updateMatrix(); cab.setMatrixAt(i, d.matrix); } cab.instanceMatrix.needsUpdate = true;
    d.rotation.set(0, 0, 0); for (let i = 0; i < BA.length; i++) { const b = BA[i]; d.position.set(b[0] + Math.sin(t * 0.05 + i) * 3, b[1] + Math.sin(t * 0.21 + i * 2) * 0.8, b[2]); d.scale.setScalar(b[3]); d.updateMatrix(); bals.setMatrixAt(i, d.matrix); } bals.instanceMatrix.needsUpdate = true; d.scale.setScalar(1);
    air.position.set(-10 + Math.sin(t * 0.045) * 14, 12.6 + Math.sin(t * 0.3) * 0.35, -46); air.rotation.set(0, Math.cos(t * 0.045) * 0.16, Math.sin(t * 0.4) * 0.015);
    stick.rotation.set(0.5 + Math.sin(t * 2.1) * 0.2, turn, Math.sin(t * 1.4) * 0.3);
  });
}
