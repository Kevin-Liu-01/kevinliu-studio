// the harbour, early, with the fog coming in: the court is a plate of wet basalt standing in the sea. To the left the crowd sits in a cliff of
// stone columns; to the right it stands on the boxes of a ship at its moorings. Behind the rival a chart of columns rises and falls in the
// water before a lighthouse built of three drums. Now and then a buoy as big as a whale comes up to breathe.
import * as THREE from 'three';
import { V, touch, NOISE, OUT } from '../gfx.js';
import { TAU, noise, sm, C, rng, gU, corners, shafts, mist, burst, mood, hump, stage } from '../land.js';
import { fans } from '../crowd.js';
import { D, pol, patch, screen, panels, picture, flashes } from '../stadium.js';
import { pile, stone, face, puffs, halos, FONT, live } from '../yard.js';

const MINT = '#3ef0a8', CREAM = '#ffe9c9', CORAL = '#ff7a59', ROCK = ['#22343b', '#5b7678'], STEEL = '#2c4a52', R0 = -0.588;
const EDGE = `ngon(q, 6., 10.1, ${R0})`, PTS = corners(6, 10.1, R0);
/** @type {any} */
export default {
  key: 'Data', name: 'Column Coast',
  sky: { top: '#1d5a80', mid: '#6fb3b8', low: '#ffd9ae', cloud: 0.62, cloudC: '#ffe2c4', cloudS: '#5e8c98' }, sun: { at: [-7, 9, 6], sky: [-0.06, 0.1, -0.99], c: '#ffdfb8', k: 2.9 }, hemi: ['#a9dcdc', '#2f4c54', 1.0], fog: ['#c9c4ac', 30, 150], exp: 1.0, env: 0.6,
  ground: { a: '#26383e', b: '#47616a', c: '#10201f', dirt: '#6d827f', line: '#d6ffee', glow: '#35e29c', metal: '#9fc4b8' },
  court: { pts: PTS, edge: EDGE, rough: 0.5, wall: '#24383c', wallH: 4.2, lamp: '#ffcf96', lampN: 14, lampR: 15, lampY: 1.7, lampK: 0.7, hero: [8.6, -34, 6, 11], heroC: '#bfeede', worn: 0.35, pool: 0.4, gloss: 1.15,
    look: `vec4 h = hexc(q*.74); float e = hexe(h.xy)/.74, id = h21(h.zw + 3.); tc = q - h.xy/.74;
      g = mix(uA, uB, id*.75 + n2*.35)*(.8 + n3*.2 + n*.3); H = smoothstep(.0, .085, e)*.022 + n2*.006; ro = .5 + n2*.2; float seam = 1. - smoothstep(.012, .035 + px*.4, e); g = mix(g, uC, seam*.85); S = seam;
      // some plates are lids with a lamp at each corner, some are cut with a smaller six-sided line
      float cut = step(.72, id)*step(1.9, r); g = mix(g, uC, cut*ln(e - .2, .012)); S = max(S, cut*ln(e - .2, .012)); float a6 = abs(fract(atan(h.y, h.x)/1.0472 + .5) - .5), led = step(.88, id)*(1. - smoothstep(.022, .022 + px, length(vec2(a6*length(h.xy)/.74, e - .11)))); em += uGlowC*led*(.5 + .5*sin(uTime*1.3 + id*60.))*1.1;
      // sea water lying on it
      float wet = smoothstep(.5, .6, fb3(q*.46 + 3.) + (1. - smoothstep(0., 1.6, ed))*.12); g *= mix(1., .5, wet); ro = mix(ro, .05, wet); H = mix(H, .012 + .0022*vn(q*5. + uTime*.7), wet*.9);
      // a chart goes round the court and plays the noise
      { float k = floor(an*13.369), f = fract(an*13.369), hb = .1 + .75*vn(vec2(k*.7, uTime*.22)) + uCheer*.55*(.5 + .5*sin(k*1.9 + uNow*9.)), y = r - 6.36, on = step(.14, f)*step(f, .86)*step(0., y)*step(y, 1.25), up = step(y, hb); em += uGlowC*on*(up*(.34 + .3*y) + .03)*step(.12, fract(y*7.)); g = mix(g, uC, on*.5); L = max(L, ln(r - 6.3, .014)*.8); }
      L = max(L, ln(ed - .5, .022)); g = mix(g, uB*1.15, step(ed, .32)*.6);`,
    resp: 'float w = sin(d*7. - age*12.)*exp(-age*1.5)*smoothstep(age*3.4 + .4, age*3.4 - .9, d)*hk; H += w*(.004 + wet*.02); em += uGlowC*seam*exp(-abs(d - age*3.4)*2.2)*exp(-age*1.4)*hk*1.4; g += vec3(.5, .6, .6)*exp(-abs(d - age*2.6)*5.)*exp(-age*2.6)*hk*.5;' },
  air: { n: 90, color: '#eafff6', size: 0.03, drift: [0.8, 0.25], rise: 0.12 }, glow: [0.45, 1.08],
  event: () => stage(16), build: coast,
};
const hex = (r = 0.66, k = 1) => new THREE.CylinderGeometry(r * k, r, 1, 6).rotateY(Math.PI / 6).translate(0, 0.5, 0);

