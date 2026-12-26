// The card table: a printed playmat under a lamp, both teams' real cards laid out on it, and the fighters standing on the ones in
// play. Each card carries its own bar of light for its health; one that is out lies face down. The trainers are standees at the ends.
// Unlike the grounds, this place frames its own shots, from above, and `sync` keeps the cards true to the match.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, touch, calm, NOISE } from '../gfx.js';
import { AT, TAU, rng, C, paint, move, mood } from '../land.js';
import { DISC, RING } from '../palette.js';
import { tween, ease } from '../clock.js';

// the kl mark, as the site's header draws it
const KL_PATH = document.querySelector('.brand .kl path')?.getAttribute('d') ?? '';

const W = 19, D = 13.6, TOP = 0, CW = 3.7, CH = CW * 1.397, BW = 1.86, BH = BW * 1.397;
/** Where cards lie: the one in play under its fighter, the bench beside it, on the side away from the other team. */
const SPOT = {
  player: { on: [AT.player.x, AT.player.z + 0.35], bench: [[0.6, 3.75], [2.75, 3.75]] },
  rival: { on: [AT.rival.x, AT.rival.z - 0.35], bench: [[-0.6, -3.75], [-2.75, -3.75]] },
};

// ---------------------------------------------------------------- printed things
const canvas = (/** @type {number} */ w, /** @type {number} */ h, /** @type {(g: any, w: number, h: number) => void} */ draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mark = (/** @type {any} */ g, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {string} */ c) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 80, s / 80); g.translate(-8, -5); g.fillStyle = c; g.fill(new Path2D(KL_PATH)); g.restore(); };
const glyph = (/** @type {any} */ g, /** @type {string} */ d, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {string} */ c, w = 1.7) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 20, s / 20); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(/** @type {any} */ (DISC)[d].mark)); g.restore(); };
// the cloths: this table's own, and the pixel battle's three
const CLOTH_KEY = 'kevin-liu-studio:duel-cloth', OTHERS = /** @type {Record<string, () => Promise<any>>} */ (import.meta.glob('../../battle/mats/*.svg', { query: '?raw', import: 'default' }));
const CLOTHS = [
  { id: 'contour', art: 'linear-gradient(135deg, #b8455a 0 44%, #e9b08a 44% 56%, #273a8c 56%)' }, { id: 'astrarium', art: 'linear-gradient(135deg, #101a44 50%, #d9b566 50%)' },
  { id: 'seigaiha', art: 'linear-gradient(135deg, #41a496 50%, #f0543f 50%)' }, { id: 'momiji', art: 'linear-gradient(135deg, #6b1f2c 50%, #f0a24a 50%)' },
];
let cloth = 'contour'; try { const c = localStorage.getItem(CLOTH_KEY); if (CLOTHS.some((x) => x.id === c)) cloth = c ?? cloth; } catch { /* private mode */ }
/** @type {any} */ let printed = null;
/** A cloth's picture, sized for the canvas (an SVG with no size of its own draws as nothing in some browsers). */
async function picture(/** @type {string} */ id) {
  const load = OTHERS[`../../battle/mats/${id}.svg`]; if (!load) return null;
  const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(String(await load()).replace('<svg ', '<svg width="1600" height="900" '))}`; await i.decode(); return i;
}
/** Print the mat again in the cloth chosen. */
async function lay(/** @type {string} */ id) {
  cloth = id; try { localStorage.setItem(CLOTH_KEY, id); } catch { /* private mode */ }
  const at = printed, pic = await picture(id).catch(() => null); if (!at || at !== printed || cloth !== id) return;
  const c = at.image; matPrint(c.getContext('2d'), c.width, c.height, pic); at.needsUpdate = true;
}
/** This table's own ground: two halves, contour lines that swell round the two places in play, and the disciplines' marks. */
function ground(/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ px) {
  const a = g.createLinearGradient(0, 0, w * 0.35, h); a.addColorStop(0, '#b8455a'); a.addColorStop(0.44, '#d9776a'); a.addColorStop(0.5, '#e9b08a'); a.addColorStop(0.56, '#4d78c4'); a.addColorStop(1, '#273a8c'); g.fillStyle = a; g.fillRect(0, 0, w, h);
  // contours, drawn as the level sets of two hills
  const R = rng(7), f = (/** @type {number} */ x, /** @type {number} */ z) => { const q = (/** @type {any} */ p, /** @type {number} */ k) => k * Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / 17); return q(AT.player, 1) + q(AT.rival, 1) + Math.sin(x * 0.55 + z * 0.3) * 0.16 + Math.sin(z * 0.8 - x * 0.25 + 2) * 0.12; };
  const s = touch ? 5 : 3, im = g.getImageData(0, 0, w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / px - W / 2, z = j / px - D / 2, v = f(x, z) * 11, k = Math.abs(v - Math.round(v)); if (k < 0.052 * (s / 3)) { const o = (j * w + i) * 4, m = Math.round(v) % 4 === 0 ? 0.3 : 0.14; for (let c = 0; c < 3; c++) im.data[o + c] += (255 - im.data[o + c]) * m; } }
  g.putImageData(im, 0, 0);
  // scattered marks of the seven disciplines, faint
  for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h; glyph(g, RING[i % 7] ?? 'Infra', x, y, 26 + R() * 34, 'rgba(255,255,255,.13)'); }
}
/** The mat's print: two halves, contour lines that swell round the two places in play, the card spots, and the mark on the line. */
function matPrint(/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h, /** @type {any} */ pic = null) {
  const px = w / W, X = (/** @type {number} */ x) => (x + W / 2) * px, Y = (/** @type {number} */ z) => (z + D / 2) * px;
  if (pic) { const k = Math.max(w / pic.width, h / pic.height); g.drawImage(pic, (w - pic.width * k) / 2, (h - pic.height * k) / 2, pic.width * k, pic.height * k); g.fillStyle = 'rgba(12,16,40,.16)'; g.fillRect(0, 0, w, h); } else ground(g, w, h, px);
  // the line between the two halves, and the mark on it
  const dir = Math.atan2(AT.rival.z - AT.player.z, AT.rival.x - AT.player.x) + Math.PI / 2; g.save(); g.translate(w / 2, h / 2); g.rotate(dir); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = px * 0.07; g.beginPath(); g.moveTo(-px * 14, 0); g.lineTo(-px * 1.35, 0); g.moveTo(px * 1.35, 0); g.lineTo(px * 14, 0); g.stroke(); g.restore();
  g.beginPath(); g.arc(w / 2, h / 2, px * 1.2, 0, TAU); g.fillStyle = '#e6eaf8'; g.fill(); mark(g, w / 2, h / 2, px * 1.62, '#1c2550');
  // the spots
  const slot = (/** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ cw, /** @type {number} */ ch, big = false) => { const p = 0.17; g.beginPath(); g.roundRect(X(x - cw / 2 - p), Y(z - ch / 2 - p), (cw + 2 * p) * px, (ch + 2 * p + 0.2) * px, px * 0.26); g.fillStyle = 'rgba(16,20,50,.34)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = px * (big ? 0.06 : 0.035); g.stroke(); };
  for (const side of /** @type {('player' | 'rival')[]} */ (['player', 'rival'])) { const q = SPOT[side]; slot(/** @type {any} */ (q.on)[0], /** @type {any} */ (q.on)[1], CW, CH, true); for (const [x = 0, z = 0] of q.bench) slot(x, z, BW, BH); }
  // a border, and the ring of what beats what along both long edges
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = px * 0.05; g.beginPath(); g.roundRect(px * 0.42, px * 0.42, w - px * 0.84, h - px * 0.84, px * 0.5); g.stroke();
}
const wood = (/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h) => { const R = rng(31), n = 7; for (let i = 0; i < n; i++) { const y = (i * h) / n, t = R(); g.fillStyle = `hsl(${22 + t * 6} ${38 + t * 10}% ${25 + t * 6}%)`; g.fillRect(0, y, w, h / n); for (let k = 0; k < 70; k++) { const yy = y + R() * (h / n), a = R() * 0.13; g.strokeStyle = R() > 0.5 ? `rgba(20,8,2,${a})` : `rgba(255,190,130,${a * 0.6})`; g.lineWidth = 1 + R() * 2.4; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= w; x += 64) g.lineTo(x, yy + Math.sin(x * 0.006 + k) * 5 * R()); g.stroke(); } g.fillStyle = 'rgba(10,4,0,.6)'; g.fillRect(0, y, w, 3); } };
const back = (/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h) => { g.fillStyle = '#1c2550'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; for (let i = -h; i < w; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 20); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.27, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); mark(g, w / 2, h / 2, w * 0.36, '#1c2550'); };

/** A card's slab: thin, round at the corners, its face up. */
function slab(/** @type {number} */ w, /** @type {number} */ h) {
  const s = new THREE.Shape(), r = w * 0.055, x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const face = new THREE.ShapeGeometry(s, 6), uv = face.attributes.uv, p = face.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return { face: face.rotateX(-Math.PI / 2), body: new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2) };
}

// ---------------------------------------------------------------- the cards on it
/** @type {any} */ let cards = null;
function layCards(/** @type {any} */ add) {
  const g = slab(1, 1.397), backT = canvas(300, 419, back), all = /** @type {any[]} */ ([]), white = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.6 }), blank = new THREE.MeshStandardMaterial({ map: backT, roughness: 0.42 });
  const sideOf = /** @type {Record<string, any[]>} */ ({ player: [], rival: [] });
  for (const side of ['player', 'rival']) for (let i = 0; i < 3; i++) {
    const root = new THREE.Group(), body = new THREE.Mesh(g.body, white), face = new THREE.Mesh(g.face, new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25, map: backT })), under = new THREE.Mesh(g.face, blank);
    face.position.y = 0.0515; under.rotation.z = Math.PI; under.position.y = -0.0015; body.castShadow = body.receiveShadow = face.receiveShadow = true;
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.045).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: { uK: { value: 1 }, uC: { value: C('#3ee08f') } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float uK; uniform vec3 uC; varying vec2 vUv; void main(){ float e = smoothstep(0., .012, vUv.x)*smoothstep(1., .988, vUv.x); vec3 c = vUv.x < uK ? uC*1.25 : vec3(.05, .06, .12); gl_FragColor = vec4(c, e);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); bar.position.set(0, 0.02, 0.765);
    const flip = new THREE.Group(); flip.add(body, face, under); root.add(flip, bar); add(root); const c = { root, flip, face, bar, id: '', key: '', up: false, hp: 1 }; sideOf[side]?.push(c); all.push(c);
  }
  return { all, sideOf, dispose: [backT, blank, white] };
}
const SET = { ms: 0 };
/** Lay every card where the match has it. Moves are seen: a card slides to the middle, or turns over when it is out. */
function sync(/** @type {any} */ teams) {
  const deck = cards; if (!deck) return;
  for (const side of /** @type {('player' | 'rival')[]} */ (['player', 'rival'])) {
    let b = 0; const q = SPOT[side];
    teams[side]?.forEach((/** @type {any} */ t, /** @type {number} */ i) => {
      const c = deck.sideOf[side][i], out = t.hp <= 0, big = t.active && !out, spot = /** @type {any} */ (t.active ? q.on : (q.bench[b++] ?? q.on)), w = t.active ? CW : BW, up = t.seen && !out;
      if (c.id !== t.id) { c.id = t.id; c.key = ''; const m = c.face.material; t.face().then((/** @type {any} */ tex) => { if (cards === deck && tex) { m.map = tex; m.needsUpdate = true; } }); }
      c.bar.visible = up; const u = c.bar.material.uniforms, k0 = u.uK.value, k1 = Math.max(0, t.hp); u.uC.value.set(k1 > 0.5 ? '#3ee08f' : k1 > 0.2 ? '#ffc53d' : '#ff5a4d'); if (k0 !== k1) tween(SET.ms, (k) => { u.uK.value = k0 + (k1 - k0) * k; });
      const key = `${spot}|${up}|${big}`; if (key === c.key) return; const fresh = !c.key; c.key = key;
      const p0 = c.root.position.clone(), s0 = c.root.scale.x, r0 = c.flip.rotation.z, r1 = up ? 0 : Math.PI, lift = r0 !== r1 ? 1.2 : 0.5;
      tween(fresh || calm.matches ? 0 : SET.ms, (k) => { const h = Math.sin(k * Math.PI) * lift; c.root.position.set(p0.x + (spot[0] - p0.x) * k, TOP + 0.012 + h, p0.z + (spot[1] - p0.z) * k); c.root.scale.setScalar(s0 + (w - s0) * k); c.flip.rotation.z = r0 + (r1 - r0) * k; c.flip.position.y = Math.abs(Math.sin(c.flip.rotation.z)) * 0.5 + (Math.cos(c.flip.rotation.z) < 0 ? 0.052 : 0); }, ease.inOut);
    });
  }
  SET.ms = 420;
}

// ---------------------------------------------------------------- the room
function build(/** @type {(...o: any[]) => void} */ add, /** @type {(f: (t: number) => void) => void} */ tick) {
  // the table, and the mat with its stitched edge
  const tw = canvas(touch ? 1024 : 2048, 1024, wood); tw.wrapS = tw.wrapT = THREE.RepeatWrapping; tw.repeat.set(1.6, 1.6);
  const table = new THREE.Mesh(new RoundedBoxGeometry(44, 1.4, 28, 4, 0.4), new THREE.MeshPhysicalMaterial({ map: tw, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 })); table.position.set(0, -0.82, -0.6); table.receiveShadow = true;
  const print = canvas(touch ? 1026 : 1900, touch ? 734 : 1360, (g, w, h) => matPrint(g, w, h)), weave = new THREE.MeshStandardMaterial({ map: print, roughness: 0.86 });
  printed = print; if (cloth !== 'contour') lay(cloth);
  weave.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vM; ${NOISE}`).replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 q = vM*34.; float f = clamp(1. - fwidth(q.x)*.8, 0., 1.); float t = sin(q.x*3.1416)*sin(q.y*3.1416); diffuseColor.rgb *= 1. + t*.1*f + (vn(vM*9.) - .5)*.07; }'); };
  const m = slab(1, 1), top = new THREE.Mesh(m.face, weave); top.scale.set(W, 1, D); top.position.y = TOP; top.receiveShadow = true; m.body.dispose();
  // the slab's corners are round for a square; the mat's own edge is a separate cord
  const edge = new THREE.Shape(), ex = W / 2, ey = D / 2, er = 0.95; edge.moveTo(-ex + er, -ey); edge.lineTo(ex - er, -ey); edge.quadraticCurveTo(ex, -ey, ex, -ey + er); edge.lineTo(ex, ey - er); edge.quadraticCurveTo(ex, ey, ex - er, ey); edge.lineTo(-ex + er, ey); edge.quadraticCurveTo(-ex, ey, -ex, ey - er); edge.lineTo(-ex, -ey + er); edge.quadraticCurveTo(-ex, -ey, -ex + er, -ey);
  const mg = new THREE.ShapeGeometry(edge, 10), mp = mg.attributes.position, mu = mg.attributes.uv; for (let i = 0; i < mp.count; i++) mu.setXY(i, mp.getX(i) / W + 0.5, mp.getY(i) / D + 0.5); top.geometry.dispose(); top.geometry = mg.rotateX(-Math.PI / 2); top.scale.set(1, 1, 1);
  const rubber = new THREE.Mesh(new THREE.ExtrudeGeometry(edge, { depth: 0.1, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#11142a', roughness: 0.9 })); rubber.position.y = -0.112; rubber.castShadow = true;
  const pts = edge.getSpacedPoints(touch ? 300 : 620), stitch = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.026, 0.06, 3, 6).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f1f3ff', roughness: 0.8 }), pts.length), d = new THREE.Object3D(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length] ?? p; d.position.set(p.x * 0.992, 0.012, -p.y * 0.989); d.rotation.set(0, Math.atan2(q.x - p.x, -(q.y - p.y)) + 0.7, 0); d.updateMatrix(); stitch.setMatrixAt(i, d.matrix); });
  add(table, top, rubber, stitch);
  cards = layCards(add); SET.ms = 0;

  // what lies about on a table where people play
  const hard = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }), dull = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), H = /** @type {any[]} */ ([]), S = /** @type {any[]} */ ([]), box = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ z, r = 0.12) => new RoundedBoxGeometry(w, h, z, 3, r), Y = -0.12;
  // two deck boxes, one open with its cards showing
  for (const [x, z, r, c, lid] of /** @type {[number, number, number, string, number][]} */ ([[-11.6, -5.4, 0.35, '#e5484d', 0], [11.7, -6.6, -0.4, '#3a5bd9', 1]])) { const put = (/** @type {any} */ g) => g.rotateY(r).translate(x, Y, z); H.push(paint(put(move(box(2.7, 3.1, 1.9), 0, 1.55, 0)), c)); H.push(paint(put(move(box(2.82, lid ? 0.24 : 1.1, 2.02), 0, lid ? 3.1 : 2.75, 0)), lid ? '#22378f' : '#b32d35')); if (lid) for (let i = 0; i < 9; i++) S.push(paint(put(move(box(2.2, 1.1, 0.05, 0.02), 0, 3.25 + Math.sin(i * 2.1) * 0.09, -0.62 + i * 0.15)), ['#f5efe2', '#1c2550', '#e9b08a'][i % 3] ?? '#fff')); }
  // dice, tokens, a mug, a pencil on its pad
  const R = rng(12), dieAt = /** @type {[number, number, string][]} */ ([[-8.0, -5.0, '#ffcd2e'], [-7.1, -5.6, '#ffffff'], [8.1, 4.6, '#1fcf8f']]), pip = /** @type {any[]} */ ([]);
  const dice = dieAt.map(([x, z, c]) => { const g = new THREE.Group(), gs = [paint(box(0.62, 0.62, 0.62, 0.12), c)]; for (const [px, pz] of [[-0.15, -0.15], [0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [0, 0]]) gs.push(paint(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12).translate(px ?? 0, 0.306, pz ?? 0), '#1a1f38')); for (const px of [-0.14, 0, 0.14]) gs.push(paint(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12).rotateX(Math.PI / 2).translate(px, px, 0.306), '#1a1f38')); g.add(new THREE.Mesh(mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q))), hard)); g.position.set(x, 0.31, z); g.rotation.y = R() * 3; g.children[0].castShadow = true; add(g); pip.push(g); return g; });
  for (let i = 0; i < 9; i++) { const c = /** @type {any} */ (DISC)[RING[i % 7] ?? 'Infra'].hue; H.push(paint(new THREE.CylinderGeometry(0.34, 0.34, 0.11, 28).translate(8.0 + (i % 3) * 0.82 + R() * 0.2, 0.05 + (i > 6 ? 0.11 : 0), -5.6 + Math.floor(i / 3) * 0.74 + R() * 0.2), c)); }
  const mug = new THREE.LatheGeometry([[0, 0], [1.05, 0], [1.2, 0.1], [1.24, 2.3], [1.16, 2.36], [1.08, 2.28], [1.05, 0.3], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 48).translate(13.6, Y, 1.4); H.push(paint(mug, '#f4f1ea'), paint(new THREE.TorusGeometry(0.72, 0.17, 12, 32, 3.6).rotateZ(-1.8).translate(14.75, 1.1, 1.4), '#f4f1ea'), paint(new THREE.CylinderGeometry(1.07, 1.07, 0.04, 40).translate(13.6, 1.78, 1.4), '#3b2013'));
  S.push(paint(box(4.4, 0.16, 5.6, 0.05).rotateY(0.28).translate(-13.6, 0, 1.6), '#f8f4e8'), paint(new THREE.CylinderGeometry(0.11, 0.11, 4.2, 6).rotateZ(Math.PI / 2).rotateY(0.9).translate(-13, 0.2, 1.6), '#f2a93b'), paint(new THREE.ConeGeometry(0.11, 0.36, 6).rotateZ(Math.PI / 2).rotateY(0.9).translate(-14.42, 0.2, 3.38), '#f6dcb4'));
  // the room behind: shelves of boxes and books, a window on the evening, a plant
  const shelf = '#3a261b', SX = [-15, 15.5], tones = ['#b8455a', '#e9b08a', '#4d78c4', '#273a8c', '#6d8f6a', '#f0e6d2', '#c98a3b', '#6b4f8f', '#d9776a'];
  for (const sx of SX) { for (let k = 0; k < 5; k++) S.push(paint(box(14.5, 0.32, 2.6, 0.05).translate(sx, -3 + k * 4.1, -21), shelf)); for (const e of [-7.2, 0, 7.2]) S.push(paint(box(0.32, 17.5, 2.6, 0.05).translate(sx + e, 5, -21), shelf));
    for (let k = 0; k < 4; k++) for (let x = sx - 6.8; x < sx + 6.6;) { const w = 0.35 + R() * 0.75, h = 2 + R() * 1.5; if (Math.abs(x + w / 2 - sx) > 0.6 && R() > 0.08) { S.push(paint(box(w * 0.94, h, 1.7, 0.04).translate(x + w / 2, -2.84 + k * 4.1 + h / 2, -20.9 + R() * 0.25), tones[Math.floor(R() * tones.length)] ?? '#fff')); if (R() > 0.55) S.push(paint(box(w * 0.7, 0.16, 0.02, 0.01).translate(x + w / 2, -2.84 + k * 4.1 + h * 0.72, -19.98), '#f7e7c4')); } x += w; } }
  const merged = (/** @type {any[]} */ l, /** @type {any} */ mat) => { const o = new THREE.Mesh(mergeGeometries(l.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(k)) n.deleteAttribute(k); return n; })), mat); o.castShadow = o.receiveShadow = true; return o; };
  add(merged(H, hard), merged(S, dull));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(110, 50), new THREE.MeshStandardMaterial({ color: '#7a4b3c', roughness: 1 })); wall.position.set(0, 10, -24); add(wall);
  const view = canvas(512, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#243a86'); s.addColorStop(0.6, '#e08a6c'); s.addColorStop(1, '#ffd29a'); g.fillStyle = s; g.fillRect(0, 0, w, h); const q = rng(5); for (let x = 0; x < w;) { const bw = 24 + q() * 46, bh = 90 + q() * 190; g.fillStyle = `rgba(30,28,66,${0.6 + q() * 0.35})`; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(255,214,140,.95)'; for (let y = h - bh + 10; y < h; y += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 11) if (q() > 0.55) g.fillRect(xx, y, 5, 8); x += bw; } });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 12.5), new THREE.MeshBasicMaterial({ map: view, color: C('#ffffff').multiplyScalar(0.95) })); pane.position.set(0.2, 6.4, -23.6); const fr = /** @type {any[]} */ ([]); for (const [x, y, w, h] of [[-5.9, 6.4, 0.5, 13.4], [6.3, 6.4, 0.5, 13.4], [0.2, 12.9, 12.7, 0.5], [0.2, 0, 12.9, 0.6], [0.2, 6.4, 0.24, 12.6], [0.2, 7.6, 12, 0.24]]) fr.push(paint(new THREE.BoxGeometry(w, h, 0.5).translate(x ?? 0, y ?? 0, -23.4), '#f3e7d3')); add(pane, merged(fr, dull));
  // lamp light on the wall, dust in it
  const lamp = new THREE.PointLight('#ffb871', touch ? 180 : 260, 46, 1.7); lamp.position.set(-9.5, 9, -17); add(lamp); const lamp2 = lamp.clone(); lamp2.position.x = 10.5; lamp2.color.set('#ff9d8a'); add(lamp2);
  const N = touch ? 60 : 140, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) dp.set([(R() - 0.5) * 26, 0.6 + R() * 7, -9 + R() * 14], i * 3); const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ffe2b8', size: 0.05, transparent: true, opacity: 0.5, depthWrite: false })); add(dust);
  // the table is felt in every blow
  tick((t) => { if (calm.matches) return; dust.position.set(Math.sin(t * 0.07) * 1.2, Math.sin(t * 0.11) * 0.5, 0); const k = Math.min(1, mood.cheer); dice.forEach((g, i) => { g.position.y = 0.31 + Math.abs(Math.sin(t * 13 + i * 1.7)) * 0.4 * k; g.rotation.y += k * 0.03; }); });
}

