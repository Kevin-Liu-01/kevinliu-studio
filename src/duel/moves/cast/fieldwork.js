// Fieldwork: the page's own elements are picked, measured and rewritten where they stand. A box that snaps on and is dragged
// flat, two panes saving into one draft, the rod through a box model, and the last edit taken back.
import { text, box, line, win, typed, caret, ramp, check, chip } from '../ui.js';
import { plate, plane, fly, beside } from '../parts.js';
import { arrow, facets, hatch, BLUE, DEEP, SKY, ORANGE, CREAM } from '../../models/cast/fieldwork.js';
import { rbox, slab, poly, holed, cyl } from '../../models/kit.js';

const NIGHT = '#0d1424', GREEN = '#8ff0b4', TAU = Math.PI * 2;
/** The pointer as a thing: rim, two cut faces. Its tip is at its middle, so it lands where it points. */
function cursor(/** @type {any} */ x, s = 0.8) {
  const g = new x.THREE.Group(), q = new x.THREE.Group(); q.add(x.mesh(x.geo('rim', () => slab(poly(arrow(1, 0.07, 0.08)), 0.3, 0.04, 3, 8)), x.mat('#ffffff', { rough: 0.3, glow: 0.25 })), x.mesh(x.geo('cutL', () => facets(1, 0.14, -1).translate(0, 0, 0.152)), x.mat(SKY, { rough: 0.25, glow: 0.35 })), x.mesh(x.geo('cutR', () => facets(1, 0.14, 1).translate(0, 0, 0.152)), x.mat(BLUE, { rough: 0.25, glow: 0.3 })));
  q.position.y = -1; const lean = new x.THREE.Group(); lean.add(q); lean.rotation.z = 0.42; g.add(lean); g.scale.setScalar(s); return g;
}
/** A selection in the round: twelve edges and eight handles. `set(w, h, d)` sizes it, standing on y 0. */
function cage(/** @type {any} */ x) {
  const { THREE } = x, g = new THREE.Group(), bars = x.inst(x.geo('bar', () => new THREE.BoxGeometry(1, 1, 1)), x.mat(SKY, { rough: 0.4, glow: 0.95 }), 12), blue = x.inst(x.geo('grip', () => rbox(0.24, 0.24, 0.24, 0.05, 3)), x.mat(BLUE, { rough: 0.3, glow: 0.4 }), 8), white = x.inst(x.geo('gripw', () => rbox(0.17, 0.17, 0.26, 0.03, 2)), x.mat('#ffffff', { rough: 0.3, glow: 0.35 }), 8), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), p = x.V(), s = x.V(); g.add(bars, blue, white);
  return { g, set(/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ d, grip = 1) {
    let i = 0, n = 0; const T = 0.045;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { bars.setMatrixAt(i++, M.compose(p.set(0, h / 2 + (a * h) / 2, (b * d) / 2), Q, s.set(w, T, T))); bars.setMatrixAt(i++, M.compose(p.set((a * w) / 2, h / 2, (b * d) / 2), Q, s.set(T, h, T))); bars.setMatrixAt(i++, M.compose(p.set((a * w) / 2, h / 2 + (b * h) / 2, 0), Q, s.set(T, T, Math.max(0.001, d)))); }
    for (const a of [-1, 1]) for (const b of [0, 1]) for (const c of [-1, 1]) { const k = Math.max(0.001, typeof grip === 'number' ? grip : 1); M.compose(p.set((a * w) / 2, b * h, (c * d) / 2), Q, s.setScalar(k)); blue.setMatrixAt(n, M); white.setMatrixAt(n++, M); }
    for (const o of [bars, blue, white]) o.instanceMatrix.needsUpdate = true;
  } };
}
/** A name tag, as the editor hangs on what is selected. */
const tag = (/** @type {any} */ x, /** @type {string} */ s, w = 1.3, c = BLUE) => plate(x, `tag${s}`, [w, 0.34, 0.08], c, 420, (/** @type {any} */ g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); text(g, s, W / 2, H * 0.54, { size: 58, weight: 700, align: 'center', color: '#ffffff', max: W - 40 }); }, { glow: 0.55, r: 0.06 });
const click = (/** @type {any} */ x, /** @type {any} */ p, k = 1) => { x.spr({ p, tile: 'burst', c: '#ffffff', k: 1.5, s: [0.2 * k, 1.1 * k, 0.8 * k], life: 0.16, add: 0.4 }); for (let i = 0; i < x.some(6 * k); i++) x.spr({ p, v: x.sph(3 * k), tile: 'spark', c: x.pick([SKY, '#ffffff']), k: 1.7, s: [0.22, 0], life: 0.3, add: 0.4, long: 0.2 }); };

