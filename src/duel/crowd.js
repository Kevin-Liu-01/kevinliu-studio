// The people in the stands: pixel figures in the trainers' own style, each a flat picture that turns to the eye. One draw for a whole
// stand. The sheet (crowd.png, painted by scripts/duel/crowd.mjs) says what every pixel is and how lit; here each spectator gets a face,
// clothes in the place's colours, a side to cheer for, and a mind of their own: they breathe, clap, wave, send a wave round, jump when it
// gets loud, and gasp when their fighter is hit.
import * as THREE from 'three';
import { touch } from './gfx.js';
import { gU, cheerU, rng, C, noise } from './land.js';
import sheetUrl from './crowd.png?url';

const W = 40, H = 60, COLS = 16, SKIN = ['#f3cda8', '#dda679', '#b27a52', '#85532f', '#f6dcc4', '#6b4028'], HAIR = ['#2b2024', '#54352a', '#96623c', '#e2c287', '#d6d3da', '#b8492f', '#3b3450', '#c98a4a'];
// who comes to what: the ones with a light, a board, a hand, a flag, a phone are fewer
const PLAIN = [0, 1, 2, 3, 4, 7], LIGHTS = [5, 6];
const sheetU = { value: /** @type {any} */ (null) };
/** The sheet, asked for as soon as the battle's code runs; a place is not shown before it is here. */
export const dressed = new THREE.TextureLoader().loadAsync(sheetUrl).then((t) => { t.format = THREE.RedFormat; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.unpackAlignment = 1; t.needsUpdate = true; sheetU.value = t; });
/** The last blow, for the people watching: which side took it (1 yours, -1 the rival's), when, and how hard. */
const blowU = { value: new THREE.Vector3(0, -99, 0) };
export function gasp(/** @type {string} */ side, k = 0.5) { blowU.value.set(side === 'player' ? 1 : -1, gU.uNow.value, k); }

