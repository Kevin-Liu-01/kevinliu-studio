// the terrace: a white deck over the clouds with a keyboard for a stand, a crowd on its keys. Behind the rival a window
// as big as a house is being used: a pointer flies from control to control, and each click washes a new preset over it.
// Switches, sliders and dials stand round the back and move by themselves; small windows hang in the air under rotors.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, touch } from '../gfx.js';
import { TAU, noise, sm, C, rng, paint, flat, scatter } from '../land.js';
import { U, D, POLAR, clock, pol, patch, screen, parts, panels, band, wedge, ring, picture, people, flashes, flags, lights } from '../stadium.js';

const NAVY = '#122447', DUSK = '#24407a', WHITE = '#f6fafd', CYAN = '#22c3da', CORAL = '#ff6b4a', SUN = '#ffc53d', VIOLET = '#7b6cf6', FACE = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';
const DECK = 23.5, SPANS = [[-114, 2], [46, 114]];
/** @type {any} */
export default {
  name: 'The Glass Terrace',
  sky: { top: '#0f55b5', mid: '#58aeee', low: '#c8e8fa', cloud: 0.5, cloudC: '#ffffff', cloudS: '#9cc4e4' }, sun: { at: [-6, 12, 8], sky: [-0.55, 0.5, -0.66], c: '#fff4e2', k: 2.5 }, hemi: ['#cfe6f8', '#7f97ac', 0.8], fog: ['#b4dcf4', 46, 200], exp: 0.9, env: 0.5,
  ground: { a: '#a9bccb', b: '#c3d2de', c: '#73899d', dirt: '#ffffff', line: '#0c7fa8', tile: 2, worn: 0, spark: 0.6 }, land: { hills: 0, rough: 0, near: 100 },
  air: { n: 40, color: '#ffffff', size: 0.045, drift: [0.25, 0.1], rise: 0.08 }, glow: [0.35, 1.05],
  disc: DECK, build: terrace,
};

function terrace(add, tick) {
  clock(tick);
  keyboard(add); deck(add); hero(add, tick); controls(add, tick); aloft(add); city(add, tick);
}

