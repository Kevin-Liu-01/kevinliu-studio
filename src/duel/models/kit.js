// The kit every fighter is built with: rounded solids, bevelled marks, turned shapes, gears, voxels and painted
// panels. A kit belongs to one fighter, so its materials share that fighter's own flash, tint and burn-away.
import { once } from '../once.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from '../gfx.js';

export { THREE, mergeGeometries };
export const TAU = Math.PI * 2;
export const FACE = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';
export function rng(/** @type {number} */ seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Finishes a plain surface cannot give, added to three's own lit material before the rim light. */
const LOOKS = /** @type {Record<string, string>} */ ({
  foil: `{ float b = dot(vWp, vec3(.9, 1.3, .7))*1.1 + dot(normal, vec3(1.7, 2.3, .6)) + rimF*1.4; vec3 hue = .5 + .5*cos(6.28318*(b + vec3(0., .33, .67))); float ln = smoothstep(.35, .5, abs(fract(b*2.2) - .5)); outgoingLight = outgoingLight*(.62 + .5*hue) + hue*(.10 + .22*rimF + .10*ln); }`,
  gem: `{ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 hue = .5 + .5*cos(6.28318*(nv*1.3 + normal.x*.4 + vec3(0., .33, .67))); outgoingLight = outgoingLight*(.55 + .75*pow(1. - nv, 1.5)) + diffuseColor.rgb*hue*.35 + vec3(.5)*pow(1. - nv, 4.) + totalEmissiveRadiance*.4*(1. + sin(uKit*2.2 + vWp.y*3.)*.35); }`,
  energy: `{ float f = fbm(vWp.xy*3.2 + vec2(vWp.z*2., -uKit*1.6)); float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); outgoingLight = totalEmissiveRadiance*(.45 + .9*f + .7*nv*nv); }`,
});

export function kit() {
  const u = { uFlash: { value: new THREE.Color(0, 0, 0) }, uTint: { value: new THREE.Color(0, 0, 0) }, uGone: { value: 0 }, uEdge: { value: new THREE.Color('#ffffff') }, uRim: { value: 0.55 }, uKit: { value: 0 } };
  const mats = new Map(), trash = /** @type {any[]} */ ([]);
  /** Give any lit or unlit material this fighter's flash, tint and burn. */
  function alive(m, look = '') {
    if (look) m.customProgramCacheKey = () => look;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix*q;\n#endif\nvWp = (modelMatrix*q).xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uFlash, uTint, uEdge; uniform float uGone, uRim, uKit; varying vec3 vWp; ${NOISE}`)
        .replace('#include <opaque_fragment>', `
          float burn = 0.; if (uGone > 0.) { float n = fbm(vWp.xy*2.4 + vWp.z*1.7)*1.25 - .12 + (vWp.y*.09); float cut = uGone*1.25 - .1; if (n < cut) discard; burn = 1. - smoothstep(0., .09, n - cut); }
          #ifdef STANDARD
          float rimF = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
          ${LOOKS[look] ?? ''}
          outgoingLight += uEdge*rimF*uRim*(.35 + .65*clamp(normal.y*.5 + .6, 0., 1.));
          #endif
          outgoingLight = mix(outgoingLight, uFlash, clamp(max(uFlash.r, max(uFlash.g, uFlash.b)), 0., 1.)*.82) + uTint*(.3 + .7*smoothstep(1.8, 0., vWp.y)) + uEdge*burn*3.;
          #include <opaque_fragment>`);
    };
    trash.push(m);
    return m;
  }
  /** A surface: colour and what it is made of. Same words, same material. */
  function mat(color, o = {}) {
    const key = color + JSON.stringify(o, (k, v) => (v?.isTexture ? v.uuid : v));
    if (!mats.has(key)) {
      const { rough = 0.45, metal = 0, glow = 0, coat = 0, ...rest } = o;
      const M = coat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
      mats.set(key, alive(new M({ color, roughness: rough, metalness: metal, ...(coat ? { clearcoat: coat, clearcoatRoughness: 0.15 } : {}), ...(glow ? { emissive: rest.emissive ?? color, emissiveIntensity: glow } : {}), ...rest })));
    }
    return mats.get(key);
  }
  /** Card foil: bands of colour that slide as it turns or the camera moves. `k` how strong. */
  const foil = (color = '#dfe4ff', o = {}) => { const key = `foil${color}${JSON.stringify(o, (_, v) => (v?.isTexture ? v.uuid : v))}`; if (!mats.has(key)) { const { rough = 0.22, metal = 0.75, ...rest } = o; mats.set(key, alive(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest }), 'foil')); } return mats.get(key); };
  /** Cut crystal: dark and clear face on, bright at its edges, lit from inside. Give it flat faces (`gem`, `shard`). */
  const crystal = (color = '#9fd8ff', o = {}) => { const key = `gem${color}${JSON.stringify(o)}`; if (!mats.has(key)) { const { rough = 0.08, metal = 0.1, glow = 0.35, ...rest } = o; mats.set(key, alive(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true, emissive: color, emissiveIntensity: glow, ...rest }), 'gem')); } return mats.get(key); };
  /** Energy: hot in the middle, moving, blooming at `k` over 1. For cores, vents, blades of light. */
  const energy = (color, k = 1.6, o = {}) => { const key = `energy${color}${k}${JSON.stringify(o)}`; if (!mats.has(key)) mats.set(key, alive(new THREE.MeshStandardMaterial({ color: '#000000', roughness: 1, emissive: new THREE.Color(color), emissiveIntensity: k, ...o }), 'energy')); return mats.get(key); };
  const lit = (color, k = 1, o = {}) => alive(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o }));
  function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
    const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
    parent?.add(o);
    return o;
  }
  const group = (x = 0, y = 0, z = 0, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
  /** A picture painted at `w` by `h`; `draw(g, w, h)`. `live` if it is painted on again. */
  function tex(w, h, draw, { pixel = false, live = false } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (pixel) { t.magFilter = THREE.NearestFilter; }
    // a material's key is its words as JSON, and a texture left to itself writes its whole picture into that
    /** @type {any} */ (t).toJSON = () => t.uuid;
    trash.push(t);
    return live ? t : once(t);
  }
  const panel = (w, h, t, m = {}) => { const o = mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: t, rough: 0.5, ...m })); o.castShadow = false; return o; };
  function dispose(root) { root.traverse((o) => o.geometry?.dispose()); for (const x of trash) x.dispose(); }
  return { u, mat, lit, foil, crystal, energy, alive, mesh, group, tex, panel, dispose };
}

