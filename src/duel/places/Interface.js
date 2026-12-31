// the terrace, at noon, above the weather: a deck of keys and glass that floats on a sea of cloud. The crowd sits on a keyboard as long as a
// street; to the right they stand on a cascade of open windows. Behind the rival one window as big as a house is being used: a slow pointer
// goes from control to control. Clouds come over the deck and under it; now and then one opens, like a window, on another sky.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, touch } from '../gfx.js';
import { TAU, noise, sm, C, rng, paint, flat, softBox, shafts, mist, burst, hump, stage } from '../land.js';
import { fans } from '../crowd.js';
import { U, D, pol, patch, screen, parts, panels, picture, flashes, lights } from '../stadium.js';
import { pile, own, face, FONT } from '../yard.js';

const NAVY = '#122447', DUSK = '#24407a', WHITE = '#f2f7fb', CYAN = '#22c3da', CORAL = '#ff6b4a', SUN = '#ffc53d', VIOLET = '#7b6cf6', FACE = FONT, HX = 9.6, HZ = 9.3, PTS = softBox(HX, HZ, 3.0, 9);
/** @type {any} */
export default {
  key: 'Interface', name: 'The Glass Terrace',
  sky: { top: '#0d4fae', mid: '#4fa6ec', low: '#d3edfb', cloud: 0.44, cloudC: '#ffffff', cloudS: '#93bfe4' }, sun: { at: [-6, 12, 8], sky: [-0.3, 0.42, -0.86], c: '#fff2dc', k: 2.7 }, hemi: ['#cfe6f8', '#7f97ac', 0.8], fog: ['#bfe1f6', 46, 210], exp: 0.9, env: 0.55,
  ground: { a: '#7f9db4', b: '#a9c1d2', c: '#1d3558', dirt: '#9db2c2', line: '#eafcff', glow: '#1fb9e0', metal: '#e6eef4' },
  court: { pts: PTS, edge: `rbox(q, vec2(${HX}, ${HZ}), 3.)`, rough: 0.3, worn: 0.18, wall: '#2f5486', wallH: 3.4, lamp: '#9feeff', lampN: 20, lampR: 14, lampY: 1.2, lampK: 0.5, hero: [9.5, -36, 8, 11], heroC: '#23407c', pool: 0.24, gloss: 1.0,
    look: `const float W_ = 1.56; vec2 cl = floor(q/W_ + .5), f = q - cl*W_; float id = h21(cl + 11.), id2 = h21(cl + 27.); tc = cl*W_; float e = rbox(f, vec2(.735), .2);
      vec3 cap = mix(uA, uB, id*.8 + n*.3)*(.95 + n3*.05); cap = mix(cap, id < .08 ? vec3(.95, .2, .1) : id < .14 ? vec3(.98, .55, .06) : id < .2 ? vec3(.24, .18, .85) : id < .27 ? vec3(.02, .42, .6) : cap, .8*step(id, .27)); float in_ = smoothstep(0., .012 + px*.6, e);
      g = mix(uC*.7, cap, in_); H = smoothstep(0., .11, e)*.045; ro = mix(.5, .16 + n2*.12, in_); S = (1. - in_)*.9; em += uGlowC*(1. - in_)*.16;
      // a dish in the top of each, and a sign on some
      H -= smoothstep(.62, 0., length(f))*.006; vec3 mk_ = mix(uC, vec3(.93, .97, 1.), step(id, .27)); vec2 p = f/.62; float t = 0., k_ = floor(id2*13.);
      if (k_ < 1.) t = ln(length(p) - .34, .05); else if (k_ < 2.) t = max(step(abs(p.x), .06)*step(abs(p.y), .4), step(abs(p.y), .06)*step(abs(p.x), .4)); else if (k_ < 3.) { t = ln(rbox(p, vec2(.5, .28), .28), .03); t = max(t, 1. - smoothstep(.17, .2, length(p - vec2(.22, 0.)))); } else if (k_ < 4.) { t = step(abs(p.y), .035)*step(abs(p.x), .5); t = max(t, 1. - smoothstep(.13, .16, length(p - vec2(-.14, 0.)))); } else if (k_ < 5.) t = ln(abs(p.x) + p.y*.9 - .06, .06)*step(abs(p.x), .36); else if (k_ < 6.) { for (int i = 0; i < 3; i++) t = max(t, step(abs(p.y - .22 + float(i)*.22), .045)*step(-.4, p.x)*step(p.x, .4 - float(i)*.2)); }
      g = mix(g, mk_, t*.75*in_); L = max(L, ln(ed - .4, .016)*step(.4, fract((abs(q.x) > abs(q.y)*1.03 ? q.y : q.x)*1.4 - uTime*.3)));
      // cloud shadows go over it
      g *= .82 + .26*smoothstep(.35, .6, fb3(q*.11 + uTime*vec2(.03, .012)));`,
    resp: 'float dt = length(tc - h_.xy), a_ = dt - age*4.6, w = hk*exp(-a_*a_*.45)*exp(-age*.8), down = w*in_; g = mix(g, g*.55 + uGlowC*.2, down*.8); H -= down*.05*smoothstep(0., .2, e); em += uGlowC*((1. - in_)*w*2.6 + down*.28);' },
  air: { n: 60, color: '#ffffff', size: 0.04, drift: [0.45, 0.1], rise: 0.05 }, glow: [0.35, 1.05],
  event: () => stage(18), build: terrace,
};

