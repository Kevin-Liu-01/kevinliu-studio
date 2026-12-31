// the card table, on a wet evening: the fighters are the size of game pieces, on a woven mat on a great table in a room. Both teams' real cards lie on
// it, each with its own bar of light for its health, and turn over when they are out. The crowd is pegs, on steps of piled books and game boxes. Behind
// the rival are a brass lamp, a mug that steams, a sand timer, an open book whose page turns now and then, and a window with the rain running down it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { touch, calm } from '../gfx.js';
import { AT, TAU, rng, C, noise, floorMat, slab, softBox, shafts, burst, stage } from '../land.js';
import { fans } from '../crowd.js';
import { pile, own, halos, puffs, face, paper, FONT, live } from '../yard.js';
import { D, pol, panels } from '../stadium.js';
import { DISC, RING } from '../palette.js';
import { tween, ease } from '../clock.js';

// the kl mark, as the site's header draws it
const KL_PATH = document.querySelector('.brand .kl path')?.getAttribute('d') ?? '';

const W = 19, D2 = 13.6, TOP = 0, LOW = -0.12, CW = 3.7, CH = CW * 1.397, BW = 1.86, BH = BW * 1.397, PI = Math.PI, PTS = softBox(W / 2, D2 / 2, 0.95);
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
  { id: 'contour', art: 'linear-gradient(135deg, #b8455a 0 44%, #e9b08a 44% 56%, #273a8c 56%)' }, { id: 'studio', art: 'linear-gradient(135deg, #f0878a 50%, #98c0f2 50%)' },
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
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / px - W / 2, z = j / px - D2 / 2, v = f(x, z) * 11, k = Math.abs(v - Math.round(v)); if (k < 0.052 * (s / 3)) { const o = (j * w + i) * 4, m = Math.round(v) % 4 === 0 ? 0.3 : 0.14; for (let c = 0; c < 3; c++) im.data[o + c] += (255 - im.data[o + c]) * m; } }
  g.putImageData(im, 0, 0);
  // scattered marks of the seven disciplines, faint
  for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h; glyph(g, RING[i % 7] ?? 'Infra', x, y, 26 + R() * 34, 'rgba(255,255,255,.13)'); }
}
/** The mat's print: two halves, contour lines that swell round the two places in play, the card spots, and the mark on the line. */
function matPrint(/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h, /** @type {any} */ pic = null) {
  const px = w / W, X = (/** @type {number} */ x) => (x + W / 2) * px, Y = (/** @type {number} */ z) => (z + D2 / 2) * px;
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
const back = (/** @type {any} */ g, /** @type {number} */ w, /** @type {number} */ h) => { g.fillStyle = '#1c2550'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; for (let i = -h; i < w; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 20); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.27, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); mark(g, w / 2, h / 2, w * 0.36, '#1c2550'); };

/** A card: thin, round at the corners, its face up. */
function sheet(/** @type {number} */ w, /** @type {number} */ h) {
  const s = new THREE.Shape(), r = w * 0.055, x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const face = new THREE.ShapeGeometry(s, 6), uv = face.attributes.uv, p = face.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return { face: face.rotateX(-Math.PI / 2), body: new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2) };
}

// ---------------------------------------------------------------- the cards on it
/** @type {any} */ let cards = null;
function layCards(/** @type {any} */ add) {
  const g = sheet(1, 1.397), backT = canvas(300, 419, back), all = /** @type {any[]} */ ([]), white = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.6 }), blank = new THREE.MeshStandardMaterial({ map: backT, roughness: 0.42 });
  const sideOf = /** @type {Record<string, any[]>} */ ({ player: [], rival: [] });
  for (const side of ['player', 'rival']) for (let i = 0; i < 3; i++) {
    const root = new THREE.Group(), body = new THREE.Mesh(g.body, white), face = new THREE.Mesh(g.face, new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25, map: backT })), under = new THREE.Mesh(g.face, blank);
    face.position.y = 0.0195; under.rotation.z = Math.PI; under.position.y = -0.0015; body.castShadow = body.receiveShadow = face.receiveShadow = true;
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
      tween(fresh || calm.matches ? 0 : SET.ms, (k) => { const h = Math.sin(k * Math.PI) * lift; c.root.position.set(p0.x + (spot[0] - p0.x) * k, TOP + 0.012 + h, p0.z + (spot[1] - p0.z) * k); c.root.scale.setScalar(s0 + (w - s0) * k); c.flip.rotation.z = r0 + (r1 - r0) * k; c.flip.position.y = Math.abs(Math.sin(c.flip.rotation.z)) * 0.5 + (Math.cos(c.flip.rotation.z) < 0 ? 0.02 : 0); }, ease.inOut);
    });
  }
  SET.ms = 420;
}

