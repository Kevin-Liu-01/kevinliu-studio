// the coast: a stand cut from basalt, a sea at dusk, and a chart you can ride: cable cars run up its line, tower by
// tower, to a lighthouse built of three drums. The bars behind the crowd rise and fall with the noise.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, NOISE, OUT } from '../gfx.js';
import { U, clock, D, pol, patch, screen, POLAR, parts, panels, band, wedge, picture, people, flashes, flags, lights, ring } from '../stadium.js';
import { TAU, noise, sm, C, rng, paint, flat, scatter } from '../land.js';

// ---------------------------------------------------------------- the place
const MINT = '#3ef0a8', CREAM = '#ffe9c9', CORAL = '#ff7a59';
/** @type {any} */
export default {
  name: 'Column Coast',
  sky: { top: '#0f3157', mid: '#4a9fa8', low: '#ffcf9e', cloud: 0.52, cloudC: '#ffd2b0', cloudS: '#4b7f90', stars: 0.5 }, sun: { at: [-7, 10, 6], sky: [-0.12, -0.05, -0.99], c: '#ffe6c4', k: 2.8 }, hemi: ['#a9e0dc', '#3b5a60', 1.15], fog: ['#c4bfa6', 34, 190], exp: 1.02, env: 0.6,
  ground: { a: '#3f585e', b: '#5f7d80', c: '#15262c', dirt: '#8fa3a0', line: '#c9ffe8', tile: 1, worn: 0, spark: 0.8 }, land: { hills: 0, rough: 0, near: 9, sink: -4 },
  air: { n: 60, color: '#eafff6', size: 0.035, drift: [0.7, 0.2], rise: 0.05 }, glow: [0.5, 1.08],
  build: coast,
};