function coast(add, tick) {
  const B = pile(), L = B, glowing = [];
  // the plate's edge: a lip with a line of light under it, columns that go down into the water, a lamp and a bollard at the corners
  B.sweep(PTS, [[-0.3, 0], [-0.24, 0.13], [0.06, 0.15], [0.14, 0.04], [0.14, -0.22], [0.02, -0.26], [0.02, -0.4], [0.2, -0.46], [0.2, -2]], ['#6d8a88', '#7f9c98', '#5b7678', '#3b545a', '#22343b', MINT, '#22343b', '#2c4148'], { glow: [0, 0, 0, 0, 0, 0.9, 0, 0] });
  PTS.forEach(([x = 0, z = 0], i) => { const k = i % 3 ? 0.965 : 1.0; B.drum(0.5, 0.42, 0.5, '#33494f', x * k, 0, z * k, { n: 6, top: '#7f9c98' }).drum(0.2, 0.16, 0.42, STEEL, x * k, 0.5, z * k, { n: 10 }).drum(0.26, 0.26, 0.1, '#7f9c98', x * k, 0.9, z * k, { n: 10 }); if (i % 3) { B.box(0.12, 0.12, 0.12, '#fff0cf', x * k, 1.02, z * k, { glow: 1.6 }); glowing.push([x * k, 1.1, z * k, 1.5, '#ffca86', 0]); } });
  const seats = theatre(add, B, L, glowing); ship(add, B, L, seats, glowing); tide(add); lighthouse(add, tick, B, L, glowing); far(add, tick, B, L); water(add); buoy(add, tick);
  add(fans(seats, { tones: ['#2f7f78', '#cfe0d4', '#c9674e', '#d3a552', '#2a4a54', '#35647c'], dim: 0.7, key: '#bfe9d6', s: 0.98, near: 17 }), flashes(seats, 90));
  add(B.mesh({ rough: 0.55, take: true, bounce: '#5fae96', bump: 0.05, shade: 0.6 }), halos(glowing, { k: 0.8, core: 0.3 }));
  // fog lies on the water in banks and comes on slowly; the light comes through it
  add(mist([[-10, -1, -24, 34, 5, 0.1], [14, -1, -27, 40, 5.5, -0.2], [0, -1, -40, 90, 9], [-34, -1, -36, 60, 10, 0.5], [30, -1, -34, 50, 9, -0.5], [-13.5, -1, -11, 18, 2.6, 0.9]].slice(0, touch ? 4 : 6), { color: '#f0e2c8', k: 0.5, speed: 0.012 }));
  add(burst({ kind: 3, color: '#eafff8', color2: '#8fd6cc', n: 36, size: 0.075, out: 2.6, up: 4.4, fall: 5, life: 1.1 }), burst({ kind: 0, color: '#d9efe8', n: 12, size: 0.8, out: 2.2, up: 0.7, fall: 0.2, life: 1.5 }));
  // spray where the swell meets the rock
  add(puffs([[-11.6, -0.9, -4.6, 1.2, 1.9, 7], [-3.6, -0.9, -11.6, 1.0, 1.5, 7], [6, -0.9, -10, 0.9, 1.3, 6]], { light: '#ffffff', dark: '#bfdcd8', lean: 0.5, speed: 0.12, dense: 0.34 }));
  add(shafts([[-1.5, 0.05], [2.4, 0.5], [6.5, 0.9]].map(([x = 0, s = 0]) => ({ a: [x * 9 - 14, 34, -92], b: [x * 4 - 8, -1, -22 - s * 6], w0: 2.5, w1: 6 + s * 3, k: 0.7 })), { color: '#ffd9a4', k: 0.16 }));
}

