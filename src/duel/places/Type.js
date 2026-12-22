// the dunes: a type foundry at the edge of the desert. The stand is a printer's case, a person to every box; a capital
// and a small a are going up behind the rival, held by their lines and handles; a train sets words as it goes by and a
// press rolls a paper ribbon round the whole ground.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V } from '../gfx.js';
import { TAU, noise, C, rng, paint, flat, heightAt, scatter, rock, around } from '../land.js';
import { U, D, POLAR, clock, pol, patch, screen, parts, panels, band, wedge, ring, picture, people, flashes, flags } from '../stadium.js';

const INK = '#1b2233', RED = '#d8432b', PAPER = '#fff3d9', BLUE = '#2c62e8', WOOD = '#4c3226', OAK = '#a07a58', FACE = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';
/** @type {any} */
export default {
  name: 'The Letter Dunes',
  sky: { top: '#2f83b4', mid: '#9ccfd0', low: '#ffe3b0', cloud: 0.36, cloudC: '#fffaf0', cloudS: '#d9c0a0' }, sun: { at: [9, 8.5, 6], sky: [-0.3, -0.06, -0.95], c: '#ffe2b4', k: 3.1 }, hemi: ['#e6eef0', '#b98a55', 1.05], fog: ['#f2dcb4', 34, 190], exp: 0.98, env: 0.5,
  ground: { a: '#cba36c', b: '#e0c08c', c: '#b48a56', dirt: '#ecd6ae', line: '#8a3f22' }, land: { hills: 0.62, rough: 0, near: 21 },
  grass: { n: 1500, low: '#7d6f3a', high: '#b3a052', tip: '#e6d58c', tall: 0.6 }, air: { n: 80, color: '#fff3d0', size: 0.035, drift: [1.2, 0.2], rise: 0.02 }, glow: [0.35, 1.05],
  build: dunes,
};

// ---------------------------------------------------------------- letters
const SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ&?!*#@';
const cell = (ch) => { const i = Math.max(0, SET.indexOf(ch)), x = i % 8, y = Math.floor(i / 8); return [x / 8, 1 - (y + 1) / 4, (x + 1) / 8, 1 - y / 4]; };
const poly = (...p) => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)));
/** One stroke of a flat pen: thick going down, thin going across. */
function pen(pts, thick, thin, n = 44) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, 'catmullrom', 0.5), L = [], R = [];
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n), w = (thin + (thick - thin) * Math.abs(t.y)) / 2; L.push(new THREE.Vector2(p.x - t.y * w, p.y + t.x * w)); R.push(new THREE.Vector2(p.x + t.y * w, p.y - t.x * w)); }
  return new THREE.Shape([...L, ...R.reverse()]);
}
const dot = (x, y, r) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, TAU, false); return s; };
/** Letters as strokes, one high at the capitals. */
const GLYPH = {
  A: () => [poly([0.42, 1], [0.61, 1], [0.985, 0.03], [0.755, 0.03]), poly([0.42, 1], [0.515, 0.9], [0.2, 0.03], [0.115, 0.03]), poly([0.26, 0.29], [0.72, 0.29], [0.7, 0.36], [0.29, 0.36]), poly([0, 0], [0.33, 0], [0.33, 0.035], [0.24, 0.05], [0.2, 0.1], [0.12, 0.1], [0.08, 0.05], [0, 0.035]), poly([0.63, 0], [1.1, 0], [1.1, 0.035], [1.02, 0.05], [0.93, 0.13], [0.75, 0.1], [0.71, 0.05], [0.63, 0.035])],
  a: () => [pen([[0.13, 0.5], [0.2, 0.62], [0.33, 0.66], [0.45, 0.61], [0.5, 0.47], [0.5, 0.3], [0.5, 0.13], [0.56, 0.035], [0.68, 0.075]], 0.16, 0.05, 60), pen([[0.5, 0.41], [0.34, 0.36], [0.16, 0.28], [0.1, 0.155], [0.17, 0.04], [0.29, 0.03], [0.42, 0.09], [0.5, 0.2]], 0.15, 0.045, 60), dot(0.155, 0.5, 0.075)],
  R: () => [poly([0.1, 0], [0.3, 0], [0.3, 1], [0.1, 1]), pen([[0.2, 0.97], [0.5, 0.97], [0.7, 0.88], [0.74, 0.74], [0.68, 0.59], [0.5, 0.5], [0.2, 0.5]], 0.2, 0.07), poly([0.4, 0.52], [0.6, 0.52], [0.98, 0], [0.74, 0])],
  E: () => [poly([0.1, 0], [0.32, 0], [0.32, 1], [0.1, 1]), poly([0.1, 0], [0.82, 0], [0.82, 0.13], [0.1, 0.13]), poly([0.1, 0.87], [0.8, 0.87], [0.8, 1], [0.1, 1]), poly([0.1, 0.45], [0.66, 0.45], [0.66, 0.57], [0.1, 0.57])],
  S: () => [pen([[0.72, 0.8], [0.6, 0.94], [0.4, 0.97], [0.2, 0.86], [0.2, 0.68], [0.42, 0.53], [0.66, 0.4], [0.72, 0.22], [0.56, 0.05], [0.34, 0.03], [0.12, 0.17]], 0.2, 0.1, 60)],
};
/** A letter as a solid, its foot at the origin, `s` tall. */
function letter(ch, s, depth = 0.16) {
  const g = mergeGeometries(GLYPH[ch]().map((x) => new THREE.ExtrudeGeometry(x, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 18 })));
  return g.translate(-0.5, 0, -depth / 2).scale(s, s, s);
}

