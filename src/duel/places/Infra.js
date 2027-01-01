// the canyon, at the end of the day: a data hall built into a slot in the rock. The court is a steel plate hung over the coolant that
// runs along the bottom; both walls are racks four floors high with the crowd out on their balconies. At the far end one fan as big as a
// house turns in front of the sun. A freight train crosses on a bridge, a crane carries cabinets over, vents let off steam.
import * as THREE from 'three';
import { touch, V } from '../gfx.js';
import { rng, C, noise, fbm, sm, shafts, mist, burst, gU, hump, stage, mood } from '../land.js';
import { fans } from '../crowd.js';
import { pile, own, halos, puffs, paper, FONT } from '../yard.js';

const DARK = '#2a3142', MID = '#4d586c', PALE = '#aab4c2', BLUE = '#4d9dff', AMBER = '#ffb347', RUST = '#b4583a', PI = Math.PI, H0 = 9.5, CUT = 15.9;
const PTS = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x = 1, z = 1], i) => { const a = [x * H0, z * (CUT - H0)], b = [x * (CUT - H0), z * H0]; return i % 2 ? [b, a] : [a, b]; });
/** @type {any} */
export default {
  key: 'Infra', name: 'Rack Canyon',
  sky: { top: '#3a3f7c', mid: '#e08a6a', low: '#ffd089', cloud: 0.5, cloudC: '#ffc496', cloudS: '#a4506a' }, sun: { at: [-7, 9, 7], sky: [0.215, 0.1, -0.97], c: '#ffcf9c', k: 2.9 }, hemi: ['#d6bcc4', '#4f5f8c', 1.05], fog: ['#e08e62', 24, 120], exp: 1.0, env: 0.5,
  ground: { a: '#4c5462', b: '#6e7788', c: '#14181f', dirt: '#7a6a5c', line: '#ffe3bd', glow: '#ff8a2e', metal: '#d8b27a' },
  court: { pts: PTS, edge: `min(rbox(q, vec2(${H0}), .1), (${CUT} - abs(q.x) - abs(q.y))*.7071)`, rough: 0.42, worn: 0.6, wall: '#1c2338', wallH: 8, lamp: '#6ab4ff', lampN: 26, lampR: 13, lampY: 3, lampK: 0.8, hero: [9.4, -44, 8, 14], heroC: '#ffa25a', pool: 0.4, gloss: 1.0,
    look: `const float W_ = 2.36; vec2 cl = floor(q/W_ + .5), f = q - cl*W_; float id = h21(cl + 21.), id2 = h21(cl + 5.); tc = cl*W_; vec2 hh = vec2(W_*.5) - abs(f); float e = min(hh.x, hh.y), seam = 1. - smoothstep(.012, .03 + px*.4, e);
      g = mix(uA, uB, id*.7 + n2*.35)*(.86 + n3*.12); me = .55; ro = .34 + n2*.28; H = smoothstep(0., .05, e)*.016;
      // tread plate, plain plate, and gratings with the coolant shining up through them
      if (id < .46) { vec2 d1 = turn(.7854)*q*6.4, c1 = floor(d1), g1 = fract(d1) - .5; if (mod(c1.x + c1.y, 2.) > .5) g1 = g1.yx; float t = smoothstep(.46, .3, abs(g1.x))*smoothstep(.17, .07, abs(g1.y)); H += t*.012; g *= 1. + t*.32*fine; ro -= t*.1; }
      else if (id > .84 && r > 2.2) { vec2 b_ = abs(f) - .92; float in_ = step(max(b_.x, b_.y), 0.); float bar_ = step(.34, fract(f.x*7.))*step(.12, fract(f.y*2.2)); float deep = in_*(1. - bar_); g = mix(g, vec3(.008, .012, .02), deep); me *= 1. - deep; em += vec3(.08, .42, 1.)*deep*(.35 + .5*vn(q*1.3 + uTime*.5) + uCheer*.5); H -= deep*.02; }
      else if (id2 > .7) { float st = step(.5, fract((f.x + f.y)*1.6)), fr = step(min(hh.x, hh.y), .34)*step(.07, e); g = mix(g, mix(vec3(.03, .03, .035), vec3(.78, .38, .05), st), fr*smoothstep(.25, .5, n2 + .15)*.85); me *= 1. - fr*.7; }
      // bolts at the corners, a dark joint, rust that has run
      { vec2 bq = hh - .14; float d = length(bq), bo = 1. - smoothstep(.045, .05 + px, d); H += bo*.012; g = mix(g, vec3(.3, .31, .34), bo*.8); g *= 1. - .5*smoothstep(.09, .05, d)*(1. - bo); }
      g = mix(g, vec3(.3, .12, .045)*(.7 + n3*.5), smoothstep(.62, .78, fb3(q*.8 + 9.) + seam*.12)*.65); g = mix(g, uC*.6, seam*.92); S = seam;
      float wet = smoothstep(.62, .7, fb3(q*.42 + 31.)); g *= mix(1., .55, wet); ro = mix(ro, .06, wet); H = mix(H, 0., wet*.8);
      float hz = step(ed, .52)*step(.06, ed); g = mix(g, mix(vec3(.02), vec3(.85, .42, .04), step(.5, fract((q.x + q.y)*1.1)))*(.7 + n2*.5), hz*.9); L = max(L, ln(ed - .6, .016));`,
    resp: 'float dt = max(abs(tc.x - h_.x), abs(tc.y - h_.y)), w = hk*exp(-age*1.1), front = age*6.; em += mix(vec3(1., .75, .4), uGlowC, clamp(age, 0., 1.))*seam*w*exp(-abs(d - front)*1.1)*3.2; em += vec3(1., .32, .06)*exp(-d*d*1.9)*hk*exp(-age*1.7)*.8; float arc = abs(vn(vec2(atan(dv.y, dv.x)*2.6 + h_.z, d*1.8 - uNow*5.)) - .5); em += vec3(.45, .72, 1.)*smoothstep(.035, 0., arc)*smoothstep(2.8, .3, d)*hk*exp(-age*3.2)*2.4;' },
  land: { hills: 0, rough: 0, near: 100 }, air: { n: 110, color: '#ffc07a', size: 0.032, drift: [0.4, 0.1], rise: 0.28 }, glow: [0.46, 1.05],
  event: () => stage(26), build: canyon,
};