function coast(add, tick) {
  clock(tick);
  // the stand: hexagons of basalt in steps, open behind the rival, where the sea and the lighthouse are
  const w = 0.66 * Math.sqrt(3), cells = [], seats = [], R = rng(5), shirts = ['#2a4a54', '#3f7f78', '#cfe0d4', '#2b9a74', '#35647c', '#c9674e', '#d3a552', '#1c3038'];
  const open = (az) => sm(3 * D, 7 * D, az) * (1 - sm(43 * D, 47 * D, az));
  for (let j = -22; j < 7; j++) for (let i = -20; i < 21; i++) {
    const x = (i + (j & 1) / 2) * w, z = j * 0.99, r = Math.hypot(x, z), az = Math.atan2(x, -z); if (r < 7.55 || r > 20.5 || z > 6) continue;
    const row = Math.floor((r - 9.1) / 1.35), gap = open(az), n = noise(i * 1.7, j * 2.3), side = Math.abs(az) > 112 * D; let h;
    if (r < 9.1) h = r > 8.5 ? 0 : 0.06 + n * 0.16; else if (side) h = 0.9 - (r - 9) * 0.22 + n * 0.8; else if (gap > 0.5) h = 0.24 - row * 0.3 + n * 0.25; else if (row > 5) h = 3.4 + n * 0.7; else { h = 0.85 + row * 0.5; for (let k = 0; k < 3; k++) { const q = k * 2.1 + n * 6; seats.push([x + Math.cos(q) * 0.3, h, z + Math.sin(q) * 0.3, az, shirts[Math.floor(R() * 8)]]); } }
    if (h > -0.9) cells.push([x, z, h]);
  }
  const hex = (r = 0.66) => new THREE.CylinderGeometry(r, r, 1, 6).rotateY(Math.PI / 6).translate(0, 0.5, 0);
  add(scatter(paint(hex(), '#1d3037', '#6f8e8d'), flat({ roughness: 0.62 }), cells.length, (i) => { const c = cells[i]; return c ? { x: c[0], z: c[1], y: -1.6, ry: 0, s: V(0.985, c[2] + 1.6, 0.985) } : null; }, { tint: 0.34, shadow: false }));
  add(people(seats, { s: 0.9 }), flashes(seats));

  // the bars behind the crowd: a chart that plays the noise
  const bars = []; for (let k = 0; k < 2; k++) for (let a = 50; a < 112; a += 3.6) for (const s of [-1, 1]) { const [x, z] = pol(s * (a + k * 1.8) * D, 21.6 + k * 1.3); if (z < 6 && Math.abs(a - 64) > 12) bars.push([x, z, 4 + k * 1.8 + noise(a * 0.21, k + s) * 4.6]); }
  add(scatter(hex(0.6), patch(new THREE.MeshStandardMaterial({ color: '#21414a', roughness: 0.5 }), 'databars', {
    vp: 'varying float vH;', v: 'vH = position.y; float f = instanceMatrix[3].x*.31 + instanceMatrix[3].z*.23; transformed.y *= .62 + .3*sin(uT*.8 + f*2.) + uCheer*.3*sin(uT*7. + f*9.);',
    fp: 'varying float vH;', glow: 'float e = smoothstep(.93, .95, vH) + .35*step(.5, fract(vH*11.))*vH*vH; totalEmissiveRadiance += vec3(.1, .92, .56)*e*(1. + uCheer);',
  }), bars.length, (i) => { const b = bars[i]; return b ? { x: b[0], z: b[1], y: -1, ry: 0, s: V(1, b[2] + 1, 1) } : null; }, { shadow: false }));

  // the ring round the court is a dial: ticks, and arcs that fill with the noise
  add(new THREE.Mesh(ring(6.0, 12.4), screen('datadial', `${POLAR} float f = abs(fract(a/3. + .5) - .5)*3., g = abs(fract(a/30. + .5) - .5)*30.;
    float tk = (1. - smoothstep(.12, .12 + w, f))*step(6.08, r)*step(r, 6.28) + (1. - smoothstep(.25, .25 + w, g))*step(6.08, r)*step(r, 6.48);
    float n = floor((r - 6.6)/.22), lane = step(0., n)*step(n, 2.)*step(.05, fract((r - 6.6)/.22))*step(fract((r - 6.6)/.22), .8), s = mod(a + n*70. + uT*(4. - n*3.), 360.), fill = 70. + n*50. + uCheer*150. + 26.*sin(uT*.7 + n*2.);
    float on = step(s, fill)*step(.18, fract(s/6.)); c = mix(vec3(.24, .94, .66), vec3(1., .9, .72), n*.5)*1.1; al = clamp(tk*.75 + lane*(on*.8 + .1), 0., 1.);
    // in front, where a phone sees more floor, the dial opens into bars
    if (r > 7.6) { float k = floor(a/4.), wr = fwidth(r), h = .5 + 3.6*vn(vec2(k*.55, uT*.3)) + uCheer*.6*max(sin(k*1.7 + uT*8.), 0.), b = step(.2, fract(a/4.))*step(r, 7.9 + h)*step(7.9, r), gl = 1. - smoothstep(.012, .012 + wr, abs(fract((r - 7.9)/1.1 + .5) - .5)*1.1); c = vec3(.3, .95, .7); al = max(b*(.1 + .3*smoothstep(7.9, 12., r)), gl*.22)*smoothstep(.1, .5, -cos(a*.01745))*smoothstep(12.4, 11., r); }`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));

  // words that run along the front of the stand
  const say = picture(4096, 64, (g, W, H) => { g.fillStyle = '#071a1c'; g.fillRect(0, 0, W, H); g.font = '700 40px "Katagami Round", "Helvetica Neue", Arial, sans-serif'; g.textBaseline = 'middle'; const S = ['Sandbox Arena', 'Loop', 'Mailroom', 'Kevin Wiki', 'Elo', 'Relay', 'Podium', 'CoTFly', 'Princeton TD', 'Sevenfold']; S.forEach((s, i) => { const x = i * (W / S.length) + 24; g.fillStyle = MINT; for (let b = 0; b < 5; b++) { const h = 10 + noise(i * 3, b * 1.7) * 34; g.fillRect(x + b * 11, 52 - h, 8, h); } g.fillStyle = '#d9fff0'; g.fillText(s, x + 74, H / 2 + 2); }); });
  const run = new THREE.MeshBasicMaterial({ map: say });
  add(new THREE.Mesh(mergeGeometries([paint(wedge(8.62, 8.8, 0, 0.98, -112 * D, 3 * D, 50), '#1b3036', '#48666a'), paint(wedge(8.62, 8.8, 0, 0.98, 47 * D, 112 * D, 30), '#1b3036', '#48666a')]), flat()));
  add(new THREE.Mesh(mergeGeometries([band(8.6, 0.42, 0.86, -112 * D, 3 * D, 60, 28), band(8.6, 0.42, 0.86, 47 * D, 112 * D, 40, 28)]), run));
  tick(() => { say.offset.x = U.uT.value * 0.012; });

  steel(add); chart(add, tick, hex); water(add); boats(add, tick);
}
function steel(add) {
  const P = parts(), L = parts(), dark = '#16272d';
  // light masts, their lamps turned to the court
  for (const [a, r, h] of [[-19, 20.4, 7.6], [-50, 21, 9.5], [-88, 20.5, 9.5], [54, 20.5, 9], [92, 20.5, 9]]) {
    const [x, z] = pol(a * D, r); P.truss([x, 0, z], [x, h, z], 0.55, '#33535a', 9);
    const f = (g) => g.rotateX(0.34).rotateY(-a * D).translate(x, h + 0.7, z); P.add(f(new RoundedBoxGeometry(3.2, 1.7, 0.3, 2, 0.1)), dark);
    for (let i = 0; i < 8; i++) L.add(f(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12).rotateX(Math.PI / 2).translate(-1.14 + (i % 4) * 0.76, i < 4 ? 0.38 : -0.38, 0.19)), '#fff3dc');
  }
  // flags along the back of the stand, and one tall banner each side of the way out to the sea
  const cloth = []; for (let a = -108; a < 110; a += 7.4) { if (a > -2 && a < 52) continue; const [x, z] = pol(a * D, 18.3), y = 3.9; P.bar([x, y - 0.4, z], [x, y + 2.7, z], 0.08, '#cfe0d4', 6); cloth.push([x, y + 2.25, z, 0.25, [MINT, CREAM, '#1d5a56', CORAL][Math.abs(Math.round(a / 7.4)) % 4], 0.9]); }
  add(flags(cloth));
  // two boards that chart the bout as it goes
  const boards = [[-23, -11.5, 10.4, 5.8, 7.2], [21.5, -9.5, 8.6, 4.8, 6.6]].map(([x, z, w, h, y], k) => {
    const ry = Math.atan2(-x, -z), c = Math.cos(ry), s = Math.sin(ry), on = (u, d) => [x + c * u + s * d, z - s * u + c * d];
    P.add(new RoundedBoxGeometry(w + 0.5, h + 0.5, 0.5, 2, 0.16).rotateY(ry).translate(x, y, z), dark, '#2a474e');
    for (const u of [-w * 0.36, w * 0.36]) { const [a, b] = on(u, -0.6); P.truss([a, -1, b], [a, y + h / 2 + 0.9, b], 0.6, '#33535a', 9); }
    const [fx, fz] = on(0, 0.27); return { w, h, x: fx, y, z: fz, ry, k };
  });
  add(panels(boards, screen('databoard', `vec2 p = vUv; float T = uT*.3 + vK*7.; c = vec3(.012, .05, .058)*(1. + p.y); vec2 q = (p - vec2(.05, .1))/vec2(.9, .68);
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { c += .05*step(.94, fract(q.y*5.)); float x = q.x*24., i = floor(x), H = .1 + .62*vn(vec2(i*.31 + vK*5., T)) + uCheer*.24*max(sin(i*1.3 + uT*9.), 0.);
      float b = step(.16, fract(x))*step(fract(x), .84)*step(q.y, H); c = mix(c, mix(vec3(.02, .3, .24), vec3(.2, .95, .62), q.y/H), b);
      float e = .02, y = .34 + .5*vn(vec2(q.x*4. + T*2., 9. + vK)), y2 = .34 + .5*vn(vec2((q.x + e)*4. + T*2., 9. + vK)), l = abs(q.y - y)/sqrt(1. + pow((y2 - y)/e*.6, 2.)); c = mix(c, vec3(1.5, .72, .42), smoothstep(.016, .008, l)); c += vec3(1.5, .8, .5)*smoothstep(.05, .0, length((q - vec2(.93, .34 + .5*vn(vec2(3.72 + T*2., 9. + vK))))*vec2(1.7, 1.)))*.9; }
    for (int i = 0; i < 4; i++) { float f = float(i); c = mix(c, i == int(mod(uT*.25, 4.)) ? vec3(.24, .95, .66) : vec3(.12, .28, .29), bx(p*vec2(1.8, 1.), vec2(.24 + f*.3, .9), vec2(.12, .032), .03)); }`)));
  // the pier behind the rival, with lamps along it
  const a = V(8.4, 0, -8.6), d = V(5.5, 0, -10.5), at = (f, o) => { const n = V(d.z, 0, -d.x).normalize(); return [a.x + d.x * f + n.x * o, a.z + d.z * f + n.z * o]; }, turn = Math.atan2(d.x, d.z);
  for (let i = 0; i < 26; i++) { const [x, z] = at(i / 26, 0); P.box(x, 0.16, z, 1.9, 0.09, 0.38, i % 3 ? '#6b5a4a' : '#7d6b58', undefined, turn); }
  for (let i = 0; i < 5; i++) for (const s of [-0.95, 0.95]) { const [x, z] = at(i / 4.2, s), h = i % 2 ? 0.75 : 1.75; P.bar([x, -1.5, z], [x, h, z], 0.14, '#2b3a3c', 7); if (!(i % 2)) L.add(new THREE.SphereGeometry(0.15, 10, 8).translate(x, h + 0.1, z), CREAM); }
  add(P.mesh(flat({ roughness: 0.6 })), L.mesh(lights(2.2)));
}

