// the fairground, at dusk, when the lamps have come on: the court is a floor of square lights that plays with whoever stands on it. A striped big top
// holds the crowd on the left, two prize booths on the right. Behind the rival a big wheel turns, a coaster goes round it all, a cabinet
// as tall as a house plays its own game, and a high striker sends its puck up whenever a blow lands. Fireworks a long way off.
import * as THREE from 'three';
import { touch, V, OUT } from '../gfx.js';
import { rng, C, TAU, trees, heightAt, corners, shafts, mist, burst, hump, stage, mood } from '../land.js';
import { fans } from '../crowd.js';
import { face, polar, pile, own, paper, FONT, halos, flags, confetti, tiers, way, live } from '../yard.js';

const NAVY = '#22305e', STEEL = '#8f86b8', ORANGE = '#ff8a1f', CREAM = '#fff0d6', RED = '#e8463a', VIOLET = '#6a4bd0', PI = Math.PI, R0 = 10.1, PTS = corners(56, R0);
/** @type {any} */
export default {
  key: 'Game', name: 'The Grand Arcade',
  sky: { top: '#141a52', mid: '#5b4296', low: '#ff9468', cloud: 0.5, cloudC: '#ff9f8a', cloudS: '#3f3478', stars: 0.6 }, sun: { at: [-7, 10, 8], sky: [-0.18, 0.02, -0.98], c: '#ffd9b4', k: 2.3 }, hemi: ['#a594e8', '#6a3f52', 0.85], fog: ['#a2608a', 30, 150], exp: 1.05, env: 0.5,
  ground: { a: '#171a3c', b: '#252a5c', c: '#0b0c20', dirt: '#4a4a78', line: '#fff2c8', glow: '#ffb03a', metal: '#e8b860' },
  court: { pts: PTS, edge: `${R0} - r`, rough: 0.24, worn: 0.12, wall: '#3a1f3a', wallH: 5, lamp: '#ffc46a', lampN: 40, lampR: 13, lampY: 2.4, lampK: 1.1, hero: [9.5, -40, 9, 14], heroC: '#c86a8a', pool: 0.4, gloss: 1.1,
    look: `const float W_ = .5; vec2 cl = floor(q/W_), f = abs(fract(q/W_) - .5); float id = h21(cl + 3.), e = (.5 - max(f.x, f.y))*W_, rq = length(cl + .5)*W_, sq = max(abs(cl.x + .5), abs(cl.y + .5))*W_; tc = (cl + .5)*W_; float in_ = smoothstep(.012, .03 + px*.4, e);
      g = mix(uC, mix(uA, uB, id), in_); H = smoothstep(0., .05, e)*.012; ro = mix(.6, .13 + n2*.12, in_); S = (1. - in_)*.5; float cap = in_*(.72 + .28*smoothstep(.0, .2, e));
      // the floor plays by itself: colour wanders over it, and round the edge arrows chase
      vec3 hu = hue(rq*.06 - uTime*.03 + n*.35); float on = step(.8, vn(cl*.31 + uTime*.12) + id*.22); em += hu*cap*(.045 + on*.2);
      float ar = step(6.3, rq)*step(rq, 9.35), dir_ = mod(atan(tc.y, tc.x)*10.1859 + abs(rq - 7.8)*1.1 - uTime*1.3, 4.); em += mix(vec3(1., .22, .3), vec3(1., .62, .1), step(7.8, rq))*cap*ar*step(dir_, 1.4)*(.42 + uCheer*.5); em += vec3(.25, .4, 1.)*cap*ar*step(1.4, dir_)*.05;
      L = max(L, ln(r - 9.55, .02)); { float k = fract(an*12.7324) - .5; vec2 b = vec2(k*r*.0785398, r - 9.8); float d = length(b), c_ = step(.5, fract(floor(an*12.7324)*.5 + floor(uTime*1.2)*.5)); em += vec3(1., .72, .3)*((1. - smoothstep(.07, .07 + px, d))*(.5 + c_*1.1) + exp(-d*9.)*(.12 + c_*.25)); g = mix(g, vec3(.3, .04, .05), step(9.62, r)); }`,
    resp: 'float rg = max(abs(tc.x - h_.x), abs(tc.y - h_.y)), front = age*7.5; float w = hk*exp(-age*.85); em += hue(rg*.11 + h_.z*.37)*cap*w*(step(front - 1.1, rg)*step(rg, front)*1.9 + step(rg, front)*step(.6, h21(cl + floor(uNow*7.)))*.5*exp(-age*.6));' },
  terrain: { y: -0.4, a: '#33284a', b: '#54385a', rough: 0.9, gloss: 0.2, pool: 0.3, look: 'vec2 br = vec2(138.*an/6.28318, r*1.35); br.x += mod(floor(br.y), 2.)*.5; vec2 bf = fract(br), bi = floor(br); float jn = 1. - smoothstep(.03, .07 + px*.6, min(min(bf.x, 1. - bf.x)*r/22., min(bf.y, 1. - bf.y))), bh = h21(bi); g = mix(uA, uB, n2*.6 + bh*.5)*(.7 + bh*.28 + n3*.16); g = mix(g, vec3(.44, .22, .2)*(.7 + bh*.5), step(.5, fract(bi.y*.25))*smoothstep(26., 11., r)*.6); g *= 1. - jn*.55; H = -jn*.02 + bh*.004; ro = .72 + bh*.2; { vec2 cq = q*2.3; float cr = h21(floor(cq)); g = mix(g, hue(cr*7.)*.8, step(.955, cr)*smoothstep(.16, .12, length((fract(cq) - .5)*vec2(1., 1.7)))*fine*smoothstep(24., 12., r)); } em += vec3(1., .5, .2)*.05*smoothstep(26., 10., r);' },
  land: { hills: 0.7, rough: 0, near: 34 }, air: { n: 70, color: '#ffd9a0', size: 0.045, drift: [0.2, 0.05], rise: 0.12 }, glow: [0.5, 1.04],
  event: () => stage(20), build: fairground,
};