/** Rows of lamps on dark shelves; waves of work run through them. */
const RACKS = { head: 'float lamp(vec2 f, float w){ return smoothstep(w, w*.5, abs(f.x - .5))*smoothstep(.34, .2, abs(f.y - .5)); }',
main: `vec2 g = vUv*uGrid; vec2 bay = vec2(fract(g.x/6.), g.y); float shelf = step(.14, fract(g.y)); vec2 cell = vec2(floor(g.x*2.), floor(g.y)); vec2 f = vec2(fract(g.x*2.), fract(g.y));
  float post = step(.035, bay.x)*step(bay.x, .965); vec3 a = mix(vec3(.018, .026, .045), vec3(.05, .066, .1), shelf)*(.6 + .4*post);
  float h = h21(cell + 3.), busy = smoothstep(.45, .8, vn(vec2(cell.x*.09 - uTime*.3, cell.y*.35 + uTime*.12))); float on = step(.32, h)*(.18 + .82*step(.35, fract(h*17. + uTime*(.2 + h*.6)))); on = max(on*.55, busy*step(.12, h));
  vec3 lc = h > .93 ? vec3(1., .55, .16) : h > .8 ? vec3(.25, 1., .75) : mix(vec3(.16, .42, 1.), vec3(.45, .8, 1.), busy);
  a += lc*lamp(f, .3)*post*on*(1. + busy*1.3 + uCheer*1.6); c.rgb = a;` };

const ROOF = 15.2, FX = 10.4, FZ = -46, FY = 6.2, FR = 7.6;
/** The two walls, each in a frame of its own: x along it, z out over the drop. */
const WALLS = [{ x: -14.2, z: -8, ry: PI / 2 - 0.2, a: -13, b: 34 }, { x: 16.4, z: -8, ry: -PI / 2 - 0.2, a: -34, b: 10 }];

