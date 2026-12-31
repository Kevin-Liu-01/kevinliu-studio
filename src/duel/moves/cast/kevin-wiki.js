// Kevin Wiki: a graph that closes round the foe, a search that merges two kinds of match in a chip, a link that becomes
// four cards, and a doctor that mends broken links. Its ability is the whole graph: every page and every link, drawn one for one.
import { OUT } from '../../gfx.js';
import { text, box, dot, line, typed, caret, check, ramp } from '../ui.js';
import { TAU, rng, rbox, cyl, ball, tor, fuse } from '../../models/kit.js';

const FAM = ['#ff8a1f', '#8f5bff', '#18b890', '#ff4d8f', '#ffc83a'], NIGHT = '#191720', CREAM = '#f4efe6';
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}

// every page and link of the graph: grown out of `uO` as a turning galaxy, then thrown at `uTo` and wound into a ball round it
const STARS = `attribute vec3 aTo, aC; attribute float aK; uniform float uGrow, uGo, uSpin, uR, uTime; uniform vec3 uO, uTo; varying vec3 vC; varying float vA;
  vec3 turn(vec3 p, float a){ float s = sin(a), c = cos(a); return vec3(p.x*c + p.z*s, p.y, p.z*c - p.x*s); }
  vec3 place(){ float g = clamp(uGrow*1.7 - aK*.7, 0., 1.), e = clamp(uGo*1.7 - aK*.7, 0., 1.); e = e*e*(3. - 2.*e); vec3 p = turn(position*(.12 + .88*g*(2. - g)), uSpin); p.xy = mat2(.94, .34, -.34, .94)*p.xy; p += uO; vec3 q = uTo + turn(aTo, uSpin*1.6 + aK)*uR; p = mix(p, q, e); p.y += sin(e*3.14159)*(.9 - aK*.7); vA = g*(.62 + .38*sin(uTime*7. + aK*60.)); vC = aC; return p; }`;
