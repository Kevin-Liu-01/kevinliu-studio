// Where the duel happens: one place for each discipline (`places/`) and the card table (`places/Mat.js`), built with no picture
// files from the kit in `land.js`. The rival's lead picks the place. One stands at a time.
import * as THREE from 'three';
import { scene, renderer, camera, hemi, sun, glow, onFrame } from './gfx.js';
import { skyU, sky, gU, groundMat, windU, grass, land, groundGeo, mood, air } from './land.js';

export { AT, ringColor, gust, crowd } from './land.js';
const PLACES = /** @type {Record<string, () => Promise<any>>} */ (import.meta.glob('./places/*.js'));

// ---------------------------------------------------------------- go somewhere
let here_ = /** @type {any} */ (null), group = /** @type {any} */ (null), ticks = /** @type {any[]} */ ([]);
const pmrem = new THREE.PMREMGenerator(renderer);
/** @type {any} */ let envRT = null;
function drop(o) { o.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) if (x && x !== groundMat) { x.map?.dispose(); x.emissiveMap?.dispose(); x.dispose(); } m.dispose?.(); }); }

const load = (/** @type {string} */ d) => PLACES[`./places/${d}.js`]?.();
/** Ask for a place's file ahead of going there. */
export const ahead = (/** @type {string} */ d) => { load(d)?.catch(() => {}); };
/** Build the place a discipline stands for. Returns its name. */
export async function travel(discipline) {
  const p = (await (load(discipline) ?? load('Game'))?.catch((e) => { console.error(`place ${discipline}`, e); return load(discipline === 'Game' ? 'Interface' : 'Game'); }))?.default;
  if (here_ === p) return p.name;
  here_ = p;
  if (group) { scene.remove(group); drop(group); }
  group = new THREE.Group(); ticks = []; scene.add(group);
  Object.assign(land, { hills: 1, rough: 1, near: 9, sink: 0, ...p.land });
  // light
  const S = p.sky;
  skyU.uTop.value.set(S.top); skyU.uMid.value.set(S.mid); skyU.uLow.value.set(S.low); skyU.uCloud.value = S.cloud; skyU.uCloudC.value.set(S.cloudC ?? '#fff'); skyU.uCloudS.value.set(S.cloudS ?? '#aaa'); skyU.uStars.value = S.stars ?? 0; skyU.uAurora.value = S.aurora ?? 0; skyU.uMoon.value = S.moon ?? 0;
  // the sun in the sky is where the camera can see it; the light comes from the front, so faces are lit
  skyU.uSun.value.set(...(p.sun.sky ?? [-0.45, 0.34, -0.82])).normalize(); skyU.uSunC.value.set(p.sun.c);
  sun.color.set(p.sun.c); sun.intensity = p.sun.k; sun.position.set(...p.sun.at).multiplyScalar(1.6);
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2];
  scene.fog = new THREE.Fog(p.fog[0], p.fog[1], p.fog[2]); renderer.toneMappingExposure = p.exp; glow(p.glow[0], p.glow[1]);
  // ground
  const G = p.ground;
  gU.uA.value.set(G.a); gU.uB.value.set(G.b); gU.uC.value.set(G.c); gU.uDirt.value.set(G.dirt); gU.uLine.value.set(G.line); gU.uTile.value = G.tile ?? 0; gU.uWorn.value = G.worn ?? 1; gU.uSpark.value = G.spark ?? 0; gU.uMow.value = G.mow ?? 0;
  const ground = p.floor === false ? new THREE.Group() : new THREE.Mesh(p.disc ? new THREE.CircleGeometry(p.disc, 96).rotateX(-Math.PI / 2) : groundGeo(), groundMat); ground.receiveShadow = true; Object.assign(sun.shadow.camera, { left: -(p.reach ?? 9), right: p.reach ?? 9, top: p.reach ?? 9, bottom: -(p.reach ?? 9) }); sun.shadow.camera.updateProjectionMatrix(); group.add(ground);
  if (p.grass) group.add(grass({ ...p.grass }));
  if (p.air) { group.add(air(p.air)); ticks.push((t) => { const a = group.children.find((c) => c.userData.u?.uBlink); if (a) a.userData.u.uTime.value = t; }); }
  p.build((...o) => group.add(...o), (f) => ticks.push(f));
  // the sky lights the fighters too
  const s2 = new THREE.Scene(), dome = sky.clone(); s2.add(dome);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(200, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: G.b })); gd.position.y = -4; s2.add(gd);
  envRT?.dispose(); envRT = pmrem.fromScene(s2, 0.02, 0.1, 400); scene.environment = envRT.texture; scene.environmentIntensity = p.env; gd.geometry.dispose(); gd.material.dispose();
  for (const f of ticks) f(0);
  return p.name;
}
/** The place that stands now: its own `shots`, `stand` and `sync`, where it has them. */
export const here = () => here_;
onFrame((dt, t) => {
  skyU.uTime.value = t; windU.uTime.value = t; sky.position.copy(camera.position);
  const w = windU.uPush.value; if (w.w > 0.01) { w.z += dt; w.w *= Math.pow(0.12, dt); } else w.w = 0;
  mood.cheer *= Math.pow(0.35, dt);
  for (const f of ticks) f(t);
});
