// Mailroom: rules that sort mail as it lands, five questions an AI asks, plain words turned into a search, and Undo.
import { text, box, win, typed, caret, check, chip, ramp, line, INK, DIM, LINE } from '../ui.js';
import { plate } from '../parts.js';
import { rbox, fuse } from '../../models/kit.js';

const envelope = (/** @type {any} */ x) => x.geo('env', () => { const { THREE } = x, s = new THREE.Shape(); s.moveTo(-0.32, -0.21); s.lineTo(0.32, -0.21); s.lineTo(0.32, 0.21); s.lineTo(-0.32, 0.21); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); });
const paper = (/** @type {any} */ x, /** @type {string} */ tag) => x.mat('#ffffff', { map: null, rough: 0.6, glow: 0.12, name: tag });
/** One letter with its flap drawn on and a label's colour along the edge. */
function letter(/** @type {any} */ x, /** @type {string} */ color) {
  const g = new x.THREE.Group(), flap = x.pic(`flap${color}`, 128, 84, (/** @type {any} */ c) => { c.fillStyle = '#fdfdfb'; c.fillRect(0, 0, 128, 84); c.strokeStyle = '#c9ced8'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 2); c.lineTo(64, 48); c.lineTo(128, 2); c.stroke(); c.fillStyle = color; c.fillRect(0, 66, 128, 18); });
  g.add(x.mesh(envelope(x), paper(x, 'env'))); const f = x.mesh(x.geo('face', () => new x.THREE.PlaneGeometry(0.64, 0.42)), x.mat('#ffffff', { map: flap, rough: 0.6 })); f.position.z = 0.055; const b = f.clone(); b.position.z = -0.02; b.rotation.y = Math.PI; g.add(f, b);
  return g;
}

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // three rules on a screen; each fires, and its label's letters shoot off the row that sorted them
  async rules(x) {
    const rows = [['from: github', 'Code', '#4d8dff'], ['has: invoice', 'Money', '#1fcf8f'], ['list: any', 'Later', '#ff8a1f']];
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.9, px: [960, 560], draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'Rules' });
      rows.forEach(([q, l, c], i) => { const k = ramp(t, 0.22 + i * 0.2, 0.4 + i * 0.2), y = r.y + 66 + i * 132; box(g, r.x, y - 54, r.w, 112, 20, k > 0.5 ? '#f1faf6' : '#f6f8fb', k > 0.5 ? c : LINE, 4); text(g, q, r.x + 30, y, { size: 42, mono: true }); line(g, [[r.x + 470, y], [r.x + 470 + 120 * k, y]], c, 7); if (k > 0.4) chip(g, l, r.x + 620, y, { fill: c, color: '#fff', size: 34 }); if (k > 0.9) check(g, r.x + r.w - 46, y, 24); });
    } });
    x.see('show', 300); s.open(200); x.release(); await x.wait(520);
    const n = 6; await Promise.all(Array.from({ length: n }, async (_, i) => {
      await x.wait(i * 90); if (i === 2) { s.close(160); x.see('foe', 360); } const row = i % 3, c = rows[row][2], a = s.point(690, 154 + row * 132), b = x.at(0.35 + (i % 3) * 0.16, 0.3);
      await x.prop(letter(x, c), async (m) => { const spin = x.rnd(4, 8); await x.tween(330, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * (0.7 + (i % 2) * 0.5); m.rotation.set((1 - k) * spin, (1 - k) * spin * 0.7, 0); m.scale.setScalar(0.5 + k * 0.9); x.spr({ p: m.position, tile: 'glow', c, k: 1.2, s: [0.4, 0], life: 0.22, add: 0.4 }); }, x.ease.in); });
      x.spr({ p: b, tile: 'burst', c, k: 1.2, s: [0.3, 1.3, 0.8], life: 0.16 }); for (let j = 0; j < x.some(3); j++) x.block({ p: b, v: x.sph(4).setY(x.rnd(2, 5)), c: x.pick(['#ffffff', c]), s: x.V(0.3, 0.2, 0.02), life: 0.9 });
      x.hit(i, n);
    }));
  },
  // the message in the middle, five questions round it; every yes throws a stamp
  async 'five-questions'(x) {
    const ask = ['Needs action?', 'From a person?', 'Has a date?', 'About money?', 'Can it wait?'], n = Math.max(2, x.hits);
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.6, px: [900, 640], draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'Re: Friday?', tone: '#7b4fe0' });
      ask.forEach((q, i) => { const y = r.y + 46 + i * 100, k = ramp(t, 0.15 + i * 0.13, 0.32 + i * 0.13); text(g, q, r.x + 6, y, { size: 42, weight: 700 }); box(g, r.x + 430, y - 17, 270, 34, 17, LINE); box(g, r.x + 430, y - 17, Math.max(34, 270 * k * [0.94, 0.88, 0.7, 0.36, 0.82][i]), 34, 17, '#9a6bff'); if (k > 0.8) check(g, r.x + 770, y, 27, { color: i === 3 ? '#b7bfce' : '#7b4fe0' }); });
    } });
    x.see('show', 300); s.open(200); x.release(); await x.wait(700); x.see('foe', 340); await s.aside();
    const disc = x.geo('stamp', () => new x.THREE.CylinderGeometry(0.34, 0.34, 0.1, 32).rotateX(Math.PI / 2)), top = x.pic('yes', 128, 128, (/** @type {any} */ c) => { c.fillStyle = '#7b4fe0'; c.fillRect(0, 0, 128, 128); check(c, 64, 64, 46, { color: '#9a6bff' }); });
    for (let i = 0; i < n; i++) {
      const a = s.point(820, 134 + (i % 5) * 100), b = x.at(0.3 + (i % 3) * 0.2, 0.35), m = new x.THREE.Group(); m.add(x.mesh(disc, x.mat('#6a3fd0', { glow: 0.3 }))); const f = x.mesh(x.geo('stampf', () => new x.THREE.CircleGeometry(0.33, 32)), x.mat('#ffffff', { map: top })); f.position.z = 0.052; m.add(f);
      await x.prop(m, async () => { await x.tween(200, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.lookAt(x.A.anchor(x.side, 0.8, 3)); m.scale.setScalar(0.6 + k * 1.1); }, x.ease.in); x.ring(x.ground, x.d.hue, { r: 2.2, ms: 320 }); x.shock(b, x.d.glow, { r: 1.1, ms: 220 }); x.sparks(b, 8); x.hit(i, n); await x.wait(70); });
    }
    s.close();
  },
  // plain words are typed, become an exact search, and the search bar comes down on the foe
  async 'ask-in-plain-words'(x) {
    const ask = "who hasn't replied to me", got = 'from:me -in:replied older_than:3d';
    const s = x.screen({ at: x.mid(0.5, 2.5), w: 4.4, px: [1024, 400], body: '#1fcf8f', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); const q = typed(ask, t - 0.12, 60); box(g, 28, 34, W - 56, 140, 70, '#f3f6fa', INK, 5); g.save(); line(g, [[118, 122], [98, 102]], INK, 9); g.beginPath(); g.arc(84, 90, 24, 0, 7); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.restore(); const w = text(g, q, 146, 106, { size: 56, weight: 700 }); caret(g, 146 + w, 104, t, { h: 62 });
      const k = ramp(t, 0.56, 0.72); if (k > 0) { g.globalAlpha = k; box(g, 28, 214, W - 56, 148, 26, '#0f3d2d'); text(g, 'Gmail search', 58, 250, { size: 28, color: '#8fe8c5', weight: 700 }); text(g, got, 58, 314, { size: 46, mono: true, color: '#fff', max: W - 116 }); }
    } });
    x.see('show', 300); s.open(180); x.release(0.2); await x.wait(820); x.see('foe', 330);
    const b = x.at(0.9, 0.2); await s.move({ at: b.clone().add(x.V(0, 2.2, 0)), scale: 0.72 }, 210); await s.move({ at: x.at(0.4, 0.3), spin: x.side === 'player' ? -0.16 : 0.16 }, 120, x.ease.in);
    x.dust(x.ground, 16, 1.4); for (let i = 0; i < x.some(18); i++) x.spr({ p: x.at(0.5), v: x.sph(5).setY(x.rnd(2, 7)), tile: x.pick(['0', '1', 'plus']), c: x.pick([x.d.hue, x.d.light, '#ffffff']), k: 1.3, s: [0.32, 0.12], life: x.rnd(0.5, 0.9), g: 9, add: 0.1 });
    s.shatter(['#ffffff', '#1fcf8f', '#a6f2d4']); x.hit(0, 1); await x.wait(60);
  },
  // the receipt prints, Undo is pressed, and letters fly back into the machine
  async undo(x) {
    const s = x.screen({ at: x.from(1.0, 0.9).add(x.V(0, 0.55, 0)).addScaledVector(x.right, 1.1), w: 2.1, px: [760, 640], draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'Receipt' }), back = ramp(t, 0.75, 1.1); ['Labels', 'Filters', 'Policy'].forEach((q, i) => { const y = r.y + 48 + i * 96, k = ramp(t, 0.1 + i * 0.12, 0.25 + i * 0.12); g.globalAlpha = k; text(g, q, r.x, y, { size: 46, weight: 700, color: back > 0.5 ? DIM : INK }); text(g, back > 0.5 ? 'put back' : ['+24', '+3', '+1'][i], r.x + r.w, y, { size: 42, align: 'right', color: back > 0.5 ? '#0b8f5e' : INK, mono: back < 0.5 }); g.globalAlpha = 1; });
      const p = t > 0.62 && t < 0.8 ? 6 : 0; box(g, r.x, r.y + 340 + p, r.w, 128, 30, t > 0.62 ? '#0b8f5e' : '#1fcf8f'); text(g, 'Undo', W / 2, r.y + 406 + p, { size: 58, weight: 800, align: 'center', color: '#06281b' });
    } });
    s.open(200); await x.wait(640); x.release(0); x.A.bob(x.side);
    await Promise.all(Array.from({ length: x.some(7) }, async (_, i) => { await x.wait(i * 45); const q = (i / 7) * 6.28, a = x.home.clone().add(x.V(Math.cos(q) * 3, 0.4 + (i % 3) * 0.9, Math.sin(q) * 2.2)), b = x.from(0.75, 0.2); await x.prop(letter(x, x.pick(['#4d8dff', '#1fcf8f', '#ff8a1f'])), async (m) => { await x.tween(420, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * 0.8; m.rotation.y = -k * 9; m.scale.setScalar(1.1 - k * 0.8); }, x.ease.in); }); x.spr({ p: b, tile: 'star', c: '#a6f2d4', k: 1.6, s: [0.5, 0], life: 0.3, add: 0.3 }); }));
    x.ring(x.home, x.d.hue, { r: 2.4 }); s.close(); await x.wait(80);
  },
  // the whole inbox leaves its back at once and hangs in three ranks: labelled, archived, thrown out. The first two fly home sorted;
  // the expired codes close round the foe, and the bin they belong in comes down over the lot
  async 'clean-sweep'(x) {
    const { THREE, V } = x, rows = x.calm ? 3 : x.touch ? 4 : 6, wide = 4, n = rows * wide, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), P = V(), A = V(), B = V(), C = new THREE.Color(), W = new THREE.Color('#ffffff'), TAU = Math.PI * 2;
    const sorts = [['Labeled', '#8b5cff', 212], ['Archived', '#1fb573', 148], ['Expired codes', '#e0179a', 36]], codes = ['481 204', '907 355', '116 820', '640 271'];
    const face = (/** @type {number} */ c) => x.pic(`sweep${c}`, 184, 128, (/** @type {any} */ g) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 184, 128); if (c === 2) { text(g, 'your code', 92, 34, { size: 24, align: 'center', color: DIM }); text(g, codes[1], 92, 78, { size: 42, weight: 800, align: 'center', color: INK, mono: true }); line(g, [[18, 80], [166, 80]], '#e0179a', 7); } else { line(g, [[2, 4], [92, 72], [182, 4]], '#aeb6c6', 6); if (c === 0) box(g, 14, 88, 84, 28, 8, '#8b5cff'); else line(g, [[128, 98], [142, 112], [166, 84]], '#1fb573', 9); } line(g, [[2, 2], [182, 2], [182, 126], [2, 126], [2, 2]], '#c3cad8', 5);
    });
    const slip = x.geo('slip', () => new THREE.BoxGeometry(0.44, 0.306, 0.025)), ranks = sorts.map((_, c) => x.add(x.inst(slip, x.mat('#ffffff', { map: face(c), rough: 0.6, emissive: '#ffffff', emissiveIntensity: 0.12 }), n)));
    const signs = sorts.map(([w, c, k], i) => { const p = plate(x, `sign${i}`, [1.78, 0.44, 0.1], String(c), 460, (/** @type {any} */ g, /** @type {number} */ w0, /** @type {number} */ h0) => { g.fillStyle = c; g.fillRect(0, 0, w0, h0); text(g, String(w), 26, h0 / 2 + 2, { size: 46, weight: 800, color: '#ffffff', max: 300 }); text(g, String(k), w0 - 26, h0 / 2 + 2, { size: 46, weight: 800, color: '#ffffff', align: 'right', mono: true }); }); p.visible = false; return x.add(p); });
    const mid = (/** @type {number} */ c) => (c - 1) * 2.02, seeds = Array.from({ length: n * 3 }, () => [x.rnd(0, TAU), x.rnd(0.6, 1.5), x.rnd(-1, 1)]), out = x.from(0.85, -0.5), home = x.from(0.72, 0.1), big = Math.max(x.foeSize.x, x.foeSize.z) * 0.5 + 0.5, tall = Math.max(2.5, x.foeSize.y + 0.2), sgn = x.side === 'player' ? 1 : -1;
    const draw = (/** @type {number} */ t) => {
      for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) {
        const [q = 0, r = 1, z = 0] = seeds[c * n + i], row = Math.floor(i / wide), col = i % wide, late = (i / n) * 0.22 + c * 0.04, k = x.ease.out(ramp(t, late, late + 0.42)), hold = 0.62 + row * 0.055 + c * 0.05, on = ramp(t, hold, hold + 0.1);
        B.set(mid(c) + (col - (wide - 1) / 2) * 0.475, 2.72 - row * 0.345, 0); const w = (1 - k) * 5 + q; P.lerpVectors(out, B, k); P.x += Math.cos(w) * r * Math.sin(k * Math.PI) * 1.5; P.y += Math.sin(k * Math.PI) * (1.1 + z * 0.8); P.z += Math.sin(w) * r * Math.sin(k * Math.PI) * 1.6; let s = Math.min(1, k * 4) * (1 + Math.sin(on * Math.PI) * 0.28), rx = (1 - k) * 7 * z, ry = (1 - k) * 9, rz = (1 - k) * 4 * z;
        const go = 1.12 + row * 0.018 + col * 0.012;
        if (c < 2) { const e = ramp(t, go, go + 0.34); if (e > 0) { P.lerp(home, e * e); P.y += Math.sin(e * Math.PI) * 0.7; s *= 1 - e * 0.85; if (e >= 1) s = 0; ry += e * 5; } }
        else { const e = ramp(t, go, go + 0.4); if (e > 0) { const a = q + (t - go) * 9.5, shut = ramp(t, 1.86, 2.1), d = big * (1.12 - shut * 0.75) + z * 0.14; A.set(x.ground.x + Math.cos(a) * d, 0.25 + ((i + 0.5) / n) * (tall - 0.5), x.ground.z + Math.sin(a) * d); P.lerp(A, e); P.y += Math.sin(e * Math.PI) * 0.9; ry = ry * (1 - e) + (Math.PI / 2 - a) * e; rz = z * 0.5 * e; s *= 1 + e * 0.35; if (t > 2.12) s = 0; } }
        ranks[c].setMatrixAt(i, M.compose(P, Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(Math.max(0.0001, s)))); ranks[c].setColorAt(i, C.set(String(sorts[c]?.[1])).lerp(W, 1 - on * 0.42));
      }
      for (const m of ranks) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
      signs.forEach((p, c) => { const k = x.ease.back(ramp(t, 0.42 + c * 0.09, 0.62 + c * 0.09)), e = ramp(t, 1.1, 1.24); p.visible = k > 0 && e < 1; p.position.set(mid(c), 3.2 + e * 0.5, 0.02); p.rotation.x = (1 - k) * 1.6; p.scale.setScalar(Math.max(0.001, k * (1 - e))); });
    };
    // the bin, mouth down, its name the right way up
    const bin = new THREE.Group(), bw = big * 2 + 0.2, bd = big * 1.8 + 0.2; bin.add(x.mesh(x.geo(`bin${bw.toFixed(2)},${tall.toFixed(2)}`, () => fuse(rbox(bw, 0.16, bd, 0.05, 2).translate(0, tall, 0), ...[1, -1].flatMap((s) => [rbox(0.14, tall, bd, 0.05, 2).translate((s * bw) / 2, tall / 2, 0), rbox(bw, tall, 0.14, 0.05, 2).translate(0, tall / 2, (s * bd) / 2)]))), x.mat('#1d1a22', { rough: 0.5 })), x.mesh(x.geo(`rim${bw.toFixed(2)}`, () => fuse(...[1, -1].flatMap((s) => [rbox(0.24, 0.2, bd + 0.24, 0.06, 2).translate((s * bw) / 2, 0.1, 0), rbox(bw + 0.24, 0.2, 0.24, 0.06, 2).translate(0, 0.1, (s * bd) / 2)]))), x.mat('#f5f3f8', { rough: 0.4 })));
    for (const s of [1, -1]) { const p = plate(x, 'trash', [bw * 0.8, bw * 0.3, 0.08], '#e0179a', 640, (/** @type {any} */ g, /** @type {number} */ w0, /** @type {number} */ h0) => { g.fillStyle = '#d61fb2'; g.fillRect(0, 0, w0, h0); text(g, 'TRASH', w0 / 2, h0 / 2 + 8, { size: 196, weight: 800, align: 'center', color: '#ffffff', mono: true }); }); p.position.set(0, tall * 0.55, s * (bd / 2 + 0.09)); if (s < 0) p.rotation.y = Math.PI; bin.add(p); }
    bin.visible = false; bin.rotation.y = x.sight().yaw; x.add(bin);
    try {
      draw(0); x.see('show', 300); x.release(0.15); x.gust(x.home, 1.4); for (let i = 0; i < x.some(14); i++) x.spr({ p: out, v: x.sph(5).setY(x.rnd(1, 6)), tile: 'star', c: x.pick(['#ff5fd6', '#ffffff']), k: 1.4, s: [0.34, 0], life: x.rnd(0.4, 0.8), add: 0.3 });
      const run = x.tween(2150, (/** @type {number} */ k) => draw(k * 2.15), x.ease.linear); await x.wait(1130); x.see('foe', 380);
      await x.wait(330); x.A.bob(x.side); x.ring(x.home, '#a97bff', { r: 2.4 }); x.spr({ p: home, tile: 'star', c: '#ffffff', k: 1.6, s: [0.4, 1.4, 0], life: 0.35, add: 0.4 });
      await x.wait(230); bin.visible = true; x.gust(x.ground, 1.2); await x.tween(270, (/** @type {number} */ k) => { bin.position.copy(x.ground).setY((1 - k) * 6.2); bin.rotation.z = sgn * (1 - k) * 0.9; bin.rotation.x = (1 - k) * -0.5; }, x.ease.in);
      x.shake(0.7); x.dust(x.ground, 20, 1.8); x.ring(x.ground, x.d.hue, { r: 3.6, ms: 340 }); x.tween(180, (/** @type {number} */ k) => { const q = Math.sin(k * Math.PI); bin.scale.set(1 + q * 0.09, 1 - q * 0.14, 1 + q * 0.09); }); await run;
      await x.tween(170, (/** @type {number} */ k) => { bin.position.y = Math.abs(Math.sin(k * 19)) * 0.09; bin.rotation.z = Math.sin(k * 26) * 0.05; }, x.ease.linear);
      const c = x.at(0.5, 0); for (let i = 0; i < x.some(34); i++) { const v = x.sph(x.rnd(4, 9)); v.y = Math.abs(v.y) + 2; x.block({ p: c.clone().add(x.sph(big * 0.7)), v, c: x.pick(['#1d1a22', '#1d1a22', '#d61fb2', '#f5f3f8']), s: V(x.rnd(0.2, 0.75), x.rnd(0.15, 0.5), 0.07), life: x.rnd(0.7, 1.3) }); }
      bin.visible = false; x.shock(c, '#ff5fd6', { r: 3.2 }); x.light(c, '#ff5fd6', 50); x.tear?.(c, 0.8); x.hit(0, 1); await x.wait(90);
    } finally { for (const m of [...ranks, ...signs, bin]) x.drop(m); }
  },
};
