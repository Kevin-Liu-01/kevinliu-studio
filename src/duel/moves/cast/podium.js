// Podium: a gavel for the team nobody has seen yet, five neighbouring tables in one walk, a podium of 3, 2 and 1 points,
// and a floor of dots on which the missed ones stand out.
import { text, box, dot, ramp } from '../ui.js';
import { TAU, FACE, rbox, cyl, fuse, lathe, poly, slab } from '../../models/kit.js';

const GOLD = '#ffc21a', AMBER = '#ff8a1f', COAL = '#2a2716', OLIVE = '#6b6436', CREAM = '#ece6d2', WOOD = '#8a4b22', GREY = '#77766e';
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}
/** A team's round number plate, as it stands on their table. */
const plate = (x, n, on) => x.pic(`plate${n}${on}`, 160, 160, (g) => { g.fillStyle = on ? AMBER : GREY; g.fillRect(0, 0, 160, 160); g.strokeStyle = on ? '#ffe2b0' : '#a3a298'; g.lineWidth = 8; g.beginPath(); g.arc(80, 80, 64, 0, TAU); g.stroke(); text(g, String(n), 80, 86, { size: 78, weight: 800, align: 'center', color: on ? COAL : '#d6d4c8' }); });

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the list puts the team with no reviews on top; the foe is that team, and it gets three, each with a gavel
  async 'fewest-reviews-first'(x) {
    const { THREE } = x, v = eye(x), teams = [[28, 0], [53, 1], [14, 1], [65, 2], [50, 3]], from = [3, 0, 4, 1, 2]; let got = 0;
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.5, px: [860, 660], body: GOLD, draw(g, W, H, t) {
      g.fillStyle = COAL; g.fillRect(0, 0, W, H); text(g, 'Next to judge', 36, 56, { size: 54, weight: 800, color: CREAM }); const k = ramp(t, 0.26, 0.5);
      teams.forEach(([n, c], i) => { const y = 106 + (from[i] + (i - from[i]) * k) * 108, first = i === 0, on = first ? k : 0, count = first ? got : c; box(g, 28, y, W - 56, 96, 20, first && on > 0.4 ? '#5a4310' : '#3a3620', first && on > 0.4 ? GOLD : '', 6); dot(g, 86, y + 48, 38, first ? AMBER : GREY); text(g, String(n), 86, y + 51, { size: 40, weight: 800, align: 'center', color: COAL }); for (let q = 0; q < 3; q++) { g.strokeStyle = '#8c865e'; g.lineWidth = 5; g.beginPath(); g.arc(230 + q * 78, y + 48, 25, 0, TAU); g.stroke(); if (q < count) dot(g, 230 + q * 78, y + 48, 26, AMBER); } text(g, count ? `${count} of 3` : 'none yet', W - 56, y + 51, { size: 42, weight: 700, align: 'right', color: first ? GOLD : '#a5a08a' }); });
    } });
    x.see('show', 300); s.open(190); x.release(0.2); await x.wait(700); v.see(340, -0.5, 8.4, 2.1, 1.85); s.move({ at: v.p(-3.25, 2.0, -0.4), scale: 0.62 }, 320);
    const g = new THREE.Group(), head = new THREE.Group(), wood = x.mat(WOOD, { rough: 0.4 }), gold = x.mat(GOLD, { rough: 0.25, metal: 0.4 }), HL = 2.1;
    g.add(x.mesh(x.geo('handle', () => lathe([[0, -0.35], [0.1, -0.33], [0.13, -0.2], [0.085, 0], [0.07, 0.9], [0.1, HL - 0.35], [0, HL - 0.3]], 20)), wood)); head.add(x.mesh(x.geo('mallet', () => lathe([[0, -0.72], [0.4, -0.72], [0.45, -0.67], [0.45, -0.5], [0.36, -0.42], [0.34, 0.42], [0.45, 0.5], [0.45, 0.67], [0.4, 0.72], [0, 0.72]], 36).rotateZ(Math.PI / 2)), wood), x.mesh(x.geo('bands', () => fuse(cyl(0.47, 0.09, 36).rotateZ(Math.PI / 2).translate(0.57, 0, 0), cyl(0.47, 0.09, 36).rotateZ(Math.PI / 2).translate(-0.57, 0, 0), cyl(0.38, 0.2, 36).rotateZ(Math.PI / 2))), gold)); head.position.y = HL; g.add(head);
    const topY = x.foeSize.y * 0.72, grip = v.p(-2.1, topY + 0.1, 0.55), up = 0.55, down = -Math.PI / 2 - 0.02; g.rotation.order = 'YXZ'; g.rotation.y = v.yaw * 0.6; g.position.copy(grip);
    await x.prop(g, async () => {
      g.scale.setScalar(0.01); g.rotation.z = up; await x.tween(230, (k) => { g.scale.setScalar(Math.max(0.01, k)); g.rotation.z = up + (1 - k) * 2.2; }, x.ease.back); await x.wait(60);
      for (let i = 0; i < 3; i++) { const hard = i === 2, back = i ? [0, -0.72, 0.35][i] : up, a = g.rotation.z; if (i) await x.tween(hard ? 190 : 110, (k) => { g.rotation.z = a + (back - a) * k; if (hard) { g.position.copy(grip).addScaledVector(v.r, -0.58 * k).add(x.V(0, k * 0.35, 0)); g.scale.setScalar(1 + k * 0.28); } }, x.ease.out); const y0 = g.position.y;
        await x.tween(hard ? 115 : 95, (k) => { g.rotation.z = back + (down - back) * k; g.position.y = y0 + (grip.y - y0) * k; }, x.ease.in); got = i + 1; const p = x.at(0.74, 0.3); x.spr({ p, tile: 'burst', c: hard ? GOLD : AMBER, k: 1.2, s: hard ? [0.6, 3, 2] : [0.3, 1.5, 1], life: 0.16, add: 0 }); x.ring(x.ground, AMBER, { r: 1.8 + i * 0.7, ms: 300 }); x.shake(0.3 + i * 0.22); x.dust(x.ground, 5 + i * 5, 0.8 + i * 0.2); x.sparks(p, 6 + i * 6); x.hit(i, 3); if (!hard) await x.wait(45); }
      for (let i = 0; i < x.some(12); i++) x.block({ p: x.at(0.8, 0.3), v: x.sph(5).setY(x.rnd(3, 7)), c: x.pick([AMBER, GOLD, CREAM]), s: x.V(0.24, 0.24, 0.05), life: x.rnd(0.8, 1.2) });
      await x.wait(100); await x.tween(150, (k) => { g.scale.setScalar(Math.max(0.01, 1.28 * (1 - k))); g.rotation.z = down + k * 1.2; }, x.ease.in);
    }); s.close(120);
  },
  // five tables side by side, one judge, one walk: each plate comes down on the foe as the judge gets to it
  async 'block-of-five'(x) {
    const { THREE } = x, v = eye(x), hits = Math.max(5, x.hits), nums = [41, 42, 43, 44, 45], stands = [], at = (i) => { const a = (i - 2) * 0.62; return v.p(Math.sin(a) * 2.35, 0, -Math.cos(a) * 1.75 + 0.35); };
    v.see(420, 0, 8.0, 3.1, 1.15); x.release();
    const clip = new THREE.Group(), pin = new THREE.Group(); clip.add(x.mesh(x.geo('pin', () => lathe([[0, -0.62], [0.05, -0.56], [0.2, -0.12], [0.33, 0.12], [0.35, 0.3], [0.27, 0.5], [0.12, 0.6], [0, 0.62]], 36)), x.mat(GOLD, { rough: 0.22, metal: 0.35, glow: 0.12 })), x.mesh(x.geo('pinhole', () => cyl(0.17, 0.74, 28).rotateX(Math.PI / 2).translate(0, 0.24, 0)), x.mat(COAL, { rough: 0.4 }))); pin.add(clip);
    const path = x.add(x.inst(x.geo('step', () => rbox(0.2, 0.05, 0.1, 0.02)), x.lit(GOLD, 1.5), 40)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = x.V(0, 1, 0), curve = new THREE.CatmullRomCurve3([v.p(-4.6, 0, 1.4), ...nums.map((_, i) => at(i).addScaledVector(v.n, 0.62).lerp(x.ground, 0.12)), v.p(4.4, 0, 1.6)]), walk = (u) => curve.getPointAt(Math.min(1, Math.max(0, u))); path.castShadow = false; path.count = 0;
    for (let i = 0; i < 40; i++) { const p = walk((i + 0.5) / 40), d = curve.getTangentAt((i + 0.5) / 40); path.setMatrixAt(i, M.compose(p.setY(0.06), Q.setFromAxisAngle(U, Math.atan2(-d.z, d.x)), x.V(1, 1, 1))); }
    try {
      for (let i = 0; i < 5; i++) {
        const t = new THREE.Group(), arm = new THREE.Group(), p = at(i); t.add(x.mesh(x.geo('table', () => fuse(rbox(0.95, 0.09, 0.56, 0.03).translate(0, 0.72, 0), ...[[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].map(([a, b]) => cyl(0.035, 0.7, 8).translate(a, 0.35, b)))), x.mat(OLIVE, { rough: 0.5 })), x.mesh(x.geo('lap', () => fuse(rbox(0.42, 0.03, 0.28, 0.01).translate(0, 0.785, 0.06), rbox(0.42, 0.28, 0.025, 0.01).rotateX(-0.25).translate(0, 0.92, -0.11))), x.mat('#d9d3bd', { rough: 0.35 })));
        const disc = x.mesh(x.geo('disc', () => cyl(0.42, 0.13, 36).rotateX(Math.PI / 2)), x.mat(GREY, { rough: 0.35 })), f = x.mesh(x.geo('discf', () => new THREE.CircleGeometry(0.4, 36)), x.mat('#ffffff', { map: plate(x, nums[i], false), rough: 0.45 })); disc.position.y = f.position.y = 1.35; f.position.z = 0.07; arm.add(x.mesh(x.geo('pole', () => cyl(0.035, 1.05, 10).translate(0, 0.5, 0)), x.mat(COAL)), disc, f); arm.position.set(0, 0.76, 0); t.add(arm); t.position.copy(p); const look = x.ground.clone().sub(p); t.rotation.y = Math.atan2(look.x, look.z); t.scale.setScalar(0.01); x.add(t); stands.push({ t, arm, disc, f });
      }
      await Promise.all(stands.map(({ t }, i) => x.wait(60 + i * 45).then(() => x.tween(210, (k) => t.scale.setScalar(Math.max(0.01, k)), x.ease.back)))); await x.wait(90);
      x.add(pin); const L = 7; let u0 = 0; const bangs = [];
      for (let i = 0; i < 5; i++) {
        const u1 = (i + 1.2) / L + 0.02, a = u0; u0 = u1; await x.tween(i ? 120 : 200, (k) => { const u = a + (u1 - a) * k; pin.position.copy(walk(u)).setY(0.7 + Math.sin(k * Math.PI) * 0.75); clip.rotation.y += 0.25; clip.scale.set(1.15, 1.15 + Math.sin(k * Math.PI) * 0.15, 1.15); path.count = Math.max(1, Math.floor(u * 40)); }, x.ease.linear);
        const { arm, disc, f } = stands[i], land = pin.position.clone().setY(0.1); disc.material = x.mat(AMBER, { rough: 0.3, glow: 0.35 }); f.material = x.mat('#ffffff', { map: plate(x, nums[i], true), rough: 0.45 }); x.ring(land, GOLD, { r: 0.9, ms: 220 }); x.dust(land, 3, 0.4);
        bangs.push((async () => { await x.tween(70, (k) => { arm.rotation.x = -0.35 * k; }, x.ease.out); await x.tween(85, (k) => { arm.rotation.x = -0.35 + 1.42 * k; }, x.ease.in); const p = disc.getWorldPosition(x.V()); x.spr({ p, tile: 'burst', c: i % 2 ? GOLD : AMBER, k: 1.2, s: [0.3, 1.6, 1], life: 0.15, add: 0 }); x.shake(0.25 + i * 0.05); x.hit(i, hits); await x.tween(170, (k) => { arm.rotation.x = 1.07 * (1 - k); }, x.ease.back); })());
      }
      const e = pin.position.clone(); x.tween(200, (k) => { pin.position.copy(walk(u0 + (1 - u0) * k)).setY(e.y + Math.sin(k * Math.PI) * 0.6); clip.scale.setScalar(Math.max(0.01, 1.15 * (1 - k * k))); }, x.ease.linear); await bangs[4]; await x.wait(60);
      await x.tween(150, (k) => { for (const { t } of stands) t.scale.setScalar(Math.max(0.01, 1 - k)); }, x.ease.in); await Promise.all(bangs);
    } finally { for (const { t } of stands) x.drop(t); x.drop(pin); x.drop(path); }
  },
  // third, second, first come up out of the floor for 1, 2 and 3 points; the middle one throws the foe and it lands on the cup's step
  async 'rank-top-three'(x) {
    const { THREE } = x, v = eye(x), pose = x.A.sides[x.to].pose, W = Math.max(1.75, x.foeSize.x * 0.62), blocks = [], spec = [[3, '#d9643a', 1, 0.75], [2, '#8d7bd8', -1, 1.15], [1, GOLD, 0, 1.7]];
    v.see(400, 0, 8.4, 2.4, 1.6); x.release(0.3);
    const star = x.geo('star', () => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.4, a = (i / 10) * TAU + Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return slab(poly(p), 0.16, 0.03); }), stars = [];
    try {
      for (const [rank, c, side, h] of spec) {
        const g = new THREE.Group(), pts = 4 - rank, f = x.mesh(x.geo(`front${rank}`, () => new THREE.PlaneGeometry(W * 0.8, Math.min(h * 0.86, 1.3))), x.mat('#ffffff', { map: x.pic(`step${rank}`, 320, Math.round((320 * Math.min(h * 0.86, 1.3)) / (W * 0.8)), (q, w, hh) => { q.fillStyle = c; q.fillRect(0, 0, w, hh); const big = Math.min(hh * 0.9, 230); q.font = `800 ${big}px ${FACE}`; const tw = q.measureText(String(pts)).width; text(q, String(pts), w / 2 - big * 0.3 - tw * 0.1, hh / 2 + big * 0.03, { size: big, weight: 800, align: 'center', color: COAL }); text(q, pts > 1 ? 'pts' : 'pt', w / 2 + big * 0.12, hh / 2 + big * 0.18, { size: big * 0.38, weight: 800, color: COAL }); }), rough: 0.45 }));
        g.add(x.mesh(x.geo(`step${rank}`, () => rbox(W, h, 1.9, 0.09).translate(0, h / 2, 0)), x.mat(c, { rough: 0.32, glow: 0.08 })), x.mesh(x.geo(`lip${rank}`, () => rbox(W + 0.12, 0.12, 2.02, 0.05).translate(0, h, 0)), x.mat(COAL, { rough: 0.35 })), f); f.position.set(0, h * 0.47, 0.956); g.position.copy(v.p(side * (W + 0.05), -h - 0.2, side ? 0.1 : 0)); g.rotation.y = v.yaw; x.add(g); blocks.push({ g, h, side, c });
      }
      const lift = (y) => { if (!x.miss) pose.position.set(0, y, 0); }, crack = (b, k) => { const p = v.p(b.side * (W + 0.05), 0.1, 0.9); x.dust(p, 8 * k, 1); for (let j = 0; j < x.some(5 * k); j++) x.block({ p, v: x.sph(3).setY(x.rnd(2, 5)), c: x.pick(['#8f8a72', b.c]), s: x.V(x.rnd(0.1, 0.3), 0.12, 0.2), life: 0.9 }); };
      await x.wait(130);
      for (const b of blocks.slice(0, 2)) { crack(b, 1); x.shake(0.3); await x.tween(210, (k) => { b.g.position.y = -(b.h + 0.2) * (1 - k); }, x.ease.back); const s = x.add(x.mesh(star, x.mat(b.c, { glow: 0.45, rough: 0.25 }))); stars.push(s); const p = v.p(b.side * (W + 0.05), b.h + 0.55, 0.2); s.position.copy(p); s.rotation.y = v.yaw; x.tween(170, (k) => s.scale.setScalar(Math.max(0.01, k * 0.85)), x.ease.back); await x.wait(35); }
      const one = blocks[2]; for (let i = 0; i < x.some(12); i++) x.spr({ p: v.p(x.rnd(-W / 2, W / 2), 0.1, x.rnd(-0.6, 1)), v: x.V(0, x.rnd(1, 4), 0), tile: 'spark', c: GOLD, k: 1.6, s: [0.25, 0.02], life: 0.4, add: 0.4, long: 0.3 }); await x.wait(110); crack(one, 2); x.shake(0.7);
      await x.tween(130, (k) => { one.g.position.y = -(one.h + 0.2) * (1 - k); lift(one.h * k); }, x.ease.out); x.hit(0, 2); x.spr({ p: v.p(0, one.h, 1), tile: 'burst', c: GOLD, k: 1.2, s: [0.6, 3, 2], life: 0.18, add: 0 });
      await x.tween(210, (k) => { lift(one.h + 0.8 * k); if (!x.miss) pose.rotation.set(-0.5 * k, 0, 0.35 * k); }, x.ease.out); x.tween(150, (k) => { one.g.position.y = -(one.h + 0.2) * k; });
      await x.tween(190, (k) => { lift((one.h + 0.8) * (1 - k)); if (!x.miss) pose.rotation.set(-0.5 * (1 - k), 0, 0.35 * (1 - k)); }, x.ease.in);
      for (let i = 0; i < 2; i++) x.ring(x.ground, i ? GOLD : '#ffe9b0', { r: 3 + i * 1.6, ms: 420 }); x.dust(x.ground, 18, 1.5); for (let i = 0; i < x.some(20); i++) x.block({ p: x.at(0.1, 0.4), v: x.sph(6).setY(x.rnd(3, 8)), c: x.pick([GOLD, '#ffe07a', COAL, AMBER]), s: x.V(x.rnd(0.15, 0.4), x.rnd(0.12, 0.3), 0.2), life: x.rnd(0.8, 1.3) }); x.hit(1, 2); await x.wait(140);
      await x.tween(170, (k) => { for (const b of blocks.slice(0, 2)) b.g.position.y = -(b.h + 0.2) * k; stars.forEach((s) => { s.scale.setScalar(Math.max(0.01, 0.85 * (1 - k))); s.position.y += 0.05; }); }, x.ease.in);
    } finally { for (const b of blocks) x.drop(b.g); for (const s of stars) x.drop(s); }
  },
  // every team is a stud in the floor, grey until judged; reviews sweep across it, and the one left grey is under the foe
  async 'status-matrix'(x) {
    const { THREE } = x, v = eye(x), NX = 15, NZ = 9, N = NX * NZ, GAP = 0.56, C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = x.V(), P = x.V(), tones = ['#77766e', '#b8743a', '#ee8424', '#ffa62e'].map((c) => new THREE.Color(c)), studs = [], R = (i) => { const q = Math.sin(i * 127.1) * 43758.5453; return q - Math.floor(q); };
    for (let i = 0; i < N; i++) { const a = ((i % NX) - (NX - 1) / 2 - 1) * GAP, b = (Math.floor(i / NX) - (NZ - 1) / 2) * GAP + 0.25, d = Math.hypot(a, b); studs.push({ a, b, d, missed: d < 0.62, on: 0.12 + R(i) * 0.42, rev: 1 + Math.floor(R(i + 99) * 3) }); }
    v.see(420, -0.35, 7.8, 4.0, 0.7); x.release(); const o = x.add(x.inst(x.geo('stud', () => lathe([[0.21, 0], [0.21, 0.135], [0.2, 0.15], [0.17, 0.16], [0, 0.16]], 24)), x.mat('#ffffff', { rough: 0.3 }), N)), base = v.p(0, 0.02), st = { t: 0, wave: -1, up: 0, out: 0 };
    const draw = () => { studs.forEach((d, i) => { const born = Math.min(1, Math.max(0, st.t * 5 - (d.a + 5) * 0.09)), lit = d.missed ? 0 : Math.min(d.rev, Math.max(0, (st.t - d.on) * 11)), k0 = Math.min(3, lit), lo = Math.floor(k0), h = st.wave < 0 ? 0 : Math.max(0, 1 - Math.abs(d.d - (5.2 - st.wave * 5.4)) * 1.15), hop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (st.t - d.on) * 5)) * Math.PI)) * (d.missed ? 0 : 0.14), rise = d.missed ? st.up : h * h * (3 - 2 * h) * 0.95; C.copy(tones[lo]).lerp(tones[Math.min(3, lo + 1)], k0 - lo); if (d.missed) C.lerp(tones[3], st.up > 0.02 ? 1 : 0).multiplyScalar(st.up > 0.02 ? 1 : 0.8 + Math.sin(st.t * 26) * 0.25); else C.multiplyScalar(1 + h * 0.55); o.setColorAt(i, C); const s = Math.max(0.0001, x.ease.back(born) * (1 - st.out)); P.copy(base).addScaledVector(v.r, d.a).addScaledVector(v.n, d.b); P.y = 0.07; o.setMatrixAt(i, M.compose(P, Q.identity(), S.set(s * (1 + rise * 0.12), s * (1 + (rise + hop) * 9), s * (1 + rise * 0.12)))); }); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; };
    const board = x.add(x.mesh(x.geo('board', () => rbox(NX * GAP + 0.3, 0.05, NZ * GAP + 0.3, 0.02)), x.mat(COAL, { rough: 0.6 }))); board.position.copy(v.p(-GAP, 0.055, 0.25)); board.rotation.y = v.yaw; board.scale.set(0.01, 1, 1);
    const flag = x.add(new THREE.Group()), sign = x.mesh(x.geo('signf', () => new THREE.PlaneGeometry(1.4, 0.44)), x.mat('#ffffff', { map: x.pic('missed', 350, 110, (g) => { g.fillStyle = COAL; g.fillRect(0, 0, 350, 110); dot(g, 50, 56, 22, '#a3a298'); text(g, '0 reviews', 90, 59, { size: 52, weight: 800, color: CREAM }); }), rough: 0.5 })); sign.position.z = 0.04; flag.add(x.mesh(x.geo('signb', () => rbox(1.5, 0.54, 0.07, 0.03)), x.mat(AMBER)), sign); flag.rotation.y = v.yaw; const fp = v.p(0, x.foeSize.y + 0.55, 0.3); flag.position.copy(fp); flag.scale.setScalar(0.01);
    try {
      draw(); await x.tween(700, (k) => { st.t = k * 0.86; board.scale.x = Math.max(0.01, Math.min(1, k * 4)); draw(); }, x.ease.linear); x.spr({ p: x.at(0.05, 0.9), tile: 'ring', c: CREAM, k: 1.2, s: [0.5, 2], life: 0.3, add: 0.2 });
      await x.tween(170, (k) => { flag.scale.setScalar(Math.max(0.01, k)); st.t = 0.86 + k * 0.2; draw(); }, x.ease.back); await x.wait(130);
      await x.tween(420, (k) => { st.wave = k * 0.95; st.t = 1.06 + k * 0.3; draw(); if (k > 0.2) { const q = x.rnd(0, TAU), w = 5.2 - st.wave * 5.4; x.spr({ p: base.clone().addScaledVector(v.r, Math.cos(q) * w).addScaledVector(v.n, Math.sin(q) * w * 0.6).setY(1), v: x.V(0, 1.6, 0), tile: 'spark', c: GOLD, k: 1.6, s: [0.24, 0.02], life: 0.3, add: 0.4, long: 0.3 }); } }, x.ease.in);
      x.hit(0, 2); x.ring(x.ground, AMBER, { r: 2.4, ms: 260 }); await x.tween(95, (k) => { st.up = k * 1.45; st.wave = 0.95 + k * 0.2; draw(); }, x.ease.out);
      x.shake(0.6); for (let i = 0; i < x.some(24); i++) x.spr({ p: x.at(x.rnd(0, 0.5), 0.3), v: x.sph(3).setY(x.rnd(4, 9)), tile: 'glow', c: x.pick([AMBER, GOLD, '#ffdca0']), k: 1.4, s: [0.42, 0.06], life: x.rnd(0.4, 0.8), add: 0.15, g: 9 }); x.pillar(x.ground, AMBER, { r: 1.1, ms: 420 }); x.hit(1, 2);
      await x.wait(110); await x.tween(190, (k) => { st.up = 1.45 * (1 - k); st.out = k; board.scale.x = Math.max(0.01, 1 - k); draw(); flag.scale.setScalar(Math.max(0.01, 1 - k)); }, x.ease.in);
    } finally { x.drop(o); x.drop(flag); x.drop(board); }
  },
};