// ---------------------------------------------------------------- the stand is a keyboard
const LEGEND = 'QWERTYUIOPASDFGHJKLZXCVBNM?!/+<>';
function keyboard(add) {
  const P = parts(), R = rng(21), keys = [], seats = [], glow = [], step = 1.74, r0 = 9.55, rows = 5, shirts = ['#2f5fb8', '#f0f4f8', '#ff7d5e', '#1aa3b8', '#f2b63a', '#6f62dc', '#1c3157', '#f59ab0'];
  for (const [a0, a1] of SPANS) for (let i = -1; i < rows; i++) {
    // row -1 is the low one along the front that types; the others carry people
    const low = i < 0, r = low ? 8.62 : r0 + i * step, d = low ? 0.74 : step, y = low ? 0.34 : 0.62 + i * 0.64, n = Math.round(((a1 - a0) * D * r) / (low ? 0.86 : 1.62)); let a = a0 * D; const da = ((a1 - a0) * D) / n;
    P.add(wedge(r - 0.06, r + d + (low ? 0.16 : 0), -0.6, y, a0 * D, a1 * D, 50), '#0c1a36', NAVY);
    glow.push(band(r - 0.075, y - 0.13, y - 0.03, a0 * D, a1 * D, 60));
    for (let k = 0; k < n;) {
      const wide = k + 1 < n && noise(k * 1.9, i * 3.1 + a0) > 0.74 ? 2 : 1, am = a + (da * wide) / 2, rm = r + d / 2, [x, z] = pol(am, rm), w = da * wide * rm * 0.94, q = noise(k * 2.7 + 5, i * 1.3), hue = q > 0.8 ? CORAL : q < 0.16 ? CYAN : wide > 1 ? '#9db6cc' : (k + i) % 7 === 3 ? '#dbe6ef' : WHITE;
      keys.push([x, y, z, am, w, low ? 0.34 : 0.46, d * 0.93, hue, low ? R() : -1, Math.floor(R() * 32)]);
      if (!low) for (let c = 0; c < wide * 3 + (R() < 0.4 ? 1 : 0); c++) { const m = wide * 3, [px, pz] = pol(am + (((c % m) + 0.5) / m - 0.5) * da * wide * 0.8, rm - 0.18 + (c % 2) * 0.42 + (c >= m ? 0.2 : 0)); seats.push([px, y + 0.43, pz, am, shirts[Math.floor(R() * 8)]]); }
      a += da * wide; k += wide;
    }
  }
  const back = r0 + rows * step; for (const [a0, a1] of SPANS) P.add(wedge(back, back + 0.5, -0.6, 4.3, a0 * D, a1 * D, 50), '#0c1a36', DUSK).add(wedge(back - 0.08, back + 0.6, 4.25, 4.42, a0 * D, a1 * D, 50), '#e9f2f8');
  for (const [a0, a1] of SPANS) for (const a of [a0, a1]) for (let i = -1; i < rows; i++) { const low = i < 0, d = low ? 0.9 : step, [x, z] = pol(a * D, (low ? 8.62 : r0 + i * step) + d / 2), h = low ? 0.9 : 1.32 + i * 0.64; P.add(new RoundedBoxGeometry(0.34, h, d + 0.05, 1, 0.06).rotateY(-a * D).translate(x, h / 2, z), NAVY, DUSK); }
  add(P.mesh(flat({ roughness: 0.45 })), people(seats, { s: 0.88 }), flashes(seats));
  add(new THREE.Mesh(mergeGeometries(glow), screen('keyglow', 'float w = vUv.x*5. - uT*.35; c = .5 + .5*cos(6.283*(w + vec3(.0, .33, .67))); c = mix(vec3(.1, .8, 1.), c*vec3(1., .75, 1.2), .55)*(1.05 + uCheer*.3);')));
  // one key: a cap that narrows upward, its letter on the front
  const cap = new RoundedBoxGeometry(1, 1, 1, touch ? 1 : 2, 0.1), p = cap.attributes.position, u = cap.attributes.uv; for (let i = 0; i < p.count; i++) { const f = 1 - (p.getY(i) + 0.5) * 0.1; p.setXYZ(i, p.getX(i) * f, p.getY(i) + 0.5, p.getZ(i) * f); u.setXY(i, 0, 0); } cap.computeVertexNormals();
  const face = new THREE.PlaneGeometry(0.42, 0.62).rotateX(-0.05).translate(0, 0.5, 0.488).toNonIndexed(), mark = (g, k) => g.setAttribute('leg', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1));
  mark(cap, 0); mark(face, 1); const key = mergeGeometries([cap, face]), n = keys.length, ka = new Float32Array(n * 4), o = new THREE.Object3D();
  const atlas = picture(1024, 512, (g) => { g.fillStyle = '#fff'; g.font = `700 104px ${FACE}`; g.textAlign = 'center'; for (let i = 0; i < 32; i++) g.fillText(LEGEND[i] ?? '', (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 102); });
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: 0.42 }), 'uikeys', {
    u: { uAt: { value: atlas } }, vp: 'attribute float leg; attribute vec4 iK; varying vec2 vL; varying float vO, vD;',
    v: 'vO = leg; vL = (iK.xy + uv)/vec2(8., 4.); float hit = iK.z < 0. ? 0. : pow(max(sin(uT*(1.3 + iK.z*1.7 + 0.) + iK.z*50.), 0.), 14.) + uCheer*step(.45, fract(iK.z*7. + uT*2.3)); hit = min(hit, 1.); vD = hit; transformed.y -= hit*.42;',
    fp: 'uniform sampler2D uAt; varying vec2 vL; varying float vO, vD;', map: 'float lum = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.01, .035, .1), vec3(1.), 0.), texture2D(uAt, vL).a*vO*.9); if (vO > .5 && texture2D(uAt, vL).a < .05) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .75, .95), vD*(1. - vO)*.8);', glow: 'totalEmissiveRadiance += vec3(.05, .5, .7)*vD*(1. - vO);',
  });
  mat.addEventListener('dispose', () => atlas.dispose());
  const m = new THREE.InstancedMesh(key, mat, n); keys.forEach(([x, y, z, a, w, h, d, hue, ph, l], i) => { o.position.set(x, y - 0.04, z); o.rotation.y = -a; o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C(hue)); ka.set([l % 8, 3 - Math.floor(l / 8), ph, 0], i * 4); });
  key.setAttribute('iK', new THREE.InstancedBufferAttribute(ka, 4)); m.frustumCulled = false; m.receiveShadow = true; add(m);
}

