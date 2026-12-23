// Lootbox Simulator: a crate that gives up two to six items, a summon that stops on exactly one, a table of drops in six
// ranks, and a counter that adds boxes.
import { text, box, pointer, ramp } from '../ui.js';
import { fly, beside } from '../parts.js';
import { ODDS, item } from '../../models/cast/lootbox-simulator.js';
import { NOISE, OUT } from '../../gfx.js';
import { rbox, slab, poly } from '../../models/kit.js';

const NIGHT = '#0d0a20', PLUM = '#7a37d6', GOLD = '#ffc53d', TAU = Math.PI * 2;
const hue = (/** @type {number} */ i) => ODDS[i]?.[1] ?? '#ffffff';
/** A crate in two parts, 1 metre wide, its lid hinged at the back. */
function crate(/** @type {any} */ x, body = PLUM) {
  const { THREE } = x, g = new THREE.Group(), lid = new THREE.Group(), plum = x.mat(body, { rough: 0.3, glow: 0.12 }), gold = x.mat('#eab03a', { metal: 0.6, rough: 0.24, glow: 0.14 }); lid.position.set(0, 0.62, -0.36);
  g.add(x.mesh(x.geo('cbody', () => rbox(1, 0.62, 0.72, 0.06, 3).translate(0, 0.31, 0)), plum), x.mesh(x.geo('cbands', () => { const a = [rbox(1.06, 0.08, 0.78, 0.03, 2).translate(0, 0.06, 0), rbox(1.06, 0.08, 0.78, 0.03, 2).translate(0, 0.58, 0), ...[-0.36, 0.36].map((q) => rbox(0.1, 0.62, 0.78, 0.03, 2).translate(q, 0.31, 0))]; return merge(THREE, a); }), gold), x.mesh(x.geo('cin', () => new THREE.PlaneGeometry(0.88, 0.6).rotateX(-Math.PI / 2).translate(0, 0.626, 0)), x.lit('#c77bff', 1.3)), lid);
  lid.add(x.mesh(x.geo('clid', () => new THREE.CylinderGeometry(0.36, 0.36, 1, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 0, 0.36)), plum), x.mesh(x.geo('clbands', () => merge(THREE, [...[-0.36, 0.36].map((q) => new THREE.CylinderGeometry(0.39, 0.39, 0.1, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(q, 0, 0.36)), rbox(0.2, 0.24, 0.06, 0.03, 2).translate(0, 0, 0.74)])), gold)); return { g, lid };
}
/** Boxes and cans as one shape. */
const merge = (/** @type {any} */ THREE, /** @type {any[]} */ list) => { const P = /** @type {number[]} */ ([]), N = /** @type {number[]} */ ([]); for (const q of list) { const f = q.index ? q.toNonIndexed() : q; for (const v of f.attributes.position.array) P.push(v); for (const v of f.attributes.normal.array) N.push(v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; };
/** What comes out of a box, in the colour of its rank. */
function prize(/** @type {any} */ x, /** @type {number} */ rank) {
  const { THREE } = x, g = new THREE.Group(), c = hue(rank), m = x.mat(c, { rough: 0.15, metal: 0.25, glow: 0.65 }), w = x.lit('#ffffff', 1.1);
  if (rank === 5) { g.add(x.mesh(x.geo('pstar', () => slab(poly(Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 0.19 : 0.42; return [Math.cos(q) * r, Math.sin(q) * r, 0.03]; })), 0.2, 0.05, 3, 4)), m)); } else if (rank === 4) g.add(x.mesh(x.geo('pring', () => new THREE.TorusGeometry(0.3, 0.07, 14, 36)), m), x.mesh(x.geo('pcore', () => new THREE.IcosahedronGeometry(0.15)), w)); else if (rank === 3) { const s = new THREE.Group(); s.add(x.mesh(x.geo('pblade', () => new THREE.CylinderGeometry(0.03, 0.075, 0.72, 6).translate(0, 0.24, 0)), x.lit(c, 1.7)), x.mesh(x.geo('philt', () => merge(THREE, [rbox(0.32, 0.07, 0.1, 0.03, 2).translate(0, -0.14, 0), rbox(0.09, 0.24, 0.09, 0.03, 2).translate(0, -0.29, 0)])), x.mat('#eab03a', { metal: 0.9, rough: 0.2 }))); s.rotation.z = -0.8; g.add(s); } else if (rank === 2) g.add(x.mesh(x.geo('pgem', () => new THREE.CylinderGeometry(0.2, 0.33, 0.13, 8).translate(0, 0.16, 0)), m), x.mesh(x.geo('pgem2', () => new THREE.ConeGeometry(0.33, 0.42, 8).rotateX(Math.PI).translate(0, -0.115, 0)), m)); else if (rank === 1) g.add(x.mesh(x.geo('pflask', () => new THREE.SphereGeometry(0.24, 20, 14).translate(0, -0.06, 0)), m), x.mesh(x.geo('pneck', () => new THREE.CylinderGeometry(0.075, 0.09, 0.22, 14).translate(0, 0.24, 0)), x.mat('#e9f4ff', { rough: 0.2 }))); else g.add(x.mesh(x.geo('pcoin', () => new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32).rotateX(Math.PI / 2)), m), x.mesh(x.geo('pcoin2', () => new THREE.TorusGeometry(0.18, 0.025, 8, 28).translate(0, 0, 0.045)), w));
  return g;
}