function terrace(add, tick) {
  const seats = /** @type {any[]} */ ([]), B = pile(); deck(B); keyboard(add, B, seats); cascade(add, B, seats); hero(add, tick); controls(add, tick); aloft(add); city(add); clouds(add); opening(add, tick);
  add(B.mesh({ rough: 0.42, take: true, bounce: '#5f9cc4', shade: 0.8 }), fans(seats, { tones: ['#ff7d5e', '#f0f4f8', '#2f5fb8', '#f2b63a', '#1aa3b8', '#6f62dc'], dim: 1, key: '#8fb6d0' }), flashes(seats, 80));
  add(burst({ kind: 0, color: '#ffffff', color2: '#cfe9f8', n: 16, size: 0.7, out: 2.6, up: 0.6, fall: 0.2, life: 1.5 }), burst({ kind: 1, color: '#59d8ff', color2: '#ff9a6a', n: 14, size: 0.12, out: 2.2, up: 2.6, fall: 3, life: 0.9 }));
  add(shafts([[-26, 0], [-12, 6], [4, 11]].map(([x = 0, b = 0]) => ({ a: [x - 6, 38, -80], b: [b - 10, -3, -18], w0: 2, w1: 7 })), { color: '#fff3d6', k: 0.1 }));
}

// ---------------------------------------------------------------- the deck: a lip of white, a line of light, glass below, and the eight handles of a selection
function deck(B) {
  B.sweep(PTS, [[-0.32, 0], [-0.27, 0.13], [-0.1, 0.2], [0.2, 0.2], [0.36, 0.1], [0.4, -0.12], [0.3, -0.2], [0.3, -0.34], [0.44, -0.4], [0.36, -0.95], [-0.6, -1.7], [-3, -2.5]], ['#c4d6e4', '#f2f8fc', '#ffffff', '#e6eff6', '#b9cddd', '#8fa9bf', CYAN, '#8fa9bf', '#5f7f9c', '#46658a', '#2c4872'], { glow: [0, 0, 0, 0, 0, 0, 1.1, 0, 0, 0, 0] });
  for (const [x, z] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) { const k = x && z ? 0.915 : 1.02, X = x * HX * k, Z = z * HZ * k, ry = x && z ? Math.PI / 4 : 0; B.box(0.72, 0.62, 0.72, NAVY, X, -0.1, Z, { ry, top: DUSK }).box(0.52, 0.1, 0.52, '#eafaff', X, 0.52, Z, { ry, glow: 0.5 }).box(0.8, 0.1, 0.8, WHITE, X, 0.36, Z, { ry }); }
}