// ---------------------------------------------------------------- the cliff the crowd sits in
function theatre(add, B, L, glowing) {
  const w = 0.86 * Math.sqrt(3), cells = /** @type {number[][]} */ ([]), seats = /** @type {any[]} */ ([]), tufts = /** @type {number[][]} */ ([]);
  for (let j = -28; j < 6; j++) for (let i = -26; i < 6; i++) {
    const x = (i + (j & 1) / 2) * w, z = j * 1.29, r = Math.hypot(x, z), az = Math.atan2(x, -z) / D; if (r < 12 || r > 32 || az > -9 || az < -118 || z > 6) continue;
    const n = noise(i * 1.7, j * 2.3), row = Math.floor((r - 12.8) / 1.5), end = sm(-9, -17, az), cleft = Math.exp(-(((az + 55) / 4) ** 2)), pier = noise(i * 0.42 + 7, j * 0.42) > 0.74 && row > 2;
    let h = row < 0 ? -0.6 + n * 0.5 : 0.75 + row * 0.86 - (1 - end) * 5; if (row > 8) h = 8 + n * 5 + noise(i * 0.3, j * 0.3) * 5 - (1 - end) * 9; else if (pier) h += 1.6 + n * 2.4; h -= cleft * (h + 0.4) * 0.92; if (h < -0.9) continue; cells.push([x, z, h, n]);
    if (row >= 0 && row <= 8 && !pier && cleft < 0.3 && end > 0.6 && az > -104) for (let k = 0; k < 4; k++) { const q = (k * TAU) / 4 + n * 6; seats.push([x + Math.cos(q) * 0.45, h, z + Math.sin(q) * 0.45, face(x, z)]); } else if (h > 2.5 && n > 0.45) tufts.push([x, h, z, n]);
  }
  const many = (geo, list, put, o = {}) => { const m = new THREE.InstancedMesh(geo, stone({ rough: 0.55, shade: 0.42, bounce: '#5fae96', bump: 0.07, ...o }), list.length), d = new THREE.Object3D(), c = new THREE.Color(); list.forEach((q, i) => { put(d, q, c); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c); }); m.frustumCulled = false; m.receiveShadow = true; add(m); };
  const col = pile().put(hex(0.86), ROCK[0], 0, 0, 0, { top: ROCK[1], ao: 0.8 }).put(hex(0.8, 0.94), '#5b7678', 0, 0.985, 0, { s: [1, 0.02, 1], top: '#86a19d' });
  many(col.geo(), cells, (d, q, c) => { d.position.set(q[0], -1.8, q[1]); d.scale.set(0.985, q[2] + 1.8, 0.985); c.setScalar(0.74 + q[3] * 0.5); });
  many(pile().put(hex(0.84, 0.9), '#2c6b50', 0, 0, 0, { top: '#7fc79a' }).ball(0.4, '#2c6b50', 0.3, 0.7, 0.1, { top: '#7fc79a' }).geo(), tufts, (d, q, c) => { d.position.set(q[0], q[1] - 0.02, q[2]); d.scale.set(1, 0.22 + (q[3] ?? 0) * 0.2, 1); c.setScalar(1); });
  // a stair of light up each side of the cleft, and water falling through it
  add(panels([[15.2, 1.2, 3.6], [19.2, 3.6, 4.6], [24.5, 7.0, 6.4]].map(([r = 0, y = 0, h = 0], k) => { const [x, z] = pol(-55 * D, r); return { w: 2.4 + k * 0.5, h: h + 0.6, x, y: y + 0.4 - h * 0.1, z, ry: 55 * D, k }; }), screen('datafall', 'float s = fbm(vec2(vUv.x*7., vUv.y*2. + uT*.8)), t = fbm(vec2(vUv.x*22., vUv.y*3. + uT*1.3)); c = mix(vec3(.3, .58, .6), vec3(.95, 1., .97), smoothstep(.3, .72, s*.6 + t*.5)); al = smoothstep(0., .3, vUv.x + (s - .5)*.3)*smoothstep(1., .7, vUv.x + (t - .5)*.3)*(.4 + t*.6)*smoothstep(0., .1, vUv.y)*smoothstep(1., .86, vUv.y); c *= .82;', { transparent: true, depthWrite: false })));
  for (const [a, r, y] of [[-15, 14, 1.4], [-24, 21, 6.2], [-38, 21, 6.4], [-72, 21, 6.4], [-88, 17, 3.6], [-31, 13.2, 1.0], [-47, 13.2, 1.0], [-66, 13.2, 1.0]]) { const [x, z] = pol(a * D, r); B.drum(0.09, 0.07, 1.9, STEEL, x, y - 0.4, z, { n: 6 }); L.box(0.26, 0.34, 0.26, '#ffdda6', x, y + 1.45, z, { glow: 1.1 }); B.drum(0.3, 0.05, 0.2, STEEL, x, y + 1.8, z, { n: 6 }); glowing.push([x, y + 1.6, z, 2.6, '#ffb765', 0]); }
  // the names of what the data runs, on two great screens let into the rock
  for (const [x, y, z, sw, sh, k] of [[-10.6, 6.4, -22.6, 8.6, 4.4, 0], [-21.5, 8.2, -9.5, 9.4, 5, 1]]) { const ry = face(x, z, 1, 3); B.at(x, y, z, ry, 1, () => { B.box(sw + 0.6, sh + 0.6, 0.6, '#12262b', 0, -sh / 2 - 0.3, -0.34, { top: STEEL }); for (const e of [-1, 1]) B.truss([e * sw * 0.36, -8, -0.8], [e * sw * 0.36, -sh / 2, -0.8], 0.6, 0.1, STEEL, 6); });
    add(panels([{ w: sw, h: sh, x, y, z, ry, k }], screen('databoard', `vec2 p = vUv; float T = uT*.12 + vK*7.; c = vec3(.012, .05, .058)*(1. + p.y); vec2 q = (p - vec2(.05, .1))/vec2(.9, .68);
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { c += .05*step(.94, fract(q.y*5.)); float x = q.x*24., i = floor(x), H = .1 + .62*vn(vec2(i*.31 + vK*5., T)) + uCheer*.24*max(sin(i*1.3 + uT*5.), 0.);
      float b = step(.16, fract(x))*step(fract(x), .84)*step(q.y, H); c = mix(c, mix(vec3(.02, .3, .24), vec3(.2, .95, .62), q.y/H), b);
      float e = .02, y = .34 + .5*vn(vec2(q.x*4. + T*2., 9. + vK)), y2 = .34 + .5*vn(vec2((q.x + e)*4. + T*2., 9. + vK)), l = abs(q.y - y)/sqrt(1. + (y2 - y)*(y2 - y)/(e*e)*.36); c = mix(c, vec3(1.3, .62, .36), smoothstep(.016, .008, l)); }
    for (int i = 0; i < 4; i++) { float f = float(i); c = mix(c, i == int(mod(uT*.15, 4.)) ? vec3(.24, .95, .66) : vec3(.12, .28, .29), bx(p*vec2(1.8, 1.), vec2(.24 + f*.3, .9), vec2(.12, .032), .03)); }`))); }
  return seats;
}

