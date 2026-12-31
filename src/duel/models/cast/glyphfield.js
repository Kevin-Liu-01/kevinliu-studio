// The mark of pearl with a bolt hung in it: its faces are live shaders, so are the tiles that orbit it, and it floats
// over a drum that spells its name and shows the code of what you see
import { THREE, TAU, FACE, rbox, cyl, ball, tor, lathe, poly, slab, mergeGeometries } from '../kit.js';

const MONO = '"Katagami Mono", ui-monospace, Menlo, monospace';
/** Solids of one finish, each in its own colour, joined into one mesh. `shade(x, y, z)` darkens or heats a corner. */
const bin = (k, shade = /** @type {(x: number, y: number, z: number) => number} */ (() => 1)) => {
  const l = /** @type {any[]} */ ([]), C = new THREE.Color();
  const add = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo; if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); C.set(c);
    const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const s = shade(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = C.r * s; a[i * 3 + 1] = C.g * s; a[i * 3 + 2] = C.b * s; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); l.push(g); return add;
  };
  add.geo = () => mergeGeometries(l); add.into = (m, parent, x = 0, y = 0, z = 0) => k.mesh(mergeGeometries(l), m, x, y, z, parent);
  return add;
};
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

/** A painted texture that a material's key names by id: left alone, the key would hold the whole picture as text. */
const tex = (k, w, h, draw) => Object.assign(k.tex(w, h, draw), { toJSON: undefined });

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), uT = { value: 0 }, uHot = { value: 0 }, VC = { vertexColors: true };
  const live = k.mat('#ffffff', { rough: 0.22, coat: 1 }), old = live.onBeforeCompile;
  live.onBeforeCompile = (sh) => {
    old(sh); Object.assign(sh.uniforms, { uT, uHot });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; varying vec2 vU; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv; vKind = aKind;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `${SHADERS}\nvoid main() {`).replace('#include <color_fragment>', '#include <color_fragment>\nvec3 pic = live(vU, vKind); diffuseColor.rgb = pic*.75;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += pic*((vKind < .5 ? .2 : .5) + uHot*.75);');
  };
  const pearl = k.mat('#e9e2f7', { rough: 0.14, metal: 0.35, coat: 1, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520 }), plum = k.mat('#2b1766', { rough: 0.2, coat: 1, metal: 0.2 }), neon = k.lit('#8f62ff', 1.6), matte = k.mat('#ffffff', { ...VC, rough: 0.5 }), metal = k.mat('#ffffff', { ...VC, rough: 0.25, metal: 0.85 });

  // ---------------------------------------------------------------- the mark
  const BR = (e, r) => poly([[-1.02 + e, -1.08 + e, r], [0.96 - e, -1.08 + e, r], [0.96 - e, -0.36 - e, r], [0.52 + e, -0.36 - e, r], [0.52 + e, -0.66 - e, r * 0.6], [-0.58 - e, -0.66 - e, r * 0.6], [-0.58 - e, 0.66 + e, r * 0.6], [0.48 + e, 0.66 + e, r * 0.6], [0.48 + e, 0.38 + e, r], [0.9 - e, 0.38 + e, r], [0.9 - e, 1.08 - e, r], [-1.02 + e, 1.08 - e, r]]);
  const body = k.group(0, 1.62, 0, g); k.mesh(slab(BR(0, 0.085), 0.56, 0.055, 4, 5), pearl, 0, 0, 0, body);
  const foil = (z) => { const o = slab(BR(0.085, 0.03), 0.024, 0.008, 2, 4), p = o.attributes.position, u = o.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.5 + 0.5, p.getY(i) * 0.5 + 0.5); return o.translate(0, 0, z); }; k.mesh(mergeGeometries([foil(0.284), foil(-0.284)]), live, 0, 0, 0, body);
  // a plum belt let into its edge, a line of light in the belt
  k.mesh(slab(BR(0, 0.05), 0.24, 0.012, 1, 5, 0.008), plum, 0, 0, 0, body); const seam = mergeGeometries([slab(BR(0, 0.05), 0.03, 0.004, 1, 5, 0.02)]); const line = k.mesh(seam, neon, 0, 0, 0, body); line.castShadow = false;
  const pins = bin(k); for (const [x, y] of [[-0.94, 1], [0.82, 1], [-0.94, -1], [0.88, -1], [0.82, 0.46], [0.88, -0.44]]) for (const s of [-1, 1]) pins(cyl(0.028, 0.016, 14), '#cfc8e6', x, y, s * 0.302, Math.PI / 2)(rbox(0.036, 0.006, 0.006, 0.001, 1), '#3b2b70', x, y, s * 0.311, 0, 0, x + y); for (let i = 0; i < 7; i++) pins(rbox(0.1, 0.012, 0.13, 0.004, 1), '#120a33', -1.0, -0.36 + i * 0.12, 0, 0, 0, Math.PI / 2); pins.into(metal, body);
  const BO = (e) => poly([[-0.44 + e, 0.42 - e, 0.02], [0.34 - e, 0.42 - e, 0.02], [0.16, 0.15 - e * 0.4, 0.01], [0.78 - e * 2, 0.15 - e, 0.02], [0 + e, -0.55 + e * 2, 0.01], [0.07 - e, -0.14 + e, 0.01], [-0.52 + e, -0.14 + e, 0.02], [-0.33 + e, 0.1, 0.01], [-0.7 + e * 2, 0.1 + e * 0.4, 0.02]]);
  const bolt = k.group(0.2, 0.02, 0.16, body), hot = k.mat('#8a63ff', { rough: 0.12, metal: 0.35, coat: 1, glow: 0.3, emissive: '#7a4dff' }); k.mesh(slab(BO(0), 0.3, 0.045, 4, 5, 0), pearl, 0, 0, 0, bolt); k.mesh(mergeGeometries([-1, 1].map((s) => slab(BO(0.05), 0.02, 0.006, 2, 4).translate(0, 0, s * 0.153))), hot, 0, 0, 0, bolt);

  // ---------------------------------------------------------------- the drum
  const drum = k.group(0, 0, 0, g), D = bin(k), E = bin(k); D(lathe([[0, 0], [0.98, 0], [1.02, 0.03], [1.02, 0.07], [0.95, 0.09], [0.95, 0.29], [1.02, 0.31], [1.02, 0.34], [0.96, 0.37], [0.74, 0.38], [0.7, 0.34], [0, 0.34]], 64), '#1b1238')(lathe([[0.68, 0.34], [0.62, 0.36], [0.3, 0.36], [0.26, 0.4], [0, 0.4]], 48), '#33256b');
  for (const [r, y] of [[1.022, 0.05], [1.022, 0.325]]) E(tor(r, 0.01, 72), '#d9cffa', 0, y, 0, Math.PI / 2); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; E(rbox(0.03, i % 6 ? 0.008 : 0.014, i % 6 ? 0.05 : 0.09, 0.003, 1), i % 6 ? '#8f86b8' : '#ffffff', Math.sin(a) * 0.86, 0.379, Math.cos(a) * 0.86, 0, a); } for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; E(cyl(0.05, 0.02, 14), '#b9b2d8', Math.sin(a) * 0.86, 0.378, Math.cos(a) * 0.86); }
  const halo = k.mesh(tor(0.71, 0.017, 64).rotateX(Math.PI / 2), neon, 0, 0.372, 0, drum); halo.castShadow = false;
  const band = tex(k, 2048, 128, (c, w, h) => { c.fillStyle = '#0d0724'; c.fillRect(0, 0, w, h); c.font = `800 92px ${MONO}`; c.textBaseline = 'middle'; const s = 'GLYPHFIELD·'; c.save(); c.scale(0.5, 1); for (let i = 0; i < 66; i++) { c.fillStyle = Math.floor(i / 11) % 3 === 1 ? '#7dffd0' : '#a78bff'; c.fillText(s[i % 11], 4 + i * ((w * 2) / 66), h / 2 + 6); } c.restore(); c.fillStyle = 'rgba(13,7,36,.55)'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 2, h); });
  const text = k.mesh(new THREE.CylinderGeometry(0.956, 0.956, 0.185, 64, 1, true), k.mat('#ffffff', { map: band, emissiveMap: band, emissive: '#ffffff', glow: 1.15, rough: 0.35 }), 0, 0.19, 0, drum); text.castShadow = false;
  // its console: the state as code, and three controls that move with it
  const desk = k.group(0, 0.27, 1.17, drum); desk.rotation.x = -0.62; D.into(matte, drum); const K = bin(k); K(rbox(1.16, 0.5, 0.07, 0.035, 3), '#241a4a')(rbox(1.2, 0.05, 0.1, 0.02, 2), '#3a2c78', 0, -0.245, 0.01)(rbox(0.5, 0.2, 0.3, 0.03, 2), '#1b1238', 0, 0, -0.17); K.into(matte, desk);
  const code = tex(k, 768, 330, (c, w, h) => { c.fillStyle = '#0f0a26'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1440'; c.fillRect(0, 0, w, 44); c.fillStyle = '#a78bff'; c.font = `700 24px ${FACE}`; c.fillText('Source', 18, 31); c.fillStyle = '#6f62a6'; c.fillText('Design', 116, 31); const T = [['{', ''], ['  "shader": ', '"foil"'], ['  "scale": ', '1.5'], ['  "speed": ', '0.6'], ['  "dots": ', '42'], ['}', '']]; c.font = `600 34px ${MONO}`; T.forEach(([a, b], i) => { c.fillStyle = '#4a3f7a'; c.fillText(String(i + 1), 18, 88 + i * 42); c.fillStyle = '#cfc6ff'; c.fillText(a, 56, 88 + i * 42); c.fillStyle = '#7dffd0'; c.fillText(b, 56 + c.measureText(a).width, 88 + i * 42); }); c.fillStyle = 'rgba(167,139,255,.18)'; c.fillRect(44, 142, 420, 40); ['Scale', 'Speed', 'Dots'].forEach((q, i) => { c.fillStyle = '#8c80c4'; c.font = `600 22px ${FACE}`; c.fillText(q, 500, 88 + i * 84); c.fillStyle = '#31265f'; c.fillRect(500, 104 + i * 84, 236, 10); }); });
  const cp = k.panel(1.06, 0.4, code, { emissiveMap: code, emissive: '#ffffff', glow: 0.7, rough: 0.3 }); cp.position.set(0, 0.022, 0.0365); desk.add(cp); const knobs = [0, 1, 2].map((i) => k.mesh(ball(0.026, 14).scale(1, 1, 0.6), hot, 0.3, 0.09 - i * 0.102, 0.045, desk));
  // behind: sockets, a fan of vents, a cable to the ground
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * 0.07; E(rbox(0.02, 0.05, 0.09, 0.006, 1), '#0c0720', Math.sin(a) * 1.0, 0.343, Math.cos(a) * 1.0, 0, a); } for (const x of [-0.24, 0.24]) E(cyl(0.05, 0.06, 18), '#b9b2d8', x, 0.05, -1.01, Math.PI / 2)(cyl(0.03, 0.066, 14), '#0c0720', x, 0.05, -1.012, Math.PI / 2); E.into(metal, drum);

  // ---------------------------------------------------------------- the tiles, six shaders in dark frames
  const N = 6, many = (geo, m) => { const o = new THREE.InstancedMesh(geo, m, N); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
  const fr = bin(k); fr(rbox(0.74, 0.5, 0.06, 0.03, 3), '#17102f')(rbox(0.1, 0.012, 0.064, 0.004, 1), '#a78bff', -0.27, 0.224, 0)(rbox(0.012, 0.3, 0.066, 0.004, 1), '#d9cffa', 0.361, 0, 0); for (const s of [-1, 1]) fr(cyl(0.012, 0.066, 8), '#d9cffa', 0.33 * s, -0.222, 0, Math.PI / 2);
  const frames = many(fr.geo(), matte), scr = mergeGeometries([new THREE.PlaneGeometry(0.66, 0.41).translate(0, 0, 0.0315), new THREE.PlaneGeometry(0.66, 0.41).rotateY(Math.PI).translate(0, 0, -0.0315)]); scr.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array([1, 4, 3, 5, 2, 6]), 1)); const screens = many(scr, live); screens.castShadow = false;
  const HOME = [[-1.12, 2.52, -0.46], [-1.4, 1.74, -0.1], [-1.14, 0.96, 0.24], [1.12, 2.48, -0.46], [1.38, 1.7, -0.1], [1.14, 0.92, 0.24]];
  const q = new THREE.Object3D();
  return { g, tick(t, a) {
    const c = a.charge, s = a.strike, h = a.hurt; uT.value = t + c * 0.6; uHot.value = c * 0.9 + s * 0.8 - h * 0.18; const flick = h > 0.02 && Math.sin(t * 70) > 0 ? 0.25 : 1; neon.color.setRGB(0.56, 0.38, 1).multiplyScalar((1.5 + Math.sin(t * 2) * 0.25 + c * 2.6 + s * 2) * flick);
    body.position.set(Math.sin(t * 50) * h * 0.05, 1.62 + Math.sin(t * 1.3) * 0.035 + c * 0.06, s * 0.2 - c * 0.12); body.rotation.set(Math.sin(t * 0.9) * 0.03 + h * 0.16 - s * 0.1, Math.sin(t * 0.7) * 0.2 * (1 - c), Math.sin(t * 38) * h * 0.05);
    bolt.rotation.set(0, Math.sin(t * 1.1) * 0.45 * (1 - c) + c * c * 9.42, Math.sin(t * 2.3) * 0.04); bolt.position.set(0.2, 0.02 + Math.sin(t * 1.9 + 1) * 0.03, 0.16 + s * 1.15 - c * 0.1); bolt.scale.setScalar(1 + c * 0.2 + s * 0.18 - h * 0.12); hot.emissiveIntensity = (0.4 + c * 2.4 + s * 2 + Math.max(0, Math.sin(t * 3)) * 0.15) * flick;
    text.rotation.y = -t * 0.3 - c * 1.6; halo.scale.setScalar(1 + c * 0.05); for (let i = 0; i < 3; i++) knobs[i].position.x = 0.17 + (0.5 + 0.45 * Math.sin(t * (0.7 + i * 0.25) + i * 2 + c * 3)) * 0.31;
    for (let i = 0; i < N; i++) {
      const p = HOME[i], sd = Math.sign(p[0]), w = t * 0.9 + i * 1.7, o = c * (1 - s); q.position.set(p[0] * (1 - o * 0.12) + sd * s * 0.12 + Math.sin(t * 35 + i) * h * 0.08, p[1] + Math.sin(w) * 0.05 + (1.7 - p[1]) * o * 0.12, p[2] + Math.cos(w * 0.8) * 0.05 + o * 0.35 + s * 0.6);
      q.rotation.set((p[1] - 1.7) * 0.28 + Math.sin(w * 0.7) * 0.06, -sd * (0.42 + o * 0.35) + Math.sin(w * 0.6) * 0.1, Math.sin(w * 0.9) * 0.05 + sd * h * 0.5); q.scale.setScalar(1 + o * 0.1); q.updateMatrix(); frames.setMatrixAt(i, q.matrix); screens.setMatrixAt(i, q.matrix);
    } frames.instanceMatrix.needsUpdate = screens.instanceMatrix.needsUpdate = true;
  } };
}