// ---------------------------------------------------------------- shapes
export const rbox = (w, h, d, r = 0.06, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r, h, n = 32, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
export const ball = (r, n = 28) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const tor = (r, t, n = 48, arc = TAU) => new THREE.TorusGeometry(r, t, 14, n, arc);
export const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const tube = (pts, r = 0.04, n = 48, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.5), n, r, 8, closed);
/** A rod between two points. */
export function rod(a, b, r = 0.04, n = 10) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.add(B).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); }
/** A closed outline from points; a point `[x, y, r]` is rounded by r. */
export function poly(pts, Kind = THREE.Shape) {
  const s = new Kind(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y, r = 0] = pts[i], [px, py] = pts[(i + n - 1) % n], [nx, ny] = pts[(i + 1) % n];
    const a = Math.hypot(px - x, py - y), b = Math.hypot(nx - x, ny - y), k = Math.min(r, a / 2, b / 2);
    const ax = x + ((px - x) / a) * k, ay = y + ((py - y) / a) * k, bx = x + ((nx - x) / b) * k, by = y + ((ny - y) / b) * k;
    if (i) s.lineTo(ax, ay); else s.moveTo(ax, ay);
    if (k) s.quadraticCurveTo(x, y, bx, by);
  }
  s.closePath();
  return s;
}
export const holed = (shape, ...holes) => { shape.holes.push(...holes); return shape; };
/** A mark given thickness, with a bevel, centred on its depth. */
export function slab(shape, d = 0.3, bevel = 0.05, seg = 4, curve = 24, offset = -bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, d - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: offset, bevelSegments: seg, curveSegments: curve });
  return g.translate(0, 0, -(d - bevel * 2) / 2);
}
/** A gear's outline: `n` square teeth between radii r0 and r1. `from`..`to` (0..1) leaves a gap. */
export function gearShape(n, r0, r1, bore = 0, tooth = 0.5) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = (TAU / n) * tooth; for (const [q, r] of [[a - w * 0.62, r0], [a - w * 0.42, r1], [a + w * 0.42, r1], [a + w * 0.62, r0]]) p.push([Math.cos(q) * r, Math.sin(q) * r]); }
  const s = poly(p);
  if (bore) { const h = new THREE.Path(); h.absarc(0, 0, bore, 0, TAU, true); s.holes.push(h); }
  return s;
}
/** Put solids of one material together as one. */
export const fuse = (...gs) => mergeGeometries(gs.flat().map((g) => { const x = g.index ? g.toNonIndexed() : g; return x; }));
/** Solid pixels: `at(x, y, z)` gives a colour or null; only cubes with an open side are kept. */
export function voxels(k, w, h, d, size, at, m = {}) {
  const get = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? null : at(x, y, z)), out = [];
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = get(x, y, z);
    if (c && !(get(x - 1, y, z) && get(x + 1, y, z) && get(x, y - 1, z) && get(x, y + 1, z) && get(x, y, z - 1) && get(x, y, z + 1))) out.push([x, y, z, c]);
  }
  const o = new THREE.InstancedMesh(new THREE.BoxGeometry(size * 1.001, size * 1.001, size * 1.001), k.mat('#ffffff', { rough: 0.62, ...m }), out.length), M = new THREE.Matrix4(), C = new THREE.Color();
  out.forEach(([x, y, z, c], i) => { M.makeTranslation((x - w / 2 + 0.5) * size, (y + 0.5) * size, (z - d / 2 + 0.5) * size); o.setMatrixAt(i, M); o.setColorAt(i, C.set(c)); });
  o.castShadow = true; o.receiveShadow = true;
  return o;
}