// ---------------------------------------------------------------- the ship at its moorings
function ship(add, B, L, seats, glowing) {
  const [X, Z] = pol(66 * D, 20.6), ry = face(X, Z), c = Math.cos(ry), s = Math.sin(ry), R = rng(9), boxes = ['#c9553b', '#2a8f6c', '#d9a441', '#2d6f94', '#d8d2c2', '#7d3f3a'], H = 3.6, LEN = 13.5;
  B.at(X, 0, Z, ry, 1, () => {
    // the hull: its side to the court, its bow away to the left
    const half = (u) => 4.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, -(u * 2 - 1) - 0.25) / 0.75, 2.4)), 0.6);
    for (const e of [1, -1]) B.skin(26, 5, (u, v) => { const x = (u * 2 - 1) * LEN, w = Math.max(0.05, half(u)) * (0.72 + 0.28 * Math.pow(v, 0.6)); return [(x - (1 - u) * v * 1.6) * 1, -1.6 + v * (H + 1.6 + Math.pow(1 - u, 4) * 1.5), e * w]; }, (_u, v) => (v < 0.35 ? '#a8402c' : v > 0.93 ? '#e8e2d2' : '#1d3a48'), { under: '#1d3a48' });
    B.box(LEN * 2 - 5, 0.2, 7.6, '#6b5a48', 1.6, H - 0.35, 0, { top: '#8a765f' }); for (let i = 0; i < 20; i++) B.box(0.05, 0.75, 0.05, '#d9e4e0', -LEN + 4 + i * 1.18, H - 0.1, 4.0); B.box(22.6, 0.06, 0.06, '#d9e4e0', 0.8, H + 0.62, 4.0).box(22.6, 0.05, 0.05, '#d9e4e0', 0.8, H + 0.28, 4.0);
    // boxes two deep and up to three high: the stand
    const can = (x, y, z, hexc) => { B.box(3.7, 1.55, 1.9, hexc, x, y, z, { ao: 0.6 }); if (z > 0) for (let i = 0; i < 9; i++) B.box(0.16, 1.3, 0.07, hexc, x - 1.6 + i * 0.4, y + 0.12, z + 0.97, { ao: 0.55 }); for (const e of [-1, 1]) for (const f of [-1, 1]) B.box(0.12, 1.6, 0.12, hexc, x + e * 1.82, y, z + f * 0.92, { ao: 0.5 }); };
    for (let i = 0; i < 5; i++) for (const [row, z] of [[0, 2.5], [1, 0.5], [2, -1.5]]) { const x = -8.6 + i * 3.85, tall = 1 + row + (i === 3 ? -1 : 0); if (!tall) continue; for (let k = 0; k < tall; k++) can(x, H - 0.15 + k * 1.58, z, boxes[Math.floor(R() * 6)]); const y = H - 0.15 + tall * 1.58; for (let q = 0; q < 12; q++) { const lx = x - 1.6 + (q % 6) * 0.62, lz = z + (q < 6 ? 0.45 : -0.3); seats.push([X + lx * c + lz * s, y, Z - lx * s + lz * c, ry]); } }
    // the bridge at the stern, a mast, a crane
    B.box(3.6, 7, 6.6, '#dfe6df', 11.2, H - 0.2, -0.2, { top: '#f6f6ec' }).box(4.4, 1.5, 7.6, '#e9ede4', 11.2, H + 6.8, -0.2, { top: '#ffffff' }).box(4.5, 0.7, 7.7, '#143038', 11.2, H + 7.2, -0.2).box(4.8, 0.16, 8, CORAL, 11.2, H + 8.3, -0.2).drum(0.8, 0.7, 2.2, CORAL, 12, H + 8.4, -1.4, { n: 14 }).truss([10.2, H + 8.4, 1.6], [10.2, H + 12, 1.6], 0.4, 0.07, '#dfe6df', 5); for (let y = 0; y < 3; y++) for (let i = 0; i < 4; i++) L.box(0.05, 0.62, 0.75, '#ffdf9f', 9.38, H + 0.9 + y * 1.9, -2.6 + i * 1.6, { glow: 0.75 });
    B.truss([-10.4, H, 0], [-10.4, H + 5.4, 0], 0.5, 0.08, '#d9a441', 6).bar([-10.4, H + 5.3, 0], [-4.6, H + 7.6, 1.6], 0.24, '#d9a441').bar([-4.6, H + 7.6, 1.6], [-4.6, H + 5.9, 1.6], 0.04, '#143038');
    for (let i = 0; i < 9; i++) L.box(0.14, 0.14, 0.14, '#ffe2ae', -8.4 + i * 2.3, H + 0.75, 4.02, { glow: 1.3 });
  });
  glowing.push([X + 10.2 * c + 1.6 * s, H + 12.2, Z - 10.2 * s + 1.6 * c, 2.4, '#ff5a40', 1.4]);
  // ropes from the ship to the bollards
  for (const [i, lx] of [[5, -11.5], [0, -2]]) { const [x0 = 0, z0 = 0] = PTS[i] ?? [], a = V(x0 * 0.965, 0.8, z0 * 0.965), b = V(X + lx * c + 3.9 * s, H - 0.2, Z - lx * s + 3.9 * c), m = a.clone().lerp(b, 0.5); m.y -= 1.1; B.put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 22, 0.07, 6), '#b89c72'); }
  const name = picture(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f1ead8'; g.font = `900 104px ${FONT}`; g.textBaseline = 'middle'; g.letterSpacing = '26px'; g.fillText('MAILROOM', 20, h / 2 + 6); });
  add(panels([{ w: 9, h: 1.12, x: X - 3.4 * c + 4.12 * s, y: 1.9, z: Z + 3.4 * s + 4.12 * c, ry }], new THREE.MeshStandardMaterial({ map: name, transparent: true, roughness: 0.7, depthWrite: false })));
}

