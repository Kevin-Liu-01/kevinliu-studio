// Claude of Tanks: a dart checked against a plate and its angle, an X-ray replay of a shell's way through a tank, one record that
// builds the whole tank, the switch that turns 7 against 7 into 14 against 14, and the five shells, each fired its own way.
import { text, box, line, dot, check, ramp } from '../ui.js';
import { OUT } from '../../gfx.js';
import { rbox, cyl, ball, tor, lathe, poly, slab, fuse } from '../../models/kit.js';

const PI = Math.PI, SAND = '#d8b377', DARK = '#2c2a24', AMBER = '#ffb43a', FAR = 7.046;
const grp = (/** @type {any} */ x, /** @type {any[]} */ ...kids) => { const g = new x.THREE.Group(); if (kids.length) g.add(...kids); return g; };
const at = (/** @type {any} */ m, px = 0, py = 0, pz = 0) => { m.position.set(px, py, pz); return m; };
/** Which way local x points at the camera on a lane, and a lane itself: z runs from who acts to who takes it. */
const flip = (/** @type {any} */ x) => (x.side === 'player' ? -1 : 1);
const lane = (/** @type {any} */ x, /** @type {any[]} */ ...kids) => { const g = grp(x, ...kids); g.position.copy(x.home); g.rotation.y = Math.atan2(x.dir.x, x.dir.z); return g; };
const near = (/** @type {any} */ x, k = 1) => x.right.clone().multiplyScalar(-flip(x) * k);
/** A painted sheet that shines by itself. */
const sheet = (/** @type {any} */ x, /** @type {string} */ key, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ pw, /** @type {number} */ ph, /** @type {any} */ draw) => { const m = x.mesh(x.geo(`p${w}x${h}`, () => new x.THREE.PlaneGeometry(w, h)), x.geo(`s:${key}`, () => new x.THREE.MeshBasicMaterial({ color: '#e4e4e4', map: x.pic(key, pw, ph, draw), transparent: true, fog: false, depthWrite: false }))); m.renderOrder = 4; return m; };
/** Smoke, flame and grit off a point. */
function boom(/** @type {any} */ x, /** @type {any} */ p, k = 1) {
  x.spr({ p, tile: 'burst', c: '#ffffff', k: 1.6, s: [0.3 * k, 1.5 * k, 1.1 * k], life: 0.12, add: 0.3 }); x.spr({ p, tile: 'burst', c: x.d.hue, k: 1.3, s: [0.4 * k, 2 * k, 1.3 * k], life: 0.18, add: 0 });
  for (let i = 0; i < x.some(7 * k); i++) { const v = x.sph(2.4 * k); v.y = Math.abs(v.y); x.spr({ p, v, tile: 'puff', c: x.pick(['#5d5348', '#8d8071', '#ffb066']), s: [0.25 * k, x.rnd(0.7, 1.2) * k], life: x.rnd(0.35, 0.7), add: 0, a: 0.8, drag: 3 }); }
}
/** A tank seen from the side, nose to +z, 4 long and 1.3 high: hull, tracks, turret, gun. */
const hull = () => fuse(slab(poly([[-1.5, 0.35, 0.05], [-1.3, 0.12, 0.05], [1.25, 0.12, 0.05], [1.62, 0.5, 0.04], [1.0, 0.82, 0.04], [-1.5, 0.82, 0.05]]), 1.1, 0.03, 1, 3).rotateY(-PI / 2), slab(poly([[-0.95, 0.84, 0.05], [0.5, 0.84, 0.04], [0.82, 1.02, 0.05], [0.4, 1.3, 0.05], [-0.9, 1.3, 0.08]]), 1.1, 0.04, 1, 3).rotateY(-PI / 2), cyl(0.075, 1.7, 14).rotateX(PI / 2).translate(0, 1.07, 1.6), cyl(0.12, 0.26, 14).rotateX(PI / 2).translate(0, 1.07, 2.36), cyl(0.2, 0.12, 14).translate(-0.24, 1.36, -0.3));
const tracks = () => fuse(...[-0.74, 0.74].map((s) => slab(poly([[-1.7, 0.34, 0.12], [-1.35, 0, 0.12], [1.35, 0, 0.12], [1.72, 0.42, 0.12], [1.5, 0.64, 0.08], [-1.6, 0.64, 0.08]]), 0.34, 0.02, 1, 4).rotateY(-PI / 2).translate(s, 0, 0)), ...[-0.94, 0.94].flatMap((s) => [-1.05, -0.52, 0, 0.52, 1.05].map((z) => cyl(0.2, 0.06, 14).rotateZ(PI / 2).translate(s, 0.27, z))));
/** The end of its gun, wherever that is now. */
const muzzle = (/** @type {any} */ x) => { const o = x.A.sides[x.side]?.m?.root.getObjectByName('port'); if (!o) return x.from(0.72, 1.4); o.updateWorldMatrix(true, false); return o.getWorldPosition(x.V()); };
const SHELLS = [['AP', '#c9ced6'], ['APCR', '#7fd08a'], ['HEAT', '#ff6a3c'], ['HE', '#ffd23c'], ['APFSDS', '#8fe0ff']];
/** One of the five, nose to +z, about a metre long: a solid shot, a light shot with a hard core, a finned charge, a fat bomb, a dart in its three petals. */
function shot(/** @type {any} */ x, /** @type {number} */ i) {
  const turned = (/** @type {number[][]} */ p) => lathe(p, 22).rotateX(PI / 2), brass = x.mat('#d9a441', { rough: 0.32, metal: 0.8 }), hue = SHELLS[i]?.[1] ?? '#ffffff', fins = (/** @type {number} */ n, /** @type {number} */ r, /** @type {number} */ z) => Array.from({ length: n }, (_, j) => slab(poly([[0.02, z], [r, z - 0.05], [r, z + 0.12], [0.02, z + 0.24]]), 0.018, 0.004, 1, 2).rotateX(PI / 2).rotateZ((j / n) * PI * 2));
  const m = grp(x, x.mesh(x.geo(`five${i}`, () => [
    () => turned([[0, -0.42], [0.15, -0.42], [0.155, 0.0], [0.13, 0.22], [0.07, 0.4], [0, 0.48]]),
    () => turned([[0, -0.4], [0.16, -0.4], [0.16, -0.28], [0.07, -0.2], [0.07, -0.02], [0.16, 0.06], [0.15, 0.16], [0.05, 0.42], [0, 0.5]]),
    () => fuse(turned([[0, -0.16], [0.05, -0.16], [0.15, -0.04], [0.155, 0.16], [0.05, 0.3], [0.035, 0.5], [0.05, 0.505], [0.05, 0.54], [0, 0.55]]), cyl(0.03, 0.36, 10).rotateX(PI / 2).translate(0, 0, -0.3), ...fins(6, 0.2, -0.46)),
    () => turned([[0, -0.4], [0.14, -0.4], [0.19, -0.2], [0.2, 0.05], [0.16, 0.28], [0.06, 0.42], [0.06, 0.48], [0, 0.49]]),
    () => fuse(cyl(0.035, 1.0, 12).rotateX(PI / 2), new x.THREE.ConeGeometry(0.035, 0.24, 12).rotateX(PI / 2).translate(0, 0, 0.62), ...fins(4, 0.15, -0.52)),
  ][i]?.()), x.mat(['#4a4f5a', '#5f9a68', '#c23a22', '#6d7a45', '#e6ebf2'][i], { rough: 0.35, metal: 0.55, glow: 0.08 })), x.mesh(x.geo(`fiveb${i}`, () => (i === 4 ? cyl(0.04, 0.05, 10).rotateX(PI / 2).translate(0, 0, -0.3) : fuse(tor(0.16, 0.022, 24).translate(0, 0, i === 2 ? 0.06 : -0.3), tor(i === 3 ? 0.195 : 0.155, 0.016, 24).translate(0, 0, i === 2 ? 0.13 : -0.04)))), i === 0 ? brass : x.mat(hue, { glow: 0.55 })));
  if (i === 4) m.add(...[0, 1, 2].map((j) => { const q = x.mesh(x.geo('fivep', () => slab(poly([...Array.from({ length: 7 }, (_, a) => [Math.sin(-0.96 + a * 0.32) * 0.17, Math.cos(-0.96 + a * 0.32) * 0.17]), ...Array.from({ length: 7 }, (_, a) => [Math.sin(0.96 - a * 0.32) * 0.05, Math.cos(0.96 - a * 0.32) * 0.05])]), 0.34, 0.012, 1, 4)), x.mat(j ? '#6d7a45' : '#8a9a58', { rough: 0.5 })); q.rotation.z = j * 2.094 + 0.3; q.userData.z = q.rotation.z; return q; }));
  return m;
}
/** The shell: a turned nose and a driving band. */
const shellG = () => lathe([[0, -0.42], [0.15, -0.42], [0.16, -0.3], [0.19, -0.27], [0.19, -0.2], [0.16, -0.17], [0.16, 0.08], [0.12, 0.28], [0.05, 0.44], [0, 0.48]], 24).rotateX(PI / 2);


