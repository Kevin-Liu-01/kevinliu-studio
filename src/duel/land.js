// What every place is made with: a sky, a ground with the court drawn into it, wind-blown grass, scattered stones and
// plants, things in the air. No picture files. The places are in `places/`, `world.js` goes to one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scene, touch, calm, V, NOISE, NOISE_READ, noiseU, OUT } from './gfx.js';
import { DISC } from './palette.js';

// The haze of every material that takes part in fog: it thickens with distance, as three's does, and lies deepest near the ground,
// so what stands far off rises out of it.
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth, vFogY;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogDepth = -mvPosition.z; vFogY = cameraPosition.y + dot(viewMatrix[1].xyz, mvPosition.xyz);\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying float vFogDepth, vFogY; uniform float fogNear, fogFar;\n#endif';
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n{ float f = smoothstep(fogNear, fogFar, vFogDepth), low = (1. - smoothstep(-2., 9., vFogY))*smoothstep(fogNear*.55, fogNear*2.2, vFogDepth)*.5; gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1. - (1. - f)*(1. - low)); }\n#endif';

/** Where the two fighters stand. */
export const AT = { player: V(-2.9, 0, 2.0), rival: V(2.9, 0, -2.0) };
export const TAU = Math.PI * 2;

// ---------------------------------------------------------------- small tools
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.14 + noise(x * 9, y * 9) * 0.07;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const C = (h) => new THREE.Color(h);
/** Paint a whole geometry one colour (vertex colours, so many parts share one material and one draw). */
export function paint(geo, hex, top) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, a = C(hex), b = C(top ?? hex), c = new Float32Array(p.count * 3);
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, h = Math.max(1e-4, g.boundingBox.max.y - y0), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { m.copy(a).lerp(b, (p.getY(i) - y0) / h); c.set([m.r, m.g, m.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  return g;
}
export const move = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
export const flat = (extra = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true, ...extra });

// ---------------------------------------------------------------- the sky
export const skyU = {
  uTop: { value: C('#3a82d8') }, uMid: { value: C('#a9d3f2') }, uLow: { value: C('#e9f2f4') }, uSun: { value: V(0.4, 0.5, -0.6).normalize() }, uSunC: { value: C('#fff2d0') },
  uCloud: { value: 0.5 }, uCloudC: { value: C('#ffffff') }, uCloudS: { value: C('#b4c6dc') }, uStars: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uTime: { value: 0 },
};
export const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 uTop, uMid, uLow, uSun, uSunC, uCloudC, uCloudS; uniform float uCloud, uStars, uAurora, uMoon, uTime; varying vec3 vD; ${NOISE}
    void main(){
      vec3 d = normalize(vD); float y = max(d.y, 0.);
      vec3 c = mix(uLow, uMid, smoothstep(0., .16, y)); c = mix(c, uTop, smoothstep(.1, .75, y));
      float s = max(dot(d, uSun), 0.);
      if (uStars > 0.) { vec2 g = vec2(atan(d.x, d.z)*60., d.y*90.); vec2 id = floor(g); float r = h21(id);
        float st = smoothstep(.22, 0., length(fract(g) - .5 - (vec2(h21(id + 3.), h21(id + 7.)) - .5)*.5))*step(.965, r);
        c += st*uStars*(.6 + .4*sin(uTime*2. + r*90.))*smoothstep(.03, .3, y)*1.4; }
      if (uAurora > 0.) { float a = 0.; vec2 q = d.xz/(y + .22);
        for (int i = 0; i < 3; i++) { float f = float(i); float w = q.y*.7 + f*.55 + sin(q.x*.9 + uTime*.12 + f*2.)*.45 + fbm(q*.8 + uTime*.03 + f*4.)*.8; a += exp(-pow(abs(fract(w*.5) - .5)*9., 2.))*(.55 + .45*sin(q.x*9. + fbm(q*3.)*8. + uTime*.5)); }
        vec3 ac = mix(vec3(.12, 1., .62), vec3(.85, .25, 1.), smoothstep(.12, .62, y)); c += ac*a*uAurora*smoothstep(.02, .2, y)*smoothstep(1., .45, y)*.62; }
      if (uCloud > 0. && y > .005) { vec2 q = d.xz/(y + .13)*.9 + uTime*vec2(.006, .002);
        float n = fbm(q*1.2), n2 = fbm(q*1.2 + uSun.xz*.22); float k = smoothstep(1. - uCloud*.62, 1.05 - uCloud*.32, n*1.45);
        vec3 cc = mix(uCloudS, uCloudC, clamp(.55 + (n - n2)*3.2, 0., 1.)); c = mix(c, cc + uSunC*pow(s, 8.)*.25, k*smoothstep(.005, .16, y)*.94); }
      if (uMoon > 0.) { float m = smoothstep(.9966, .9972, dot(d, uSun)); vec3 mc = vec3(1., .97, .9)*(1.5 - .5*vn(d.xy*42.)); c = mix(c, mc, m*uMoon); c += uSunC*pow(s, 90.)*.55*uMoon; }
      else { c += uSunC*(pow(s, 900.)*6. + pow(s, 60.)*.32 + pow(s, 7.)*.14); }
      gl_FragColor = vec4(c, 1.); ${OUT} }`,
}));
sky.renderOrder = -10;
sky.frustumCulled = false;
scene.add(sky);

// ---------------------------------------------------------------- what goes on in a place
/** How loud the crowd is; `crowd()` lifts it and it settles by itself. `swell` is the same, slow up and slow down: what heavy things move by. */
export const mood = { cheer: 0, swell: 0 };
export function crowd(amount = 1) { mood.cheer = Math.max(mood.cheer, amount); }
export const cheerU = { value: 0 };
/** The last four blows on the ground: where (x, z), when, how hard. Floors, sand, water and moss answer them in their shaders. */
export const hits = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) }; let last = 0;
export function strike(/** @type {any} */ at, k = 0.5) { last = (last + 1) % 4; hits.value[last]?.set(at.x, at.z, gU.uNow.value, Math.min(1, Math.max(0, k))); }
/** Each place has one slow event of its own: `u` runs from 0 to 1 while it happens and is -1 the rest of the time. */
export const show = { u: { value: -1 }, at: 0, secs: 10 };
export function stage(secs = 10) { show.at = gU.uTime.value; show.secs = secs; show.u.value = 0; }
/** How far into the event we are as a hump: 0, up over the first `a`, down over the last `b`. */
export const hump = (a = 0.3, b = 0.3) => { const u = show.u.value; return u < 0 ? 0 : sm(0, a, u) * (1 - sm(1 - b, 1, u)); };

// ---------------------------------------------------------------- the ground, with the court drawn into it
/** What every shader of a place may read: the place's own time (it stands still when motion is reduced), the time that never does, the noise, the picture's height. */
export const gU = {
  uP: { value: new THREE.Vector2(AT.player.x, AT.player.z) }, uR: { value: new THREE.Vector2(AT.rival.x, AT.rival.z) }, uPC: { value: C('#ffffff') }, uRC: { value: C('#ffffff') }, uTime: { value: 0 }, uNow: { value: 0 }, uCheer: cheerU, uH: { value: 900 }, uShow: show.u, uHits: hits,
};
/** What a floor is drawn with, besides the noise. */
const FLOOR = `
  float fb3(vec2 p){ return vn(p)*.57 + vn(p*2.07 + 17.1)*.29 + vn(p*4.3 + 5.3)*.14; }
  float ln(float d, float w){ float a = fwidth(d); return 1. - smoothstep(w - a*.5, w + a, abs(d)); }
  vec4 hexc(vec2 p){ const vec2 s = vec2(1., 1.7320508); vec4 c = floor(vec4(p, p - vec2(.5, 1.))/s.xyxy) + .5; vec4 h = vec4(p - c.xy*s, p - (c.zw + .5)*s); return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, c.xy) : vec4(h.zw, c.zw + .5); }
  float hexe(vec2 h){ vec2 a = abs(h); return .5 - max(a.x, dot(a, vec2(.5, .8660254))); }
  float ngon(vec2 q, float n, float R, float rot){ float k = 6.2831853/n, a = mod(atan(q.y, q.x) - rot, k) - k*.5; return R*cos(k*.5) - length(q)*cos(a); }
  float rbox(vec2 q, vec2 h, float r){ vec2 d = abs(q) - h + r; return r - length(max(d, 0.)) - min(max(d.x, d.y), 0.); }
  mat2 turn(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  vec3 hue(float h){ return .5 + .5*cos(6.28318*(h + vec3(0., .33, .67))); }
  vec4 vor(vec2 p){ vec4 c = textureLod(uVz, p*.08333333, 0.); return vec4(c.rg, p + c.ba); }`;
/** Cracked ground, worked out once: twelve cells by twelve that repeat. How far a place is from the nearest crack, its cell's own number, and the way to
 * the cell's middle. A floor
 * asks for it up to eleven times a pixel, and each answer took eighteen neighbours to find. */
const cracks = (() => { /** @type {any} */ let t = null; return () => {
  if (t) return t; const n = 12, w = touch ? 384 : 512, R = rng(77), P = Array.from({ length: n * n }, () => [R() * 0.76 + 0.12, R() * 0.76 + 0.12, R()]), at = (/** @type {number} */ i, /** @type {number} */ j) => /** @type {number[]} */ (P[(((j % n) + n) % n) * n + (((i % n) + n) % n)]), d = new Uint16Array(w * w * 4), half = THREE.DataUtils.toHalfFloat;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const px = ((x + 0.5) / w) * n, py = ((y + 0.5) / w) * n, cx = Math.floor(px), cy = Math.floor(py); let best = 9, bi = 0, bj = 0, bx = 0, by = 0, id = 0;
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { const [ox = 0, oy = 0, o = 0] = at(i, j), dx = i + ox - px, dy = j + oy - py, q = dx * dx + dy * dy; if (q < best) { best = q; bi = i; bj = j; bx = dx; by = dy; id = o; } }
    let e = 9; for (let j = bj - 1; j <= bj + 1; j++) for (let i = bi - 1; i <= bi + 1; i++) { if (i === bi && j === bj) continue; const [ox = 0, oy = 0] = at(i, j), dx = i + ox - px, dy = j + oy - py, ex = dx - bx, ey = dy - by; e = Math.min(e, (0.5 * (bx + dx) * ex + 0.5 * (by + dy) * ey) / Math.hypot(ex, ey)); }
    d.set([half(e), half(id), half(bx), half(by)], (y * w + x) * 4);
  }
  t = new THREE.DataTexture(d, w, w, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}; })();
/** A floor of a place's own. `look` paints it: it is given `q` (metres from the middle), `r`, `an`, the noises `n`, `n2`, `n3`, `px` (a pixel, in metres) and
 * `ed` (metres to the floor's edge), and sets `g` (colour), `H` (height in metres, for the relief), `ro` (how rough), `me` (how metallic), `S` (seams that carry
 * light when a blow lands), `L` (lines that always do), `em` (light of its own) and `tc` (the middle of the tile it is in). `resp` answers one blow: it is given
 * `d` (metres from it), `age` (seconds since) and `hk` (how hard). The court, the emblem, wear, the pool of light and what the floor gives back of
 * the place round it are added for all. */
export function floorMat(/** @type {any} */ G, name = 'Game') {
  const { look = '', resp = '', edge = '99.', head = '', worn = 0.5, court = 1, rough = 0.6, wall = '#1a2030', wallH = 5, lampN = 24, lamp = '#ffd9a0', lampR = 13, lampY = 2, lampK = 1, hero = [9, -34, 7, 12], heroC = '#ffffff', gloss = 1, line = '#ffffff', glow = line, metal = '#c8b890', pool = 0.5, relief = 1, textures = {} } = G, c = document.createElement('canvas'); c.width = c.height = 256;
  // the discipline's own mark, the one on its chip, let into the middle of the court
  const g = /** @type {any} */ (c.getContext('2d')); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.translate(18, 18); g.scale(11, 11); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 2; if (court) g.stroke(new Path2D((DISC[name] ?? DISC.Game)?.mark ?? '')); const map = new THREE.CanvasTexture(c); map.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ roughness: rough, envMapIntensity: 0.22 }), tx = Object.entries(typeof textures === 'function' ? textures() : textures), u = {
    ...gU, uNz: noiseU, ...(/\bvor\(/.test(look + resp) ? { uVz: { value: cracks() } } : {}), uTop: skyU.uTop, uMid: skyU.uMid, uLow: skyU.uLow, uPush: windU.uPush, uMark: { value: map }, uA: { value: C(G.a) }, uB: { value: C(G.b) }, uC: { value: C(G.c) }, uDirt: { value: C(G.dirt) }, uLine: { value: C(line) }, uGlowC: { value: C(glow) }, uMetal: { value: C(metal) }, uWallC: { value: C(wall) }, uLampC: { value: C(lamp).multiplyScalar(lampK) },
    uLamp: { value: new THREE.Vector4(lampR, lampN, lampY, wallH) }, uHero: { value: new THREE.Vector4(...hero) }, uHeroC: { value: C(heroC) }, uK: { value: new THREE.Vector4(worn, rough, gloss, pool) }, ...Object.fromEntries(tx.map(([k, v]) => [k, { value: v }])),
  };
  m.addEventListener('dispose', () => { map.dispose(); for (const [, t] of tx) /** @type {any} */ (t).dispose(); });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uA, uB, uC, uDirt, uLine, uGlowC, uMetal, uPC, uRC, uTop, uMid, uLow, uWallC, uLampC, uHeroC; uniform vec2 uP, uR; uniform vec4 uPush, uLamp, uHero, uK, uHits[4]; uniform float uTime, uNow, uCheer, uShow; uniform sampler2D uMark, uVz; ${tx.map(([k]) => `uniform sampler2D ${k};`).join('')} varying vec3 vW; ${NOISE_READ} ${FLOOR} ${head}`)
      .replace('#include <map_fragment>', `
      vec2 q = vW.xz, tc = q; float r = length(q), an = atan(q.y, q.x), px = length(fwidth(q)); float n = fb3(q*.35), n2 = fb3(q*1.9 + 40.), n3 = vn(q*17.);
      vec3 g = uA, em = vec3(0.); float H = 0., ro = uK.y, me = 0., S = 0., L = 0., ed = ${edge}; float fine = smoothstep(.05, .012, px);
      ${look}
      ${court ? `float dp = length(q - uP), dr = length(q - uR);
      // scuffs where the fighters stand, scratches everywhere
      float worn = max(smoothstep(2.6, .6, dp + (n2 - .5)*2.2), smoothstep(2.6, .6, dr + (n2 - .5)*2.2))*uK.x; g = mix(g, uDirt*(.82 + n3*.22 + n2*.18), worn*.55); ro = mix(ro, .85, worn*.4);
      { vec2 s1 = turn(.5)*q, s2 = turn(-1.1)*q; float sc = smoothstep(.83, .97, vn(s1*vec2(1.3, 46.)))*smoothstep(.5, .7, vn(s1*vec2(.6, 2.))) + smoothstep(.86, .97, vn(s2*vec2(1.1, 52.)))*smoothstep(.55, .7, vn(s2*vec2(.5, 1.7) + 9.)); g *= 1. + sc*.22*fine; ro = clamp(ro + sc*.12*fine, .05, 1.); }
      // the court: a band of metal let into the floor with a line of light in it, a line across, a disc with the mark
      vec2 dir = normalize(uR - uP), nor = vec2(-dir.y, dir.x); float al = dot(q, dir), cross_ = step(1.78, r)*step(r, 5.6);
      float band = max(ln(r - 5.72, .13), max(ln(al, .075)*cross_, ln(r - 1.72, .075))), core = max(ln(r - 5.72, .034), max(ln(al, .024)*cross_, ln(r - 1.72, .024)));
      float tick = ln(r - 5.98, .07)*step(.86, fract(an*11.459 + .43)) + ln(r - 6.02, .11)*step(.95, fract(an*2.8648 + .475));
      float disc = 1. - smoothstep(1.66 - px*.5, 1.66 + px, r); vec2 mq = turn(.2)*q; float mk = texture2D(uMark, clamp(vec2(mq.x, -mq.y)/2.9 + .5, 0., 1.)).r*disc; mk = smoothstep(.3, .7, mk);
      g = mix(g, g*.12 + uMetal*.045, disc*.94); ro = mix(ro, .3, disc*.7); me *= 1. - disc; H *= 1. - disc*.9; S *= 1. - disc; float ring2 = ln(r - 1.5, .012)*disc;
      float mt = max(max(band, tick*.8), mk); g = mix(g, uMetal*(.8 + n3*.25), mt*(.75 + .25*smoothstep(.2, .5, n2))); me = mix(me, .75, mt); ro = mix(ro, .3 + n2*.2, mt);
      L = max(L, max(core, ring2));
      // the two places in play, in their cards' colours
      float rp = ln(dp - 1.62, .045), rr = ln(dr - 1.62, .045), op = ln(dp - 1.8, .012) + ln(dp - 1.62, .11)*.25, oq = ln(dr - 1.8, .012) + ln(dr - 1.62, .11)*.25;
      g = mix(mix(g, uPC, rp), uRC, rr); em += uPC*(rp*.55 + op*.4 + smoothstep(1.62, .9, dp)*.05) + uRC*(rr*.55 + oq*.4 + smoothstep(1.62, .9, dr)*.05);` : ''}
      ${resp ? `for (int i = 0; i < 4; i++) { vec4 h_ = uHits[i]; float age = uNow - h_.z, hk = h_.w; if (age < 6. && age >= 0. && hk > .01) { vec2 dv = q - h_.xy; float d = length(dv); ${resp} } }` : ''}
      // a blow runs outward through the seams and the lines
      float pl = length(q - uPush.xy) - uPush.z*11., wave = exp(-pl*pl*.55)*uPush.w*step(.001, uPush.z)*smoothstep(1.6, .2, uPush.z);
      em += uGlowC*(L*(.62 + wave*2.4 + uCheer*.5) + S*(wave*1.9 + uCheer*.12)); g = mix(g, uLine, L*.7);
      // the light lies in the middle of the floor and dies at its edge
      float lit = smoothstep(11.5, 2.5, r); g *= mix(1. - uK.w, 1.1, lit); g *= .55 + .45*smoothstep(0., 1.1, ed);
      diffuseColor.rgb = max(g, 0.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(ro, .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = me;')
      .replace('#include <normal_fragment_maps>', `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1), hx = clamp(dFdx(H)*${(relief * 5).toFixed(1)}, -px*1.1, px*1.1), hy = clamp(dFdy(H)*${(relief * 5).toFixed(1)}, -px*1.1, px*1.1); vec3 nn = abs(dt)*normal - sign(dt)*(hx*r1 + hy*r2)*smoothstep(.16, .03, px); normal = normalize(nn + normal*1e-9); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += em;')
      // what a polished floor gives back: the sky, the dark of the stands with their lamps, the landmark, and the two who stand on it
      .replace('#include <opaque_fragment>', `{ vec3 v = normalize(vW - cameraPosition), nw = normalize((vec4(normal, 0.)*viewMatrix).xyz); nw = normalize(mix(nw, vec3(0., 1., 0.), .45)); vec3 rd = reflect(v, nw); rd.y = max(rd.y, .015); float gl = clamp(1. - ro*1.15, 0., 1.)*uK.z, f = (.1 + .9*pow(clamp(1. - max(dot(-v, nw), 0.), 0., 1.), 3.))*gl;
        vec2 e = rd.xz; float a = max(dot(e, e), 1e-4), b = dot(q, e), k = (-b + sqrt(max(b*b - a*(dot(q, q) - uLamp.x*uLamp.x), 0.)))/a, up = rd.y*k; vec2 at = q + e*k; float th = atan(at.y, at.x), hi = uLamp.w*(.55 + .8*vn(vec2(th*4., 2.)));
        vec3 sky = mix(mix(uLow, uMid, smoothstep(.04, .3, rd.y)), uTop, smoothstep(.25, .85, rd.y)); vec3 see = mix(uWallC*(.6 + .8*vn(vec2(th*30., up*1.7))), sky, smoothstep(hi, hi*1.25, up));
        float soft = .06 + ro*.35, cell = abs(fract(th*uLamp.y/6.2831853) - .5); see += uLampC*smoothstep(soft + .07, 0., cell)*smoothstep(1.7 + ro*2., .1, abs(up - uLamp.z))*1.3;
        vec2 en = e/sqrt(a), h = uHero.xy - q; float ta = dot(h, en), la = abs(h.x*en.y - h.y*en.x), hh = rd.y/sqrt(a)*ta; see = mix(see, uHeroC*(.75 + uCheer*.4), step(0., ta)*smoothstep(uHero.z, uHero.z*.55, la)*smoothstep(uHero.w, uHero.w*.6, hh)*.8);
        ${court ? `for (int i = 0; i < 2; i++) { vec2 w = (i == 0 ? uP : uR) - q; float t = dot(w, en), l = abs(w.x*en.y - w.y*en.x), y = rd.y/sqrt(a)*t; see = mix(see, (i == 0 ? uPC : uRC)*.16, step(0., t)*smoothstep(1.35, .8, l)*smoothstep(2.7, 1.8, y)*.85); }` : ''}
        outgoingLight = mix(outgoingLight, see, clamp(f, 0., .85)); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `floor/${name}/${court}`;
  return m;
}
/** A flat floor with the outline of `pts` ([x, z]). */
export function slab(/** @type {number[][]} */ pts) { return new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x = 0, z = 0]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2); }
/** Outlines for a floor: so many corners at a radius, or a rectangle with soft ones. */
export const corners = (/** @type {number} */ n, /** @type {number} */ R, rot = 0) => Array.from({ length: n }, (_, i) => [Math.cos(rot + (i / n) * TAU) * R, Math.sin(rot + (i / n) * TAU) * R]);
export const softBox = (/** @type {number} */ hx, /** @type {number} */ hz, /** @type {number} */ r, k = 10) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx = 1, sz = 1], c) => Array.from({ length: k + 1 }, (_, i) => { const a = ((c + i / k) * Math.PI) / 2; return [sx * (hx - r) + Math.cos(a) * r, sz * (hz - r) + Math.sin(a) * r]; }));
/** The rings under the two fighters take their cards' colours. */
export function ringColor(side, hex) { (side === 'player' ? gU.uPC : gU.uRC).value.set(hex); }

// ---------------------------------------------------------------- grass
export const windU = { uTime: { value: 0 }, uWind: { value: 1 }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) } };
/** A gust that bends the grass away from a point. */
export function gust(at, amount = 1) { windU.uPush.value.set(at.x, at.z, 0.01, amount); }
export function bladeMat(side = THREE.DoubleSide) {
  const m = new THREE.MeshLambertMaterial({ side, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, windU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime, uWind; uniform vec4 uPush; ${NOISE}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <project_vertex>', `
        vec4 wp = instanceMatrix*vec4(transformed, 1.); float hgt = position.y; vec3 root = instanceMatrix[3].xyz;
        float w = vn(root.xz*.22 - uTime*vec2(.9, .5))*1.5 - .35 + sin(uTime*2.6 + root.x*1.7 + root.z)*.12;
        vec2 push = vec2(0.); vec2 pd = root.xz - uPush.xy; float pl = length(pd); float ringp = exp(-pow(pl - uPush.z*13., 2.)*.6)*uPush.w; push = pd/max(pl, .1)*ringp;
        wp.xz += (vec2(.55, .28)*w*uWind + push)*hgt*hgt*.55; wp.y -= (abs(w)*.12 + length(push)*.2)*hgt*hgt*.5;
        vec4 mvPosition = modelViewMatrix*wp; gl_Position = projectionMatrix*mvPosition;`);
  };
  return m;
}
export function grass({ n, low, high, tall = 1, r0 = 5.9, r1 = 27, inner = 0, seed = 1, tip }) {
  // one blade: five points, bent a little
  const g = new THREE.BufferGeometry(), a = C(low), b = C(high), t = C(tip ?? high);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.045, 0, 0, 0.045, 0, 0, -0.032, 0.5, 0.05, 0.032, 0.5, 0.05, 0, 1, 0.2], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([a.r, a.g, a.b, a.r, a.g, a.b, b.r, b.g, b.b, b.r, b.g, b.b, t.r, t.g, t.b], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const count = Math.round(n * (touch ? 0.3 : 1)), m = new THREE.InstancedMesh(g, bladeMat(), count), R = rng(seed), d = new THREE.Object3D(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < count * 4 && k < count; i++) {
    const rad = r0 + (r1 - r0) * Math.pow(R(), 0.62), ang = R() * TAU, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
    if (z > 12.5 || rad < 6.0 + noise(x * 2, z * 2) * 0.5) continue;
    const clump = fbm(x * 0.7 + 3, z * 0.7), out = sm(5.6, 7.4, rad);
    if (out > 0.5 && clump < 0.32 && R() < 0.7) continue;
    // short on the court, tall outside it, and low again right in front of the camera
    const h = (0.1 + inner + (0.3 + clump * 0.75) * tall * out) * (0.65 + R() * 0.7) * (z > 6.5 ? 0.6 : 1);
    d.position.set(x, heightAt(x, z) - 0.02, z); d.rotation.set(0, R() * TAU, 0); d.scale.set(0.8 + R() * 0.9 + out * 0.5, h, 0.8 + h * 0.6); d.updateMatrix();
    m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.setScalar(0.78 + R() * 0.34)); k++;
  }
  m.count = k; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}

// ---------------------------------------------------------------- the lie of the land
export const land = { hills: 1, rough: 1, near: 9, sink: 0 };
export function heightAt(x, z) {
  const r = Math.hypot(x, z), k = sm(land.near, land.near + 26, r);
  return k * (fbm(x * 0.05 + 7, z * 0.05 + 3) * 13 * land.hills - 2.2 * land.hills + land.sink * k) + sm(6.4, 9.5, r) * (fbm(x * 0.3, z * 0.3) - 0.45) * 1.1 * land.rough;
}
export function groundGeo() {
  const rings = touch ? 60 : 96, segs = touch ? 96 : 144, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) { const r = 120 * Math.pow(i / rings, 1.9); for (let j = 0; j <= segs; j++) { const a = (j / segs) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, heightAt(x, z), z); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Many copies of one geometry, placed by `at(i, R)` → { x, z, s, y?, ry?, lean? } or null to skip. */
export function scatter(geo, mat, n, at, { seed = 7, shadow = true, tint = 0.16 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, n), R = rng(seed), d = new THREE.Object3D(), col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 5 && k < n; i++) {
    const p = at(i, R); if (!p || p.z > 6) continue;
    d.position.set(p.x, (p.y ?? heightAt(p.x, p.z)) - (p.sink ?? 0), p.z); d.rotation.set(p.lean ?? 0, p.ry ?? R() * TAU, p.roll ?? 0);
    if (typeof p.s === 'number') d.scale.setScalar(p.s); else d.scale.copy(p.s);
    d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.setScalar(1 - tint / 2 + R() * tint)); k++;
  }
  m.count = k; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}
/** A place in the ring between two distances, never between the camera and the court. */
export const around = (r0, r1, half = 2.4) => (_i, R) => { const a = -Math.PI / 2 + (R() * 2 - 1) * half, r = r0 + (r1 - r0) * R(); return { x: Math.cos(a) * r, z: Math.sin(a) * r }; };
export function rock(seed, stretch = 1) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.5 + noise(x * 1.7 + seed + y * 0.8, z * 1.7 + y * 1.3) * 0.62; p.setXYZ(i, x * k, y * k * 0.5 * stretch, z * k); }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- what more than one place uses
export function trees(add, { leaf, trunk = '#6d4c34', n, r, s, shadow = false, emissive }) {
  const ball = (x, y, z, k, seed) => { const g = rock(seed); g.scale(k, k * 1.2, k); return move(g, x, y, z); };
  const g = mergeGeometries([move(paint(new THREE.CylinderGeometry(0.1, 0.17, 1.2, 7), trunk), 0, 0.6, 0), paint(mergeGeometries([ball(0, 1.75, 0, 0.95, 1), ball(0.55, 1.35, 0.2, 0.6, 5), ball(-0.5, 1.45, -0.15, 0.66, 9), ball(0.1, 2.35, 0.1, 0.6, 12)]), leaf[0], leaf[1])].map((x) => (x.index ? x.toNonIndexed() : x)));
  add(scatter(g, flat(emissive ? { emissive, emissiveIntensity: 0.25 } : {}), n, (i, R) => ({ ...around(r[0], r[1])(i, R), s: s[0] + R() * (s[1] - s[0]), sink: 0.2 }), { shadow, seed: 11 }));
}

// ---------------------------------------------------------------- the people in the stands
const SKIN = ['#f1c7a3', '#d79f74', '#a86f48', '#7a4a2e', '#f4d6bd'], HAIR = ['#1f1a1c', '#4a2f22', '#8a5a34', '#e6c98a', '#d8d6d0', '#b8442f'];
/** A crowd: a seat is [x, y, z, turn, colour or none]. People come in groups that wear a colour, with gaps between them; some sit, some stand; they differ in
 * height and build, in hair and hats, and some bring a scarf, a sign or a light. They sway by themselves, send a wave round now and then, and rise with their
 * arms up as it gets loud. Those by the court are lit by it, those further up sit in the dark. Two draws: near ones whole, far ones simpler. */
export function fans(/** @type {any[]} */ seats, { tones = ['#c84a30', '#24304a', '#e9dcc0', '#3f7f86'], s = 0.95, dim = 0.8, key = '#ffe2b8', stick = '', near = 17.5, seed = 5, gaps = 0.33, keep = 1, signs = 0.045 } = /** @type {any} */ ({})) {
  const R = rng(seed), l = /** @type {any[]} */ ([]), pick = (/** @type {string[]} */ a, /** @type {number} */ k) => a[Math.min(a.length - 1, Math.floor(k * a.length))] ?? '#888888';
  for (const q of seats) { if (noise(q[0] * 0.55 + seed, q[2] * 0.55 + q[1]) < gaps || R() > keep * (touch ? 0.46 : 1)) continue; const own = noise(Math.floor(q[0] * 0.8) * 1.7 + seed, Math.floor(q[2] * 0.8) * 2.3); l.push([...q.slice(0, 4), R() < 0.6 ? pick(tones, own) : q[4] ?? pick(tones, R())]); }
  const u = { uTime: gU.uTime, uCheer: cheerU, uDim: { value: dim }, uKey: { value: C(key) }, uStick: { value: C(stick && stick !== 'rainbow' ? stick : '#ffffff') }, uRain: { value: stick === 'rainbow' ? 1 : 0 } };
  const make = (/** @type {any[]} */ who, /** @type {boolean} */ whole) => {
    const P = /** @type {number[]} */ ([]), N = /** @type {number[]} */ ([]), T = /** @type {number[]} */ ([]);
    const put = (/** @type {any} */ geo, /** @type {number} */ part, x = 0, y = 0, z = 0) => { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); T.push(part); } };
    // parts: 0 body, 1 head, 2 hair, 3 and 4 arms, 5 legs, 6 a brim, 7 a knot or a bobble, 8 a board, 9 its stick or a light, 10 a scarf
    const k = whole ? 7 : 5; put(new THREE.CylinderGeometry(0.15, 0.225, 0.46, k, 1, true), 0, 0, 0.53); put(new THREE.CylinderGeometry(0.07, 0.15, 0.08, k, 1, true), 0, 0, 0.8); if (whole) put(new THREE.IcosahedronGeometry(0.155, 1), 1, 0, 0.96); else put(new THREE.OctahedronGeometry(0.18, 0), 1, 0, 0.95);
    put(new THREE.SphereGeometry(0.175, whole ? 7 : 5, 2, 0, TAU, 0, 1.45), 2, 0, 0.98, -0.02); for (const e of [-1, 1]) put(new THREE.BoxGeometry(0.085, 0.4, 0.085), e > 0 ? 3 : 4, e * 0.21, 0.55);
    if (whole) { for (const e of [-1, 1]) put(new THREE.BoxGeometry(0.13, 0.34, 0.15), 5, e * 0.085, 0.17); put(new THREE.CylinderGeometry(0.25, 0.27, 0.02, 7), 6, 0, 1.02); put(new THREE.OctahedronGeometry(0.08, 0), 7, 0, 1.18, -0.03); put(new THREE.CylinderGeometry(0.115, 0.155, 0.09, 6, 1, true), 10, 0, 0.82); put(new THREE.BoxGeometry(0.62, 0.4, 0.03), 8, 0, 1.55, 0.05); }
    if (whole || stick) put(new THREE.BoxGeometry(0.045, 0.42, 0.045), 9, 0.21, 0.95);
    const g = new THREE.BufferGeometry(), n = who.length, A = new Float32Array(n * 4), K = new Float32Array(n * 3), HR = new Float32Array(n * 3), F = new Float32Array(n * 3), c = new THREE.Color(), white = C('#ffffff'), d = new THREE.Object3D();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(T, 1));
    const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), n);
    who.forEach((q, i) => {
      const stands = R() < 0.3 ? 1 : 0, h = s * (0.86 + R() * 0.3), w = h * (0.86 + R() * 0.32); d.position.set(q[0], q[1] - (stands ? 0 : 0.27 * h), q[2]); d.rotation.y = q[3] + (R() - 0.5) * 0.5; d.scale.set(w, h, w); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      const it = R(); A.set([R(), R(), it < signs ? 1 : stick && it < 0.75 ? 2 : 0, stands], i * 4); c.set(q[4]).multiplyScalar(0.8 + R() * 0.35).toArray(K, i * 3); (R() < 0.35 ? c.set(q[4]).lerp(white, 0.35) : c.set(pick(HAIR, R()))).toArray(HR, i * 3); c.set(pick(SKIN, R())).toArray(F, i * 3);
    });
    for (const [name, v, w] of /** @type {[string, Float32Array, number][]} */ ([['iA', A, 4], ['iC', K, 3], ['iH', HR, 3], ['iF', F, 3]])) g.setAttribute(name, new THREE.InstancedBufferAttribute(v, w));
    m.material.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; attribute vec4 iA; attribute vec3 iC, iH, iF; uniform float uTime, uCheer; varying vec3 vC; varying float vPart, vFall, vE; varying vec2 vB;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 root = instanceMatrix[3].xyz; float ph = iA.x, hat = iA.y, it = iA.z, tr = atan(root.z, root.x), wave = smoothstep(.95, 1., sin(tr*2. - uTime*.5 + root.y*.1)), up = max(clamp(uCheer*1.7 - ph*.5, 0., 1.), wave*step(.3, ph)); vPart = part; vB = vec2(position.x/.31, (position.y - 1.55)/.2);
          float show = 1.; bool cap = hat > .55 && hat < .78, wide = hat >= .78 && hat < .88, bob = hat >= .88 || hat < .16; if (part > 5.5 && part < 6.5) { show = cap || wide ? 1. : 0.; if (cap) { transformed.xz *= vec2(.72, .8); transformed.z += .1; } } else if (part > 6.5 && part < 7.5) show = bob ? 1. : 0.; else if (part > 7.5 && part < 8.5) show = it > .5 && it < 1.5 ? 1. : 0.; else if (part > 8.5 && part < 9.5) show = it > .5 ? 1. : 0.; else if (part > 9.5) show = fract(ph*7.) > .62 ? 1. : 0.;
          vC = part < .5 ? iC*(.7 + .55*position.y) : part < 1.5 ? iF : part < 2.5 ? iH : part < 4.5 ? (position.y < .42 ? iF : iC*.92) : part < 5.5 ? mix(vec3(.03, .035, .06), vec3(.12, .1, .09), fract(ph*11.)) : part < 7.5 ? iH*1.1 : part < 8.5 ? vec3(.92, .9, .84) : part < 9.5 ? vec3(.3, .22, .16) : mix(vec3(.85, .82, .75), iH, .4);
          bool sign_ = it > .5 && it < 1.5; if (part > 7.5 && part < 9.5 && sign_) { if (part > 8.5) { transformed.x -= .21; transformed.y += .28; } transformed.x += sin(uTime*1.6 + ph*20.)*(.06 + up*.12)*(transformed.y - .7); transformed.y += up*.12; }
          bool arm = part > 2.5 && part < 4.5, held = part > 8.5 && part < 9.5 && it > 1.5; if (arm || held) { float e = part > 3.5 && part < 4.5 ? -1. : 1., an = sign_ && !held ? 2.75 : up*2.6 + sin(uTime*7. + ph*30.)*.22*up + (it > 1.5 && e > 0. ? .7 : .12); vec2 sh = vec2(e*.17, .72), p2 = transformed.xy - sh; if (held) p2.y = -abs(p2.y - .62) + .1; float ca = cos(an*e), sa = sin(an*e); transformed.xy = vec2(p2.x*ca - p2.y*sa, p2.x*sa + p2.y*ca) + sh; }
          transformed.y += abs(sin(uTime*(2.6 + ph*1.6) + ph*40.))*(.012 + up*.24) + up*(1. - iA.w)*.2; transformed.x += sin(uTime*1.1 + ph*30.)*.035*position.y; transformed *= show;
          vFall = smoothstep(25., 10., length(root.xz))*(1. - .55*smoothstep(1.5, 7., root.y)); vE = max(dot(normalize(mat3(instanceMatrix)*normal), normalize(vec3(-root.x, 1.5 - root.y, -root.z))), 0.);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDim, uRain, uTime, uCheer; uniform vec3 uKey, uStick; varying vec3 vC; varying float vPart, vFall, vE; varying vec2 vB;')
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 pc = vC; if (vPart > 7.5 && vPart < 8.5) { vec2 b = vB*vec2(1.5, 1.); float mk = max(1. - smoothstep(.26, .32, length(vec2(abs(b.x) - .24, b.y - .16))), step(abs(b.x)*1.15 - .5, b.y)*step(b.y, .16)*step(abs(b.x), .54)*step(abs(b.x)*1.25 - .72, b.y)); pc = mix(pc, vec3(.8, .16, .12), mk); }
          diffuseColor.rgb = pc*mix(uDim*.3, .95, vFall);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += pc*uKey*vE*vFall*.5; ${stick ? 'if (vPart > 8.5 && vPart < 9.5) { vec3 sc = uStick; if (uRain > .5) sc = .55 + .45*cos(6.2832*(gl_FragCoord.x*.0011 + uTime*.05 + vec3(0., .33, .67))); totalEmissiveRadiance += sc*(.95 + uCheer*1.1); }' : ''}`);
    };
    m.material.customProgramCacheKey = () => `fans${stick ? 1 : 0}`; m.frustumCulled = false; m.receiveShadow = true;
    return m;
  };
  const far = (/** @type {any} */ q) => Math.hypot(q[0], q[2]) > (touch ? near * 0.8 : near), a = l.filter((q) => !far(q)), b = l.filter(far);
  return [a.length ? make(a, true) : null, b.length ? make(b, false) : null].filter((m) => m !== null);
}