// ---------------------------------------------------------------- the stand is a keyboard, straight and tilted, afloat on the cloud
const LEGEND = 'QWERTYUIOPASDFGHJKLZXCVBNM?!/+<>';
function keyboard(add, B, seats) {
  const R = rng(21), keys = /** @type {any[]} */ ([]), ROWS = 6, step = 1.62, rise = 0.74;
  for (const [X = 0, Z = 0, ry = 0, w = 10] of [[-7.4, -12.6, 0.42, 17.4], [-14.0, -1.4, 1.38, 13.4]]) {
    const c = Math.cos(ry), s = Math.sin(ry), out = (/** @type {number} */ x, /** @type {number} */ z) => [X + x * c + z * s, Z - x * s + z * c];
    B.at(X, 0, Z, ry, 1, () => {
      for (let i = 0; i < ROWS; i++) { const y = 0.1 + i * rise; B.put(new RoundedBoxGeometry(w + 0.7, y + 1.7, step + 0.16, 2, 0.12), '#0c1a36', 0, (y - 1.7) / 2, -i * step, { top: DUSK }); B.box(w + 0.2, 0.06, 0.03, i % 2 ? CYAN : '#5f8dff', 0, y - 0.26, -i * step + step / 2 + 0.085, { glow: 0.85 }); }
      const zb = -(ROWS - 1) * step - 1.2, yb = 0.1 + ROWS * rise; B.put(new RoundedBoxGeometry(w + 1, yb + 3.2, 0.9, 3, 0.3), NAVY, 0, (yb - 1) / 2, zb, { top: DUSK }).put(new RoundedBoxGeometry(w + 1.2, 0.34, 1.2, 2, 0.15), WHITE, 0, yb + 0.72, zb); for (const e of [-1, 1]) B.skin(10, 3, (u, v) => [e * (w / 2 + 0.42 + v * 0.06), -1.6 + v * (1.9 + u * (ROWS * rise)), step / 2 + 0.1 - u * (ROWS * step + 0.2)], '#1b3363', { under: '#1b3363' });
      B.put(new RoundedBoxGeometry(w - 2, 1.4, ROWS * step - 2, 2, 0.5), '#2c4872', 0, -2.2, -(ROWS * step) / 2 + 0.8); for (const e of [-0.3, 0.3]) B.drum(1.1, 0.7, 0.9, '#8fa9bf', e * w, -3.8, -4, { n: 18 }).drum(0.8, 0.9, 0.16, CYAN, e * w, -3.9, -4, { n: 18, glow: 1.2 });
    });
    for (let i = 0; i < ROWS; i++) for (let x = -w / 2, k = 0; x < w / 2 - 0.5; k++) {
      const q = noise(k * 2.7 + 5 + X, i * 1.3), long = i === 0 && Math.abs(x) < 1.6 && w > 14 ? 5.4 : noise(k * 1.9, i * 3.1 + X) > 0.78 ? 2.9 : 1.45, kw = Math.min(long, w / 2 - x), xm = x + kw / 2, y = 0.1 + i * rise, [px = 0, pz = 0] = out(xm, -i * step), hue = q > 0.82 ? CORAL : q < 0.15 ? CYAN : kw > 2 ? '#9db6cc' : (k + i) % 7 === 3 ? '#cfdde8' : WHITE;
      keys.push([px, y, pz, ry, kw - 0.12, 0.5, step - 0.16, hue, R(), kw > 2 ? 31 : Math.floor(R() * 30)]); x += kw;
      if (i > 0) for (let n = 0, m = Math.max(2, Math.round(kw * 1.5)); n < m; n++) { const [sx = 0, sz = 0] = out(xm + ((n + 0.5) / m - 0.5) * kw * 0.86, -i * step - 0.1 + (n % 2) * 0.4); seats.push([sx, y + 0.46, sz, ry]); }
    }
  }
  // one key: a cap that narrows upward, its letter on top of the front. It goes down as a blow passes
  const cap = new RoundedBoxGeometry(1, 1, 1, 2, 0.1), p = cap.attributes.position, u = cap.attributes.uv; if (p && u) for (let i = 0; i < p.count; i++) { const f = 1 - (p.getY(i) + 0.5) * 0.1; p.setXYZ(i, p.getX(i) * f, p.getY(i) + 0.5, p.getZ(i) * f); u.setXY(i, 0, 0); } cap.computeVertexNormals();
  const front = new THREE.PlaneGeometry(1, 0.66).rotateX(-0.05).translate(0, 0.48, 0.49).toNonIndexed(), mark = (g, k) => g.setAttribute('leg', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); mark(cap, 0); mark(front, 1); const key = mergeGeometries([cap, front]), n = keys.length, ka = new Float32Array(n * 4), o = new THREE.Object3D();
  const atlas = picture(1024, 512, (g) => { g.fillStyle = '#fff'; g.font = `700 104px ${FACE}`; g.textAlign = 'center'; for (let i = 0; i < 31; i++) g.fillText(LEGEND[i] ?? '', (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 102); });
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: 0.34 }), 'uikeys', {
    u: { uAt: { value: atlas } }, vp: 'attribute float leg; attribute vec4 iK; varying vec2 vL; varying float vO, vD, vY;',
    v: `vO = leg; vY = position.y; vec2 lq = vec2((uv.x - .5)*iK.w*2.4 + .5, uv.y); vL = lq.x < 0. || lq.x > 1. ? vec2(0.) : lq; vL = (iK.xy + clamp(lq, .02, .98))/vec2(8., 4.); vec3 at = instanceMatrix[3].xyz; float dn = pow(max(sin(uT*(.35 + iK.z*.3) + iK.z*50.), 0.), 30.)*.7; for (int i = 0; i < 4; i++) { vec4 h = uHits[i]; float age = uNow - h.z, d = distance(at.xz, h.xy) - age*8.5 - 1.; if (age < 6.) dn += h.w*exp(-d*d*.12)*exp(-age*.35); } dn = min(dn + uCheer*.35*step(.6, fract(iK.z*7. + floor(uT*3.)*.37)), 1.); vD = dn; transformed.y -= dn*.34;`,
    fp: 'uniform sampler2D uAt; varying vec2 vL; varying float vO, vD, vY;', map: 'if (vO > .5) { if (texture2D(uAt, vL).a < .4) discard; diffuseColor.rgb = dot(diffuseColor.rgb, vec3(.3, .6, .1)) > .3 ? vec3(.012, .04, .12) : vec3(.95); } diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.08, .6, .85), vD*(1. - vO)*.75); diffuseColor.rgb *= .62 + .4*smoothstep(0., .6, vY);', glow: 'totalEmissiveRadiance += vec3(.03, .42, .65)*vD*(1. - vO);',
  }); mat.addEventListener('dispose', () => atlas.dispose());
  const m = new THREE.InstancedMesh(key, mat, n); keys.forEach(([x, y, z, a, w, h, d, hue, ph, l], i) => { o.position.set(x, y - 0.02, z); o.rotation.y = a; o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C(hue)); ka.set([l % 8, 3 - Math.floor(l / 8), ph, w], i * 4); });
  key.setAttribute('iK', new THREE.InstancedBufferAttribute(ka, 4)); m.frustumCulled = false; m.receiveShadow = true; add(m);
}

