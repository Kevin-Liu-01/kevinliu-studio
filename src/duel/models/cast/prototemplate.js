// The eclipse in its instrument: a black sphere ringed with light, eight printed blades round it like an iris, and the woven mark in front as its eye
import { THREE, TAU, FACE, rbox, cyl, ball, rod, lathe, mergeGeometries } from '../kit.js';
import { OUT, NOISE } from '../../gfx.js';

const NAVY = '#0c1130', STEEL = '#c9d2e6', GLYPHS = 'Aあ文한कعЯñ語ชßçอ字말अبД', Q0 = new THREE.Vector3();
const C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
/** A solid put in place and coloured at its corners: darker underneath, paler by `edge` where a box is worn. */
function paint(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, edge = 0.14) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.normal, c = new Float32Array(n.count * 3), box = geo.type === 'RoundedBoxGeometry'; C.set(color);
  for (let i = 0; i < n.count; i++) { const e = box ? edge * Math.min(1, Math.max(0, (0.985 - Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i)))) * 5)) : 0; c[i * 3] = C.r + (1 - C.r) * e; c[i * 3 + 1] = C.g + (1 - C.g) * e; c[i * 3 + 2] = C.b + (1 - C.b) * e; }
  g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(1)));
  for (let i = 0; i < n.count; i++) { const d = 1 - 0.32 * Math.max(0, -n.getY(i)); c[i * 3] *= d; c[i * 3 + 1] *= d; c[i * 3 + 2] *= d; }
  return g.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
/** A ring, with fewer sides the thinner it is. */
const tor = (r, t, n = 48, arc = TAU) => new THREE.TorusGeometry(r, t, t > 0.03 ? 12 : 7, n, arc);
/** Solids gathered by surface, then fused: one mesh a surface. */
const works = (k) => { const bins = new Map(); return { put(m, color, geo, ...at) { if (!bins.has(m)) bins.set(m, []); bins.get(m).push(paint(geo, color, ...at)); }, seal(parent) { for (const [m, gs] of bins) k.mesh(mergeGeometries(gs), m, 0, 0, 0, parent); bins.clear(); } }; };

/** A plate with two faces and an edge from a middle surface `f(u, v, out)`; `u` runs 0..1, `v` -1..1. The faces take the
 * whole of cell `id` and `id + 2` of the pattern (`uv.x` is the cell and how far along it). */