// ---------------------------------------------------------------- light, mist and what a blow throws up
/** Shafts of light, one draw: each { a, b, w0, w1, k, c } goes from a to b and widens. They turn to face the eye, dust drifts through them, and they swell with the noise. */
export function shafts(/** @type {any[]} */ list, { color = '#fff0d0', k = 0.2, near = 5 } = {}) {
  const P = /** @type {number[]} */ ([]), Q = /** @type {number[]} */ ([]), S = /** @type {number[]} */ ([]), K = /** @type {number[]} */ ([]), I = /** @type {number[]} */ ([]);
  for (const { a, b, w0 = 0.3, w1 = 2, k: s = 1, c = color } of list) { const o = P.length / 3, h = C(c); for (const [e, w, v] of [[a, w0, 0], [b, w1, 1]]) for (const x of [-1, 1]) { P.push(e[0], e[1], e[2]); Q.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); S.push(x * w, v, s, o * 0.37); K.push(h.r, h.g, h.b); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const g = new THREE.BufferGeometry(); for (const [n, v, w] of /** @type {[string, number[], number][]} */ ([['position', P, 3], ['ax', Q, 3], ['s', S, 4], ['tone', K, 3]])) g.setAttribute(n, new THREE.Float32BufferAttribute(v, w)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: gU.uTime, uCheer: cheerU, uK: { value: k }, uNear: { value: near } },
    vertexShader: 'attribute vec3 ax, tone; attribute vec4 s; uniform float uNear; varying vec3 vC; varying vec4 vS; void main(){ vec3 p = position, e = normalize(cross(normalize(ax), cameraPosition - p)); p += e*s.x; vC = tone; vec4 mv = viewMatrix*vec4(p, 1.); vS = vec4(s.x < 0. ? -1. : 1., s.y, s.z*smoothstep(uNear*.4, uNear*1.6, -mv.z), s.w); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uTime, uCheer, uK; varying vec3 vC; varying vec4 vS; ${NOISE} void main(){ float e = max(1. - abs(vS.x), 0.), d = .7 + .6*vn(vec2(vS.x*3. + vS.w, vS.y*7. - uTime*.16)), a = e*e*(1.5 - e*.5)*pow(max(1. - vS.y, 0.), 1.15)*smoothstep(0., .03, vS.y)*d*vS.z*uK*(1. + uCheer*.6); gl_FragColor = vec4(vC*a, 1.); ${OUT} }` }));
  m.frustumCulled = false; m.renderOrder = 3; return m;
}
/** Banks of mist, one draw: each [x, y, z, width, height, turn] stands on its foot and drifts through itself. */
export function mist(/** @type {number[][]} */ list, { color = '#ffffff', k = 0.5, speed = 0.02 } = {}) {
  const gs = list.map(([x = 0, y = 0, z = 0, w = 10, h = 3, ry = 0], i) => { const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(ry).translate(x, y, z); g.setAttribute('s', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [i * 7.3, w / h]), 2)); return g; });
  const m = new THREE.Mesh(mergeGeometries(gs), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: gU.uTime, uC: { value: C(color) }, uK: { value: k }, uV: { value: speed } },
    vertexShader: 'attribute vec2 s; varying vec2 vUv, vS; varying float vN; void main(){ vUv = uv; vS = s; vec4 mv = modelViewMatrix*vec4(position, 1.); vN = smoothstep(2., 9., -mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uTime, uK, uV; uniform vec3 uC; varying vec2 vUv, vS; varying float vN; ${NOISE} void main(){ vec2 p = vec2(vUv.x*vS.y, vUv.y)*1.6 + vS.x; float n = fbm(p + vec2(uTime*uV*3., -uTime*uV)), a = smoothstep(.2, .75, n + .25 - vUv.y*.55)*smoothstep(0., .18, vUv.x)*smoothstep(1., .82, vUv.x)*smoothstep(1., .35, vUv.y)*smoothstep(0., .12, vUv.y)*uK*vN; if (a < .004) discard; gl_FragColor = vec4(uC, a); ${OUT} }` }));
  m.frustumCulled = false; m.renderOrder = 2; return m;
}
/** What a blow throws up from this ground, one draw for the last four: soft puffs (0), sparks (1), bits of paper or petals (2), drops (3). */
export function burst({ n = 30, kind = 0, color = '#ffffff', color2 = color, size = 0.3, out = 2.6, up = 1.6, fall = 2, life = 1.4, glow = 1 } = {}) {
  const N = Math.round(n * (touch ? 0.6 : 1)), g = new THREE.BufferGeometry(), R = rng(13), s = /** @type {number[]} */ ([]), k = /** @type {number[]} */ ([]); for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) { s.push(R(), R(), R(), R()); k.push(i); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 4)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: kind === 1 ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uHits: hits, uNow: gU.uNow, uH: gU.uH, uC: { value: C(color).multiplyScalar(glow) }, uD: { value: C(color2).multiplyScalar(glow) }, uV: { value: new THREE.Vector4(out, up, fall, life) }, uSize: { value: size } },
    vertexShader: `attribute vec4 s; attribute float k; uniform vec4 uHits[4], uV; uniform float uNow, uH, uSize; varying vec4 vA; void main(){ vec4 h = uHits[int(k)]; float age = uNow - h.z, u = age/(uV.w*(.6 + s.w*.6)); vec4 mv = vec4(0., 0., 10., 1.); vA = vec4(0.); float sz = 0.; if (u > 0. && u < 1. && h.w > .02 && s.z < .3 + h.w) { float a = s.x*6.2831853, w = sqrt(h.w)*(1. - exp(-age*3.2)); vec3 p = vec3(h.x, .05, h.y) + vec3(cos(a), 0., sin(a))*(.4 + uV.x*(.3 + s.y)*w); p.y += max(0., uV.y*(.3 + s.z)*sqrt(h.w)*age*2. - uV.z*age*age); mv = viewMatrix*vec4(p, 1.); vA = vec4(${kind === 0 ? 'smoothstep(0., .1, u)*pow(1. - u, 1.5)' : 'smoothstep(1., .7, u)'}, s.w, age, s.y); sz = uSize*(.5 + s.w)*${kind === 0 ? '(1. + u*2.6)' : '1.'}; } gl_PointSize = min(300., sz*projectionMatrix[1][1]*uH*.5/max(-mv.z, .1)); gl_Position = sz > 0. ? projectionMatrix*mv : vec4(0., 0., 9., 1.); }`,
    fragmentShader: `uniform vec3 uC, uD; varying vec4 vA; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p)*2.; vec3 c = mix(uC, uD, vA.y); float a = vA.x; ${kind === 0 ? 'a *= smoothstep(1., .1, d)*.42;' : kind === 1 ? 'c *= a*(smoothstep(1., 0., d)*.5 + smoothstep(.35, .1, d)*1.6); a = 1.;' : kind === 2 ? 'float t = vA.z*(3. + vA.w*5.), cs = cos(t), sn = sin(t); p = mat2(cs, -sn, sn, cs)*p; if (abs(p.x) > .36*abs(cos(t*1.7)) + .05 || abs(p.y) > .3) discard; c *= .75 + .35*abs(sin(t));' : 'a *= smoothstep(1., .5, d)*.8;'} if (a < .01) discard; gl_FragColor = vec4(c, a); ${OUT} }` }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}