function dunes(add, tick) {
  clock(tick);
  const type = picture(1024, 512, (g) => { g.clearRect(0, 0, 1024, 512); g.fillStyle = '#ffffff'; g.font = `800 112px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let i = 0; i < 32; i++) g.fillText(SET[i] ?? '', (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 104); });
  const sorts = new THREE.MeshStandardMaterial({ map: type, vertexColors: true, alphaTest: 0.45, roughness: 0.6 }), labels = [];
  stand(add, labels); hero(add, tick); train(add, tick, sorts); press(add, tick); ruins(add, labels); sky(add, tick);
  add(panels(labels, sorts));
}

// ---------------------------------------------------------------- the printer's case
const SPANS = [[-114, -1], [47, 114]];
function stand(add, labels) {
  const P = parts(), R = rng(4), seats = [], hues = ['#c84a30', '#24304a', '#e9dcc0', '#c98b34', '#3f7f86', '#3d5fae', '#8d3b30', '#f4ead4'], tiers = 5, step = 1.72, r0 = 9.3;
  for (const [a0, a1] of SPANS) {
    P.add(wedge(8.78, 9.02, -0.5, 1.06, a0 * D, a1 * D), WOOD, OAK).add(wedge(8.72, 9.1, 1.04, 1.13, a0 * D, a1 * D), '#cf9a62');
    for (let i = 0; i < tiers; i++) {
      const r = r0 + i * step, y = 0.72 + i * 0.66, n = Math.round((a1 - a0) / (9.4 - i * 0.7)), da = (a1 - a0) / n;
      P.add(wedge(r - 0.28, r + step, -1.5, y, a0 * D, a1 * D, 48), '#33211a', '#7a5a42').add(wedge(r - 0.3, r - 0.16, y - 0.2, y + 0.16, a0 * D, a1 * D, 48), OAK, '#cfa87c');
      for (const a of [a0, a1]) { const [x, z] = pol(a * D, r + step / 2 - 0.2); P.box(x, y / 2 - 0.3, z, 0.26, y + 1.9, step + 0.12, WOOD, OAK, -a * D).box(x, y + 0.68, z, 0.36, 0.1, step + 0.12, '#cfa87c', undefined, -a * D); }
      for (let k = 0; k <= n; k++) { const a = (a0 + k * da) * D, [x, z] = pol(a, r + step / 2 - 0.28); P.box(x, y + 0.26, z, 0.1, 0.56, step, WOOD, OAK, -a); }
      for (let k = 0; k < n; k++) {
        const hue = hues[Math.floor(noise(k * 1.7 + a0, i * 2.9) * 0.999 * 11) % 8], m = 3 + (i > 1 ? 1 : 0);
        for (let q = 0; q < m * 2; q++) { const a = (a0 + (k + 0.14 + (0.72 * ((q % m) + 0.5)) / m) * da) * D, [x, z] = pol(a + (R() - 0.5) * 0.01, r + 0.3 + (q >= m ? 0.72 : 0)); seats.push([x, y + (q >= m ? 0.14 : 0), z, a, R() < 0.8 ? hue : hues[Math.floor(R() * 8)]]); }
        // a brass label on every box
        const a = (a0 + (k + 0.5) * da) * D, [x, z] = pol(a, r - 0.31); if (i) { P.box(x, y - 0.02, z, 0.62, 0.3, 0.03, '#d9b266', undefined, -a); const [x1, z1] = pol(a, r - 0.335); labels.push({ w: 0.27, h: 0.27, x: x1, y: y - 0.02, z: z1, ry: -a, uv: cell(SET[(k * 5 + i * 7) % 26]), hex: INK }); }
      }
    }
    const rb = r0 + tiers * step; P.add(wedge(rb, rb + 0.35, -1.5, 4.7, a0 * D, a1 * D, 48), '#33211a', WOOD).add(wedge(rb - 0.12, rb + 0.45, 4.65, 4.82, a0 * D, a1 * D, 48), '#cfa87c');
    // drawers along the back, each with a pull
    for (let a = a0 + 3; a < a1 - 1; a += 5.4) { const [x, z] = pol(a * D, rb - 0.03); P.box(x, 4.18, z, 1.52, 0.7, 0.1, OAK, '#bb9470', -a * D); const [x1, z1] = pol(a * D, rb - 0.12); P.box(x1, 4.14, z1, 0.34, 0.1, 0.1, '#e8c47c', undefined, -a * D); }
  }
  add(P.mesh(flat({ roughness: 0.7 })), people(seats, { s: 0.88 }), flashes(seats));

  // the names set along the front, over a printer's rule
  const names = [['Katagami', `800 46px ${FACE}`], ['Glyphfield', '700 44px Georgia, serif'], ['Atlas', `italic 700 46px Georgia, serif`], ['Prototemplate', '700 40px ui-monospace, Menlo, monospace'], ['Princeton Powerlifting', `900 42px ${FACE}`]];
  const say = picture(2048, 80, (g, W, H) => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = INK; for (let x = 0, i = 0; x < W; x += 8, i++) g.fillRect(x, 0, 2, i % 10 ? (i % 5 ? 7 : 12) : 18); g.textBaseline = 'middle'; let x = 40; for (const [s, f] of names) { g.font = f ?? ''; g.fillStyle = INK; g.fillText(s ?? '', x, 49); x += g.measureText(s ?? '').width + 46; g.fillStyle = RED; g.beginPath(); g.arc(x, 49, 8, 0, TAU); g.fill(); x += 46; } });
  const front = new THREE.MeshStandardMaterial({ map: say, roughness: 0.8 });
  add(new THREE.Mesh(mergeGeometries(SPANS.map(([a0, a1]) => band(8.75, 0.42, 0.96, a0 * D, a1 * D, 60, 13.8))), front));
  // the ring round the court: a scale in points, and a register mark at each quarter
  add(new THREE.Mesh(ring(5.98, 12.4, 0.02), screen('typering', `${POLAR} float f = abs(fract(a + .5) - .5), g = abs(fract(a/5. + .5) - .5)*5., h = abs(fract(a/15. + .5) - .5)*15.;
    float tk = (1. - smoothstep(.1, .1 + w, f))*step(r, 6.24) + (1. - smoothstep(.14, .14 + w, g))*step(r, 6.38) + (1. - smoothstep(.2, .2 + w, h))*step(r, 6.6); float aw = fwidth(r); tk = max(tk, 1. - smoothstep(.015, .015 + aw, abs(r - 6.0)));
    vec2 q = vec2((fract(a/30.) - .5)*30.*.01745*6.95, r - 6.95); float d = length(q), m = 1. - smoothstep(.02, .02 + aw, abs(d - .2)); m = max(m, (1. - smoothstep(.015, .015 + aw, min(abs(q.x), abs(q.y))))*step(d, .33)); float spin = step(.5, fract(atan(q.y, q.x)/6.283*2. + uT*.08))*step(d, .12);
    c = mix(vec3(.3, .1, .05), vec3(.78, .16, .08), max(m, spin)); al = clamp(tk*.62 + m*.85 + spin*.85, 0., .9);
    // in front, where a phone sees more floor, a halftone runs out into the sand
    if (r > 7.5) { vec2 s = mat2(.866, .5, -.5, .866)*vF*4.4; float e = length(fract(s) - .5), z = .42*smoothstep(7.6, 11.6, r)*(.8 + .2*sin(uT*.8 + r*2.)), we = fwidth(s.x); c = vec3(.55, .2, .1); al = (1. - smoothstep(z - we, z + we, e))*step(.03, z)*.36*smoothstep(.05, .5, -cos(a*.01745))*smoothstep(12.4, 11.6, r); }`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
}

// ---------------------------------------------------------------- the two letters going up
function hero(add, tick) {
  const X = 11.6, Z = -43, Y = 2.3, S = 8.7, P = parts(), L = parts();
  P.add(paint(letter('A', S).translate(X - 4.6, Y, Z), '#b5321f', '#e6583c'), '#b5321f', '#e6583c').add(letter('a', S, 0.15).translate(X + 6.8, Y, Z), '#161d2e', '#33405e');
  // plinth, stairs, a gallery on the bar of the A
  P.box(X + 1.2, Y - 2.2, Z, 25, 4.4, 5, '#b98e5e', '#e9cfa2').box(X + 1.2, Y - 0.1, Z, 25.8, 0.24, 5.8, '#fff0d2'); for (let i = 0; i < 9; i++) P.box(X - 3.7, Y - 0.3 - i * 0.36, Z + 2.9 + i * 0.4, 5 + i * 0.3, 0.36, 0.5, '#dcbf90', '#f7e3bd');
  // scaffolding up the thin side of the A
  const s = (x, y, z) => [X - 9.6 + x, Y + y, Z + z];
  for (let i = 0; i < 4; i++) for (const z of [-1.1, 1.1]) P.bar(s(i * 1.7, 0, z), s(i * 1.7, 8.6 - (3 - i) * 0.5, z), 0.12, '#5a6470');
  for (let y = 0; y < 4; y++) { P.box(X - 7, Y + 1.9 + y * 1.9, Z, 5.6, 0.1, 2.3, '#c98d55'); for (const z of [-1.1, 1.1]) { P.bar(s(0, 2.6 + y * 1.9, z), s(5.1, 2.6 + y * 1.9, z), 0.07, '#5a6470'); for (let i = 0; i < 3; i++) P.bar(s(i * 1.7, y * 1.9, z), s((i + 1) * 1.7, y * 1.9 + 1.9, z), 0.05, '#7c8894'); } }
  // the lines a letter stands on, and the handles that bend it
  const pyl = [X - 13.4, X + 15.6], F = Z + 1.15; for (const x of pyl) P.truss([x, Y - 3, F], [x, Y + S + 1.4, F], 0.8, '#3a4660', 10);
  for (const y of [0, 0.665, 1]) L.bar([pyl[0], Y + y * S, F], [pyl[1], Y + y * S, F], 0.09, BLUE);
  const nodes = [[-0.88, 0.01, 0, 0], [-0.58, 1, 0, 0], [-0.39, 1, 0, 0], [0.1, 0.035, 0, 0], [-0.25, 0.035, 0, 0], [0.569, 0.695, 0.2, 0], [0.82, 0.4, 0, 0.17], [0.32, 0.155, 0, 0.13], [0.45, 0.02, 0.13, 0], [0.88, 0.05, 0.1, 0.04]];
  for (const [x, y, hx, hy] of nodes) { const cx = X + x * S + (x > 0.3 ? 0.0 : 0), cy = Y + y * S; L.box(cx, cy, F, 0.46, 0.46, 0.2, '#ffffff').box(cx, cy, F - 0.06, 0.62, 0.62, 0.16, BLUE); if (hx || hy) { L.bar([cx - hx * S, cy - hy * S, F], [cx + hx * S, cy + hy * S, F], 0.07, BLUE); for (const q of [-1, 1]) L.add(new THREE.SphereGeometry(0.22, 12, 8).translate(cx + q * hx * S, cy + q * hy * S, F), BLUE); } }
  add(P.mesh(flat({ roughness: 0.62 })), L.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  const tags = picture(256, 192, (g) => { ['cap height', 'x-height', 'baseline'].forEach((q, i) => { g.fillStyle = BLUE; g.fillRect(0, i * 64, 256, 64); g.fillStyle = '#ffffff'; g.font = `700 40px ${FACE}`; g.textBaseline = 'middle'; g.fillText(q, 18, i * 64 + 34); }); });
  add(panels([1, 0.665, 0].flatMap((y, i) => pyl.map((x) => ({ w: 3.4, h: 0.85, x: x + (x < X ? 2.1 : -2.1), y: Y + y * S + 0.46, z: F + 0.1, uv: [0, 1 - (i + 1) / 3, 1, 1 - i / 3] }))), new THREE.MeshBasicMaterial({ map: tags })));
  // a crane brings the next one
  const T = V(X + 18.6, Y - 3, Z + 3), K = parts().truss([0, 13.4, 0], [-13, 13.4, 0], 0.9, '#d8a02c', 12).truss([0, 13.4, 0], [4.6, 13.4, 0], 0.9, '#d8a02c', 4).box(4, 12.6, 0, 1.6, 1.5, 1.3, INK).box(0, 12.6, 0.9, 1.2, 1.3, 1.2, PAPER, '#ffffff').bar([0, 15.4, 0], [-9.5, 13.7, 0], 0.07, INK).bar([0, 15.4, 0], [4, 13.7, 0], 0.07, INK).truss([0, 13, 0], [0, 15.4, 0], 0.6, '#d8a02c', 2), jib = K.mesh(flat({ roughness: 0.55 }));
  add(parts().truss([T.x, 0, T.z], [T.x, T.y + 13, T.z], 1.0, '#d8a02c', 12).mesh(flat({ roughness: 0.55 })));
  const load = parts().add(letter('S', 2.5, 0.24).translate(0, -5.9, 0), RED, '#f0705a').bar([0, 0, 0], [0, -3.2, 0], 0.05, INK).bar([0, -3.2, 0], [-0.5, -3.5, 0], 0.05, INK).bar([0, -3.2, 0], [0.4, -3.5, 0], 0.05, INK).mesh(flat({ roughness: 0.5 }));
  load.position.set(-10.4, 13.2, 0); jib.add(load); jib.position.copy(T); add(jib);
  tick(() => { const t = U.uT.value; jib.rotation.y = 0.35 + Math.sin(t * 0.13) * 0.42; load.rotation.set(Math.sin(t * 1.1) * 0.05, Math.sin(t * 0.4) * 0.7, Math.cos(t * 0.9) * 0.07); load.position.x = -9.4 + Math.sin(t * 0.21) * 1.6; });
}

// ---------------------------------------------------------------- the train that sets words
function train(add, tick, sorts) {
  const Z = -27.5, Y = 0.75, P = parts(); P.box(0, Y - 0.2, Z, 150, 0.4, 2.2, '#9b7048', '#c99d6b').box(0, Y + 0.08, Z - 0.6, 150, 0.12, 0.14, '#59636e').box(0, Y + 0.08, Z + 0.6, 150, 0.12, 0.14, '#59636e');
  for (let x = -72; x <= 72; x += 6) { P.box(x, Y / 2 - 2, Z, 0.7, Y + 4, 1.8, '#8a5f3a', '#b98a5a').bar([x, Y - 1.8, Z + 0.7], [x + 2.4, Y - 0.35, Z + 0.7], 0.22, '#8a5f3a').bar([x, Y - 1.8, Z + 0.7], [x - 2.4, Y - 0.35, Z + 0.7], 0.22, '#8a5f3a'); }
  add(P.mesh());
  const T = parts(), q = /** @type {any[]} */ ([]), metal = ['#8d98a6', '#dfe6ec'], word = (w, x0) => {
    // an engine, then a block of type to a truck
    T.add(new THREE.CylinderGeometry(0.62, 0.62, 2.3, 16).rotateZ(Math.PI / 2).translate(x0 + 2.3, 1.15, 0), RED, '#f0705a').box(x0 + 0.6, 1.45, 0, 1.3, 1.9, 1.5, INK, '#34405e').box(x0 + 0.6, 2.5, 0, 1.6, 0.14, 1.8, RED).add(new THREE.CylinderGeometry(0.3, 0.18, 0.8, 12).translate(x0 + 2.9, 2.05, 0), INK).box(x0 + 1.9, 0.42, 0, 3.6, 0.24, 1.3, INK);
    for (let i = 0; i < 3; i++) for (const z of [-0.62, 0.62]) T.add(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 14).rotateX(Math.PI / 2).translate(x0 + 0.6 + i * 1.15, 0.34, z), '#2b3040');
    [...w].forEach((ch, i) => { const x = x0 - (w.length - i) * 1.92 - 0.1 + 0.9; T.box(x, 0.42, 0, 1.8, 0.2, 1.3, INK).add(new RoundedBoxGeometry(1.62, 1.72, 1.3, 1, 0.07).translate(x, 1.4, 0), i % 2 ? '#a06a3c' : metal[0], i % 2 ? '#dfae78' : metal[1]); for (const u of [-0.5, 0.5]) for (const z of [-0.62, 0.62]) T.add(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 10).rotateX(Math.PI / 2).translate(x + u, 0.26, z), '#2b3040'); q.push({ w: 1.5, h: 1.5, x, y: 1.44, z: 0.665, uv: cell(ch), hex: INK }); });
  };
  word('KATAGAMI', 0); word('GLYPHFIELD', -30); word('ATLAS', -62);
  const cars = T.mesh(flat({ roughness: 0.45, metalness: 0.15 })), faces = panels(q, sorts); cars.add(faces); cars.position.set(0, Y + 0.12, Z); add(cars);
  tick(() => { cars.position.x = ((U.uT.value * 2.1 + 40) % 150) - 48; });
}

// ---------------------------------------------------------------- the press, and the ribbon it prints
function press(add, tick) {
  const P = parts(), at = pol(-45 * D, 22.8), ry = 45 * D, W = 9.5, K = 0.68, on = (g) => g.scale(K, K, K).rotateY(ry).translate(at[0], 0, at[1]);
  for (const s of [-1, 1]) {
    P.add(on(new RoundedBoxGeometry(0.7, 13, 6.4, 2, 0.3).translate(s * (W / 2 + 0.9), 5.5, 0)), '#1c3b45', '#33707a'); P.add(on(new RoundedBoxGeometry(0.9, 0.5, 6.9, 1, 0.1).translate(s * (W / 2 + 0.9), 12.1, 0)), RED);
    P.add(on(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 24).rotateZ(Math.PI / 2).translate(s * (W / 2 + 1.35), 9.4, 1.0)), '#d9b266').add(on(new THREE.CylinderGeometry(1.0, 1.0, 0.3, 20).rotateZ(Math.PI / 2).translate(s * (W / 2 + 1.35), 7.4, 1.9)), '#d9b266');
  }
  P.add(on(new THREE.BoxGeometry(W + 3.2, 0.7, 1).translate(0, 12.5, 0)), RED, '#f0705a').add(on(new THREE.BoxGeometry(W + 3.4, 0.16, 1.6).translate(0, 5.4, 3.3)), '#59636e'); for (let i = 0; i < 9; i++) P.add(on(new THREE.BoxGeometry(0.08, 0.9, 0.08).translate(-W / 2 - 1.4 + i * ((W + 2.8) / 8), 5.9, 4)), '#d9b266'); P.add(on(new THREE.BoxGeometry(W + 3, 0.08, 0.08).translate(0, 6.35, 4)), '#d9b266');
  // rollers, [y, z, r]; the paper goes over one and under the next
  const roll = [[5.0, -1.4, 0.9], [7.0, 1.7, 0.8], [8.6, -0.7, 1.0], [10.7, 1.5, 0.75], [9.3, 3.3, 0.7]], way = roll.map(([y, z, r], i) => V(0, y + (i % 2 ? 0.72 : -0.72) * r, z + (i % 2 ? 0.76 : -0.76) * r)); way.unshift(V(0, -1, -2.2)); way.splice(-1, 1, V(0, 9.95, 3.1), V(0, 9.3, 4.02), V(0, 6.5, 4.05), V(0, 0, 4.05));
  const curve = new THREE.CatmullRomCurve3(way, false, 'centripetal'), n = 70, pos = [], uv = [], ix = [];
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n); pos.push(-W / 2 + 0.4, p.y, p.z, W / 2 - 0.4, p.y, p.z); uv.push(0, -i / n, 1, -i / n); if (i) { const b = i * 2; ix.push(b - 2, b, b + 1, b - 2, b + 1, b - 1); } }
  const web = new THREE.BufferGeometry(); web.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); web.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); web.setIndex(ix); web.computeVertexNormals(); on(web);
  const news = picture(512, 1024, (g, w, h) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h); const R = rng(6);
    for (const [y, head, red] of /** @type {[number, string, number][]} */ ([[0, 'Glyphfield', 0], [512, 'Katagami', 1]])) {
      g.fillStyle = red ? RED : INK; g.font = `900 84px ${FACE}`; g.textBaseline = 'alphabetic'; g.fillText(head, 28, y + 96, w - 56); g.fillRect(28, y + 114, w - 56, 6);
      g.fillStyle = red ? INK : RED; g.fillRect(28, y + 140, 216, 190); g.fillStyle = PAPER; g.font = `900 190px ${FACE}`; g.fillText(red ? '&' : 'Aa', red ? 60 : 32, y + 304, 200);
      g.fillStyle = '#4a4a50'; for (let k = 0; k < 20; k++) { g.fillRect(k < 11 ? 268 : 28, y + 144 + k * 17, (k < 11 ? 216 : 216) * (0.7 + R() * 0.3), 7); if (k >= 11) g.fillRect(268, y + 144 + k * 17, 216 * (0.7 + R() * 0.3), 7); }
    }
  }); news.wrapT = THREE.RepeatWrapping; news.repeat.set(1, 2.2);
  add(P.mesh(flat({ roughness: 0.5 })), new THREE.Mesh(web, new THREE.MeshStandardMaterial({ map: news, side: THREE.DoubleSide, roughness: 0.85 })));
  const drum = mergeGeometries([paint(new THREE.CylinderGeometry(1, 1, W + 0.6, 24), '#59636e'), ...[0, 1, 2, 3, 4, 5].map((i) => paint(new THREE.BoxGeometry(0.12, W + 0.62, 0.05).translate(0, 0, 0.99).rotateY(i * 1.047), i % 2 ? RED : '#c8d2da'))]).rotateZ(Math.PI / 2), rolls = new THREE.InstancedMesh(drum, flat({ roughness: 0.75 }), roll.length), o = new THREE.Object3D(); rolls.frustumCulled = false; add(rolls); o.rotation.order = 'YXZ';
  tick(() => { const t = U.uT.value; news.offset.y = -t * 0.09; roll.forEach(([y, z, r], i) => { o.position.set(at[0] + Math.sin(ry) * z * K, y * K, at[1] + Math.cos(ry) * z * K); o.rotation.set((i % 2 ? 1 : -1) * t * (1.4 / r), ry, 0); o.scale.set(K, r * K, r * K); o.updateMatrix(); rolls.setMatrixAt(i, o.matrix); }); rolls.instanceMatrix.needsUpdate = true; });

  // the ribbon round the ground, held on spindles
  const S = parts(), words = picture(4096, 128, (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4); g.textBaseline = 'middle'; const L = [['KATAGAMI', `900 92px ${FACE}`, INK], ['Glyphfield', 'italic 700 96px Georgia, serif', RED], ['ATLAS', '700 92px Georgia, serif', INK], ['prototemplate', '700 80px ui-monospace, Menlo, monospace', BLUE], ['Aa Bb Cc', `800 92px ${FACE}`, INK], ['Powerlifting', `900 92px ${FACE}`, RED], ['Turboslide', 'italic 700 92px Georgia, serif', INK]]; L.forEach(([s, f, c], i) => { const x = i * (w / 7) + 26; g.font = f ?? ''; g.fillStyle = c ?? INK; g.fillText(s ?? '', x, h / 2 + 4, w / 7 - 90); g.fillStyle = INK; g.fillRect(x + w / 7 - 48, 42, 10, 44); }); });
  const runs = [[-114, -57], [-33, -1], [47, 114]], gap = (a0, a1) => (a1 - a0 - 4) / Math.round((a1 - a0) / 12);
  for (const [a0, a1] of runs) for (let a = a0 + 2; a < a1; a += gap(a0, a1)) { const [x, z] = pol(a * D, 18.5); S.bar([x, 4.6, z], [x, 7.2, z], 0.34, '#59636e', 12); for (const y of [5.0, 6.84]) S.add(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 16).translate(x, y, z), RED); S.add(new THREE.SphereGeometry(0.2, 12, 8).translate(x, 7.3, z), '#d9b266'); }
  const strips = runs.map(([a0, a1]) => { const g = band(18.3, 5.12, 6.72, a0 * D, a1 * D, 120, 51), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const k = Math.cos((((q >> 1) / 120) * (a1 - a0) - 2) / gap(a0, a1) * TAU) * 0.13, f = 1 - k / 18.3; p.setX(q, p.getX(q) * f); p.setZ(q, p.getZ(q) * f); } return g; });
  add(S.mesh(flat({ roughness: 0.5 })), new THREE.Mesh(mergeGeometries(strips), new THREE.MeshStandardMaterial({ map: words, side: THREE.DoubleSide, roughness: 0.8 }))); tick(() => { words.offset.x = U.uT.value * 0.011; });
}

// ---------------------------------------------------------------- what is lying about, and what flies
function ruins(add, labels) {
  const P = parts(), put = [['R', -22, -56, 13, 0.3, -0.12, 2], ['E', 58, -66, 15, -0.4, 0.1, 3], ['S', 52, -34, 12, -0.8, 0.16, 3], ['A', -52, -44, 16, 0.7, 0.14, 3.6], ['E', -44, -14, 9, 1.2, -0.2, 2], ['R', 4, -96, 20, 0, -0.08, 4]];
  for (const [ch, x, z, s, ry, roll, sink] of put) P.add(letter(ch, +s, 0.22).rotateZ(+roll).rotateY(+ry).translate(+x, heightAt(+x, +z) - +sink, +z), '#c79a62', '#f4e2bd');
  // loose type by the way out and at the ends of the case: metal and wood, a letter on every face
  const R = rng(12); for (const [x, z, s, ry, y, ch] of /** @type {[number, number, number, number, number, string][]} */ ([[8.6, -9.4, 1.3, 0.4, 0, 'G'], [10.2, -8.9, 1.1, -0.5, 0, 'K'], [8.9, -9.3, 1.0, 0.1, 1.3, 'R'], [2.4, -10.6, 1.2, -0.3, 0, 'Q'], [3.7, -11.6, 1.0, 0.5, 0, 'B'], [11.6, -11.4, 1.5, 0.2, 0, '&'], [6.8, -14.6, 1.1, 0.1, 0, 'T'], [-8.2, 4.9, 1.1, 1.0, 0, 'E'], [-9.6, 5.4, 1.4, 1.3, 0, 'S'], [9.0, 4.9, 1.2, -1.1, 0, 'M']])) {
    const h = s * 1.1, wood = R() < 0.45; P.add(new RoundedBoxGeometry(s, h, s, 1, 0.05 * s).rotateY(ry).translate(x, y + h / 2 - 0.06, z), wood ? '#8f5a34' : '#7f8a98', wood ? '#d6a26a' : '#d3dbe2');
    for (const [q, w] of [[0, ch], [Math.PI / 2, 'N'], [-Math.PI / 2, 'H']]) { const a = ry + Number(q); labels.push({ w: s * 0.84, h: s * 0.84, x: x + Math.sin(a) * (s / 2 + 0.008), y: y + h / 2 - 0.06, z: z + Math.cos(a) * (s / 2 + 0.008), ry: a, uv: cell(w), hex: wood ? '#5a1d12' : INK }); }
    labels.push({ w: s * 0.84, h: s * 0.84, x, y: y + h - 0.05, z, rx: -Math.PI / 2, ry, uv: cell(ch), hex: wood ? '#5a1d12' : INK });
  }
  add(P.mesh(flat({ roughness: 0.6 }), true));
  add(scatter(paint(rock(8), '#a87642', '#eccb93'), flat(), 40, (i, r) => { const p = around(7.6, 46, 2.6)(i, r), a = Math.hypot(p.x, p.z); return a > 8.4 && a < 20 && (Math.atan2(p.x, -p.z) < 0 || Math.atan2(p.x, -p.z) > 0.8) ? null : { ...p, s: 0.14 + r() * r() * (a > 20 ? 2.4 : 0.7), sink: 0.08 }; }, { seed: 17 }));
  // a desert plant shaped like an asterisk
  const leaf = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => paint(new THREE.ConeGeometry(0.13, 1.25, 4).scale(1, 1, 0.45).translate(0, 0.62, 0).rotateZ(0.75 + (i % 2) * 0.35).rotateY(i * 0.785), '#4f6b45', '#a9bd7c')); leaf.push(paint(new THREE.ConeGeometry(0.12, 1.3, 4).translate(0, 0.62, 0), '#4f6b45', '#a9bd7c'));
  add(scatter(mergeGeometries(leaf), flat(), 44, (i, r) => { const p = i < 5 ? { x: [6.6, 9.8, 4.9, 12.4, 7.7][i] ?? 7, z: [-10.4, -13.4, -13.6, -9.0, -17][i] ?? -12 } : around(22, 52, 2.0)(i, r); return { ...p, s: (i < 5 ? 0.7 : 0.9) + r() * 0.8, sink: 0.05 }; }, { seed: 23 }));
}
function sky(add, tick) {
  // balloons far off, paper darts that circle the ground, sheets the press let go
  const gore = new THREE.LatheGeometry([[0.5, 0], [0.75, 0.5], [1.75, 2.1], [2.15, 3.4], [1.9, 4.6], [1.1, 5.5], [0, 5.8]].map(([x, y]) => new THREE.Vector2(x, y)), 20).toNonIndexed(), pc = gore.attributes.position, col = new Float32Array(pc.count * 3);
  for (let i = 0; i < pc.count; i += 3) { const a = Math.atan2(pc.getZ(i) + pc.getZ(i + 1) + pc.getZ(i + 2), pc.getX(i) + pc.getX(i + 1) + pc.getX(i + 2)), c = C(Math.floor((a / TAU) * 10 + 10) % 2 ? '#ffffff' : '#f6d9a6'); for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); } gore.setAttribute('color', new THREE.BufferAttribute(col, 3)); gore.deleteAttribute('uv');
  const ball = mergeGeometries([gore, paint(new THREE.BoxGeometry(0.8, 0.6, 0.8).translate(0, -1.4, 0), '#6e3d22', '#b57b49'), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => paint(new THREE.BoxGeometry(0.05, 1.3, 0.05).translate(x * 0.36, -0.55, z * 0.36), INK)))]), list = [[-24, 14, -72, 1.1, RED], [-7, 17, -96, 1.2, '#3f7f86'], [32, 13, -84, 1.2, '#d8a02c'], [-52, 17, -58, 1.3, BLUE], [16, 26, -78, 1.3, RED]], bl = new THREE.InstancedMesh(ball, flat({ flatShading: false }), list.length), d = new THREE.Object3D(); bl.frustumCulled = false; list.forEach((b, i) => bl.setColorAt(i, C(b[4]))); add(bl);
  tick(() => { const t = U.uT.value; list.forEach(([x, y, z, s], i) => { d.position.set(+x + Math.sin(t * 0.05 + i) * 5, +y + Math.sin(t * 0.3 + i * 2) * 0.5, +z); d.rotation.set(0, t * 0.05 + i, Math.sin(t * 0.4 + i) * 0.03); d.scale.setScalar(+s); d.updateMatrix(); bl.setMatrixAt(i, d.matrix); }); bl.instanceMatrix.needsUpdate = true; });
  const dart = new THREE.BufferGeometry(); dart.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.7, 0.42, 0.08, -0.5, 0.05, 0, -0.5, 0, 0, 0.7, -0.05, 0, -0.5, -0.42, 0.08, -0.5, 0, 0, 0.7, 0.05, 0, -0.5, 0, -0.24, -0.5, 0, 0, 0.7, 0, -0.24, -0.5, -0.05, 0, -0.5], 3)); dart.computeVertexNormals();
  const n = 12, R = rng(7), s = new Float32Array(n), m = new THREE.InstancedMesh(dart, patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#fff3d9', emissiveIntensity: 0.25 }), 'darts', { vp: 'attribute float s;', v: 'float a = -(uT*(.2 + s*.14) + s*39.), b = .35 + .2*sin(uT*.8 + s*20.), r = 9. + s*8.; transformed.xy = mat2(cos(b), sin(b), -sin(b), cos(b))*transformed.xy; transformed.x += r; transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*transformed.xz; transformed.y += sin(uT*.6 + s*17.)*1.3;' }), n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { s[i] = R(); m.setMatrixAt(i, M.makeTranslation(-14 + R() * 32, 8 + R() * 4, -24 - R() * 14)); } dart.setAttribute('s', new THREE.InstancedBufferAttribute(s, 1)); m.frustumCulled = false; add(m);
  const poles = parts(), cloth = []; for (const [i, a] of [-112, -84, -58, 1.5, 44.5, 72, 100].entries()) { const [x, z] = pol(a * D, 18.9), h = 9.2; poles.bar([x, 4, z], [x, h, z], 0.14, WOOD, 7).add(new THREE.SphereGeometry(0.17, 10, 8).translate(x, h, z), '#d9b266'); cloth.push([x, h - 0.6, z, 0.1, [RED, '#3f7f86', '#d8a02c'][i % 3], 1.1]); }
  add(poles.mesh(), flags(cloth));
}