/** @type {any} */
export default {
  name: 'The Card Table', floor: false, reach: 13, sync: (/** @type {any} */ t) => sync(t), cloth: { list: CLOTHS, now: () => cloth, lay },
  sky: { top: '#2c1f2e', mid: '#6d4640', low: '#c98a63', cloud: 0 }, sun: { at: [-6, 13, 7], c: '#ffe9cb', k: 3.1, sky: [0, 0.3, 1] }, hemi: ['#ffe8d6', '#6a4a4a', 1.15], fog: ['#6d4640', 30, 90], exp: 1.02, env: 0.55, glow: [0.2, 1.6],
  ground: { a: '#5a3a2a', b: '#6a4632', c: '#5a3a2a', dirt: '#5a3a2a', line: '#ffffff' },
  stand: { player: V(-6.0, 0, 4.15), rival: V(5.75, 0, -3.95), cut: true, scale: 1.12 },
  shots: {
    wide: () => [V(-0.75, 9.6, 13.3), V(-0.35, 0.35, -0.55)], upright: () => [V(-7.2, 10.2, 10.6), V(-1.0, 0.4, 0.5)],
    player: () => [V(-5.6, 5.4, 9.6), V(0.7, 0.9, -0.9)], rival: () => [V(5.6, 4.6, 7.6), V(-0.8, 0.8, 0.1)],
    hitrival: () => [V(-0.2, 3.3, 5.2), V(2.6, 0.95, -1.9)], hitplayer: () => [V(0.6, 3.3, 9.0), V(-2.6, 0.9, 2.0)],
    seerival: () => [V(1.2, 3.1, 4.4), V(3.4, 1.05, -2.3)], seeplayer: () => [V(-1.7, 3.1, 8.6), V(-3.6, 1.0, 1.7)],
    show: () => [V(-0.6, 4.6, 9.2), V(-0.1, 1.55, -0.3)], sky: () => [V(9, 15, 15), V(0, 0, -1)],
  },
  build,
};