// ---------------------------------------------------------------- what drifts in the air
export function air({ n, color, size, drift, rise, blink = 0 }) {
  const k = Math.round(n * (calm.matches ? 0 : touch ? 0.5 : 1)), g = new THREE.BufferGeometry(), R = rng(2), p = new Float32Array(k * 3), s = new Float32Array(k);
  for (let i = 0; i < k; i++) { p.set([(R() - 0.5) * 26, R() * 9, (R() - 0.6) * 24], i * 3); s[i] = R(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const u = { uTime: gU.uTime, uC: { value: C(color).multiplyScalar(blink ? 2.2 : 1.1) }, uSize: { value: size }, uV: { value: V(drift[0], rise, drift[1]) }, uBlink: { value: blink }, uH: gU.uH };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'attribute float s; uniform float uTime, uSize, uH, uBlink; uniform vec3 uV; varying float vA; void main(){ vec3 p = position + uV*uTime*(.6 + s*.8) + vec3(sin(uTime*.7 + s*40.), sin(uTime*.9 + s*70.)*.6, cos(uTime*.6 + s*50.))*.35; p = mod(p + vec3(13., 0., 14.), vec3(26., 9., 24.)) - vec3(13., 0., 14.); vec4 mv = viewMatrix*vec4(p, 1.); float big = step(.95, s); vA = smoothstep(0., .8, p.y)*smoothstep(9., 7., p.y)*smoothstep(1.5, 4., -mv.z)*mix(1., .5 + .5*sin(uTime*2.4 + s*80.), uBlink)*mix(1., .3, big); gl_PointSize = uSize*(.5 + s*.8 + big*3.)*uH/-mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .08, d)*vA*.85; if (a < .01) discard; gl_FragColor = vec4(uC, a); ${OUT} }`,
  }));
  m.frustumCulled = false;
  return m;
}
