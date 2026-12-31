// The cast as real models: after `loadModel(id)`, `model(id)` builds one fighter, sized and standing on the ground, facing +z.
import { THREE, kit, rbox } from './kit.js';
import { standee } from './standee.js';

// one file a fighter (`cast/<id>.js`), fetched when a team that has it is dealt
const FILES = /** @type {Record<string, () => Promise<any>>} */ (import.meta.glob('./cast/*.js')), BUILD = /** @type {Record<string, any>} */ ({}), FORMS = /** @type {Record<string, any>} */ ({});
export const IDS = Object.keys(FILES).map((f) => f.slice(7, -3));
// a fighter with no file yet stands as its own card (standee.js); one whose file will not load, as a plain block, and the battle goes on
const block = (/** @type {any} */ k) => { const g = k.group(); k.mesh(rbox(1.6, 2, 0.5, 0.2), k.mat('#dfe4ec', { rough: 0.4 }), 0, 1, 0, g); return { g }; };
export async function loadModel(/** @type {string} */ id) { if (BUILD[id]) return; try { const file = FILES[`./cast/${id}.js`]; const m = file ? await file() : null; FORMS[id] = m?.forms; BUILD[id] = m ? m.default : await standee(id); } catch (e) { console.error(`model of ${id}`, e); BUILD[id] = block; } }
// every fighter gets about the same presence: the same face area, within a box
const FIT = { area: 5.6, w: 3.0, h: 2.6 };
// a few whose outline is mostly air stand bigger
const PRESENCE = /** @type {Record<string, number>} */ ({ 'agent-machines': 1.12, 'agent-pets': 1.2, ariadne: 1.1, ashsong: 1.15, atlas: 1.2, aurematica: 1.14, 'bday-land': 1.15, 'dedalus-terminal': 1.2, emberfold: 1.12, entropic: 1.25, fieldwork: 1.06, glyphfield: 1.2, hackprinceton: 1.2, 'kevin-wiki': 1.22, 'local-search': 1.25, 'lootbox-simulator': 1.2, mailroom: 1.45, ommc: 1.3, podium: 1.25, powerlifting: 1.2, prototemplate: 1.35, redline: 1.3, relay: 1.05, 'sandbox-arena': 1.12, sevenfold: 1.25, 'sigil-ui': 1.25, turboslide: 1.2 });
const still = { charge: 0, strike: 0, hurt: 0, go: 0 };

/** @returns {{ root: any, tick: (t: number, a: any) => void, size: any, u: any, dispose: () => void }} */
export function model(/** @type {string} */ id, /** @type {string} */ energy = '#ffffff', /** @type {{ form?: string, level?: number | string } | null} */ as = null) {
  // a card that changes form (Princeton TD's towers) has a builder for each
  const own = as?.form && FORMS[id]?.[as.form], k = kit(); let m; try { m = own ? own(k, as.level ?? 1) : BUILD[id](k); } catch (e) { console.error(`model of ${id}`, e); m = block(k); }
  const root = new THREE.Group(), inner = new THREE.Group();
  inner.add(m.g); root.add(inner);
  for (const t of [0, 0.4, 1.1]) m.tick?.(t, still);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  m.g.traverse((/** @type {any} */ o) => { if (!o.isMesh || o.material.isShaderMaterial) return; if (o.isInstancedMesh) o.computeBoundingBox(); else o.geometry.computeBoundingBox(); const b = (o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld); if (Number.isFinite(b.min.x)) box.union(b); });
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), f = Math.min(Math.sqrt(FIT.area / (s.x * s.y)), FIT.w / s.x, FIT.h / s.y) * (PRESENCE[id] ?? 1);
  inner.scale.setScalar(f); inner.position.set(-c.x * f, -box.min.y * f + (m.hover ?? 0), -c.z * f);
  k.u.uEdge.value.set(energy);
  return { root, u: k.u, hover: m.hover ?? 0, size: s.multiplyScalar(f), tick: (t, a) => { k.u.uKit.value = t; m.tick?.(t, a); }, dispose: () => k.dispose(root) };
}