// ---------------------------------------------------------------- the room
/** Varnished planks: grain, knots, the seams between boards, a ring a cup left, and the lamp's pool under it. */
const WOOD = { a: '#3c1f12', b: '#7a4322', c: '#1c0d07', dirt: '#7a4322', line: '#ffffff', court: 0, rough: 0.3, worn: 0, gloss: 1.15, pool: 0.42, wall: '#2a1512', wallH: 7, lamp: '#ffc27a', lampN: 9, lampR: 22, lampY: 5, lampK: 0.7, hero: [9.5, -27, 6.5, 9], heroC: '#7a5a34',
  look: `vec2 w = q + vec2(0., n*.5); float row = floor(w.y/3.6), v_ = fract(w.y/3.6), id = h21(vec2(row, 3.)); vec2 gq = vec2(w.x*.11 + id*40., w.y*1.5); float gr = fb3(gq + vec2(0., fb3(gq*.6)*2.4)), rings = .5 + .5*sin((gr*9. + w.y*.7)*3.); g = mix(uA, uB, clamp(gr*.8 + rings*.28 + (id - .5)*.35, 0., 1.)); g *= .82 + .3*vn(vec2(w.x*1.3, w.y*34.)); float seam = smoothstep(.012 + px*.12, 0., min(v_, 1. - v_)); g = mix(g, uC, seam*.85); H = -seam*.03 + gr*.006; ro = .26 + rings*.12 + n2*.16;
    float cup = ln(length(q - vec2(-11.2, 7.6)) - 2.1, .07)*(.4 + .6*n2) + ln(length(q - vec2(12.8, -12.4)) - 2.2, .06)*n2; g *= 1. - cup*.45; vec2 lp = (q - vec2(9., -23.))/vec2(12., 8.5); em += g*vec3(1.6, 1., .5)*exp(-dot(lp, lp)*1.5)*1.5; g *= 1. + smoothstep(0., .9, n)*.1;
    // the mat's own shadow round it
    vec2 mb = abs(q) - vec2(8.7, 6.); float md = length(max(mb, 0.)) - .8; g *= .45 + .55*smoothstep(0., 1.5, md);`,
  resp: 'em += uB*exp(-abs(d - age*13.)*.9)*exp(-age*2.4)*hk*.35;' };
/** @type {any} */
export default {
  key: 'Mat', name: 'The Card Table', reach: 10, sync: (/** @type {any} */ t) => sync(t), cloth: { list: CLOTHS, now: () => cloth, lay },
  sky: { top: '#140c14', mid: '#33201f', low: '#6d4430', cloud: 0 }, sun: { at: [-6, 12, 7], c: '#ffe0b4', k: 3.0, sky: [0, 0.3, 1] }, hemi: ['#ffdcc0', '#6a3f3c', 0.95], fog: ['#2a1a1c', 40, 190], exp: 1.05, env: 0.5, glow: [0.42, 1.06],
  ground: { a: '#5a3a2a', b: '#6a4632', c: '#5a3a2a', dirt: '#8a7a80', line: '#ffffff', glow: '#ffd79a' },
  // the mat: its print, the weave over it, a stitched hem, a frame of light round each card in play. A blow dents it, and a fold runs out
  court: { pts: PTS, court: 0, edge: '.95 - length(max(abs(q) - vec2(8.55, 5.85), 0.))', rough: 0.92, worn: 0, gloss: 0, pool: 0.3, textures: () => ({ tMat: print() }), head: 'float bo(vec2 p, vec2 h){ vec2 d = abs(p) - h; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }',
    look: `vec2 dn = vec2(0.); float dip = 0.; for (int i = 0; i < 4; i++) { vec4 h_ = uHits[i]; float age = uNow - h_.z; if (age < 4. && age >= 0.) { vec2 dv = q - h_.xy; float d = length(dv) + .001, k = h_.w*exp(-age*1.3)*(1. - exp(-age*14.)); dip += k*exp(-d*d*.55); float fold = k*sin(d*4.2 - age*8.)*exp(-d*.42)*smoothstep(age*7. + .5, age*7. - 1., d); dip -= fold*.4; dn += dv/d*(exp(-d*d*.55)*.16 + fold*.07)*k; } }
      vec2 m_ = q + dn; g = texture2D(tMat, vec2(m_.x/19. + .5, .5 - m_.y/13.6)).rgb; tc = m_; vec2 wq = m_*21.; float wf = clamp(1. - px*21.*.55, 0., 1.), over = mod(floor(wq.x) + floor(wq.y), 2.); vec2 wc = fract(wq) - .5; float th = (over > .5 ? cos(wc.x*3.1416)*(.7 + .3*cos(wc.y*6.283)) : cos(wc.y*3.1416)*(.7 + .3*cos(wc.x*6.283))); g *= mix(1., .7 + th*.48, wf*.8); H = th*.007*wf - dip*.11 + n*.02 + n2*.006; g *= .93 + n2*.16; g *= 1. - dip*.4; ro = .93;
      float fz = smoothstep(.55, .8, vn(m_*6.))*n3; g = mix(g, g*1.18 + .012, fz*.4);
      float hem = 1. - smoothstep(.34, .36, ed), st = step(.3, fract((abs(q.x) > 8.6 ? q.y : q.x)*3.4))*ln(ed - .24, .028); g = mix(g, vec3(.018, .02, .055)*(1. + th*.7*wf), hem); H += hem*.02 + st*.012; g = mix(g, vec3(.8, .66, .4), st);
      float f1 = bo(q - uP - vec2(0., .35), vec2(2.02, 2.76)) - .16, f2 = bo(q - uR + vec2(0., .35), vec2(2.02, 2.76)) - .16; em += uPC*(ln(f1, .03)*.9 + exp(-max(f1, 0.)*2.6)*step(0., f1)*.1) + uRC*(ln(f2, .03)*.9 + exp(-max(f2, 0.)*2.6)*step(0., f2)*.1);` },
  air: { n: 170, color: '#ffdca8', size: 0.05, drift: [0.05, 0.03], rise: 0.025 },
  event: () => stage(12), build: room,
};
function print() { const t = canvas(touch ? 1026 : 1900, touch ? 734 : 1360, (g, w, h) => matPrint(g, w, h)); printed = t; if (cloth !== 'contour') lay(cloth); return t; }

