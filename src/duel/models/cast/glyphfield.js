// The mark as a golem: the bracket is its trunk and its brow, cut from pearl foil whose faces are live shaders; the bolt burns where
// its heart is. Its arms hang in the air on lightning, great slabs with hands that close, and shader tiles go round it as shields.
import { THREE, TAU, FACE, rbox, cyl, poly, slab, shard, mergeGeometries } from '../kit.js';
import { suit, reach, blend, fist } from '../joints.js';

const MONO = '"Katagami Mono", ui-monospace, Menlo, monospace', HI = Math.PI / 2, PLUM = '#24135a', DEEP = '#150a38', LILAC = '#d9cffa';
// seven small shaders: `kind` 0 is the mark's own foil, 1 to 6 are the tiles
const SHADERS = `
uniform float uT, uHot; varying vec2 vU; varying float vKind;
vec3 pal(float x){ return .5 + .5*cos(6.2831*(x + vec3(.02, .36, .64))); }
float cell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = vec2(h21(i + g), h21(i + g + 7.3)); o = .5 + .42*sin(uT*.9 + 6.28*o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
vec3 live(vec2 u, float k){
  float t = uT;
  if (k < .5) { vec2 q = u*1.5; float n = fbm(q + vec2(t*.09, -t*.06) + fbm(q*1.7 - t*.05)*1.4); vec3 c = mix(pal(n*1.5 + u.x*.45 - u.y*.3 + t*.03), vec3(.80, .72, 1.), .42); float s = pow(max(sin((u.x + u.y)*4. - t*1.1 + n*3.), 0.), 14.); vec2 g = fract(u*42.) - .5; float r = .5*smoothstep(.75, .15, n + (1. - u.y)*.35); c = mix(c, vec3(.17, .07, .46), smoothstep(r + .05, r - .05, length(g))*.55*step(.04, r)); return c + s*.55; }
  if (k < 1.5) { vec2 q = u - vec2(.5, .5); float l = q.y*1.2 + q.x*.38; float fan = clamp((q.x + .12)*1.1, 0., 1.); float b = l/(.02 + fan*.42); vec3 c = pal(b*.38 + .1)*smoothstep(1., .55, abs(b))*step(0., fan); float beam = smoothstep(.022, .0, abs(q.y*1.1 - q.x*.24 + .03))*step(q.x, -.1); float tri = step(max(abs(q.x + .1)*1.75 + q.y*1.05, -q.y), .17); return vec3(.015, .02, .05) + c*(.9 + .3*sin(t*2.)) + beam + tri*vec3(.25, .3, .5); }
  if (k < 2.5) { vec2 q = u - .5; float w = sin((q.y + .16*sin(q.x*5. + t) + .07*sin(q.x*13. - t*1.7))*62.); return mix(vec3(.06, .03, .2), vec3(.72, .55, 1.), smoothstep(-.15, .15, w)); }
  if (k < 3.5) { vec2 q = (u - .5)*vec2(1.5, 1.), g = floor(q*30.)/30. + 1./60., f = fract(q*30.) - .5; float d = length(g)*2.3, z = sqrt(max(1. - d*d, 0.)); vec3 n = vec3(g*2.3, z); float l = d < 1. ? max(dot(n, normalize(vec3(sin(t), .55, cos(t)*.5 + .7))), 0.) : .12; return mix(vec3(.02, .07, .08), vec3(.42, 1., .78), smoothstep(.52*sqrt(l) + .06, .52*sqrt(l) - .06, length(f))); }
  if (k < 4.5) { float c = cell(u*vec2(5., 3.4)); return mix(vec3(.85, 1., 1.), vec3(.02, .24, .5), smoothstep(0., .34, c)) + .4*smoothstep(.09, 0., c); }
  if (k < 5.5) { vec2 q = u*2.6; float n = fbm(q + fbm(q + t*.12)*2.2 + fbm(q*1.8 - t*.1)); return mix(mix(vec3(.03, .02, .1), vec3(.95, .2, .5), smoothstep(.3, .62, n)), vec3(1., .82, .5), smoothstep(.58, .82, n)); }
  vec2 g = floor(u*vec2(13., 8.)), f = fract(u*vec2(13., 8.)); float r = h21(g + floor(t*3. + h21(g)*8.)); float on = step(.25 + .3*sin(g.x*.6 + g.y*.4 - t*2.), r); vec2 p = abs(f - .5); float ch = r > .7 ? step(abs(p.x - p.y), .09)*step(max(p.x, p.y), .34) : r > .45 ? step(min(p.x, p.y), .08)*step(max(p.x, p.y), .34) : step(abs(length(p) - .25), .08); return vec3(.02, .015, .08) + on*ch*mix(vec3(.5, .42, 1.), vec3(.45, 1., .85), h21(g));
}`;