function chart(add, tick, hex) {
  const P = parts(), L = parts(), O = V(9.5, 0, -46);
  // the lighthouse: three drums on a stack of basalt, a gallery, a lamp
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.12, h = Math.max(0.4, 2.7 - r * 0.24 + noise(i, 4) * 0.8); P.add(hex(0.74).scale(1, h + 1.5, 1).translate(O.x + Math.cos(a) * r, -1.5, O.z + Math.sin(a) * r), '#17282e', '#5c7a7a'); }
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48).translate(O.x, 0, O.z), leds = [];
  for (let i = 0; i < 3; i++) {
    const y = 1.9 + i * 2.75; P.add(lathe([[4.6, y], [5.1, y + 0.12], [5.2, y + 0.3], [5.2, y + 0.5], [5.05, y + 0.52], [5.05, y + 1.7], [5.2, y + 1.72], [5.2, y + 2.1], [5.1, y + 2.28], [4.6, y + 2.4], [0.1, y + 2.4]]), '#dbe9df', '#f6fff6'); P.add(lathe([[4.5, y + 2.3], [4.5, y + 2.85]]), '#14363a');
    const g = new THREE.CylinderGeometry(5.09, 5.09, 1.1, 56, 1, true).translate(O.x, y + 1.11, O.z); g.setAttribute('k', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i), 1)); leds.push(g);
  }
  const top = 10.0; P.add(lathe([[0.1, top - 0.1], [2.5, top], [2.5, top + 0.16], [1.5, top + 0.18], [1.3, top + 0.5], [1.3, top + 0.5]]), '#2c4d52'); for (let i = 0; i < 16; i++) { const [x, z] = pol((i / 16) * TAU, 2.4); P.bar([O.x + x, top, O.z + z], [O.x + x, top + 0.75, O.z + z], 0.06, '#dbe9df'); }
  P.add(new THREE.TorusGeometry(2.4, 0.045, 5, 40).rotateX(Math.PI / 2).translate(O.x, top + 0.75, O.z), '#dbe9df').add(lathe([[1.55, top + 1.75], [1.6, top + 1.9], [0.9, top + 2.5], [0.12, top + 2.75], [0.08, top + 3.6], [0, top + 3.6]]), CORAL);
  L.add(new THREE.CylinderGeometry(1.05, 1.05, 1.3, 20).translate(O.x, top + 1.1, O.z), '#fff0c8');
  add(new THREE.Mesh(mergeGeometries(leds), screen('datadrum', `vec2 g = vec2(vUv.x*84., vUv.y*4.); vec2 id = floor(g), f = fract(g); float on = step(.42, h21(vec2(mod(id.x + floor(uT*(1.5 + h21(vec2(id.y, vK))*3.))*(mod(id.y, 2.) < .5 ? 1. : -1.), 84.), id.y + vK*9.)));
    float b = step(.12, f.x)*step(f.x, .88)*step(.2, f.y)*step(f.y, .8); c = mix(vec3(.02, .1, .1), mix(vec3(.05, .42, .32), vec3(.32, 1.25, .84), on), b); c *= 1. + uCheer*.3;`)));
  // the beam goes round
  const beam = new THREE.ConeGeometry(4.6, 46, 24, 1, true).translate(0, -23, 0).rotateZ(Math.PI / 2 + 0.03), ray = new THREE.Mesh(mergeGeometries([beam, beam.clone().rotateY(Math.PI)]), patch(new THREE.MeshBasicMaterial({ color: '#fff0cf', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), 'databeam', { vp: 'varying float vL;', v: 'vL = length(position.xz)/46.;', fp: 'varying float vL;', map: 'diffuseColor.a = .2*pow(max(1. - vL, 0.), 1.8);' }));
  ray.position.set(O.x, top + 1.1, O.z); add(ray); tick(() => { ray.rotation.y = U.uT.value * 0.42; });

  // the towers either side, each a bar, and the line over their tops
  const line = [[-44, 8.4], [-37.5, 9.6], [-31, 8.8], [-24.5, 10.4], [-18, 9.4], [-11.5, 11.2], [-4.5, 10.2], [2, 11.9], [O.x, 13.7], [18, 11.4], [25, 12.2], [32, 9.6], [39, 10.6], [47, 8.6]].map(([x, y], i) => V(x, y - 0.5, O.z - 2 + Math.abs(i - 8) ** 1.6 * 0.5)); if (line[8]) line[8].z = O.z;
  for (const [i, p] of line.entries()) {
    if (i !== 8) for (let k = 0; k < 7; k++) { const a = k * 1.047, r = k ? 1.16 : 0, h = k ? p.y - 1.4 - noise(i * 3, k * 2) * 3.4 : p.y - 0.55; P.add(hex(0.67).scale(1, h + 2, 1).translate(p.x + Math.sin(a) * r, -2, p.z + Math.cos(a) * r), '#17282e', k ? '#5f7f80' : '#7fa09c'); if (k) L.add(hex(0.6).scale(1, 0.07, 1).translate(p.x + Math.sin(a) * r, h + 0.01, p.z + Math.cos(a) * r), '#12845c'); }
    L.add(new THREE.SphereGeometry(0.42, 14, 10).translate(p.x, p.y, p.z), MINT); const n = line[i + 1]; if (n) L.bar([p.x, p.y, p.z], [n.x, n.y, n.z], 0.13, MINT, 5);
  }
  add(P.mesh(flat({ roughness: 0.6 })), L.mesh(lights(1.5)));
  // cars that ride the line
  const car = mergeGeometries([paint(new RoundedBoxGeometry(1.7, 1.0, 1.0, 2, 0.22).translate(0, -1.5, 0), '#ffffff'), paint(new THREE.BoxGeometry(1.74, 0.42, 1.04).translate(0, -1.38, 0), '#173a40'), paint(new THREE.BoxGeometry(0.07, 1.1, 0.07).translate(0, -0.5, 0), '#33535a'), paint(new THREE.BoxGeometry(0.7, 0.12, 0.16), '#33535a')]);
  const n = 11, cars = new THREE.InstancedMesh(car, flat({ roughness: 0.45 }), n), d = new THREE.Object3D(), len = line.length - 1; cars.frustumCulled = false; for (let i = 0; i < n; i++) cars.setColorAt(i, C([CORAL, '#ffffff', '#ffc94d', '#8ff0cd'][i % 4] ?? '#ffffff')); add(cars);
  tick(() => { for (let i = 0; i < n; i++) { const f = (U.uT.value * 0.055 + (i * len) / n) % len, k = Math.floor(f), a = line[k], b = line[k + 1]; if (!a || !b) continue; d.position.lerpVectors(a, b, f - k); d.position.z += 0.35; d.rotation.z = Math.sin(U.uT.value * 1.1 + i * 2) * 0.05; d.updateMatrix(); cars.setMatrixAt(i, d.matrix); } cars.instanceMatrix.needsUpdate = true; });
}

