// Sandbox Arena: two sandboxes on the same task as two racers, a score that goes to zero when the answer is wrong, the one run in
// twenty that takes for ever, and a key that is read once and burns.
import { text, box, dot, line, check, cross, ramp } from '../ui.js';
import { rbox, cyl, ball, tor, poly, slab, fuse } from '../../models/kit.js';

const PI = Math.PI, NIGHT = '#14161c', RED = '#e8352c', GOLD = '#ffc93a', FAR = 7.046;
const grp = (/** @type {any} */ x, /** @type {any[]} */ ...kids) => { const g = new x.THREE.Group(); if (kids.length) g.add(...kids); return g; };
const at = (/** @type {any} */ m, px = 0, py = 0, pz = 0) => { m.position.set(px, py, pz); return m; };
const flip = (/** @type {any} */ x) => (x.side === 'player' ? -1 : 1), turn = (/** @type {any} */ x) => Math.atan2(x.dir.x, x.dir.z);
const near = (/** @type {any} */ x, k = 1) => x.right.clone().multiplyScalar(-flip(x) * k);
/** A painted sheet that shines by itself, and a painted solid. */
const sheet = (/** @type {any} */ x, /** @type {string} */ key, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ pw, /** @type {number} */ ph, /** @type {any} */ draw) => { const m = x.mesh(x.geo(`p${w}x${h}`, () => new x.THREE.PlaneGeometry(w, h)), x.geo(`s:${key}`, () => new x.THREE.MeshBasicMaterial({ color: '#e4e4e4', map: x.pic(key, pw, ph, draw), transparent: true, fog: false, depthWrite: false }))); m.renderOrder = 4; return m; };
const skin = (/** @type {any} */ x, /** @type {string} */ key, /** @type {number} */ pw, /** @type {number} */ ph, /** @type {any} */ draw) => x.geo(`m:${key}`, () => new x.THREE.MeshStandardMaterial({ map: x.pic(key, pw, ph, draw), roughness: 0.6 }));
/** One racer, nose to +z: a body with side pods, wings, a driver, and four wheels that turn. */
function car(/** @type {any} */ x, /** @type {string} */ c, /** @type {string} */ wing) {
  const wheel = x.geo('wheel', () => fuse(cyl(0.27, 0.24, 24).rotateZ(PI / 2))), rim = x.geo('rim', () => fuse(cyl(0.15, 0.27, 6).rotateZ(PI / 2), tor(0.2, 0.02, 20).rotateY(PI / 2).translate(0.125, 0, 0), tor(0.2, 0.02, 20).rotateY(PI / 2).translate(-0.125, 0, 0)));
  const wheels = [[-0.52, 0.74], [0.52, 0.74], [-0.54, -0.68], [0.54, -0.68]].map(([a, b]) => at(grp(x, x.mesh(wheel, x.mat('#20201f', { rough: 0.85 })), x.mesh(rim, x.mat(GOLD, { rough: 0.3, metal: 0.4 }))), a, 0.27, b));
  const g = grp(x, x.mesh(x.geo('hull', () => fuse(slab(poly([[-0.16, -0.95, 0.05], [0.16, -0.95, 0.05], [0.34, -0.3, 0.08], [0.3, 0.3, 0.08], [0.11, 1.12, 0.05], [-0.11, 1.12, 0.05], [-0.3, 0.3, 0.08], [-0.34, -0.3, 0.08]]), 0.26, 0.05, 3, 5).rotateX(PI / 2).translate(0, 0.33, 0), rbox(0.24, 0.2, 0.74, 0.08).translate(-0.36, 0.31, -0.18), rbox(0.24, 0.2, 0.74, 0.08).translate(0.36, 0.31, -0.18), rbox(0.16, 0.26, 0.46, 0.06).translate(0, 0.57, -0.48))), x.mat(c, { rough: 0.24 })), x.mesh(x.geo('wings', () => fuse(rbox(1.1, 0.05, 0.28, 0.02).translate(0, 0.17, 1.16), rbox(1.02, 0.06, 0.28, 0.02).translate(0, 0.84, -0.94), ...[-0.52, 0.52].flatMap((q) => [rbox(0.04, 0.34, 0.34, 0.015).translate(q, 0.75, -0.94), rbox(0.04, 0.17, 0.32, 0.015).translate(q * 1.06, 0.22, 1.16)]))), x.mat(wing, { rough: 0.4 })), x.mesh(x.geo('drv', () => ball(0.15, 18).translate(0, 0.58, -0.14)), '#ffffff'), x.mesh(x.geo('visor', () => rbox(0.22, 0.08, 0.12, 0.03).translate(0, 0.6, -0.04)), '#1b1d22'), ...wheels);
  return { g, roll: (/** @type {number} */ k) => { for (const w of wheels) w.rotation.x = k; } };
}
const bits = (/** @type {any} */ x, /** @type {any} */ p, /** @type {string[]} */ cs, n = 8, k = 1) => { for (let i = 0; i < x.some(n); i++) x.block({ p, v: x.sph(5 * k).setY(x.rnd(2, 7) * k), c: x.pick(cs), s: x.V(x.rnd(0.1, 0.32), x.rnd(0.08, 0.16), x.rnd(0.1, 0.3)), life: x.rnd(0.7, 1.1) }); };