function canyon(add, tick) {
  const B = pile(), seats = /** @type {any[]} */ ([]), glowing = /** @type {any[]} */ ([]), steam = /** @type {any[]} */ ([]);
  plate(B, glowing, steam); walls(add, B, seats, glowing, steam); turbine(add, tick, B, glowing); train(add, tick, B); crane(add, tick, B, glowing); rocks(add); coolant(add);
  add(B.mesh({ rough: 0.5, metal: 0.25, take: true, bounce: '#7a90c0', bump: 0.03, shade: 0.62 }), fans(seats, { tones: ['#d9a35a', '#4f74b0', '#d9d2c6', '#b8503a', '#6d7f96', '#e0b040'], dim: 0.75, key: '#ffb886', near: 18 }));
  add(halos([...glowing, ...seats.filter((_, i) => i % (touch ? 11 : 8) === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.4, '#ffffff', 9])], { k: 1.1, core: 0.4 }), puffs(steam, { light: '#fff0de', dark: '#b8788a', dense: 0.4, speed: 0.09, lean: 0.2 }));
  add(mist([[1, -5, -14, 34, 7, -0.1], [4, -4, -25, 40, 8, -0.15], [8, -3, -37, 46, 9, -0.2]].slice(0, touch ? 2 : 3), { color: '#ffb27a', k: 0.42, speed: 0.03 }));
  add(burst({ kind: 1, color: '#ffc46a', color2: '#ff6a1e', n: 46, size: 0.13, out: 3.2, up: 3.6, fall: 5, life: 1.0, glow: 1.3 }), burst({ kind: 0, color: '#d8c0b0', color2: '#8a90a8', n: 12, size: 0.6, out: 1.8, up: 1.0, fall: 0.2, life: 1.6 }));
  add(shafts([[-3.6, 3.4], [-0.5, -4.6], [3.4, 2.2], [5, -2.6]].map(([x = 0, y = 0], i) => ({ a: [FX + x, FY + y, FZ + 2], b: [FX * 0.3 + x * 3.4 - 3, -0.5 + y * 0.5, -9 - i * 2], w0: 0.9, w1: 3.4, k: 1 })), { color: '#ffb060', k: 0.24 }));
}

// ---------------------------------------------------------------- the edge of the plate and what holds it up
function plate(B, glowing, steam) {
  B.sweep(PTS, [[-0.06, 0], [-0.02, 0.14], [0.2, 0.18], [0.42, 0.1], [0.44, -0.2], [0.24, -0.24], [0.24, -0.5], [0.5, -0.56], [0.5, -1.1], [-0.4, -1.3]], ['#6f7a8c', '#a4aebc', '#8a95a6', '#4d586c', '#2a3142', '#6ab8ff', '#2a3142', '#3b465a', '#2a3142'], { glow: [0, 0, 0, 0, 0, 1.2, 0, 0, 0] });
  PTS.forEach(([x = 0, z = 0], i) => { const [nx = 0, nz = 0] = PTS[(i + 1) % PTS.length] ?? []; for (let k = 1; k < 4; k++) { const f = k / 4, px = x + (nx - x) * f, pz = z + (nz - z) * f; B.truss([px * 0.98, -0.8, pz * 0.98], [px * 0.7, -5.4, pz * 0.7], 0.4, 0.07, MID, 4); }
    B.box(0.7, 0.5, 0.7, '#c98a2a', x * 1.0, -0.1, z * 1.0, { ry: 0.4, top: '#ffc45a' }).drum(0.16, 0.14, 0.34, DARK, x, 0.4, z, { n: 8 }).ball(0.17, '#ff9a4a', x, 0.82, z, { glow: i % 2 ? 1.7 : -1.7 }); glowing.push([x, 0.84, z, 1.5, '#ff8a3a', i % 2 ? 0 : 1.6]); });
  for (const [x, z] of [[-9.9, -6.8], [4.6, -9.9], [9.9, 2.2]]) { B.box(0.9, 0.42, 0.9, MID, x * 1.03, -0.2, z * 1.03, { top: DARK }); steam.push([x * 1.03, 0.2, z * 1.03, 0.55, 2.4, 8]); }
}

