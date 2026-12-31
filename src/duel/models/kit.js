// The kit every fighter is built with: rounded solids, bevelled marks, turned shapes, gears, voxels and painted
// panels. A kit belongs to one fighter, so its materials share that fighter's own flash, tint and burn-away.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from '../gfx.js';

export { THREE, mergeGeometries };
export const TAU = Math.PI * 2;
export const FACE = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';
export function rng(/** @type {number} */ seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function kit() {
  const u = { uFlash: { value: new THREE.Color(0, 0, 0) }, uTint: { value: new THREE.Color(0, 0, 0) }, uGone: { value: 0 }, uEdge: { value: new THREE.Color('#ffffff') } };
  const mats = new Map(), trash = /** @type {any[]} */ ([]);
  /** Give any lit or unlit material this fighter's flash, tint and burn. */
  function alive(m) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix*q;\n#endif\nvWp = (modelMatrix*q).xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uFlash, uTint, uEdge; uniform float uGone; varying vec3 vWp; ${NOISE}`)
        .replace('#include <opaque_fragment>', `
          float burn = 0.; if (uGone > 0.) { float n = fbm(vWp.xy*2.4 + vWp.z*1.7)*1.25 - .12 + (vWp.y*.09); float cut = uGone*1.25 - .1; if (n < cut) discard; burn = 1. - smoothstep(0., .09, n - cut); }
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
  const lit = (color, k = 1, o = {}) => alive(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o }));
  function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
    const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
    parent?.add(o);
    return o;
  }
  const group = (x = 0, y = 0, z = 0, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
  /** A picture painted at `w` by `h`; `draw(g, w, h)`. */
  function tex(w, h, draw, { pixel = false } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (pixel) { t.magFilter = THREE.NearestFilter; }
    // a material's key is its words as JSON, and a texture left to itself writes its whole picture into that
    /** @type {any} */ (t).toJSON = () => t.uuid;
    trash.push(t);
    return t;
  }
  const panel = (w, h, t, m = {}) => { const o = mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: t, rough: 0.5, ...m })); o.castShadow = false; return o; };
  function dispose(root) { root.traverse((o) => o.geometry?.dispose()); for (const x of trash) x.dispose(); }
  return { u, mat, lit, alive, mesh, group, tex, panel, dispose };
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