/** The draft: what the page shows, and the two files it is made of. */
function draft(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number} */ t) {
  const html = ramp(t, 0.12, 0.42), bg = ramp(t, 0.44, 0.62), round = ramp(t, 0.66, 0.86), saved = t > 0.92; win(g, W, H, { title: 'body › main › .trail-actions', dark: true });
  // the page: a hill at dusk, and the button on it
  const sky = g.createLinearGradient(0, 64, 0, 356); sky.addColorStop(0, '#41689c'); sky.addColorStop(1, '#e8b98a'); g.fillStyle = sky; g.fillRect(0, 64, W, 292); for (const [c, y, a, q] of /** @type {[string, number, number, number][]} */ ([['#4b6180', 236, 46, 1.4], ['#2f4a4c', 286, 34, 2.3], ['#1d3230', 330, 18, 3.6]])) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 356); for (let i = 0; i <= W; i += 24) g.lineTo(i, y - Math.sin((i / W) * TAU * q * 0.6 + q) * a - Math.sin((i / W) * TAU * q) * a * 0.4); g.lineTo(W, 356); g.fill(); }
  const w = 420 + html * 120, h = 124, l = W / 2 - w / 2, y = 148, r = 6 + round * 56; g.save(); g.beginPath(); g.roundRect(l, y, w, h, r); g.clip(); g.fillStyle = '#c4ccd8'; g.fillRect(l, y, w, h); g.fillStyle = ORANGE; g.fillRect(l, y, w * bg, h); if (bg > 0.9) { hatch(g, l, y, 46, h, '#ffdca8', 17, 5); hatch(g, l + w - 46, y, 46, h, '#ffdca8', 17, 5); } g.restore();
  text(g, 'Explore trail', l + 70, y + h / 2 + 2, { size: 52, weight: 800, color: '#1c291a' }); if (html > 0) line(g, [[l + w - 122, y + 62], [l + w - 122 + 62 * html, y + 62]], '#1c291a', 8); if (html > 0.9) line(g, [[l + w - 80, y + 42], [l + w - 58, y + 62], [l + w - 80, y + 82]], '#1c291a', 8);
  g.strokeStyle = SKY; g.lineWidth = 5; g.strokeRect(l - 12, y - 12, w + 24, h + 24); for (const [a, b] of [[l - 12, y - 12], [l + w + 12, y - 12], [l - 12, y + h + 12], [l + w + 12, y + h + 12]]) box(g, (a ?? 0) - 10, (b ?? 0) - 10, 20, 20, 3, '#ffffff', BLUE, 5); chip(g, 'button#view', l - 14, y - 40, { fill: BLUE, color: '#ffffff', size: 24, pad: 14 });
  // the two files, side by side
  for (const [i, name] of ['index.html', 'guide.css'].entries()) { const a = i * (W / 2); g.fillStyle = i ? '#0b1120' : NIGHT; g.fillRect(a, 356, W / 2, H - 356); g.fillStyle = '#1b2742'; g.fillRect(a, 356, W / 2, 56); text(g, name, a + 28, 385, { size: 28, weight: 700, color: '#ffffff' }); g.fillStyle = i ? ORANGE : SKY; g.fillRect(a, 406, 190, 6); if (saved) check(g, a + W / 2 - 40, 384, 17, { k: ramp(t, 0.92, 1.1) }); }
  g.fillStyle = '#26365f'; g.fillRect(W / 2 - 2, 356, 4, H - 356); if (html < 1) { g.fillStyle = '#22335e'; g.fillRect(0, 474, W / 2 - 2, 52); } else if (!saved) { g.fillStyle = '#3a2c25'; g.fillRect(W / 2 + 2, bg < 1 ? 474 : 526, W / 2, 52); }
  const M = { size: 31, mono: true }; text(g, '<main>', 28, 448, { ...M, color: '#7f93bd' }); const s = typed('<a id="view">trail →</a>', t - 0.08, 74); text(g, s, 28, 500, { ...M, color: '#a9d4ff', max: W / 2 - 50 }); if (s.length < 24) caret(g, 28 + s.length * 18.7, 500, t); text(g, '</main>', 28, 552, { ...M, color: '#7f93bd' });
  text(g, '#view {', W / 2 + 28, 448, { ...M, color: '#ff9fc4' }); text(g, typed('background: #ff9245;', t - 0.4, 90), W / 2 + 28, 500, { ...M, color: '#ffb27a', max: W / 2 - 50 }); text(g, typed('radius: 28px;', t - 0.64, 80), W / 2 + 28, 552, { ...M, color: GREEN }); text(g, '}', W / 2 + 28, 604, { ...M, color: '#ff9fc4' });
}