/** @type {Record<string, any>} */
export const shaders = {
  // the way through: arms of light wound into a dark middle, `uOpen` wide
  portal: { transparent: true, depthWrite: false, side: 2, uniforms: { uTime: { value: 0 }, uOpen: { value: 0 }, uHot: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform float uTime, uOpen, uHot; varying vec2 vUv; ${NOISE} void main(){ vec2 p = (vUv - .5)*2.; float r = length(p), a = atan(p.y, p.x); if (r > uOpen) discard; float q = r/max(uOpen, .01), s = a + 3.4*log(q + .06) + uTime*3.6, n = fbm(vec2(s*1.1, q*3.4 - uTime*1.1)), arm = smoothstep(.35, .95, .5 + .5*sin(s*3. + n*3.)); vec3 c = mix(vec3(.05, .02, .16), vec3(.55, .2, 1.), arm*smoothstep(0., .5, q)); c = mix(c, vec3(.25, .85, 1.), arm*n*smoothstep(.35, 1., q)); c = mix(c, vec3(1., .72, .2)*1.15, uHot*(smoothstep(.75, 0., q) + arm*.45)); c += smoothstep(.86, 1., q)*mix(vec3(.6, .35, 1.), vec3(1., .8, .3), uHot)*1.4; gl_FragColor = vec4(c, .96); ${OUT} }` },
};

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the crate drops, rattles, and its lid flies up on a column of light; every item in it is thrown by rank
  async 'crate-opening'(x) {
    const n = Math.max(2, x.hits), { V } = x, { g, lid } = crate(x), at = x.mid(0.36, 0); g.rotation.y = 0.35; g.position.copy(at).setY(5); g.scale.setScalar(1.35); x.see('show', 300); x.release();
    await x.prop(g, async () => {
      await x.tween(240, (/** @type {number} */ k) => { g.position.y = 5 * (1 - k); g.rotation.z = (1 - k) * 0.5; }, x.ease.in); x.dust(at, 14, 1.2); x.ring(at, '#b27dff', { r: 2 }); x.shake(0.07);
      await x.tween(330, (/** @type {number} */ k) => { g.rotation.z = Math.sin(k * 40) * 0.07 * k; g.scale.set(1.35 * (1 + k * 0.07), 1.35 * (1 - k * 0.12), 1.35 * (1 + k * 0.07)); lid.rotation.x = -Math.abs(Math.sin(k * 32)) * 0.16; if (Math.random() < 0.5) x.spr({ p: at.clone().setY(0.9), v: V(x.rnd(-2, 2), x.rnd(1, 3), x.rnd(-2, 2)), tile: 'spark', c: x.pick([GOLD, '#d9a8ff']), k: 1.6, s: [0.3, 0], life: 0.3, long: 0.2 }); }, x.ease.linear);
      x.pillar(at, '#b05cff', { r: 0.62, ms: 700 }); x.light(at.clone().setY(1.6), '#c77bff', 16); x.tween(200, (/** @type {number} */ k) => { lid.rotation.x = -k * 2.1; g.scale.setScalar(1.35); g.rotation.z = 0; }, x.ease.back); for (let i = 0; i < x.some(12); i++) x.block({ p: at.clone().setY(1), v: V(x.rnd(-3, 3), x.rnd(4, 8), x.rnd(-3, 3)), c: x.pick([GOLD, hue(3), hue(1)]), s: V(0.12, 0.12, 0.03), life: 1.1 });
      const ranks = [0, 1, 2, 3, 4, 5].slice(6 - n), got = ranks.map((r) => prize(x, r)); got.forEach((m) => { m.scale.setScalar(0.001); x.add(m); });
      try {
        await x.tween(300, (/** @type {number} */ k) => got.forEach((m, i) => { const u = (i - (n - 1) / 2) * 0.86; m.position.copy(at).addScaledVector(x.right, u * k * 0.25).add(V(u * k, 0.8 + k * (1.15 - Math.abs(u) * 0.2), 0.3)); m.rotation.y = k * 7; m.scale.setScalar(0.2 + k * 1.15); }), x.ease.out); x.see('foe', 340); x.tween(300, (/** @type {number} */ k) => g.scale.setScalar(1.35 * (1 - k) + 0.001), x.ease.in); await x.wait(130);
        for (let i = 0; i < n; i++) { const m = got[i], c = hue(ranks[i] ?? 0), end = x.at(0.3 + (i % 3) * 0.2, 0.4); m.rotation.y %= TAU; await fly(x, m, m.position.clone(), end, { ms: 165, arc: 0.35, spin: [0, 7, 4], s0: 1.35, s1: 1.1, trail: c }); m.visible = false; x.spr({ p: end, tile: 'burst', c, k: 1.4, s: [0.4, 2, 1.3], life: 0.17 }); x.shock(end, c, { r: 1.1, ms: 210 }); x.sparks(end, 7, 0.9); for (let j = 0; j < x.some(4); j++) x.block({ p: end, v: x.sph(4).setY(x.rnd(2, 5)), c, s: V(0.16, 0.16, 0.05), life: 0.8 }); if (i === n - 1) x.ring(x.ground, c, { r: 3 }); x.hit(i, n); await x.wait(40); }
      } finally { got.forEach((m) => x.drop(m)); }
      await x.wait(180);
    });
  },
  // the ring of odds stands up, its needle runs round it and stops on the thinnest slice; what lies behind comes through
  async 'portal-summon'(x) {
    const { THREE, V } = x, g = new THREE.Group(), sh = x.shader('portal'), needle = new THREE.Group(), slices = /** @type {any[]} */ ([]); let q0 = 0; g.position.copy(x.mid(0.5, 2.25)); g.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.09, 0)));
    ODDS.forEach(([, c, k], i) => { const a = Math.PI / 2 - q0 * TAU - 0.016, b = Math.PI / 2 - (q0 + k) * TAU + 0.016; q0 += k; const m = x.mesh(x.geo(`arc${i}`, () => { const s = new THREE.Shape(); s.absarc(0, 0, 1.62, a, b, true); s.absarc(0, 0, 1.22, b, a, false); s.closePath(); return slab(s, 0.24, 0.03, 2, 40); }), x.mat(c, { rough: 0.3, glow: 0.45 })); slices.push(m); g.add(m); });
    g.add(x.mesh(x.geo('hoop', () => new THREE.TorusGeometry(1.7, 0.055, 12, 80)), x.mat('#eab03a', { metal: 0.6, rough: 0.24, glow: 0.14 })), x.mesh(x.geo('hoop2', () => new THREE.TorusGeometry(1.16, 0.04, 12, 70)), x.mat('#eab03a', { metal: 0.6, rough: 0.24, glow: 0.14 })), x.mesh(x.geo('disc', () => new THREE.CircleGeometry(1.14, 60)), sh), needle);
    needle.add(x.mesh(x.geo('needle', () => slab(poly([[-0.13, 1.92, 0.03], [0.13, 1.92, 0.03], [0, 1.36, 0.01]]), 0.14, 0.03, 2)), x.lit('#ffffff', 1.25))); needle.position.z = 0.2; Object.assign(sh.uniforms.uHot, { value: 0 }); sh.uniforms.uOpen.value = 0.001; const back = x.mesh(x.geo('backd', () => new THREE.CylinderGeometry(1.66, 1.66, 0.16, 70).rotateX(Math.PI / 2)), x.mat(NIGHT, { rough: 0.4 })); back.position.z = -0.12; g.add(back);
    x.see('show', 300); g.scale.setScalar(0.001);
    await x.prop(g, async () => {
      await x.tween(260, (/** @type {number} */ k) => { g.scale.setScalar(k); g.rotation.z = (1 - k) * -2; sh.uniforms.uOpen.value = k; sh.uniforms.uTime.value = x.time(); }, x.ease.back); x.release(0.2); g.rotation.z = 0;
      let last = 0; const end = -(TAU * 3 + TAU * (1 - 0.015)); await x.tween(1050, (/** @type {number} */ k) => { needle.rotation.z = end * k; sh.uniforms.uTime.value = x.time() * (1 + k); const step = Math.floor(k * 34); if (step !== last) { last = step; const a = Math.PI / 2 + needle.rotation.z; x.spr({ p: g.localToWorld(V(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.3)), tile: 'spark', c: '#ffffff', k: 1.5, s: [0.34, 0], life: 0.22, add: 0.5 }); } }, (/** @type {number} */ t) => 1 - (1 - t) ** 3.4);
      const top = g.localToWorld(V(0.1, 1.45, 0.3)); x.spr({ p: top, tile: 'burst', c: GOLD, k: 1.7, s: [0.5, 2.6, 1.8], life: 0.26 }); x.ring(x.mid(0.5, 0), GOLD, { r: 3 }); x.light(g.position.clone().add(V(0, 0, 1)), GOLD, 18); slices.slice(0, 5).forEach((m) => x.tween(200, (/** @type {number} */ k) => { m.position.z = -k * 0.14; }, x.ease.out)); x.tween(200, (/** @type {number} */ k) => { slices[5].position.z = k * 0.16; slices[5].scale.setScalar(1 + k * 0.08); sh.uniforms.uHot.value = k; }, x.ease.out); await x.wait(150);
      const orb = new THREE.Group(), cage = x.mesh(x.geo('cage', () => new THREE.IcosahedronGeometry(0.62, 1)), x.mat(GOLD, { metal: 0.8, rough: 0.2, glow: 0.5, wireframe: true })), hoops = [0, 1].map((i) => { const h = x.mesh(x.geo('ohoop', () => new THREE.TorusGeometry(0.8, 0.03, 10, 60)), x.lit('#ffe08a', 1.3)); h.rotation.x = 1 + i; return h; }); orb.add(x.mesh(x.geo('ocore', () => new THREE.SphereGeometry(0.42, 28, 20)), x.lit('#fff0b0', 1.6)), cage, x.mesh(x.geo('oshell', () => new THREE.IcosahedronGeometry(0.5, 1)), x.mat('#eab03a', { metal: 0.9, rough: 0.25, wireframe: true })), ...hoops); orb.position.copy(g.position); orb.scale.setScalar(0.001);
      await x.prop(orb, async () => {
        const turn = () => { cage.rotation.y += 0.09; cage.rotation.x += 0.05; hoops.forEach((h, i) => { h.rotation.y += i ? -0.12 : 0.1; }); sh.uniforms.uTime.value = x.time() * 2; };
        await x.tween(240, (/** @type {number} */ k) => { turn(); orb.scale.setScalar(Math.max(0.001, k * 1.15)); orb.position.copy(g.position).add(V(0, 0, k * 1.1)); }, x.ease.back); x.see('foe', 330); x.tween(320, (/** @type {number} */ k) => { g.scale.setScalar(1.001 - k); }, x.ease.in); const a = orb.position.clone(), b = x.at(0.5, 0.35);
        await x.tween(300, (/** @type {number} */ k) => { turn(); orb.position.lerpVectors(a, b, k); orb.position.y += Math.sin(k * Math.PI) * 1.2; orb.scale.setScalar(1.15 + k * 0.25); x.spr({ p: orb.position, tile: 'glow', c: GOLD, k: 1.4, s: [1.1, 0], life: 0.3, add: 0.5 }); }, x.ease.in);
        x.pillar(x.ground, '#ffb01f', { r: 1.1, ms: 420 }); x.ring(x.ground, GOLD, { r: 4 }); x.ring(x.ground, '#b27dff', { r: 2.8, ms: 360 }); x.shock(b, '#ffe08a', { r: 2.8 }); x.shake(0.14); for (let i = 0; i < x.some(20); i++) x.block({ p: b, v: x.sph(6).setY(x.rnd(2, 7)), c: x.pick([GOLD, '#fff0b0', '#2a1158']), s: V(0.26, 0.05, 0.05), life: 1 }); x.hit(0, 1);
        await x.tween(260, (/** @type {number} */ k) => { turn(); orb.scale.setScalar(1.4 + k * 1.2); orb.children.forEach((m, i) => { m.visible = i > 2 || k < 0.4 - i * 0.12; }); }, x.ease.out);
      });
    });
  },
  // one box's table fills in, rank by rank; the six ranks rise out of the court as steps, and the tallest is under the foe
  async 'drop-tables'(x) {
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 4.1, px: [960, 640], body: '#7a37d6', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const on = i === 3; box(g, 34 + i * 100, 24, 88, 78, 16, on ? PLUM : '#1d1640', on ? GOLD : '', 5); box(g, 56 + i * 100, 48, 44, 32, 6, hue(i % 6)); box(g, 56 + i * 100, 48, 44, 11, 4, '#ffffff88'); box(g, 73 + i * 100, 56, 10, 10, 2, GOLD); }
      ODDS.forEach(([n, c, k], i) => { const y = 154 + i * 80, q = ramp(t, 0.14 + i * 0.1, 0.36 + i * 0.1); if (q <= 0) return; g.globalAlpha = Math.min(1, q * 2); text(g, n, 40, y, { size: 38, weight: 800, color: c }); g.globalAlpha = 1; box(g, 270, y - 25, 420, 50, 12, '#1d1640'); box(g, 270, y - 25, Math.max(16, 420 * Math.sqrt(k / 0.36) * q), 50, 12, c); for (let j = 0; j < 3; j++) if (q > 0.5 + j * 0.15) { box(g, 716 + j * 74, y - 32, 64, 64, 12, '#241a50', c, 4); item(g, (i + j * 2) % 6, 748 + j * 74, y, 40, c); } });
      text(g, 'Box 4 of 9', 40, H - 28, { size: 30, color: '#9d92cc', weight: 700 }); text(g, '13 to 31 items each', W - 40, H - 28, { size: 30, color: '#9d92cc', align: 'right' });
    } });
    x.see('show', 280); s.open(200); x.release(); await x.wait(940); x.see('foe', 360); s.aside(300);
    const { V } = x, bars = ODDS.map(([, c], i) => { const m = x.mesh(x.geo('step', () => rbox(0.78, 1, 0.78, 0.07, 3).translate(0, 0.5, 0)), x.mat(c, { rough: 0.25, glow: 0.4 })); m.position.copy(x.mid(0.4 + i * 0.12, 0)); if (i === 5) m.position.copy(x.ground).addScaledVector(x.dir, -0.15); m.rotation.y = Math.atan2(x.dir.x, x.dir.z); m.scale.set(1, 0.001, 1); x.add(m); return m; });
    try {
      for (let i = 0; i < 6; i++) { const m = bars[i], c = hue(i), h = 0.35 + i * 0.3; x.dust(m.position, 5, 0.7); x.ring(m.position, c, { r: 1.2, ms: 260 }); const up = x.tween(i === 5 ? 130 : 150, (/** @type {number} */ k) => { m.scale.set(1, h * k, 1); }, x.ease.back); if (i < 5) { await x.wait(75); continue; } await x.wait(60); const p = x.at(0.4, 0.2); x.shock(p, GOLD, { r: 2.4 }); x.ring(x.ground, GOLD, { r: 3.6 }); x.light(p, GOLD, 18); x.shake(0.12); for (let j = 0; j < x.some(22); j++) x.block({ p, v: V(x.rnd(-4, 4), x.rnd(4, 9), x.rnd(-4, 4)), c: hue(j % 6), s: V(0.18, 0.18, 0.18), life: 1.1 }); x.hit(0, 1); await up; }
      s.close(); await x.wait(260); await x.tween(220, (/** @type {number} */ k) => bars.forEach((m, i) => m.scale.set(1, Math.max(0.001, (0.35 + i * 0.3) * (1 - k)), 1)), x.ease.in);
    } finally { bars.forEach((m) => x.drop(m)); }
  },
  // the counter runs to twenty and that many boxes come down round whoever pressed it
  async 'add-boxes'(x) {
    const s = x.screen({ ...beside(x, 1.95, 2.0), w: 2.2, px: [800, 560], body: '#7a37d6', draw(/** @type {any} */ g, W, H, t) {
      g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); text(g, 'Add boxes', 44, 62, { size: 50, weight: 800, color: '#ffffff' }); const n = Math.min(20, 1 + Math.floor(Math.max(0, t - 0.22) * 26)), tick = n < 20 && t > 0.22; box(g, 44, 118, W - 88, 200, 34, '#1d1640'); [['–', 74], ['+', W - 214]].forEach(([l, a]) => { const on = l === '+' && tick; box(g, Number(a), 148 + (on ? 5 : 0), 140, 140, 30, on ? GOLD : PLUM); text(g, String(l), Number(a) + 70, 222 + (on ? 5 : 0), { size: 104, weight: 800, align: 'center', color: on ? NIGHT : '#ffffff' }); }); text(g, String(n), W / 2, 224, { size: 150, weight: 800, align: 'center', color: GOLD });
      for (let i = 0; i < 20; i++) box(g, 48 + i * 35.6, 346, 28, 28, 7, i < n ? hue(i % 6) : '#1d1640'); const k = t > 1.0 && t < 1.16 ? 5 : 0; box(g, 44, 406 + k, W - 88, 118, 28, t > 1.0 ? '#3ecf7a' : PLUM); text(g, t > 1.0 ? 'Added' : 'Add to inventory', W / 2, 468 + k, { size: 52, weight: 800, align: 'center', color: '#ffffff' }); pointer(g, t < 0.95 ? W - 140 : W / 2 + 120, t < 0.95 ? 236 : 476, { s: 2.4 });
    } });
    s.open(200); await x.wait(360); const N = x.touch || x.calm ? 7 : 11, all = Array.from({ length: N }, (_, i) => { const c = crate(x, [PLUM, '#2f7fe0', '#c2418f', '#5b2aa8'][i % 4]), q = (i / N) * TAU + 0.35, r = 1.5 + (i % 2) * 0.32; c.g.position.copy(x.home).add(x.V(Math.cos(q) * r, 4 + (i % 3), Math.sin(q) * r)); c.g.rotation.y = q; c.g.scale.setScalar(0.52); x.add(c.g); return c; });
    try {
      await Promise.all(all.map(async ({ g }, i) => { await x.wait(i * 48); const a = g.position.y; await x.tween(230, (/** @type {number} */ k) => { g.position.y = a * (1 - k); }, x.ease.in); x.dust(g.position, 4, 0.5); x.ring(g.position, hue(i % 6), { r: 0.9, ms: 240 }); x.tween(160, (/** @type {number} */ k) => g.scale.set(0.52, 0.52 * (0.72 + 0.28 * k), 0.52), x.ease.back); }));
      x.release(0); x.A.bob(x.side); x.ring(x.home, GOLD, { r: 3 }); x.light(x.from(0.6, 0.5), GOLD, 32); all.forEach(({ g, lid }, i) => { x.tween(180, (/** @type {number} */ k) => { lid.rotation.x = -k * 1.9; }, x.ease.back); x.spr({ p: g.position.clone().setY(0.4), v: x.V(0, 3, 0), tile: 'up', c: hue(i % 6), k: 1.4, s: [0.14, 0.42, 0.1], life: 0.6, add: 0.2, rot: 0 }); }); await x.wait(330); s.close(); await x.tween(180, (/** @type {number} */ k) => all.forEach(({ g }) => g.scale.setScalar(0.52 * (1 - k) + 0.001)), x.ease.in);
    } finally { all.forEach(({ g }) => x.drop(g)); }
  },
};