/** Rain on the glass: beads that sit, drops that run, each with the blurred town upside down in it. */
const RAIN = { head: `vec3 town(vec2 p){ vec3 c = mix(vec3(.24, .16, .25), vec3(.02, .035, .12), smoothstep(-.1, .75, p.y)); float sk = .2 + .16*h21(vec2(floor(p.x*7.), 2.)) + .05*vn(vec2(p.x*20., 1.)); c = mix(c, vec3(.018, .022, .06), smoothstep(.03, -.03, p.y - sk));
    for (int l = 0; l < 3; l++) { float s = 7. + float(l)*5.; vec2 g = p*s + float(l)*7.3, id = floor(g); float h = h21(id + float(l)*13.); vec2 f = fract(g) - .5 - (vec2(h, fract(h*9.)) - .5)*.4; float r = .16 + h*.2, d = length(f), b = smoothstep(r, r*.35, d)*.8; vec3 k = h < .84 ? vec3(1.15, .6, .22) : h < .9 ? vec3(.95, .2, .22) : h < .95 ? vec3(.25, .8, .7) : vec3(.55, .65, 1.2); c += k*b*step(.6, h)*smoothstep(.5, .3, p.y)*(.85 - float(l)*.18)*(.8 + .2*sin(uTime*.5 + h*40.)); } return c; }
    vec3 drop(vec2 p, float n, float run){ vec2 g = p*vec2(n, n*.36); float col = floor(g.x), hc = h21(vec2(col, n)); g.y += uTime*run*(.5 + hc) + hc*20.; vec2 id = vec2(col, floor(g.y)), f = vec2(fract(g.x), fract(g.y)); float h = h21(id + n); vec2 at = vec2(.5 + (h - .5)*.5 + sin(p.y*30. + h*20.)*.05, .25 + .3*h); vec2 d = (f - at)*vec2(1., 2.8); float r = .13 + .13*fract(h*7.), a = smoothstep(r, r*.55, length(d))*step(.35, h), tr = smoothstep(.07, .0, abs(d.x))*smoothstep(0., .1, f.y - at.y)*smoothstep(1., .3, f.y)*step(.35, h)*run*4.; return vec3(d*a*3.2 + vec2(d.x*tr*2., 0.), max(a, tr*.5)); }`,
  main: `vec2 p = vec2((vUv.x - .5)*1.3, vUv.y); vec3 a = drop(p, 15., .16), b = drop(p + 3.3, 27., .07), e = drop(p + 9.1, 46., 0.); vec2 o = a.xy + b.xy*.8 + e.xy*.6; float w = max(a.z, max(b.z, e.z*.8)); vec3 t = town(p - o*.34); c.rgb = t*(.8 + w*.55) + vec3(.35, .42, .6)*w*max(o.y, 0.)*.5; c.rgb += vec3(.32, .2, .13)*(.06 + .1*smoothstep(.25, 0., vUv.y)); c.rgb = min(c.rgb, vec3(1.25));` };
const BOOKS = ['KATAGAMI', 'ARIADNE', 'SHIRUSHI', 'LOCAL SEARCH', 'GLYPHFIELD', 'RELAY', 'SIGIL UI', 'REDLINE', 'KEVIN WIKI', 'MAILROOM', 'AUREMATICA', 'PROTOTEMPLATE'], GAMES = ['CLAUDE OF TANKS', 'PODIUM', 'SANDBOX ARENA', 'BDAY LAND', 'LOOTBOX SIMULATOR', 'ELO'];