// ---------------------------------------------------------------- the chart in the water: it plays the noise, and a blow runs through it
function tide(add) {
  const l = /** @type {number[][]} */ ([]); for (let k = 0; k < 4; k++) for (let a = 7 + (k & 1) * 2; a < 41; a += 5.2 - k * 0.45) { const [x, z] = pol(a * D, 13.4 + k * 1.95); l.push([x, z, 0.35 + Math.pow(noise(a * 0.31, k * 1.9), 1.6) * 3.1 + k * 0.2]); }
  const m = new THREE.InstancedMesh(hex(0.62), patch(new THREE.MeshStandardMaterial({ color: '#1d3a41', roughness: 0.35 }), 'datatide', {
    vp: 'varying float vH; varying float vT; varying vec3 vP;', v: `vH = position.y; vec3 at = instanceMatrix[3].xyz; float f = at.x*.31 + at.z*.23, up = instanceMatrix[1].y*(.75 + .28*sin(uT*.42 + f*2.) + .12*sin(uT*.9 + f*5.)) + uCheer*1.1*(.5 + .5*sin(uNow*6. + f*7.));
      for (int i = 0; i < 4; i++) { vec4 h = uHits[i]; float age = uNow - h.z, d = distance(at.xz, h.xy) - age*8.; if (age < 6.) up += h.w*3.2*exp(-d*d*.09)*exp(-age*.5); } transformed.y *= (up + 1.2)/instanceMatrix[1].y; vT = up; vP = vec3(position.x, up, position.z);`,
    fp: 'varying float vH, vT; varying vec3 vP;', map: 'diffuseColor.rgb *= .6 + .9*vH;', glow: 'float top = smoothstep(.985, .995, vH), side = step(.35, fract(vH*(vT + 1.2)*2.6))*smoothstep(.15, 1., vH); totalEmissiveRadiance += vec3(.12, .86, .55)*(top*(.55 + .3*uCheer) + side*.07*smoothstep(1., 3.6, vT))*(1. - .55*top*smoothstep(.3, .55, length(vP.xz)));',
  }), l.length), d = new THREE.Object3D(); l.forEach((q, i) => { d.position.set(q[0], -1.2, q[1]); d.scale.set(1, q[2], 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; add(m);
}

// ---------------------------------------------------------------- the lighthouse of three drums
function lighthouse(add, tick, B, L, glowing) {
  const O = V(8.8, 0, -34), R = 5.7, lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), touch ? 36 : 56), at = (g, hex_, o = {}) => B.put(g, hex_, O.x, 0, O.z, o);
  for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.18, h = Math.max(0.3, 2.3 - r * 0.2 + noise(i, 4) * 1.1); B.put(hex(0.86), ROCK[0], O.x + Math.cos(a) * r, -1.6, O.z + Math.sin(a) * r, { s: [1, h + 1.6, 1], top: '#7b9793' }); }
  const drums = []; for (let i = 0; i < 3; i++) {
    const y = 1.2 + i * 2.45, r = R - i * 0.35; at(lathe([[r - 0.7, y], [r + 0.02, y + 0.08], [r + 0.14, y + 0.26], [r + 0.14, y + 0.44], [r - 0.04, y + 0.5], [r - 0.04, y + 1.62], [r + 0.14, y + 1.68], [r + 0.14, y + 1.9], [r, y + 2.06], [r - 0.7, y + 2.14], [r - 0.75, y + 2.46]]), '#b9cfc6', { top: '#f2f6ec', ao: 0.9 });
    const g = new THREE.CylinderGeometry(r, r, 1.1, 64, 1, true).translate(O.x, y + 1.06, O.z); g.setAttribute('k', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i), 1)); drums.push(g); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; B.box(0.09, 1.1, 0.12, '#dbe9df', O.x + Math.cos(a) * (r + 0.02), y + 0.5, O.z + Math.sin(a) * (r + 0.02), { ry: -a + Math.PI / 2 }); }
  }
  const led = screen('datadrum', `vec2 g = vec2(vUv.x*96., vUv.y*5.); vec2 id = floor(g), f = fract(g); float dir = mod(id.y, 2.) < .5 ? 1. : -1., on = step(.42, h21(vec2(mod(id.x + floor(uT*(.6 + h21(vec2(id.y, vK))*1.2))*dir, 96.), id.y + vK*9.)));
    float b = step(.12, f.x)*step(f.x, .88)*step(.2, f.y)*step(f.y, .8); c = mix(vec3(.015, .08, .085), mix(vec3(.04, .34, .27), vec3(.28, 1.1, .74), on), b); c *= 1. + uCheer*.5;`); for (const g of drums) add(new THREE.Mesh(g, led));
  const top = 8.5; at(lathe([[0.1, top - 0.1], [3.5, top], [3.6, top + 0.16], [1.7, top + 0.2], [1.5, top + 0.7]]), '#2c4d52', { top: '#5f8078' }); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; B.bar([O.x + Math.cos(a) * 3.4, top + 0.1, O.z + Math.sin(a) * 3.4], [O.x + Math.cos(a) * 3.4, top + 0.85, O.z + Math.sin(a) * 3.4], 0.06, '#dbe9df'); }
  at(new THREE.TorusGeometry(3.4, 0.05, 5, 44).rotateX(Math.PI / 2).translate(0, top + 0.85, 0), '#dbe9df').put(lathe([[1.75, top + 2.3], [1.85, top + 2.46], [1.0, top + 3.1], [0.14, top + 3.5], [0.08, top + 4.6], [0, top + 4.6]]), CORAL, O.x, 0, O.z, { top: '#ffb08f' }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; B.bar([O.x + Math.cos(a) * 1.5, top + 0.6, O.z + Math.sin(a) * 1.5], [O.x + Math.cos(a) * 1.5, top + 2.4, O.z + Math.sin(a) * 1.5], 0.09, '#2c4d52'); }
  L.drum(1.1, 1.1, 1.6, '#fff0c8', O.x, top + 0.7, O.z, { n: 18, glow: 1.5 }); glowing.push([O.x, top + 1.5, O.z, 11, '#ffc878', 0]);
  // the pier to its door, boats tied up at it
  for (let i = 0; i < 16; i++) B.box(0.9, 0.12, 2.2, i % 3 ? '#6b5a4a' : '#83705c', O.x - 7 - i * 0.94, 0.3, O.z + 4, { ry: 0 }); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) B.drum(0.13, 0.11, 2.4, '#3a3f3c', O.x - 7.4 - i * 2.8, -1.5, O.z + 4 + e * 1.1, { n: 6 }); for (let i = 0; i < 6; i += 2) { L.box(0.2, 0.26, 0.2, CREAM, O.x - 7.4 - i * 2.8, 1.0, O.z + 5.1, { glow: 1.2 }); glowing.push([O.x - 7.4 - i * 2.8, 1.1, O.z + 5.1, 2, '#ffb765', 0]); }
  // the beam goes round once in three quarters of a minute, and flares at a blow
  const beam = new THREE.ConeGeometry(4.4, 48, 24, 1, true).translate(0, -24, 0).rotateZ(Math.PI / 2 + 0.03), u = { uFl: { value: 0 } }, ray = new THREE.Mesh(beam, patch(new THREE.MeshBasicMaterial({ color: '#ffeccb', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }), 'databeam', { u, vp: 'varying float vL;', v: 'vL = length(position.xz)/48.;', fp: 'varying float vL; uniform float uFl;', map: 'diffuseColor.a = (.13 + uFl*.2)*pow(max(1. - vL, 0.), 1.6);' }));
  ray.position.set(O.x, top + 1.5, O.z); add(ray); tick((t) => { ray.rotation.y = t * 0.14; u.uFl.value = mood.swell; });
}

