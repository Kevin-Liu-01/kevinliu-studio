// Sevenfold: three ranked lists that become one, a twin found for an uploaded paper, typeset math with an edge on it, and
// four views of one project that keep their place.
import { text, box, dot, win, typed, check, ramp } from '../ui.js';
import { TAU, rbox, cyl, tor, fuse, poly, slab } from '../../models/kit.js';

const LIME = '#7ff05a', SUN = '#ffd83a', ORANGE = '#ff9b2e', INK = '#22201c', PAPER = '#eef4e6', LEAF = '#2f5a26';
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}
/** One sheet of paper, `w` by `h`, printed on the front. */
function sheet(x, key, w, h, map, edge = PAPER) { const g = new x.THREE.Group(), f = x.mesh(x.geo(`${key}f`, () => new x.THREE.PlaneGeometry(w - 0.03, h - 0.03)), x.mat('#f2f2ee', { map, rough: 0.7 })); f.position.z = 0.028; g.add(x.mesh(x.geo(`${key}b`, () => rbox(w, h, 0.05, 0.018)), x.mat(edge, { rough: 0.7 })), f); return g; }

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // three decks, one for each way of ranking; each deals itself through the foe, and one merged list is left standing
  async 'hybrid-search'(x) {
    const { THREE } = x, v = eye(x), n = Math.max(3, x.hits), kinds = [['Keywords', LIME], ['Meaning', SUN], ['Your project', ORANGE]], K = 5, decks = [], top = x.mid(0.31, 1.75);
    const front = (i) => x.pic(`deck${i}`, 288, 384, (g, W, H) => { const [w, c] = kinds[i]; g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = c; g.fillRect(0, 0, W, 104); text(g, w, W / 2, 55, { size: 48, weight: 800, align: 'center', color: INK, max: W - 28 }); if (i === 0) for (let k = 0; k < 4; k++) { box(g, 24, 136 + k * 58, 240, 16, 8, '#a9b59d'); box(g, 24 + k * 34, 130 + k * 58, 92, 28, 6, c); } else if (i === 1) { for (let k = 0; k < 16; k++) { const a = k * 2.4, q = 14 + k * 7.4; dot(g, 144 + Math.cos(a) * q, 246 + Math.sin(a) * q, 11 - k * 0.3, k % 3 ? '#a9b59d' : c); } dot(g, 144, 246, 18, INK); } else { box(g, 34, 176, 220, 164, 16, c); box(g, 34, 150, 104, 48, 14, c); box(g, 60, 214, 168, 18, 9, INK); box(g, 60, 254, 120, 18, 9, INK); } });
    x.see('show', 300); x.release(); const face = x.side === 'player' ? 0.06 : -0.06;
    try {
      for (let i = 0; i < 3; i++) { const l = []; for (let k = 0; k < K; k++) { const m = x.add(sheet(x, 'deck', 1.02, 1.36, front(i))); m.userData.p = top.clone().add(x.V((i - 1) * 1.16 + k * 0.035, k * 0.03 - 0.05, -k * 0.09)); m.rotation.y = face; m.position.copy(m.userData.p); m.scale.setScalar(0.01); l.push(m); } decks.push(l); }
      await Promise.all(decks.map(async (l, i) => { await x.wait(i * 90); await x.tween(250, (k) => l.forEach((m, j) => { m.scale.setScalar(Math.max(0.01, k)); m.position.y = m.userData.p.y - (1 - k) * 1.5; m.rotation.set(0, face + (1 - k) * 2.6, (j - 2) * 0.05 * k); }), x.ease.back); }));
      await x.wait(230); x.see('foe', 380); const list = [];
      for (let i = 0; i < 3; i++) {
        const l = decks[i], side = [-1, 0.2, 1][i], via = v.p([-2.6, 0.2, 2.9][i], [3.2, 4.4, 1.4][i], [1.4, 1.2, 1.6][i]), keep = v.p(-1.75, 2.55 - i * 0.5, 0.5);
        await Promise.all(l.map(async (m, k) => {
          await x.wait(k * 38); const a = m.position.clone(), b = x.at(0.3 + k * 0.12, 0.2), cur = new THREE.QuadraticBezierCurve3(a, via, b);
          await x.tween(260, (u) => { m.position.copy(cur.getPoint(u)); m.rotation.set(1.35 * Math.min(1, u * 3), u * 17, side * 0.4); m.scale.setScalar(1 - u * 0.25); if (k === 0) x.spr({ p: m.position, tile: 'glow', c: kinds[i][1], k: 1.1, s: [0.7, 0], life: 0.22, add: 0.25 }); }, x.ease.in); x.drop(m);
          for (let j = 0; j < x.some(2); j++) x.block({ p: b, v: x.sph(4.5).setY(x.rnd(1, 5)), c: j ? kinds[i][1] : PAPER, s: x.V(x.rnd(0.2, 0.42), x.rnd(0.16, 0.34), 0.03), life: x.rnd(0.7, 1.1) }); if (k === K - 1) x.spr({ p: b, tile: 'burst', c: kinds[i][1], k: 1.2, s: [0.4, 1.8, 1.2], life: 0.16, add: 0 });
        }));
        const row = sheet(x, 'row', 1.7, 0.44, x.pic(`rank${i}`, 420, 108, (g, W, H) => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = kinds[i][1]; g.fillRect(0, 0, 96, H); text(g, String(i + 1), 48, 58, { size: 82, weight: 800, align: 'center', color: INK }); box(g, 120, 26, [270, 230, 190][i], 22, 11, LEAF); box(g, 120, 64, [200, 220, 140][i], 16, 8, '#a9b59d'); })); x.add(row); list.push(row); row.rotation.y = v.yaw; const from = x.at(0.5, 0.6); x.tween(170, (k) => { row.position.lerpVectors(from, keep, k); row.scale.setScalar(Math.max(0.01, k)); }, x.ease.back);
        x.shake(0.3); if (i < 2) x.hit(i, n);
      }
      const p0 = list.map((m, i) => v.p(-1.75, 2.55 - i * 0.5, 0.5)); await x.wait(150); await x.tween(120, (k) => list.forEach((m, i) => { m.position.lerpVectors(p0[i], x.at(0.62 - i * 0.18, 0.5), k); m.scale.setScalar(1 + k * 0.3); }), x.ease.in);
      for (const m of list) for (let j = 0; j < x.some(4); j++) x.block({ p: m.position, v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick([PAPER, LIME, SUN, ORANGE]), s: x.V(x.rnd(0.2, 0.5), 0.2, 0.04), life: 1 }); x.hit(n - 1, n); for (const m of list) x.drop(m); list.length = 0;
    } finally { for (const l of decks) for (const m of l) x.drop(m); }
  },
  // the upload and the paper already on the shelf are read side by side; three fields match, and they become one
  async 'duplicate-check'(x) {
    const { THREE } = x, v = eye(x, x.side), W = 1.5, H = 2.0, rows = [['Title', 0.62], ['Authors', 0.3], ['Year', -0.02]], pages = [];
    v.see(320, 0.15, 6.9, 1.75, 1.55);
    const art = (i) => x.pic(`dup${i}`, 384, 512, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 384, 512); g.fillStyle = i ? LIME : ORANGE; g.fillRect(0, 0, 384, 62); text(g, i ? 'Library' : 'Upload.pdf', 192, 34, { size: 42, weight: 800, align: 'center', color: INK }); rows.forEach(([w], k) => { const y = 98 + k * 82; box(g, 22, y - 14, 340, 68, 12, '#dde8cf'); text(g, w, 38, y + 21, { size: 40, weight: 800, color: LEAF }); box(g, 214, y + 10, [132, 108, 64][k], 20, 10, INK); }); for (let k = 0; k < 8; k++) for (let q = 0; q < 2; q++) box(g, 24 + q * 176, 356 + k * 18, k === 7 ? 90 : 158, 8, 4, '#a9b59d'); });
    const bars = [], one = x.from(0.55, 0.5);
    try {
      for (let i = 0; i < 2; i++) { const m = x.add(sheet(x, 'dup', W, H, art(i), i ? '#cfe8bd' : '#ffe0b8')); m.position.copy(v.p(i ? 2.25 : -1.75, 1.5, 0.7)); m.scale.setScalar(0.01); pages.push(m); }
      const at = pages.map((m) => m.position.clone()), scan = pages.map((m) => { const q = x.mesh(x.geo('scan', () => rbox(W + 0.16, 0.05, 0.06, 0.02)), x.lit('#baff7a', 1.8)); q.position.z = 0.06; m.add(q); return q; });
      await x.tween(230, (k) => pages.forEach((m, i) => { m.scale.setScalar(Math.max(0.01, k)); m.rotation.y = v.yaw + (i ? -1 : 1) * (0.22 + (1 - k) * 2); m.position.copy(at[i]).add(x.V(0, (1 - k) * -1, 0)); }), x.ease.back); x.release(0);
      let done = 0; await x.tween(470, (k) => {
        for (const q of scan) q.position.y = 0.95 - k * 1.15;
        rows.forEach(([, y], i) => { if (done === i && 0.95 - k * 1.15 < y - 0.05) { done++; const a = pages[0].localToWorld(x.V(W / 2, y, 0.05)), b = pages[1].localToWorld(x.V(-W / 2, y, 0.05)), d = b.clone().sub(a), m = x.add(x.mesh(x.geo('tie', () => rbox(1, 0.07, 0.07, 0.03)), x.lit([LIME, SUN, ORANGE][i], 1.6))); m.quaternion.setFromUnitVectors(x.V(1, 0, 0), d.clone().normalize()); bars.push(m); x.tween(130, (u) => { m.scale.x = Math.max(0.01, d.length() * u); m.position.copy(a).addScaledVector(d, u / 2); }, x.ease.out); for (const p of [a, b]) x.spr({ p, tile: 'star', c: '#ffffff', k: 1.5, s: [0.2, 0.7, 0], life: 0.28, add: 0.3 }); } });
      }, x.ease.linear); await x.wait(120);
      const mid = v.p(0.25, 1.75, 1.3); await x.tween(190, (k) => { pages.forEach((m, i) => { m.position.lerpVectors(at[i], mid, k); m.position.addScaledVector(v.n, i * -0.08 * k); m.rotation.y = v.yaw + (i ? -0.22 : 0.22) * (1 - k); }); for (const b of bars) b.scale.x = Math.max(0.01, b.scale.x * (1 - k)); }, x.ease.in);
      for (const b of bars) b.visible = false; for (const q of scan) q.visible = false; const link = new THREE.Group(), q = x.geo('ring', () => tor(0.24, 0.07, 32).scale(1.5, 1, 1)), a = x.mesh(q, x.mat(LIME, { glow: 0.4 })), b = x.mesh(q, x.mat(ORANGE, { glow: 0.3 })); a.position.x = -0.24; b.position.x = 0.24; b.rotation.x = 0.9; link.add(a, b); link.position.copy(mid).addScaledVector(v.n, 0.25); link.rotation.set(0, v.yaw, 0.5); x.add(link); bars.push(link);
      x.spr({ p: link.position, tile: 'ring', c: LIME, k: 1.4, s: [0.4, 2.8], life: 0.32, add: 0.2 }); x.shock(mid, LIME, { r: 1.6 }); x.shake(0.2); x.ring(x.home, x.d.hue, { r: 2.6 }); await x.tween(150, (k) => link.scale.setScalar(Math.max(0.01, k)), x.ease.back); await x.wait(190); x.A.bob(x.side);
      const from = pages.map((m) => m.position.clone()), l0 = link.position.clone(); await x.tween(200, (k) => { pages.forEach((m, i) => { m.position.lerpVectors(from[i], one, k); m.scale.setScalar(Math.max(0.01, 1 - k)); }); link.position.lerpVectors(l0, one, k); link.scale.setScalar(Math.max(0.01, 1 - k)); }, x.ease.in);
    } finally { for (const m of [...pages, ...bars]) x.drop(m); }
  },
  // two papers go into the chat and an integral comes out typeset; it leaves the line and swings round the foe like a scythe
  async 'chat-with-papers'(x) {
    const { THREE } = x, v = eye(x), it = (g, s, a, b, size, k = 1, color = INK) => { g.save(); g.globalAlpha *= k; g.font = `italic 600 ${size}px Georgia, "Times New Roman", serif`; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(s, a, b); g.restore(); };
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.8, px: [960, 620], body: LIME, draw(g, W, H, t) {
      win(g, W, H, { title: 'Chat', tone: LEAF }); g.fillStyle = '#c9dab8'; g.fillRect(0, 64, W, H - 64); ['Paper A', 'Paper B'].forEach((w, i) => { const k = ramp(t, 0.04 + i * 0.06, 0.14 + i * 0.06), y = 100 + i * 236; g.save(); g.globalAlpha = k; g.translate((1 - k) * -60, 0); box(g, 32, y, 236, 208, 16, '#e3eada', i ? ORANGE : SUN, 6); text(g, w, 54, y + 42, { size: 42, weight: 800, color: INK }); for (let q = 0; q < 5; q++) box(g, 54, y + 78 + q * 24, [190, 170, 190, 150, 100][q], 11, 5, '#b9c4ae'); const u = ramp(t, 0.16, 0.42); g.fillStyle = 'rgba(127,240,90,.45)'; g.fillRect(38, y + 66, 224, 136 * u); if (u > 0.95) check(g, 244, y + 26, 22, { color: '#3fae2f' }); g.restore(); });
      box(g, 300, 100, W - 332, 208, 26, '#e3eada'); text(g, typed('Both take the mean:', t - 0.3, 70), 330, 152, { size: 44, weight: 700, color: INK }); box(g, 330, 206, 440 * ramp(t, 0.42, 0.52), 16, 8, '#b9c4ae'); box(g, 330, 244, 320 * ramp(t, 0.46, 0.56), 16, 8, '#b9c4ae');
      box(g, 300, 336, W - 332, 208, 26, INK); const k = (a) => ramp(t, 0.44 + a * 0.05, 0.52 + a * 0.05); it(g, 'E[x] =', 326, 446, 70, k(0), '#dbe6cd'); it(g, '∫', 556, 440, 148, t > 0.78 ? 0.15 : k(1), LIME); it(g, 'x p(x) dx', 620, 446, 62, k(2), '#dbe6cd');
    } });
    x.see('show', 300); s.open(190); x.release(); await x.wait(780); x.see('foe', 330);
    // the sign cut from a sheet, wide in the middle and closing on a bead at each end; a darker, larger one behind is its edge
    const sign = (e) => { const c = new THREE.CatmullRomCurve3([[0.62, 1.12], [0.52, 1.44], [0.27, 1.44], [0.12, 1.0], [0.05, 0.4], [-0.05, -0.4], [-0.12, -1.0], [-0.27, -1.44], [-0.52, -1.44], [-0.62, -1.12]].map(([a, b]) => x.V(a, b, 0))), a = [], b = [], N = 44; for (let i = 0; i <= N; i++) { const q = c.getPoint(i / N), t = c.getTangent(i / N), w = 0.055 + 0.13 * Math.sin((i / N) * Math.PI) ** 2 + e; a.push([q.x - t.y * w, q.y + t.x * w]); b.unshift([q.x + t.y * w, q.y - t.x * w]); } const bead = (s) => cyl(0.17 + e, 0.2, 28).rotateX(Math.PI / 2).translate(s * 0.6, s * 1.08, 0); return fuse(slab(poly([...a, ...b]), 0.2, 0.02), bead(1), bead(-1)); };
    const g = new THREE.Group(), front = x.mesh(x.geo('int', () => sign(0)), x.mat('#6fe84a', { rough: 0.25, glow: 0.18 })), edge = x.mesh(x.geo('intb', () => sign(0.06)), x.mat(INK, { rough: 0.4 })); edge.position.z = -0.07; g.add(front, edge);
    const a0 = s.point(576, 440, 0.2), y = Math.max(1.35, x.foeSize.y * 0.5), at = (u) => v.p(u, y, 1.0), tip = () => { g.updateMatrixWorld(); for (const e of [-1, 1]) x.spr({ p: g.localToWorld(x.V(0.4 * e, 1.4 * e, 0)), tile: 'glow', c: LIME, k: 1.2, s: [0.3, 0.03], life: 0.2, add: 0.2, a: 0.6 }); }; s.aside(300);
    const strike = (i, p) => { x.sparks(p, 14, 1.1); x.spr({ p, tile: 'burst', c: i ? SUN : LIME, k: 1.2, s: i ? [0.6, 3, 2] : [0.4, 2, 1.3], life: 0.16, add: 0 }); x.shake(0.4 + i * 0.25); x.hit(i, 2); };
    await x.prop(g, async () => {
      const p0 = at(-2.5).setY(y + 0.5); await x.tween(300, (k) => { g.position.lerpVectors(a0, p0, k); g.position.y += Math.sin(k * Math.PI) * 0.35; g.scale.setScalar(0.35 + 0.6 * k); g.rotation.set(0, v.yaw, k * 0.5); }, x.ease.inOut);
      let struck = false; await x.tween(300, (k) => { g.position.lerpVectors(p0, at(2.2), k); g.position.y -= Math.sin(k * Math.PI) * 0.35; g.rotation.z = 0.5 - k * 8.2; tip(); if (!struck && k > 0.5) { struck = true; strike(0, at(0)); } }, x.ease.linear);
      const p1 = g.position.clone(), z1 = g.rotation.z, end = Math.ceil((z1 + 5) / TAU) * TAU + 0.12; await x.tween(110, (k) => { g.position.copy(p1).addScaledVector(v.r, k * 0.35).setY(p1.y + k * 0.4); g.rotation.z = z1 - k * 0.5; g.scale.setScalar(0.95 + k * 0.05); }, x.ease.out);
      const p2 = g.position.clone(); await x.tween(230, (k) => { g.position.lerpVectors(p2, at(0), k); g.position.y += Math.sin(k * Math.PI) * 0.4; g.rotation.z = z1 - 0.5 + (end - z1 + 0.5) * k; g.scale.setScalar(1 + k * 0.08); tip(); }, x.ease.in);
      strike(1, at(0)); for (let j = 0; j < x.some(12); j++) x.spr({ p: at(0), v: x.sph(5).setY(x.rnd(1, 6)), tile: x.pick(['plus', '1', '0']), c: x.pick([LIME, SUN, ORANGE]), k: 1.2, s: [0.4, 0.1], life: x.rnd(0.5, 0.9), add: 0.05, g: 9 });
      await x.wait(130); await x.tween(120, (k) => g.scale.setScalar(Math.max(0.01, 1.08 * (1 - k))), x.ease.in);
    }); s.close(120);
  },
  // four views wheel round the project, each as it was left; a reload goes by, and they fold back into one
  async 'saved-workbench'(x) {
    const { THREE } = x, v = eye(x, x.side), names = ['Search', 'Chat', 'Sources', 'Drafts'], hues = [LIME, SUN, ORANGE, '#e9eef0'], wheel = new THREE.Group(), R = 2.0, views = [];
    const art = (i) => x.pic(`view${i}`, 416, 320, (g, W, H) => { g.fillStyle = '#fbfdf8'; g.fillRect(0, 0, W, H); g.fillStyle = i === 3 ? INK : hues[i]; g.fillRect(0, 0, W, 78); text(g, names[i], 26, 42, { size: 54, weight: 800, color: i === 3 ? PAPER : INK }); check(g, W - 44, 40, 22, { color: i === 3 ? '#4ec23a' : LEAF });
      if (i === 0) for (let k = 0; k < 4; k++) { dot(g, 42, 118 + k * 52, 14, hues[k % 3]); box(g, 72, 104 + k * 52, 312 - k * 52, 28, 10, k ? '#cfd8c6' : LEAF); } else if (i === 1) { box(g, 150, 98, 242, 60, 28, INK); box(g, 180, 120, 180, 16, 8, PAPER); box(g, 24, 174, 280, 116, 28, '#dbecc9'); for (let k = 0; k < 3; k++) box(g, 48, 198 + k * 28, [226, 200, 130][k], 14, 7, LEAF); } else if (i === 2) for (let k = 0; k < 6; k++) { const a = 26 + (k % 3) * 124, b = 98 + Math.floor(k / 3) * 106; box(g, a, b, 112, 94, 10, ['#dbecc9', '#ffeeb0', '#ffdcb0'][k % 3]); box(g, a + 14, b + 18, 80, 14, 7, INK); box(g, a + 14, b + 44, 60, 10, 5, '#97a18c'); } else { text(g, 'Intro', 28, 124, { size: 46, weight: 800, color: INK }); for (let k = 0; k < 5; k++) box(g, 28, 162 + k * 27, [350, 330, 356, 310, 170][k], 13, 6, k === 2 ? LIME : '#b9c4ae'); g.fillStyle = ORANGE; g.fillRect(206, 262, 6, 34); } });
    v.see(320, 0.1, 7.3, 2.0, 1.45); wheel.position.copy(x.home).setY(1.45); const face = Math.atan2(v.n.x, v.n.z);
    for (let i = 0; i < 4; i++) { const h = new THREE.Group(), p = new THREE.Group(), f = x.mesh(x.geo('viewf', () => new THREE.PlaneGeometry(1.86, 1.42)), x.mat('#f2f2ee', { map: art(i), rough: 0.5 })), b = f.clone(); f.position.z = 0.05; b.position.z = -0.05; b.rotation.y = Math.PI; p.add(x.mesh(x.geo('viewb', () => rbox(1.98, 1.54, 0.09, 0.04)), x.mat(i === 3 ? INK : hues[i], { rough: 0.35 })), f, b); p.position.z = R; h.rotation.y = (i / 4) * TAU; h.add(p); wheel.add(h); views.push(p); }
    await x.prop(wheel, async () => {
      const turn = (k) => { wheel.rotation.y = face + 0.0 + k * TAU; }; x.tween(260, (k) => views.forEach((p) => { p.position.z = R * k; p.scale.setScalar(Math.max(0.01, k)); }), x.ease.back); turn(0); x.release(0); await x.wait(250);
      for (let i = 0; i < 4; i++) { await x.tween(150, (k) => { turn((i + k) / 4); wheel.position.y = 1.45 + Math.sin(k * Math.PI) * 0.12; }, x.ease.inOut); x.spr({ p: x.home.clone().addScaledVector(v.n, R + 0.15).setY(1.5), tile: 'ring', c: [ORANGE, SUN, LIME, LIME][i], k: 1.3, s: [0.8, 2.5], life: 0.22, add: 0.2, a: 0.7 }); await x.wait(35); }
      x.A.bob(x.side); x.ring(x.home, LIME, { r: 3 }); await x.tween(260, (k) => { views.forEach((p) => { p.position.z = R * (1 - k); p.scale.setScalar(Math.max(0.01, 1 - k * 0.95)); }); wheel.rotation.y = face + TAU + k * 3; }, x.ease.in); x.shock(x.from(0.6, 0), LIME, { r: 2 }); x.pillar(x.home, LIME, { r: 1.2, ms: 420 }); await x.wait(120);
    });
  },
};
