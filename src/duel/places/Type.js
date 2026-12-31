// the dunes, late in the day, with the wind up: a type foundry at the edge of the desert. The court is a printer's forme, a steel frame packed with
// wooden and metal letters that the sand keeps covering. The crowd sits in the drawers of two type cabinets and on a pile of books.
// Behind the rival a capital and a small a are going up on their lines; a train sets words in front of them. Now and then an O as
// big as a house rolls by along the horizon.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, touch } from '../gfx.js';
import { TAU, noise, C, rng, paint, flat, heightAt, scatter, rock, around, softBox, shafts, mist, burst, gU, stage } from '../land.js';
import { fans } from '../crowd.js';
import { U, patch, parts, panels, picture, flashes } from '../stadium.js';
import { pile, own, FONT } from '../yard.js';

const INK = '#1b2233', RED = '#d8432b', PAPER = '#fff3d9', BLUE = '#2c62e8', WOOD = '#4c3226', OAK = '#a07a58', FACE = FONT, PTS = softBox(9.4, 8.9, 0.35, 4), HX = 9.4, HZ = 8.9;
/** Letters on a sheet, eight to a row: for the blocks, the floor and the train. */
const letters = () => picture(1024, 512, (g) => { g.clearRect(0, 0, 1024, 512); g.fillStyle = '#ffffff'; g.font = `800 112px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let i = 0; i < 32; i++) g.fillText(SET[i] ?? '', (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 104); });
/** @type {any} */
export default {
  key: 'Type', name: 'The Letter Dunes',
  sky: { top: '#3f8fae', mid: '#b9d3bd', low: '#ffdc9c', cloud: 0.5, cloudC: '#fff4dc', cloudS: '#d6ae80' }, sun: { at: [8, 7.5, 6], sky: [0.05, 0.13, -0.99], c: '#ffd79c', k: 3.2 }, hemi: ['#e8e6d4', '#a87a4a', 0.95], fog: ['#ecc48c', 26, 135], exp: 0.97, env: 0.5,
  ground: { a: '#6f4a2e', b: '#a87a4e', c: '#d9b27a', dirt: '#dcb985', line: '#fff0c0', glow: '#ffb84a', metal: '#e0b25c' },
  court: { pts: PTS, edge: `rbox(q, vec2(${HX}, ${HZ}), .35)`, rough: 0.62, worn: 0.5, wall: '#5a3a26', wallH: 4.6, lamp: '#ffd08a', lampN: 18, lampR: 14, lampY: 1.8, lampK: 0.5, hero: [6, -36, 6, 11], heroC: '#e08a5a', pool: 0.42, gloss: 0.8, textures: () => ({ uType: letters() }),
    look: `const float W_ = 1.42; vec2 cl = floor(q/W_), f = q/W_ - cl - .5; float id = h21(cl + 4.), id2 = h21(cl + 19.); if (id2 > .8) { cl = floor(q/vec2(W_, W_*.5)); f = (q/vec2(W_, W_*.5) - cl - .5); f.y *= .5; id = h21(cl + 40.); } tc = (cl + .5)*W_; vec2 hh = vec2(.5, id2 > .8 ? .25 : .5) - abs(f); float e = min(hh.x, hh.y)*W_;
      float lead = step(.52, id), blank = step(.8, id2); vec2 gd = id2 > .4 ? q : q.yx; float grain = vn(gd*vec2(2.4, 34.) + id*50.)*.6 + vn(gd*vec2(5., 80.) + id*9.)*.4*fine; vec3 wood = mix(uA, uB, id*1.3)*(.72 + grain*.55); vec3 met = mix(vec3(.17, .18, .2), vec3(.36, .37, .39), id)*(.8 + n3*.25 + n2*.25);
      g = mix(wood, met, lead); me = lead*.5; ro = mix(.55 + grain*.2, .36 + n2*.3, lead); float seam = 1. - smoothstep(.01, .03 + px*.4, e); H = smoothstep(0., .06, e)*.02 + (id - .5)*.0; g = mix(g, vec3(.035, .02, .015), seam*.9); S = seam;
      // the letter stands proud of its block, and most still have ink on them
      float ch = floor(id2*26.), t = blank > .5 ? 0. : texture2D(uType, (vec2(mod(ch, 8.), 3. - floor(ch/8.)) + clamp(vec2(f.x, -f.y)*1.12 + vec2(.5, .47), 0.02, .98))/vec2(8., 4.)).a; t = smoothstep(.25, .75, t); H += t*.007; vec3 ink = id > .86 ? vec3(.62, .1, .05) : id < .2 ? vec3(.05, .09, .24) : vec3(.035, .035, .045); g = mix(g, ink, t*(.55 + .4*smoothstep(.3, .6, n2)));
      // sand that lies in the joints and drifts over the rest
      float dune = fb3(q*.34 + vec2(-uTime*.012, 2.)) + (1. - smoothstep(0., 2.6, ed))*.22 - smoothstep(4.5, 1.5, r)*.08, sand = smoothstep(.56, .7, dune + (n2 - .5)*.16), rip = vn(vec2(q.x*2.2 + q.y*5.5, q.y*1.1 - q.x*.7) + n*3.); sand = max(sand, seam*smoothstep(.35, .6, n2)*.8);
      vec3 sc = uC*(.78 + n3*.2 + rip*.18); g = mix(g, sc, sand); ro = mix(ro, .95, sand); me *= 1. - sand; H = mix(H, .012 + rip*.02, sand); S *= 1. - sand;
      // wind along the floor
      float gu = smoothstep(.62, .9, vn(vec2(q.x*.35 - uTime*.9, q.y*1.5 + n*2.)))*smoothstep(.4, .7, vn(q*.3 - uTime*vec2(.3, 0.))); g = mix(g, uC*1.05, gu*.3); L = max(L, ln(ed - .42, .02));`,
    resp: 'float w = hk*exp(-age*.55), ring_ = exp(-abs(d - .9 - age*.5)*3.)*w; g = mix(g, uC*1.02, clamp(ring_*1.1*(.5 + n2), 0., .85)); g *= 1. - .4*exp(-d*d*1.6)*w; H += ring_*.03; em += uGlowC*S*exp(-abs(d - age*3.)*2.)*exp(-age*1.6)*hk*.9;' },
  terrain: { y: -0.5, a: '#c9925a', b: '#e6bd80', rough: 0.95, gloss: 0, pool: 0.1, look: 'float rp = vn(vec2(q.x*.9 + q.y*2.3, q.y*.5 - q.x*.3) + n*4.), rq = vn(vec2(q.x*2.5 + q.y*6., q.y*1.3 - q.x) + n2*2.); g = mix(uA, uB, rp*.5 + n*.6)*(.86 + rq*.2); H = rp*.09 + rq*.03; float gu = smoothstep(.55, .9, vn(vec2(q.x*.12 - uTime*.5, q.y*.5))); g = mix(g, uB*1.1, gu*.35);' },
  land: { hills: 0.66, rough: 0, near: 21 }, air: { n: 130, color: '#ffe6b4', size: 0.03, drift: [1.7, 0.25], rise: 0.05 }, glow: [0.38, 1.05],
  event: () => stage(30), build: dunes,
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
  const type = letters(), sorts = new THREE.MeshStandardMaterial({ map: type, vertexColors: true, alphaTest: 0.45, roughness: 0.6 }), labels = /** @type {any[]} */ ([]);
  const B = pile(), seats = /** @type {any[]} */ ([]); forme(B); cabinets(B, seats, labels); books(add, B, seats); hop(add, type);
  hero(add, tick); train(add, tick, sorts); ruins(add, labels); sky(add, tick); roller(add, tick);
  add(panels(labels, sorts), fans(seats, { tones: ['#c84a30', '#24304a', '#e9dcc0', '#c98b34', '#3f7f86', '#8d3b30'], dim: 0.75, key: '#ffcf94' }), flashes(seats, 80), B.mesh({ rough: 0.6, take: true, bounce: '#b0713a', bump: 0.04, shade: 0.5 }));
  // the storm: sand in sheets a long way off and close to the ground, and paper that has got away
  add(mist([[2, -1.4, -21, 46, 4.2, 0], [-12, -1, -33, 70, 8, 0.1], [26, -1, -44, 80, 11, -0.2], [0, -2, -66, 150, 17, 0], [-26, -1, -14, 40, 6, 1.2]].slice(0, touch ? 3 : 5), { color: '#f0c88c', k: 0.5, speed: 0.05 }));
  const n = touch ? 16 : 36, R = rng(41), d = new THREE.Object3D(), scraps = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.56, 1, 3), own('float l = step(.5, fract(vUv.y*7.))*step(.14, vUv.x)*step(vUv.x, .5 + .36*h21(vec2(floor(vUv.y*7.), vId))); float big = step(.7, vUv.y)*step(vUv.y, .9)*step(.14, vUv.x)*step(vUv.x, .6); c.rgb = mix(vec3(1., .94, .82), vec3(.3, .2, .16), max(l*.6*step(vUv.y, .62), big*.85))*(.55 + .45*abs(vN.y) + .2*vN.x);', { side: THREE.DoubleSide, vertex: 'float s = fract(vId*.618), t = uTime*(.55 + s*.35) + s*60.; float a = t*(1.1 + s) + p.y*1.2, cy = cos(a), sy = sin(a); vec3 q = p; q.yz = vec2(q.y*cy, q.y*sy); q.xy = mat2(cos(t*.4), sin(t*.4), -sin(t*.4), cos(t*.4))*q.xy; n = vec3(sin(t*.4), sy, cy); w.xyz = im[3].xyz + q*(1. + s*.8); w.x += mod(im[3].x + t*1.7 + 24., 48.) - 24. - im[3].x; w.y += sin(t*.7 + s*9.)*.9 + sin(t*1.9)*.25; ' }), n); for (let i = 0; i < n; i++) { d.position.set(-24 + R() * 48, 2.4 + R() * 7, -8 - R() * 20); d.updateMatrix(); scraps.setMatrixAt(i, d.matrix); } scraps.frustumCulled = false; add(scraps);
  add(burst({ kind: 0, color: '#f2d29a', color2: '#d9a868', n: 26, size: 0.75, out: 2.8, up: 0.9, fall: 0.45, life: 2.1 }), burst({ kind: 2, color: PAPER, color2: '#d8432b', n: 10, size: 0.16, out: 2.4, up: 3.4, fall: 2.6, life: 1.7 }));
  add(shafts([[-30, 5], [-8, 9], [14, 14]].map(([x = 0, b = 0]) => ({ a: [x * 0.6 + 6, 36, -88], b: [b - 6, -1, -20], w0: 3, w1: 8 })), { color: '#ffd08a', k: 0.16 }));
}

// ---------------------------------------------------------------- the frame the floor is locked up in
function forme(B) {
  B.sweep(PTS, [[-0.34, 0], [-0.28, 0.2], [-0.2, 0.26], [0.42, 0.26], [0.52, 0.18], [0.52, -0.7]], ['#8d97a2', '#aeb8c2', '#5d6873', '#8d97a2', '#3f4852']);
  B.sweep(PTS, [[0.06, 0.262], [0.09, 0.285], [0.15, 0.285], [0.18, 0.262]], ['#e8c06a', '#f2d48a', '#b98a3a']);
  // brass quoins that hold it tight, screws at the corners
  for (const [x, z, ry] of [[-4.5, -HZ - 0.1, 0], [1.8, -HZ - 0.1, 0], [7.2, -HZ - 0.1, 0], [-HX - 0.1, -4.4, Math.PI / 2], [-HX - 0.1, 1.2, Math.PI / 2], [HX + 0.1, 2.6, Math.PI / 2], [HX + 0.1, -1.5, Math.PI / 2], [-5.2, HZ + 0.1, 0], [3.6, HZ + 0.1, 0]]) B.at(x, 0.25, z, ry, 1, () => { B.box(1.6, 0.16, 0.42, '#c08f3c', 0, 0, 0, { top: '#f0cd7c' }).drum(0.15, 0.15, 0.06, '#5a4320', 0, 0.16, 0, { n: 10 }); for (let i = 0; i < 5; i++) B.box(0.09, 0.18, 0.5, '#8a6426', -0.62 + i * 0.31, 0, 0); });
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.drum(0.36, 0.34, 0.5, '#5d6873', x * (HX - 0.05), 0, z * (HZ - 0.05), { n: 8, top: '#aeb8c2' }).drum(0.18, 0.12, 0.14, '#e8c06a', x * (HX - 0.05), 0.5, z * (HZ - 0.05), { n: 6 });
}

// ---------------------------------------------------------------- two cabinets with their drawers out
function cabinets(B, seats, labels) {
  const R = rng(4), sort = (/** @type {number} */ k) => cell(SET[Math.floor(noise(k * 1.7, 3) * 25.9)] ?? 'A');
  /** One cabinet along its own x, its face to the court: rows of drawers, each further in and higher than the last, then shut ones up to the cornice. */
  const cabinet = (X, Z, ry, w, rows, high) => {
    const c = Math.cos(ry), s = Math.sin(ry), out = (/** @type {number} */ x, /** @type {number} */ z) => [X + x * c + z * s, Z - x * s + z * c], deep = 1.75, rise = 0.92;
    B.at(X, 0, Z, ry, 1, () => {
      for (let i = 0; i < rows; i++) {
        const y = 0.35 + i * rise, z = -i * deep, m = Math.max(2, Math.round(w / 5.4)), dw = w / m; B.box(w, y + 0.9, 0.3, '#2e1d15', 0, -0.9, z - 0.7);
        for (let k = 0; k < m; k++) {
          const x = -w / 2 + (k + 0.5) * dw, pull = (noise(k * 2.7 + X, i * 3.3) - 0.35) * 0.9, zf = z + deep / 2 + pull; if (noise(k * 3.1 + Z, i * 1.9 + 7) > 0.88 && i > 1) { B.box(dw - 0.1, rise, 0.2, '#6b4a34', x, y - 0.1, z - deep / 2 + 0.3, { top: OAK }); continue; }
          B.box(dw - 0.08, 0.1, deep + 0.5, '#3a261b', x, y - 0.1, zf - deep / 2 - 0.2, { top: '#7a5a42' }).box(dw - 0.06, 0.62, 0.16, '#7a5238', x, y - 0.32, zf, { top: '#c0936a' }).box(dw - 0.06, 0.05, 0.24, '#d8ae7c', x, y + 0.3, zf); for (const e of [-1, 1]) B.box(0.1, 0.42, deep + 0.4, WOOD, x + e * (dw / 2 - 0.08), y - 0.05, zf - deep / 2 - 0.12, { top: OAK });
          B.box(1.0, 0.36, 0.05, '#b98a3a', x, y - 0.2, zf + 0.1, { top: '#f0cd7c' }).box(0.7, 0.08, 0.14, '#e8c47c', x, y - 0.27, zf + 0.16); const [lx = 0, lz = 0] = out(x, zf + 0.135); labels.push({ w: 0.32, h: 0.32, x: lx, y: y - 0.02, z: lz, ry, uv: sort(k * 5 + i * 7 + X), hex: INK });
          const cells = 3; for (let q = 1; q < cells; q++) B.box(0.07, 0.36, deep - 0.1, WOOD, x - dw / 2 + (q * dw) / cells, y, zf - deep / 2 - 0.05, { top: OAK });
          for (let q = 0; q < cells * 4; q++) { const cx = x - dw / 2 + ((Math.floor(q / 4) + 0.24 + (q % 2) * 0.5) * dw) / cells, [sx = 0, sz = 0] = out(cx + (R() - 0.5) * 0.16, zf - 0.42 - (q % 4 > 1 ? 0.72 : 0)); seats.push([sx, y + (q % 4 > 1 ? 0.12 : 0), sz, ry]); }
        }
      }
      // the shut drawers above, the cornice, and lamps on arms that hang over the crowd
      const y0 = 0.35 + rows * rise, z0 = -rows * deep + 0.55, nr = Math.floor((high - y0) / 0.98), nc = Math.round(w / 2.7); B.box(w + 0.5, high + 1.6, 1.4, '#3a261b', 0, -1, z0 - 0.85, { top: WOOD }); for (let i = 0; i < nr; i++) for (let k = 0; k < nc; k++) { const x = -w / 2 + ((k + 0.5) * w) / nc, o = noise(k * 1.3 + X, i * 2.1) > 0.7 ? 0.5 : 0.1; B.box(w / nc - 0.14, 0.84, 0.2 + o, '#6b4a34', x, y0 + i * 0.98 + 0.06, z0 - 0.1 + o / 2, { top: '#a67c58' }).box(0.5, 0.08, 0.1, '#e8c47c', x, y0 + i * 0.98 + 0.42, z0 + 0.05 + o); }
      B.box(w + 1.1, 0.34, 2.2, '#8a5f40', 0, high + 0.5, z0 - 0.7, { top: '#d8ae7c' }).box(w + 0.8, 0.24, 1.9, WOOD, 0, high + 0.26, z0 - 0.7);
      for (let k = 0; k <= nc; k += 3) { const x = -w / 2 + (k * w) / nc; B.bar([x, high + 0.4, z0], [x, high + 0.9, z0 + 1.7], 0.09, '#3f4852').drum(0.42, 0.16, 0.34, '#28323c', x, high + 0.62, z0 + 1.8, { n: 12 }).ball(0.2, '#ffd894', x, high + 0.62, z0 + 1.8, { glow: 1.4 }); }
    });
  };
  cabinet(-8.6, -14.2, 0.16, 15.6, 4, 7.4); cabinet(-13.4, -2.6, 1.42, 15.5, 5, 9.2); cabinet(-20.6, -17.4, 0.75, 9, 1, 12.6);
}

// ---------------------------------------------------------------- the pile of books
function books(add, B, seats) {
  const names = ['Glyphfield', 'Katagami', 'Atlas', 'Turboslide', 'Prototemplate', 'Podium'], hues = ['#b8402c', '#24304a', '#2f7480', '#c98b34', '#6b2f3a', '#e9dcc0'], spine = /** @type {any[]} */ ([]), R = rng(8), H = 1.18; let id = 0;
  for (const [X = 0, Z = 0, ry = 0, w = 7, d = 4.6, n = 1] of [[12.6, -13.2, -0.52, 7.4, 4.4, 1], [14.6, -7.4, -0.95, 7.2, 4.6, 1], [15.6, -15.6, -0.6, 8.4, 5, 3], [17.8, -9.0, -0.98, 8.2, 5, 3], [18.2, -2.0, -1.32, 7.8, 5, 2], [20.6, -14.6, -0.8, 8.6, 5.4, 5], [22, -5.6, -1.15, 8.6, 5.4, 4]]) for (let i = 0; i < n; i++) {
    const a = ry + (noise(i * 3.1 + X, Z) - 0.5) * 0.22, k = id++ % 6, hue = hues[k] ?? RED, y = -0.5 + i * H; B.at(X, y, Z, a, 1, () => { B.box(w - 0.24, H - 0.24, d - 0.24, '#cdb68c', 0.08, 0.12, -0.04, { top: '#f6e8c8' }).box(w, 0.13, d, hue, 0, 0, 0).box(w, 0.13, d, hue, 0, H - 0.13, 0, { top: hue }).put(new THREE.CylinderGeometry(H / 2, H / 2, w, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), hue, 0, H / 2, d / 2 - 0.12, { s: [1, 1, 0.42] }); for (let q = 0; q < 5; q++) B.box(w - 0.2, 0.012, 0.01, '#a08a62', 0.1, 0.24 + q * 0.16, -d / 2 + 0.09); for (const e of [-1, 1]) B.box(0.16, H + 0.02, 0.36, '#e8c47c', e * (w / 2 - 0.7), -0.01, d / 2 + 0.03); });
    const c = Math.cos(a), s = Math.sin(a); spine.push({ w: 4.2, h: 0.7, x: X + s * (d / 2 + 0.17), y: y + H / 2, z: Z + c * (d / 2 + 0.17), ry: a, uv: [0, 1 - (k + 1) / 6, 1, 1 - k / 6] });
    if (i === n - 1) for (let q = 0; q < 16; q++) { const lx = -w / 2 + 0.6 + ((q % 8) + R() * 0.4) * ((w - 1) / 8), lz = d / 2 - 0.5 - (q > 7 ? 1.2 : 0); seats.push([X + lx * c + lz * s, y + H, Z - lx * s + lz * c, a]); }
  }
  const t = picture(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; names.forEach((q, i) => { g.fillStyle = i === 5 ? INK : '#ffe9b8'; g.font = `${i % 2 ? '800' : 'italic 700'} 62px ${i % 2 ? FACE : 'Georgia, serif'}`; g.fillText(q, w / 2, (i + 0.5) * (h / 6) + 3, w - 30); }); });
  add(panels(spine, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, depthWrite: false })));
}

// ---------------------------------------------------------------- a word in giant type at the edge of the forme: it jumps when a blow lands, letter by letter
function hop(add, type) {
  const word = 'GLYPHFIELD', body = new RoundedBoxGeometry(1.3, 1.5, 1.1, 2, 0.07), front = new THREE.PlaneGeometry(1.14, 1.14).translate(0, 0.02, 0.556), mark = (g, k) => g.setAttribute('leg', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); mark(body, 0); mark(front, 1);
  const g = mergeGeometries([body, front.toNonIndexed()]), n = word.length, iU = new Float32Array(n * 2), d = new THREE.Object3D(), jump = 'for (int i = 0; i < 4; i++) { vec4 h = uHits[i]; float age = uNow - h.z - distance(at.xz, h.xy)*.055, u = clamp(age*1.5, 0., 1.); lift += h.w*1.5*4.*u*(1. - u); tilt += h.w*sin(u*3.14159)*(fract(at.x*3.7) - .5)*.8; }';
  const m = new THREE.InstancedMesh(g, patch(new THREE.MeshStandardMaterial({ roughness: 0.45 }), 'typehop', { u: { uAt: { value: type } }, vp: 'attribute float leg; attribute vec2 iU; varying float vL; varying vec2 vQ;', v: `vL = leg; vQ = (iU + clamp(uv, .02, .98))/vec2(8., 4.); vec3 at = instanceMatrix[3].xyz; float lift = 0., tilt = 0.; ${jump} transformed.xy = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt))*transformed.xy; transformed.y += lift;`, fp: 'uniform sampler2D uAt; varying float vL; varying vec2 vQ;', map: 'if (vL > .5) { float a = texture2D(uAt, vQ).a; if (a < .45) discard; diffuseColor.rgb = vec3(.03, .035, .06); }' }), n);
  [...word].forEach((ch, i) => { d.position.set(-1.2 + i * 1.52 + (noise(i, 3) - 0.5) * 0.16, 0.42 + noise(i * 2, 5) * 0.12, -11.6 - noise(i, 8) * 0.5); d.rotation.set(0, (noise(i * 3, 1) - 0.5) * 0.36, (noise(i * 5, 2) - 0.5) * 0.12); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, C(['#c08a52', '#a9b2bc', '#8f5a34', '#cfd6dc'][Math.floor(noise(i * 7, 4) * 3.99)] ?? OAK)); const k = SET.indexOf(ch); iU.set([k % 8, 3 - Math.floor(k / 8)], i * 2); });
  g.setAttribute('iU', new THREE.InstancedBufferAttribute(iU, 2)); m.frustumCulled = false; m.receiveShadow = true; add(m);
}

// ---------------------------------------------------------------- the event: an O that has got away rolls along the dunes
function roller(add, tick) {
  const o = new THREE.Shape(), R = 5.2; o.absellipse(0, 0, R, R, 0, TAU, false, 0); const hole = new THREE.Path(); hole.absellipse(0, 0, R * 0.48, R * 0.78, 0, TAU, true, 0); o.holes.push(hole);
  const m = pile().put(new THREE.ExtrudeGeometry(o, { depth: 1.9, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -0.95), '#2f7480', 0, 0, 0, { top: '#7fc0bc' }).mesh({ rough: 0.5, shade: 1 }); m.visible = false; add(m);
  tick(() => { const u = gU.uShow.value; m.visible = u >= 0; if (u < 0) return; const x = 34 - 62 * u; m.position.set(x, R + 0.4, -31); m.rotation.z = (34 - x) / R; });
}

// ---------------------------------------------------------------- the two letters going up
function hero(add, tick) {
  const X = 9.6, Z = -37, Y = 0.9, S = 10.4, P = parts(), L = parts();
  P.add(paint(letter('A', S).translate(X - 4.6, Y, Z), '#b5321f', '#e6583c'), '#b5321f', '#e6583c').add(letter('a', S, 0.15).translate(X + 6.6, Y, Z), '#161d2e', '#33405e');
  // plinth, stairs, a gallery on the bar of the A
  P.box(X + 1.2, Y - 2.2, Z, 25, 4.4, 5, '#b98e5e', '#e9cfa2').box(X + 1.2, Y - 0.1, Z, 25.8, 0.24, 5.8, '#fff0d2'); for (let i = 0; i < 9; i++) P.box(X - 3.7, Y - 0.3 - i * 0.36, Z + 2.9 + i * 0.4, 5 + i * 0.3, 0.36, 0.5, '#dcbf90', '#f7e3bd');
  // scaffolding up the thin side of the A
  const s = (x, y, z) => [X - 9.6 + x, Y + y, Z + z];
  for (let i = 0; i < 4; i++) for (const z of [-1.1, 1.1]) P.bar(s(i * 1.7, 0, z), s(i * 1.7, 9.6 - (3 - i) * 0.6, z), 0.12, '#5a6470');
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
  tick(() => { const t = U.uT.value; jib.rotation.y = 0.35 + Math.sin(t * 0.06) * 0.36; load.rotation.set(Math.sin(t * 0.7) * 0.04, Math.sin(t * 0.2) * 0.6, Math.cos(t * 0.6) * 0.05); load.position.x = -9.4 + Math.sin(t * 0.09) * 1.6; });
}

// ---------------------------------------------------------------- the train that sets words
function train(add, tick, sorts) {
  const Z = -26, Y = 0.9, P = parts(); P.box(0, Y - 0.2, Z, 150, 0.4, 2.2, '#9b7048', '#c99d6b').box(0, Y + 0.08, Z - 0.6, 150, 0.12, 0.14, '#59636e').box(0, Y + 0.08, Z + 0.6, 150, 0.12, 0.14, '#59636e');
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
  tick(() => { cars.position.x = ((U.uT.value * 1.25 + 40) % 150) - 48; });
}

// ---------------------------------------------------------------- what is lying about, and what flies
function ruins(add, labels) {
  const P = parts(), put = [['R', -22, -56, 13, 0.3, -0.12, 2], ['E', 58, -66, 15, -0.4, 0.1, 3], ['S', 52, -34, 12, -0.8, 0.16, 3], ['A', -52, -44, 16, 0.7, 0.14, 3.6], ['E', -44, -14, 9, 1.2, -0.2, 2], ['R', 4, -96, 20, 0, -0.08, 4]];
  for (const [ch, x, z, s, ry, roll, sink] of put) P.add(letter(ch, +s, 0.22).rotateZ(+roll).rotateY(+ry).translate(+x, heightAt(+x, +z) - +sink, +z), '#c79a62', '#f4e2bd');
  // loose type by the way out and at the ends of the case: metal and wood, a letter on every face
  const R = rng(12); for (const [x, z, s, ry, y, ch] of /** @type {[number, number, number, number, number, string][]} */ ([[12.2, 3.4, 1.4, 0.4, -0.4, 'G'], [13.6, 1.9, 1.1, -0.5, -0.4, 'K'], [12.4, 3.2, 1.0, 0.1, 1.0, 'R'], [-11.4, 7.4, 1.4, 1.3, -0.5, 'S'], [-10.6, 9.2, 1.1, 0.7, -0.5, 'E']])) {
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
  const n = 12, R = rng(7), s = new Float32Array(n), m = new THREE.InstancedMesh(dart, patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#fff3d9', emissiveIntensity: 0.25 }), 'darts', { vp: 'attribute float s;', v: 'float a = -(uT*(.07 + s*.04) + s*39.), b = .35 + .2*sin(uT*.8 + s*20.), r = 9. + s*8.; transformed.xy = mat2(cos(b), sin(b), -sin(b), cos(b))*transformed.xy; transformed.x += r; transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*transformed.xz; transformed.y += sin(uT*.6 + s*17.)*1.3;' }), n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { s[i] = R(); m.setMatrixAt(i, M.makeTranslation(-14 + R() * 32, 8 + R() * 4, -24 - R() * 14)); } dart.setAttribute('s', new THREE.InstancedBufferAttribute(s, 1)); m.frustumCulled = false; add(m);
}