// ---------------------------------------------------------------- a long way off: a line of towers with cars on a cable, headlands, boats, gulls
function far(add, tick, B, L) {
  const line = [[-44, 8.4], [-36, 9.6], [-28, 8.8], [-20, 10.6], [-12, 9.6], [-4, 11.4], [4, 10.6], [13, 12.4], [21, 11.0], [29, 12], [38, 9.6], [47, 8.6]].map(([x = 0, y = 0], i) => V(x, y, -58 + Math.abs(i - 6) * 1.2));
  line.forEach((p, i) => { for (let k = 0; k < 7; k++) { const a = k * 1.047, r = k ? 1.5 : 0; B.put(hex(0.87), '#22363d', p.x + Math.sin(a) * r, -2, p.z + Math.cos(a) * r, { s: [1, (k ? p.y - 1.4 - noise(i * 3, k * 2) * 4 : p.y - 0.4) + 2, 1], top: '#7fa09c' }); } L.ball(0.42, MINT, p.x, p.y, p.z, { glow: 0.9 }); const n = line[i + 1]; if (n) L.bar([p.x, p.y, p.z], [n.x, n.y, n.z], 0.1, MINT, { glow: 0.5 }); });
  const R = rng(3); for (const [x, z, n, s] of [[-86, -108, 18, 9], [60, -128, 16, 10], [98, -84, 13, 9]]) for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * s * 0.9, h = 15 * (1.15 - r / (Math.sqrt(n) * s)) * (0.6 + noise(i * 1.7, s) * 0.8); B.put(hex(1), '#38565c', x + Math.cos(a) * r * 1.8, -1, z + Math.sin(a) * r, { s: [s * 0.75, h + 1, s * 0.75], top: '#7f9a94' }); }
  // four cars, half a metre a second
  const car = pile().box(1.9, 1.15, 1.2, '#ffffff', 0, -2.1, 0).box(1.94, 0.48, 1.24, '#173a40', 0, -1.72, 0).box(0.07, 1.2, 0.07, STEEL, 0, -1.0, 0).box(0.8, 0.14, 0.18, STEEL, 0, -0.06, 0), n = 4, cars = car.many(n, { rough: 0.45, shade: 1 }), d = new THREE.Object3D(), len = line.length - 1; for (let i = 0; i < n; i++) cars.setColorAt(i, C([CORAL, '#ffffff', '#ffc94d', '#8ff0cd'][i] ?? '#ffffff')); add(cars);
  tick((t) => { for (let i = 0; i < n; i++) { const f = (t * 0.06 + (i * len) / n) % len, k = Math.floor(f), a = line[k], b = line[k + 1]; if (!a || !b) continue; d.position.lerpVectors(a, b, f - k); d.rotation.set(0, 0, Math.sin(t * 0.7 + i * 2) * 0.03); d.updateMatrix(); cars.setMatrixAt(i, d.matrix); } cars.instanceMatrix.needsUpdate = true; });
  // two boats under sail, and gulls that ride the wind
  const boat = pile().skin(10, 3, (u, v) => { const x = (u * 2 - 1) * 2.4, w = 0.75 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 2.6))) * (0.4 + v * 0.6); return [x, -0.4 + v * 0.95 + Math.pow(u, 5) * 0.3, w * 1]; }, '#f1ead8', { under: '#8a5f3a' }).skin(10, 3, (u, v) => { const x = (u * 2 - 1) * 2.4, w = 0.75 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 2.6))) * (0.4 + v * 0.6); return [x, -0.4 + v * 0.95 + Math.pow(u, 5) * 0.3, -w]; }, '#f1ead8', { under: '#c9b08a' }).box(3.6, 0.06, 0.9, '#a5835c', 0, 0.3, 0).drum(0.05, 0.03, 5, '#8a5f3a', 0.3, 0.3, 0, { n: 6 }).skin(6, 6, (u, v) => { const k = 1 - v; return [0.2 - u * 2.3 * k, 0.9 + v * 4, Math.sin(u * Math.PI) * 0.45 * k]; }, '#fff6e2', { under: '#e9d9b8' }).skin(5, 5, (u, v) => { const k = 1 - v; return [0.45 + u * 1.7 * k, 0.8 + v * 3.4, Math.sin(u * Math.PI) * 0.3 * k]; }, CORAL, { under: '#c9553b' });
  const way = [[-27, 0.16, 0.95, 26], [-52, -0.2, 1.7, 70]], ships = boat.many(way.length, { rough: 0.7, shade: 1 }); add(ships); tick((t) => { way.forEach(([z = 0, v = 0, s = 1, o = 0], i) => { d.position.set(((((o + t * v) % 110) + 110) % 110) - 50, -0.95 + Math.sin(t * 0.5 + i) * 0.07, z); d.rotation.set(Math.sin(t * 0.45 + i) * 0.05, v < 0 ? Math.PI : 0, Math.sin(t * 0.38 + i * 2) * 0.02); d.scale.setScalar(s); d.updateMatrix(); ships.setMatrixAt(i, d.matrix); }); d.scale.setScalar(1); ships.instanceMatrix.needsUpdate = true; });
  const bird = new THREE.BufferGeometry(); bird.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.2, 0.55, 0.06, -0.02, 0.55, 0.06, -0.02, 0, 0, 0.2, 1.15, 0, -0.18, 0, 0, 0.2, 0, 0, -0.16, -0.55, 0.06, -0.02, 0, 0, 0.2, -0.55, 0.06, -0.02, -1.15, 0, -0.18], 3)); bird.computeVertexNormals();
  const sv = new Float32Array(9), m = new THREE.Matrix4(), gulls = new THREE.InstancedMesh(bird, patch(new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, emissive: '#8fb0b0', emissiveIntensity: 0.4 }), 'gulls', { vp: 'attribute float s;', v: 'float x = abs(position.x); transformed.y += sin(uT*(2.4 + s) + s*40.)*x*.3*smoothstep(-.2, .6, sin(uT*.3 + s*9.)) + x*.12; float a = uT*(.06 + s*.03) + s*6.283; transformed = transformed*(.6 + s*.4); transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*(transformed.xz + vec2(9. + s*8., 0.));' }), 9);
  for (let i = 0; i < 9; i++) { sv[i] = R(); gulls.setMatrixAt(i, m.makeTranslation(-14 + R() * 34, 8 + R() * 5, -30 - R() * 20)); } bird.setAttribute('s', new THREE.InstancedBufferAttribute(sv, 1)); gulls.frustumCulled = false; add(gulls);
}