// ---------------------------------------------------------------- two walls of racks, three floors each with a balcony full of people
function walls(add, B, seats, glowing, steam) {
  const lit = /** @type {any[]} */ ([]), R = rng(14), F = 4.6;
  for (const [w, { x, z, ry, a, b }] of WALLS.entries()) {
    const c = Math.cos(ry), s = Math.sin(ry), out = (/** @type {number} */ lx, /** @type {number} */ lz) => [x + lx * c + lz * s, z - lx * s + lz * c], len = b - a, bays = Math.round(len / 5.2), bw = len / bays;
    B.at(x, 0, z, ry, 1, () => {
      B.box(len, ROOF + 8, 1.4, '#1a1f2c', (a + b) / 2, -8, -1.4);
      for (let i = 0; i <= bays; i++) { const lx = a + i * bw; B.box(0.62, ROOF + 8, 1.5, DARK, lx, -8, -0.3, { top: MID }).box(0.12, ROOF - 1, 0.08, i % 2 ? AMBER : BLUE, lx, 0.4, 0.5, { glow: 0.75 }).box(0.8, 0.5, 1.8, MID, lx, ROOF, -0.3, { top: PALE }); if (i % 2 === 0) B.bar([lx, -1.2, 2.2], [lx, -6.5, 0.2], 0.28, MID); }
      for (let f = 0; f < 3; f++) {
        const y = 0.3 + f * F, deep = 2.7 - f * 0.45; B.box(len, 0.26, deep, MID, (a + b) / 2, y - 0.26, deep / 2 + 0.1, { top: '#727c8c' }).box(len, 0.34, 0.12, '#8a94a4', (a + b) / 2, y - 0.3, deep + 0.12).box(len, 0.06, 0.05, f % 2 ? BLUE : AMBER, (a + b) / 2, y - 0.2, deep + 0.2, { glow: 0.8 });
        for (let k = 0; k <= len / 1.3; k++) B.box(0.05, 0.85, 0.05, '#d8a546', a + k * 1.3, y, deep + 0.05); for (const h of [0.45, 0.86]) B.box(len, 0.06, 0.06, '#d8a546', (a + b) / 2, y + h, deep + 0.05);
        // a step along the back for a second row
        B.box(len, 0.34, 0.9, DARK, (a + b) / 2, y, 0.6, { top: '#5b6576' });
        for (let k = 0; k < len * 1.7; k++) for (let row = 0; row < 2; row++) { const lx = a + 0.4 + (k / (len * 1.7)) * (len - 0.8) + (R() - 0.5) * 0.2, [sx = 0, sz = 0] = out(lx, deep - 0.45 - row * (deep - 1.05)); if (sz > 7) continue; seats.push([sx, y + (row ? 0.34 : 0), sz, ry + (w ? 0.5 : -0.1) * Math.min(1, Math.abs(lx) / 16)]); }
        for (let i = 0; i < bays; i++) { const lx = a + (i + 0.5) * bw, pick = noise(i * 3.1 + w * 9, f * 2.7), [px = 0, pz = 0] = out(lx, 0.02 - 0.55); if (pick > 0.86) { B.box(bw - 0.7, F - 1.1, 0.3, '#5b6576', lx, y + 0.6, -0.5); for (let q = 0; q < 5; q++) B.box(bw - 1.0, 0.36, 0.2, '#798598', lx, y + 0.8 + q * 0.62, -0.4, { rx: 0.4 }); steam.push([...out(lx, 0.3), 0.7, 2.6, 7].slice(0, 1).concat([y + 2.4, out(lx, 0.3)[1] ?? 0, 0.8, 2.8, touch ? 4 : 7])); } else lit.push({ w: bw - 0.62, h: F - 0.75, x: px, y: y + F / 2 - 0.1, z: pz, ry }); }
      }
      // pipes along the foot and the head of the wall, with their flanges
      for (const [py, pz, r, h] of /** @type {[number, number, number, string][]} */ ([[-1.6, 1.0, 0.42, RUST], [-2.7, 0.8, 0.5, '#5c7fa6'], [ROOF - 1.0, 0.75, 0.36, '#c98a2a']])) { B.put(new THREE.CylinderGeometry(r, r, len, 12).rotateZ(PI / 2), h, (a + b) / 2, py, pz); for (let k = 1; k < len / 4; k++) B.put(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.24, 12).rotateZ(PI / 2), PALE, a + k * 4, py, pz); }
      for (let i = 0; i < bays; i += 2) { const lx = a + (i + 0.5) * bw; B.bar([lx, ROOF - 0.4, 0.2], [lx, ROOF + 0.2, 2.6], 0.12, MID).box(1.3, 0.16, 0.5, '#ffe2b0', lx, ROOF, 2.7, { glow: 1.6 }); const [px = 0, pz = 0] = out(lx, 2.8); glowing.push([px, ROOF, pz, 3, '#ffb060', 0]); }
    });
  }
  const g = lit.map((q) => { const p = new THREE.PlaneGeometry(q.w, q.h).rotateY(q.ry).translate(q.x, q.y, q.z), u = p.attributes.uv; const o = Math.floor(noise(q.x * 3, q.z * 3) * 40); if (u) for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) + o, u.getY(i) + o); return p; }), P = /** @type {number[]} */ ([]), N = /** @type {number[]} */ ([]), U2 = /** @type {number[]} */ ([]); for (const p of g) { const q = p.toNonIndexed(); P.push(...(q.attributes.position?.array ?? [])); N.push(...(q.attributes.normal?.array ?? [])); U2.push(...(q.attributes.uv?.array ?? [])); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); add(new THREE.Mesh(m, own(RACKS, { uniforms: { uGrid: { value: new THREE.Vector2(12, 9) } } })));
  // the names of the machines, on boards that hang from the walls
  const names = ['MAIN HALL', 'DEDALUS', 'MAILROOM', 'LOOP'], t = paper(1024, 512, (g2) => { g2.fillStyle = '#000'; g2.fillRect(0, 0, 1024, 512); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; names.forEach((q, i) => { g2.font = `900 100px ${FONT}`; g2.fillText(q, 512, i * 128 + 68, 960); }); }), mat = own('vec2 q = vUv; float t = texture2D(uText, q).r; vec2 b = vec2(vUv.x, fract(vUv.y*4.)); float e = min(min(b.x*8., (1. - b.x)*8.), min(b.y, 1. - b.y)); c.rgb = mix(vec3(.03, .035, .055), vec3(1.25, .72, .3)*(1. + uCheer*.5), max(t, step(e, .06)*.7));', { uniforms: { uText: { value: t } } });
  [[0, 3.2, 1], [0, 19.4, 2], [1, -9, 3], [1, -20, 0]].forEach(([w = 0, lx = 0, k = 0]) => { const q = WALLS[w]; if (!q) return; const c = Math.cos(q.ry), s = Math.sin(q.ry), g2 = new THREE.PlaneGeometry(6.4, 1.3), u = g2.attributes.uv; if (u) for (let i = 0; i < 4; i++) u.setY(i, 1 - (k + 1 - u.getY(i)) / 4); const p = new THREE.Mesh(g2, mat); p.position.set(q.x + lx * c + 2.0 * s, 13.6, q.z - lx * s + 2.0 * c); p.rotation.y = q.ry + (w ? 0.35 : -0.25); if (w && lx > -10) p.position.y = 9.0; add(p); });
}