/** A crowd: a seat is [x, y, z, turn, colour or none]. People come in groups that wear a colour, with gaps between them. */
export function fans(/** @type {any[]} */ seats, { tones = ['#c84a30', '#24304a', '#e9dcc0', '#3f7f86'], s = 0.95, dim = 0.8, key = '#ffe2b8', stick = '', seed = 5, gaps = 0.33, keep = 1, signs = 0.045 } = /** @type {any} */ ({})) {
  const R = rng(seed), who = /** @type {any[]} */ ([]), pick = (/** @type {any[]} */ a, k = R()) => a[Math.min(a.length - 1, Math.floor(k * a.length))];
  for (const q of seats) { if (noise(q[0] * 0.55 + seed, q[2] * 0.55 + q[1]) < gaps || R() > keep * (touch ? 0.66 : 1)) continue; const own = noise(Math.floor(q[0] * 0.8) * 1.7 + seed, Math.floor(q[2] * 0.8) * 2.3); who.push([...q.slice(0, 4), R() < 0.6 ? pick(tones, own) : q[4] ?? pick(tones)]); }
  if (!who.length) return [];
  const n = who.length, g = new THREE.InstancedBufferGeometry(), at = new Float32Array(n * 4), A = new Float32Array(n * 4), K = new Float32Array(n * 3), HR = new Float32Array(n * 3), F = new Float32Array(n * 3), M = new Float32Array(n * 3), c = new THREE.Color(), px = 0.0262 * s;
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = n;
  who.forEach((q, i) => {
    const stands = R() < 0.3, h = 0.9 + R() * 0.2, k = R(), look = k < signs ? 9 : stick && k < 0.55 ? pick(LIGHTS) : k > 0.95 ? 8 : k > 0.88 ? 10 : k > 0.8 ? 11 : pick(PLAIN);
    at.set([q[0], q[1] - (stands ? 0 : 0.27 * s * h), q[2], h], i * 4); A.set([R(), look, q[3] + (R() - 0.5) * 0.5, R()], i * 4);
    c.set(q[4]).multiplyScalar(0.85 + R() * 0.3).toArray(K, i * 3); c.set(pick(HAIR)).toArray(HR, i * 3); c.set(pick(SKIN)).toArray(F, i * 3); c.set(pick(tones)).lerp(C('#ffffff'), R() * 0.25).toArray(M, i * 3);
  });
  for (const [name, v, w] of /** @type {[string, Float32Array, number][]} */ ([['iAt', at, 4], ['iA', A, 4], ['iC', K, 3], ['iH', HR, 3], ['iF', F, 3], ['iM', M, 3]])) g.setAttribute(name, new THREE.InstancedBufferAttribute(v, w));
  const u = { uTime: gU.uTime, uNow: gU.uNow, uCheer: cheerU, uBlow: blowU, uSheet: sheetU, uDim: { value: dim }, uKey: { value: C(key) }, uStick: { value: C(stick && stick !== 'rainbow' ? stick : '#bffcf0') }, uRain: { value: stick === 'rainbow' ? 1 : 0 } };
  const mat = new THREE.MeshLambertMaterial(); mat.alphaToCoverage = true;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 iAt, iA; attribute vec3 iC, iH, iF, iM; uniform float uTime, uNow, uCheer; uniform vec3 uBlow;
        varying vec3 vC, vH, vF, vM, vL; varying vec2 vP; varying float vFall, vE, vS; flat varying vec2 vCell; flat varying float vFlip;`)
      .replace('#include <beginnormal_vertex>', `
        vec3 root = (modelMatrix*vec4(iAt.xyz, 1.)).xyz, eye = normalize(vec3(cameraPosition.x - root.x, 0., cameraPosition.z - root.z)), right = vec3(eye.z, 0., -eye.x), looks = mat3(modelMatrix)*vec3(sin(iA.z), 0., cos(iA.z));
        vec3 objectNormal = normalize(looks*.5 + vec3(0., .8, 0.) + eye*.5);`)
      .replace('#include <begin_vertex>', `
        float ph = iA.x, own = iA.w, sees = dot(looks, eye), view = sees > .72 ? 0. : sees > -.35 ? 1. : 2.; vFlip = dot(looks, right) < 0. ? 1. : 0.;
        // how loud this one is: with the place, or as the wave comes by
        float wave = smoothstep(.95, 1., sin(atan(root.z, root.x)*2. - uTime*.5 + root.y*.1)), up = max(clamp(uCheer*1.7 - ph*.5, 0., 1.), wave*step(.3, ph));
        // half of them are yours: a blow to their own takes their breath, one to the other side lifts them
        float age = uNow - uBlow.y - own*.16, mine = own > .5 ? 1. : -1., struck = step(0., age)*step(age, .7 + uBlow.z*.7); if (mine*uBlow.x < 0.) up = max(up, struck*step(ph, .4 + uBlow.z)); bool shock = mine*uBlow.x > 0. && struck > .5 && ph < .35 + uBlow.z;
        // poses go by in steps, each at its own beat
        float beat = floor(uTime*(5.2 + own*2.) + ph*20.), odd = mod(beat, 2.), slow = fract(uTime*(.28 + own*.14) + ph), mood_ = fract(uTime*.045 + ph*7.3), hop = 0., pose = slow > .62 ? 1. : 0.;
        if (mood_ > .9) pose = 2. + odd; else if (mood_ > .84) pose = mod(floor(beat*.5), 2.) > .5 ? 6. : 0.;
        if (up > .35) { float kind = fract(ph*5.7 + own); if (kind < .56) { pose = 4. + odd; hop = floor(abs(sin(uTime*(6. + own*2.) + ph*30.))*7.*up); } else if (kind < .82) pose = 2. + odd; else { pose = odd > .5 ? 6. : 0.; hop = odd*3.; } }
        if (shock) { pose = 7.; hop = 0.; }
        float cell = (iA.y*3. + view)*8. + pose; vCell = vec2(mod(cell, ${COLS}.), floor(cell/${COLS}.))*vec2(${W}., ${H}.);
        vP = vec2(position.x, 1. - position.y)*vec2(${W}., ${H}.);
        vec3 transformed = root + (right*(position.x - .5)*${W}. + vec3(0., 1., 0.)*(position.y*${H}. - 2. + hop))*${px.toFixed(5)}*iAt.w;
        vC = iC; vH = iH; vF = iF; vM = iM; vL = mix(vec3(.035, .045, .11), mix(vec3(.16, .12, .08), vec3(.05, .05, .055), step(.6, own)), step(.5, fract(ph*11.))); vS = ph;
        vFall = smoothstep(25., 10., length(root.xz))*(1. - .55*smoothstep(1.5, 7., root.y)); vE = max(dot(looks, normalize(vec3(-root.x, 0., -root.z))), 0.);`)
      .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix*vec4(transformed, 1.); gl_Position = projectionMatrix*mvPosition;')
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(transformed, 1.);').replace('#include <shadowmap_vertex>', '');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uSheet; uniform float uDim, uRain, uTime, uCheer; uniform vec3 uKey, uStick;
        varying vec3 vC, vH, vF, vM, vL; varying vec2 vP; varying float vFall, vE, vS; flat varying vec2 vCell; flat varying float vFlip; float lit_ = 0.;
        /** One pixel of the sheet, dressed; its last number is how much of it there is. */
        vec4 worn(vec2 p){
          p = clamp(p, vec2(0.), vec2(${W - 0.01}, ${H - 0.01})); if (vFlip > .5) p.x = ${W}. - .01 - p.x;
          int v = int(texelFetch(uSheet, ivec2(vCell + floor(p)), 0).r*255. + .5), m = v >> 3, t = v & 7; if (m == 0) return vec4(0.);
          vec3 c = m == 1 ? vec3(.022, .009, .018) : m == 2 ? vF : m == 3 ? vH : m == 4 ? vC : m == 5 ? vL : m == 6 ? vM : m == 7 ? vec3(.82, .78, .7) : m == 8 ? vec3(.075, .036, .04) : m == 9 ? vec3(1.) : m == 10 ? vec3(.2, .09, .045) : m == 11 ? vec3(.04, .018, .05) : m == 12 ? vec3(.34, .045, .055) : m == 13 ? vec3(1.) : vec3(.025, .025, .06);
          if (m == 9) lit_ += .25;
          c *= t == 0 ? .26 : t == 1 ? .54 : t == 3 ? 1.32 : 1.; if (t < 2) c += vec3(.006, 0., .016); if (t == 4) c *= vec3(1.12, .66, .68); return vec4(c, 1.);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // four looks inside one screen pixel: crisp up close, and no crawling when a face is six pixels wide
        vec2 dx = dFdx(vP), dy = dFdy(vP); vec4 sum = worn(vP + dx*.125 + dy*.375) + worn(vP - dx*.125 - dy*.375) + worn(vP + dx*.375 - dy*.125) + worn(vP - dx*.375 + dy*.125);
        if (sum.a < .5) discard; vec3 self = sum.rgb/sum.a*mix(uDim*.34, 1., vFall); diffuseColor = vec4(self, sum.a*.25);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += self*uKey*vE*vFall*.34; { vec3 sc = uStick; if (uRain > .5) sc = .55 + .45*cos(6.2832*(vS + uTime*.05 + vec3(0., .33, .67))); totalEmissiveRadiance += sc*lit_*(1.1 + uCheer*1.1); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, self*.9 + totalEmissiveRadiance, .3);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => `crowd${px.toFixed(5)}`;
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return [m];
}
