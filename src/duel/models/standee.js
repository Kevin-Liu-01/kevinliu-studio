// A fighter with no model of its own yet (models/cast/): its card, standing. A thick piece with a metal edge, printed on both
// sides so that yours can be read from behind, held over a stand in the card's colours.
import { THREE, fuse, poly, rbox, slab, cyl, tor } from './kit.js';
import { CAST } from '../cast.js';
import { camera } from '../gfx.js';

const W = 1.72, H = W * 1.397, R = 0.09, D = 0.15;
const outline = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ r) => poly([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]]);
/** The printed side: the card's outline, with the picture laid over all of it. */
function sheet() {
  const g = new THREE.ShapeGeometry(outline(W, H, R), 10), p = /** @type {any} */ (g.attributes.position), uv = /** @type {any} */ (g.attributes.uv);
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  return g;
}

/** Fetches the card's face, then gives the builder `model()` calls. Rejects when the face will not load. */
export async function standee(/** @type {string} */ id) {
  const { card, energy, deep } = CAST[id], face = new Image(); face.src = card; await face.decode();
  return (/** @type {any} */ k) => {
    const g = k.group(), stand = k.group(0, 0, 0, g), body = k.group(0, 0.42 + H / 2, 0, stand), at = new THREE.Vector3(); let turn = 0;
    k.mesh(slab(outline(W + 0.07, H + 0.07, R + 0.03), D, 0.035), k.mat(deep, { rough: 0.28, metal: 0.55, coat: 0.6 }), 0, 0, 0, body);
    const print = k.mat('#ffffff', { map: k.tex(face.naturalWidth, face.naturalHeight, (/** @type {any} */ c, /** @type {number} */ w, /** @type {number} */ h) => c.drawImage(face, 0, 0, w, h)), rough: 0.42 });
    for (const s of [1, -1]) { const m = k.mesh(sheet(), print, 0, 0, s * (D / 2 + 0.004), body); m.castShadow = false; if (s < 0) m.rotation.y = Math.PI; }
    // the stand: a weighted foot, a lit ring, and two clips that stop short of the card
    k.mesh(fuse(cyl(0.62, 0.13, 48, 0.54).translate(0, 0.065, 0), rbox(0.11, 0.2, 0.3, 0.04).translate(-0.34, 0.2, 0), rbox(0.11, 0.2, 0.3, 0.04).translate(0.34, 0.2, 0)), k.mat(deep, { rough: 0.35, metal: 0.4 }), 0, 0, 0, stand);
    const glow = k.mat(energy, { glow: 0.9, rough: 0.4 }), ring = k.mesh(tor(0.46, 0.028).rotateX(Math.PI / 2), glow, 0, 0.14, 0, stand);
    return { g, tick(/** @type {number} */ t, /** @type {any} */ a) {
      // a flat fighter facing the other is seen edge-on: it turns part of the way to whoever is looking, with the nearer side
      g.worldToLocal(at.copy(camera.position)); const to = Math.atan(at.x / (Math.abs(at.z) < 1e-3 ? 1e-3 : at.z)), aim = Math.max(-0.75, Math.min(0.75, to * 0.7)) * (1 - a.strike);
      turn += (aim - turn) * 0.12; stand.rotation.y = turn;
      const shake = a.hurt * Math.sin(t * 38);
      body.position.set(shake * 0.05, 0.42 + H / 2 + Math.sin(t * 1.7) * 0.035 + a.charge * 0.12, a.strike * 0.3 - a.charge * 0.1);
      body.rotation.set(a.strike * 0.34 - a.charge * 0.2 - a.hurt * 0.16 + a.go * 0.12, Math.sin(t * 0.9) * 0.1 * (1 - a.charge), Math.sin(t * 1.1) * 0.014 + shake * 0.05);
      ring.scale.setScalar(1 + a.charge * 0.22 + Math.sin(t * 1.7) * 0.02); glow.emissiveIntensity = 0.9 + Math.sin(t * 1.7) * 0.15 + a.charge * 2 - a.hurt * 0.5;
    } };
  };
}
