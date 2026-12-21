// Mailroom: rules that sort mail as it lands, five questions an AI asks, plain words turned into a search, and Undo.
import { text, box, win, typed, caret, check, chip, ramp, line, INK, DIM, LINE } from '../ui.js';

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
};