function water(add) {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U, uSun: { value: V(0.05, 0.12, -0.99).normalize() }, uDeep: { value: C('#0c4354') }, uShal: { value: C('#3aa79c') }, uSky: { value: C('#ffd4a6') } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>\nuniform float uT; uniform vec3 uSun, uDeep, uShal, uSky; varying vec3 vW; ${NOISE}
      float wv(vec2 p){ return fbm(p*.32 + uT*vec2(.12, .07)) + .45*fbm(p*1.1 - uT*vec2(.16, -.1)); }
      void main(){ vec2 q = vW.xz; float e = .12; float h = wv(q); vec3 n = normalize(vec3(h - wv(q + vec2(e, 0.)), e*(2.2 + length(q)*.03), h - wv(q + vec2(0., e)))); vec3 v = normalize(cameraPosition - vW);
        float f = pow(clamp(1. - dot(n, v), 0., 1.), 4.); vec3 c = mix(mix(uDeep, uShal, smoothstep(.45, .95, h)), uSky, clamp(f, 0., 1.)*.8);
        c += vec3(1., .8, .55)*pow(max(dot(reflect(-v, n), uSun), 0.), 60.)*.7; float r = length(q), foam = smoothstep(.93, 1.02, h + .2*sin(r*1.1 - uT*1.2)*smoothstep(40., 19., r)); c = mix(c, vec3(.96, .98, .94), foam*.75);
        gl_FragColor = vec4(c, 1.); ${OUT}\n#include <fog_fragment>\n }`,
  }));
  sea.position.y = -1.0; add(sea);
  // a cliff to the left with water coming off it
  const P = parts(), X = -36, Z = -31, dx = 0.76, dz = 0.65;
  for (let j = -8; j < 9; j++) for (let i = -10; i < 11; i++) {
    const x = (i + (j & 1) / 2) * 1.9, z = j * 1.65, f = x * dx + z * dz, s = x * dz - z * dx, n = noise(i * 1.3, j * 1.9); if (Math.hypot(f, s * 0.8) > 11.5) continue;
    const bed = Math.abs(s) < 2.1, edge = sm(14, 5, Math.abs(s)), h = Math.max(0.2, (f < 1.5 ? 13.4 : f < 6 ? 7.6 : 0.5) * edge + (bed ? -0.8 : n * 3.4 + 0.4) * edge); P.add(new THREE.CylinderGeometry(1.1, 1.1, h + 2, 6).rotateY(Math.PI / 6).translate(X + x, h / 2 - 1, Z + z), '#1a2c33', '#6d8c8b');
    if (!bed && h > 4 && n > 0.45) P.add(new THREE.CylinderGeometry(1.0, 1.12, 0.3, 6).rotateY(Math.PI / 6).translate(X + x, h + 0.12, Z + z), '#2f7a5c', '#5fae86');
  }
  const falls = [[2.7, 12.7, 6.2], [7.2, 6.9, 7.6]].map(([f, y, h], k) => ({ w: 4.4 - k * 0.3, h, x: X + dx * f, y: y - h / 2, z: Z + dz * f, ry: Math.atan2(dx, dz), k }));
  // headlands a long way off
  for (const [x, z, n, s] of [[-96, -128, 16, 9], [74, -150, 15, 10], [118, -96, 13, 9]]) for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * s * 0.9, h = 15 * (1.15 - r / (Math.sqrt(n) * s)) * (0.6 + noise(i * 1.7, s) * 0.8); P.add(new THREE.CylinderGeometry(s * 0.72, s * 0.8, h + 2, 6).translate(x + Math.cos(a) * r * 1.8, h / 2 - 1, z + Math.sin(a) * r), '#38565c', '#7f9a94'); }
  add(P.mesh(flat({ roughness: 0.75 })), panels(falls, screen('datafall', 'float s = fbm(vec2(vUv.x*9., vUv.y*2. + uT*1.5)), t = fbm(vec2(vUv.x*26., vUv.y*3. + uT*2.6)); c = mix(vec3(.45, .78, .78), vec3(1., 1., .96), smoothstep(.3, .7, s*.6 + t*.5)); al = smoothstep(0., .14, vUv.x)*smoothstep(1., .86, vUv.x)*(.62 + t*.6)*smoothstep(0., .06, vUv.y);', { transparent: true, depthWrite: false })));
}