/** @type {Record<string, any>} */
export const shaders = {
  // a body seen through: bright where it turns away, with a scan line crossing it
  xray: { transparent: true, depthWrite: false, side: 2, uniforms: { uA: { value: 0 }, uS: { value: -3 } }, vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix*mv; }', fragmentShader: `uniform float uA, uS; varying vec3 vN, vV, vP; void main(){ float f = pow(clamp(1. - abs(dot(normalize(vN), normalize(vV))), 0., 1.), 1.4), s = smoothstep(.2, 0., abs(vP.z - uS)); vec3 c = mix(vec3(.16, .42, .95), vec3(.75, .93, 1.), clamp(f + s, 0., 1.)); gl_FragColor = vec4(c*(.8 + f*.7 + s), clamp((.13 + f*.62 + s*.5)*uA, 0., 1.)); ${OUT} }` },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // a slab of armour stands in the way at an angle; the dart sheds its three petals and goes through it
  async 'sabot-round'(x) {
    const { THREE } = x, f = flip(x), h = 1.3, lean = 0.6, pz = 4.3, hit = x.home.clone().addScaledVector(x.dir, pz).setY(h);
    const steel = x.mat('#8d98a6', { rough: 0.34, metal: 0.55 }), plate = grp(x, x.mesh(x.geo('plate', () => rbox(2.3, 2.1, 0.26, 0.04)), steel), x.mesh(x.geo('bolts', () => fuse(...[-0.95, 0, 0.95].flatMap((a) => [-0.86, 0.86].map((b) => cyl(0.09, 0.36, 6).rotateX(PI / 2).translate(a, b, 0))))), x.mat('#3b434e', { rough: 0.4, metal: 0.6 })), at(x.mesh(x.geo('band', () => rbox(2.34, 0.2, 0.3, 0.03)), x.mat(AMBER, { glow: 0.25 })), 0, 0.6, 0));
    const holes = grp(x, ...[-0.15, 0.15].flatMap((z) => [at(x.mesh(x.geo('hole', () => tor(0.17, 0.05, 24)), x.lit('#ff7a1c', 2.6)), 0, 0, z), at(x.mesh(x.geo('bore', () => cyl(0.17, 0.02, 24).rotateX(PI / 2)), '#14100c'), 0, 0, z)])); holes.visible = false; plate.add(holes); plate.rotation.x = lean;
    // the line of the shot, the line the plate faces, and the angle between them, checked
    const gauge = sheet(x, `gauge${f}`, 2.6, 2.6, 512, 512, (/** @type {any} */ g) => {
      const X = (/** @type {number} */ q) => 256 + q * f, R = 218, nx = X(R * Math.cos(lean)), ny = 256 - R * Math.sin(lean); g.fillStyle = 'rgba(12,16,26,.94)'; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, R, f > 0 ? -lean : PI, f > 0 ? 0 : PI + lean); g.closePath(); g.fill();
      line(g, [[X(R), 256], [256, 256]], '#fff', 8); g.setLineDash([16, 14]); g.strokeStyle = AMBER; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 256); g.lineTo(nx, ny); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(256, 256, 120, f > 0 ? -lean : PI, f > 0 ? 0 : PI + lean); g.strokeStyle = AMBER; g.lineWidth = 12; g.stroke(); text(g, '34°', X(166), 206, { size: 62, weight: 800, color: '#fff', align: 'center' });
    }); gauge.position.set(f * 1.3, h, pz); gauge.rotation.y = f * PI / 2;
    const base = lane(x, at(plate, 0, -1.8, pz), gauge); gauge.scale.setScalar(0.001);
    const petal = x.geo('petal', () => { const p = []; for (let i = 0; i <= 6; i++) { const a = -0.98 + i * 0.327; p.push([Math.sin(a) * 0.2, Math.cos(a) * 0.2]); } for (let i = 6; i >= 0; i--) { const a = -0.98 + i * 0.327; p.push([Math.sin(a) * 0.07, Math.cos(a) * 0.07]); } return slab(poly(p), 0.6, 0.015, 1, 4); });
    const dart = grp(x, x.mesh(x.geo('dart', () => fuse(cyl(0.05, 1.3, 14).rotateX(PI / 2), new THREE.ConeGeometry(0.05, 0.3, 14).rotateX(PI / 2).translate(0, 0, 0.8), ...[0, 1, 2, 3].map((i) => slab(poly([[0.03, -0.66], [0.2, -0.7], [0.2, -0.5], [0.03, -0.3]]), 0.02, 0.004, 1, 2).rotateX(PI / 2).rotateZ(i * PI / 2)))), x.mat('#e6ebf2', { rough: 0.2, metal: 0.7, glow: 0.12 })), at(x.mesh(x.geo('trace', () => ball(0.09, 14)), x.lit('#ffb45a', 3)), 0, 0, -0.72)); const petals = [0, 1, 2].map((i) => { const m = x.mesh(petal, x.mat(i ? '#6d7a45' : '#8a9a58', { rough: 0.5 })); m.rotation.z = i * 2.094 + 0.3; dart.add(m); return m; });
    dart.visible = false; dart.scale.setScalar(1.6);
    await x.prop(base, () => x.prop(dart, async () => {
      x.see([x.mid(0.47, 1.75).add(near(x, 6.3)), x.mid(0.68, 1.2)], 300); x.dust(hit, 8); await x.tween(260, (/** @type {number} */ k) => { plate.position.y = -1.8 + (h + 1.8) * k; }, x.ease.back);
      x.tween(200, (/** @type {number} */ k) => { gauge.scale.setScalar(Math.max(0.001, k)); }, x.ease.back); await x.wait(280);
      const a = x.from(0.72, 1.4), b = x.at(0.55, 0.1), muzzle = a.clone(); x.release(-0.2); boom(x, muzzle, 1.2); x.ring(x.home, '#e9d6b4', { r: 3 }); x.light(muzzle, '#ffb45a', 40); dart.visible = true; dart.position.copy(a); dart.lookAt(hit);
      const spin = petals.map((m) => ({ m, z: m.rotation.z }));
      await x.tween(430, (/** @type {number} */ k) => { dart.position.lerpVectors(a, hit, k); const o = Math.max(0, (k - 0.3) / 0.7); for (const { m, z } of spin) { m.position.set(-Math.sin(z) * o * 0.9, Math.cos(z) * o * 0.9, -o * o * 2.2); m.rotation.x = -o * 2.6; } x.spr({ p: dart.position, tile: 'glow', c: '#ffb45a', k: 1.5, s: [0.34, 0], life: 0.25, add: 0.6 }); }, x.ease.linear);
      // through: the plate rings, a hot hole, a cone of splinters out of the far side
      holes.visible = true; x.shock(hit, '#ffd9a0', { r: 1.5, ms: 260 }); boom(x, hit, 0.9); x.sparks(hit, 26, 1.1); x.shake(0.4); for (const { m } of spin) m.visible = false;
      for (let i = 0; i < x.some(12); i++) x.block({ p: hit, v: x.dir.clone().multiplyScalar(x.rnd(5, 10)).add(x.sph(2.2)), c: x.pick(['#ff9a3c', '#8d98a6', '#5c6673']), s: x.V(0.12, 0.07, 0.16), life: 0.7 });
      x.tween(260, (/** @type {number} */ k) => { plate.rotation.x = lean + Math.sin(k * 9) * 0.12 * (1 - k); gauge.scale.setScalar(Math.max(0.001, 1 - k)); }); x.see('foe', 260); dart.lookAt(b);
      await x.tween(150, (/** @type {number} */ k) => { dart.position.lerpVectors(hit, b, k); x.spr({ p: dart.position, tile: 'glow', c: '#ff8a1f', k: 2, s: [0.5, 0], life: 0.2, add: 0.5 }); }, x.ease.linear);
      x.hit(0, 1); boom(x, b, 1.5); dart.visible = false; for (let i = 0; i < x.some(10); i++) x.spr({ p: b, v: x.dir.clone().multiplyScalar(x.rnd(4, 9)).add(x.sph(2)), tile: 'spark', c: '#ffd9a0', k: 2, s: [0.4, 0.05], life: 0.4, long: 0.3, add: 0.4 });
      await x.tween(260, (/** @type {number} */ k) => { plate.rotation.x = lean + k * 0.9; plate.position.y = h - k * 2.6; }, x.ease.in);
    }));
  },
  // the replay: a tank of glass, the shell's path drawn through it, each part it meets turning red; then the path goes on into the foe
  async killcam(x) {
    const f = flip(x), y = 2.08, zc = 3.45, parts = ['Armor', 'Breech', 'Engine'], when = [0.3, 0.52, 0.74];
    const c0 = x.mid(zc / FAR, 2.05), s = x.screen({ at: c0.clone().add(near(x, -1.15)), w: 4.6, px: [1024, 660], body: '#0a0d14', yaw: Math.atan2(near(x).x, near(x).z), draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#0a1220'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(110,170,255,.13)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= W; i += 64) { g.moveTo(i, 0); g.lineTo(i, H); } for (let i = 0; i <= H; i += 64) { g.moveTo(0, i); g.lineTo(W, i); } g.stroke();
      text(g, 'Killcam', 44, 58, { size: 54, weight: 800, color: '#fff' }); dot(g, W - 60, 56, 16, t % 0.6 < 0.4 ? '#ff3fae' : '#5a2445'); for (const [a, b] of [[24, 24], [W - 24, 24], [24, H - 24], [W - 24, H - 24]]) line(g, [[a + (a < 90 ? 40 : -40), b], [a, b], [a, b + (b < 90 ? 40 : -40)]], '#fff', 5);
      parts.forEach((q, i) => { const on = t > 0.2 + when[i] * 0.62, X = 56 + i * 316; box(g, X, H - 96, 290, 68, 14, on ? '#ff2f4e' : '#16233a'); text(g, q, X + 145, H - 61, { size: 44, weight: 700, align: 'center', color: on ? '#fff' : '#8fb4e8' }); });
    } });
    const ray = x.shader('xray'), ghost = x.mesh(x.geo('ghost', () => fuse(hull(), tracks())), ray); ghost.scale.setScalar(1.02); ghost.renderOrder = 8;
    const cool = x.lit('#7fb4ff', 0.75), hot = x.lit('#ff2f4e', 2.4), part = { a: x.mesh(x.geo('pa', () => rbox(1.0, 0.5, 0.1, 0.03).rotateX(-0.7)), cool), b: x.mesh(x.geo('pb', () => fuse(cyl(0.17, 0.62, 18).rotateX(PI / 2), rbox(0.44, 0.36, 0.26, 0.05), cyl(0.09, 0.5, 12).rotateX(PI / 2).translate(0, 0, 0.5))), cool), c: x.mesh(x.geo('pc', () => fuse(rbox(0.7, 0.34, 0.6, 0.05), ...[-0.2, 0, 0.2].flatMap((z) => [-0.24, 0.24].map((q) => cyl(0.08, 0.34, 10).rotateZ(q > 0 ? -0.5 : 0.5).translate(q, 0.24, z))), cyl(0.2, 0.08, 18).rotateX(PI / 2).translate(0, 0, 0.36))), cool) };
    // it enters by the nose, drops through the turret ring and out by the engine
    const at3 = [[0, 0.62, -1.45], [0, 0.72, -0.1], [0, 0.55, 1.05]], wreck = [part.a, part.b, part.c]; wreck.forEach((m, i) => { const [px, py, pz] = at3[i]; m.position.set(px, py, pz); m.renderOrder = 9; });
    const tank = grp(x, ghost, ...wreck); ghost.rotation.y = PI; tank.position.set(0, y - 0.66, zc);
    const shell = x.mesh(x.geo('shell', shellG), x.mat('#ffd6ec', { metal: 0.5, rough: 0.2, glow: 0.5 })), path = x.mesh(x.geo('path', () => cyl(0.035, 1, 10).rotateX(PI / 2).translate(0, 0, 0.5)), x.lit('#ff5cbc', 2.6)); path.renderOrder = shell.renderOrder = 10;
    const L = lane(x, tank, shell, path), end = FAR + 1.6; tank.scale.setScalar(0.001); shell.visible = path.visible = false; ray.uniforms.uA.value = 1;
    const run = (/** @type {number} */ z) => { shell.position.set(0, y, z); shell.rotation.z = z * 5; path.position.set(0, y, 0.6); path.scale.z = Math.max(0.01, z - 0.8); };
    await x.prop(L, async () => {
      x.see([c0.clone().add(near(x, 6.8)).setY(2.0), c0.clone().setY(1.72)], 300); s.open(200); x.release(); await x.tween(220, (/** @type {number} */ k) => { tank.scale.setScalar(Math.max(0.001, k)); }, x.ease.back); shell.visible = path.visible = true;
      const did = [false, false, false]; await x.tween(700, (/** @type {number} */ k) => { run(0.6 + k * 4.9); ray.uniforms.uS.value = -(0.6 + k * 4.9 - zc); when.forEach((q, i) => { if (k > q && !did[i]) { did[i] = true; wreck[i].material = hot; const p = wreck[i].getWorldPosition(x.V()); x.sparks(p, 10, 0.6); x.spr({ p, tile: 'burst', c: '#ff2f4e', k: 1.6, s: [0.2, 0.9, 0.5], life: 0.2, add: 0.2 }); } }); }, x.ease.linear);
      x.see('foe', 260); s.close(160); x.tween(180, (/** @type {number} */ k) => { ray.uniforms.uA.value = 1 - k; for (const m of wreck) m.scale.setScalar(Math.max(0.001, 1 - k)); }); await x.wait(130);
      const b = x.at(0.6, 0), over = L.worldToLocal(b.clone()); await x.tween(150, (/** @type {number} */ k) => { run(5.5 + (end - 5.5) * k); shell.position.x = over.x * k; }, x.ease.linear);
      x.hit(0, 1); x.shock(b, '#ff8ad0', { r: 1.6 }); shell.visible = false;
      // the parts it wrecked come out of the far side
      const red = x.mat('#ff2f4e', { rough: 0.35, metal: 0.3, glow: 0.35 }); for (const m of wreck) m.material = red;
      const fly = wreck.map((m) => ({ m, v: x.V(x.rnd(1.2, 2) * f, x.rnd(2.6, 3.8), [-1.9, 0.5, 2.1][wreck.indexOf(m)]), w: x.rnd(3, 6) })); await x.tween(560, (/** @type {number} */ k) => { path.scale.x = path.scale.y = Math.max(0, 1 - k * 1.6); for (const { m, v, w } of fly) { m.position.set(over.x + v.x * k, 0.66 + v.y * k - 4.2 * k * k, FAR - zc + v.z * k); m.scale.setScalar(Math.min(1.1, k * 8) * (k > 0.8 ? (1 - k) * 5 : 1) + 0.001); m.rotation.set(k * w, k * w * 0.6, 0); } }, x.ease.linear);
      path.scale.x = path.scale.y = 1;
    });
  },
  // one record: armour, gun, crew and look leave their rows as solid things and lock onto the tank
  async 'one-spec'(x) {
    const rows = ['Armor', 'Gun', 'Crew', 'Look'], go = [0.24, 0.38, 0.52, 0.66], camo = (/** @type {any} */ g, /** @type {number} */ X, /** @type {number} */ Y, /** @type {number} */ w, /** @type {number} */ h) => { box(g, X, Y, w, h, 12, SAND); g.save(); g.beginPath(); g.roundRect(X, Y, w, h, 12); g.clip(); for (const [a, b, r, c] of [[0.2, 0.3, 0.22, '#7a5a33'], [0.62, 0.7, 0.28, '#a87c45'], [0.85, 0.2, 0.2, '#7a5a33'], [0.4, 0.95, 0.2, '#efd9a8']]) { g.fillStyle = c; g.beginPath(); g.ellipse(X + a * w, Y + b * h, r * w, r * h * 1.6, 0.5, 0, 7); g.fill(); } g.restore(); };
    const s = x.screen({ at: x.home.clone().addScaledVector(x.dir, 2.25).add(near(x, 1.35)).setY(1.3), w: 2.1, px: [800, 720], body: '#c79a55', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, W, H); g.fillStyle = DARK; g.fillRect(0, 0, W, 116); for (let i = -1; i < 14; i++) { g.fillStyle = AMBER; g.beginPath(); g.moveTo(i * 70, 132); g.lineTo(i * 70 + 35, 132); g.lineTo(i * 70 + 55, 112); g.lineTo(i * 70 + 20, 112); g.fill(); } text(g, 'One spec', 40, 58, { size: 64, weight: 800, color: '#fff' });
      rows.forEach((q, i) => { const y = 184 + i * 110, on = ramp(t, go[i] - 0.12, go[i]); box(g, 28, y - 48, W - 56, 97, 18, on > 0.5 ? '#ffe7bd' : '#f1e5cd', on > 0.5 ? AMBER : '', 5); text(g, q, 56, y, { size: 56, weight: 700, color: DARK }); if (i === 0) for (let k = 0; k < 5; k++) box(g, 370 + k * 74, y - 30, 60, 60, 8, k < 4 ? '#7f8a97' : '#d9cdb4'); if (i === 1) { box(g, 370, y - 17, 270, 34, 8, '#7f8a97'); box(g, 630, y - 27, 100, 54, 8, DARK); } if (i === 2) for (let k = 0; k < 4; k++) { dot(g, 400 + k * 84, y - 10, 21, '#6d7a45'); box(g, 370 + k * 84, y + 12, 60, 24, 12, '#6d7a45'); } if (i === 3) camo(g, 370, y - 38, 356, 76); });
      ['Garage', 'Bots', 'Battle'].forEach((q, i) => { const k = ramp(t, 0.82 + i * 0.07, 0.95 + i * 0.07), X = 44 + i * 246; check(g, X + 24, 656, 24, { color: k > 0.4 ? '#3f9b4c' : '#d9cdb4', k: Math.max(0.3, k) }); text(g, q, X + 58, 658, { size: 44, weight: 700, color: DARK }); });
    } });
    const face = x.geo('camoM', () => new x.THREE.MeshStandardMaterial({ map: x.pic('camo', 256, 192, (/** @type {any} */ g) => camo(g, 0, 0, 256, 192)), roughness: 0.6 }));
    const thing = [
      () => grp(x, x.mesh(x.geo('spl', () => rbox(0.95, 0.8, 0.14, 0.05)), x.mat('#8d98a6', { rough: 0.3, metal: 0.6 })), x.mesh(x.geo('spb', () => fuse(...[-0.36, 0.36].flatMap((a) => [-0.29, 0.29].map((b) => cyl(0.06, 0.22, 6).rotateX(PI / 2).translate(a, b, 0))))), x.mat(AMBER, { metal: 0.5 }))),
      () => { const g = grp(x, x.mesh(x.geo('shell', shellG), x.mat('#d59a3a', { metal: 0.8, rough: 0.22 }))); g.scale.setScalar(1.3); return g; },
      () => grp(x, x.mesh(x.geo('helm', () => fuse(new x.THREE.SphereGeometry(0.36, 24, 12, 0, PI * 2, 0, PI * 0.52), tor(0.37, 0.045, 28).rotateX(PI / 2), rbox(0.14, 0.26, 0.2, 0.05).translate(0.35, -0.08, 0), rbox(0.14, 0.26, 0.2, 0.05).translate(-0.35, -0.08, 0))), x.mat('#6d7a45', { rough: 0.55 }))),
      () => grp(x, x.mesh(x.geo('swatch', () => rbox(0.9, 0.7, 0.08, 0.03)), face)),
    ];
    x.see([x.home.clone().addScaledVector(x.dir, 1.0).add(near(x, 6.6)).setY(1.9), x.home.clone().addScaledVector(x.dir, 1.05).setY(1.35)], 260); s.open(200);
    await Promise.all(thing.map(async (make, i) => {
      await x.wait(go[i] * 1000); const m = make(), a = s.point(500, 184 + i * 110, 0.3), b = x.from([0.42, 0.72, 1.0, 0.5][i], [0.9, 1.0, 0, 0.2][i]).add(near(x, [0.4, 0.2, 0.2, 1.1][i])); if (i === 0) x.release(0);
      await x.prop(m, async () => { await x.tween(330, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * PI) * 0.7; m.rotation.set(k * PI * 2, k * PI * 2, 0); m.scale.setScalar((0.6 + Math.sin(k * PI) * 0.55 + k * 0.3) * (i === 1 ? 1.3 : 1)); }, x.ease.inOut); x.ring(x.home, AMBER, { r: 1.9, ms: 300 }); x.shock(b, '#ffd9a0', { r: 0.9, ms: 240 }); x.sparks(b, 9, 0.6); await x.tween(120, (/** @type {number} */ k) => m.scale.setScalar(Math.max(0.001, 0.9 * (1 - k)))); });
    }));
    x.A.bob(x.side); x.ring(x.home, x.d.hue, { r: 3 }); x.aura(x.side, AMBER); await x.wait(260); await s.close();
  },
  // seven roll up, the switch is thrown, seven more roll up behind them, and all fourteen fire
  async 'column-fire'(x) {
    const { THREE } = x, f = flip(x), n = x.hits, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = x.V(), P = x.V();
    const bodies = x.inst(x.geo('mini', () => hull().scale(0.24, 0.27, 0.24)), x.mat(SAND, { rough: 0.55 }), 14), treads = x.inst(x.geo('minit', () => tracks().scale(0.24, 0.27, 0.24)), x.mat(DARK, { rough: 0.7 }), 14), t0 = Array.from({ length: 14 }, () => 0), back = Array.from({ length: 14 }, () => 0);
    const spot = (/** @type {number} */ i) => [((i % 7) - 3) * 0.78 + (i > 6 ? 0.39 : 0), i > 6 ? 1.75 : 2.7 - Math.abs((i % 7) - 3) * 0.13];
    const place = () => { for (let i = 0; i < 14; i++) { const [a, z] = spot(i), k = t0[i]; P.set(a, 0, z - (1 - k) * (i > 6 ? 2.9 : 2.2)); P.z -= back[i] * 0.16; S.setScalar(k > 0 ? Math.min(1, k * 4) * 1 : 0.0001); M.compose(P, Q, S); bodies.setMatrixAt(i, M); treads.setMatrixAt(i, M); back[i] *= 0.86; } bodies.instanceMatrix.needsUpdate = treads.instanceMatrix.needsUpdate = true; };
    place(); for (const m of [bodies, treads]) { m.position.copy(x.home); m.rotation.y = Math.atan2(x.dir.x, x.dir.z); }
    // the switch
    const knob = grp(x, x.mesh(x.geo('knob', () => cyl(0.3, 0.2, 32).rotateX(PI / 2)), x.mat('#ffffff', { rough: 0.25 })), at(x.mesh(x.geo('knobr', () => tor(0.17, 0.03, 28)), x.mat(AMBER, { glow: 0.5 })), 0, 0, 0.1)), track = x.mesh(x.geo('track', () => rbox(1.35, 0.72, 0.16, 0.36)), x.mat(DARK, { rough: 0.4 })), word = (/** @type {string} */ q, /** @type {number} */ px, /** @type {string} */ c) => at(sheet(x, `w${q}`, 1.45, 0.62, 300, 128, (/** @type {any} */ g) => { box(g, 6, 10, 288, 108, 30, c); text(g, q, 150, 66, { size: 74, weight: 800, align: 'center', color: '#fff' }); }), px, 0, 0.02);
    const sw = grp(x, track, knob, word('7 v 7', -1.5, '#5c5140'), word('14 v 14', 1.5, '#e8701a')), look = [x.home.clone().addScaledVector(x.dir, -0.4).add(near(x, 5.6)).setY(2.75), x.mid(0.52, 1.35)]; sw.position.copy(x.mid(f > 0 ? 0.6 : 0.42, 2.55)); knob.position.set(-0.32, 0, 0.12); sw.scale.setScalar(0.001);
    await x.prop(bodies, () => x.prop(treads, () => x.prop(sw, async () => {
      x.see(look, 320); x.release(0.1); x.tween(240, (/** @type {number} */ k) => { sw.scale.setScalar(Math.max(0.001, k * 0.8)); }, x.ease.back); const turn = () => { sw.lookAt(look[0]); };
      const roll = (/** @type {number} */ k) => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); }, grit = () => { if (Math.random() < 0.4) x.dust(bodies.localToWorld(x.V(x.rnd(-2.6, 2.6), 0, 1.4)), 1, 0.5); };
      // both rows drive up at a tank's pace and stop
      await x.tween(960, (/** @type {number} */ k) => { turn(); for (let i = 0; i < 7; i++) t0[i] = roll(k * 1.2 - i * 0.033); place(); grit(); }, x.ease.linear);
      x.tween(150, (/** @type {number} */ k) => { knob.position.x = -0.32 + k * 0.64; }, x.ease.inOut); x.shock(sw.position, AMBER, { r: 0.9, ms: 240 });
      await x.tween(900, (/** @type {number} */ k) => { for (let i = 7; i < 14; i++) t0[i] = roll(k * 1.2 - (i - 7) * 0.033); place(); grit(); }, x.ease.linear); x.dust(x.mid(0.25, 0), 10, 1.6); x.shake(0.25);
      const world = (/** @type {number} */ i) => bodies.localToWorld(x.V(spot(i)[0], 0.32, spot(i)[1] + 0.6));
      for (let v = 0; v < n; v++) {
        if (v === n - 1) x.see([x.mid(0.32, 1.9).add(near(x, 4.4)), x.at(0.5).setY(1.1)], 320);
        for (let i = 0; i < 14; i++) x.wait(((i * 5) % 14) * 9).then(() => { const a = world(i), b = x.at(x.rnd(0.2, 0.9), 0.3).addScaledVector(x.right, x.rnd(-0.6, 0.6)), q = 0.15; back[i] = 1; x.spr({ p: a, tile: 'burst', c: '#ffe2a8', k: 1.8, s: [0.12, 0.55, 0.2], life: 0.1, add: 0.3 }); x.spr({ p: a, v: x.dir.clone().multiplyScalar(0.8).setY(0.7), tile: 'puff', c: '#d8cbb4', s: [0.15, 0.5], life: 0.5, add: 0, a: 0.6, drag: 2 }); for (let j = 0; j < 2; j++) x.spr({ p: a, v: b.clone().sub(a).divideScalar(q), tile: 'spark', c: j ? '#ffffff' : x.d.hue, k: 2, s: j ? [0.2, 0.2] : [0.42, 0.42], life: q, long: 0.05, add: 0.2 }); x.wait(q * 1000).then(() => x.spr({ p: b, tile: 'burst', c: x.pick(['#ffffff', x.d.hue, '#ffd27a']), k: 1.4, s: [0.15, 0.8, 0.4], life: 0.13, add: 0.2 })); });
        await x.tween(270, place, x.ease.linear); x.dust(x.ground, 5); x.hit(v, n);
      }
      x.tween(220, (/** @type {number} */ k) => { sw.scale.setScalar(Math.max(0.001, 0.8 - k * 0.8)); }); await x.tween(260, (/** @type {number} */ k) => { place(); bodies.position.y = treads.position.y = -k * 0.5; }, x.ease.in);
    })));
  },
  // five kinds hang over it, each with its name; they drop into the breech one by one and every one kills its own way
  async 'five-shells'(x) {
    const n = x.hits, yaw = Math.atan2(near(x).x, near(x).z), rack = SHELLS.map(([q = '', c = ''], i) => { const m = shot(x, i), tag = at(sheet(x, `five:${q}`, 0.78, 0.25, 312, 100, (/** @type {any} */ g) => { box(g, 4, 4, 304, 92, 20, '#1d1a14', c, 7); text(g, q, 156, 53, { size: 66, weight: 800, color: '#ffffff', align: 'center' }); }), 0, 0, 0), g = grp(x, m, tag); m.rotation.y = Math.atan2(x.dir.x, x.dir.z); tag.rotation.y = yaw; tag.position.y = -0.36; g.scale.setScalar(0.001); return { g, m, tag }; });
    const home = x.from(0.95, -0.4), spot = (/** @type {number} */ i) => x.home.clone().addScaledVector(x.dir, 3.15 - i * 0.92).setY(3.1).add(near(x, 0.5)), q = x.V(), land = (/** @type {number} */ i, p = x.at(0.5, 0)) => { x.hit(i, n); x.sparks(p, 10); };
    x.see([x.mid(0.43, 2.2).add(near(x, 9.7)), x.mid(0.43, 1.75)], 320);
    /** From the gun to the foe: nose along its path, a tail of its colour. */
    const go = (/** @type {any} */ m, /** @type {any} */ a, /** @type {any} */ b, /** @type {number} */ ms, arc = 0, /** @type {string} */ c = '#ffb45a', size = 0.3, spin = 0) => x.tween(ms, (/** @type {number} */ k) => { m.position.lerpVectors(a, b, k); m.position.y += 4 * arc * k * (1 - k); q.lerpVectors(a, b, k + 0.02); q.y += 4 * arc * (k + 0.02) * (0.98 - k); m.lookAt(q); m.rotateZ(k * spin); for (let j = 0; j < 2; j++) x.spr({ p: m.position, tile: 'glow', c, k: 1.5, s: [size, 0], life: 0.2, add: 0.5 }); if (arc) x.spr({ p: m.position, tile: 'puff', c: '#d8cbb4', s: [0.22, 0.8], life: 0.5, add: 0, a: 0.65 }); }, x.ease.linear);
    const fly = [
      async (/** @type {any} */ m, /** @type {any} */ a) => { const b = x.at(0.5, 0.1).addScaledVector(x.right, -0.3); await go(m, a, b, 230, 0, '#e8edf5', 0.24, 9); land(0, b); x.spr({ p: b, tile: 'burst', c: '#ffffff', k: 1.3, s: [0.2, 1.0, 0.6], life: 0.13, add: 0.3 }); for (let i = 0; i < x.some(8); i++) x.block({ p: b, v: x.dir.clone().multiplyScalar(x.rnd(3, 7)).add(x.sph(2)), c: x.pick(['#8d98a6', '#5c6673', '#ffb45a']), s: x.V(0.1, 0.06, 0.16), life: 0.7 }); x.shake(0.3); await go(m, b, b.clone().addScaledVector(x.dir, 2.4), 90, 0, '#e8edf5', 0.2); },
      async (/** @type {any} */ m, /** @type {any} */ a) => { const b = x.at(0.72, 0.2).addScaledVector(x.right, 0.25); await go(m, a, b, 150, 0, '#8dffa4', 0.4, 12); land(1, b); x.spr({ p: b, tile: 'star', c: '#d6ffdf', k: 1.6, s: [0.3, 1.5, 0.3], life: 0.18, add: 0.4 }); x.shake(0.3); await go(m, b, b.clone().add(x.V(0, 4.2, 0)).addScaledVector(x.right, 1.6), 260, 0, '#8dffa4', 0.36, 20); },
      async (/** @type {any} */ m, /** @type {any} */ a) => { const b = x.at(0.55, 0.9), e = x.at(0.55, -1.7); await go(m, a, b, 330, 0.1, '#ff8a3c', 0.36, 7); m.visible = false; const jet = x.mesh(x.geo('jet', () => lathe([[0.3, 0], [0.1, 0.12], [0.045, 0.6], [0.015, 1], [0, 1.02]], 20).rotateX(PI / 2)), x.lit('#ffb27a', 2.2)); jet.position.copy(b); jet.lookAt(e); x.spr({ p: b, tile: 'burst', c: '#ff7a3c', k: 1.4, s: [0.3, 1.5, 1.1], life: 0.2, add: 0.2 }); await x.prop(jet, async () => { let on = false; await x.tween(230, (/** @type {number} */ k) => { const w = k < 0.6 ? 1 : (1 - k) / 0.4; jet.scale.set(w + 0.001, w + 0.001, b.distanceTo(e) * Math.min(1, k * 4) + 0.01); if (k > 0.22 && !on) { on = true; land(2); x.shake(0.45); } if (k < 0.7) x.spr({ p: e, v: x.dir.clone().multiplyScalar(x.rnd(3, 8)).add(x.sph(1.6)), tile: 'spark', c: '#ffb27a', k: 1.8, s: [0.3, 0.02], life: 0.3, long: 0.25, add: 0.4 }); }, x.ease.linear); }); },
      async (/** @type {any} */ m, /** @type {any} */ a) => { const b = x.at(0.6, 0.1); await go(m, a, b, 520, 1.9, '#ffd23c', 0.3, 3); m.visible = false; land(3, b); boom(x, b, 2); x.ring(x.ground, '#ffb43a', { r: 4, ms: 460 }); x.dust(x.ground, 18, 2.2); x.light(b, '#ffb43a', 34); x.shake(0.75); for (let i = 0; i < x.some(12); i++) x.block({ p: x.ground.clone().setY(0.2), v: x.sph(4).setY(x.rnd(3, 7)), c: x.pick(['#6d7a45', '#5d5348', '#ffb43a']), s: x.V(0.16, 0.12, 0.2), life: 0.9 }); },
      async (/** @type {any} */ m, /** @type {any} */ a) => { const b = x.at(0.55, 0.1), petals = m.children.slice(2), c = a.clone().lerp(b, 0.62), far = b.clone().addScaledVector(x.dir, 3); m.scale.setScalar(1.5); x.tween(300, (/** @type {number} */ k) => { for (const p of petals) { const z = p.userData.z; p.position.set(-Math.sin(z) * k * 1.0, Math.cos(z) * k * 1.0, -k * k * 1.6); p.rotation.x = -k * 2.4; p.scale.setScalar(1 - k * 0.5); } }, x.ease.out).then(() => { for (const p of petals) p.visible = false; }); await go(m, a, c, 210, 0, '#8fe0ff', 0.4); await go(m, c, b, 90, 0, '#8fe0ff', 0.5); land(4, b); x.tear(b, 0.75); x.shake(0.95); x.shock(b, '#8fe0ff', { r: 2 }); boom(x, b, 1.4); x.ring(x.ground, '#8fe0ff', { r: 4.4, ms: 520 }); for (let i = 0; i < 3; i++) { const h = x.mesh(x.geo('fiveh', () => tor(1, 0.03, 60)), x.lit(i % 2 ? '#ffffff' : '#8fe0ff', 1.4)); h.position.copy(b).addScaledVector(x.dir, 0.5 + i * 0.75); h.rotation.y = Math.atan2(x.dir.x, x.dir.z); x.wait(i * 35).then(() => x.prop(h, () => x.tween(300, (/** @type {number} */ k) => { const w = (0.2 + k * (1.3 - i * 0.2)); h.scale.set(w, w, Math.max(0.05, 1 - k)); }, x.ease.out))); } await go(m, b, far, 130, 0, '#8fe0ff', 0.5); },
    ];
    await x.prop(grp(x, ...rack.map((o) => o.g)), async () => {
      await Promise.all(rack.map(async ({ g }, i) => { const b = spot(i); await x.wait(i * 45); await x.tween(300, (/** @type {number} */ k) => { g.position.lerpVectors(home, b, k); g.position.y += Math.sin(k * PI) * 0.5; g.scale.setScalar(Math.max(0.001, k * 1.05)); }, x.ease.out); })); await x.wait(90);
      await Promise.all(rack.map(async ({ g, m, tag }, i) => {
        await x.wait([0, 380, 720, 1080, 1730][i]); const a = g.position.clone(), b = muzzle(x).addScaledVector(x.dir, -0.9); await x.tween(120, (/** @type {number} */ k) => { g.position.lerpVectors(a, b, k); g.scale.setScalar(1.05 - k * 0.6); tag.scale.setScalar(Math.max(0.001, 1 - k * 1.6)); }, x.ease.in); tag.visible = false;
        const p = muzzle(x); if (i === 0) x.release(-0.15); else { x.A.signal(x.side, 'strike', 1, 45); x.wait(60).then(() => x.A.signal(x.side, 'strike', 0, 240)); } const big = i === 4 ? 1.5 : 0.8; x.spr({ p, tile: 'burst', c: SHELLS[i]?.[1], k: 1.2, s: [0.25 * big, 1.1 * big, 0.6 * big], life: 0.13, add: 0.2 }); for (let j = 0; j < x.some(5 * big); j++) x.spr({ p, v: x.dir.clone().multiplyScalar(x.rnd(1, 4)).add(x.sph(1)), tile: 'puff', c: '#d8cbb4', s: [0.25, x.rnd(0.7, 1.2) * big], life: 0.6, add: 0, a: 0.7, drag: 3 }); x.light(p, SHELLS[i]?.[1], 12 * big); x.dust(x.home, 4, 1.4);
        g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); m.position.copy(p); if (i === 2) x.see('foe', 420); await fly[i]?.(m, p); m.visible = false;
      })); await x.wait(180);
    });
  },
};