/** The game on the cabinet, drawn in square dots: hills, bricks, coins, one who runs and jumps. */
const GAME = { head: `
  float sprite(ivec2 p, int k){ if (p.x < 0 || p.y < 0 || p.x > 7 || p.y > 7) return 0.; int r[8]; if (k == 0) r = int[8](102, 60, 126, 90, 60, 60, 36, 0); else if (k == 1) r = int[8](195, 60, 126, 90, 60, 60, 36, 0); else r = int[8](36, 126, 255, 219, 255, 126, 60, 0); return float((r[p.y] >> p.x) & 1); }`,
main: `vec2 q = floor(vUv*vec2(144., 88.)); float t = uTime, s = floor(t*12.), gx = q.x + s;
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
  ivec2 e = ivec2(vec2(mod(gx*1. + floor(t*4.), 97.), q.y - 16.)/1.4); a = mix(a, vec3(.6, .2, .9), sprite(e, 2));
  a = mix(a, vec3(.05, .06, .14), step(80., q.y)); a = mix(a, vec3(1., .4, .3), step(80.5, q.y)*step(82., q.y)*step(q.y, 86.)*step(mod(q.x, 9.), 5.)*step(q.x, 27.)); a = mix(a, vec3(1., .85, .2), step(82., q.y)*step(q.y, 86.)*step(72., q.x)*step(q.x, 72. + mod(floor(t*3.), 66.)));
  vec2 z = vUv*vec2(144., 88.); a *= .82 + .18*smoothstep(0., .35, min(min(fract(z.x), 1. - fract(z.x)), min(fract(z.y), 1. - fract(z.y))));
  a = mix(a, .5 + .5*cos(6.28*(floor(length(q - vec2(72., 44.))/6.)*.13 - t*.7 + vec3(0., .33, .67))), smoothstep(.45, .8, uCheer)*.55);
  c.rgb = a*1.12;` };