/** @type {Record<string, any>} */
export const shaders = {
  // what a marquee fills with: faint blue, lines running up it, brighter at its edge
  fill: { transparent: true, depthWrite: false, side: 2, uniforms: { uTime: { value: 0 }, uA: { value: 0 }, uC: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'uniform float uTime, uA; uniform vec3 uC; varying vec2 vUv; void main(){ vec2 e = min(vUv, 1. - vUv); float b = smoothstep(.05, 0., min(e.x, e.y)), s = smoothstep(.44, .5, abs(fract((vUv.x + vUv.y)*7. - uTime*1.6) - .5)); gl_FragColor = vec4(uC*(1. + b*.5), uA*(.16 + s*.2 + b*.5)); }' },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // press, drag, let go: the box snaps on and its handles lock. Then the top edge is dragged up, and slammed flat
  async 'box-select'(x) {
    const { THREE, V } = x, { P, yaw } = plane(x), w = Math.max(1.7, x.foeSize.x + 0.35), h = x.foeSize.y + 0.25, d = 1.7, c = cage(x), hand = cursor(x, 0.86), sh = x.shader('fill'), sheet = x.mesh(x.geo('unit', () => new THREE.PlaneGeometry(1, 1)), sh), name = tag(x, 'fighter', 1.0), size = tag(x, `${Math.round(w * 100)} × ${Math.round(h * 100)}`, 1.15), foe = x.A.sides[x.to].pose, z = d / 2 + 0.12, m = new THREE.Group(), guides = [0, 1].map((i) => { const q = x.mesh(x.geo('bar', () => new THREE.BoxGeometry(1, 1, 1)), x.lit('#6ff0ff', 1.3)); q.visible = false; q.userData.up = i; m.add(q); return q; });
    m.position.copy(x.ground); m.rotation.y = yaw; sh.uniforms.uC.value = new THREE.Color(BLUE); sh.uniforms.uA.value = 1; hand.rotation.y = yaw; c.g.visible = sheet.visible = name.visible = size.visible = false; sheet.renderOrder = 7; m.add(c.g, sheet, name, size); const spot = (/** @type {number} */ u, /** @type {number} */ v, e = z) => P(u, v, e);
    const label = (/** @type {number} */ H, /** @type {number} */ W) => { name.position.set(-W / 2 + 0.5, H + 0.3, z - 0.1); size.position.set(0, Math.max(0.22, -0.02), z + 0.14); };
    x.see('foe', 360); x.add(hand); x.release();
    try {
      await x.prop(m, async () => {
        const a = x.from(0.95, 0.9), b = spot(-w / 2, h + 0.05), y0 = hand.scale.x; await x.tween(330, (/** @type {number} */ k) => { hand.position.lerpVectors(a, b, k); hand.position.y += Math.sin(k * Math.PI) * 0.7; hand.scale.setScalar(y0 * (0.4 + k * 0.6)); hand.rotation.z = (1 - k) * 1.2; if (Math.random() < 0.6) x.spr({ p: hand.position, tile: 'spark', c: SKY, k: 1.5, s: [0.3, 0], life: 0.3, add: 0.5 }); }, x.ease.out);
        await x.tween(60, (/** @type {number} */ k) => hand.scale.setScalar(y0 * (1 - k * 0.18))); click(x, b); sheet.visible = true;
        await x.tween(270, (/** @type {number} */ k) => { const q = Math.max(0.02, k); sheet.scale.set(w * q, h * q, 1); sheet.position.set(-w / 2 + (w * q) / 2, h - (h * q) / 2, z); hand.position.copy(spot(-w / 2 + w * q, h * (1 - q) + 0.02)); sh.uniforms.uTime.value = x.time(); }, x.ease.inOut);
        hand.scale.setScalar(y0); c.g.visible = name.visible = size.visible = true; label(h, w); click(x, spot(w / 2, 0.1)); x.shake(0.06); x.ring(x.ground, SKY, { r: 2.6, ms: 320 }); for (const g of guides) g.visible = true;
        await x.tween(170, (/** @type {number} */ k) => { c.set(w * (1.3 - k * 0.3), h * (1.18 - k * 0.18), d * k, 0.4 + k * 0.6); sh.uniforms.uA.value = 1 - k * 0.35; name.scale.setScalar(Math.max(0.01, k)); size.scale.setScalar(Math.max(0.01, k)); guides.forEach((g) => (g.userData.up ? (g.scale.set(0.02, 7 * k, 0.02), g.position.set(-w / 2, h / 2, z)) : (g.scale.set(12 * k, 0.02, 0.02), g.position.set(0, h, z)))); sh.uniforms.uTime.value = x.time(); }, x.ease.back);
        for (const g of guides) g.visible = false;
        const hold = (/** @type {number} */ W, /** @type {number} */ H) => { c.set(W, H, d, 1); sheet.scale.set(W, H, 1); sheet.position.set(0, H / 2, z); label(H, W); hand.position.copy(spot(0.05, H + 0.02, z)); sh.uniforms.uTime.value = x.time(); if (!x.miss) { foe.scale.set(W / w, H / h, 1); own = H / h; } };
        let own = 1; const spring = (/** @type {number} */ k) => { if (foe.scale.y === own) { foe.scale.lerp(V(1, 1, 1), k); own = foe.scale.y; } };
        const p0 = hand.position.clone(); await x.tween(120, (/** @type {number} */ k) => { hand.position.lerpVectors(p0, spot(0.05, h + 0.02, z), k); }, x.ease.inOut); hand.scale.setScalar(y0 * 0.84); click(x, hand.position, 0.7);
        await x.tween(230, (/** @type {number} */ k) => hold(w * (1 - k * 0.26), h * (1 + k * 0.34)), x.ease.out); await x.wait(50);
        await x.tween(110, (/** @type {number} */ k) => hold(w * (0.74 + k * 0.72), h * (1.34 - k * 1.1)), x.ease.in);
        const at = P(0, 0.45, 0.3); x.shock(at, SKY, { r: 2.6 }); x.ring(x.ground, BLUE, { r: 3.8 }); x.dust(x.ground, 18, 1.7); x.light(at, SKY, 16); x.shake(0.2); for (let i = 0; i < 8; i++) x.block({ p: P((i % 2 ? 1 : -1) * w * 0.7, 0.2 + (i > 3 ? 0.4 : 0), (i % 4) * 0.3), v: V(x.rnd(-4, 4), x.rnd(3, 7), x.rnd(-2, 4)), c: i % 2 ? '#ffffff' : BLUE, s: V(0.2, 0.2, 0.2), life: 1 }); x.hit(0, 1);
        const W = w * 1.46, H = h * 0.24; await x.tween(110, (/** @type {number} */ k) => { c.set(W, H * (1 + k * 0.25), d, 1); sh.uniforms.uA.value = 0.65 * (1 - k); spring(k * 0.3); }, x.ease.out); await x.tween(260, (/** @type {number} */ k) => { c.set(W * (1 - k * 0.999), H * 1.25 * (1 - k * 0.999), d * (1 - k * 0.999), 1 - k); name.scale.setScalar(1.001 - k); size.scale.setScalar(1.001 - k); hand.position.copy(spot(0.05 + k * 1.1, H + k * 1.8, z)); hand.scale.setScalar(y0 * (1.001 - k)); spring(k); }, x.ease.in);
      });
    } finally { x.drop(hand); if (!x.landed()) foe.scale.setScalar(1); }
  },
  // both files typed into at once, the button changing over them; each saved line lands as a patch, stuck on crosswise
  async 'live-patch'(x) {
    const s = x.screen({ at: x.mid(0.5, 2.3), w: 4.1, px: [960, 660], body: '#26365f', draw: draft }); x.see('show', 280); s.open(200); x.release(0.3); await x.wait(1010); x.see('foe', 320); s.aside(280);
    const { P, yaw } = plane(x), N = Math.max(1, x.hits), LINE = /** @type {[string, string, string, string][]} */ ([['+ <a id="view">', '#123a66', SKY, '#dff0ff'], ['+ #ff9245;', '#6a3110', ORANGE, '#fff0dc']]), all = LINE.map(([t, bg, edge, ink], i) => plate(x, `patch${i}`, [2.15, 0.56, 0.12], edge, 640, (/** @type {any} */ g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = edge; g.fillRect(0, 0, 22, H); hatch(g, W - 60, 0, 60, H, edge, 22, 7); text(g, t, 48, H * 0.53, { size: 62, weight: 700, mono: true, color: ink, max: W - 130 }); }, { glow: 0.6, r: 0.07, both: true })), lean = [0.2, -0.17];
    all.forEach((m) => { m.scale.setScalar(0.001); x.add(m); });
    try {
      for (let i = 0; i < N; i++) {
        const m = all[i % 2], tone = i % 2 ? ORANGE : SKY, far = s.point(i % 2 ? 720 : 240, 500), end = P((i % 2 ? 1 : -1) * 0.12, i % 2 ? 0.78 : 1.5, 0.95 + (i % 2) * 0.12); m.rotation.set(0, yaw, lean[i % 2]);
        const up = far.clone().lerp(end, 0.25).add(x.V(0, 1.1, 0)); await fly(x, m, far, up, { ms: 170, arc: 0.2, spin: [0, 0, 1.4], s0: 0.25, s1: 1.15, e: x.ease.out }); await fly(x, m, up, end, { ms: 150, arc: 0, spin: [2.2, 0, 0], s0: 1.15, s1: 1, e: x.ease.in, trail: tone });
        const last = i === N - 1; x.spr({ p: end, tile: 'burst', c: tone, k: 1.4, s: [0.6, 2.6, 1.7], life: 0.18 }); x.shock(end, tone, { r: last ? 2.4 : 1.6, ms: 260 }); x.ring(x.ground, tone, { r: last ? 3.6 : 2.4 }); x.shake(last ? 0.16 : 0.08); if (last) x.light(end, ORANGE, 16);
        for (let j = 0; j < x.some(last ? 14 : 8); j++) x.block({ p: end, v: x.sph(5).setY(x.rnd(1, 6)), c: x.pick([tone, NIGHT, GREEN, '#ffffff']), s: x.V(x.rnd(0.12, 0.34), 0.09, 0.05), life: 0.9 }); x.hit(i, N); if (!x.miss) x.A.flash(x.to, tone, 0.75, 420);
        await x.tween(110, (/** @type {number} */ k) => m.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.16));
      }
      s.close(); await x.wait(260); await x.tween(220, (/** @type {number} */ k) => all.forEach((m, i) => { m.position.y -= 0.02 + k * 0.05; m.rotation.x = k * 1.3; m.rotation.z = (lean[i] ?? 0) + k * (i ? -0.7 : 0.7); m.scale.setScalar(1.001 - k); }), x.ease.in);
    } finally { all.forEach((m) => x.drop(m)); }
  },
  // the loupe crosses the foe and its box model stands out from it: margin, border, padding, content. The rod goes through all four
  async inspect(x) {
    const { THREE } = x, { P, yaw } = plane(x), mine = x.side === 'player', turn = yaw + (mine ? -0.5 : 0.62), back = x.dir.clone().multiplyScalar(-1), NAMES = /** @type {[string, string, number, number][]} */ ([['margin 24', '#ff9b45', 3.1, 2.5], ['border 2', '#ffd34f', 2.6, 2.05], ['padding 23', '#58d68a', 2.3, 1.78], ['content', SKY, 1.7, 1.25]]), rings = NAMES.map(([t, c, w, h], i) => {
      const g = new THREE.Group(), pic = x.pic(`hatch${i}`, 64, 64, (/** @type {any} */ q) => { q.fillStyle = c; q.fillRect(0, 0, 64, 64); if (i !== 1) { q.strokeStyle = '#ffffff'; q.globalAlpha = 0.6; q.lineWidth = 9; for (const e of [-32, 0, 32, 64, 96]) { q.beginPath(); q.moveTo(e - 32, 64 + 16); q.lineTo(e + 48, 0); q.stroke(); } } }); pic.wrapS = pic.wrapT = THREE.RepeatWrapping; pic.repeat.set(2.5, 2.5); const thick = [0.3, 0.12, 0.26, 0.1][i] ?? 0.2, cut = (/** @type {number} */ a, /** @type {number} */ b, r = 0.1) => [[-a / 2, -b / 2, r], [a / 2, -b / 2, r], [a / 2, b / 2, r], [-a / 2, b / 2, r]];
      g.add(x.mesh(x.geo(`ring${i}`, () => slab(holed(poly(cut(w, h, 0.14)), poly(cut(w - thick * 2, h - thick * 2, 0.08), THREE.Path)), 0.09, 0.02, 2, 6)), x.mat('#ffffff', { map: pic, emissive: '#ffffff', emissiveMap: pic, emissiveIntensity: 0.32, rough: 0.5 }))); const l = tag(x, t, 0.9, i === 1 ? '#a8780a' : i === 0 ? '#c2560c' : i === 2 ? '#1c8a4c' : DEEP); l.scale.setScalar(0.82); l.position.set(-w / 2 + 0.46, h / 2 + 0.02, 0.12); g.add(l); g.position.copy(x.ground).addScaledVector(back, 2.35 - i * 0.5).setY(1.38); g.rotation.y = turn; g.scale.setScalar(0.001); return g; });
    const loupe = new THREE.Group(), glass = x.mesh(x.geo('glass', () => new THREE.CircleGeometry(0.62, 48)), x.shader('fill')); loupe.add(glass, x.mesh(x.geo('rimb', () => new THREE.TorusGeometry(0.66, 0.085, 14, 52)), x.mat('#e9b64c', { metal: 0.8, rough: 0.25, glow: 0.12 })), x.mesh(x.geo('grip2', () => cyl(0.09, 0.8, 20, 0.07).translate(0, -1.14, 0).rotateZ(0.75)), x.mat('#5b3a20', { rough: 0.4 }))); const u = glass.material.uniforms; u.uC.value = new THREE.Color(SKY); u.uA.value = 1; loupe.rotation.y = yaw; glass.renderOrder = 7;
    const rod = new THREE.Group(), bands = x.pic('bands', 32, 256, (/** @type {any} */ q) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffffff' : BLUE; q.fillRect(0, i * 32, 32, 32); } }); rod.add(x.mesh(x.geo('rod', () => cyl(0.06, 2.1, 18).rotateX(Math.PI / 2)), x.mat('#ffffff', { map: bands, emissive: '#ffffff', emissiveMap: bands, emissiveIntensity: 0.25, rough: 0.4 })), x.mesh(x.geo('point', () => cyl(0.07, 0.42, 18, 0.004).rotateX(Math.PI / 2).translate(0, 0, 1.25)), x.mat('#dfe7f2', { metal: 0.7, rough: 0.25, glow: 0.2 }))); rod.visible = false;
    x.see('foe', 260); for (const o of [...rings, loupe, rod]) x.add(o);
    try {
      const a = P(mine ? -1.5 : 1.5, 1.9, 1.1), b = P(mine ? 0.75 : -0.75, 1.15, 1.05); await x.tween(150, (/** @type {number} */ k) => { loupe.position.copy(a); loupe.scale.setScalar(Math.max(0.01, k)); u.uTime.value = x.time(); }, x.ease.back);
      let shown = 0; await x.tween(330, (/** @type {number} */ k) => { loupe.position.lerpVectors(a, b, k); loupe.position.y += Math.sin(k * Math.PI) * -0.35; u.uTime.value = x.time(); while (shown < 4 && k > 0.12 + shown * 0.2) { const r = rings[3 - shown], home = r.position.clone(), from = x.ground.clone().setY(1.2); shown++; x.tween(200, (/** @type {number} */ q) => { r.scale.setScalar(Math.max(0.01, q)); r.position.lerpVectors(from, home, Math.min(1, q)); }, x.ease.back); x.ring(x.ground, NAMES[4 - shown]?.[1] ?? SKY, { r: 1.4 + shown * 0.35, ms: 260 }); } }, x.ease.inOut);
      x.tween(160, (/** @type {number} */ k) => loupe.scale.setScalar(Math.max(0.001, 1 - k)), x.ease.in); x.release(0.8); const p0 = x.from(0.62, 0.8), p1 = x.at(0.5, 0.35), v = p1.clone().sub(p0), L = v.length(); rod.position.copy(p0); rod.lookAt(p1); rod.visible = true; let past = 0;
      await x.tween(230, (/** @type {number} */ k) => { rod.position.copy(p0).addScaledVector(v, k * 0.86); rod.rotateZ(0.5); const tip = k * 0.86 * L + 1.2; x.spr({ p: rod.position, tile: 'spark', c: '#ffffff', k: 1.5, s: [0.4, 0], life: 0.22, add: 0.5 }); while (past < 4 && tip > L + 0.35 - (2.35 - past * 0.5)) { const r = rings[past], c = NAMES[past]?.[1] ?? SKY; x.shock(r.position, c, { r: 0.9, ms: 180 }); for (let j = 0; j < x.some(4); j++) x.spr({ p: r.position, v: x.sph(4), tile: 'pixel', c, k: 1.5, s: [0.22, 0], life: 0.35, add: 0.3 }); past++; x.tween(260, (/** @type {number} */ q) => { r.scale.setScalar(Math.max(0.001, q < 0.3 ? 1 + q : 1.3 - ((q - 0.3) / 0.7) * 1.3)); r.rotation.z = q * 0.5 * (past % 2 ? 1 : -1); }, x.ease.linear); } }, x.ease.in);
      const at = x.at(0.5, 0.4); x.spr({ p: at, tile: 'burst', c: '#ffffff', k: 1.5, s: [0.6, 2.4, 1.6], life: 0.16 }); x.shock(at, SKY, { r: 2.1, ms: 260 }); x.ring(x.ground, SKY, { r: 3.2 }); x.sparks(at, 18, 1.1); x.shake(0.14); x.hit(0, 1);
      const q0 = rod.position.clone(), fall = x.right.clone().multiplyScalar(mine ? 1.1 : -1.1); await x.tween(340, (/** @type {number} */ k) => { rod.position.copy(q0).addScaledVector(back, k * 1.3).addScaledVector(fall, k); rod.position.y += Math.sin(k * Math.PI) * 1.1 - k * 0.6; rod.rotateX(0.26); rod.scale.setScalar(k > 0.6 ? Math.max(0.001, 1 - (k - 0.6) / 0.4) : 1); }, x.ease.linear);
    } finally { for (const o of [...rings, loupe, rod]) x.drop(o); }
  },
  // the history climbs back up: the blow it took plays in reverse, every chip goes back where it came from
  async undo(x) {
    const { THREE, V } = x, { P } = plane(x, x.side), mid = P(0, 1.2, 0), me = x.A.sides[x.side], at = beside(x, 1.8, 1.78, 0.3), EDITS = ['Move card', 'Set color', 'Resize box', 'Take damage', 'Lose 60 HP'], RUN = 1180;
    const s = x.screen({ at: at.at, w: 2.05, px: [640, 620], body: SKY, draw(/** @type {any} */ g, W, H, t) {
      win(g, W, H, { title: 'History', dark: true }); const k = Math.min(1, Math.max(0, (t - 0.2) / (RUN / 1000))), now = 5 - k * 3;
      EDITS.forEach((e, i) => { const y = 122 + i * 82, gone = i >= now, on = !gone && i + 1 > now - 0.001 && i + 1 <= now + 1; box(g, 26, y - 34, W - 52, 68, 14, on ? '#24408a' : gone ? '#1a1f2e' : '#16203a'); text(g, e, 92, y + 2, { size: 38, weight: 700, color: gone ? '#66718a' : '#ffffff', max: W - 160 }); if (gone) line(g, [[88, y + 2], [88 + 250 * Math.min(1, (i - now) * 3 + 0.2), y + 2]], '#ff7b6e', 6); box(g, 46, y - 12, 26, 26, 13, gone ? '#3a4358' : SKY); });
      box(g, 26, 530, W - 52, 66, 16, BLUE); g.save(); g.translate(86, 564); g.rotate(-t * 7); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 18, 0.5, 5.4); g.stroke(); g.restore(); text(g, k < 1 ? 'Undoing' : 'Undone', 130, 565, { size: 40, weight: 800, color: '#ffffff' });
    } });
    // the arrow that runs backwards round it
    const turn = new THREE.Group(), blue = x.lit(SKY, 1.2), pale = x.lit(CREAM, 1.05), arc = (/** @type {string} */ k, /** @type {number} */ r, /** @type {any} */ m) => { const g = new THREE.Group(); g.add(x.mesh(x.geo(`arc${k}`, () => new THREE.TorusGeometry(r, 0.075, 10, 60, TAU * 0.4).rotateX(Math.PI / 2)), m)); const q = x.mesh(x.geo('head', () => new THREE.ConeGeometry(0.22, 0.46, 22)), m); q.position.set(r, 0, 0); q.rotation.x = -Math.PI / 2; g.add(q); return g; }; for (const i of [0, 1]) { const q = arc('a', 1.4, i ? pale : blue); q.rotation.y = i * Math.PI; turn.add(q); } turn.position.copy(x.home).setY(1.0); turn.rotation.z = 0.1; turn.scale.setScalar(0.001);
    // chips of it, lying about; each goes home along the arc it flew out on
    const TONES = [ORANGE, BLUE, '#ffffff', SKY], N = x.some(6) + 2, chips = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), sets = TONES.map((c) => { const o = x.inst(x.geo('chip', () => rbox(0.22, 0.16, 0.12, 0.03, 1)), x.mat(c, { rough: 0.35, glow: 0.12 }), N); chips.add(o); return { o, list: Array.from({ length: N }, () => { const q = x.rnd(0, TAU), r = x.rnd(1.3, 2.7); return { to: mid.clone().add(V(x.rnd(-0.5, 0.5), x.rnd(-0.7, 0.8), x.rnd(-0.3, 0.3))), from: V(x.home.x + Math.cos(q) * r, 0.08, x.home.z + Math.sin(q) * r), up: x.rnd(0.8, 2), t0: x.rnd(0, 0.45), r: V(x.rnd(-7, 7), x.rnd(-7, 7), x.rnd(-7, 7)) }; }) }; });
    const p = V(), z = V(), set = (/** @type {number} */ k, show = 1) => { for (const { o, list } of sets) { list.forEach((c, i) => { const q = Math.min(1, Math.max(0, (k - c.t0) / 0.55)), e = q * q; p.lerpVectors(c.from, c.to, e); p.y += Math.sin(e * Math.PI) * c.up; Q.setFromEuler(E.set(c.r.x * (1 - e), c.r.y * (1 - e), c.r.z * (1 - e))); o.setMatrixAt(i, M.compose(p, Q, z.setScalar(q >= 1 ? 0.001 : Math.max(0.001, show)))); }); o.instanceMatrix.needsUpdate = true; } }; set(0, 0.001);
    x.see('me', 240); s.open(200); x.A.release(x.side, 0); x.add(turn);
    try {
      await x.prop(chips, async () => {
        await x.tween(200, (/** @type {number} */ k) => { me.a.hurt = k; set(0, k); turn.scale.setScalar(Math.max(0.001, k)); }, x.ease.out); const pose = me.pose; x.A.flash(x.side, SKY, 0.6, 260);
        await x.tween(RUN, (/** @type {number} */ k) => { set(k); turn.rotation.y = k * k * 9 + k * 3; turn.position.y = 0.3 + k * 0.8; const e = 1 - k; me.a.hurt = e * e * 0.9; pose.position.copy(x.dir).multiplyScalar(-0.5 * e * k * 3); pose.rotation.y = Math.sin(k * Math.PI * 6) * 0.1 * e; if (Math.random() < 0.55) { const q = x.rnd(0, TAU); x.spr({ p: V(x.home.x + Math.cos(q) * 1.6, turn.position.y, x.home.z + Math.sin(q) * 1.6), v: V(-Math.cos(q) * 1.5, 0.6, -Math.sin(q) * 1.5), tile: 'spark', c: x.pick([SKY, CREAM, '#8fffc0']), k: 1.5, s: [0.3, 0], life: 0.4, add: 0.4, long: 0.15 }); } }, x.ease.inOut);
        me.a.hurt = 0; pose.position.set(0, 0, 0); pose.rotation.set(0, 0, 0); chips.visible = false; x.A.flash(x.side, '#ffffff', 0.7, 260); x.ring(x.ground.clone().copy(x.home), '#7dffb8', { r: 3 }); x.shock(mid, '#7dffb8', { r: 1.9, ms: 280 }); for (let i = 0; i < x.some(16); i++) x.spr({ p: mid.clone().add(x.sph(0.9)), v: V(0, x.rnd(0.8, 2.4), 0), tile: 'star', c: x.pick(['#7dffb8', SKY, '#ffffff']), k: 1.5, s: [0.34, 0], life: x.rnd(0.4, 0.8), add: 0.4 }); x.A.bob(x.side, true);
        await x.tween(240, (/** @type {number} */ k) => { turn.rotation.y = 12 + k * 1.2; turn.position.y = 1.1 + k * 0.9; turn.scale.set(1 + k * 0.4, 1, 1 + k * 0.4).multiplyScalar(1.001 - k); }, x.ease.out); await s.close(180);
      });
    } finally { x.drop(turn); for (const { o } of sets) o.dispose(); me.a.hurt = 0; }
  },
};