// ---------------------------------------------------------------- the deck, and who walks on it
function deck(add) {
  const P = parts(), L = parts(), turned = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);
  P.add(turned([[DECK - 0.7, 0.0], [DECK - 0.7, 0.16], [DECK, 0.18], [DECK + 0.1, 0.02], [DECK, -0.5], [DECK - 1.2, -1.3], [DECK - 6, -2.6], [0.1, -4]]), '#8fa9bf', '#f2f8fc'); L.add(turned([[DECK + 0.11, -0.05], [DECK + 0.14, -0.2], [DECK + 0.06, -0.3]]), CYAN);
  for (let a = 0; a < 48; a++) { const b = (a / 48) * TAU, [x, z] = pol(b, DECK - 0.35); if (z < 8) P.bar([x, 0.1, z], [x, 1.15, z], 0.08, WHITE, 6); }
  P.add(new THREE.TorusGeometry(DECK - 0.35, 0.06, 6, 96).rotateX(Math.PI / 2).translate(0, 1.17, 0), WHITE);
  // planters with clipped trees, benches, and lamps along the way to the window
  const R = rng(8), strollers = []; for (const [i, [x, z, s]] of [[1.9, -10.9, 0.8], [11.4, -8.3, 0.8], [1.7, -15.2, 1], [15.2, -11.6, 1], [1.6, -20.6, 1.2], [18.6, -13.4, 1.2]].entries()) {
    P.add(new THREE.CylinderGeometry(0.72 * s, 0.52 * s, 0.7 * s, 24).translate(x, 0.35 * s, z), '#cddbe6', WHITE).add(new THREE.CylinderGeometry(0.07, 0.09, 1.3 * s, 7).translate(x, 1.2 * s, z), '#6b4e3a');
    if (i % 2) P.add(new THREE.ConeGeometry(0.72 * s, 2.1 * s, 18).translate(x, 1.9 * s, z), '#1f7a5a', '#6fd0a0'); else P.add(new THREE.SphereGeometry(0.72 * s, 18, 12).translate(x, 2.0 * s, z), '#1f7a5a', '#6fd0a0').add(new THREE.SphereGeometry(0.42 * s, 14, 10).translate(x, 2.9 * s, z), '#2b8a68', '#8adcb2');
  }
  for (const [x, z, a] of [[8.2, -21.4, 0.35], [11.6, -19.9, 0.5], [3.6, -13, 1.2]]) { P.add(new RoundedBoxGeometry(2, 0.14, 0.6, 1, 0.05).rotateY(-a).translate(x, 0.5, z), SUN); for (const s of [-0.75, 0.75]) P.box(x + Math.cos(a) * s, 0.24, z + Math.sin(a) * s, 0.12, 0.46, 0.5, NAVY, undefined, -a); }
  for (const f of [0, 0.33, 0.66, 1]) for (const s of [-1, 1]) { const x = 6.6 + f * 5.2 + s * 1.6, z = -9.6 - f * 11 + s * 0.8; P.bar([x, 0, z], [x, 0.62, z], 0.13, NAVY, 8); L.add(new THREE.SphereGeometry(0.14, 12, 8).translate(x, 0.7, z), '#c8f6ff'); }
  for (let i = 0; i < 15; i++) { const f = R(); strollers.push([5.2 + f * 7 + (R() - 0.5) * 5, 0, -12 - f * 9, (R() - 0.5) * 6, ['#ff7d5e', '#f0f4f8', '#2f5fb8', '#f2b63a'][i % 4]]); }
  // tall lamps with long banners
  const hang = []; for (const [i, a] of [-108, -78, -13, 1, 47, 88].entries()) { const [x, z] = pol(a * D, 19.4), h = 8.6, t = -a * D; P.bar([x, 0, z], [x, h, z], 0.2, WHITE, 10).add(new RoundedBoxGeometry(2.5, 0.3, 0.5, 1, 0.1).rotateY(t).translate(x, h, z), NAVY); L.add(new THREE.BoxGeometry(2.3, 0.06, 0.4).rotateY(t).translate(x, h - 0.17, z), '#ffffff'); hang.push([x + Math.cos(-t) * 0.62, h - 0.3, z + Math.sin(-t) * 0.62, t, [CORAL, CYAN, SUN, VIOLET][i % 4]]); }
  add(P.mesh(flat({ roughness: 0.5, flatShading: false })), L.mesh(lights(1.4)), people(strollers, { s: 1, seed: 8 }), flags(hang, 0.95, 2.9, true));
  // the glass between the posts, and round the court a selection: dashes that march, handles at eight points
  add(new THREE.Mesh(band(DECK - 0.35, 0.2, 1.1, -125 * D, 125 * D, 90), new THREE.MeshStandardMaterial({ color: '#9fdcf5', transparent: true, opacity: 0.28, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })));
  add(new THREE.Mesh(ring(5.95, 13.2), screen('uiring', `${POLAR} w = fwidth(r); float dash = step(.45, fract(a/4. - uT*.45))*(1. - smoothstep(.035, .035 + w, abs(r - 6.5)));
    vec2 q = abs(vec2((fract(a/45.) - .5)*45.*.01745*6.5, r - 6.5)); float sq = max(q.x, q.y), box = 1. - smoothstep(.2, .2 + w, sq), inn = 1. - smoothstep(.13, .13 + w, sq);
    float s = mod(a - uT*60., 360.)/360., load = (1. - smoothstep(.05, .05 + w, abs(r - 7.05)))*max(s*s, uCheer); c = mix(vec3(.02, .5, .72), vec3(1.), inn); al = clamp(max(max(dash*.9, box), load*.8), 0., 1.);
    // past it the floor is a layout: a grid of dots, and boxes that light in turn
    if (r > 7.4) { vec2 g = vF/1.9, id = floor(g), f = fract(g) - .5; float wg = fwidth(g.x) + fwidth(g.y), hd = h21(id + 3.), on = smoothstep(.55, 1., sin(uT*.7 + hd*6.28)) + uCheer*step(.5, fract(hd*9. + uT*2.)); vec2 qb = abs(f) - .4 + .1; float db = length(max(qb, 0.)) + min(max(qb.x, qb.y), 0.) - .1;
      float ln = 1. - smoothstep(.006, .006 + wg*.7, abs(db)), dt = 1. - smoothstep(.028, .028 + wg*.5, length(abs(f) - .5)); c = mix(vec3(.02, .45, .68), hd > .75 ? vec3(1., .42, .28) : vec3(.05, .72, .86), on); al = max(max(ln*.4*step(.4, hd), dt*.7), step(db, 0.)*min(on, 1.)*.42*step(.4, hd))*smoothstep(7.5, 8., r)*smoothstep(13.2, 11.8, r); }`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
}

// ---------------------------------------------------------------- the window in use
const AIM = [[2.2, 7.1], [15.9, 8.35], [8.2, 3.1], [13.6, 4.2]], BEAT = 3.4;
function hero(add, tick) {
  const W = 19, H = 11, X = 12, Y = 5.7, Z = -39, K = 0.9, P = parts(), L = parts(), ry = -0.16, on = (g) => g.scale(K, K, K).rotateY(ry).translate(X, Y, Z);
  P.add(on(new RoundedBoxGeometry(W + 0.9, H + 0.9, 1.1, 3, 0.5)), NAVY, DUSK).add(on(new RoundedBoxGeometry(W + 0.5, H + 0.5, 1.3, 2, 0.4).translate(0, 0, 0.02)), WHITE);
  for (const x of [-7.4, 7.4]) P.add(on(new THREE.CylinderGeometry(0.55, 0.8, 26, 16).translate(x, -13 - H / 2, -0.2)), '#7f9bb5', WHITE).add(on(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 20).translate(x, -H / 2 - 0.6, -0.2)), CORAL);
  L.add(on(new RoundedBoxGeometry(W + 1.1, 0.12, 0.3, 1, 0.05).translate(0, -H / 2 - 0.42, 0.6)), CYAN);

  add(P.mesh(flat({ roughness: 0.4, flatShading: false })), L.mesh(lights(1.5)));
  const u = { uP: { value: new THREE.Vector2(0, 0) }, uS: { value: 0 }, uR: { value: 0 }, uOn: { value: 0 } };
  add(panels([{ w: W * K, h: H * K, x: X + Math.sin(ry) * 0.7, y: Y, z: Z + Math.cos(ry) * 0.7, ry }], screen('uiwindow', `vec2 p = vUv*vec2(${W}., ${H}.); float dc = length(p - uP), S = dc < uR ? uS : uS - 1.; float dark = step(1.5, mod(S, 4.))*step(mod(S, 4.), 2.5);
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
    c = mix(c, vec3(1.), (1. - smoothstep(.1, .22, abs(dc - uR)))*step(.05, uR)*step(uR, 23.)*.9); c += A*uOn*smoothstep(1.1, .3, dc)*.5; c *= .93;`, { u, fp: 'uniform vec2 uP; uniform float uS, uR, uOn; vec3 hue(float s){ s = mod(s, 4.); return s < .5 ? vec3(1., .33, .2) : s < 1.5 ? vec3(.05, .62, .78) : s < 2.5 ? vec3(1., .68, .12) : vec3(.4, .33, .95); }' })));
  // the pointer: white with a dark edge, thick as a door
  const out = (k) => { const s = new THREE.Shape([[0, 0], [0, -3.5], [0.86, -2.72], [1.42, -4.02], [2.06, -3.74], [1.5, -2.48], [2.62, -2.42]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: k, bevelThickness: k * 0.6, bevelSegments: 2 }); };
  const arrow = parts().add(out(0.38), NAVY).add(out(0.04).translate(0, 0, 0.34), WHITE).mesh(flat({ roughness: 0.35, flatShading: false, emissive: '#ffffff', emissiveIntensity: 0.3 })); arrow.scale.setScalar(1.02); add(arrow);
  const a = V(), b = V(), at = (i, v) => { const q = AIM[((i % 4) + 4) % 4] ?? [0, 0]; return v.set(((q[0] ?? 0) - W / 2) * K, ((q[1] ?? 0) - H / 2) * K, 0); };
  tick(() => {
    const t = U.uT.value / BEAT, i = Math.floor(t), f = (t - i) * BEAT, go = sm(0, 1.25, f), hit = sm(1.35, 1.5, f) * (1 - sm(1.55, 1.8, f)); at(i, a).lerp(at(i + 1, b), go);
    u.uP.value.set(b.x / K + W / 2, b.y / K + H / 2); u.uS.value = i + 1; u.uR.value = f < 1.5 ? 0 : sm(1.5, 3.0, f) * 24; u.uOn.value = hit;
    const x = a.x, y = a.y + Math.sin(go * Math.PI) * 0.9, z = 1.9 + Math.sin(go * Math.PI) * 1.6 - hit * 0.7; arrow.position.set(X + Math.cos(ry) * x + Math.sin(ry) * z, Y + y, Z - Math.sin(ry) * x + Math.cos(ry) * z); arrow.rotation.set(-hit * 0.16, ry + 0.12, Math.sin(go * Math.PI) * -0.14);
  });
}

// ---------------------------------------------------------------- controls as big as buses
const GEAR = [[-84, 2, 3.5], [-64, 0, 6.2], [-44, 1, 6.0], [58, 2, 3.4], [76, 0, 6.0]];
function controls(add, tick) {
  const P = parts(), faces = [], knobs = GEAR.map(([a, kind, w], i) => {
    const [x, z] = pol(a * D, 20.6), h = kind ? 2.42 : 2.3, y = 6.1, ry = -a * D, body = (g) => g.rotateY(ry).translate(x, y, z), out = kind === 2 ? new THREE.CylinderGeometry(w / 2 + 0.25, w / 2 + 0.25, 0.8, 40).rotateX(Math.PI / 2) : new RoundedBoxGeometry(w + 0.5, h + 0.5, 0.8, 4, kind ? 0.6 : 1.7);
    P.add(body(kind === 0 ? new THREE.ExtrudeGeometry(pill(w + 0.5, h + 0.5), { depth: 0.8, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.4) : out), NAVY, DUSK);
    for (const s of kind === 2 ? [0] : [-w * 0.28, w * 0.28]) P.bar([x + Math.cos(ry) * s, 0, z - Math.sin(ry) * s], [x + Math.cos(ry) * s, y - h / 2, z - Math.sin(ry) * s], 0.4, '#c3d4e2', 10);
    faces.push({ w: kind === 2 ? w : w, h: kind === 2 ? w : h, x: x + Math.sin(ry) * 0.42, y, z: z + Math.cos(ry) * 0.42, ry, k: i * 3 + kind });
    return { x, y, z, ry, kind, w, i };
  });
  add(P.mesh(flat({ roughness: 0.4, flatShading: false })), panels(faces, screen('uigear', `float kind = mod(vK, 3.), id = floor(vK/3. + .01), on = smoothstep(-.16, .16, sin(uT*(.8 + uCheer*2.) + id*2.1)); vec3 A = id < .5 ? vec3(.05, .72, .84) : id < 1.5 ? vec3(1., .4, .27) : id < 2.5 ? vec3(.46, .4, .96) : id < 3.5 ? vec3(1., .74, .2) : vec3(.18, .74, .48);
    if (kind < .5) { vec2 p = vUv*vec2(2.5, 1.); al = bx(p, vec2(1.25, .5), vec2(1.24, .49), .49); c = mix(vec3(.36, .47, .6), A, on); c *= .86 + .14*vUv.y; }
    else if (kind < 1.5) { vec2 p = vUv*vec2(7.2, 2.9); c = vec3(.93, .965, .985); float s = .5 + .38*sin(uT*.7 + id); c = mix(c, vec3(.7, .79, .87), bx(p, vec2(3.6, 1.05), vec2(3., .2), .2)); c = mix(c, A, bx(p, vec2(.6 + s*3., 1.05), vec2(s*3., .2), .2)); for (int i = 0; i < 7; i++) c = mix(c, float(i)/6. < s ? A : vec3(.75, .83, .89), bx(p, vec2(.75 + float(i)*.95, 2.1), vec2(.3, .14 + float(i)*.045), .1)); }
    else { vec2 q = vUv - .5; float r = length(q), a = atan(q.x, q.y)/6.2832 + .5, s = fract(uT*.09 + id*.3), w = fwidth(r); al = 1. - smoothstep(.49, .49 + w, r); c = vec3(.93, .965, .985); float arc = smoothstep(.3, .3 + w, r)*smoothstep(.42 + w, .42, r); c = mix(c, vec3(.76, .84, .9), arc); c = mix(c, A, arc*step(a, s)); for (int i = 0; i < 3; i++) c = mix(c, vec3(.08, .15, .3), bx(q, vec2(0., .09 - float(i)*.09), vec2(.12 - float(i)*.025, .024), .02)); }`, { transparent: true })));
  const knob = mergeGeometries([paint(new THREE.CylinderGeometry(1.18, 1.18, 0.55, 32).rotateX(Math.PI / 2), '#ffffff'), paint(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 24).rotateX(Math.PI / 2), '#dbe7f0')]), list = knobs.filter((k) => k.kind < 2), m = new THREE.InstancedMesh(knob, flat({ roughness: 0.3, flatShading: false }), list.length), o = new THREE.Object3D(); m.frustumCulled = false; m.material.emissive.set('#ffffff'); m.material.emissiveIntensity = 0.34; add(m);
  tick(() => { const t = U.uT.value, c = U.uCheer.value; list.forEach((k, i) => { const s = k.kind ? 0.5 + 0.38 * Math.sin(t * 0.7 + k.i) : sm(-0.16, 0.16, Math.sin(t * (0.8 + c * 2) + k.i * 2.1)), u = k.kind ? -2.5 + s * 5 : (s - 0.5) * (k.w - 2.3), y = k.kind ? -0.33 : 0; o.position.set(k.x + Math.cos(k.ry) * u + Math.sin(k.ry) * 0.7, k.y + y, k.z - Math.sin(k.ry) * u + Math.cos(k.ry) * 0.7); o.rotation.y = k.ry; o.scale.setScalar(k.kind ? 0.46 : 0.84); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
  // a progress bar along the back of the stand
  const tube = SPANS.map(([a0, a1]) => { const pts = []; for (let i = 0; i <= 40; i++) { const [x, z] = pol((a0 + ((a1 - a0) * i) / 40) * D, 18.5); pts.push(V(x, 4.68, z)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.2, 10); }); for (const [i, g] of tube.entries()) g.setAttribute('k', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i), 1));
  add(new THREE.Mesh(mergeGeometries(tube), screen('uibar', 'float f = fract(uT*.07)*1.15, u = vK < .5 ? vUv.x*.64 : .64 + vUv.x*.36, on = step(u, f); float run = .5 + .5*sin(u*220. - uT*9.); c = mix(vec3(.5, .62, .74), mix(vec3(.05, .78, .95), vec3(.5, 1.15, 1.25), run*.6 + smoothstep(.03, 0., f - u)), on); c *= .86 + .3*cos((vUv.y - .3)*6.283);')));
}
const pill = (w, h) => { const s = new THREE.Shape(), r = h / 2, x = w / 2 - r; s.absarc(x, 0, r, -Math.PI / 2, Math.PI / 2, false); s.absarc(-x, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s; };

// ---------------------------------------------------------------- windows in the air
function aloft(add) {
  const titles = ['Sigil UI', 'Podium', 'Sevenfold', 'Turboslide', 'Katagami', 'Jarhead', '050525', 'bday.land', 'Princeton Powerlifting'], hues = [CORAL, '#33b6d4', SUN, VIOLET, '#35b779', '#4d8dff', '#ff8fc0', CORAL, '#f08a24'], cw = 400, ch = 270;
  const map = picture(cw * 3, ch * 3, (g) => titles.forEach((title, i) => {
    g.save(); g.translate((i % 3) * cw, Math.floor(i / 3) * ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); const hue = hues[i] ?? CORAL, dark = i % 4 === 2; g.fillStyle = dark ? '#13213f' : '#fbfdff'; g.fillRect(0, 0, cw, ch); g.fillStyle = dark ? '#1d3059' : '#e3edf4'; g.fillRect(0, 0, cw, 40); for (let k = 0; k < 3; k++) { g.fillStyle = [CORAL, SUN, '#35b779'][k] ?? CORAL; g.beginPath(); g.arc(20 + k * 20, 20, 6, 0, TAU); g.fill(); }
    g.fillStyle = dark ? '#e6f0fa' : NAVY; g.font = `700 21px ${FACE}`; g.textBaseline = 'middle'; g.fillText(title, 84, 21); const soft = dark ? '#2c4374' : '#d3dfe9'; g.fillStyle = hue; const bar = (x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    if (i % 3 === 0) { bar(20, 60, 150, 190, 12); g.fillStyle = soft; for (let k = 0; k < 7; k++) bar(190, 64 + k * 27, k % 3 === 2 ? 110 : 186, 13); } else if (i % 3 === 1) { for (let k = 0; k < 9; k++) { const h = 40 + noise(k * 2.1, i) * 130; g.globalAlpha = 0.5 + k * 0.06; bar(22 + k * 40, 250 - h, 30, h); } g.globalAlpha = 1; } else for (let k = 0; k < 6; k++) { g.fillStyle = k === i % 6 ? hue : k % 2 ? soft : dark ? '#38538c' : '#c0d2e0'; bar(20 + (k % 3) * 124, 58 + Math.floor(k / 3) * 100, 112, 88, 12); }
    g.restore();
  }));
  const spots = [[-17, 8.8, -27, 5.4, 0], [-7.4, 9.4, -31, 5.2, 1], [-1.4, 8.6, -44, 6, 2], [27, 9.6, -30, 6, 3], [34, 11.6, -46, 8, 4], [-30, 11, -24, 6.4, 5], [-24, 14.5, -44, 9, 6], [22, 8.4, -13, 4.6, 7], [6, 19, -48, 10, 8], [-29, 9.4, -8, 6, 3]], n = spots.length, o = new THREE.Object3D(), iu = new Float32Array(n * 2);
  const bob = 'float ph = instanceMatrix[3].x*.37 + instanceMatrix[3].z*.21; transformed.y += sin(uT*.6 + ph)*.045; transformed.x += sin(uT*.23 + ph*2.)*.09;', parts4 = [paint(new RoundedBoxGeometry(1.05, 0.725, 0.05, 2, 0.024), '#dfeaf2', WHITE), paint(new THREE.BoxGeometry(0.9, 0.014, 0.02).translate(0, 0.47, 0), NAVY)];
  for (const x of [-0.44, 0.44]) parts4.push(paint(new THREE.BoxGeometry(0.014, 0.13, 0.014).translate(x * 0.8, 0.42, 0), NAVY), paint(new THREE.CylinderGeometry(0.03, 0.04, 0.05, 8).translate(x, 0.49, 0), CORAL), paint(new THREE.CylinderGeometry(0.17, 0.17, 0.006, 18).translate(x, 0.525, 0), '#bcd3e4'));
  const slab = new THREE.InstancedMesh(mergeGeometries(parts4), patch(flat({ roughness: 0.4, flatShading: false }), 'uifloat', { v: bob }), n), pane = new THREE.PlaneGeometry(1, 0.675).translate(0, 0, 0.0265), front = new THREE.InstancedMesh(pane, patch(new THREE.MeshStandardMaterial({ map, roughness: 0.4, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 }), 'uipane', { vp: 'attribute vec2 iU;', v: `${bob} vMapUv = (iU + uv)/3.; vEmissiveMapUv = vMapUv;` }), n);
  spots.forEach(([x, y, z, s, k], i) => { o.position.set(x, y, z); o.lookAt(0, y * 0.72, 4); o.scale.setScalar(s); o.updateMatrix(); slab.setMatrixAt(i, o.matrix); front.setMatrixAt(i, o.matrix); iu.set([k % 3, 2 - Math.floor(k / 3)], i * 2); }); pane.setAttribute('iU', new THREE.InstancedBufferAttribute(iu, 2)); slab.frustumCulled = front.frustumCulled = false; add(slab, front);
}

// ---------------------------------------------------------------- the city that stands in the clouds
function city(add, tick) {
  const towers = [], R = rng(31); for (let i = 0; i < 46; i++) { const a = (-86 + i * 3.5 + R() * 2) * D, r = 50 + R() * 62; if (a > 6 * D && a < 34 * D && r < 74) continue; const [x, z] = pol(a, r); towers.push([x, z, 5 + R() * 5, 5 + R() * 5 + (r - 50) * 0.13 + (R() < 0.2 ? 5 : 0), 5 + R() * 4, R()]); }
  const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.06).translate(0, -0.5, 0), tw = new THREE.InstancedMesh(g, patch(new THREE.MeshStandardMaterial({ roughness: 0.4 }), 'uicity', { vp: 'varying vec3 vQ, vM; varying float vI;', v: 'vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vQ = position*sc; vM = normal; vI = instanceMatrix[3].x;',
    fp: 'varying vec3 vQ, vM; varying float vI;', map: `if (abs(vM.y) < .6) { vec2 q = vec2(abs(vM.z) > .5 ? vQ.x : vQ.z, vQ.y)/vec2(1.5, 1.25), id = floor(q), f = abs(fract(q) - .5); float in_ = 1. - smoothstep(.34, .37, max(f.x, f.y)), h = h21(id + floor(vI)), lit = step(.72, fract(h*7. + floor(uT*.35 + h*9.)*.37));
      vec3 w = mix(vec3(.2, .42, .7), vec3(.45, .7, .92), h); w = mix(w, h > .66 ? vec3(1., .45, .3) : h > .33 ? vec3(.1, .78, .88) : vec3(1., .8, .3), lit*.85); diffuseColor.rgb = mix(diffuseColor.rgb, w, in_); }` }), towers.length), o = new THREE.Object3D();
  towers.forEach(([x, z, w, h, d, q], i) => { o.position.set(x, h, z); o.rotation.y = Math.atan2(-x, -z) + (q - 0.5) * 0.5; o.scale.set(w, h + 16, d); o.updateMatrix(); tw.setMatrixAt(i, o.matrix); tw.setColorAt(i, C(['#eef5fa', '#d2e2ee', '#ffffff', '#b8cfe2'][i % 4] ?? '#ffffff')); }); tw.frustumCulled = false; add(tw);
  // clouds under the deck; they go round slowly
  const blob = touch ? 8 : 10, puff = paint(mergeGeometries([[0, 0, 0, 1], [0.95, -0.1, 0.2, 0.75], [-1.0, -0.12, -0.1, 0.8], [0.35, 0.45, -0.3, 0.7], [-0.45, 0.3, 0.4, 0.6]].map(([x, y, z, s]) => new THREE.SphereGeometry(s, blob, blob - 3).translate(x, y, z))), '#8fbbe0', '#ffffff');
  const sea = scatter(puff, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#cfe6f6', emissiveIntensity: 0.28 }), touch ? 90 : 160, (i, r) => { const a = r() * TAU, d = 27 + r() * 74, s = 2.6 + r() * 5; return { x: Math.cos(a) * d, z: -Math.abs(Math.sin(a) * d) + (i % 5 ? 0 : 5), y: -5.4 - r() * 2 + d * 0.022, s: V(s * 1.6, s * 0.75, s) }; }, { shadow: false, seed: 12, tint: 0.05 }); add(sea);
  tick(() => { const t = U.uT.value; sea.position.x = Math.sin(t * 0.03) * 5; sea.position.y = Math.sin(t * 0.17) * 0.25; });
}