function fairground(add, tick) {
  const B = pile(), seats = /** @type {any[]} */ ([]), pole = /** @type {any[]} */ ([]), drop = /** @type {any[]} */ ([]), lamps = /** @type {any[]} */ ([]), bulbs = /** @type {any[]} */ ([]);
  // the edge of the court: a red lip with a row of bulbs in brass, lights under it
  B.sweep(PTS, [[-0.06, 0], [-0.03, 0.1], [0.12, 0.17], [0.34, 0.17], [0.44, 0.06], [0.44, -0.12], [0.36, -0.14], [0.36, -0.24], [0.5, -0.28], [0.62, -0.7]], ['#b98a3a', '#f0c66a', '#c23a34', '#e8b860', '#8a2430', '#5a1a28', '#ff9a4a', '#5a1a28', '#3a1a38'], { glow: [0, 0, 0, 0, 0, 0, 1.3, 0, 0] });
  for (let i = 0; i < 56; i++) { const [x, z] = polar(((i + 0.5) / 56) * TAU, R0 + 0.22); B.ball(0.085, '#ffd98a', x, 0.2, z, { glow: i % 2 ? 1.9 : -1.9 }); }
  const stand = (a0, a1, blocks) => {
    const rows = 8, r0 = 12.9, deep = 0.78, rise = 0.4, y = 1.6, r1 = r0 + rows * deep, yb = y + rows * rise;
    seats.push(...tiers(B, { a0, a1, r0, rows, deep, rise, y, gap: 0.46, fill: 1, step: '#7a4a5e', riser: '#4a2c52', bench: '#a8503f', stair: '#c98a5a', blocks, tone: (b, _i, R) => (R() < 0.62 ? b % 2 : 2 + Math.floor(R() * 4)) }));
    B.ring(r1, r1 + 0.4, a0, a1, 0, yb + 1.2, '#3a2858', { top: '#7a5a8c' }).ring(r1 + 0.42, r1 + 0.5, a0, a1, 1.2, 1.5, ORANGE).ring(r1 - 0.05, r1 + 0.02, a0, a1, yb + 0.15, yb + 0.3, ORANGE);
    // the roof hangs from ribs that rise behind it
    const roof = (k) => ({ r: r1 + 1.3 - k * 6.6, y: yb + 1.9 + Math.sin(k * 1.9) * 1.35 }), bays = blocks * 2, w = (a1 - a0) / bays;
    B.skin(bays * 4, 7, (u, v) => { const q = roof(v), a = a1 - u * (a1 - a0), sag = Math.cos(u * bays * TAU) * 0.1; const [x, z] = polar(a, q.r); return [x, q.y + sag, z]; }, (u) => (Math.floor(u * bays * 0.999) % 2 ? CREAM : RED), { under: (u) => (Math.floor(u * bays * 0.999) % 2 ? '#e0b888' : '#b8452f'), lit: 0.16 });
    for (let i = 0; i <= bays; i++) {
      const a = a0 + i * w, P = [0, 0.33, 0.66, 1].map((k) => { const q = roof(k), [x, z] = polar(a, q.r); return [x, q.y + 0.14, z]; }), [fx, fz] = polar(a, r1 + 1.5), [mx, mz] = polar(a, r1 + 2.1);
      B.bar([fx, 0, fz], [mx, yb + 3.6, mz], 0.26, STEEL).bar([mx, yb + 3.6, mz], P[1], 0.1, STEEL).bar([mx, yb + 3.6, mz], P[2], 0.08, STEEL).bar([fx, yb + 1.9, fz], P[0], 0.2, STEEL); for (let k = 0; k < 3; k++) B.bar(P[k], P[k + 1], 0.16, STEEL);
      if (i % 2 === 0) { B.box(0.07, 2.4, 0.07, STEEL, mx, yb + 3.6, mz); pole.push([mx, yb + 5.9, mz, 0.35, 1.7, 1.0, [ORANGE, VIOLET, '#ffc53d', RED][(i / 2) % 4]]); }
      const [lx, lz] = polar(a, roof(1).r + 0.05); B.box(0.5, 0.2, 0.24, '#fff6dd', lx, roof(1).y - 0.25, lz, { ry: face(lx, lz), glow: 1.6 }); lamps.push([lx, roof(1).y - 0.15, lz, 1.1, '#ffdf9e']);
      if (i < bays) { const [bx, bz] = polar(a + w / 2, r1 - 0.12); drop.push([bx, yb + 1.15, bz, face(bx, bz), 1.0, 1.5, i % 2 ? VIOLET : RED]); }
    }
    const e = roof(1); B.ring(e.r - 0.12, e.r + 0.06, a0, a1, e.y - 0.18, e.y + 0.2, STEEL, { faces: 'tiobe' });
    // end walls and the way in under the seats
    for (const [a, s] of [[a0, 1], [a1, -1]]) { const [x, z] = polar(a - s * 0.012, r0 + rows * deep * 0.5); B.at(x, 0, z, -a + PI / 2, 1, () => B.box(0.24, 1.2, rows * deep, '#3a2858', 0, 0, 0)); }
    for (let i = 0; i < blocks; i++) B.ring(r0 - 0.04, r0 + 0.02, a0 + ((i + 0.5) / blocks) * (a1 - a0) - 0.05, a0 + ((i + 0.5) / blocks) * (a1 - a0) + 0.05, 0, 0.95, '#101b30', { seg: 2, faces: 'i' });
  };
  stand(0.94 * PI, 1.375 * PI, 6);
  // festoons from the top of the big top out to the booths, with a lamp every metre
  const rope = (/** @type {number[]} */ p, /** @type {number[]} */ q, sag = 2, n = 16) => { let was = p; for (let i = 1; i <= n; i++) { const k = i / n, at = [0, 1, 2].map((j) => (p[j] ?? 0) + ((q[j] ?? 0) - (p[j] ?? 0)) * k - (j === 1 ? Math.sin(k * PI) * sag : 0)); B.bar(was, at, 0.035, '#2a2040'); const [x = 0, y = 0, z = 0] = at; if (i < n) { B.ball(0.12, i % 3 ? '#ffcf7a' : '#ff8fb0', x, y - 0.14, z, { glow: 1.7 }); bulbs.push([x, y - 0.14, z, 1.1, i % 3 ? '#ffb75a' : '#ff6f9a', 0]); } was = at; } };
  booths(add, B, seats, bulbs); wheel(add, tick, B, bulbs); striker(add, tick, B, bulbs);
  B.truss([-4.4, -0.4, -13.4], [-4.4, 8.2, -13.4], 0.5, 0.08, STEEL, 8).truss([12.6, -0.4, -10.8], [12.6, 8.0, -10.8], 0.5, 0.08, STEEL, 8); rope([-4.4, 8.1, -13.4], [12.6, 7.9, -10.8], 1.5, 22); rope([-4.4, 8.1, -13.4], [3.3, 9.6, -20.5], 1.0, 10); rope([3.3, 9.6, -20.5], [12.6, 7.9, -10.8], 1.2, 13); rope([-4.4, 8.1, -13.4], [-12.8, 8.6, -7.6], 1.0, 9);

  // a cabinet as tall as a house that plays its own game
  const CX = -3.6, CZ = -27.5, turn = face(CX, CZ, -1.5, 11), k = 0.62;
  const side = new THREE.Shape(); [[-3.2, 0], [2.3, 0], [2.3, 4], [3.7, 4.9], [3.6, 5.6], [1.7, 6.2], [0.85, 10.5], [2.7, 11.1], [2.7, 13.1], [2.2, 13.5], [-2.6, 13.5], [-3.2, 12.9]].forEach(([x, y], i) => (i ? side.lineTo(x, y) : side.moveTo(x, y))); side.closePath();
  const panel = new THREE.ExtrudeGeometry(side, { depth: 0.45, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 2 }).translate(0, 0, -0.22).rotateY(-PI / 2), trim = new THREE.ExtrudeGeometry(side, { depth: 0.16, bevelEnabled: false }).translate(0, 0, -0.08).rotateY(-PI / 2);
  B.at(CX, 0, CZ, turn, k, () => {
    B.box(16, 0.5, 11, '#8fa3b8', 0, 0, 0.6, { top: '#c6d2dd' }).box(13.4, 0.5, 9, '#7d92aa', 0, 0.5, 0.4, { top: '#d6e0e8' });
    B.at(0, 1, 0, 0, 1, () => {
      for (const s of [-1, 1]) { B.put(panel, '#1c3a72', s * 4.35, 0, 0, { top: '#2b60b8' }).put(trim, '#ffc53d', s * 4.35, 0, 0, { s: [1, 1.006, 1.03], glow: 0.35 }); for (let i = 0; i < 3; i++) B.bar([s * 4.72, 1 + i * 1.1, 2.1], [s * 4.72, 8.4 + i * 1.1, -2.9], 0.5 - i * 0.05, [ORANGE, '#ffc53d', RED][i], { glow: 0.25 }); }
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
  const sheet = paper(1024, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['GRAND ARCADE', 118], ['GOOD GAME', 128], ['PRINCETON TOWER', 98]].forEach(([s, z], i) => { g.font = `900 ${z}px ${FONT}`; g.fillText(String(s), 512, 88 + i * 170, 980); }); });
  const sign = (row, back, ink, extra = '') => own(`vec2 q = vec2(vUv.x, 1. - (float(${row}) + 1. - vUv.y)*.332); float t = texture2D(uText, q).r; c.rgb = mix(uBack, uInk, t); ${extra}`, { uniforms: { uText: { value: sheet }, uBack: { value: C(back) }, uInk: { value: C(ink).multiplyScalar(1.3) } } });
  const top = out(0, 13.1, 2.78, new THREE.Mesh(new THREE.PlaneGeometry(8.1, 1.75), sign(0, '#c8281e', '#fff1c4', 'float e = min(min(vUv.x*8.1, (1. - vUv.x)*8.1), min(vUv.y*1.75, (1. - vUv.y)*1.75)); float d = step(.5, fract((vUv.x*8.1 + vUv.y*1.75)*1.6 - uTime*.6)); c.rgb = mix(c.rgb, vec3(1.5, 1.15, .4), step(e, .13)*d); c.rgb *= .9 + .25*uCheer;'))); top.rotation.y = turn; top.scale.setScalar(k); add(top);

  // the coaster: out from behind the left stand, across the gap, round the back
  const road = way([[-35, 5, -8], [-31, 10.5, -21], [-24, 3.2, -29], [-13, 2.4, -25], [-2, 3.4, -23.4], [9, 4.2, -22.6], [20, 3.0, -21.5], [31, 7, -19], [38, 9.5, -30], [27, 5, -43], [8, 12.5, -47], [-8, 5, -42], [-22, 12.5, -45], [-35, 6, -34], [-42, 3, -20]], { fall: 20 }), RAIL = '#c9b8e6', N = road.P.length - 1;
  for (const [o, r, c] of [[0.42, 0.075, RAIL], [-0.42, 0.075, RAIL], [0, 0.17, RED]]) {
    const pts = road.P.filter((_, i) => i % 3 === 0 && i < N).map((p, i, l) => { const q = l[(i + 1) % l.length], dx = q.x - p.x, dz = q.z - p.z, w = Math.hypot(dx, dz) || 1; return V(p.x - (dz / w) * o, p.y - (o ? 0 : 0.42), p.z + (dx / w) * o); });
    B.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), touch ? 140 : 280, r, 5, true), c);
  }
  for (let i = 0; i < N; i += 3) { const p = road.P[i], q = road.P[(i + 1) % N], a = Math.atan2(q.x - p.x, q.z - p.z); B.box(1.0, 0.07, 0.14, RAIL, p.x, p.y - 0.12, p.z, { ry: a }).box(0.1, 0.36, 0.1, RED, p.x, p.y - 0.45, p.z, { ry: a }); if (i % 12 === 0) { const y = heightAt(p.x, p.z) - 0.5; if (Math.abs(p.x + 3.6) < 6 && p.z > -30) { B.bar([p.x, p.y - 0.4, p.z], [p.x, y, p.z], 0.2, RAIL); continue; } const c = Math.cos(a) * 1.1, s = -Math.sin(a) * 1.1; B.bar([p.x, p.y - 0.4, p.z], [p.x + c, y, p.z + s], 0.16, RAIL).bar([p.x, p.y - 0.4, p.z], [p.x - c, y, p.z - s], 0.16, RAIL); if (p.y > 5) B.bar([p.x + c * 0.5, (p.y + y) / 2, p.z + s * 0.5], [p.x - c * 0.5, (p.y + y) / 2, p.z - s * 0.5], 0.12, RAIL); } }
  for (let i = 0; i < N; i += 7) { const p = road.P[i]; if (p) { B.ball(0.1, i % 14 ? '#ffc861' : '#ff6fae', p.x, p.y + 0.02, p.z, { glow: 1.6 }); if (i % 14 === 0) bulbs.push([p.x, p.y, p.z, 0.8, i % 28 ? '#ff6fae' : '#ffc861', 0]); } }
  const car = pile().box(1.0, 0.5, 1.5, '#ff8a1f', 0, 0.05, 0, { top: '#ffb04a' }).box(1.06, 0.16, 1.56, CREAM, 0, 0.42, 0).box(0.9, 0.7, 0.2, '#22406e', 0, 0.4, -0.6); for (const x of [-0.25, 0.25]) car.drum(0.15, 0.13, 0.4, x > 0 ? '#3f9cff' : '#ffe08a', x, 0.45, -0.1).ball(0.17, '#c98a63', x, 1.0, -0.1).bar([x - 0.12, 0.8, -0.1], [x - 0.16, 1.4, 0.05], 0.07, '#c98a63').bar([x + 0.12, 0.8, -0.1], [x + 0.16, 1.4, 0.05], 0.07, '#c98a63');
  const cars = car.many(6, { rough: 0.35 }), d = new THREE.Object3D(); add(cars);

  tents(B, lamps); fireworks(add);
  // an airship with lights along its belly
  const ship = pile().ball(1, CREAM, 0, 0, 0, { s: [5.2, 1.7, 1.7], top: '#ffffff', ao: 0.7 }).put(new THREE.TorusGeometry(1.69, 0.05, 5, 32).rotateY(PI / 2), ORANGE, 0.6, 0, 0).box(1.9, 0.7, 0.8, NAVY, 0.3, -2.25, 0).box(1.6, 0.25, 0.86, '#bfe4ff', 0.4, -1.95, 0); for (const [y, z, x] of [[1.2, 0, 0], [-1.2, 0, 0], [0, 1.2, PI / 2], [0, -1.2, PI / 2]]) ship.box(1.5, 1.7, 0.14, ORANGE, -4.4, y - 0.85 * Math.cos(x), z, { rx: x });
  const air = new THREE.Group(), text = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.15), sign(1, '#fff6e4', '#1f3f74')); text.position.set(0.2, -0.1, 1.72); air.add(ship.mesh({ rough: 0.6 }), text); air.scale.setScalar(1.1); add(air);
  trees(add, { leaf: ['#231c40', '#5a3f66'], n: touch ? 26 : 50, r: [36, 82], s: [1.8, 3.4] });
  add(B.mesh({ rough: 0.55, take: true, bounce: '#ff9a4a', shade: 0.5 }), flags(pole), flags(drop, { hang: true }), confetti([ORANGE, '#ffc53d', '#3f9cff', '#ffffff', RED, '#3ecf7a']), halos([...lamps, ...bulbs], { k: 1.15, core: 0.25 }));
  add(fans(seats, { tones: ['#e89a55', '#5a6fc0', '#e8dfd0', '#d8506a', '#dcb56a', '#7a5ac0'], dim: 0.75, key: '#ffb070', gaps: 0.2, stick: 'rainbow' }));
  add(halos(seats.filter((_, i) => i % (touch ? 12 : 9) === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.5, '#ffffff', 9]), { k: 1.6 }));
  add(shafts([[-24, -40, 3], [18, -52, -4], [30, -40, -8]].map(([x = 0, z = 0, lean = 0]) => ({ a: [x, 0, z], b: [x + lean * 2, 46, z - 6], w0: 0.5, w1: 6, k: 0.8 })), { color: '#c9a4ff', k: 0.24 }), mist([[-6, -1, -31, 60, 5, 0], [26, -1, -26, 40, 5, -0.6]], { color: '#c07898', k: 0.35 }));
  add(burst({ kind: 2, color: '#ffc53d', color2: '#ff5a8a', n: 26, size: 0.15, out: 2.8, up: 3.6, fall: 3, life: 1.8 }), burst({ kind: 1, color: '#ffcf6a', color2: '#7a9cff', n: 26, size: 0.16, out: 2.6, up: 3.4, fall: 3.6, life: 1.0 }));
  tick((t) => {
    // one train: it climbs and rolls, with one drop on the far side
    for (let i = 0; i < 6; i++) { road.pose(t * 0.0075 - i * 0.0068, d); d.updateMatrix(); cars.setMatrixAt(i, d.matrix); } cars.instanceMatrix.needsUpdate = true;
    air.position.set(-14 + Math.sin(t * 0.022) * 12, 14.4 + Math.sin(t * 0.2) * 0.3, -60); air.rotation.set(0, Math.cos(t * 0.022) * 0.16, Math.sin(t * 0.3) * 0.012);
    stick.rotation.set(0.5 + Math.sin(t * 0.9) * 0.2, turn, Math.sin(t * 0.7) * 0.3);
  });
}