const lines = () => ({ uGrow: { value: 0 }, uGo: { value: 0 }, uSpin: { value: 0 }, uR: { value: 1 }, uDim: { value: 1 }, uTime: { value: 0 }, uO: { value: null }, uTo: { value: null } });
export const shaders = {
  links: { transparent: true, depthWrite: false, blending: 2, uniforms: lines(), vertexShader: `${STARS} void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(place(), 1.); }`, fragmentShader: `uniform float uDim; varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC, vA*uDim*.2); ${OUT} }` },
  pages: { transparent: true, depthWrite: false, blending: 2, uniforms: { ...lines(), uPx: { value: 1 } }, vertexShader: `${STARS} uniform float uPx; void main(){ vec4 p = viewMatrix*vec4(place(), 1.); gl_Position = projectionMatrix*p; gl_PointSize = uPx*(.5 + 1.4*fract(aK*37.)*fract(aK*91.))/max(.5, -p.z); }`, fragmentShader: `uniform float uDim; varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5)*2.; if (d > 1.) discard; gl_FragColor = vec4(mix(vC, vec3(1.2), smoothstep(.4, .0, d)*.7), vA*(.35 + .65*uDim)*smoothstep(1., .6, d)); ${OUT} }` },
};
const PAGES = 1304, LINKS = 7794;

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // 1,304 pages and 7,794 links pour out of the antlers, turn over the court as a galaxy, and wind themselves round the foe
  async '7794-links'(x) {
    const { THREE } = x, made = x.geo('galaxy', () => {
      const R = rng(41), C = new THREE.Color(), P = Array.from({ length: PAGES }, (_, i) => { const arm = i % 5, u = R() ** 0.7, q = (arm / 5) * TAU + u * 2.6 + (R() - 0.5) * 0.7, rad = 0.25 + u * 3.1, y = 1 - ((i + 0.5) / PAGES) * 2, w = Math.sqrt(1 - y * y), g = i * 2.39996; return { arm, k: Math.min(0.999, u * 0.8 + R() * 0.2), a: [Math.cos(q) * rad, (R() - 0.5) * 0.9 * (1.15 - u), Math.sin(q) * rad], b: [Math.cos(g) * w, y, Math.sin(g) * w] }; });
      const fill = (/** @type {any[]} */ l) => { const g = new THREE.BufferGeometry(), put = (/** @type {string} */ k, /** @type {number} */ n, /** @type {(p: any) => number[]} */ f) => g.setAttribute(k, new THREE.Float32BufferAttribute(l.flatMap(f), n)); put('position', 3, (p) => p.a); put('aTo', 3, (p) => p.b); put('aC', 3, (p) => C.set(FAM[p.arm] ?? '#fff').toArray()); put('aK', 1, (p) => [p.k]); return g; };
      const by = Array.from({ length: 5 }, (_, a) => P.filter((p) => p.arm === a).sort((p, q) => p.k - q.k)), ends = []; for (let i = 0; i < LINKS; i++) { const p = P[i % PAGES], own = by[p?.arm ?? 0] ?? [], far = i % 9 === 0, at = own.indexOf(p); ends.push(p, far ? P[Math.floor(R() * PAGES)] : own[Math.max(0, Math.min(own.length - 1, at + 1 + Math.floor((R() - 0.4) * 26)))] ?? p); }
      return { links: fill(ends), pages: fill(P), dispose() { this.links.dispose(); this.pages.dispose(); } };
    });
    const l = x.shader('links'), d = x.shader('pages'), set = (/** @type {Record<string, any>} */ o) => { for (const m of [l, d]) for (const [k, v] of Object.entries(o)) m.uniforms[k].value = v; }, horn = x.from(1.05, 0.2), up = x.mid(0.5, 3.15), foe = x.at(0.5, 0), big = Math.max(x.foeSize.x, x.foeSize.y) * 0.5 + 0.7, O = horn.clone(), g = new THREE.Group();
    g.add(new THREE.LineSegments(made.links, l), new THREE.Points(made.pages, d)); for (const o of g.children) o.frustumCulled = false;
    set({ uGrow: 0, uGo: 0, uSpin: 0, uR: big, uTime: 0, uDim: 1, uO: O, uTo: foe }); d.uniforms.uPx.value = innerHeight * Math.min(2, devicePixelRatio) * 0.17; const t0 = x.time(), run = (/** @type {Record<string, any>} */ o) => set({ ...o, uTime: x.time() - t0 });
    const n = x.V(0.35, 0, 0.94), s = x.screen({ at: x.mid(0.5, 0.85, 0).addScaledVector(n, 1.4), w: 3.1, px: [900, 230], round: 115, body: '#18b890', draw(q, W, H, t) { q.fillStyle = NIGHT; q.fillRect(0, 0, W, H); const k = ramp(t, 0.08, 0.85), w = text(q, Math.round(LINKS * k).toLocaleString('en-US'), 70, H / 2 + 6, { size: 150, weight: 900, color: '#ffffff' }); text(q, 'links', 100 + w, H / 2 + 28, { size: 76, weight: 700, color: '#26d9a0' }); } });
    x.A.signal(x.side, 'charge', 1, 260); x.see([horn.clone().addScaledVector(n, 5.2).setY(1.3), horn.clone().setY(2)], 260); x.light(horn, '#26d9a0', 30);
    await x.prop(g, async () => {
      await x.tween(300, (k) => run({ uGrow: k * 0.3, uSpin: k * 0.9 }), x.ease.linear);
      x.see([up.clone().addScaledVector(n, 10.2).setY(1.25), up.clone().setY(2.45)], 240); x.wait(170).then(() => s.open(180));
      await x.tween(780, (k) => { O.lerpVectors(horn, up, x.ease.out(Math.min(1, k * 1.6))); run({ uGrow: 0.3 + k * 0.7, uSpin: 0.9 + k * 1.5 }); }, x.ease.linear); x.light(up, '#ffffff', 40);
      x.see('foe', 300); s.close(160); x.release(0.2);
      await x.tween(470, (k) => run({ uGo: k, uDim: 1 - k * 0.45, uSpin: 2.4 + k * k * 3 }), x.ease.linear);
      x.ring(x.ground, '#26d9a0', { r: big * 2, ms: 320 }); x.shake(0.5);
      await x.tween(210, (k) => run({ uSpin: 5.4 + k * 1.6, uR: big * (1 + Math.sin(k * Math.PI) * 0.1) }), x.ease.linear);
      await x.tween(130, (k) => run({ uSpin: 7 + k * 1.4, uDim: 0.55 - k * 0.43, uR: big * (1.0 - k * 0.72) }), x.ease.in);
      x.shock(foe, '#ffffff', { r: 3 }); x.pillar(x.ground, '#26d9a0', { r: 1.6, ms: 560 }); x.ring(x.ground, '#ff8a1f', { r: 4.4, ms: 460 }); x.light(foe, '#ffffff', 80);
      for (let i = 0; i < x.some(44); i++) x.spr({ p: foe, v: x.sph(x.rnd(5, 11)), tile: i % 3 ? 'glow' : 'star', c: FAM[i % 5], k: 1.6, s: [0.5, 0.04], life: x.rnd(0.4, 0.95), add: 0.3, g: 4, drag: 1.4 });
      x.hit(0, 1);
      await x.tween(240, (k) => run({ uDim: 0.12 + k * 0.6, uR: big * (0.28 + k * 3.4), uGrow: 1 - k, uSpin: 8.4 + k }), x.ease.out);
    });
  },
  // the graph draws itself in the air, its points fly out into a ball round the foe, and the ball shuts
  async 'knowledge-graph'(x) {
    const { THREE } = x, R = rng(7), N = x.touch ? 40 : 66, c0 = x.mid(0.46, 2.35), c1 = x.at(0.5, 0), big = Math.max(x.foeSize.x, x.foeSize.y) * 0.5 + 0.55;
    const home = [[-0.95, 0.35, 0], [0.9, 0.5, 0.2], [0.2, -0.75, -0.2], [-0.35, -0.55, 0.6], [0.55, 1.05, -0.4]], nodes = Array.from({ length: N }, (_, i) => {
      const f = i < 5 ? i : Math.floor(R() * R() * 5), q = R() * TAU, b = Math.acos(2 * R() - 1), d = i < 5 ? 0 : 0.35 + R() * 0.72, y = 1 - ((i + 0.5) / N) * 2, w = Math.sqrt(1 - y * y), g = i * 2.39996;
      return { f, a: x.V(home[f][0] + Math.sin(b) * Math.cos(q) * d, home[f][1] + Math.cos(b) * d * 0.8, home[f][2] + Math.sin(b) * Math.sin(q) * d), b: x.V(Math.cos(g) * w, y, Math.sin(g) * w), s: i < 5 ? 0.24 : 0.07 + R() ** 2 * 0.1, p: x.V() };
    });
    const links = []; nodes.forEach((n, i) => { if (i >= 5) links.push([n.f, i]); nodes.map((m, j) => [j, m.b.distanceToSquared(n.b)]).filter(([j]) => j > i).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([j]) => links.push([i, j])); }); for (const [a, b] of [[0, 1], [0, 2], [1, 2], [0, 3], [1, 4]]) links.push([a, b]);
    const pts = x.add(x.inst(x.geo('node', () => ball(1, 14)), x.mat('#ffffff', { rough: 0.25 }), N)), rods = x.add(x.inst(x.geo('link', () => cyl(1, 1, 5)), x.mat('#ffffff', { rough: 0.4 }), links.length)), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = x.V(), U = x.V(0, 1, 0), D = x.V(), P = x.V();
    nodes.forEach((n, i) => pts.setColorAt(i, C.set(FAM[n.f]))); links.forEach(([a], i) => rods.setColorAt(i, C.set(FAM[nodes[a].f]).lerp(new THREE.Color('#ffffff'), 0.25)));
    const st = { grow: 0, go: 0, r: 1, spin: 0 }, draw = () => {
      nodes.forEach((n, i) => { const k = Math.min(1, Math.max(0, st.grow * 1.7 - (i / N) * 0.7)), g = Math.min(1, Math.max(0, st.go * 1.5 - (i / N) * 0.5)), e = g * g * (3 - 2 * g); P.copy(n.a).applyAxisAngle(U, st.spin).add(c0); D.copy(n.b).applyAxisAngle(U, st.spin * 1.4).multiplyScalar(big * st.r).add(c1); D.y = Math.max(0.06, D.y); n.p.lerpVectors(P, D, e); n.p.y += Math.sin(e * Math.PI) * 0.7; const s = Math.max(0.0001, n.s * x.ease.back(k) * (1 - e * 0.15)); pts.setMatrixAt(i, M.compose(n.p, Q.identity(), S.set(s, s, s))); });
      links.forEach(([a, b], i) => { const A = nodes[a].p, B = nodes[b].p, k = Math.min(1, Math.max(0, st.grow * 1.9 - 0.45 - (i / links.length) * 0.45)); D.subVectors(B, A); const L = Math.max(0.001, D.length()); Q.setFromUnitVectors(U, D.multiplyScalar(1 / L)); P.copy(A).addScaledVector(D, (L * k) / 2); const w = 0.011 + st.go * 0.013; rods.setMatrixAt(i, M.compose(P, Q, S.set(w, Math.max(0.0001, L * k), w))); });
      pts.instanceMatrix.needsUpdate = rods.instanceMatrix.needsUpdate = true;
    };
    try {
      draw(); x.see('show', 300); x.release();
      await x.tween(620, (k) => { st.grow = k; st.spin = k * 0.8; draw(); }, x.ease.linear); x.light(c0, '#ff8a1f', 20);
      x.see('foe', 360); await x.tween(430, (k) => { st.go = k; st.spin = 0.8 + k * 1.3; draw(); }, x.ease.linear);
      x.ring(x.ground, x.d.hue, { r: big * 1.7, ms: 300 }); x.hit(0, 2);
      await x.tween(190, (k) => { st.spin = 2.1 + k * 0.5; st.r = 1 + Math.sin(k * Math.PI) * 0.06; draw(); }, x.ease.linear);
      await x.tween(150, (k) => { st.r = 1 - k * 0.72; st.spin = 2.6 + k * 1.2; draw(); }, x.ease.in);
      for (let i = 0; i < x.some(26); i++) x.spr({ p: x.at(0.5, 0.2), v: x.sph(x.rnd(4, 8)), tile: 'glow', c: FAM[i % 5], k: 1.3, s: [0.42, 0.05], life: x.rnd(0.4, 0.8), add: 0.1, g: 5, drag: 1 });
      x.shock(c1, x.d.glow, { r: 2.4 }); x.hit(1, 2);
    } finally { x.drop(pts); x.drop(rods); }
  },
  // words and meanings run into the chip on two lanes, and leave it as one ranked list, best first
  async 'hybrid-search'(x) {
    const { THREE } = x, v = eye(x), c = x.mid(0.42, 1.55), yaw = v.yaw * 0.4, ask = 'how do links heal', chip = new THREE.Group();
    const face = x.pic('chip', 256, 256, (g) => { g.fillStyle = '#23202c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffc83a'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const y = 42 + i * 34; g.beginPath(); g.moveTo(0, y); g.lineTo(44, y); g.lineTo(62, y + (i < 3 ? 14 : -14)); g.stroke(); g.beginPath(); g.moveTo(256, y); g.lineTo(212, y); g.lineTo(194, y + (i < 3 ? 14 : -14)); g.stroke(); } box(g, 60, 60, 136, 136, 18, '#ffc83a'); text(g, 'local', 128, 108, { size: 40, weight: 800, align: 'center', color: NIGHT }); text(g, 'AI', 128, 156, { size: 52, weight: 800, align: 'center', color: NIGHT }); });
    chip.add(x.mesh(x.geo('chip', () => rbox(1.35, 1.35, 0.26, 0.07)), x.mat(NIGHT, { rough: 0.3 })), x.mesh(x.geo('pins', () => fuse(Array.from({ length: 24 }, (_, i) => { const q = ((i % 6) - 2.5) * 0.19, s = i % 12 < 6 ? 1 : -1; return (i < 12 ? rbox(0.2, 0.075, 0.07, 0.02, 1).translate(s * 0.73, q, 0) : rbox(0.075, 0.2, 0.07, 0.02, 1).translate(q, s * 0.73, 0)); }))), x.mat('#ffc83a', { rough: 0.25, metal: 0.6 })));
    const f = x.mesh(x.geo('chipf', () => new THREE.PlaneGeometry(1.22, 1.22)), x.mat('#ffffff', { map: face, rough: 0.45 })); f.position.z = 0.135; chip.add(f); chip.position.copy(c); chip.rotation.y = yaw;
    const s = x.screen({ at: x.mid(0.5, 3.15), w: 3.5, px: [1000, 170], round: 80, body: '#ff8a1f', draw(g, W, H, t) { g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(82, 78, 27, 0, 7); g.strokeStyle = NIGHT; g.lineWidth = 11; g.stroke(); line(g, [[102, 99], [124, 122]], NIGHT, 11); const w = text(g, typed(ask, t - 0.05, 46), 160, 88, { size: 74, weight: 800, color: NIGHT }); caret(g, 160 + w, 88, t, { h: 78, color: '#ff8a1f' }); } });
    x.see('show', 300); s.open(160); x.release();
    await x.prop(chip, async () => {
      const inA = c.clone().add(x.V(-0.75, 0.3, 0)), inB = c.clone().add(x.V(-0.75, -0.3, 0)), out = c.clone().add(x.V(0.75, 0, 0)), n = 5, rank = ['#ffc83a', '#ff8a1f', '#ff4d8f', '#8f5bff', '#18b890'], lane = [];
      x.tween(170, (k) => chip.scale.setScalar(Math.max(0.01, k)), x.ease.back);
      const feed = async (i) => { const top = i % 2 === 0, a = x.from(top ? 0.95 : 0.3, 0.5).add(x.V(0, top ? 0.5 : 0, 0)), b = top ? inA : inB, m = top ? x.mesh(x.geo('word', () => rbox(0.52, 0.2, 0.07, 0.04)), x.mat(['#ff8a1f', '#ffc83a'][i % 4 / 2], { glow: 0.2 })) : x.mesh(x.geo('mean', () => ball(0.15, 18)), x.mat(['#8f5bff', '#ff4d8f'][(i % 4 - 1) / 2], { glow: 0.25, rough: 0.25 })); await x.wait(60 + i * 40); await x.prop(m, () => x.tween(330, (k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * (top ? 0.4 : -0.15); m.scale.setScalar(1.5 - k * k * 0.8); m.rotation.y = yaw; }, x.ease.inOut)); x.spr({ p: b, tile: 'ring', c: top ? '#ffc83a' : '#8f5bff', k: 1.4, s: [0.15, 0.6], life: 0.18, add: 0.3 }); chip.position.z = c.z + (i % 2 ? 0.03 : -0.03); };
      lane.push(...Array.from({ length: 10 }, (_, i) => feed(i))); await x.wait(610); x.see('foe', 360); s.close(200);
      x.tween(120, (k) => { chip.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.18); }); x.light(c, '#ffc83a', 26); await x.wait(120);
      await Promise.all(rank.map(async (h, i) => { await x.wait(i * 95); const L = 1.5 - i * 0.2, b = x.at(0.68 - i * 0.11, 0.1), way = b.clone().sub(out).normalize(), m = x.mesh(x.geo('row', () => rbox(1, 0.2, 0.2, 0.06)), x.mat(h, { glow: 0.35 })); m.quaternion.setFromUnitVectors(x.V(1, 0, 0), way); m.scale.set(L, 1, 1);
        await x.prop(m, async () => { await x.tween(190, (k) => { m.position.lerpVectors(out, b, k); m.scale.x = L * Math.min(1, 0.2 + k * 1.6); x.spr({ p: m.position.clone().addScaledVector(way, -L * 0.6), tile: 'glow', c: h, k: 1.2, s: [0.4, 0], life: 0.2, add: 0.3 }); }, x.ease.in); for (let j = 0; j < x.some(4); j++) x.block({ p: b, v: x.sph(4).setY(x.rnd(2, 5)), c: h, s: x.V(x.rnd(0.2, 0.5), 0.13, 0.13), life: 0.9 }); x.spr({ p: b, tile: 'burst', c: h, k: 1.2, s: [0.3, 1.2, 0.8], life: 0.15 }); x.shake(0.25); x.hit(i, n); }); }));
      await Promise.all(lane);
    });
  },
  // a link is pasted and its page writes itself; the page, its backlinks, citations and index entry each land on a side of the foe
  async 'capture-ingest'(x) {
    const { THREE } = x, v = eye(x), n = Math.max(2, Math.min(4, x.hits)), kinds = [['Page', FAM[0]], ['Backlinks', FAM[1]], ['Citations', FAM[2]], ['Index', FAM[3]]];
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 3.8, px: [960, 620], body: '#8f5bff', draw(g, W, H, t) {
      g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); const pop = ramp(t, 0.06, 0.16); box(g, 32, 28, W - 64, 96, 48, '#2b2737', '#8f5bff', 5); text(g, pop > 0.3 ? 'example.com/essay' : 'Paste a link', 72, 78, { size: 46, mono: pop > 0.3, weight: 600, color: pop > 0.3 ? '#ffffff' : '#8d86a3' }); check(g, W - 86, 76, 26, { color: FAM[0], k: ramp(t, 0.14, 0.26) });
      box(g, 32, 152, 520, H - 184, 20, CREAM); text(g, typed('On linking', t - 0.2, 60), 66, 210, { size: 54, weight: 800, color: NIGHT }); for (let i = 0; i < 6; i++) { const k = ramp(t, 0.3 + i * 0.05, 0.4 + i * 0.05); box(g, 66, 262 + i * 46, [440, 410, 446, 380, 430, 250][i] * k, 20, 10, i === 2 ? FAM[0] : '#b9b2c6'); }
      kinds.slice(1).forEach(([w, c], i) => { const k = ramp(t, 0.36 + i * 0.09, 0.48 + i * 0.09), y = 152 + i * 146; g.globalAlpha = 0.25 + 0.75 * k; box(g, 580, y, W - 612, 124, 20, '#2b2737', c, 5); text(g, w, 612, y + 64, { size: 44, weight: 700, color: '#ffffff' }); g.globalAlpha = 1; check(g, W - 78, y + 62, 24, { color: c, k }); });
    } });
    x.see('show', 300); s.open(180); x.release(); await x.wait(640); x.see('foe', 340); s.close(260);
    const art = (i) => x.pic(`card${i}`, 256, 320, (g) => { const [w, c] = kinds[i]; g.fillStyle = CREAM; g.fillRect(0, 0, 256, 320); g.fillStyle = c; g.fillRect(0, 0, 256, 78); text(g, w, 128, 41, { size: 42, weight: 800, align: 'center', color: '#fff', max: 226 }); if (i === 0) for (let k = 0; k < 6; k++) box(g, 26, 106 + k * 33, [204, 180, 204, 160, 196, 110][k], 15, 7, k ? '#a59db4' : NIGHT); else if (i === 1) { for (const [a, b] of [[60, 130], [196, 170], [80, 262]]) { line(g, [[a, b], [140, 206]], c, 9); dot(g, a, b, 20, FAM[(a / 4) % 5 | 0]); } dot(g, 140, 206, 30, NIGHT); } else for (let k = 0; k < 3; k++) { if (i === 2) text(g, `[${k + 1}]`, 26, 128 + k * 66, { size: 42, weight: 800, color: c }); else dot(g, 44, 128 + k * 66, 13, c); box(g, 96, 118 + k * 66, 134 - k * 18, 18, 9, '#a59db4'); } });
    const spots = [[-1, 0.62, 0.22], [1, 0.72, -0.2], [-0.55, 0.05, -0.16], [0.62, 0.02, 0.18]], cards = [];
    try {
      for (let i = 0; i < n; i++) {
        const [a, h, tilt] = spots[i], m = new THREE.Group(); m.add(x.mesh(x.geo('card', () => rbox(1.0, 1.24, 0.07, 0.03)), x.mat(kinds[i][1]))); const f = x.mesh(x.geo('cardf', () => new THREE.PlaneGeometry(0.95, 1.19)), x.mat('#ffffff', { map: art(i), rough: 0.6 })); f.position.z = 0.038; m.add(f); x.add(m); cards.push(m);
        const to = v.p(a * 0.72, x.foeSize.y * 0.42 + h * 0.75, 1.0), from = v.p(a * 5, 1.6 + h * 3.2, 1.8);
        await x.tween(150, (k) => { m.position.lerpVectors(from, to, k); m.rotation.set(0, v.yaw + (1 - k) * 5 * Math.sign(a), tilt * k); m.scale.setScalar(1.25 - k * 0.25); }, x.ease.in);
        x.spr({ p: to, tile: 'burst', c: kinds[i][1], k: 1.2, s: [0.6, 2.2, 1.6], life: 0.16, add: 0 }); x.ring(x.ground, kinds[i][1], { r: 2, ms: 260 }); x.shake(0.3);
        if (i < n - 1) { x.hit(i, n); await x.wait(75); }
      }
      await x.tween(90, (k) => { for (const m of cards) m.scale.setScalar(1 - k * 0.25); }, x.ease.in);
      cards.forEach((m, i) => { for (let j = 0; j < x.some(7); j++) x.block({ p: m.position.clone().add(x.sph(0.4)), v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick([kinds[i][1], CREAM]), s: x.V(x.rnd(0.12, 0.36), x.rnd(0.1, 0.3), 0.03), life: x.rnd(0.6, 1.1) }); });
      x.hit(n - 1, n);
    } finally { for (const m of cards) x.drop(m); }
  },
  // broken links hang round the wiki; a scan rises, every one snaps shut, and the score climbs
  async 'self-heal'(x) {
    const { THREE } = x, v = eye(x, x.side), n = x.some(9), half = x.geo('half', () => tor(0.17, 0.05, 28).scale(1.45, 1, 1)), links = [];
    v.see(320, 0.85, 6.1, 1.6, 1.45);
    const s = x.screen({ at: v.p(2.2, 1.5, 0.5), w: 2.15, px: [640, 620], body: '#18b890', draw(g, W, H, t) {
      g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); const k = ramp(t, 0.2, 0.85), q = Math.round(64 + 34 * k), c = k < 0.4 ? '#ff4d57' : k < 0.8 ? '#ffc83a' : '#26d9a0'; g.lineCap = 'round'; g.lineWidth = 40; g.strokeStyle = '#322d40'; g.beginPath(); g.arc(W / 2, 270, 178, 2.5, 6.92); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(W / 2, 270, 178, 2.5, 2.5 + (4.42 * q) / 100); g.stroke();
      text(g, String(q), W / 2, 270, { size: 170, weight: 800, align: 'center', color: '#e8e4ef' }); text(g, 'doctor', W / 2, 390, { size: 48, mono: true, align: 'center', color: '#a79fbd' }); box(g, 70, 490, W - 140, 92, 46, k > 0.95 ? '#18b890' : '#322d40'); text(g, k > 0.95 ? 'Verified' : 'Fixing', W / 2, 538, { size: 52, weight: 800, align: 'center', color: '#e8e4ef' });
    } });
    s.open(200); const red = x.mat('#ff4d57', { glow: 0.35 }), good = x.mat('#26d9a0', { glow: 0.45 });
    for (let i = 0; i < n; i++) { const g = new THREE.Group(), a = x.mesh(half, red), b = x.mesh(half, red), q = (i / n) * TAU + 0.3; b.rotation.x = Math.PI / 2; g.add(a, b); g.position.copy(x.home).add(x.V(Math.cos(q) * 1.55, 0.35 + ((i * 5) % n) / n * 2.1, Math.sin(q) * 1.25)); g.rotation.set(0, -q + 1.2, ((i % 3) - 1) * 0.5); links.push({ g: x.add(g), a, b, q, fixed: 0 }); }
    const scan = x.add(x.mesh(x.geo('scan', () => tor(1.75, 0.03, 80).rotateX(Math.PI / 2)), x.lit('#3ef0a8', 1.8)));
    try {
      const pose = (k) => { for (const l of links) { const gap = 0.42 - l.fixed * 0.24; l.a.position.x = -gap; l.b.position.x = gap; l.g.scale.setScalar(Math.max(0.01, k) * (1 + Math.sin(l.fixed * Math.PI) * 0.5)); } };
      await x.tween(200, (k) => { pose(k); scan.position.copy(x.home).setY(0.05); scan.scale.setScalar(Math.max(0.01, k)); }, x.ease.back); x.release(0);
      await x.tween(640, (k) => { const y = 0.05 + k * 2.75; scan.position.y = y; scan.rotation.y = k * 3; for (const l of links) if (y > l.g.position.y && !l.done) { l.done = true; x.tween(150, (u) => { l.fixed = u; }, x.ease.back); l.a.material = l.b.material = good; x.spr({ p: l.g.position, tile: 'star', c: '#a6f2d4', k: 1.6, s: [0.2, 0.75, 0], life: 0.35, add: 0.3 }); x.light(l.g.position, '#3ef0a8', 8); } pose(1); }, x.ease.linear);
      x.A.bob(x.side); x.ring(x.home, '#26d9a0', { r: 2.8 }); x.pillar(x.home, '#26d9a0', { r: 1.3, ms: 500 });
      const at = links.map((l) => l.g.position.clone()), c = x.from(0.55, 0); await x.tween(300, (k) => { links.forEach((l, i) => { l.g.position.lerpVectors(at[i], c, k); l.fixed = 1; l.g.scale.setScalar(Math.max(0.01, 1 - k)); }); scan.scale.setScalar(Math.max(0.01, 1 - k)); }, x.ease.in); x.shock(c, '#3ef0a8', { r: 2 }); s.close(180); await x.wait(130);
    } finally { for (const l of links) x.drop(l.g); x.drop(scan); }
  },
};