const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3();
const hash = (/** @type {number} */ n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) - 0.5; };

/** @param {any} k @returns {{ g: any, hover: number, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), uT = { value: 0 }, uHot = { value: 0 };
  const live = k.mat('#ffffff', { rough: 0.22, coat: 1 }), old = live.onBeforeCompile;
  live.customProgramCacheKey = () => 'glyphfield';
  live.onBeforeCompile = (/** @type {any} */ sh) => {
    old(sh); Object.assign(sh.uniforms, { uT, uHot });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; varying vec2 vU; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv; vKind = aKind;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `${SHADERS}\nvoid main() {`).replace('#include <color_fragment>', '#include <color_fragment>\nvec3 pic = live(vU, vKind); diffuseColor.rgb = pic*.75;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += pic*((vKind < .5 ? .2 : .5) + uHot*.6);');
  };
  const pearl = k.foil('#d8cdf6', { rough: 0.2, metal: 0.55 }), hot = k.energy('#8a5cff', 1.7), arcM = k.lit('#c3a6ff', 1.7), cry = k.crystal('#8f6bff', { glow: 0.5 });
  const W = suit(k, (c) => {
    c.fillStyle = '#0f0a26'; c.fillRect(0, 0, 768, 330); c.fillStyle = '#1c1440'; c.fillRect(0, 0, 768, 48); c.fillStyle = '#a78bff'; c.font = `700 28px ${FACE}`; c.fillText('Source', 18, 34);
    /** @type {[string, string][]} */ ([['{', ''], ['  "shader": ', '"foil"'], ['  "scale": ', '1.5'], ['  "speed": ', '0.6'], ['  "dots": ', '42'], ['}', '']]).forEach(([a, b], i) => { c.font = `700 40px ${MONO}`; c.fillStyle = '#6f62a6'; c.fillText(String(i + 1), 18, 94 + i * 43); c.fillStyle = '#e4dcff'; c.fillText(a, 62, 94 + i * 43); c.fillStyle = '#7dffd0'; c.fillText(b, 62 + c.measureText(a).width, 94 + i * 43); });
    c.fillStyle = DEEP; c.fillRect(0, 340, 1024, 150); c.fillStyle = '#c9b8ff'; c.font = `800 128px ${MONO}`; c.textAlign = 'center'; c.fillText('GLYPHFIELD', 512, 458);
  }, { neon: '#8f62ff', white: '#e9dcff' });

  // ---- the mark. Its faces wear the foil shader, its edges the pearl, a line of light runs round it
  const BR = (/** @type {number} */ e, /** @type {number} */ r) => poly([[-1.02 + e, -1.08 + e, r], [0.96 - e, -1.08 + e, r], [0.96 - e, -0.36 - e, r], [0.52 + e, -0.36 - e, r], [0.52 + e, -0.66 - e, r * 0.6], [-0.58 - e, -0.66 - e, r * 0.6], [-0.58 - e, 0.66 + e, r * 0.6], [0.48 + e, 0.66 + e, r * 0.6], [0.48 + e, 0.38 + e, r], [0.9 - e, 0.38 + e, r], [0.9 - e, 1.08 - e, r], [-1.02 + e, 1.08 - e, r]]);
  /** A thin face of a shape with the plane it is read by, and which shader it shows. */
  const skin = (/** @type {any} */ shape, /** @type {number} */ z, kind = 0) => { const o = new THREE.ShapeGeometry(shape, 4).toNonIndexed(), p = o.attributes.position, u = o.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.5 + 0.5, p.getY(i) * 0.5 + 0.5); if (z < 0) o.rotateY(Math.PI); o.translate(0, 0, z); o.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(p.count).fill(kind), 1)); return o; };
  const flipX = (/** @type {any} */ pts) => pts.map(([x = 0, y = 0, r = 0]) => [-x, y, r]).reverse();
  const body = k.group(0, 2.0, 0, g), b = W.part(); k.mesh(slab(BR(0, 0.13), 0.6, 0.07, 4, 5), pearl, 0, 0, 0, body);
  const fPts = (/** @type {number} */ e, r = 0.03) => [[-1.02 + e, -1.08 + e, r], [0.96 - e, -1.08 + e, r], [0.96 - e, -0.36 - e, r], [0.52 + e, -0.36 - e, r], [0.52 + e, -0.66 - e, r], [-0.58 - e, -0.66 - e, r], [-0.58 - e, 0.66 + e, r], [0.48 + e, 0.66 + e, r], [0.48 + e, 0.38 + e, r], [0.9 - e, 0.38 + e, r], [0.9 - e, 1.08 - e, r], [-1.02 + e, 1.08 - e, r]];
  k.mesh(mergeGeometries([skin(poly(fPts(0.1)), 0.303), skin(poly(flipX(fPts(0.1))), -0.303)]), live, 0, 0, 0, body).castShadow = false;
  b.add(slab(BR(0, 0.05), 0.22, 0.012, 1, 5, 0.012), PLUM, 'gloss').add(slab(BR(0, 0.05), 0.03, 0.004, 1, 5, 0.02), '#000000', 'neon');
  // its face: a visor let into the top bar, two cut eyes, a crest of splinters over it
  b.add(slab(poly([[-0.8, -0.12, 0.05], [0.72, -0.12, 0.05], [0.8, 0.12, 0.05], [0.1, 0.05, 0.03], [-0.04, 0.0, 0.03], [-0.18, 0.05, 0.03], [-0.88, 0.12, 0.05]]), 0.1, 0.02, 2), DEEP, 'gloss', 0, 0.86, 0.3);
  const eyes = k.group(-0.04, 0.84, 0.356, body); { const e = W.part(); for (const s of [-1, 1]) { const q = [[0.1, -0.05], [0.52, -0.045], [0.62, 0.075], [0.14, 0.0]].map(([x = 0, y = 0]) => [x * s, y, 0.015]); e.add(slab(poly(s > 0 ? q : q.reverse()), 0.02, 0.005, 1, 3), '#000000', 'white'); } e.seal(eyes).castShadow = false; }
  b.add(slab(poly([[-0.98, 0, 0.03], [0.9, 0, 0.03], [0.62, 0.2, 0.04], [-0.04, 0.09, 0.05], [-0.7, 0.2, 0.04]]), 0.68, 0.05, 2), PLUM, 'gloss', 0, 1.0, 0.02);
  // behind: the state as code between the bars, the name under it, vents
  b.add(rbox(1.2, 1.2, 0.16, 0.05), DEEP, 'gloss', -0.06, 0.0, -0.2).add(rbox(1.0, 0.5, 0.05, 0.03), PLUM, 'gloss', -0.06, 0.26, -0.29).print([0, 0, 768, 330], 0.94, 0.404, -0.06, 0.26, -0.3165, 0, Math.PI).print([0, 340, 1024, 150], 1.04, 0.152, -0.06, -0.1, -0.2815, 0, Math.PI); for (let i = 0; i < 4; i++) b.add(rbox(0.8, 0.035, 0.03, 0.01, 1), '#000000', 'neon', -0.06, -0.26 - i * 0.08, -0.282);
  for (const [x, y] of [[-0.94, 1], [0.82, 1], [-0.94, -1], [0.88, -1]]) for (const s of [-1, 1]) b.add(cyl(0.03, 0.02, 12), LILAC, 'steel', x, y, s * 0.304, HI); b.seal(body).castShadow = true;
  k.mesh(mergeGeometries([[-0.72, 0.62, 0.5, 0.3], [-0.38, 0.95, 0.2, 0.12], [0.02, 1.12, 0.0, -0.05], [0.4, 0.9, -0.2, 0.1], [0.72, 0.58, -0.5, 0.3]].map(([x = 0, h = 0.5, l = 0]) => shard(0.07 + h * 0.09, h, 5).rotateX(-0.75).rotateZ(l).translate(x, 1.08, -0.16))), cry, 0, 0, 0, body);

  // ---- the bolt that drives it, and the dark it burns in
  const BO = (/** @type {number} */ e) => poly([[-0.44 + e, 0.42 - e, 0.02], [0.34 - e, 0.42 - e, 0.02], [0.16, 0.15 - e * 0.4, 0.01], [0.78 - e * 2, 0.15 - e, 0.02], [0 + e, -0.55 + e * 2, 0.01], [0.07 - e, -0.14 + e, 0.01], [-0.52 + e, -0.14 + e, 0.02], [-0.33 + e, 0.1, 0.01], [-0.7 + e * 2, 0.1 + e * 0.4, 0.02]]);
  const bolt = k.group(0.16, 0.02, 0.24, body); k.mesh(slab(BO(0), 0.34, 0.09, 3, 4, 0), k.crystal('#7a35ff', { glow: 0.95 }), 0, 0, 0, bolt); k.mesh(mergeGeometries([slab(BO(0.17), 0.03, 0.01, 1, 4).translate(0, 0, 0.18), slab(BO(0.17), 0.03, 0.01, 1, 4).translate(0, 0, -0.18), slab(BO(0.02), 0.05, 0.01, 1, 4, 0.035)]), hot, 0, 0, 0, bolt).castShadow = false;

  // ---- below: the same slab broken off and falling to a point, held by the light between
  const drop = [[0, -1.38, 0.78, 0.38, 0.56, 0.12], [-0.04, -1.8, 0.52, 0.3, 0.44, -0.16]].map(([x = 0, y = 0, w = 1, h = 0.3, d = 0.4, r = 0]) => { const o = k.group(x, y, 0, body); o.rotation.y = r; k.mesh(slab(poly([[-w, h / 2, 0.05], [w, h / 2, 0.05], [w * 0.72, -h / 2, 0.05], [-w * 0.72, -h / 2, 0.05]]), d, 0.05, 2, 4), pearl, 0, 0, 0, o); const p = W.part(); p.add(rbox(w * 1.2, 0.03, d * 0.6, 0.01, 1), '#000000', 'neon', 0, h / 2 + 0.01, 0).add(rbox(w * 0.9, 0.03, d * 0.5, 0.01, 1), '#000000', 'neon', 0, -h / 2 - 0.01, 0).add(rbox(w * 0.9, h * 0.4, d * 1.04, 0.02), PLUM, 'gloss').seal(o); return o; });
  const tip = k.mesh(shard(0.3, 0.8, 6).rotateX(Math.PI), cry, 0, -2.02, 0, body);

  // ---- the arms: pauldron, forearm, hand, with nothing between them but light
  const plateOf = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ c, /** @type {number} */ e) => poly([[-w + c, -h + e, 0.03], [w - c, -h + e, 0.03], [w - e, -h + c, 0.03], [w - e, h - c, 0.03], [w - c, h - e, 0.03], [-w + c, h - e, 0.03], [-w + e, h - c, 0.03], [-w + e, -h + c, 0.03]]);
  const arms = [1, -1].map((s) => {
    const pad = k.group(s * 1.38, 0.92, 0, body), up = k.group(s * 1.42, 0.62, 0, body), low = k.group(0, -0.72, 0, up), hand = k.group(0, -0.84, 0, low);
    k.mesh(slab(plateOf(0.42, 0.34, 0.14, 0), 0.72, 0.07, 3, 4), pearl, 0, 0, 0, pad); { const p = W.part(); p.add(slab(plateOf(0.42, 0.34, 0.14, 0), 0.26, 0.012, 1, 4, 0.014), PLUM, 'gloss').add(slab(plateOf(0.42, 0.34, 0.14, 0), 0.03, 0.004, 1, 4, 0.022), '#000000', 'neon').add(slab(BO(0.0), 0.06, 0.012, 1, 2).scale(0.5, 0.5, 1), '#000000', 'neon', 0, 0.02, 0.36).add(slab(BO(0.0), 0.06, 0.012, 1, 2).scale(0.5, 0.5, 1), '#000000', 'neon', 0, 0.02, -0.36).add(cyl(0.2, 0.05, 6), '#000000', 'neon', 0, -0.35, 0).seal(pad); }
    k.mesh(mergeGeometries([0.34, 0.56, 0.4].map((h, i) => shard(0.06 + h * 0.09, h, 5).rotateZ(-s * (0.25 + i * 0.35)).translate(s * (-0.12 + i * 0.2), 0.3 - i * 0.05, 0))), cry, 0, 0, 0, pad);
    // the forearm is a slab stood on edge, wider at the wrist
    const F = (/** @type {number} */ e) => [[-0.26 + e, 0.36 - e, 0.05], [0.26 - e, 0.36 - e, 0.05], [0.37 - e, -0.28 + e, 0.05], [0.24 - e, -0.4 + e, 0.05], [-0.24 + e, -0.4 + e, 0.05], [-0.37 + e, -0.28 + e, 0.05]]; const fz = 0.29;
    k.mesh(slab(poly(F(0)), fz * 2, 0.07, 3, 4), pearl, 0, -0.32, 0, low); k.mesh(mergeGeometries([skin(poly(F(0.1)), fz + 0.003), skin(poly(flipX(F(0.1))), -fz - 0.003)]), live, 0, -0.32, 0, low).castShadow = false; { const p = W.part(); p.add(slab(poly(F(0)), 0.2, 0.012, 1, 4, 0.014), PLUM, 'gloss', 0, -0.32, 0).add(slab(poly(F(0)), 0.03, 0.004, 1, 4, 0.022), '#000000', 'neon', 0, -0.32, 0).add(cyl(0.17, 0.05, 6), '#000000', 'neon', 0, 0.05, 0).add(cyl(0.2, 0.05, 6), '#000000', 'neon', 0, -0.73, 0).seal(low); }
    const palm = /** @type {any[]} */ ([]), p = W.part(); if (s < 0) fist((q, part) => (part === 'palm' ? palm.push(q) : p.add(q, '#a99ae0', 'gloss')), { r: 0.07, w: 0.62, t: 0.19, s: 1, round: 0.05 });
    else { palm.push(rbox(0.58, 0.46, 0.26, 0.06).translate(0, -0.26, 0)); for (let i = 0; i < 4; i++) { let y = -0.5, z = 0, a = 0.16 + Math.abs(i - 1.4) * 0.05; const x = (i - 1.5) * 0.155, spread = (i - 1.5) * 0.1; for (let j = 0; j < 3; j++) { const L = 0.2 - j * 0.025; a += 0.3; p.add(rbox(0.135 - j * 0.012, L * 1.02, 0.17 - j * 0.02, 0.035, 1).rotateX(a).rotateZ(spread), '#a99ae0', 'gloss', x + spread * (0.12 + j * 0.2), y - (Math.cos(a) * L) / 2, z - (Math.sin(a) * L) / 2); y -= Math.cos(a) * L; z -= Math.sin(a) * L; } } for (let j = 0; j < 2; j++) p.add(rbox(0.15, 0.22, 0.17, 0.04, 1), '#a99ae0', 'gloss', -0.36 - j * 0.06, -0.26 - j * 0.17, -0.05 - j * 0.08, 0.3 + j * 0.3, 0, -0.5 + j * 0.35); }
    p.add(rbox(0.46, 0.05, 0.05, 0.02, 1), '#000000', 'neon', 0, -0.06, s < 0 ? 0.3 : 0.14); const m = mergeGeometries(palm); k.mesh(m, pearl, 0, 0, 0, hand); p.seal(hand); return { s, pad, up, low, hand };
  });

  // ---- the shields: six shaders in dark frames
  const N = 6, fr = W.part(); fr.add(slab(plateOf(0.5, 0.36, 0.11, 0), 0.09, 0.025, 2, 3), DEEP, 'gloss').add(slab(plateOf(0.5, 0.36, 0.11, 0), 0.02, 0.004, 1, 3, 0.012), '#000000', 'neon'); const many = (/** @type {any} */ geo, /** @type {any} */ m) => { const o = new THREE.InstancedMesh(geo, m, N); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
  const frames = many(fr.geo(), W.m), pane = (/** @type {number} */ z) => { const o = skin(plateOf(0.5, 0.36, 0.11, 0.045), z), p = o.attributes.position, u = o.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * (z < 0 ? -1 : 1) + 0.5, p.getY(i) / 0.72 + 0.5); o.deleteAttribute('aKind'); return o; }, scr = mergeGeometries([pane(0.0475), pane(-0.0475)]); scr.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array([1, 4, 3, 5, 2, 6]), 1)); const screens = many(scr, live); screens.castShadow = false;

  // ---- lightning: jagged runs from the heart to the frame, and across every gap in the arms
  const RUN = 7, ARCS = 9, zap = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), arcM, RUN * ARCS); zap.frustumCulled = false; g.add(zap); const ends = [[-0.3, 0.3, 0.2, -0.62, 0.62, 0.1], [0.5, 0.2, 0.2, 0.6, 0.6, 0.1], [0.1, -0.4, 0.2, 0.2, -0.7, 0.1], [-0.4, 0, 0.2, -0.64, -0.3, 0.1], [0, -1.02, 0, 0, -1.98, 0]];
  const o3 = new THREE.Object3D(), v3 = [0, 0, 0], r3 = [0, 0, 0];

  return { g, hover: 0.34, tick(t, a) {
    const c = a.charge, s = a.strike, h = a.hurt, go = Math.max(0, a.go), sh = Math.sin(t * 50) * h; uT.value = t + c * 0.6; uHot.value = c * 0.9 + s * 0.8 - h * 0.18; const flick = h > 0.02 && Math.sin(t * 70) > 0 ? 0.3 : 1; W.m.emissiveIntensity = (1 + Math.sin(t * 2) * 0.12 + c * 0.7 + s * 0.6) * flick; hot.emissiveIntensity = (1.5 + Math.sin(t * 5) * 0.2 + c * 1.1 + s) * flick; cry.emissiveIntensity = 0.45 + c * 0.9 + s * 0.6;
    body.position.set(sh * 0.05, 2.0 + Math.sin(t * 1.3) * 0.05 + c * 0.1 - s * 0.05 + h * 0.06, s * 0.42 - c * 0.2 - h * 0.22); body.rotation.set(0.1 + Math.sin(t * 0.9) * 0.02 - c * 0.14 + s * 0.26 - h * 0.34 + go * 0.4, 0.2 + Math.sin(t * 0.6) * 0.05 * (1 - c) - c * 0.55 + s * 0.8, -0.07 + sh * 0.05); body.updateMatrix(); eyes.scale.y = Math.sin(t * 1.7) > 0.985 || h > 0.3 ? 0.15 : 1 + c * 0.25;
    bolt.rotation.y = Math.sin(t * 1.1) * 0.35 * (1 - c) + c * c * 6.283; bolt.position.y = 0.02 + Math.sin(t * 1.9 + 1) * 0.03; bolt.scale.setScalar(1 + c * 0.16 + s * 0.12 - h * 0.12); drop.forEach((o, i) => { o.position.y = [-1.38, -1.8][i] + Math.sin(t * 1.6 - i) * 0.03 - c * 0.05 * (i + 1); o.position.z = -(go * 0.35 + s * 0.12) * (i + 1); o.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.22 + c * (i ? -1.2 : 1.2); }); tip.position.set(0, -2.02 + Math.sin(t * 1.6 - 2) * 0.03 - c * 0.12, -(go * 0.35 + s * 0.12) * 3); tip.rotation.y = t * 0.7;
    for (const m of arms) {
      const L = m.s > 0; m.pad.position.set(m.s * (1.38 + c * 0.05), 0.9 + Math.sin(t * 1.5 + m.s) * 0.03 + (L ? 0 : c * 0.1), 0); m.pad.rotation.set(L ? 0 : -s * 0.4 + c * 0.3, 0, -m.s * (0.16 + Math.sin(t * 1.1) * 0.02) - m.s * c * 0.1);
      if (!L) { blend(v3, a, [-2.2, 0.36, 0.5], [-1.9, 0.8, -0.62], [-0.55, 0.12, 2.05], [-1.95, 0.5, 0.2]); blend(r3, a, [-2.5, 0.2, 0.25], [-2.4, 0.1, 0], [-1.57, -0.1, 0], [-1.0, 0, -0.6]); } else { blend(v3, a, [1.72, -0.75, 0.62], [1.05, 0.05, 1.12], [1.95, -0.35, -0.6], [2.1, 0.2, 0.1]); blend(r3, a, [-0.9, -0.45, 0.2], [-2.2, -0.5, 0.1], [0.3, 0, 0.4], [-0.6, 0, 0.8]); }
      v3[1] = (v3[1] ?? 0) + Math.sin(t * 1.5 + m.s * 1.3) * 0.045; v3[2] = (v3[2] ?? 0) - go * 0.55; reach(m.up, m.low, 0.72, 0.84, v3, [m.s * 0.8, -0.7, -0.6], m.hand, r3);
    }
    for (let i = 0; i < N; i++) { const w = t * 0.42 + (i / N) * TAU + c * 1.2, f = Math.cos(w), r = 2.05 - c * 0.25 + s * 0.5 + h * 0.3; o3.position.set(Math.sin(w) * r, 1.75 + Math.sin(t * 0.9 + i * 2.1) * 0.12 + ((i % 3) - 1) * 0.42 - Math.max(0, f) * 0.95, f * r * 0.92 + (s - c) * 0.2); o3.rotation.set(((i % 3) - 1) * -0.16, w + sh * 0.4, Math.sin(t + i) * 0.06); o3.scale.setScalar(0.92 + c * 0.1); o3.updateMatrix(); frames.setMatrixAt(i, o3.matrix); screens.setMatrixAt(i, o3.matrix); }
    frames.instanceMatrix.needsUpdate = screens.instanceMatrix.needsUpdate = true;
    // a new shape for each run fourteen times a second
    g.updateMatrixWorld(); const beat = Math.floor(t * 14); M.copy(g.matrixWorld).invert();
    for (let n = 0; n < ARCS; n++) {
      if (n < 5) { const e = ends[n] ?? []; P0.set(e[0] ?? 0, e[1] ?? 0, e[2] ?? 0).applyMatrix4(body.matrix); P1.set(e[3] ?? 0, e[4] ?? 0, e[5] ?? 0).applyMatrix4(body.matrix); } else { const m = arms[(n - 5) >> 1]; if (n % 2) { P0.set(0, -0.36, 0); m?.pad.localToWorld(P0); P1.set(0, 0.06, 0); m?.low.localToWorld(P1); } else { P0.set(0, -0.74, 0); m?.low.localToWorld(P0); P1.set(0, -0.04, 0.05); m?.hand.localToWorld(P1); } P0.applyMatrix4(M); P1.applyMatrix4(M); }
      const on = hash(beat * 3.1 + n * 7) > (n > 3 ? -0.42 : -0.1 - c * 0.35 - s * 0.3), L = P0.distanceTo(P1), j = Math.min(0.12, L * 0.24) * (1 + c); A.copy(P0);
      for (let i = 0; i < RUN; i++) { B.lerpVectors(P0, P1, (i + 1) / RUN); if (i < RUN - 1) { B.x += hash(beat + n * 31 + i * 5) * j * 2; B.y += hash(beat + n * 17 + i * 9) * j * 2; B.z += hash(beat + n * 13 + i * 3) * j * 2; } D.subVectors(B, A); const l = D.length() || 0.001; Q.setFromUnitVectors(UP, D.multiplyScalar(1 / l)); const r = on ? 0.011 + c * 0.006 : 0.0001; zap.setMatrixAt(n * RUN + i, o3.matrix.compose(A.lerp(B, 0.5), Q, S.set(r, l * 1.04, r))); A.copy(B); }
    } zap.instanceMatrix.needsUpdate = true;
  } };
}