// ---------------------------------------------------------------- two prize booths, two floors each: shelves below, the crowd above
function booths(add, B, seats, bulbs) {
  const R = rng(6), toys = ['#ff6f9a', '#5ac8ff', '#ffd34a', '#7be08a', '#c08aff', '#ff9a4a']; void add;
  for (const [az = 0, r = 0, w = 0, c1 = RED, y1 = 3.3] of /** @type {[number, number, number, string, number][]} */ ([[50, 15.6, 7.6, '#2f8fd8', 3.1], [76, 14.6, 7.8, RED, 3.3], [63, 22.5, 9.5, VIOLET, 6.2]])) {
    const [X, Z] = polar((az - 90) * (PI / 180), r), ry = face(X, Z), c = Math.cos(ry), s = Math.sin(ry), h = w / 2;
    B.at(X, -0.4, Z, ry, 1, () => {
      B.box(w, 0.5, 4.6, '#4a2c52', 0, 0, -0.6, { top: '#7a4a5e' }).box(w, y1, 0.3, '#7a2f3f', 0, 0.4, -2.7).box(w, 0.9, 0.5, c1, 0, 0.5, 1.4, { top: '#ffcf9a', ao: 0.6 }).box(w + 0.2, 0.12, 0.8, '#ffcf7a', 0, 1.4, 1.4); for (const e of [-1, 1]) B.box(0.34, y1 + 3.4, 0.34, CREAM, e * h, 0, 1.6).box(0.34, y1 + 3.6, 0.34, CREAM, e * h, 0, -2.6);
      // shelves of prizes, lit from above
      for (let q = 0; q < 2; q++) { B.box(w - 0.6, 0.1, 0.9, '#c98a5a', 0, 1.0 + q * 1.05, -2.0); for (let i = 0; i < w * 1.6; i++) { const x = -h + 0.6 + i * 0.6, col = toys[Math.floor(R() * 6)] ?? RED, y = 1.1 + q * 1.05; B.ball(0.24, col, x, y + 0.24, -1.9).ball(0.17, col, x, y + 0.58, -1.86); for (const e of [-1, 1]) B.ball(0.07, col, x + e * 0.11, y + 0.74, -1.86); } } B.box(w - 0.4, 0.1, 0.2, '#ffd28a', 0, y1 - 0.1, 0.9, { glow: 1.3 });
      // the scalloped awning, the floor above it, its rail, and the striped roof
      const n = Math.round(w * 1.25); B.skin(n * 4, 5, (u, v) => { const x = (0.5 - u) * (w + 0.5); return [x, y1 + 0.35 - v * 0.75 - (v > 0.85 ? Math.abs(Math.sin(u * n * PI)) * 0.3 : 0), 1.5 + v * 1.15]; }, (u) => (Math.floor(u * n * 0.9999) % 2 ? CREAM : c1), { under: '#c98a5a', lit: 0.25 });
      B.box(w + 0.1, 0.3, 4.6, '#6a3f52', 0, y1 + 0.2, -0.6, { top: '#a8705a' }).box(w, 0.56, 0.1, c1, 0, y1 + 0.5, 1.62, { top: '#ffcf9a', ao: 0.6 }).box(w + 0.1, 0.09, 0.18, '#ffe0a0', 0, y1 + 1.04, 1.62);
      const top = y1 + 3.6; B.skin(n * 4, 6, (u, v) => { const x = (u - 0.5) * (w + 1.1) * (1 - v * 0.82); return [x, top + v * v * 1.5 + v * 0.7, 2.2 - v * 2.7]; }, (u) => (Math.floor(u * n * 0.9999) % 2 ? CREAM : c1), { under: '#c06a4a', lit: 0.3 }).skin(8, 6, (u, v) => { const x = (w + 1.1) / 2 * (1 - v * 0.82), z = 2.2 - u * 5.4; return [x, top + v * v * 1.5 + v * 0.7, z * (1 - v) + -0.5 * v]; }, c1, { under: '#c06a4a' }).skin(8, 6, (u, v) => { const x = (-(w + 1.1) / 2) * (1 - v * 0.82), z = -3.2 + u * 5.4; return [x, top + v * v * 1.5 + v * 0.7, z * (1 - v) + -0.5 * v]; }, c1, { under: '#c06a4a' });
      B.ball(0.3, '#ffd34a', 0, top + 2.5, -0.5, { glow: 1 }); for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * (w + 1); B.ball(0.1, '#ffd98a', x, top - 0.12, 2.2, { glow: i % 2 ? 1.8 : -1.8 }); }
    });
    for (const x of [-h * 0.6, 0, h * 0.6]) bulbs.push([X + x * c + 1.6 * s, y1 - 0.7, Z - x * s + 1.6 * c, 3.2, '#ff9f4a', 0], [X + x * c + 2.2 * s, y1 + 3.0, Z - x * s + 2.2 * c, 2.2, '#ffb35a', 0]);
    for (let i = 0; i < w * 4.4; i++) { const row = i % 2, x = -h + 0.5 + (Math.floor(i / 2) * (w - 1)) / (w * 2.2), z = 1.1 - row * 0.9; seats.push([X + x * c + z * s, y1 + 0.42 + row * 0.35, Z - x * s + z * c, ry]); }
  }
}