// ---------------------------------------------------------------- windows: a sheet of nine, for the cascade and for those in the air
const TITLES = ['Sigil UI', 'Podium', 'Sevenfold', 'Turboslide', 'Katagami', 'Jarhead', '050525', 'bday.land', 'Princeton Powerlifting'], HUES = [CORAL, '#33b6d4', SUN, VIOLET, '#35b779', '#4d8dff', '#ff8fc0', CORAL, '#f08a24'];
const sheet = () => picture(1200, 810, (g) => TITLES.forEach((title, i) => {
  const cw = 400, ch = 270; g.save(); g.translate((i % 3) * cw, Math.floor(i / 3) * ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); const hue = HUES[i] ?? CORAL, dark = i % 4 === 2; g.fillStyle = dark ? '#13213f' : '#eef4f9'; g.fillRect(0, 0, cw, ch); g.fillStyle = dark ? '#1d3059' : '#d3e0ea'; g.fillRect(0, 0, cw, 44); for (let k = 0; k < 3; k++) { g.fillStyle = [CORAL, SUN, '#35b779'][k] ?? CORAL; g.beginPath(); g.arc(20 + k * 20, 22, 6, 0, TAU); g.fill(); }
  g.fillStyle = dark ? '#e6f0fa' : NAVY; g.font = `700 24px ${FACE}`; g.textBaseline = 'middle'; g.fillText(title, 84, 23); const soft = dark ? '#2c4374' : '#c6d5e1', bar = (x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; g.fillStyle = hue;
  if (i % 3 === 0) { bar(20, 60, 150, 190, 12); g.fillStyle = soft; for (let k = 0; k < 7; k++) bar(190, 64 + k * 27, k % 3 === 2 ? 110 : 186, 13); } else if (i % 3 === 1) { for (let k = 0; k < 9; k++) { const h = 40 + noise(k * 2.1, i) * 130; g.globalAlpha = 0.5 + k * 0.06; bar(22 + k * 40, 250 - h, 30, h); } g.globalAlpha = 1; } else for (let k = 0; k < 6; k++) { g.fillStyle = k === i % 6 ? hue : k % 2 ? soft : dark ? '#38538c' : '#afc4d4'; bar(20 + (k % 3) * 124, 58 + Math.floor(k / 3) * 100, 112, 88, 12); }
  g.restore();
}));
const tile = (/** @type {number} */ k, top = 0) => [(k % 3) / 3, 1 - (Math.floor(k / 3) + 1) / 3 + (top ? (1 - top) / 3 : 0), ((k % 3) + 1) / 3, 1 - Math.floor(k / 3) / 3];

// ---------------------------------------------------------------- the cascade: windows one behind the other, a ledge before each
function cascade(add, B, seats) {
  const fronts = /** @type {any[]} */ ([]), X = 11.2, Z = -8.4, ry = -0.92, c = Math.cos(ry), s = Math.sin(ry), out = (/** @type {number} */ x, /** @type {number} */ z) => [X + x * c + z * s, Z - x * s + z * c];
  [[0, 0.0, 0, 8.6, 5, 1.9], [2.2, 1.5, -2.7, 9.6, 1, 2.2], [0.2, 3.2, -5.4, 10.6, 3, 2.4], [3.4, 5.1, -8.1, 11.4, 4, 7.6]].forEach(([x = 0, y = 0, z = 0, w = 8, k = 0, tall = 2], i) => {
    B.at(X, 0, Z, ry, 1, () => { B.put(new RoundedBoxGeometry(w + 0.5, 0.5, 2.7, 3, 0.22), '#c3d5e3', x, y - 0.1, z, { top: WHITE }).box(w - 0.2, 0.07, 0.05, HUES[k] ?? CYAN, x, y - 0.14, z + 1.36, { glow: 0.7 }).put(new RoundedBoxGeometry(w + 0.3, tall + 0.4, 0.34, 3, 0.16), NAVY, x, y + tall / 2 - 0.05, z - 1.42, { top: DUSK }); for (const e of [-1, 1]) B.drum(0.2, 0.2, 14, '#9db6cc', x + e * w * 0.36, y - 14.2, z - 0.6, { n: 10, top: WHITE }); for (let q = 0; q <= 8; q++) B.drum(0.035, 0.035, 0.6, '#dbe9f2', x - w / 2 + (q * w) / 8, y + 0.15, z + 1.2, { n: 5 }); B.box(w, 0.05, 0.07, '#ffffff', x, y + 0.74, z + 1.2); });
    const [fx = 0, fz = 0] = out(x, z - 1.235), part = Math.min(1, (tall / w) * (400 / 270)); fronts.push({ w, h: tall, x: fx, y: y + tall / 2 + 0.05, z: fz, ry, uv: tile(k, part) });
    for (let q = 0; q < Math.round(w * 2.8); q++) { const [sx = 0, sz = 0] = out(x - w / 2 + 0.4 + (Math.floor(q / 2) * (w - 0.8)) / (w * 1.4), z + 0.55 - (q % 2) * 0.85); seats.push([sx, y + 0.15 + (q % 2) * 0.12, sz, ry]); } void i;
  });
  add(panels(fronts, new THREE.MeshStandardMaterial({ map: sheet(), roughness: 0.35 })));
}

// ---------------------------------------------------------------- the window in use
const AIM = [[2.2, 7.1], [15.9, 8.35], [8.2, 3.1], [13.6, 4.2]], BEAT = 7;
function hero(add, tick) {
  const W = 19, H = 11, X = 10.6, Y = 5.7, Z = -36, K = 0.86, P = parts(), L = parts(), ry = -0.16, on = (g) => g.scale(K, K, K).rotateY(ry).translate(X, Y, Z);
  P.add(on(new RoundedBoxGeometry(W + 0.9, H + 0.9, 1.1, 3, 0.5)), NAVY, DUSK).add(on(new RoundedBoxGeometry(W + 0.5, H + 0.5, 1.3, 2, 0.4).translate(0, 0, 0.02)), WHITE);
  for (const x of [-7.4, 7.4]) P.add(on(new THREE.CylinderGeometry(0.55, 0.8, 26, 16).translate(x, -13 - H / 2, -0.2)), '#7f9bb5', WHITE).add(on(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 20).translate(x, -H / 2 - 0.6, -0.2)), CORAL);
  L.add(on(new RoundedBoxGeometry(W + 1.1, 0.12, 0.3, 1, 0.05).translate(0, -H / 2 - 0.42, 0.6)), CYAN);

  add(P.mesh(flat({ roughness: 0.4, flatShading: false })), L.mesh(lights(1.5)));
  const u = { uP: { value: new THREE.Vector2(0, 0) }, uS: { value: 0 }, uR: { value: 0 }, uOn: { value: 0 } };
  add(panels([{ w: W * K, h: H * K, x: X + Math.sin(ry) * 0.7, y: Y, z: Z + Math.cos(ry) * 0.7, ry }], screen('uiwindow', `vec2 p = vUv*vec2(${W}., ${H}.); float dc = length(p - uP), S = dc < uR ? uS : uS - 1.; float dark = 1. - step(1.5, mod(S, 4.))*step(mod(S, 4.), 2.5);
    vec3 A = hue(S), bg = mix(vec3(.93, .96, .985), vec3(.035, .06, .13), dark), card = mix(vec3(1.), vec3(.075, .115, .22), dark), ink = mix(vec3(.06, .12, .25), vec3(.9, .95, 1.), dark), mute = mix(vec3(.76, .83, .89), vec3(.17, .24, .38), dark);
    c = bg; c = mix(c, card, step(9.9, p.y)); for (int i = 0; i < 3; i++) c = mix(c, i == 0 ? A : mute, 1. - smoothstep(.2, .24, length(p - vec2(.7 + float(i)*.68, 10.45)))); c = mix(c, mute, bx(p, vec2(9.5, 10.45), vec2(4.2, .28), .28));
    // the rail: rows, the one in use filled
    c = mix(c, card, step(p.x, 4.3)*step(p.y, 9.9)); for (int i = 0; i < 6; i++) { float y = 8.9 - float(i)*1.0, on = float(i == int(mod(S*2. + 1., 6.))); c = mix(c, A, bx(p, vec2(2.15, y), vec2(1.85, .4), .2)*on); c = mix(c, mix(mute, vec3(1.), on), bx(p, vec2(2.4 + h21(vec2(float(i), 2.))*.2, y), vec2(.95 + h21(vec2(float(i), 5.))*.3, .13), .12)); c = mix(c, mix(A, vec3(1.), on), 1. - smoothstep(.16, .2, length(p - vec2(.75, y)))); }
    // a chart that draws itself, a card with a switch, a slider, tiles
    c = mix(c, card, bx(p, vec2(8.9, 7.1), vec2(4.1, 2.3), .35)); c = mix(c, ink, bx(p, vec2(6.4, 8.8), vec2(1.2, .17), .1)); vec2 q = (p - vec2(5.3, 5.3))/vec2(7.2, 2.9);
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { float i = floor(q.x*12.), h = .2 + .7*vn(vec2(i*.6 + S*3., floor(S)*2.7 + uT*.25)) + uCheer*.1*sin(uT*8. + i); c = mix(c, mix(A, mute, step(.5, mod(i, 2.))*.55), step(.18, fract(q.x*12.))*step(q.y, h)); }
    c = mix(c, card, bx(p, vec2(15.9, 8.15), vec2(2.55, 1.25), .35)); float t = mod(S, 2.); c = mix(c, mix(mute, A, t), bx(p, vec2(15.9, 8.35), vec2(1.15, .52), .52)); c = mix(c, vec3(1.), 1. - smoothstep(.4, .44, length(p - vec2(15.27 + t*1.26, 8.35)))); c = mix(c, mute, bx(p, vec2(15.9, 7.35), vec2(1.6, .12), .1));
    c = mix(c, card, bx(p, vec2(8.9, 2.55), vec2(4.1, 1.75), .35)); float sl = .25 + .5*h21(vec2(floor(mod(S, 9.)), 3.)); c = mix(c, mute, bx(p, vec2(8.9, 3.1), vec2(3.3, .12), .12)); c = mix(c, A, bx(p, vec2(5.6 + sl*3.3, 3.1), vec2(sl*3.3, .12), .12)); c = mix(c, A, 1. - smoothstep(.36, .4, length(p - vec2(5.6 + sl*6.6, 3.1)))); for (int i = 0; i < 3; i++) c = mix(c, mute, bx(p, vec2(6.8 + float(i)*2.1, 1.75), vec2(.85, .32), .2));
    for (int i = 0; i < 6; i++) { vec2 g = vec2(14.2 + mod(float(i), 3.)*1.72, 5.55 - floor(float(i)/3.)*1.75); c = mix(c, i == int(mod(S*5., 6.)) ? A : card, bx(p, g, vec2(.74, .74), .25)); c = mix(c, i == int(mod(S*5., 6.)) ? vec3(1.) : mix(mute, A, .5), 1. - smoothstep(.26, .3, abs(length((p - g)*vec2(1., 1. + .25*mod(float(i), 2.))) - .12))); }
    c = mix(c, A, bx(p, vec2(15.9, 1.4), vec2(2.55, .5), .5)); c = mix(c, vec3(1.), bx(p, vec2(15.9, 1.4), vec2(1.1, .12), .1));
    c = mix(c, vec3(1.), (1. - smoothstep(.1, .22, abs(dc - uR)))*step(.05, uR)*step(uR, 23.)*.9); c += A*uOn*smoothstep(1.1, .3, dc)*.5; c *= .95; c += A*.05*(1. - vUv.y)*dark;`, { u, fp: 'uniform vec2 uP; uniform float uS, uR, uOn; vec3 hue(float s){ s = mod(s, 4.); return s < .5 ? vec3(1., .33, .2) : s < 1.5 ? vec3(.05, .62, .78) : s < 2.5 ? vec3(1., .68, .12) : vec3(.4, .33, .95); }' })));
  // the pointer: white with a dark edge, thick as a door
  const out = (k) => { const s = new THREE.Shape([[0, 0], [0, -3.5], [0.86, -2.72], [1.42, -4.02], [2.06, -3.74], [1.5, -2.48], [2.62, -2.42]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: k, bevelThickness: k * 0.6, bevelSegments: 2 }); };
  const arrow = parts().add(out(0.38), NAVY).add(out(0.04).translate(0, 0, 0.34), WHITE).mesh(flat({ roughness: 0.35, flatShading: false, emissive: '#ffffff', emissiveIntensity: 0.3 })); arrow.scale.setScalar(1.02); add(arrow);
  const a = V(), b = V(), at = (i, v) => { const q = AIM[((i % 4) + 4) % 4] ?? [0, 0]; return v.set(((q[0] ?? 0) - W / 2) * K, ((q[1] ?? 0) - H / 2) * K, 0); };
  tick(() => {
    const t = U.uT.value / BEAT, i = Math.floor(t), f = (t - i) * BEAT, go = sm(0, 4.2, f), hit = sm(4.4, 4.6, f) * (1 - sm(4.7, 5.0, f)); at(i, a).lerp(at(i + 1, b), go);
    u.uP.value.set(b.x / K + W / 2, b.y / K + H / 2); u.uS.value = i + 1; u.uR.value = f < 4.6 ? 0 : sm(4.6, 6.8, f) * 24; u.uOn.value = hit;
    const x = a.x, y = a.y + Math.sin(go * Math.PI) * 0.9, z = 1.9 + Math.sin(go * Math.PI) * 1.6 - hit * 0.7; arrow.position.set(X + Math.cos(ry) * x + Math.sin(ry) * z, Y + y, Z - Math.sin(ry) * x + Math.cos(ry) * z); arrow.rotation.set(-hit * 0.16, ry + 0.12, Math.sin(go * Math.PI) * -0.14);
  });
}