// ---------------------------------------------------------------- the sea
function water(add) {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...live, uSun: { value: V(-0.06, 0.1, -0.99).normalize() }, uDeep: { value: C('#0b3946') }, uShal: { value: C('#2f8f8a') }, uSky: { value: C('#ffd4a6') }, uHi: { value: C('#6fb3b8') } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>\nuniform float uTime, uNow, uCheer; uniform vec4 uHits[4]; uniform vec3 uSun, uDeep, uShal, uSky, uHi; varying vec3 vW; ${NOISE}
      float hx(vec2 q){ float k = 1.0471976, a = mod(atan(q.y, q.x) + .588, k) - k*.5; return length(q)*cos(a) - 8.95; }
      float wv(vec2 p){ return fbm(p*.3 + uTime*vec2(.07, .045)) + .42*vn(p*1.3 - uTime*vec2(.14, -.1)) + .16*vn(p*3.7 + uTime*.3); }
      void main(){ vec2 q = vW.xz; float r = length(q), out_ = hx(q), e = .1 + r*.004, h = wv(q), hr = 0.; vec2 rp = vec2(0.); for (int i = 0; i < 4; i++) { vec4 k = uHits[i]; float age = uNow - k.z, d = out_ - (age - .35)*3.6; if (age < 6.) { float w = k.w*exp(-d*d*.7)*exp(-age*.6); hr += w; rp += normalize(q)*w*sign(d)*.6; } }
        vec3 n = normalize(vec3((h - wv(q + vec2(e, 0.)))*1.1 + rp.x*.12, e*(1.6 + r*.03), (h - wv(q + vec2(0., e)))*1.1 + rp.y*.12)); vec3 v = normalize(cameraPosition - vW), rf = reflect(-v, n); rf.y = abs(rf.y);
        float f = pow(clamp(1. - dot(n, v), 0., 1.), 3.5); vec3 sky = mix(uSky, uHi, smoothstep(.02, .35, rf.y)); vec3 c = mix(mix(uDeep, uShal, smoothstep(.45, 1.05, h)), sky, clamp(f, 0., 1.)*.85);
        c += vec3(1., .8, .52)*pow(max(dot(rf, uSun), 0.), 90.)*.8; float foam = smoothstep(.8, 1.05, h*.7 + exp(-out_*1.3)*.62 + hr*.5 + .1*sin(out_*3. - uTime*.8))*step(0., out_); { vec2 fq = vW.xz*1.7 + vec2(sin(uTime*.4)*.2, uTime*.05); float lace = abs(vn(fq + vn(fq*1.9)*1.2) - .5)*2., cells = smoothstep(.42, .08, lace)*.75 + smoothstep(.62, .85, vn(fq*3.1 - uTime*.1))*.35; foam *= clamp(cells + smoothstep(.35, .0, out_)*.55, 0., 1.); } c = mix(c, vec3(.8, .92, .88), foam*.72);
        c += vec3(.12, .8, .5)*exp(-max(out_, 0.)*1.1)*(.35 + hr*1.5 + uCheer*.4)*(.5 + .5*vn(q*3. + uTime*.4));
        gl_FragColor = vec4(c, 1.); ${OUT}\n#include <fog_fragment>\n }`,
  }));
  sea.position.y = -0.95; add(sea);
}