// ---------------------------------------------------------------- the big wheel: a turn in five minutes, its lamps in patterns, all of them at once for the event
function wheel(add, tick, B, bulbs) {
  const X = 10.4, Y = 11.2, Z = -40, WR = 10, W = 16, wa = face(X, Z, -2, 10), P = pile(), u = { uFull: { value: 0 } }, d = new THREE.Object3D();
  for (const z of [-0.9, 0.9]) { P.put(new THREE.TorusGeometry(WR, 0.17, 6, 72), CREAM, 0, 0, z).put(new THREE.TorusGeometry(WR * 0.86, 0.1, 5, 64), RED, 0, 0, z).put(new THREE.TorusGeometry(WR * 0.4, 0.09, 5, 40), ORANGE, 0, 0, z); for (let i = 0; i < W; i++) { const a = (i / W) * TAU, b = a + TAU / W; P.bar([0, 0, z * 0.6], [Math.cos(a) * WR, Math.sin(a) * WR, z], 0.14, '#e0c0d8').bar([Math.cos(a) * WR * 0.86, Math.sin(a) * WR * 0.86, z], [Math.cos(b) * WR, Math.sin(b) * WR, z], 0.07, CREAM); } }
  P.put(new THREE.CylinderGeometry(1.0, 1.0, 2.6, 24).rotateX(PI / 2), RED).put(new THREE.CylinderGeometry(0.66, 0.66, 2.8, 24).rotateX(PI / 2), '#ffd34a', 0, 0, 0, { glow: 0.8 });
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.position.set(X, Y, Z); hub.rotation.y = wa; hub.add(spin); spin.add(P.mesh({ rough: 0.5, shade: 1 })); add(hub);
  // the lamps: in rows out along the spokes and round the rim, drawn as points on the wheel's own face
  const l = /** @type {number[]} */ ([]), s = /** @type {number[]} */ ([]); for (let i = 0; i < W * 2; i++) for (let k = 2; k <= 12; k++) { const a = (i / (W * 2)) * TAU, r = (k / 12) * WR; if (i % 2 && k < 7) continue; l.push(Math.cos(a) * r, Math.sin(a) * r, 1.15); s.push(k / 12, i / (W * 2)); } for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU; l.push(Math.cos(a) * WR * 1.02, Math.sin(a) * WR * 1.02, 1.15); s.push(1.1, i / 96); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 2));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...live, ...u }, vertexShader: `attribute vec2 s; uniform float uTime, uH, uCheer, uFull; varying vec3 vC; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); float a = s.y*6.28318, m = floor(mod(uTime*.12, 3.)); float p = m < .5 ? step(.5, fract(s.x*2. - uTime*.35)) : m < 1.5 ? step(.5, fract(s.y*8. + s.x - uTime*.2)) : step(.35, fract(s.y*16. + floor(s.x*6.)*.5 - uTime*.25)); p = max(max(p*.75 + .12, uCheer), uFull*(.75 + .25*sin(uTime*6. - s.x*14.))); vC = (.55 + .5*cos(6.28318*(s.x*.55 + s.y*(m + 1.) - uTime*.05 + vec3(0., .33, .67))) + vec3(.35, .18, .05))*p*(1. + uFull*.7); gl_PointSize = (.62 + uFull*.35)*projectionMatrix[1][1]*uH*.5/-mv.z; gl_Position = projectionMatrix*mv; }`, fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5)*2., a = max(0., 1. - d); gl_FragColor = vec4(vC*(a*a*.8 + smoothstep(.42, .2, d)*1.5), 1.); ${OUT} }` })); pts.frustumCulled = false; spin.add(pts);
  const legs = B; legs.at(X, 0, Z, wa, 1, () => { for (const z of [-1.8, 1.8]) for (const x of [-5.2, 5.2]) legs.bar([0, Y, z], [x, -1.5, z * 1.8], 0.5, STEEL); legs.box(15, 1.6, 7, '#4a2c52', 0, -1.4, 0, { top: '#7a4a5e' }); });
  const cab = pile().drum(0.95, 0.8, 0.85, '#ffffff', 0, -1.75, 0, { n: 12 }).drum(1.1, 0.25, 0.55, '#ffffff', 0, -0.5, 0, { n: 12 }).drum(0.86, 0.86, 0.06, '#ffd98a', 0, -0.6, 0, { n: 12, glow: 1.1 }).box(0.08, 1.3, 0.08, STEEL, -0.7, -1.7, 0).box(0.08, 1.3, 0.08, STEEL, 0.7, -1.7, 0).many(W, { rough: 0.45, shade: 1 }), hues = [ORANGE, '#3f9cff', '#ffc53d', RED, '#3ecf7a', '#c06aff'].map(C); for (let i = 0; i < W; i++) cab.setColorAt(i, hues[i % 6] ?? C(RED)); hub.add(cab);
  bulbs.push([X, Y, Z + 2, 9, '#b8406a', 0]);
  tick((t) => { u.uFull.value = hump(0.12, 0.3); const a0 = t * 0.028; spin.rotation.z = a0; for (let i = 0; i < W; i++) { const a = (i / W) * TAU + a0; d.position.set(Math.cos(a) * WR, Math.sin(a) * WR, 0); d.rotation.z = Math.sin(t * 0.8 + i) * 0.04; d.updateMatrix(); cab.setMatrixAt(i, d.matrix); } cab.instanceMatrix.needsUpdate = true; });
}

// ---------------------------------------------------------------- the high striker: a blow on the court sends its puck up to the bell
function striker(add, tick, B, bulbs) {
  const X = 2.0, Z = -21, H = 8.6; B.at(X, -0.4, Z, face(X, Z, 0, 8), 1, () => { B.box(3.2, 0.7, 2.6, RED, 0, 0, 0, { top: '#ff8a7a' }).box(1.5, H + 0.6, 0.35, '#8a2430', 0, 0.6, -0.1, { top: '#c23a34' }).box(1.75, H + 0.8, 0.2, '#ffcf7a', 0, 0.5, -0.25).box(0.34, H - 0.4, 0.08, '#2a1a3a', 0, 0.9, 0.12).drum(0.62, 0.5, 0.3, '#ffd34a', 0, H + 1.6, 0, { rx: PI / 2, n: 20, glow: 0.5 }).ball(0.9, RED, 0, H + 1.7, -0.6, { s: [1.3, 1, 0.3] }); for (let i = 0; i < 14; i++) for (const e of [-1, 1]) B.ball(0.09, i % 2 ? '#ffd98a' : '#ff8fb0', e * 0.62, 1 + i * 0.6, 0.12, { glow: i % 2 ? 1.8 : -1.8 }); }); bulbs.push([X, H + 1.4, Z + 0.4, 3.2, '#ffb84a', 0]);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.3, H - 0.6), own('float h = uLv, y = vUv.y; float on = step(y, h)*step(.18, fract(y*18.)); c.rgb = mix(vec3(.05, .03, .1), mix(vec3(1., .8, .15), vec3(1., .12, .2), y)*1.5, on);', { uniforms: { uLv: { value: 0 } } })), ry = face(X, Z, 0, 8); bar.position.set(X + Math.sin(ry) * 0.18, 0.55 + (H - 0.6) / 2, Z + Math.cos(ry) * 0.18); bar.rotation.y = ry; add(bar);
  tick(() => { bar.material.uniforms.uLv.value = 0.04 + Math.min(1, mood.swell * 1.6) * 0.96; });
}

// ---------------------------------------------------------------- the rest of the fair: lit tents along the back
function tents(B, lamps) {
  for (const [x, z, r, h, c1] of /** @type {[number, number, number, number, string][]} */ ([[-14, -34, 4.4, 4.2, VIOLET], [-25, -29, 5.6, 5.2, RED], [22, -33, 4.6, 4.2, ORANGE], [30, -25, 5, 4.6, '#2f8fd8'], [-36, -16, 5, 4.6, ORANGE], [2.6, -36, 3.6, 3.4, '#2f8fd8']])) { const n = 16; B.skin(n * 2, 3, (u, v) => { const a = -u * TAU; return [x + Math.cos(a) * r, -0.6 + v * h * 0.5, z + Math.sin(a) * r]; }, (u) => (Math.floor(u * n * 0.9999) % 2 ? CREAM : c1), { glow: 0.16 }).skin(n * 2, 6, (u, v) => { const a = -u * TAU, k = 1 - v; return [x + Math.cos(a) * (r + 0.35) * k, h * 0.5 - 0.6 + Math.pow(v, 1.5) * h * 0.62, z + Math.sin(a) * (r + 0.35) * k]; }, (u) => (Math.floor(u * n * 0.9999) % 2 ? CREAM : c1), { glow: 0.1 }).bar([x, h * 1.0, z], [x, h * 1.3, z], 0.07, STEEL).ball(0.2, '#ffd34a', x, h * 1.32, z, { glow: 1.4 }); lamps.push([x, h * 0.3, z + r * 0.6, r * 1.9, '#ff9a5a', 0]); }
}

// ---------------------------------------------------------------- fireworks a long way off: one every few seconds, all together when it gets loud
function fireworks(add) {
  const N = touch ? 44 : 90, S = 5, p = /** @type {number[]} */ ([]), s = /** @type {number[]} */ ([]), k = /** @type {number[]} */ ([]), R = rng(31), g = new THREE.BufferGeometry(); for (let i = 0; i < S; i++) for (let j = 0; j < N; j++) { const y = 1 - (2 * (j + 0.5)) / N, a = j * 2.39996, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r, y, Math.sin(a) * r); s.push(R(), R()); k.push(i); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 2)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: live, vertexShader: 'attribute vec2 s; attribute float k; uniform float uTime, uH, uCheer, uShow; varying vec3 vC; float h(float x){ return fract(sin(x*91.7)*4375.5); } void main(){ float T = 11. + k*1.7, t = uTime/T + k*.37, n = floor(t), u = fract(t)*T/3.4, id = n*7.3 + k*3.1; float loud = max(step(.0, uShow), step(h(id + 5.), .62)); vec3 c = vec3(-34. + h(id)*74., 21. + h(id + 1.)*9., -88.); float sz = 0.; vC = vec3(0.); vec3 q = c; if (u < 1. && loud > .5) { float e = 1. - pow(1. - u, 3.); q = c + position*(5. + h(id + 2.)*4.)*e*(.85 + s.x*.3); q.y -= u*u*4.; vec3 hu = .55 + .45*cos(6.283*(h(id + 3.) + s.y*.12 + vec3(0., .33, .67))); vC = hu*pow(1. - u, 1.6)*(.6 + .6*step(.5, fract(s.x*9. + u*8.)*step(.45, u) + step(u, .45)))*1.7; sz = 1.15*(1. - u*.4); } vec4 mv = modelViewMatrix*vec4(q, 1.); gl_PointSize = sz*projectionMatrix[1][1]*uH*.5/-mv.z; gl_Position = sz > 0. ? projectionMatrix*mv : vec4(0., 0., 9., 1.); }', fragmentShader: `varying vec3 vC; void main(){ float a = max(0., 1. - length(gl_PointCoord - .5)*2.); gl_FragColor = vec4(vC*a*a*1.6, 1.); ${OUT} }` })); m.frustumCulled = false; m.renderOrder = -1; add(m);
}