function plate(f, n, m, th, id) {
  const pos = [], uv = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), P0 = [], N0 = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = (j / m) * 2 - 1, e = 0.002; f(u, v, a); f(u + e, v, b); f(u, v + e, c); b.sub(a); c.sub(a); P0.push(a.x, a.y, a.z); b.cross(c).normalize(); N0.push(b.x, b.y, b.z); }
  const at = (i, j, s, cell) => { const q = (i * (m + 1) + j) * 3; pos.push(P0[q] + N0[q] * s * th, P0[q + 1] + N0[q + 1] * s * th, P0[q + 2] + N0[q + 2] * s * th); uv.push(cell + 0.004 + (i / n) * 0.992, j / m); };
  const four = (p, q, r, s, flip) => { for (const [i, j, d, l] of flip ? [p, r, q, p, s, r] : [p, q, r, p, r, s]) at(i, j, d, l); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const s of [1, -1]) { const l = s > 0 ? id : (id + 2) % 4; four([i, j, s, l], [i + 1, j, s, l], [i + 1, j + 1, s, l], [i, j + 1, s, l], s < 0); }
  for (let i = 0; i < n; i++) { four([i, 0, -1, 4], [i + 1, 0, -1, 4], [i + 1, 0, 1, 4], [i, 0, 1, 4], false); four([i, m, -1, 4], [i + 1, m, -1, 4], [i + 1, m, 1, 4], [i, m, 1, 4], true); }
  for (let j = 0; j < m; j++) four([n, j, -1, 4], [n, j + 1, -1, 4], [n, j + 1, 1, 4], [n, j, 1, 4], false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), W = works(k), V = { vertexColors: true }, CY = 1.62;
  const lac = k.mat('#ffffff', { ...V, rough: 0.24, coat: 1 }), steel = k.mat('#ffffff', { ...V, rough: 0.18, metal: 0.95 }), glow = k.lit('#ffffff', 1.35, V);
  const u = { uT: { value: 0 }, uC: { value: 0 }, uGone: k.u.uGone };

  // the stand: a turned foot with an engraved ring, and a fork that carries the outer ring
  W.put(lac, NAVY, lathe([[0, 0], [0.86, 0], [0.9, 0.03], [0.9, 0.09], [0.84, 0.13], [0.66, 0.15], [0.62, 0.17], [0.62, 0.2], [0.42, 0.24], [0.2, 0.3], [0.13, 0.4], [0, 0.4]], 72)); W.put(steel, STEEL, tor(0.875, 0.014, 72).rotateX(Math.PI / 2), 0, 0.115, 0); W.put(steel, '#e9c987', tor(0.625, 0.012, 64).rotateX(Math.PI / 2), 0, 0.2, 0);
  for (let i = 0; i < 60; i++) { const q = (i / 60) * TAU, l = i % 5 ? 0.05 : 0.1; W.put(i % 5 ? steel : glow, i % 5 ? '#8f9ab8' : ['#7fe9ff', '#ffe08a', '#ff9ad8', '#a9b4ff'][(i / 5) % 4], rbox(0.008, 0.01, l, 0.003, 1), Math.sin(q) * 0.755, 0.144, Math.cos(q) * 0.755, 0.12, q); }
  W.put(steel, STEEL, cyl(0.1, 0.16, 28, 0.075), 0, 0.42, 0); for (const y of [0.36, 0.42, 0.48]) W.put(lac, NAVY, tor(0.1, 0.012, 24).rotateX(Math.PI / 2), 0, y, 0); W.put(lac, NAVY, tor(1.12, 0.062, 60, Math.PI).rotateZ(Math.PI), 0, CY, 0); W.put(steel, '#e9c987', tor(1.12, 0.016, 60, Math.PI).rotateZ(Math.PI), 0, CY, 0.058); W.put(steel, '#e9c987', tor(1.12, 0.016, 60, Math.PI).rotateZ(Math.PI), 0, CY, -0.058); for (let i = 1; i < 12; i++) { const q = Math.PI + (i / 12) * Math.PI; W.put(steel, STEEL, cyl(0.02, 0.15, 10).rotateX(Math.PI / 2), Math.cos(q) * 1.12, CY + Math.sin(q) * 1.12, 0); }
  for (const s of [-1, 1]) { W.put(steel, STEEL, cyl(0.105, 0.13, 28).rotateZ(Math.PI / 2), s * 1.12, CY, 0); W.put(lac, NAVY, cyl(0.075, 0.16, 6).rotateZ(Math.PI / 2), s * 1.12, CY, 0); W.put(glow, '#7fe9ff', cyl(0.03, 0.17, 16).rotateZ(Math.PI / 2), s * 1.12, CY, 0); } W.seal(g);

  // the eclipse
  const c = k.group(0, CY, 0, g), core = k.mesh(ball(0.6, 64), k.mat('#020205', { rough: 0.22, coat: 0.12, specularIntensity: 0.2 }), 0, 0, 0, c);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); mv.xy += position.xy; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uT, uC, uGone; varying vec2 vP; ${NOISE}
      void main(){ float r = length(vP), a = atan(vP.y, vP.x), n = fbm(vec2(cos(a), sin(a))*2.2 + uT*.25 + r*.8), e = r - .615;
        vec3 hue = .55 + .45*cos(6.2831*(vec3(0., .33, .67) + a/6.2831*2. + n*.7 + r*.5 - uT*.06));
        float rim = exp(-pow(abs(e - .01)*26., 1.5)), cor = exp(-max(e, 0.)*(8. - uC*1.6))*(.35 + n*.9), ray = pow(max(0., vn(vec2(a*7., uT*.4))*.6 + vn(vec2(a*17. + 3., uT*.7))*.5), 3.)*exp(-max(e, 0.)*3.4);
        float al = clamp(rim + cor*.62 + ray*.5*(1. + uC*.6), 0., 1.)*smoothstep(1.66, 1.1, r)*step(.55, r)*(1. - uGone);
        vec3 col = mix(hue*1.05, vec3(1.45), clamp(rim*.85, 0., 1.)) + hue*ray*(.4 + uC*.7); gl_FragColor = vec4(col, al); ${OUT} }` }));
  halo.renderOrder = 3; c.add(halo);

  // two rings on their own axes, the inner one cut with ticks
  const ringA = k.group(0, 0, 0, c), ringB = k.group(0, 0, 0, c); W.put(steel, STEEL, lathe([[0.98, -0.03], [1.03, -0.03], [1.04, 0], [1.03, 0.03], [0.98, 0.03], [0.97, 0], [0.98, -0.03]], 96)); for (let i = 0; i < 72; i++) { const q = (i / 72) * TAU; W.put(lac, i % 6 ? NAVY : '#ffd27a', rbox(i % 6 ? 0.006 : 0.012, 0.064, 0.012, 0.002, 1), Math.sin(q) * 1.036, 0, Math.cos(q) * 1.036, 0, q); } for (const s of [-1, 1]) W.put(steel, '#e9c987', ball(0.045, 14), s * 1.01, 0, 0); W.seal(ringA);
  const irid = k.alive(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, metalness: 0.55, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, clearcoat: 1 })); k.mesh(tor(0.86, 0.022, 110), irid, 0, 0, 0, ringB); W.put(steel, '#e9c987', ball(0.05, 16), 0.86, 0, 0); W.put(glow, '#ffffff', ball(0.03, 12), -0.86, 0, 0); W.seal(ringB);

  // the blades: ruled lines that bend, dots that breathe, glyphs that fall, a burst; all drawn by the surface itself
  // each script brings a font of its own, so its letters are drawn one a frame rather than all at once
  const type = k.tex(768, 384, (q) => { q.fillStyle = '#000'; q.fillRect(0, 0, 768, 384); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `700 88px ${FACE}`; }), pen = type.image.getContext('2d'); let drawn = 0;
  const page = k.mat('#ffffff', { name: 'page', rough: 0.45, coat: 0.35 }); page.map = type; { const live = page.onBeforeCompile; page.onBeforeCompile = (sh, r) => { live(sh, r); sh.uniforms.uT = u.uT; sh.uniforms.uC = u.uC; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT, uC; vec3 gHot;').replace('#include <map_fragment>', `
      { float id = floor(vMapUv.x); vec2 q = vec2(fract(vMapUv.x), vMapUv.y), w = vec2(q.x*2.6, (q.y - .5)*1.); vec3 navy = vec3(.012, .02, .085), ivory = vec3(.9, .86, .74), blue = vec3(.1, .22, .95), c = navy; gHot = vec3(0.);
        if (id < .5) { float d = length((w - vec2(1.15 + sin(uT*.3)*.3, 0.))*vec2(1., 1.5)); float y = w.y*13. + 3.2*exp(-d*d*3.4)*sign(w.y + .001)*(1. + uC*.6) + sin(w.x*2. + uT*.5)*.35; float l = abs(fract(y) - .5), f = fwidth(y); c = mix(navy, ivory, smoothstep(.13 - f, .13 + f, l)); c = mix(vec3(.0), c, smoothstep(.1, .16, d)); }
        else if (id < 1.5) { vec2 cell = w*21., i = floor(cell), f = abs(fract(cell) - .5); float n = fbm(i*.11 + vec2(uT*.22, -uT*.1)); float s = clamp((n - .3)*1.5 + uC*.12, .04, .5), aa = fwidth(cell.x)*.8; float m = 1. - smoothstep(s - aa, s + aa, max(f.x, f.y)); vec3 b = mix(blue, vec3(.5, .68, 1.), smoothstep(.45, .8, n)); c = mix(navy, b, m); gHot = b*m*smoothstep(.5, .85, n)*(.35 + uC*1.2); }
        else if (id < 2.5) { vec2 cell = vec2(w.x*7., w.y*7.); float col = floor(cell.x), sp = .35 + h21(vec2(col, 3.))*.7; cell.y += uT*sp*(1. + uC*2.); vec2 i = vec2(col, floor(cell.y)), f = fract(cell); float pick = floor(h21(i + floor(uT*.35 + h21(i)*4.))*18.); vec2 gq = (vec2(mod(pick, 6.), 2. - floor(pick/6.)) + f*.92 + .04)/vec2(6., 3.); float ink = texture2D(map, gq).r, fade = .25 + .75*h21(i + 7.); c = mix(ivory, navy, ink*fade); gHot = vec3(0.); }
        else if (id < 3.5) { vec2 p = (w - vec2(1.3, 0.))*vec2(1., 1.3); float r = length(p), a = atan(p.y, p.x), n = 44.; float ray = floor((a/6.2831 + .5)*n), z = log(max(r, .02))*5.5 - uT*(.5 + uC*2.) + h21(vec2(ray, 1.))*3.; float on = step(.45, h21(vec2(ray, floor(z)))), e = abs(fract((a/6.2831 + .5)*n) - .5), l = abs(fract(z) - .5); float m = on*(1. - smoothstep(.2, .34, e))*(1. - smoothstep(.28, .4, l)); c = mix(navy, vec3(.75, .84, 1.), m); gHot = vec3(.4, .6, 1.)*m*exp(-r*3.)*(.6 + uC*2.); }
        else c = vec3(.8, .84, .95);
        float edge = min(min(q.y, 1. - q.y)*1.4, min(q.x + .02, 1. - q.x)*2.6), fe = fwidth(edge); if (id < 3.5) { float k = smoothstep(.055 - fe, .055 + fe, edge); c = mix(vec3(.02, .03, .1), c, k); gHot *= k; }
        diffuseColor.rgb = c; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gHot;'); }; }
  const cut = Array.from({ length: 4 }, (_, i) => plate((s, v, p) => { const q = s * 1.15, r = 0.84 + s * 0.62 + s * s * 0.1, w = 0.11 + 0.27 * Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.82)) ** 0.8, x = Math.cos(q + v * 0.12) * (r + v * w * 0.92), y = Math.sin(q + v * 0.12) * (r + v * w * 0.92); p.set(x, y, -0.3 + 0.26 * s * s - v * 0.13 * (1 - s * 0.5) + 0.05 * v * v); }, 26, 5, 0.014, i)), blades = Array.from({ length: 8 }, (_, i) => { const o = k.group(0, 0, 0, c); k.mesh(cut[i % 4], page, 0, 0, 0, o); return o; });
  const hub = k.group(0, 0, -0.3, c); W.put(steel, STEEL, tor(0.76, 0.03, 72)); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU + 0.05; W.put(steel, '#e9c987', cyl(0.05, 0.09, 18).rotateX(Math.PI / 2), Math.cos(q) * 0.8, Math.sin(q) * 0.8, 0); W.put(lac, NAVY, cyl(0.02, 0.1, 6).rotateX(Math.PI / 2), Math.cos(q) * 0.8, Math.sin(q) * 0.8, 0); W.put(steel, STEEL, rod([Math.cos(q) * 0.76, Math.sin(q) * 0.76, 0], [Math.cos(q) * 0.5, Math.sin(q) * 0.5, -0.12], 0.014, 8)); } W.put(lac, NAVY, lathe([[0, 0.2], [0.3, 0.17], [0.5, 0.08], [0.54, 0.04], [0.54, 0], [0, 0]], 48).rotateX(-Math.PI / 2)); W.put(steel, '#e9c987', tor(0.4, 0.012, 48), 0, 0, -0.142); W.put(glow, '#7fe9ff', tor(0.24, 0.014, 40), 0, 0, -0.187); W.seal(hub);

  // the mark: four bars woven over and under, an inlay of light down each, a square of colour in the middle that looks about
  const mark = k.group(0, 0, 0.86, c), LEN = 1.72, GAP = 0.31, hue = (f) => { C.setHSL((0.5 + f * 0.62) % 1, 0.95, 0.62); return `#${C.getHexString()}`; };
  const bars = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([s, h]) => { const o = k.group(0, 0, 0, mark); W.put(lac, NAVY, rbox(0.19, LEN, 0.12, 0.035, 3), 0, 0, 0, 0, 0, 0, 0.12); W.put(steel, STEEL, rbox(0.202, LEN - 0.1, 0.05, 0.02, 2), 0, 0, 0); for (let i = 0; i < 22; i++) { const y = ((i + 0.5) / 22 - 0.5) * (LEN - 0.16), over = Math.abs(Math.abs(y) - GAP) < 0.09 && (y > 0) !== ((s > 0) !== (h > 0)); if (over) continue; W.put(glow, hue(i / 22 + h * 0.3 + s * 0.12), rbox(0.04, (LEN - 0.16) / 22 + 0.002, 0.012, 0.003, 1), 0, y, 0.062); W.put(glow, hue(i / 22 + h * 0.3), rbox(0.03, (LEN - 0.16) / 22 + 0.002, 0.012, 0.003, 1), 0, y, -0.062); } for (const y of [-1, 1]) W.put(steel, '#e9c987', cyl(0.024, 0.135, 12).rotateX(Math.PI / 2), 0, y * (LEN / 2 - 0.05), 0); W.seal(o); o.rotation.z = h ? Math.PI / 2 : 0; return [o, s, h]; });
  for (const [x, y] of [[-1, -1], [1, 1]]) W.put(lac, NAVY, rbox(0.225, 0.225, 0.1, 0.03, 2), x * GAP, y * GAP, 0.045, 0, 0, 0, 0.14); for (const [x, y] of [[-1, 1], [1, -1]]) W.put(lac, NAVY, rbox(0.225, 0.225, 0.1, 0.03, 2), x * GAP, y * GAP, -0.045, 0, 0, 0, 0.14); W.seal(mark);
  const lens = k.mat('#ffffff', { name: 'lens', rough: 0.12, coat: 1 }); lens.map = type; { const live = lens.onBeforeCompile; lens.onBeforeCompile = (sh, r) => { live(sh, r); sh.uniforms.uT = u.uT; sh.uniforms.uC = u.uC; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT, uC; vec3 gHot;').replace('#include <map_fragment>', `{ vec2 q = vMapUv - .5; float f = q.x*.7 - q.y*.75 + .5 + (fbm(q*2. + uT*.15) - .5)*.35; vec3 a = vec3(.03, .2, .95), b = vec3(.05, .8, .85), d = vec3(.98, .82, .2), e = vec3(1., .3, .12); vec3 c = mix(mix(a, b, smoothstep(.1, .42, f)), mix(d, e, smoothstep(.62, .95, f)), smoothstep(.4, .68, f)); vec2 g2 = abs(fract(vMapUv*22.) - .5); c *= .82 + .18*step(max(g2.x, g2.y), .36); gHot = c*(.45 + uC*.7); diffuseColor.rgb = c*.7; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gHot;'); }; }
  const eye = k.group(0, 0, 0, mark), pane = k.mesh(new THREE.BoxGeometry(0.45, 0.45, 0.05), lens, 0, 0, -0.01, eye); pane.castShadow = false; W.put(steel, STEEL, rbox(0.49, 0.49, 0.03, 0.015, 1), 0, 0, -0.02); W.seal(eye); const pupil = k.group(0, 0, 0.022, eye); W.put(lac, '#05060c', cyl(0.098, 0.016, 36).rotateX(Math.PI / 2)); W.put(glow, '#ffffff', tor(0.1, 0.0085, 40), 0, 0, 0.006); W.put(glow, '#ffffff', ball(0.017, 10), 0.036, 0.04, 0.01); W.seal(pupil);

  // square dots falling into it, a flat disc of them
  const DOTS = 84, disc = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), k.lit('#ffffff', 1.25), DOTS), seed = Array.from({ length: DOTS }, (_, i) => [((i * 0.618034) % 1) * TAU, (i * 0.381966) % 1, 0.4 + ((i * 7) % 10) / 12]); disc.castShadow = false; disc.frustumCulled = false; for (let i = 0; i < DOTS; i++) disc.setColorAt(i, C.set(['#9ad8ff', '#ffffff', '#6f8dff', '#ffd98a', '#ffb3e0'][i % 5])); c.add(disc);
  let spin = 0, run = 0, last = 0;
  return { g, tick(t, a) {
    if (drawn < 18) { pen.fillText(GLYPHS[drawn], (drawn % 6) * 128 + 64, ((drawn / 6) | 0) * 128 + 70); drawn++; if (drawn % 6 === 0) type.needsUpdate = true; }
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; const pw = a.charge + a.strike * 1.5; u.uT.value = t; u.uC.value = pw * (1 - a.hurt * 0.6) - a.hurt * 0.4; spin += dt * (0.14 + a.charge * 1.8 + a.strike * 4); run += dt * (0.5 + a.charge * 2.4 + a.strike * 2); const shake = Math.sin(t * 58) * a.hurt;
    c.position.set(shake * 0.05, CY + Math.sin(t * 1.1) * 0.015, 0); g.rotation.z = shake * 0.02; core.scale.setScalar(1 - a.charge * 0.1 + a.strike * 0.1);
    ringA.rotation.set(Math.PI / 2 - 0.25 + Math.sin(t * 0.5) * 0.3 + a.charge * 1.2, 0, spin * 0.8); ringA.rotation.order = 'ZXY'; ringB.rotation.set(spin * 1.7 + 0.9, spin * 0.9, 0);
    // the iris opens as it winds up and snaps out when it lets go
    const wide = 0.5 + 0.5 * Math.sin(t * 0.9), open = a.charge * 0.34 - a.strike * 0.3; for (let i = 0; i < 8; i++) { const o = blades[i], q = (i / 8) * TAU + spin * 0.35; o.rotation.set(0, 0, q - open * 0.9 + shake * 0.08 * (i % 2 ? 1 : -1)); const s = 1 + wide * 0.018 - a.charge * 0.1 + a.strike * 0.16; o.scale.set(s, s, 1 + a.charge * 0.6 - a.strike * 0.3); o.position.z = a.strike * 0.22 - a.charge * 0.08; } hub.rotation.z = spin * 0.35;
    // the mark leans to where it looks; its bars slide apart to charge
    const gx = Math.sin(t * 0.6), gy = Math.sin(t * 0.83 + 1); mark.rotation.set(-gy * 0.09 * (1 - a.charge), gx * 0.16 * (1 - a.charge), -0.12 + Math.sin(t * 0.7) * 0.03 + a.charge * 0.9 - a.strike * 0.4 + shake * 0.15); mark.position.set(0, 0, 0.86 + a.strike * 0.42 - a.charge * 0.06); const d = GAP + a.charge * 0.05 + a.strike * 0.1; for (const [o, s, h] of bars) o.position.set(h ? 0 : s * d, h ? s * d : 0, h ? -0.012 : 0.012);
    pupil.position.x = gx * 0.07 * (1 - a.charge); pupil.position.y = gy * 0.05 * (1 - a.charge); pupil.scale.setScalar(1 + a.charge * 0.35 - a.strike * 0.3 - a.hurt * 0.4); eye.scale.set(1 + a.strike * 0.35, (Math.sin(t * 1.47) > 0.987 ? 0.1 : 1) * (1 - a.hurt * 0.6) * (1 + a.strike * 0.35), 1);
    for (let i = 0; i < DOTS; i++) { const [q0, f0, sp] = seed[i], f = (f0 + run * 0.06 * sp) % 1, r = 1.5 - f * 0.86, q = q0 + run * sp * (0.7 + f * 1.4), s = Math.min(1, f * 6, (1 - f) * 5) * (0.55 + (i % 4) * 0.2) * (1 + pw * 0.4); Q0.set(Math.cos(q) * r, Math.sin(q * 2 + i) * 0.025, Math.sin(q) * r); P.set(Q0.x, Q0.y + Q0.z * -0.26 + Q0.x * 0.12, Q0.z); disc.setMatrixAt(i, M.compose(P, Q.setFromEuler(E.set(0, -q, 0)), S.setScalar(s))); } disc.instanceMatrix.needsUpdate = true;
  } };
}