/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the same task starts in two sandboxes; their logs run side by side, and each sends its car down its own lane
  async 'side-by-side'(x) {
    const f = flip(x), n = Math.max(2, x.hits), tone = [GOLD, RED], names = ['Sandbox A', 'Sandbox B'], ends = [0.66, 0.78], logs = ['$ start', 'clone repo', 'install', 'run tests', 'write out', 'done'];
    const s = x.screen({ at: x.mid(0.41, 2.65), w: 4.2, px: [1024, 540], body: '#2a2d36', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#0b0c10'; g.fillRect(0, 0, W, H); for (let c = 0; c < 2; c++) {
        const X = 22 + c * 498, w = 482, k = Math.min(1, Math.max(0, (t - 0.14) / (ends[c] - 0.14))); box(g, X, 20, w, H - 40, 22, NIGHT, tone[c], 6); box(g, X + 3, 23, w - 6, 78, 20, tone[c]); text(g, names[c], X + 28, 64, { size: 50, weight: 800, color: c ? '#fff' : '#2a1a05' }); if (k >= 1) check(g, X + w - 48, 62, 27, { color: c ? '#ffffff33' : '#1f8f4e' });
        logs.forEach((q, i) => { if (k * 6.1 > i + 0.1) { const done = k * 6.1 > i + 1; text(g, q, X + 74, 146 + i * 52, { size: 40, mono: true, color: done ? '#e9edf5' : tone[c] }); dot(g, X + 42, 146 + i * 52, 11, done ? '#42d67c' : tone[c]); } }); box(g, X + 24, H - 62, w - 48, 22, 11, '#2b303c'); box(g, X + 24, H - 62, Math.max(22, (w - 48) * k), 22, 11, tone[c]);
      }
    } });
    const lanes = grp(x, ...[-1, 1].map((e) => at(x.mesh(x.geo('lane', () => new x.THREE.PlaneGeometry(1.34, 5.2).rotateX(-PI / 2)), skin(x, 'tarmac', 128, 512, (/** @type {any} */ g) => { g.fillStyle = '#3a3d46'; g.fillRect(0, 0, 128, 512); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#fff' : RED; g.fillRect(0, i * 16, 9, 16); g.fillRect(119, i * 16, 9, 16); } for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(i * 8, 40, 8, 10); g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(i * 8, 50, 8, 10); } })), e * 0.74, 0.03, 3.6))); lanes.position.copy(x.home); lanes.rotation.y = turn(x); lanes.scale.z = 0.001;
    const cars = [car(x, GOLD, '#fff0c0'), car(x, RED, '#ffd7d0')], yaw = turn(x), lane = (/** @type {number} */ c) => (c ? 1 : -1) * 0.74 * f; cars.forEach((c) => { c.g.visible = false; c.g.rotation.y = yaw; });
    await x.prop(lanes, () => x.prop(grp(x, cars[0].g, cars[1].g), async () => {
      x.see('show', 300); s.open(200); x.release(0.1); x.wait(200).then(() => x.tween(300, (/** @type {number} */ k) => { lanes.scale.z = Math.max(0.001, k); }));
      await Promise.all(cars.map(async ({ g, roll }, c) => {
        await x.wait(ends[c] * 1000 + c * 90); const a = s.point(270 + c * 498, 300, 0.4), side = -lane(c), b = x.mid(0.3, 0.05, side), e = x.at(0, 1.0).setY(0.05).addScaledVector(x.right, side * 0.5); g.visible = true;
        await x.tween(200, (/** @type {number} */ k) => { g.position.lerpVectors(a, b, k); g.position.y = a.y + (b.y - a.y) * k * k + Math.sin(k * PI) * 0.35; g.rotation.x = -0.3 + k * 0.3; g.scale.setScalar(0.3 + k * 0.75); roll(k * 9); }, x.ease.linear);
        x.dust(b, 4, 0.8, '#cfd3da'); if (c === 0) { x.see('foe', 340); s.aside(320); } if (x.miss) e.addScaledVector(x.dir, 1.5);
        await x.tween(230, (/** @type {number} */ k) => { g.position.lerpVectors(b, e, k); g.rotation.x = -0.05; roll(9 + k * 30); for (const q of [-0.5, 0.5]) x.spr({ p: g.localToWorld(x.V(q, 0.15, -0.9)), tile: 'puff', c: '#e8eaee', s: [0.18, 0.6], life: 0.35, add: 0, a: 0.6 }); x.spr({ p: g.localToWorld(x.V(0, 0.5, -1.1)), tile: 'glow', c: tone[c], k: 1.5, s: [0.5, 0], life: 0.2, add: 0.4 }); }, x.ease.in);
        x.hit(c, n); if (c && n > 2) x.hit(n - 1, n); x.shake(0.45); bits(x, x.at(0.35, 0.7), [tone[c], '#ffffff', '#20201f'], 7); x.shock(x.at(0.4, 0.5), tone[c], { r: 1.3 });
        // it ramps up over the foe, turning, and is gone
        const u = x.V(0, 0, 0).addScaledVector(x.dir, 2.6).addScaledVector(x.right, side * 2.2); await x.tween(420, (/** @type {number} */ k) => { g.position.copy(e).addScaledVector(u, k); g.position.y = 0.1 + Math.sin(k * PI * 0.8) * 2.7; g.rotation.set(-k * 5, yaw, k * 4 * (c ? 1 : -1)); roll(k * 40); g.scale.setScalar(Math.max(0.001, 1.05 * Math.min(1, (1 - k) * 3))); }, x.ease.linear); g.visible = false;
      }));
      s.move({ scale: 0.02 }, 150).then(() => s.close(1)); await x.tween(150, (/** @type {number} */ k) => { lanes.scale.x = Math.max(0.001, 1 - k); }, x.ease.in);
    }));
  },
  // the output is held against the known answer; the last line is wrong, the score drops to nothing, and the nothing drops on the foe
  async 'verified-finish'(x) {
    const f = flip(x), rows = [['alpha', 'alpha', 1], ['beta', 'beta', 1], ['gamma', 'delta', 0]];
    const s = x.screen({ at: x.mid(0.41, 2.3), w: 3.9, px: [1000, 620], body: RED, draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { g.fillStyle = (i + (i > 24 ? 1 : 0)) % 2 ? '#111318' : '#ffffff'; g.fillRect((i % 25) * 40, i > 24 ? 20 : 0, 40, 20); }
      text(g, 'Output', 60, 92, { size: 42, weight: 700, color: '#66718a' }); text(g, 'Answer', 360, 92, { size: 42, weight: 700, color: '#66718a' });
      rows.forEach(([a, b, ok], i) => { const y = 176 + i * 118, k = ramp(t, 0.2 + i * 0.15, 0.32 + i * 0.15), bad = !ok && k > 0.5; box(g, 34, y - 50, 616, 102, 20, bad ? '#ffe3e0' : k > 0.5 ? '#e6f8ec' : '#f2f4f8', k > 0.5 ? (ok ? '#2fb866' : RED) : '', 5); text(g, String(a), 60, y + 2, { size: 50, mono: true, color: '#14161c' }); text(g, String(b), 360, y + 2, { size: 50, mono: true, color: '#14161c' }); if (k > 0.2) (ok ? check : cross)(g, 602, y, 30 * k); });
      const z = ramp(t, 0.62, 0.74); text(g, 'Score', 825, 160, { size: 48, weight: 700, align: 'center', color: '#66718a' }); if (z < 0.5) text(g, '100', 825, 310, { size: 150, weight: 800, align: 'center', color: '#1fa85a', alpha: 1 - z * 2 }); else text(g, '0', 825, 330, { size: 300 * (1.6 - z * 0.6), weight: 800, align: 'center', color: RED }); box(g, 34, H - 74, W - 68, 40, 20, '#edf0f5'); box(g, 34, H - 74, Math.max(40, (W - 68) * (t < 0.62 ? ramp(t, 0.1, 0.55) : 1 - z)), 40, 20, z > 0 ? RED : '#2fb866');
    } });
    const oval = (/** @type {number} */ a, /** @type {number} */ b, /** @type {any} */ K) => { const p = new K(); p.absellipse(0, 0, a, b, 0, PI * 2, false, 0); return p; }, zero = grp(x, x.mesh(x.geo('zero', () => { const h = oval(1.3, 1.62, x.THREE.Shape); h.holes.push(oval(0.88, 1.16, x.THREE.Path)); return slab(h, 0.62, 0.09, 3, 30, 0); }), x.mat(RED, { rough: 0.28, glow: 0.12 })), x.mesh(x.geo('zeroe', () => { const h = oval(1.45, 1.77, x.THREE.Shape); h.holes.push(oval(0.76, 1.04, x.THREE.Path)); return slab(h, 0.24, 0.05, 2, 30, 0); }), x.mat('#ffffff', { rough: 0.4 }))); zero.visible = false;
    await x.prop(zero, async () => {
      x.see('show', 300); s.open(200); x.release(0.1); await x.wait(830); const a = s.point(825, 320, 0.3), g0 = x.ground.clone(), eye = g0.clone().addScaledVector(x.dir, -2.7).add(near(x, 7.4)).setY(2.5), top = g0.clone().setY(3.15); zero.visible = true;
      x.see([eye, g0.clone().setY(1.95)], 330); s.move({ at: x.mid(0.32, 1.9), scale: 0.4 }, 300).then(() => s.move({ scale: 0.02 }, 200)).then(() => s.close(1));
      const m = new x.THREE.Object3D(); m.position.copy(top); m.lookAt(eye); const up = m.quaternion.clone(); m.rotation.set(PI / 2, 0, 0); const flat = m.quaternion.clone();
      await x.tween(330, (/** @type {number} */ k) => { zero.position.lerpVectors(a, top, k); zero.position.y += Math.sin(k * PI) * 0.8; zero.quaternion.copy(up); zero.rotateY((1 - k) * 6.28 * f); zero.scale.setScalar(0.3 + k * 0.32); }, x.ease.inOut); await x.wait(70);
      // it tips flat in the air and comes down over the foe like a quoit
      await x.tween(150, (/** @type {number} */ k) => { zero.quaternion.slerpQuaternions(up, flat, k); zero.position.y = 3.15 + k * 0.45; zero.scale.setScalar(0.62 + k * 0.56); }, x.ease.inOut); await x.tween(125, (/** @type {number} */ k) => { zero.position.y = 3.6 - k * 3.25; }, x.ease.in);
      x.hit(0, 1); x.shake(0.8); x.dust(x.ground, 22, 2.1); x.ring(x.ground, RED, { r: 5, ms: 520 }); bits(x, x.ground.clone().setY(0.3), ['#ffffff', '#14161c', RED], 16);
      await x.tween(260, (/** @type {number} */ k) => { zero.position.y = 0.35 + Math.abs(Math.sin(k * PI * 2)) * 0.28 * (1 - k); zero.rotation.y = Math.sin(k * 16) * 0.1 * (1 - k); }, x.ease.linear); await x.tween(200, (/** @type {number} */ k) => { zero.scale.setScalar(1.18 + k * 0.4); zero.position.y = 0.35 - k * 1.2; }, x.ease.in);
    });
  },
  // twenty runs as twenty bars: the average says all is well, one keeps going, and that one is a bat
  async 'tail-latency'(x) {
    const f = flip(x), N = 20, len = (/** @type {number} */ i) => 0.62 + ((i * 7) % 11) * 0.055, gap = 0.128, y0 = 0.42, z0 = 1.35, slow = 9;
    const bars = x.inst(x.geo('bar', () => rbox(0.34, 0.098, 1, 0.03).translate(0, 0, 0.5)), x.mat('#1fcf8f', { glow: 0.3, rough: 0.35 }), N - 1), M = new x.THREE.Matrix4(), Q = new x.THREE.Quaternion(), S = x.V(), P = x.V(); let grow = 0, fall = 0;
    const put = () => { for (let j = 0; j < N - 1; j++) { const i = j >= slow ? j + 1 : j, k = Math.min(1, Math.max(0.001, grow * 1.6 - i * 0.03)); P.set(0, y0 + i * gap - fall * (y0 + i * gap + 0.4), z0); S.set(1, 1, Math.max(0.001, len(i) * k)); M.compose(P, Q, S); bars.setMatrixAt(j, M); } bars.instanceMatrix.needsUpdate = true; }; put(); bars.position.copy(x.home); bars.rotation.y = turn(x);
    const bat = grp(x, x.mesh(x.geo('bat', () => rbox(0.36, 0.13, 1, 0.04).translate(0, 0, 0.5)), x.mat(RED, { glow: 0.5, rough: 0.3 }))), tip = x.mesh(x.geo('tip', () => ball(0.15, 16)), x.lit('#ff8a6a', 2)), pole = x.mesh(x.geo('pole', () => fuse(rbox(0.1, 2.86, 0.1, 0.03).translate(0, 1.62, z0 - 0.06), rbox(0.5, 0.12, 0.5, 0.04).translate(0, 0.12, z0 - 0.06))), '#2a2d36'), mean = x.mesh(x.geo('mean', () => fuse(...Array.from({ length: 14 }, (_, i) => rbox(0.42, 0.11, 0.035, 0.01).translate(0, 0.42 + i * 0.2, z0 + 0.9)))), x.lit('#ffffff', 1));
    const word = (/** @type {string} */ q, /** @type {number} */ w, /** @type {string} */ c) => sheet(x, `t${q}`, w, 0.44, Math.round(w * 240), 106, (/** @type {any} */ g, /** @type {number} */ W) => { box(g, 5, 6, W - 10, 92, 26, NIGHT, c, 6); text(g, q, W / 2, 54, { size: 60, weight: 800, align: 'center', color: '#fff' }); }), tagA = word('average', 1.35, '#ffffff'), tagB = word('1 in 20', 1.35, RED), hy = y0 + slow * gap; tagA.position.set(f * 0.3, 0.95, z0 + 1.75); tagB.rotation.y = tagA.rotation.y = (f * PI) / 2; tagB.visible = false; tagA.scale.setScalar(0.001);
    const hub = at(grp(x, bat, tip), 0, hy, z0), L = grp(x, hub, pole, mean, tagA, tagB); L.position.copy(x.home); L.rotation.y = turn(x); const size = (/** @type {number} */ l) => { bat.scale.z = l; tip.position.z = l; }; size(0.001); mean.visible = false;
    await x.prop(bars, () => x.prop(L, async () => {
      x.see([x.mid(0.46, 2.35).add(near(x, 7.7)), x.mid(0.52, 1.7)], 300); x.release(0.1); await x.tween(330, (/** @type {number} */ k) => { grow = k; put(); size(0.95 * k); }, x.ease.linear); mean.visible = true; x.tween(140, (/** @type {number} */ k) => { tagA.scale.setScalar(Math.max(0.001, k)); }, x.ease.back); await x.wait(90);
      // it does not stop where the others did
      tagB.visible = true; await x.tween(520, (/** @type {number} */ k) => { const l = 0.95 + k * 3.0; size(l); hub.position.y = hy + Math.sin(k * 60) * 0.012; tagB.position.set(f * 0.35, hy + 0.42, z0 + l - 0.6); tagB.scale.setScalar(Math.min(1, k * 5) || 0.001); }, x.ease.linear);
      // off its peg: back, and round
      mean.visible = tagA.visible = tagB.visible = false; x.tween(260, (/** @type {number} */ k) => { fall = k; put(); }, x.ease.in); const l0 = 3.95, l1 = FAR - z0 + 0.35; await x.tween(190, (/** @type {number} */ k) => { hub.rotation.y = -f * k * 1.35; hub.position.y = hy + k * 0.05; hub.rotation.x = -k * 0.12; bat.scale.set(1 + k * 0.7, 1 + k * 1.7, l0 + (l1 - l0) * k); tip.position.z = l0 + (l1 - l0) * k; tip.scale.setScalar(1 + k * 0.6); }, x.ease.inOut);
      x.see('foe', 260); let last = -f * 1.35; await x.tween(170, (/** @type {number} */ k) => { const r = -f * 1.35 * (1 - k); for (let q = 0; q < 3; q++) { const a = last + ((r - last) * q) / 3; for (const u of [0.72, 0.88, 1]) x.spr({ p: L.localToWorld(x.V(Math.sin(a) * l1 * u, hy, z0 + Math.cos(a) * l1 * u)), tile: 'glow', c: u === 1 ? '#ffb09a' : RED, k: 1.4, s: [0.62, 0.1], life: 0.24, add: 0.25, a: 0.7 }); } last = r; hub.rotation.y = r; hub.rotation.x = -0.12 * (1 - k); }, x.ease.in);
      x.hit(0, 1); x.shake(0.8); x.shock(x.at(0.55), '#ffb09a', { r: 1.8 }); bits(x, x.at(0.55), [RED, '#ffffff', '#1fcf8f'], 14, 1.15); await x.tween(160, (/** @type {number} */ k) => { hub.rotation.y = f * k * (x.miss ? 0.5 : 0.16); }, x.ease.out);
      await x.tween(190, (/** @type {number} */ k) => { bat.scale.set(1.7 * (1 - k) + 0.001, 2.7 * (1 - k) + 0.001, l1 * (1 - k) + 0.001); tip.scale.setScalar(Math.max(0.001, 1.6 - k * 1.6)); L.position.y = -k * 3; }, x.ease.in);
    }));
  },
  // the key goes in, is turned and read once; ten minutes run out round it, it burns to nothing, and the lock shuts
  async 'session-keys'(x) {
    const f = flip(x), spot = x.home.clone().addScaledVector(x.dir, 2.3).add(near(x, 0.6)).setY(0.98), eye = x.home.clone().addScaledVector(x.dir, 1.15).add(near(x, 6.4)).setY(2.0), brass = x.mat('#ffc13a', { rough: 0.22, metal: 0.7, glow: 0.15 }), steel = x.mat('#dfe5ee', { rough: 0.22, metal: 0.8 });
    const lock = grp(x, x.mesh(x.geo('lock', () => fuse(rbox(1.5, 1.24, 0.5, 0.16), rbox(1.3, 0.1, 0.56, 0.03).translate(0, 0.42, 0), rbox(1.3, 0.1, 0.56, 0.03).translate(0, -0.42, 0))), x.mat(RED, { rough: 0.3 })), at(x.mesh(x.geo('plate', () => cyl(0.36, 0.08, 36).rotateX(PI / 2)), brass), 0, 0, 0.26), at(x.mesh(x.geo('hole', () => { const h = new x.THREE.Shape(); h.absarc(0, 0.06, 0.1, -0.9, PI + 0.9, false); h.lineTo(-0.09, -0.2); h.lineTo(0.09, -0.2); return slab(h, 0.04, 0.004, 1, 14); }), '#1a0f0c'), 0, 0, 0.305)), bow = grp(x, x.mesh(x.geo('shackle', () => { return fuse(tor(0.44, 0.1, 32, PI).translate(0, 0.42, 0), cyl(0.1, 0.62, 18).translate(-0.44, 0.12, 0), cyl(0.1, 0.42, 18).translate(0.44, 0.22, 0)); }), steel)); bow.position.set(0, 0.92, 0); lock.add(bow);
    const key = grp(x, x.mesh(x.geo('key', () => { const h = new x.THREE.Shape(); h.absarc(0, 0, 0.34, 0, PI * 2, false); for (const [a, b] of [[0, 0.13], [-0.13, -0.1], [0.13, -0.1]]) { const o = new x.THREE.Path(); o.absarc(a, b, 0.085, 0, PI * 2, true); h.holes.push(o); } return fuse(slab(h, 0.13, 0.03, 2, 24).rotateY(PI / 2).translate(0, 0, 1.05), cyl(0.07, 1.0, 16).rotateX(PI / 2).translate(0, 0, 0.32), tor(0.1, 0.035, 18).translate(0, 0, 0.68), rbox(0.09, 0.26, 0.12, 0.02).translate(0, -0.16, -0.08), rbox(0.09, 0.2, 0.1, 0.02).translate(0, -0.13, 0.1), rbox(0.09, 0.15, 0.08, 0.02).translate(0, -0.1, 0.24)); }), brass));
    // ten minutes, as ten marks round the lock
    const live = x.lit('#5c9bff', 1.7), spent = x.mat('#39404e'), marks = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 - ((i + 0.5) / 10) * PI * 2, m = x.mesh(x.geo('min', () => rbox(0.4, 0.13, 0.1, 0.04)), live); m.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42 + 0.22, -0.32); m.rotation.z = a - PI / 2; return m; }); const ringG = grp(x, ...marks);
    const slip = sheet(x, 'log', 2.3, 0.5, 552, 120, (/** @type {any} */ g) => { box(g, 5, 6, 542, 108, 24, NIGHT, '#5c9bff', 6); text(g, 'key', 34, 62, { size: 56, mono: true, color: '#a9c8ff' }); for (let i = 0; i < 6; i++) dot(g, 204 + i * 44, 62, 15, '#ffffff'); line(g, [[182, 62], [446, 62]], 'rgba(255,255,255,0)', 1); check(g, 502, 60, 28); }); slip.position.set(0, -0.98, 0.45); slip.scale.setScalar(0.001);
    const root = grp(x, lock, ringG, key, slip); root.position.copy(spot); root.rotation.y = Math.atan2(eye.x - spot.x, eye.z - spot.z) - f * 0.28; root.scale.setScalar(0.001); key.position.set(0, 0, 2.1);
    await x.prop(root, async () => {
      x.see([eye, x.home.clone().addScaledVector(x.dir, 1.12).setY(1.3)], 260); x.release(0); await x.tween(210, (/** @type {number} */ k) => { root.scale.setScalar(Math.max(0.001, k * 0.8)); ringG.rotation.z = (1 - k) * 2; }, x.ease.back);
      await x.tween(190, (/** @type {number} */ k) => { key.position.z = 2.1 - k * 1.5; }, x.ease.in); x.shake(0.15); x.sparks(root.localToWorld(x.V(0, 0, 0.4)), 8, 0.5);
      await x.tween(170, (/** @type {number} */ k) => { key.rotation.z = (k * PI) / 2; }, x.ease.inOut); const eyeP = root.localToWorld(x.V(0, 0, 0.6)); x.spr({ p: eyeP, tile: 'ring', c: '#a9c8ff', k: 1.8, s: [0.4, 3.4], life: 0.35, add: 0.4 }); x.light(eyeP, '#6aa3ff', 26); x.tween(170, (/** @type {number} */ k) => { slip.scale.setScalar(Math.max(0.001, k)); }, x.ease.back);
      // it expires: the marks go out one by one and the key goes with them
      await x.tween(420, (/** @type {number} */ k) => { marks.forEach((m, i) => { if (k * 10 > i) m.material = spent; }); const q = 1 - k; key.scale.set(Math.max(0.001, q), Math.max(0.001, q), 1 - k * 0.5); const p = key.localToWorld(x.V(x.rnd(-0.25, 0.25), x.rnd(-0.25, 0.25), x.rnd(0, 1.2))); x.spr({ p, v: x.V(x.rnd(-0.5, 0.5), x.rnd(0.8, 2.2), x.rnd(-0.5, 0.5)), tile: 'pixel', c: x.pick(['#ffc13a', '#ff8a3c', '#fff0c0']), k: 1.4, s: [0.14, 0.02], life: 0.5, add: 0.2 }); }, x.ease.linear); key.visible = false;
      await x.tween(110, (/** @type {number} */ k) => { bow.position.y = 0.92 - k * 0.42; }, x.ease.in); x.shake(0.3); x.ring(x.home, '#5c9bff', { r: 3.2 }); x.shock(x.from(0.5, 0), '#8fb8ff', { r: 2.2, ms: 420 }); x.aura(x.side, x.d.hue); for (let i = 0; i < x.some(8); i++) x.spr({ p: root.localToWorld(x.V(0, 0.6, 0.2)), v: x.sph(2.6), tile: 'spark', c: '#dbe7ff', k: 1.6, s: [0.3, 0.04], life: 0.35, long: 0.2, add: 0.4 });
      await x.wait(190); await x.tween(180, (/** @type {number} */ k) => { root.scale.setScalar(Math.max(0.001, 0.8 - k * 0.8)); }, x.ease.in);
    });
  },
};