function room(/** @type {(...o: any[]) => void} */ add, /** @type {(f: (t: number, dt: number) => void) => void} */ tick) {
  cards = layCards(add); SET.ms = 0;
  const B = pile(), P = pile(), G = pile(), R = rng(12), glowing = /** @type {any[]} */ ([]), seats = /** @type {any[]} */ ([]), names = /** @type {any[]} */ ([]), d = new THREE.Object3D(), box = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ z, r = 0.12) => new RoundedBoxGeometry(w, h, z, touch ? 2 : 3, r);
  B.sweep(PTS, [[-0.02, -0.004], [0.04, -0.03], [0.04, -0.13]], ['#1a1c34', '#0c0d1c']);
  // the table
  const TP = softBox(48, 30, 3).map(([x = 0, z = 0]) => [x, z - 9]), top = new THREE.Mesh(slab(TP), floorMat(WOOD, 'MatTable')); top.position.y = LOW; top.receiveShadow = true; add(top); B.sweep(TP, [[0, LOW], [0.5, LOW - 0.2], [0.7, LOW - 0.9], [0.4, LOW - 2.4], [-2, LOW - 2.8]], ['#7a4322', '#5c3018', '#4a2412', '#1c0d07']);

  // ---- where the crowd is: two piles of books on the left, game boxes on the right, each a flight of steps toward the mat
  const cell = (/** @type {number} */ i) => { const c = i % 2, r = Math.floor(i / 2); return [c / 2, 1 - ((r + 1) * 112) / 1024, (c + 1) / 2, 1 - (r * 112) / 1024]; };
  const steps = (/** @type {number} */ az, /** @type {number} */ r, /** @type {number} */ w, /** @type {number} */ n, /** @type {number} */ h, /** @type {number} */ run, /** @type {number[]} */ list, /** @type {string[]} */ tones, book = true) => { const [x = 0, z = 0] = pol(az * D, r), t = face(x, z), c = Math.cos(t), s = Math.sin(t), out = (/** @type {number} */ lx, /** @type {number} */ lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    B.at(x, LOW, z, t, 1, () => { for (let k = 0; k < n; k++) { const sk = (noise(k * 3.1, az) - 0.5) * 0.07, ww = w - noise(k * 1.7, az + 5) * 1.1, dep = (n - k) * run + 1.6, zf = -k * run, hex = tones[k % tones.length] ?? '#fff', y = k * h, mid = zf - dep / 2, lx = (noise(k * 2.3, az + 9) - 0.5) * 0.7;
      if (book) { B.put(box(ww - 0.25, h * 0.8, dep - 0.35, 0.05), '#cdb98f', lx, y + h * 0.5, mid - 0.1, { ry: sk, top: '#efe0bd' }).put(box(ww, h * 0.13, dep, 0.06), hex, lx, y + h * 0.93, mid, { ry: sk }).put(box(ww, h * 0.13, dep, 0.06), hex, lx, y + h * 0.07, mid, { ry: sk }).put(new THREE.CylinderGeometry(h * 0.5, h * 0.5, ww, 12, 1, false, 0, PI).rotateZ(PI / 2).scale(1, 1, 0.42), hex, lx, y + h * 0.5, zf - 0.03, { ry: sk + PI, rx: 0 }).put(new THREE.CylinderGeometry(h * 0.5, h * 0.5, ww, 12, 1, false, 0, PI).rotateZ(PI / 2).scale(1, 1, 0.42), hex, lx, y + h * 0.5, zf - 0.03, { ry: sk }); for (const e of [-0.42, -0.36, 0.36, 0.42]) B.box(0.09, h * 0.92, 0.03, '#e2b661', lx + e * ww, y + h * 0.04, zf + h * 0.2, { ry: sk }); }
      else { B.put(box(ww, h * 0.62, dep, 0.07), '#e9dcc4', lx, y + h * 0.31, mid, { ry: sk }).put(box(ww + 0.16, h * 0.62, dep + 0.16, 0.08), hex, lx, y + h * 0.69, mid, { ry: sk }).box(ww * 0.96, 0.05, 0.03, '#ffffff', lx, y + h * 0.44, zf + 0.1, { ry: sk }); }
      const [px = 0, pz = 0] = out(lx, zf + (book ? h * 0.21 + 0.05 : 0.12)); names.push({ w: ww * (book ? 0.62 : 0.7), h: (ww * (book ? 0.62 : 0.7) * 112) / 512, x: px, y: LOW + y + h * (book ? 0.5 : 0.7), z: pz, ry: t + sk, uv: cell(list[k % list.length] ?? 0) });
      for (let row = 0; row < 2; row++) { const m = Math.floor((ww - 0.6) / 0.62); for (let i = 0; i < m; i++) { const [sx = 0, sz = 0] = out(lx + ((i + 0.5 + row * 0.4) / m - 0.5) * (ww - 0.7), zf - 0.5 - row * run * 0.46); seats.push([sx, LOW + y + h, sz, t]); } } } }); };
  steps(-88, 13.6, 12.6, 6, 1.12, 1.62, [0, 1, 2, 3, 4, 5], ['#8e2f35', '#24456e', '#c98a3b', '#2f5d50', '#5b3a72', '#b9532f']); steps(-43, 13.8, 11.4, 6, 1.12, 1.62, [6, 7, 8, 9, 10, 11], ['#2b5f78', '#b23f3a', '#e0c48c', '#33406e', '#7a5a2c', '#35694a']);
  steps(57, 14.2, 11, 3, 2.0, 2.3, [12, 13, 14], ['#d8433f', '#2f63c9', '#e9a227'], false); steps(94, 14.4, 8.6, 2, 1.9, 2.3, [15, 17], ['#1f9c86', '#7a4bd0'], false);
  add(panels(names, new THREE.MeshStandardMaterial({ map: paper(1024, 1024, (g, w) => { g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6'; [...BOOKS, ...GAMES].forEach((q, i) => { g.font = `900 72px ${FONT}`; g.fillText(q, (i % 2) * (w / 2) + w / 4, Math.floor(i / 2) * 112 + 60, 480); }); }), transparent: true, roughness: 0.5, depthWrite: false })));

  // ---- the lamp: brass, a shade of green glass, a chain
  const LX = 9.6, LZ = -27, LY = 8.0, arc = (/** @type {number} */ a) => [Math.cos(a), Math.sin(a)];
  B.at(LX, LOW, LZ, -0.22, 1, () => { B.drum(3.5, 3.3, 0.4, '#8a5a1e', 1.2, 0, -0.6, { n: 32, top: '#e0a94a' }).drum(3.0, 1.0, 0.7, '#a8742a', 1.2, 0.4, -0.6, { n: 32, top: '#ffd889' }).drum(0.34, 0.3, LY + 1.4, '#a8742a', 1.2, 1, -0.6, { n: 14, top: '#f2c364' }); for (const y of [1.5, 3.4, 6.6]) B.ball(0.55, '#d79c40', 1.2, y, -0.6, { s: [1, 0.6, 1], top: '#ffe3a0' }); B.drum(0.55, 0.1, 0.9, '#d79c40', 1.2, LY + 2.5, -0.6, { n: 14, top: '#ffe3a0' }).bar([1.2, LY - 0.2, -0.6], [0.2, LY, 0], 0.3, '#c8893a').put(new THREE.CapsuleGeometry(0.5, 8.4, 4, 12).rotateZ(PI / 2), '#ffe9bf', 0, LY - 0.2, 0, { glow: 1.1 });
    G.at(LX, LOW, LZ, -0.22, 1, () => { G.skin(24, 10, (u, v) => { const [cx = 0, sy = 0] = arc(PI * (0.02 + v * 0.96)); return [(u - 0.5) * 12.4, LY - 0.7 + sy * 3.1, -cx * 2.9]; }, '#ffe8bd', { under: (/** @type {number} */ _u, /** @type {number} */ v) => (v < 0.09 || v > 0.93 ? '#e8bd62' : '#1d8a52'), lit: 0.34, glow: 0.85 }); for (const s of [-1, 1]) G.put(new THREE.CircleGeometry(1, 24, 0, PI), '#1d7a4a', s * 6.2, LY - 0.7, 0, { ry: (s * PI) / 2, s: [2.9, 3.1, 1], glow: 0.3 }); }); });
  glowing.push([LX, LY - 0.6, LZ + 1.5, 7, '#ff9f45', 0]);
  const chain = pile(); for (let i = 0; i < 11; i++) chain.ball(0.1, '#f2c364', 0, -i * 0.26, 0); chain.ball(0.27, '#ffe3a0', 0, -3.1, 0, { s: [1, 1.5, 1] }); const pull = chain.mesh({ rough: 0.3, metal: 0.5, shade: 1 }); pull.position.set(LX - 4.4, LY - 0.8, LZ + 2.4); add(pull);
  let sw = 0, sv = 0; tick((_t, dt) => { let k = 0; for (const h of live.uHits.value) { const a = live.uNow.value - h.z; if (a >= 0 && a < 0.25) k = Math.max(k, h.w); } sv += (-sw * 5 - sv * 0.35 + k * 5) * dt; sw += sv * dt; pull.rotation.z = Math.max(-0.7, Math.min(0.7, sw)); });

  // ---- a mug with tea in it, and a sand timer
  const lathe = (/** @type {number[][]} */ l) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), touch ? 28 : 44), MX = 4.4, MZ = -30.5;
  B.put(lathe([[0, 0], [2.1, 0], [2.4, 0.2], [2.5, 1.2], [2.5, 4.8], [2.44, 4.95], [2.3, 4.9], [2.28, 4.2]]), '#23407c', MX, LOW, MZ, { top: '#3f6fbe' }).put(new THREE.TorusGeometry(1.35, 0.32, 10, 26, 3.7).rotateZ(1.3 - PI), '#2f58a4', MX - 2.4, 2.4, MZ).drum(2.52, 2.52, 0.24, '#f3e6c8', MX, 4.0, MZ, { n: 44 }).drum(2.52, 2.52, 0.12, '#f3e6c8', MX, 3.6, MZ, { n: 44 }).drum(2.3, 2.3, 0.06, '#7a3512', MX, 4.3, MZ, { n: 36, top: '#a04a1a' }); add(puffs([[MX, 4.6, MZ, 1.6, 6, touch ? 5 : 9]], { light: '#ffe6cc', dark: '#8a6a70', lean: 0.2, speed: 0.045, dense: 0.24 }));
  const HX = -9.2, HZ = -29, bulb = [[0.16, 0], [0.5, 0.5], [1.5, 1.5], [1.95, 2.6], [1.7, 3.6], [1.0, 4.0]]; for (const y of [0, 8.9]) B.drum(2.7, 2.7, 0.6, '#6e3a1c', HX, LOW + y, HZ, { n: 28, top: '#a8623a' }); for (let i = 0; i < 4; i++) { const [x = 0, z = 0] = arc(i * (PI / 2) + 0.6); B.drum(0.2, 0.2, 8.4, '#8a4d28', HX + x * 2.3, LOW + 0.6, HZ + z * 2.3, { n: 10, top: '#c07a48' }).ball(0.34, '#d79c40', HX + x * 2.3, 4.6, HZ + z * 2.3); }
  add(Object.assign(new THREE.Mesh(lathe([...bulb.map(([x = 0, y = 0]) => [x, -y - 0.02]).reverse(), ...bulb]), own(`float y = vUv.y*8.; vec3 v = normalize(cameraPosition - vW), n = normalize(vN); float hy = vW.y - 4.65, lv = .5 + .34*sin(uTime*.013), f = pow(clamp(1. - abs(dot(v, n)), 0., 1.), 2.2), up = 3.3*lv + .1*sin(vW.x*2.) , lo = -3.9 + 2.5*(1. - lv) - abs(vW.x + 9.2)*.35 + uCheer*.25*sin(vW.x*9. + uTime*9.); float sand = hy > 0. ? step(hy, up) : step(hy, lo); vec3 s = mix(vec3(.95, .6, .25), vec3(1., .8, .45), h21(floor(vW.xy*22.)))*(.35 + .5*max(dot(n, normalize(vec3(.6, .3, .5))), 0.)); if (hy < 0. && abs(vW.x + 9.2) < .07) { s = vec3(1., .75, .4)*.8; sand = 1.; }
    c = vec4(mix(vec3(.55, .7, .85)*(.15 + f), s, sand), max(sand, .12 + f*.6)); c.rgb += vec3(1., .9, .7)*pow(max(dot(reflect(-v, n), normalize(vec3(-.4, .4, .8))), 0.), 30.)*.7;`, { transparent: true, depthWrite: false })), { renderOrder: 1 }).translateX(HX).translateY(4.65).translateZ(HZ));

  // ---- the open book: a page of it goes over, by itself, in its own time
  const spread = paper(1024, 700, (g, w, h) => { g.fillStyle = '#efe2c6'; g.fillRect(0, 0, w, h); const m = w / 2, ink = '#3a2c2a'; g.strokeStyle = 'rgba(120,70,40,.35)'; g.lineWidth = 3; for (const x of [34, m + 34]) g.strokeRect(x, 34, m - 68, h - 68);
    const cx = m / 2, cy = h * 0.44, r = 150; g.lineWidth = 5; g.strokeStyle = ink; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); RING.forEach((k, i) => { const a = (i / 7) * TAU - PI / 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; g.beginPath(); g.arc(x, y, 38, 0, TAU); g.fillStyle = /** @type {any} */ (DISC)[k].hue; g.fill(); glyph(g, k, x, y, 46, '#ffffff', 2); }); mark(g, cx, cy, 90, ink); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(58,44,42,.5)'; g.fillRect(70, h - 150 + i * 24, m - 140 - (i === 3 ? 130 : (i * 37) % 30), 9); }
    const pic = m + 70; g.fillStyle = '#d9776a'; g.fillRect(pic, 70, 185, 250); g.fillStyle = '#4d78c4'; g.fillRect(pic + 185, 70, 185, 250); g.strokeStyle = '#fff'; g.lineWidth = 5; for (const x of [pic + 45, pic + 230]) g.strokeRect(x, 120, 95, 135); for (let i = 0; i < 11; i++) { g.fillStyle = 'rgba(58,44,42,.5)'; g.fillRect(pic, 355 + i * 24, 370 - (i % 5 === 4 ? 170 : (i * 53) % 40), 9); } });
  const BX = -0.6, BZ = -20.4, BR = -0.62, PW = 6.9, PH = 9.2, page = 'vec3 paper_ = texture2D(tB, vec2(U, vUv.y)).rgb; float gut = abs(U - .5)*2.; c.rgb = paper_*(.3 + .5*smoothstep(0., .22, gut))*vec3(1., .86, .7);'; B.at(BX, LOW, BZ, BR, 1, () => { B.put(box(PW * 2 + 0.9, 0.24, PH + 0.6, 0.08), '#7c2430', 0, 0.12, 0); for (const s of [-1, 1]) B.skin(12, 1, (u, v) => { const x = s > 0 ? u : 1 - u; return [(s > 0 ? u : u - 1) * PW, 0.24 + (v ? 0 : 1) * (0.55 + 0.5 * Math.sin(Math.min(1, x * 1.7) * PI) * (1 - x * 0.5)), PH / 2]; }, (u) => (Math.round(u * 12) % 2 ? '#cdb98f' : '#e9d9b4')); });
  const leaf = new THREE.PlaneGeometry(1, 1, 24, 6).translate(0.5, 0, 0).rotateX(-PI / 2), rise = 'float X = p.x, Hh = .8 + .5*sin(min(1., X*1.7)*3.1416)*(1. - X*.5);', uB = { tB: { value: spread } };
  const pages = new THREE.InstancedMesh(leaf, own(`float U = vId < .5 ? .5 + vUv.x*.5 : .5 - vUv.x*.5; ${page}`, { side: THREE.DoubleSide, uniforms: uB, vertex: `${rise} vec3 l = vec3(X*${PW}*(vId < .5 ? 1. : -1.), Hh + .02, p.z*${PH.toFixed(1)}); w = modelMatrix*vec4(l, 1.);` }), 2); for (let i = 0; i < 2; i++) pages.setMatrixAt(i, new THREE.Matrix4());
  const turning = new THREE.Mesh(leaf, own(`bool back_ = !gl_FrontFacing; float U = back_ ? .5 - vUv.x*.5 : .5 + vUv.x*.5; ${page} c.rgb *= .8 + .35*abs(vN.y); if (back_) c.rgb *= .92;`, { side: THREE.DoubleSide, uniforms: uB, vertex: `${rise} float a_ = 3.1416*smoothstep(.1, .72, max(uShow, 0.)), s_ = sin(a_), k_ = s_*1.25 + .001, e_ = X; float fx = (sin(a_) - sin(a_ - k_*e_))/k_, fy = (cos(a_ - k_*e_) - cos(a_))/k_; vec3 l = vec3(fx*${PW}, max(fy, 0.)*${PW} + mix(Hh, .8, s_) + .05, p.z*${PH.toFixed(1)}); l.z += s_*X*sin(p.z*3.)*.25; w = modelMatrix*vec4(l, 1.); n = normalize(vec3(-sin(a_ - k_*e_), cos(a_ - k_*e_), 0.));` }));
  for (const m of [pages, turning]) { m.position.set(BX, LOW, BZ); m.rotation.y = BR; m.frustumCulled = false; add(m); }

  // ---- things in play round the mat: dice, counters, two decks. The dice hop at a blow
  const die = pile().put(box(1.24, 1.24, 1.24, 0.24), '#fff6e4', 0, 0, 0), pip = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => die.ball(0.13, '#1c2550', x, y, z, { s: [Math.abs(x) > 0.6 ? 0.25 : 1, Math.abs(y) > 0.6 ? 0.25 : 1, Math.abs(z) > 0.6 ? 0.25 : 1], ao: 1 });
  const F = 0.622, q = 0.3; for (const s of [-1, 1]) for (const t of [-1, 1]) { pip(s * q, F, t * q); pip(F, s * q, t * q); pip(s * q, t * q, F); } pip(0, F, 0); pip(0, 0, F); pip(F, 0, 0); pip(-F, q, q); pip(-F, -q, -q); pip(q, -q, -F); pip(-q, q, -F);
  const DA = [[-1.2, -9.4, 0.3, 1, '#ffffff'], [0.5, -10.3, 1.0, 1.05, '#ff6a5a'], [-11.6, 5.6, 0.7, 1.1, '#5aa0ff'], [11.4, 3.4, 0.4, 1.15, '#ffc93a'], [11.9, 5.6, 1.2, 1.0, '#ffffff']], dice = die.many(DA.length, { rough: 0.25, env: 1.2, shadow: true, shade: 1, wear: 0.03 }); DA.forEach((a, i) => dice.setColorAt(i, C(String(a[4])))); add(dice);
  tick(() => { DA.forEach((a, i) => { const [x = 0, z = 0, r = 0, s = 1] = /** @type {number[]} */ (a); let up = 0, sp = 0; for (const h of live.uHits.value) { const u = (live.uNow.value - h.z - Math.hypot(x - h.x, z - h.y) * 0.03) * 1.9; if (u > 0 && u < 1 && !calm.matches) { up += h.w * 4 * u * (1 - u) * 0.9; sp += Math.sin(u * PI) * h.w * 0.5; } } d.position.set(x, LOW + 0.62 * s + up, z); d.rotation.set(sp, r + sp, 0); d.scale.setScalar(s); d.updateMatrix(); dice.setMatrixAt(i, d.matrix); }); dice.instanceMatrix.needsUpdate = true; });
  [[2.9, -9.5, 5], [4.3, -10.2, 3], [5.5, -9.4, 7], [6.7, -10.4, 2], [-10.9, 2.6, 4], [11.6, 0.6, 6]].forEach(([x = 0, z = 0, n = 1], j) => { for (let i = 0; i < n; i++) { const c = /** @type {any} */ (DISC)[RING[(i + j) % 7] ?? 'Infra'], ox = (noise(i * 3.3, j) - 0.5) * 0.14; P.drum(0.6, 0.6, 0.15, c.deep, x + ox, LOW + i * 0.17, z, { n: 28, top: c.hue }).drum(0.44, 0.44, 0.02, c.hue, x + ox, LOW + i * 0.17 + 0.15, z, { n: 24, top: c.light }); } });
  for (const [x = 0, z = 0, r = 0, n = 1] of [[-5.2, -9.9, 0.18, 20], [11.9, -3.2, -0.1, 14]]) for (let i = 0; i < n; i++) P.put(box(2.5, 0.05, 3.5, 0.02), i % 2 ? '#f6f1e4' : '#d9cfb8', x + (noise(i, x) - 0.5) * 0.09, LOW + 0.03 + i * 0.062, z, { ry: r + (noise(i * 2, z) - 0.5) * 0.05, top: i === n - 1 ? '#273a8c' : undefined });

  // ---- the room: a shelf on each side of a tall window, all of it far off and dim
  add(new THREE.Mesh(new THREE.CylinderGeometry(104, 104, 130, 56, 1, true, 0, TAU).translate(0, 18, 0), own('float a = atan(vW.x, -vW.z), s = abs(fract(a*30.) - .5); vec3 w = mix(vec3(.105, .045, .045), vec3(.14, .062, .055), smoothstep(.2, .24, s)); w += vec3(.05, .03, .012)*smoothstep(.16, .1, length(vec2(fract(a*30.) - .5, fract(vW.y*.16) - .5))); vec2 l = vec2(a - .33, (vW.y - 16.)*.012); w += vec3(.6, .3, .12)*exp(-dot(l, l)*9.)*.55; w += vec3(.3, .14, .08)*exp(-pow(abs(a + 1.0), 2.)*5.)*.3; w *= vW.y < -8. ? vec3(.45) : vec3(1.); c.rgb = w;', { side: THREE.BackSide, fog: false })));
  const rain = new THREE.Mesh(new THREE.PlaneGeometry(56, 43), own(RAIN, { fog: false })); rain.position.set(-6, 14, -86); add(rain);
  B.at(-6, 14, -85.4, 0, 1, () => { for (const x of [-28.5, 0, 28.5]) B.box(x ? 2.2 : 1.3, 46, 1.6, '#6b3d28', x, -23, 0, { top: '#8a5436' }); for (const y of [-23, -3.4, 21.5]) B.box(58, y === -3.4 ? 1.1 : 2.2, 1.7, '#6b3d28', 0, y, 0, { top: '#8a5436' }); B.box(64, 1.4, 5, '#7a4830', 0, -24, 1.6); for (const s of [-1, 1]) B.skin(26, 4, (u, v) => [s * (30 + u * 13), 27 - v * 54, 3 + Math.sin(u * 26) * (0.9 + v * 0.5)], (u) => (Math.sin(u * 26) > 0 ? '#7d2f36' : '#4c1a22'), { under: '#4c1a22' }); });
  const tones = ['#b8455a', '#e9b08a', '#4d78c4', '#273a8c', '#6d8f6a', '#f0e6d2', '#c98a3b', '#6b4f8f', '#d9776a']; for (const [sx = 0, sz = 0, t = 0] of [[-64, -58, 0.8], [52, -72, -0.62], [-86, -8, 1.45]]) B.at(sx, -24, sz, t, 1, () => { for (let k = 0; k < 6; k++) B.box(42, 1, 8, '#4a2a1c', 0, k * 12, 0); for (const e of [-21, 0, 21]) B.box(1.1, 61, 8, '#4a2a1c', e, 0, 0); B.box(43, 61, 0.6, '#25120c', 0, 0, -4); for (let k = 1; k < 5; k++) for (let x = -20; x < 19.4;) { const w = 1.2 + R() * 2, h = 7 + R() * 3.4; if (Math.abs(x + w / 2) > 1.4 && R() > 0.1) B.box(w * 0.93, h, 6, tones[Math.floor(R() * tones.length)] ?? '#fff', x + w / 2, k * 12 + 1, R() * 0.8, { rz: R() > 0.93 ? 0.12 : 0 }); x += w; } });
  add(B.mesh({ rough: 0.5, take: true, bounce: '#a05a34', bump: 0.02, shade: 0.42, side: THREE.DoubleSide }), P.mesh({ rough: 0.35, shadow: true, shade: 1 }), G.mesh({ rough: 0.12, env: 1.4, shade: 1 }));
  add(fans(seats, { tones: ['#d8433f', '#2f63c9', '#e9a227', '#1f9c86', '#f0e2c4', '#7a4bd0'], dim: 0.72, key: '#ffcf94', stick: '#ffd27a', gaps: 0.3 }), halos([...glowing, ...seats.filter((_, i) => i % 9 === 0).map((s) => [s[0], s[1] + 0.8, s[2], 1.4, '#ffffff', 9])], { k: 0.8, core: 0.15 }));
  add(shafts([{ a: [LX - 0.5, LY - 0.4, LZ + 0.6], b: [LX - 1.5, LOW, LZ + 4], w0: 9, w1: 16, c: '#c98a4a' }, { a: [-9, 26, -4], b: [-1, 0, -3], w0: 2.5, w1: 13, c: '#ffd9a4' }], { k: 0.13 }));
  add(burst({ kind: 0, color: '#ffe2bc', color2: '#b98f78', n: 12, size: 0.6, out: 2.2, up: 0.9, fall: 0.4, life: 1.7 }), burst({ kind: 1, color: '#ffd98a', color2: '#ffffff', n: 16, size: 0.07, out: 1.8, up: 1.6, fall: 0.5, life: 1.9 }));
}