// ---------------------------------------------------------------- the event: a buoy as long as a bus surfaces, breathes, and goes down again
function buoy(add, tick) {
  const P = pile(), at = V(-1.6, 0, -23.5), g = new THREE.Group(), rad = (u) => 2.1 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.72))), 0.62);
  P.skin(44, 22, (u, v) => { const a = v * TAU, x = (u - 0.42) * 13, r = rad(u) + 0.02; return [x, Math.cos(a) * r * 0.82 + Math.pow(u, 6) * 0.9, -Math.sin(a) * r]; }, (u, v) => { const up = Math.cos(v * TAU); return Math.abs(((u * 9) % 1) - 0.5) > 0.44 ? '#6fe8bd' : up > -0.25 ? (up > 0.9 ? '#5f8f92' : '#2b5a64') : '#dfeee4'; }, {});
  for (const e of [-1, 1]) P.skin(8, 3, (u, v) => [6.6 + u * 2.0, 0.8 + u * 0.7 + v * 0.08, e * (u * 2.3 + (v - 0.5) * (1 - u) * 0.6)], '#2b5a64', { under: '#2b5a64' }).skin(6, 2, (u, v) => [-1.6 + u * 1.2 + v * 1.4, -0.7 - u * 0.7, e * (1.7 + u * 1.7)], '#2b5a64', { under: '#dfeee4' });
  P.drum(0.45, 0.32, 0.9, '#dfeee4', -0.4, 1.5, 0, { n: 14 }).drum(0.07, 0.05, 1.9, '#dfeee4', -0.4, 2.3, 0, { n: 6 }).box(1.1, 0.4, 0.12, CORAL, -0.4, 3.6, 0).ball(0.17, '#ffd98f', -0.4, 4.3, 0, { glow: 2 }); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) P.ball(0.1, MINT, -4.2 + i * 1.7, 0.15, e * (rad((-4.2 + i * 1.7) / 13 + 0.42) + 0.01), { glow: 1.5 });
  const spout = puffs([[-1.9, 1.6, 0, 0.9, 4.2, 14]], { light: '#ffffff', dark: '#a9e8d0', lean: 0.1, speed: 0.5, dense: 0.6 }); g.add(P.mesh({ rough: 0.35, shade: 1 }), spout); g.visible = false; g.scale.setScalar(1.3); add(g);
  const foam = new THREE.Mesh(new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: gU.uTime, uK: { value: 0 } }, vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform float uTime, uK; varying vec2 vQ; ${NOISE} void main(){ vec2 q = vQ/vec2(8.6, 3.6); float r = length(q), a = smoothstep(.5, .75, fbm(vQ*1.2 - normalize(vQ + .01)*uTime*.5) + .35*exp(-abs(r - .55)*6.))*smoothstep(1., .5, r)*uK; gl_FragColor = vec4(.93, .98, .95, a*.8); ${OUT} }` })); foam.position.set(at.x, -0.9, at.z); foam.renderOrder = 1; add(foam);
  tick((t) => { const h = hump(0.34, 0.34), u = gU.uShow.value; g.visible = foam.visible = h > 0.001; foam.material.uniforms.uK.value = h; spout.visible = u > 0.36 && u < 0.8; g.position.set(at.x + (1 - u * 2) * 1.2, -5 + h * 5 + Math.sin(t * 0.9) * 0.08, at.z); g.rotation.set(Math.sin(t * 0.5) * 0.05, 0.35, (0.5 - u) * 0.34); });
}