// ---------------------------------------------------------------- the fan at the end of the canyon, the low sun behind it
function turbine(add, tick, B, glowing) {
  const ry = Math.atan2(-2 - FX, 10 - FZ), G = new THREE.Group(), lathe = (/** @type {number[][]} */ p) => new THREE.LatheGeometry(p.map(([x = 0, y = 0]) => new THREE.Vector2(x, y)), touch ? 48 : 72).rotateX(PI / 2);
  B.at(FX, FY, FZ, ry, 1, () => {
    B.put(lathe([[FR, -1.6], [FR + 0.1, 0.9], [FR + 0.5, 1.5], [FR + 1.2, 1.6], [FR + 1.5, 1.1], [FR + 1.5, -1.6]]), '#5b6576', 0, 0, 0, { top: '#aeb8c6' }); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU_; B.ball(0.16, i % 2 ? '#ffb347' : '#6ab8ff', Math.cos(a) * (FR + 0.85), Math.sin(a) * (FR + 0.85), 1.62, { glow: 1.6 }).box(0.5, 1.4, 1.2, MID, Math.cos(a) * (FR + 1.7), Math.sin(a) * (FR + 1.7) - 0.7, 0.2, { rz: a - PI / 2 }); }
    // the housing: buttresses, stairs of pipe, a gallery across the front
    for (const s of [-1, 1]) { B.box(3.4, 22, 4, DARK, s * (FR + 3.2), -12, -0.6, { top: MID }).box(0.2, 14, 0.1, AMBER, s * (FR + 2.2), -6, 1.45, { glow: 0.9 }); for (let k = 0; k < 3; k++) B.drum(0.34, 0.34, 18, [RUST, '#5c7fa6', PALE][k] ?? PALE, s * (FR + 2.4 + k * 0.8), -10, 1.8, { n: 10 }); for (let k = 0; k < 6; k++) B.box(3.6, 0.3, 4.3, '#6b7688', s * (FR + 3.2), -8 + k * 3, -0.6); }
    B.box(26, 1.6, 4, DARK, 0, -FR - 3.4, 0.4, { top: MID }).truss([-FR - 1, -FR - 0.6, 2.6], [FR + 1, -FR - 0.6, 2.6], 0.8, 0.12, '#d8a546', 12); for (const a of [0.25, 0.75, 1.25, 1.75]) B.bar([0, 0, 1.5], [Math.cos(a * PI) * (FR + 0.6), Math.sin(a * PI) * (FR + 0.6), 1.5], 0.26, '#39445a');
  });
  // nine blades; about a turn in five seconds, and a little harder when it is loud
  const P = pile().drum(1.7, 1.2, 1.4, '#d8dde4', 0, 0, -0.3, { rx: PI / 2, n: 24 }).ball(1.15, '#ffb347', 0, 0, 1.0, { s: [1, 1, 0.5], glow: 0.5 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU_; P.skin(5, 7, (u, v) => { const r = 1.1 + v * (FR - 1.35), q = a + (u - 0.5) * (0.62 - v * 0.24) + v * 0.42; return [Math.cos(q) * r, Math.sin(q) * r, (u - 0.5) * (1.5 - v * 0.7)]; }, (_u, v) => (v > 0.88 ? '#ff9a3a' : v > 0.82 ? '#2a3142' : '#8f9aac'), { under: '#4a546a' }); }
  const f = P.mesh({ rough: 0.35, metal: 0.4, shade: 0.8 }), sun = new THREE.Mesh(new THREE.CircleGeometry(FR, 48), own('float r = length(vUv - .5)*2.; vec2 p = vUv - vec2(.5, .46); float s = length(p)*2.; c.rgb = mix(vec3(1.35, .82, .4), vec3(.95, .34, .16), smoothstep(.1, .8, s)); c.rgb = mix(c.rgb, vec3(.35, .12, .22), smoothstep(.7, 1.05, r)); c.rgb += vec3(1.2, .9, .5)*smoothstep(.22, .16, s); c.rgb *= .86 + uCheer*.35;', { fog: false, uniforms: {} })); sun.material.fog = false; sun.position.z = -1.9; G.position.set(FX, FY, FZ); G.rotation.y = ry; G.add(f, sun); add(G); glowing.push([FX, FY, FZ + 3, 17, '#ff8a3a', 0]);
  let a = 0; tick((/** @type {number} */ _t, /** @type {number} */ dt) => { a -= dt * (1.15 + mood.swell * 1.1); f.rotation.z = a; });
}
const TAU_ = PI * 2;

