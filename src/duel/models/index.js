// The cast as real models: `model(id)` builds one fighter, sized and standing on the ground, facing +z.
import { THREE, kit } from './kit.js';
import { A } from './a.js';
import { B } from './b.js';
import { C } from './c.js';

export const BUILD = { ...A, ...B, ...C };
// every fighter gets about the same presence: the same face area, within a box
const FIT = { area: 5.6, w: 3.0, h: 2.6 };
// a few whose outline is mostly air stand bigger
const PRESENCE = /** @type {Record<string, number>} */ ({ 'kevin-wiki': 1.32, ommc: 1.3, podium: 1.08, 'sandbox-arena': 1.12, atlas: 1.1, relay: 1.05, mailroom: 1.12, sevenfold: 1.1, prototemplate: 1.1, ariadne: 1.1 });
const still = { charge: 0, strike: 0, hurt: 0, go: 0 };

/** @returns {{ root: any, tick: (t: number, a: any) => void, size: any, u: any, dispose: () => void }} */
export function model(/** @type {string} */ id, /** @type {string} */ energy = '#ffffff') {
  const k = kit(), make = BUILD[id] ?? BUILD.elo, m = make(k), root = new THREE.Group(), inner = new THREE.Group();
  inner.add(m.g); root.add(inner);
  for (const t of [0, 0.4, 1.1]) m.tick?.(t, still);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  m.g.traverse((/** @type {any} */ o) => { if (!o.isMesh || o.material.isShaderMaterial) return; if (o.isInstancedMesh) o.computeBoundingBox(); else o.geometry.computeBoundingBox(); const b = (o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld); if (Number.isFinite(b.min.x)) box.union(b); });
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), f = Math.min(Math.sqrt(FIT.area / (s.x * s.y)), FIT.w / s.x, FIT.h / s.y) * (PRESENCE[id] ?? 1);
  inner.scale.setScalar(f); inner.position.set(-c.x * f, -box.min.y * f, -c.z * f);
  k.u.uEdge.value.set(energy);
  return { root, u: k.u, size: s.multiplyScalar(f), tick: (t, a) => m.tick?.(t, a), dispose: () => k.dispose(root) };
}