/** A brilliant, `n` sides: use with `k.crystal`. */
export const gem = (r = 0.2, n = 6, up = 0.55, down = 1.1) => new THREE.LatheGeometry([[0.001, -down * r], [r, 0], [r * 0.62, up * r * 0.7], [0.001, up * r * 0.7]].map(([x, y]) => new THREE.Vector2(x, y)), n).toNonIndexed();
/** A long splinter of crystal standing on its point, `h` high. */
export const shard = (r = 0.12, h = 0.7, n = 5, lean = 0) => { const g = new THREE.LatheGeometry([[0.001, 0], [r, h * 0.3], [r * 0.86, h * 0.62], [0.001, h]].map(([x, y]) => new THREE.Vector2(x, y)), n).toNonIndexed(); return lean ? g.rotateZ(lean) : g; };
/** A limb, horn, tail or cable that changes thickness along its way: `pts` its path, `rs` radii along it. `flat` squashes it sideways. */
export function limb(/** @type {number[][]} */ pts, /** @type {number[]} */ rs, n = 28, sides = 12, flat = 1) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5), fr = c.computeFrenetFrames(n, false), pos = [], ix = [], R = (/** @type {number} */ t) => { const q = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(q)), f = q - i, e = f * f * (3 - 2 * f); return rs[i] * (1 - e) + rs[i + 1] * e; };
  const p = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, p); const r = R(i / n), N = fr.normals[i], B = fr.binormals[i]; for (let j = 0; j < sides; j++) { const a = (j / sides) * TAU; v.copy(p).addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r * flat); pos.push(v.x, v.y, v.z); if (i) { const b = i * sides + j, d = i * sides + ((j + 1) % sides); ix.push(b - sides, d - sides, b, d - sides, d, b); } } }
  for (const [e, w] of [[0, 1], [n, -1]]) { c.getPointAt(e / n, p); const t = c.getTangentAt(e / n), k = pos.length / 3; p.addScaledVector(t, -w * R(e / n) * 0.55); pos.push(p.x, p.y, p.z); for (let j = 0; j < sides; j++) { const a = e * sides + j, b = e * sides + ((j + 1) % sides); if (w > 0) ix.push(k, b, a); else ix.push(k, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- sculpting
// A body is a distance: how far a point is from its skin, minus inside. Join parts with `join` and they flow into one another.
export const sd = {
  ball: (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r,
  /** A ball squashed to three radii. */
  egg: (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = Math.hypot(a, b, c), q = Math.hypot(a / rx, b / ry, c / rz); return q < 1e-6 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / q; },
  /** A bone from a to b, `r0` thick at a and `r1` at b. */
  bone: (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - (r0 + (r1 - r0) * t); },
  /** A box of half sizes hx, hy, hz with corners rounded by r. */
  box: (x, y, z, cx, cy, cz, hx, hy, hz, r = 0.05) => { const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r, c = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r; },
  /** Both, melted together over `k`. */
  join: (a, b, k = 0.12) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; },
  /** a with b cut out of it, the edge softened by `k`. */
  cut: (a, b, k = 0.04) => { const h = Math.max(k - Math.abs(a + b), 0) / k; return Math.max(a, -b) + h * h * k * 0.25; },
};
/**
 * Skin a distance: `f(x, y, z)` in the box `lo` to `hi`, in cells of `cell` metres (0.05 to 0.07 for a body, 0.03 for a head).
 * `color(x, y, z, nx, ny, nz)` gives each corner its colour (a hex string), for stripes, bellies, markings; the mesh then wants a
 * material with `vertexColors: true`. Mirrored bodies: use Math.abs(x) in `f`. Costs about (cells) x (cost of f): stay under 120,000 cells.
 */
export function sculpt(/** @type {number[]} */ lo, /** @type {number[]} */ hi, /** @type {number} */ cell, /** @type {(x: number, y: number, z: number) => number} */ f, /** @type {any} */ color = null) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[at(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], ix = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], d = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { d[c] = D[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (d[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const t = d[a] / (d[a] - d[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * cell, lo[1] + (j + sy / n) * cell, lo[2] + (k + sz / n) * cell);
  }
  const quad = (a, b, c, e, flip) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; if (flip) ix.push(a, c, b, a, e, c); else ix.push(a, b, c, a, c, e); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = D[at(i, j, k)] < 0;
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  // onto the skin itself, with the skin's own slope: smooth at any cell size
  const N = new Float32Array(pos.length), e = cell * 0.35, col = color ? new Float32Array(pos.length) : null, C = new THREE.Color();
  for (let q = 0; q < pos.length; q += 3) { let gx = 0, gy = 0, gz = 0; for (let r = 0; r < 2; r++) { const x = pos[q], y = pos[q + 1], z = pos[q + 2]; gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!r) { const w = Math.max(-cell, Math.min(cell, f(x, y, z))) * 0.8; pos[q] -= gx * w; pos[q + 1] -= gy * w; pos[q + 2] -= gz * w; } } N.set([gx, gy, gz], q); if (col) { C.set(color(pos[q], pos[q + 1], pos[q + 2], gx, gy, gz)); col.set([C.r, C.g, C.b], q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix); return g;
}

// ---------------------------------------------------------------- a living face
/**
 * Two eyes on a face, as one group: glossy, lit from above, with a bright glint, a coloured iris and a lid that blinks. Put it on the
 * head with its middle between the eyes; they look along +z. `gap` from the middle to each, `w` and `h` half an eye's size, `slant` over 0
 * is fierce. `look(t, a)` once a tick: blinks, narrows as the fighter charges, shuts when it is hurt.
 */
export function eyes(/** @type {any} */ k, { iris = '#3fa9ff', white = '#ffffff', lid = '#26324a', gap = 0.24, w = 0.13, h = 0.17, slant = 0.25, turn = 0.25, depth = 0.4 } = {}) {
  const g = k.group(), tex = k.tex(128, 160, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => {
    c.fillStyle = white; c.fillRect(0, 0, W, H); const r = c.createLinearGradient(0, H * 0.16, 0, H * 0.94); r.addColorStop(0, '#0a0e18'); r.addColorStop(0.5, iris); r.addColorStop(1, '#ffffff');
    c.fillStyle = '#0a0e18'; c.beginPath(); c.ellipse(W / 2, H * 0.52, W * 0.36, H * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = r; c.beginPath(); c.ellipse(W / 2, H * 0.54, W * 0.3, H * 0.35, 0, 0, TAU); c.fill();
    c.fillStyle = '#05070d'; c.beginPath(); c.ellipse(W / 2, H * 0.5, W * 0.13, H * 0.21, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(W * 0.38, H * 0.33, W * 0.1, H * 0.1, 0, 0, TAU); c.ellipse(W * 0.63, H * 0.7, W * 0.045, H * 0.045, 0, 0, TAU); c.fill();
  }), face = k.mat('#ffffff', { map: tex, rough: 0.12, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.28 }), skin = k.mat(lid, { rough: 0.5, side: THREE.DoubleSide }), lids = /** @type {any[]} */ ([]);
  for (const s of [-1, 1]) {
    const e = k.group(s * gap, 0, 0, g); e.rotation.set(0, s * turn, -s * slant); const q = new THREE.SphereGeometry(1, 24, 18), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.5 + 0.5, p.getY(i) * 0.5 + 0.5);
    const b = k.mesh(q, face, 0, 0, 0, e); b.scale.set(w, h, w * depth); b.castShadow = false; const l = k.mesh(new THREE.SphereGeometry(1.06, 20, 8, 0, TAU, 0, Math.PI / 2), skin, 0, 0, 0, e); l.scale.set(w, h, w * depth * 1.12); l.castShadow = false; lids.push(l);
  }
  return { g, look(/** @type {number} */ t, /** @type {any} */ a) { const b = Math.pow(Math.max(0, Math.sin(t * 0.9 + gap * 40)), 90), shut = Math.min(1, Math.max(b, a.hurt * 1.1, 0.12 + a.charge * 0.2 + a.strike * 0.12)); for (const l of lids) { l.rotation.x = -1.45 + shut * 1.5; l.scale.y = h * (1 + shut * 0.02); } } };
}
