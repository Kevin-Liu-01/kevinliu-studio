// Each card's figure: the battle's own model of the project, shot low and close with its two disciplines' light behind it, on
// nothing (alpha). scripts/full/art.mjs prints them over the card's foil.
//   PLAYWRIGHT_CORE=<dir> node scripts/full/figures.mjs <dev-base-url> [fighter,…|all] <out-dir>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [base = 'http://localhost:4321', want = 'all', OUT = 'figures'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
mkdirSync(OUT, { recursive: true });
const SIZE = 1400;
/** How far each turns from the camera (radians), where the default hides what it is. @type {Record<string, number>} */
const TURNS = {};

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
await p.routeWebSocket(/.*/, () => {});
await p.goto(`${base}/battle?seed=900719&mode=arena`); await p.waitForSelector('.duel[data-phase=command]', { timeout: 60000 });
const all = await p.evaluate(async () => {
  const w = /** @type {any} */ (window), { G, A, T, W, E } = w.__duel;
  await Promise.all([A.recall('player'), A.recall('rival')]); A.sides.player.root.visible = A.sides.rival.root.visible = false; await new Promise((r) => setTimeout(r, 1600)); T.two.player.root.visible = T.two.rival.root.visible = false;
  G.renderer.setAnimationLoop(null); await W.travel('Interface');
  return E.FIGHTERS.map((/** @type {any} */ f) => ({ id: f.id, d: f.disciplines }));
});
for (const f of want === 'all' ? all : all.filter((/** @type {{ id: string }} */ x) => want.split(',').includes(x.id))) {
  const px = await p.evaluate(async ({ id, d, turn, size }) => {
    const w = /** @type {any} */ (window), { G, model, loadModel } = w.__duel, { THREE } = await import(/** @type {any} */ ('/src/duel/models/kit.js')), { DISC } = await import(/** @type {any} */ ('/src/duel/palette.js'));
    const energy = (await import(/** @type {any} */ (document.querySelector('.duel')).dataset.cast)).CAST[id].energy;
    await loadModel(id); const m = model(id, energy), { scene, renderer } = G;
    const hid = scene.children.filter((/** @type {any} */ c) => c.visible && c !== G.hemi); for (const c of hid) c.visible = false;
    const fog = scene.fog, bg = scene.background, hi = G.hemi.intensity; scene.fog = null; scene.background = null; G.hemi.intensity = 0.55;
    m.root.position.set(0, 0, 0); m.root.rotation.y = turn; scene.add(m.root);
    m.root.traverse((/** @type {any} */ o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const [c1, c2] = [energy, (DISC[d[0]] ?? DISC.Agent).hue];
    const light = (/** @type {string} */ c, /** @type {number} */ k, /** @type {number[]} */ at, cast = false) => { const l = new THREE.DirectionalLight(c, k); l.position.set(...at); if (cast) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3, right: 3, top: 4, bottom: -1, near: 1, far: 24 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; } scene.add(l, l.target); return l; };
    // the key from the upper left, a cool fill, and two hard lights behind it in its own colours
    const lights = [light('#fff4e2', 3.1, [-4, 6.5, 6], true), light('#cfe0ff', 0.7, [5, 1.5, 6]), light(c1, 7, [5.5, 3.2, -5]), light(c2, 6, [-6, 2.4, -4.4]), light('#ffffff', 2.6, [0.5, 7, -5])];
    const still = { charge: 0, strike: 0, hurt: 0, go: 0 }; for (const t of [0.4, 0.8, 1.2]) m.tick(t, still);
    // the camera fits the model's own box, low, so the model stands over whoever holds the card
    const box = new THREE.Box3().setFromObject(m.root), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), r = Math.max(s.y, Math.hypot(s.x, s.z) * 0.82) / 2;
    const cam = new THREE.PerspectiveCamera(44, 1, 0.1, 100), far = (r / Math.tan((44 * Math.PI) / 360)) * 1.34;
    cam.position.set(0, Math.max(0.35, c.y - r * 0.32), far); cam.lookAt(0, c.y, 0); cam.updateMatrixWorld();
    const s2 = size * 2, rt = new THREE.WebGLRenderTarget(s2, s2, { type: THREE.FloatType, samples: 4 }), old = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(); renderer.setClearColor(0, 0);
    await renderer.compileAsync(scene, cam); for (let i = 0; i < 4; i++) { await new Promise((q) => setTimeout(q, 60)); m.tick(1.2 + i * 0.01, still); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); }
    const raw = new Float32Array(s2 * s2 * 4); renderer.readRenderTargetPixels(rt, 0, 0, s2, s2, raw); renderer.setRenderTarget(null); renderer.setClearColor(old, a0);
    const out = new Uint8ClampedArray(s2 * s2 * 4), S = 0.76, D = 0.15;
    for (let i = 0; i < raw.length; i += 4) {
      const a = Math.min(1, raw[i + 3] ?? 0); if (a < 0.004) continue; const o = ((s2 - 1 - Math.floor(i / 4 / s2)) * s2 + ((i / 4) % s2)) * 4;
      let r0 = Math.max(0, (raw[i] ?? 0) / a), g0 = Math.max(0, (raw[i + 1] ?? 0) / a), b0 = Math.max(0, (raw[i + 2] ?? 0) / a); const pk = Math.max(r0, g0, b0);
      if (pk >= S) { const q = 1 - S, np = 1 - (q * q) / (pk + q - S), g = 1 - 1 / (D * (pk - np) + 1), k = np / pk; r0 = r0 * k + (np - r0 * k) * g; g0 = g0 * k + (np - g0 * k) * g; b0 = b0 * k + (np - b0 * k) * g; }
      [r0, g0, b0].forEach((v, k) => { v = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; v += (v * v * (3 - 2 * v) - v) * 0.3; out[o + k] = v * 255; }); out[o + 3] = a * 255;
    }
    scene.remove(m.root, ...lights, ...lights.map((l) => l.target)); m.dispose(); rt.dispose(); for (const x of hid) x.visible = true; scene.fog = fog; scene.background = bg; G.hemi.intensity = hi;
    const cv = new OffscreenCanvas(s2, s2); cv.getContext('2d')?.putImageData(new ImageData(out, s2, s2), 0, 0); const buf = new Uint8Array(await (await cv.convertToBlob({ type: 'image/png' })).arrayBuffer()); let t = ''; for (let i = 0; i < buf.length; i += 32768) t += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(t);
  }, { id: f.id, d: f.d, turn: TURNS[f.id] ?? -0.5, size: SIZE });
  await sharp(Buffer.from(px, 'base64')).trim({ threshold: 12 }).png({ compressionLevel: 6 }).toFile(path.join(OUT, `${f.id}.png`)); console.log(f.id);
}
await b.close();