function boats(add, tick) {
  // ships with their stacks, buoys that nod, gulls
  const P = parts(), hull = new THREE.Shape([[-4.6, 0.9], [-4.2, -0.6], [3.9, -0.6], [5.4, 1.25], [4.2, 1.1]].map(([x, y]) => new THREE.Vector2(x, y))), R = rng(9), box = ['#ff7a59', '#2fd394', '#ffc94d', '#46b7ff', '#f4f0e4'];
  P.add(new THREE.ExtrudeGeometry(hull, { depth: 1.8, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 1 }).translate(0, 0, -0.9), '#b8442f', '#22383f').box(-3.6, 1.9, 0, 1.2, 2.1, 1.6, '#f4f0e4').box(-3.6, 2.6, 0, 1.3, 0.4, 1.7, '#173a40').bar([-3.6, 2.9, 0], [-3.6, 4.1, 0], 0.09, '#33535a');
  for (let i = 0; i < 6; i++) for (let k = 0; k < 1 + Math.floor(R() * 3); k++) for (const z of [-0.48, 0.48]) P.box(-2.3 + i * 1.12, 1.38 + k * 0.62, z, 1.04, 0.57, 0.88, box[Math.floor(R() * 5)]);
  const ship = P.mesh(flat({ roughness: 0.6 })), n = 4, ships = new THREE.InstancedMesh(ship.geometry, ship.material, n), d = new THREE.Object3D(), way = [[-34, 0.55, 1, 0], [-58, -0.7, 1.5, 40], [-60, -0.7, 1.4, 95], [-78, 0.5, 1.9, 60]]; ships.frustumCulled = false; add(ships);
  tick(() => { const t = U.uT.value; way.forEach(([z, v, s, o], i) => { const x = ((((o + t * v + 24) % 130) + 130) % 130) - 60; d.position.set(x, -0.75 + Math.sin(t * 0.7 + i) * 0.08, z); d.rotation.set(Math.sin(t * 0.6 + i) * 0.02, v < 0 ? Math.PI : 0, Math.sin(t * 0.5 + i * 2) * 0.015); d.scale.setScalar(s); d.updateMatrix(); ships.setMatrixAt(i, d.matrix); }); ships.instanceMatrix.needsUpdate = true; });
  const bird = new THREE.BufferGeometry(); bird.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.2, 0.55, 0.06, -0.02, 0.55, 0.06, -0.02, 0, 0, 0.2, 1.15, 0, -0.18, 0, 0, 0.2, 0, 0, -0.16, -0.55, 0.06, -0.02, 0, 0, 0.2, -0.55, 0.06, -0.02, -1.15, 0, -0.18], 3)); bird.computeVertexNormals();
  const gulls = new THREE.InstancedMesh(bird, patch(new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, emissive: '#8fb0b0', emissiveIntensity: 0.4 }), 'gulls', { vp: 'attribute float s;', v: `float x = abs(position.x); transformed.y += sin(uT*(5. + s*2.) + s*40.)*x*.42*(.4 + .6*sin(uT*.5 + s*9.)); float a = uT*(.12 + s*.1) + s*6.283; transformed = transformed*(.6 + s*.4); transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*(transformed.xz + vec2(9. + s*8., 0.));` }), 14), sv = new Float32Array(14), m = new THREE.Matrix4();
  for (let i = 0; i < 14; i++) { sv[i] = R(); gulls.setMatrixAt(i, m.makeTranslation(-18 + R() * 40, 7 + R() * 7, -26 - R() * 22)); }
  bird.setAttribute('s', new THREE.InstancedBufferAttribute(sv, 1)); gulls.frustumCulled = false; add(gulls);
}