// ---------------------------------------------------------------- controls as big as buses, standing in the cloud
const GEAR = [[-2.2, 2.9, -27, 1, 6], [-7.2, 7.4, -25, 2, 4.6], [-19.5, 8.8, -16, 0, 5]];
function controls(add, tick) {
  const P = parts(), faces = [], knobs = GEAR.map(([x, y, z, kind, w], i) => {
    const h = kind ? 2.42 : 2.3, ry = face(x, z, -2, 8), body = (g) => g.rotateY(ry).translate(x, y, z), out = kind === 2 ? new THREE.CylinderGeometry(w / 2 + 0.25, w / 2 + 0.25, 0.8, 40).rotateX(Math.PI / 2) : new RoundedBoxGeometry(w + 0.5, h + 0.5, 0.8, 4, kind ? 0.6 : 1.7);
    P.add(body(kind === 0 ? new THREE.ExtrudeGeometry(pill(w + 0.5, h + 0.5), { depth: 0.8, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.4) : out), NAVY, DUSK);
    for (const s of kind === 2 ? [0] : [-w * 0.28, w * 0.28]) P.bar([x + Math.cos(ry) * s, -9, z - Math.sin(ry) * s], [x + Math.cos(ry) * s, y - h / 2, z - Math.sin(ry) * s], 0.4, '#c3d4e2', 10);
    faces.push({ w: kind === 2 ? w : w, h: kind === 2 ? w : h, x: x + Math.sin(ry) * 0.42, y, z: z + Math.cos(ry) * 0.42, ry, k: i * 3 + kind });
    return { x, y, z, ry, kind, w, i };
  });
  add(P.mesh(flat({ roughness: 0.4, flatShading: false })), panels(faces, screen('uigear', `float kind = mod(vK, 3.), id = floor(vK/3. + .01), on = smoothstep(-.16, .16, sin(uT*.35 + id*2.1)); vec3 A = id < .5 ? vec3(.05, .72, .84) : id < 1.5 ? vec3(1., .4, .27) : id < 2.5 ? vec3(.46, .4, .96) : id < 3.5 ? vec3(1., .74, .2) : vec3(.18, .74, .48);
    if (kind < .5) { vec2 p = vUv*vec2(2.5, 1.); al = bx(p, vec2(1.25, .5), vec2(1.24, .49), .49); c = mix(vec3(.36, .47, .6), A, on); c *= .86 + .14*vUv.y; }
    else if (kind < 1.5) { vec2 p = vUv*vec2(7.2, 2.9); c = vec3(.93, .965, .985); float s = .5 + .38*sin(uT*.3 + id); c = mix(c, vec3(.7, .79, .87), bx(p, vec2(3.6, 1.05), vec2(3., .2), .2)); c = mix(c, A, bx(p, vec2(.6 + s*3., 1.05), vec2(s*3., .2), .2)); for (int i = 0; i < 7; i++) c = mix(c, float(i)/6. < s ? A : vec3(.75, .83, .89), bx(p, vec2(.75 + float(i)*.95, 2.1), vec2(.3, .14 + float(i)*.045), .1)); }
    else { vec2 q = vUv - .5; float r = length(q), a = atan(q.x, q.y)/6.2832 + .5, s = fract(uT*.04 + id*.3), w = fwidth(r); al = 1. - smoothstep(.49, .49 + w, r); c = vec3(.93, .965, .985); float arc = smoothstep(.3, .3 + w, r)*smoothstep(.42 + w, .42, r); c = mix(c, vec3(.76, .84, .9), arc); c = mix(c, A, arc*step(a, s)); for (int i = 0; i < 3; i++) c = mix(c, vec3(.08, .15, .3), bx(q, vec2(0., .09 - float(i)*.09), vec2(.12 - float(i)*.025, .024), .02)); }`, { transparent: true })));
  const knob = mergeGeometries([paint(new THREE.CylinderGeometry(1.18, 1.18, 0.55, 32).rotateX(Math.PI / 2), '#ffffff'), paint(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 24).rotateX(Math.PI / 2), '#dbe7f0')]), list = knobs.filter((k) => k.kind < 2), m = new THREE.InstancedMesh(knob, flat({ roughness: 0.3, flatShading: false }), list.length), o = new THREE.Object3D(); m.frustumCulled = false; m.material.emissive.set('#ffffff'); m.material.emissiveIntensity = 0.34; add(m);
  tick(() => { const t = U.uT.value; list.forEach((k, i) => { const s = k.kind ? 0.5 + 0.38 * Math.sin(t * 0.3 + k.i) : sm(-0.16, 0.16, Math.sin(t * 0.35 + k.i * 2.1)), u = k.kind ? -2.5 + s * 5 : (s - 0.5) * (k.w - 2.3), y = k.kind ? -0.33 : 0; o.position.set(k.x + Math.cos(k.ry) * u + Math.sin(k.ry) * 0.7, k.y + y, k.z - Math.sin(k.ry) * u + Math.cos(k.ry) * 0.7); o.rotation.y = k.ry; o.scale.setScalar(k.kind ? 0.46 : 0.84); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
}
const pill = (w, h) => { const s = new THREE.Shape(), r = h / 2, x = w / 2 - r; s.absarc(x, 0, r, -Math.PI / 2, Math.PI / 2, false); s.absarc(-x, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s; };

// ---------------------------------------------------------------- small windows that hang in the air and lean with the wind
function aloft(add) {
  const map = sheet(), spots = [[-9.4, 9.0, -30, 5.0, 1], [-1.4, 8.6, -42, 5.2, 2], [-19.5, 9.6, -27, 5.6, 6], [31, 11.6, -44, 8, 8], [-31, 12, -17, 6.6, 5], [-25, 15, -44, 9, 0], [27, 9.6, -21, 5, 7]], n = spots.length, o = new THREE.Object3D(), iu = new Float32Array(n * 2);
  const bob = 'float ph = instanceMatrix[3].x*.37 + instanceMatrix[3].z*.21; transformed.y += sin(uT*.4 + ph)*.05 + uCheer*.05*sin(uNow*5. + ph*3.); transformed.x += sin(uT*.17 + ph*2.)*.09;', shell = [paint(new RoundedBoxGeometry(1.05, 0.725, 0.05, 3, 0.024), '#c9dae6', WHITE), paint(new THREE.BoxGeometry(0.9, 0.014, 0.02).translate(0, 0.47, 0), NAVY)];
  for (const x of [-0.44, 0.44]) shell.push(paint(new THREE.BoxGeometry(0.014, 0.13, 0.014).translate(x * 0.8, 0.42, 0), NAVY), paint(new THREE.CylinderGeometry(0.03, 0.04, 0.05, 8).translate(x, 0.49, 0), CORAL), paint(new THREE.CylinderGeometry(0.17, 0.17, 0.006, 18).translate(x, 0.525, 0), '#bcd3e4'));
  const slab = new THREE.InstancedMesh(mergeGeometries(shell), patch(flat({ roughness: 0.4, flatShading: false }), 'uifloat', { v: bob }), n), pane = new THREE.PlaneGeometry(1, 0.675).translate(0, 0, 0.0265), front = new THREE.InstancedMesh(pane, patch(new THREE.MeshStandardMaterial({ map, roughness: 0.4 }), 'uipane', { vp: 'attribute vec2 iU;', v: `${bob} vMapUv = (iU + uv)/3.;` }), n);
  spots.forEach(([x = 0, y = 0, z = 0, s = 1, k = 0], i) => { o.position.set(x, y, z); o.lookAt(0, y * 0.72, 4); o.scale.setScalar(s); o.updateMatrix(); slab.setMatrixAt(i, o.matrix); front.setMatrixAt(i, o.matrix); iu.set([k % 3, 2 - Math.floor(k / 3)], i * 2); }); pane.setAttribute('iU', new THREE.InstancedBufferAttribute(iu, 2)); slab.frustumCulled = front.frustumCulled = false; add(slab, front);
}

// ---------------------------------------------------------------- the city that stands in the clouds
function city(add) {
  const towers = [], R = rng(31); for (let i = 0; i < 46; i++) { const a = (-86 + i * 3.5 + R() * 2) * D, r = 50 + R() * 62; if (a > -4 * D && a < 34 * D && r < 82) continue; const [x, z] = pol(a, r); towers.push([x, z, 5 + R() * 5, 5 + R() * 5 + (r - 50) * 0.13 + (R() < 0.2 ? 5 : 0), 5 + R() * 4, R()]); }
  const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.06).translate(0, -0.5, 0), tw = new THREE.InstancedMesh(g, patch(new THREE.MeshStandardMaterial({ roughness: 0.4 }), 'uicity', { vp: 'varying vec3 vQ, vM; varying float vI;', v: 'vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vQ = position*sc; vM = normal; vI = instanceMatrix[3].x;',
    fp: 'varying vec3 vQ, vM; varying float vI;', map: `if (abs(vM.y) < .6) { vec2 q = vec2(abs(vM.z) > .5 ? vQ.x : vQ.z, vQ.y)/vec2(1.5, 1.25), id = floor(q), f = abs(fract(q) - .5); float in_ = 1. - smoothstep(.34, .37, max(f.x, f.y)), h = h21(id + floor(vI)), lit = step(.72, fract(h*7. + floor(uT*.35 + h*9.)*.37));
      vec3 w = mix(vec3(.2, .42, .7), vec3(.45, .7, .92), h); w = mix(w, h > .66 ? vec3(1., .45, .3) : h > .33 ? vec3(.1, .78, .88) : vec3(1., .8, .3), lit*.85); diffuseColor.rgb = mix(diffuseColor.rgb, w, in_); }` }), towers.length), o = new THREE.Object3D();
  towers.forEach(([x, z, w, h, d, q], i) => { o.position.set(x, h, z); o.rotation.y = Math.atan2(-x, -z) + (q - 0.5) * 0.5; o.scale.set(w, h + 20, d); o.updateMatrix(); tw.setMatrixAt(i, o.matrix); tw.setColorAt(i, C(['#eef5fa', '#d2e2ee', '#ffffff', '#b8cfe2'][i % 4] ?? '#ffffff')); }); tw.frustumCulled = false; add(tw);
}

// ---------------------------------------------------------------- the sea of cloud, and the banks that come over the deck
function clouds(add) {
  const g = new THREE.PlaneGeometry(260, 190, touch ? 110 : 190, touch ? 80 : 140).rotateX(-Math.PI / 2).translate(0, 0, -58);
  add(new THREE.Mesh(g, own(`float h = vUv.x, l = vUv.y; vec3 lo = vec3(.13, .33, .66), hi = vec3(.9, .94, .97); c.rgb = mix(lo, hi, clamp(h*.85 + l*.7 - .42, 0., 1.)); c.rgb += vec3(.16, .1, .03)*smoothstep(.5, 1., l)*h; float fine = fbm(vW.xz*.55 + uTime*.03); c.rgb *= .9 + .2*fine;`, {
    head: 'NOISE float bil(vec2 p){ float a = 0., w = .55; for (int i = 0; i < 4; i++) { float n = 1. - abs(vn(p)*2. - 1.); a += (1. - n*n)*w; p = p*2.03 + 7.; w *= .5; } return a; } float cl(vec2 p){ vec2 q = p*.062 + uTime*vec2(.011, .004); return bil(q); }',
    vertex: 'float h0 = cl(w.xz), h1 = cl(w.xz + vec2(-.9, 0.)), h2 = cl(w.xz + vec2(0., .9)); float r = length(w.xz); w.y += -4.6 + h0*5.2*smoothstep(8., 24., r) - smoothstep(60., 140., r)*1.5; vUv = vec2(h0, clamp(.42 + (h0 - h1)*3.2 + (h0 - h2)*1.8, 0., 1.));',
  })));
  add(mist([[-2, -1.7, -11.2, 34, 2.6, 0], [2, -2.2, -21, 60, 5, 0.1], [16, -2, -13, 30, 4.4, -0.8], [-18, -2, -17, 36, 5, 0.6]].slice(0, touch ? 2 : 4), { color: '#ffffff', k: 0.62, speed: 0.05 }));
}

// ---------------------------------------------------------------- the event: a window opens over the big one, on a night with a moon in it
function opening(add, tick) {
  const u = { uO: { value: 0 } }, m = panels([{ w: 18.4, h: 10.8, x: 9.75, y: 5.9, z: -32.4, ry: -0.16 }], screen('uiopen', `vec2 p = (vUv - .5)*vec2(17., 10.), h = vec2(8.1*smoothstep(0., .35, uO), 4.6*smoothstep(.3, 1., uO) + .06); float e = bx(p, vec2(0.), h, min(.7, h.y)), in_ = bx(p, vec2(0.), h - .16, min(.6, max(h.y - .16, .01)));
    float y = p.y/9. + .5; vec3 night = mix(vec3(.95, .42, .3), vec3(.06, .07, .3), smoothstep(.1, .75, y)); vec2 g = p*3.; float st = step(.94, h21(floor(g)))*smoothstep(.2, 0., length(fract(g) - .5))*(.5 + .5*sin(uT*2. + h21(floor(g))*40.)); night += st*smoothstep(.35, .7, y)*1.4; night = mix(night, vec3(1.25, 1.15, .95), smoothstep(1.12, 1.05, length(p - vec2(3.6, 1.9))));
    float hill = fbm(vec2(p.x*.4 + uT*.02, 1.))*3. - 4.2, hill2 = fbm(vec2(p.x*.7 + uT*.035, 7.))*2.6 - 4.7; night = mix(night, vec3(.35, .14, .34), smoothstep(hill + .06, hill, p.y)); night = mix(night, vec3(.13, .06, .22), smoothstep(hill2 + .06, hill2, p.y)); night = mix(night, vec3(.1, .13, .3), step(h.y - .95, p.y)); for (int i = 0; i < 3; i++) night = mix(night, i == 0 ? vec3(1., .4, .3) : i == 1 ? vec3(1., .75, .2) : vec3(.2, .75, .5), smoothstep(.2, .15, length(p - vec2(-h.x + .7 + float(i)*.55, h.y - .55))));
    c = mix(vec3(1.02), night, in_); al = e*smoothstep(0., .06, uO);`, { u, fp: 'uniform float uO;', transparent: true, depthWrite: false, fog: false })); m.visible = false; add(m);
  tick(() => { const o = hump(0.3, 0.25); u.uO.value = o; m.visible = o > 0.001; });
}
