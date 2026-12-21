// The stage: one WebGL scene (three.js) under the deck. The fighters are solids built here from each card's cut-out and
// its depth map (tools/duel-depth): a relief for the front, a shallower mirror for the back and a rim between, painted
// with the cut-out itself, lit by a key light that casts real shadows, a sky light and a rim light in the card's own
// colour. The field is the rival lead's world: its picture, softened, on a curved screen behind a lit floor that takes
// its colour, with fog between. The camera is a position and a target moved on the scene clock (`clock.js`), so speed,
// hurry and hit-stop reach it like everything else. The effects (`fx.js`) live in this same scene; the numbers sit over
// the canvas and ask `spot()` where a fighter is on screen.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { rate, tween, ease, wait } from './clock.js';

const $ = (s, e = document) => e.querySelector(s);
export const stage = $('.stage');
const canvas = $('.gl', stage);
const touch = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- renderer, scene, camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b0d14');
scene.fog = new THREE.Fog('#0b0d14', 18, 40);
const camera = new THREE.PerspectiveCamera(36, 1.6, 0.1, 140);

// glow only where the light is hottest; off on touch screens, where its buffers cost more memory than it is worth
let composer = null, bloom = null, punchPass = null;
if (!touch) {
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.5, 0.9);
  composer.addPass(bloom);
  punchPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uAt: { value: new THREE.Vector2(0.5, 0.5) }, uAmt: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uAt; uniform float uAmt; varying vec2 vUv;
      void main(){ vec2 d = vUv - uAt; float L = smoothstep(.05, .9, length(d)); vec3 c = vec3(0.);
        for (int i = 0; i < 7; i++) { float k = 1. - uAmt * L * .16 * float(i) / 6.; float s = uAmt * L * .02;
          c += vec3(texture2D(tDiffuse, uAt + d*(k + s)).r, texture2D(tDiffuse, uAt + d*k).g, texture2D(tDiffuse, uAt + d*(k - s)).b); }
        gl_FragColor = vec4(c / 7., 1.); }`,
  });
  punchPass.enabled = false;
  composer.addPass(punchPass);
  composer.addPass(new OutputPass());
}

// ---------------------------------------------------------------- lights
const sky = new THREE.HemisphereLight('#dfe8ff', '#3a3530', 1.55);
scene.add(sky);
const key = new THREE.DirectionalLight('#fff4e6', 1.9);
key.position.set(-5, 11, 9);
key.castShadow = true;
key.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0.02;
key.shadow.radius = 4;
scene.add(key, key.target);
const impact = new THREE.PointLight('#ffffff', 0, 9, 1.6);
scene.add(impact);

// ---------------------------------------------------------------- the field
export const AT = { player: V(-2.35, 0, 2.1), rival: V(2.55, 0, -3.3) };
// a fighter's size: the same area for every card (so a slim tower is not dwarfed by a wide tank), within a box
const FIT = { area: 5.2, w: 3.4, h: 3.0 };

function radial(stops, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, col] of stops) r.addColorStop(at, col);
  g.fillStyle = r; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function vertical(stops, h = 128) {
  const c = document.createElement('canvas'); c.width = 4; c.height = h;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) l.addColorStop(at, col);
  g.fillStyle = l; g.fillRect(0, 0, 4, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// the floor: a court painted on a canvas (tinted by the field), lit and shadowed
const floorCanvas = document.createElement('canvas');
floorCanvas.width = floorCanvas.height = touch ? 1024 : 2048;
const floorTex = new THREE.CanvasTexture(floorCanvas);
floorTex.colorSpace = THREE.SRGBColorSpace;
floorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const floor = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.86, metalness: 0.04 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

function paintFloor(rgb) {
  const c = floorCanvas, g = c.getContext('2d'), n = c.width, u = n / 64; // u px per world unit
  const [r, gg, b] = rgb;
  g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(0, 0, n, n);
  // big soft tiles, the way a stadium floor is laid
  for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2) {
    const k = 0.94 + ((x * 7 + y * 13) % 5) * 0.025;
    g.fillStyle = `rgb(${r * k | 0},${gg * k | 0},${b * k | 0})`;
    g.fillRect(x * u + 1, y * u + 1, 2 * u - 2, 2 * u - 2);
  }
  const at = (p) => [(p.x + 32) * u, (p.z + 32) * u];
  // the court: an oval between the two platforms, its centre line and circle
  const mid = AT.player.clone().lerp(AT.rival, 0.5), [cx, cy] = at(mid);
  const ang = Math.atan2(AT.rival.z - AT.player.z, AT.rival.x - AT.player.x);
  g.save(); g.translate(cx, cy); g.rotate(ang);
  const L = AT.player.distanceTo(AT.rival) * u;
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = u * 0.07;
  g.beginPath(); g.ellipse(0, 0, L * 0.86, L * 0.5, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(0, -L * 0.5); g.lineTo(0, L * 0.5); g.stroke();
  g.beginPath(); g.arc(0, 0, L * 0.12, 0, Math.PI * 2); g.stroke();
  g.restore();
  // a pool of light on the court
  const lit = g.createRadialGradient(cx, cy, 0, cx, cy, n * 0.32);
  lit.addColorStop(0, 'rgba(255,255,255,0.16)'); lit.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = lit; g.fillRect(0, 0, n, n);
  floorTex.needsUpdate = true;
}

// the world behind: the rival lead's picture on a curved screen, softened
// (its canvas has its final size from the start: three.js allocates a texture's storage once, at its first upload)
const backCanvas = document.createElement('canvas');
backCanvas.width = 1280; backCanvas.height = 800;
const backTex = new THREE.CanvasTexture(backCanvas);
backTex.colorSpace = THREE.SRGBColorSpace;
backTex.wrapS = THREE.MirroredRepeatWrapping;
const back = new THREE.Mesh(
  new THREE.CylinderGeometry(34, 34, 30, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76),
  new THREE.MeshBasicMaterial({ map: backTex, side: THREE.BackSide, fog: false, color: '#b4b4b4' }),
);
back.position.set(0, 11, 2);
scene.add(back);
// a haze where the floor meets the world, so the seam never shows
const haze = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 7, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshBasicMaterial({ map: vertical([[0, 'rgba(255,255,255,0)'], [0.65, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0.8)']]), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, color: '#0b0d14' }));
haze.position.set(0, 3.4, 2);
scene.add(haze);

/** Paint the field from a picture: the world behind, the floor in its colour, fog and sky to match. */
export async function field(src) {
  const img = await load(src).catch(() => null);
  const W = backCanvas.width, H = backCanvas.height, g = backCanvas.getContext('2d');
  let avg = [40, 44, 60], top = [20, 22, 30];
  if (img) {
    g.filter = 'blur(5px) saturate(1.15) brightness(0.8)';
    g.drawImage(img, -20, -20, W + 40, H + 40);
    g.filter = 'none';
    const probe = document.createElement('canvas'); probe.width = 2; probe.height = 2;
    const pg = probe.getContext('2d', { willReadFrequently: true });
    pg.drawImage(img, 0, img.naturalHeight * 0.6, img.naturalWidth, img.naturalHeight * 0.4, 0, 0, 1, 1);
    pg.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * 0.35, 1, 1, 1, 1);
    const d = pg.getImageData(0, 0, 2, 2).data;
    avg = [d[0], d[1], d[2]]; top = [d[12], d[13], d[14]];
  } else { g.fillStyle = '#1a1d28'; g.fillRect(0, 0, W, H); }
  backTex.needsUpdate = true;
  const floorRgb = avg.map((v) => Math.round(42 + v * 0.42));
  paintFloor(floorRgb);
  const fog = new THREE.Color(`rgb(${top.map((v) => Math.round(8 + v * 0.3)).join(',')})`);
  scene.background = fog; scene.fog.color = fog; haze.material.color = fog;
  sky.color.set(`rgb(${top.map((v) => Math.round(200 + v * 0.2)).join(',')})`);
  sky.groundColor.set(`rgb(${floorRgb.join(',')})`);
  stage.style.setProperty('--ground-rgb', floorRgb.join(', '));
  stage.style.setProperty('--glow-rgb', avg.join(', '));
}

// ---------------------------------------------------------------- platforms
const padTop = radial([[0, '#ffffff'], [0.62, '#ffffff'], [0.7, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]);
const glowTex = radial([[0, 'rgba(255,255,255,0.75)'], [0.35, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]);
const pillarTex = vertical([[0, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0.95)']]);

function shellMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color('#9fd0ff') }, uOn: { value: 0 }, uTime: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); vP = position; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOn; uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = pow(clamp(1. - abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.4); float hex = smoothstep(.92,.98, abs(sin(vP.y*18. + uTime*2.)) ); gl_FragColor = vec4(uColor * (f*1.3 + hex*.12 + .04), 1.) * uOn;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  });
}

const sides = {};
for (const side of ['player', 'rival']) {
  const root = new THREE.Group();
  root.position.copy(AT[side]);
  scene.add(root);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.8, 0.16, 72), new THREE.MeshStandardMaterial({ color: '#2a2e3a', roughness: 0.5, metalness: 0.35 }));
  base.position.y = 0.08; base.receiveShadow = true;
  const plate = new THREE.Mesh(new THREE.CircleGeometry(1.5, 72), new THREE.MeshStandardMaterial({ color: '#3a3f4e', roughness: 0.42, metalness: 0.3, map: padTop }));
  plate.rotation.x = -Math.PI / 2; plate.position.y = 0.161; plate.receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.62, 96), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.95 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.165;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, toneMapped: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02;
  const rim = new THREE.PointLight('#ffffff', 0, 7, 1.4);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 7, 48, 1, true), new THREE.MeshBasicMaterial({ map: pillarTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0, toneMapped: false }));
  // brightest down its middle, so the column has no edge
  pillar.material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFc;').replace('#include <project_vertex>', '#include <project_vertex>\nvFc = abs(dot(normalize(normalMatrix*normal), normalize(mvPosition.xyz)));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFc;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= pow(clamp(vFc, 0., 1.), 2.2) * .7;');
  };
  pillar.position.y = 3.5; pillar.visible = false;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.29), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, toneMapped: false }));
  card.visible = false;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), shellMaterial());
  shell.visible = false;
  // the fighter: body (where it stands, turned toward the camera and its foe) > pose (lean, squash, hop) > the solid
  const body = new THREE.Group(), pose = new THREE.Group();
  body.add(pose);
  root.add(base, plate, ring, glow, rim, pillar, body, shell);
  scene.add(card);
  sides[side] = { root, base, plate, ring, glow, rim, pillar, card, shell, body, pose, mesh: null, who: null, size: V(2, 2, 0.5), down: false, guard: false, phase: side === 'rival' ? 1.7 : 0 };
}

// ---------------------------------------------------------------- the solids
const loader = new Map();
function load(src) {
  if (!loader.has(src)) loader.set(src, new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; }));
  return loader.get(src);
}
const solids = new Map(); // card id -> { mesh, size }, the last six kept

function texture(img, max) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return t;
}

async function solid(who) {
  if (solids.has(who.id)) { const s = solids.get(who.id); solids.delete(who.id); solids.set(who.id, s); return s; }
  const R = who.relief;
  const [dimg, cimg] = await Promise.all([load(R.url), load(who.figure)]);
  const { w, h } = R;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(dimg, 0, 0);
  const px = g.getImageData(0, 0, w, h).data;
  const step = Math.max(1, Math.round(Math.max(w, h) / (touch ? 140 : 190)));
  const gw = Math.floor((w - 1) / step) + 1, gh = Math.floor((h - 1) / step) + 1;
  const z = new Float32Array(gw * gh), inside = new Uint8Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const x = Math.min(w - 1, gx * step), y = Math.min(h - 1, gy * step), i = (y * w + x) * 4;
    if (px[i + 3] > 127) { inside[gy * gw + gx] = 1; z[gy * gw + gx] = px[i] / 255; }
  }
  // one cell wider than the silhouette, at no depth, so the edge is the cut-out's own and not the grid's
  const grown = inside.slice();
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    if (inside[gy * gw + gx]) continue;
    search: for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = gx + dx, Y = gy + dy;
      if (X >= 0 && Y >= 0 && X < gw && Y < gh && inside[Y * gw + X]) { grown[gy * gw + gx] = 1; break search; }
    }
  }
  const s = Math.min(Math.sqrt(FIT.area / (w * h)), FIT.w / w, FIT.h / h);
  const W = w * s, H = h * s, D = Math.min(W, H) * 0.34, Db = D * 0.45;
  const [cx, cy, cw, ch] = R.crop, [fw, fh] = R.full;
  const pos = [], uv = [], flag = [], idx = [];
  const front = new Int32Array(gw * gh).fill(-1), backI = new Int32Array(gw * gh).fill(-1);
  const vert = (gx, gy, isBack) => {
    const k = gy * gw + gx, arr = isBack ? backI : front;
    if (arr[k] >= 0) return arr[k];
    const x = Math.min(w - 1, gx * step), y = Math.min(h - 1, gy * step);
    pos.push((x / (w - 1) - 0.5) * W, (1 - y / (h - 1)) * H, isBack ? -z[k] * Db : z[k] * D);
    uv.push((cx + (x / (w - 1)) * cw) / fw, 1 - (cy + (y / (h - 1)) * ch) / fh);
    flag.push(isBack ? 1 : 0, 0);
    arr[k] = pos.length / 3 - 1;
    return arr[k];
  };
  const edges = new Map();
  const edge = (a, b) => { const key = a < b ? `${a},${b}` : `${b},${a}`; const e = edges.get(key); if (e) e.n++; else edges.set(key, { a, b, n: 1 }); };
  for (let gy = 0; gy < gh - 1; gy++) for (let gx = 0; gx < gw - 1; gx++) {
    const k = gy * gw + gx;
    if (!(grown[k] && grown[k + 1] && grown[k + gw] && grown[k + gw + 1])) continue;
    const a = vert(gx, gy, false), b = vert(gx + 1, gy, false), cc = vert(gx, gy + 1, false), d = vert(gx + 1, gy + 1, false);
    idx.push(a, cc, b, b, cc, d);
    edge(a, cc); edge(cc, b); edge(b, a); edge(b, cc); edge(cc, d); edge(d, b);
    const A = vert(gx, gy, true), B = vert(gx + 1, gy, true), C = vert(gx, gy + 1, true), Dd = vert(gx + 1, gy + 1, true);
    idx.push(A, B, C, B, Dd, C);
  }
  // the rim: every outline edge of the front joined to the same edge of the back
  const frontToBack = new Map();
  for (let k = 0; k < gw * gh; k++) if (front[k] >= 0) frontToBack.set(front[k], backI[k]);
  const rimAt = new Map();
  const rimVert = (i) => {
    if (rimAt.has(i)) return rimAt.get(i);
    pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); uv.push(uv[i * 2], uv[i * 2 + 1]); flag.push(0, 1);
    rimAt.set(i, pos.length / 3 - 1); return pos.length / 3 - 1;
  };
  for (const e of edges.values()) {
    if (e.n !== 1) continue;
    const a = rimVert(e.a), b = rimVert(e.b), A = rimVert(frontToBack.get(e.a)), B = rimVert(frontToBack.get(e.b));
    idx.push(a, A, b, b, A, B);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('flag', new THREE.Float32BufferAttribute(flag, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const map = texture(cimg, touch ? 1024 : 1600);
  const u = { uCut: { value: R.cut ?? 0.5 }, uFlash: { value: new THREE.Color(0, 0, 0) }, uTint: { value: new THREE.Color(0, 0, 0) }, uDissolve: { value: 0 }, uRim: { value: new THREE.Color(who.deep || '#333') }, uEdge: { value: new THREE.Color(who.energy || '#fff') } };
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.58, metalness: 0.06, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 flag; varying vec2 vFlag; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlag = flag; vObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uFlash; uniform vec3 uTint; uniform float uDissolve; uniform float uCut; uniform vec3 uRim; uniform vec3 uEdge; varying vec2 vFlag; varying vec3 vObj;\nfloat hash3(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }\nfloat vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }')
      .replace('#include <alphatest_fragment>', `
        float dn = vnoise(vObj * 3.2) * .7 + vnoise(vObj * 9.) * .3;
        float cut = uDissolve * 1.15 - .08;
        if (uDissolve > 0. && dn < cut) discard;
        if (vFlag.y > .5) diffuseColor = vec4(uRim, 1.);
        else if (diffuseColor.a < uCut) discard;
        diffuseColor.a = 1.;
        if (vFlag.x > .5) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3,.59,.11))), diffuseColor.rgb, .6) * .62;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uFlash + uTint * (.35 + .65 * smoothstep(1.6, 0., vObj.y));
        if (uDissolve > 0.) totalEmissiveRadiance += uEdge * 3. * (1. - smoothstep(0., .07, dn - cut));`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: R.cut ?? 0.5 });
  mesh.userData.u = u;
  mesh.userData.fronts = front.filter((i) => i >= 0);
  const out = { mesh, size: V(W, H, D) };
  solids.set(who.id, out);
  // keep six: a battle's two teams; the oldest that is not on the field goes
  for (const [old, s0] of solids) {
    if (solids.size <= 6) break;
    if (Object.values(sides).some((sd) => sd.mesh === s0.mesh)) continue;
    solids.delete(old);
    s0.mesh.geometry.dispose(); s0.mesh.material.map?.dispose(); s0.mesh.material.dispose(); s0.mesh.customDepthMaterial?.dispose();
  }
  return out;
}

const other = (side) => (side === 'player' ? 'rival' : 'player');
function face(side) {
  // turned to the camera's usual place, and a little toward the foe
  const p = AT[side], f = AT[other(side)], c = SHOT.wide.pos;
  const toCam = Math.atan2(c.x - p.x, c.z - p.z), toFoe = Math.atan2(f.x - p.x, f.z - p.z);
  let d = toFoe - toCam; d = Math.atan2(Math.sin(d), Math.cos(d));
  return toCam + d * 0.22;
}

/** Put a card on a side, unseen until it enters. */
export async function cast(side, who) {
  const s = sides[side];
  const { mesh, size } = await solid(who);
  if (s.mesh && s.mesh !== mesh) s.pose.remove(s.mesh);
  s.mesh = mesh; s.who = who; s.size = size; s.down = false;
  s.pose.add(mesh);
  mesh.userData.u.uDissolve.value = 0;
  mesh.userData.u.uFlash.value.setRGB(0, 0, 0);
  mesh.userData.u.uEdge.value.set(who.energy);
  s.body.rotation.y = face(side);
  s.body.position.set(0, 0.16, 0);
  s.pose.position.set(0, 0, 0); s.pose.rotation.set(0, 0, 0); s.pose.scale.setScalar(1);
  s.body.visible = false;
  const e = new THREE.Color(who.energy);
  s.ring.material.color.copy(e).multiplyScalar(1.6);
  s.glow.material.color.copy(e);
  s.pillar.material.color.copy(e);
  s.rim.color.copy(e);
  s.rim.position.set(Math.sin(s.body.rotation.y) * -1.6, size.y * 0.8, Math.cos(s.body.rotation.y) * -1.6);
  s.shell.scale.set(size.x * 0.62, size.y * 0.66, size.x * 0.5);
  s.shell.position.set(0, 0.16 + size.y * 0.5, 0);
  load(who.card).then((img) => {
    const old = s.card.material.map;
    s.card.material.map = texture(img, 512); s.card.material.needsUpdate = true;
    old?.dispose();
  }).catch(() => {});
}

/** Build fighters before they are needed, one at a time, so no switch waits for one. */
export async function warm(whos) {
  for (const who of whos) {
    const s = await solid(who).catch(() => null);
    if (s) renderer.initTexture(s.mesh.material.map);
    await new Promise((r) => setTimeout(r, 120));
  }
}

/** Where a side's fighter is on screen, relative to the stage: its centre, foot and size. */
export function spot(side) {
  const s = sides[side];
  const box = stage.getBoundingClientRect();
  s.body.updateWorldMatrix(true, false);
  const base = V().setFromMatrixPosition(s.body.matrixWorld);
  const up = s.size.y * s.pose.scale.y;
  const right = V(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(s.size.x / 2);
  const toPx = (v) => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * box.width, y: (1 - p.y) / 2 * box.height }; };
  const mid = base.clone().add(V(0, up * 0.5, 0));
  const c = toPx(mid), foot = toPx(base), top = toPx(base.clone().add(V(0, up, 0))), r = toPx(mid.clone().add(right));
  return { x: c.x, y: c.y, foot: foot.y, w: Math.abs(r.x - c.x) * 2, h: Math.abs(foot.y - top.y) };
}

// ---------------------------------------------------------------- the camera
const focus = (side, back = 5.2, up = 1.5, swing = 0) => {
  const p = AT[side], s = sides[side], yaw = face(side) + swing;
  const h = (s?.size.y ?? 2) * 0.5 + 0.2;
  return { pos: V(p.x + Math.sin(yaw) * back, up + h, p.z + Math.cos(yaw) * back), at: V(p.x, h, p.z) };
};
export const SHOT = {
  wide: { pos: V(-0.3, 3.1, 9.6), at: V(0.4, 1.05, -0.9) },
  intro: { pos: V(9, 7.5, -18), at: V(2.4, 1.2, -4) },
  get rival() { return focus('rival', 6.4, 1.2, 0.18); },
  get player() { return focus('player', 5.2, 1.0, -0.2); },
  // a blow lands where the camera can see the target's face: beside your fighter with a clear line to the rival for yours, from the front
  // right of your fighter for the rival's
  'from-player': { pos: V(-1.0, 3.5, 8.8), at: V(1.7, 1.2, -2.4) },
  'from-rival': { pos: V(3.4, 2.5, 6.2), at: V(-1.2, 1.0, 0.2) },
};
const cam = { pos: SHOT.wide.pos.clone(), at: SHOT.wide.at.clone() };
let camJob = 0;
const EASE = { 'cubic-bezier(.6,0,.2,1)': ease.inOut, 'cubic-bezier(.45,0,.15,1)': ease.inOut };

/** Move the camera to a named shot. */
export function shot(name, ms = 600, easing) {
  const to = SHOT[name] ?? SHOT.wide, job = ++camJob;
  const p0 = cam.pos.clone(), a0 = cam.at.clone(), p1 = to.pos.clone(), a1 = to.at.clone();
  if (calm.matches) ms = Math.min(ms, 1);
  return tween(ms, (t) => { if (job !== camJob) return; cam.pos.lerpVectors(p0, p1, t); cam.at.lerpVectors(a0, a1, t); }, EASE[easing] ?? ease.inOut);
}
let shakeAmp = 0;
/** A jolt of the whole view. */
export function shake(amount = 0.5) { if (!calm.matches) shakeAmp = Math.max(shakeAmp, amount * 0.16); }

/** The picture tears outward from a side for a moment: zoom blur and split colours, for a blow that matters. */
export function punch(side, amount = 0.6) {
  if (!punchPass || calm.matches) return;
  const p = anchor(side).project(camera);
  punchPass.uniforms.uAt.value.set((p.x + 1) / 2, (p.y + 1) / 2);
  punchPass.uniforms.uAmt.value = amount; punchPass.enabled = true;
}

// ---------------------------------------------------------------- for the effects
/** The scene itself, for `fx.js`. */
export const gl = { scene, camera, touch, calm };
const hooks = new Set();
/** Run every drawn frame with the scene time passed (0 in a hit-stop) and the scene clock, in seconds. */
export function onFrame(fn) { hooks.add(fn); }
/** The top of what is under a point: the floor or a platform. */
export const ground = (x, z) => (Math.min(Math.hypot(x - AT.player.x, z - AT.player.z), Math.hypot(x - AT.rival.x, z - AT.rival.z)) < 1.65 ? 0.165 : 0);
/** A side's fighter in the world at a height (0 its foot, 1 its top), where it is now. */
export function anchor(side, k = 0.5) {
  const s = sides[side];
  return s.pose.getWorldPosition(V()).add(V(0, s.size.y * k, 0));
}
export const sizeOf = (side) => sides[side].size;
/** A random point on the front of a side's fighter, or null while it is not on the field. */
export function surface(side) {
  const s = sides[side], f = s.mesh?.userData.fronts;
  if (!f?.length || !s.body.visible) return null;
  return V().fromBufferAttribute(s.mesh.geometry.attributes.position, f[Math.floor(Math.random() * f.length)]).applyMatrix4(s.mesh.matrixWorld);
}

// ---------------------------------------------------------------- frames
let sceneT = 0, wall = 0, visible = true;
function frame(now) {
  const dt = wall ? Math.min(64, now - wall) / 1000 : 0.016;
  wall = now;
  const r = rate();
  sceneT += dt * r;
  // the camera, with its shake
  camera.position.copy(cam.pos);
  if (shakeAmp > 0.001) {
    camera.position.x += (Math.random() - 0.5) * shakeAmp; camera.position.y += (Math.random() - 0.5) * shakeAmp;
    shakeAmp *= Math.pow(0.0015, dt * Math.max(r, 0.2));
  }
  camera.lookAt(cam.at);
  // the fighters breathe, the platforms' light turns
  for (const side of ['player', 'rival']) {
    const s = sides[side];
    if (s.mesh) { const c = s.mesh.userData.u.uTint.value; if (s.tint) c.set(s.tint).multiplyScalar(0.3 + Math.sin(sceneT * 4.5) * 0.12); else c.setRGB(0, 0, 0); }
    if (s.mesh && !s.down && !calm.matches) {
      const b = Math.sin(sceneT * 2.2 + s.phase);
      s.mesh.scale.set(1 - b * 0.008, 1 + b * 0.016, 1);
      s.mesh.position.y = (Math.sin(sceneT * 1.1 + s.phase) * 0.5 + 0.5) * 0.03;
    }
    s.glow.material.opacity = 0.42 + Math.sin(sceneT * 1.6 + s.phase) * 0.08;
    s.shell.material.uniforms.uTime.value = sceneT;
  }
  for (const fn of hooks) fn(dt * r, sceneT);
  if (punchPass?.enabled) { const u = punchPass.uniforms.uAmt; u.value *= Math.pow(0.002, dt); if (u.value < 0.02) punchPass.enabled = false; }
  impact.intensity *= Math.pow(0.004, dt * Math.max(r, 0.2));
  if (composer) composer.render(); else renderer.render(scene, camera);
}
function size() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  const aspect = w / h;
  renderer.setSize(w, h, false);
  composer?.setSize(w, h);
  bloom?.resolution.set(w, h);
  camera.aspect = aspect;
  // keep the width the shots were framed for (16:10); a tall screen sees more above and below instead
  const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(19)) * (aspect < 1 ? 1.95 : 1.6));
  camera.fov = aspect < 1.6 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / aspect)) : 38;
  camera.updateProjectionMatrix();
}
size();
new ResizeObserver(size).observe(stage);
// drawn only while it is on screen and the tab is in front
const run = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wall = 0; run(); }).observe(stage);
document.addEventListener('visibilitychange', () => { wall = 0; run(); });
run();

// ---------------------------------------------------------------- what fighters do
const S = (side) => sides[side];
const toward = (side) => { const d = AT[other(side)].clone().sub(AT[side]); d.y = 0; return d.normalize(); };
/** A colour that pulses in a fighter from its feet up while a status holds it; null for none. */
export const tint = (side, color) => { S(side).tint = color; };
/** Light a fighter from within for a moment. */
export const flash = (side, color = '#ffffff', amount = 1, ms = 260) => {
  const u = S(side).mesh?.userData.u; if (!u) return;
  const c = new THREE.Color(color);
  return tween(ms, (t) => u.uFlash.value.copy(c).multiplyScalar(amount * (1 - t)), ease.out);
};
/** A light where a blow lands, in its colour. */
export function burst(side, color = '#ffffff', power = 1) {
  const s = S(side);
  impact.position.set(AT[side].x, s.size.y * 0.6, AT[side].z + 0.8);
  impact.color.set(color);
  impact.intensity = 30 * power;
}

/** The card is thrown onto its platform, lands flat, and the character rises out of it in a column of light. */
export async function enter(side, { onLand } = {}) {
  const s = S(side), dir = side === 'player' ? -1 : 1;
  const land = AT[side].clone().add(V(0, 0.2, 0));
  const from = land.clone().add(V(dir * -3.5, 3.8, side === 'player' ? 4 : 2.5));
  s.card.visible = true; s.card.material.opacity = 1;
  await tween(calm.matches ? 1 : 520, (t) => {
    s.card.position.lerpVectors(from, land, t);
    s.card.position.y += Math.sin(t * Math.PI) * 1.6;
    s.card.rotation.set(-Math.PI / 2 * t, (1 - t) * Math.PI * 3 * dir, (1 - t) * 0.6 * dir);
  }, ease.out);
  onLand?.();
  s.pillar.visible = true;
  s.rim.intensity = 0;
  s.body.visible = true;
  s.pose.scale.setScalar(0.02);
  flash(side, s.who.energy, 2.5, 700);
  await tween(calm.matches ? 1 : 560, (t) => {
    s.pillar.material.opacity = Math.sin(Math.min(1, t * 1.2) * Math.PI) * 0.9;
    s.pillar.scale.set(1 - t * 0.4, 0.4 + t * 0.6, 1 - t * 0.4);
    s.pose.scale.setScalar(Math.max(0.02, ease.back(t)));
    s.card.material.opacity = 1 - t; s.card.position.y = land.y - t * 0.1;
    s.rim.intensity = t * 14;
  }, ease.linear);
  s.pillar.visible = false; s.card.visible = false;
  s.pose.scale.setScalar(1);
}

/** Back into its card: shrinks into a column of light. */
export async function recall(side) {
  const s = S(side);
  if (!s.body.visible) return;
  s.pillar.visible = true;
  flash(side, '#ffffff', 2, 300);
  await tween(calm.matches ? 1 : 380, (t) => {
    s.pose.scale.set(1 - t * 0.9, 1 + t * 0.3, 1 - t * 0.9);
    s.pose.position.y = t * 0.6;
    s.pillar.material.opacity = Math.sin(t * Math.PI) * 0.8;
    s.rim.intensity = (1 - t) * 14;
  }, ease.in);
  s.body.visible = false; s.pillar.visible = false;
  s.pose.scale.setScalar(1); s.pose.position.set(0, 0, 0);
}

// what a charge leaves behind: its own shape in its card's colour, thinning
const ghostMat = (map, color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { map: { value: map }, uColor: { value: new THREE.Color(color) }, uA: { value: 0.5 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D map; uniform vec3 uColor; uniform float uA; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); if (t.a < .4) discard; gl_FragColor = vec4(uColor*(.35 + dot(t.rgb, vec3(.33))*.9)*uA, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
});
/** Leave a fighter's shape where it is now, thinning from `a`. */
export function ghost(side, a = 0.5) {
  const s = S(side); if (!s.mesh || calm.matches) return;
  const m = new THREE.Mesh(s.mesh.geometry, ghostMat(s.mesh.material.map, s.who.energy));
  s.mesh.updateWorldMatrix(true, false); m.matrixAutoUpdate = false; m.matrix.copy(s.mesh.matrixWorld);
  m.frustumCulled = false;
  scene.add(m);
  tween(320, (t) => { m.material.uniforms.uA.value = a * (1 - t); }, ease.linear).then(() => { scene.remove(m); m.material.dispose(); });
}

/** A charge across the field: resolves at contact, then goes home on its own. */
export async function lunge(side, { far = 1 } = {}) {
  const s = S(side), d = toward(side), dist = AT[side].distanceTo(AT[other(side)]) * 0.56 * far;
  // gather, then go
  await tween(calm.matches ? 1 : 140, (t) => { s.pose.position.copy(d).multiplyScalar(-0.25 * t); s.pose.scale.set(1 + t * 0.06, 1 - t * 0.08, 1); }, ease.out);
  let shed = 0;
  await tween(calm.matches ? 1 : 200, (t) => {
    if (t > shed) { ghost(side); shed += 0.16; }
    s.pose.position.copy(d).multiplyScalar(-0.25 + (dist + 0.25) * t);
    s.pose.position.y = Math.sin(t * Math.PI) * 0.35;
    s.pose.scale.set(1 - t * 0.04, 1 + t * 0.05, 1);
  }, ease.in);
  tween(calm.matches ? 1 : 420, (t) => {
    s.pose.position.copy(d).multiplyScalar(dist * (1 - t));
    s.pose.position.y = Math.sin(t * Math.PI) * 0.4;
    s.pose.scale.set(1, 1, 1);
  }, ease.inOut);
}

/** Rear back to cast. */
export function rear(side, ms = 320) {
  const s = S(side), d = toward(side), tilt = side === 'player' ? -1 : 1;
  return tween(calm.matches ? 1 : ms, (t) => {
    const k = Math.sin(t * Math.PI);
    s.pose.position.copy(d).multiplyScalar(-0.3 * k);
    s.pose.rotation.z = tilt * 0.1 * k;
    s.pose.scale.set(1 + k * 0.04, 1 - k * 0.06, 1);
  }, ease.linear);
}

/** Hit: a white flash, knocked back and shaken. */
export function struck(side, hard = 0.5) {
  const s = S(side), d = toward(side), tilt = side === 'player' ? 1 : -1, k = 0.35 + hard * 0.9;
  flash(side, '#ffffff', 0.7 + hard * 0.7, 160 + hard * 160);
    return tween(calm.matches ? 1 : 360 + hard * 260, (t) => {
    const back = Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) * (1 - t);
    const wob = Math.sin(t * 28) * (1 - t) * 0.05 * k;
    s.pose.position.copy(d).multiplyScalar(-0.75 * k * back);
    s.pose.position.x += wob;
    s.pose.rotation.z = tilt * 0.22 * k * back;
    s.pose.scale.set(1 + back * 0.08 * k, 1 - back * 0.1 * k, 1);
  }, ease.linear);
}

/** A dodge to the side and back. */
export function sidestep(side) {
  const s = S(side), d = toward(side), lat = V(-d.z, 0, d.x);
  return tween(calm.matches ? 1 : 420, (t) => {
    const k = Math.sin(t * Math.PI);
    s.pose.position.copy(lat).multiplyScalar(0.95 * k);
    s.pose.position.y = k * 0.25;
    s.pose.rotation.z = (side === 'player' ? 1 : -1) * 0.15 * k;
  }, ease.linear);
}

/** Knocked out: the colour burns off from the inside and what is left sinks into the platform. */
export async function faint(side) {
  const s = S(side), u = s.mesh?.userData.u;
  s.down = true;
  flash(side, '#ffffff', 1.6, 300);
  await wait(160);
  await tween(calm.matches ? 1 : 1000, (t) => {
    if (u) u.uDissolve.value = t;
    s.pose.position.y = -t * 0.25;
    s.pose.rotation.z = (side === 'player' ? 1 : -1) * t * 0.18;
    s.rim.intensity = (1 - t) * 14;
    s.ring.material.opacity = 0.95 - t * 0.6;
  }, ease.in);
  s.body.visible = false;
  if (u) u.uDissolve.value = 0;
  s.pose.position.set(0, 0, 0); s.pose.rotation.set(0, 0, 0);
  s.ring.material.opacity = 0.95;
}

/** A guarding shell around the fighter. */
export function guard(side, on) {
  const s = S(side);
  if (s.guard === on) return;
  s.guard = on;
  s.shell.visible = true;
  const u = s.shell.material.uniforms.uOn;
  tween(calm.matches ? 1 : 260, (t) => { u.value = on ? t : 1 - t; }, ease.out).then(() => { if (!s.guard) s.shell.visible = false; });
}

/** A hop (a lift) or a slump. */
export function bob(side, up = true) {
  const s = S(side);
  return tween(calm.matches ? 1 : up ? 460 : 520, (t) => {
    const k = Math.sin(t * Math.PI);
    if (up) { s.pose.position.y = k * 0.55; s.pose.scale.set(1 - k * 0.04, 1 + k * 0.08, 1); }
    else { s.pose.scale.set(1 + k * 0.08, 1 - k * 0.14, 1); s.pose.rotation.x = k * 0.1; }
  }, ease.linear);
}

export const sleep = wait;