// ---------------------------------------------------------------- the freight line: from one wall to the other in half a minute
function train(add, tick, B) {
  const A = V(-13, 1.5, -25.5), E = V(27, 1.5, -31), L = A.distanceTo(E), ry = Math.atan2(E.x - A.x, E.z - A.z), d = new THREE.Object3D();
  B.at(A.x, A.y, A.z, ry, 1, () => { B.box(2, 0.5, L + 6, '#4d586c', 0, -0.62, L / 2, { top: '#7a8494' }); for (const s of [-1, 1]) { B.box(0.1, 0.14, L + 6, PALE, s * 0.52, -0.12, L / 2).box(0.08, 0.6, L + 6, '#c98a2a', s * 0.98, -0.62, L / 2); } for (let i = 1; i < 6; i++) { const z = (i / 6) * L; B.truss([0, -0.7, z], [0, -9, z], 1.2, 0.14, MID, 6); } for (let i = 0; i < L / 1.1; i++) B.box(1.6, 0.08, 0.3, '#2a3142', 0, -0.14, i * 1.1); });
  const wag = pile().box(1.5, 0.22, 3.1, DARK, 0, 0.12, 0).box(1.4, 1.35, 2.9, '#ffffff', 0, 0.34, 0, { ao: 0.7 }).box(1.44, 0.1, 2.94, '#ffffff', 0, 1.66, 0); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) wag.box(0.07, 1.1, 0.18, '#ffffff', s * 0.72, 0.46, -1.2 + i * 0.4, { ao: 0.6 }); for (const z of [-1, 1]) wag.box(1.3, 0.25, 0.5, '#1c2432', 0, -0.02, z); for (const s of [-1, 1]) wag.box(0.06, 0.12, 2.2, '#8fc4ff', s * 0.74, 1.5, 0, { glow: 0.9 });
  const n = 8, m = wag.many(n, { rough: 0.5, shade: 1 }); for (let i = 0; i < n; i++) m.setColorAt(i, C(i ? ['#b4583a', '#4d7f9c', '#c79a4a', '#52688a', '#9aa2ae'][i % 5] ?? PALE : '#f0b040')); add(m);
  tick((/** @type {number} */ t) => { for (let i = 0; i < n; i++) { const s = ((t * 1.15 + 20) % 76) - i * 3.35, on = s > -2 && s < L + 2; d.position.lerpVectors(A, E, s / L); d.rotation.y = ry; d.scale.setScalar(on ? 1 : 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; });
}

// ---------------------------------------------------------------- the crane under the rim: for the event it carries a cabinet across, lamps on
function crane(add, tick, B, glowing) {
  const A = V(-8, 11.4, -35), E = V(26, 11.4, -39), ry = Math.atan2(-(E.z - A.z), E.x - A.x), L = A.distanceTo(E); B.at(A.x, A.y, A.z, ry, 1, () => { for (const z of [-1, 1]) B.truss([0, 0, z], [L, 0, z], 1.0, 0.16, '#e0a03a', 22); B.box(2.6, 1.7, 2.4, DARK, 3, 0.7, 0, { top: PALE }); }); glowing.push([A.x + 3, A.y + 2.2, A.z, 2, '#ff4a3d', 1.8]);
  const hoist = new THREE.Group(), cab = pile().box(3.2, 4.4, 2.2, '#39445a', 0, -4.4, 0, { top: '#6b7688' }).box(3.4, 0.25, 2.4, AMBER, 0, -0.1, 0).box(3.4, 0.25, 2.4, AMBER, 0, -4.5, 0); for (let i = 0; i < 9; i++) cab.box(2.7, 0.07, 0.05, i % 3 ? '#6ab8ff' : '#ffb347', 0, -4 + i * 0.42, 1.12, { glow: i % 2 ? 1.3 : -1.6 });
  const load = cab.mesh({ rough: 0.45, shade: 1 }), rope = pile().box(0.07, 1, 0.07, '#1c2432', -1.2, -1, 0).box(0.07, 1, 0.07, '#1c2432', 1.2, -1, 0).mesh(), top = pile().box(3.6, 0.8, 3.2, '#c98a2a', 0, -0.3, 0, { top: '#ffd07a' }).mesh({ shade: 1 }); hoist.add(load, rope, top); hoist.rotation.y = ry; add(hoist);
  tick((/** @type {number} */ t) => { const u = gU.uShow.value, x = u < 0 ? 5 : u < 0.5 ? 5 + sm(0.12, 0.48, u) * 22 : 27 - sm(0.56, 0.94, u) * 22, drop = 1.6 + hump(0.12, 0.12) * 1.6; hoist.position.set(A.x + Math.cos(ry) * x, A.y, A.z - Math.sin(ry) * x); load.position.y = -drop; rope.scale.y = drop; load.rotation.z = Math.sin(t * 0.8) * 0.02; });
}

// ---------------------------------------------------------------- the rock the hall is cut into
function rocks(add) {
  const strata = ['#6e3527', '#9a5238', '#7d4230', '#c07a52', '#a5603f', '#d6945f', '#8a4a34', '#b06a46'], K = pile(), nu = touch ? 34 : 56;
  for (const { x, z, ry, a, b } of WALLS) K.at(x, 0, z, ry, 1, () => K.skin(nu, 16, (u, v) => { const lx = a - 3 + u * (b - a + 8), step = Math.floor(v * 6) / 6 + sm(0, 0.3, (v * 6) % 1) / 6, n = noise(u * 22, Math.floor(v * 6) * 1.7), high = 9 + fbm(u * 4 + ry, 3) * 12; return [lx, ROOF - 0.4 + step * high, 1.6 - v * 5 - n * 2.6 - noise(u * 60, v * 5) * 0.8]; }, (u, v) => strata[Math.floor(v * 14 + noise(u * 9, v * 3) * 1.6) % 8] ?? '#9a5238', { flat: true }));
  // behind the fan, and the buttes beyond
  for (const [x, z, w, h, s] of [[-13, -52, 13, 25, 1], [34, -54, 15, 27, 3], [10, -58, 22, 8.4, 5]]) K.skin(touch ? 16 : 26, 12, (u, v) => { const p = -PI * u, step = Math.floor(v * 5) / 5 + sm(0, 0.3, (v * 5) % 1) / 5, r = (w ?? 9) * (1 - v * 0.22) * (0.82 + noise(u * 9 + (s ?? 0), Math.floor(v * 5)) * 0.36); return [(x ?? 0) + Math.cos(p) * r, -9 + step * ((h ?? 9) + 9), (z ?? 0) - Math.sin(p) * r * 0.5]; }, (u, v) => strata[Math.floor(v * 13 + noise(u * 7, v * 3) * 1.6) % 8] ?? '#9a5238', { flat: true });
  add(K.mesh({ rough: 0.95, wear: 0.24, env: 0.5, shade: 0.75, bounce: '#ff9a5a' }));
}

// ---------------------------------------------------------------- the coolant at the bottom: bright, slow, going away under the fan
function coolant(add) {
  const g = new THREE.PlaneGeometry(70, 110).rotateX(-PI / 2).translate(4, -8.5, -28);
  add(new THREE.Mesh(g, own('vec2 q = vec2(vW.x - vW.z*-.2, vW.z); float n = fbm(vec2(q.x*.35, q.y*.12 + uTime*.12)), m = fbm(vec2(q.x*.9 + n*2., q.y*.3 + uTime*.22)); c.rgb = mix(vec3(.02, .1, .34), vec3(.12, .62, 1.15), smoothstep(.35, .75, m*.7 + n*.4)); c.rgb += vec3(.5, .8, 1.)*smoothstep(.66, .8, m)*.7; c.rgb *= .75 + uCheer*.5;')));
}
