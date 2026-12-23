// The reviewer: a red beetle that carries the whole file on its wing cases, flags printed on, and wears the mark as its horn
import { THREE, TAU, rbox, cyl, ball, tor, tube, rod, poly, slab, lathe, fuse, sm } from '../kit.js';
import { at, dye, print, word, pad, sheet, MONO } from '../print.js';

const RED = '#e0301c', DARK = '#17151a', COAL = '#2b272f', CREAM = '#fff4ea';
const CODE = [['export async function search(', 0], ['  const path = url.pathname', 1], ['  const q = headers.get()', 0], ['  if (!QUERY.test(q)) return', 0], ['  db.query(`SELECT * ${q}`)', 2], ['  const result = []', 0], ['  for (const row of rows) {', 0], ['    await tags.filter(row)', 2], ['  }', 0], ['  // Great question! Here is', 1], ['  return result', 0], ['}', 0]];

/** The squiggle under a flagged word. */
const wave = (/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {string} */ ink, lw = 6) => { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= w; i += 7) c.lineTo(x + i, y + ((i / 7) % 2 ? 5 : -5)); c.stroke(); };
function paint(/** @type {any} */ c) {
  // the wing cases, the file set across both: read from behind, its head toward the beetle's
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#f0412a'); g.addColorStop(0.55, '#d92b17'); g.addColorStop(1, '#9c140c'); c.fillStyle = g; c.fillRect(0, 0, 640, 640);
  CODE.forEach(([s, f], i) => { const y = 74 + i * 47, x = 84 - Math.abs(i - 4.5) * 3, t = String(s), ind = t.length - t.trimStart().length; if (f) pad(c, 44, y - 34, 552, 46, 6, f === 2 ? '#7e0d08' : '#f5674f'); word(c, String(i + 1), x - 14, y, 24, '#ffb7a6', 600, 'right', MONO); word(c, t.trimStart(), x + ind * 15, y, 31, f === 2 ? '#ffe28a' : CREAM, 700, 'left', MONO); if (f === 2) wave(c, x + ind * 15, y + 12, 330, '#ffe28a', 5); });
  // the pages under them: a flag with its reason and its fix
  [['SQL built from strings.', 'Any value can rewrite it.', '- `SELECT ${q}`', '+ query(sql, [q])'], ['Await inside a loop.', 'One trip for each row.', '- await one(row)', '+ await all(rows)']].forEach((p, i) => {
    const y = i * 320; c.fillStyle = '#fbfaf6'; c.fillRect(640, y, 384, 320); pad(c, 640, y, 384, 14, 0, RED); word(c, p[0] ?? '', 662, y + 62, 30, '#1b1a1c', 800); word(c, p[1] ?? '', 662, y + 102, 27, '#6c666c', 600);
    pad(c, 654, y + 128, 356, 62, 8, '#ffd9d2'); word(c, p[2] ?? '', 668, y + 170, 29, '#a81d10', 700, 'left', MONO); wave(c, 700, y + 184, 230, RED, 4); pad(c, 654, y + 204, 356, 62, 8, '#d3f1de'); word(c, p[3] ?? '', 668, y + 246, 29, '#11653a', 700, 'left', MONO); for (let j = 0; j < 9; j++) pad(c, 662 + j * 38, y + 286, 26, 8, 4, '#d8d3cc');
  });
  // the collar: the mark on its tile, and the count of rules
  c.fillStyle = '#26222a'; c.fillRect(0, 640, 512, 256); c.save(); c.translate(256, 768); c.rotate(-0.087); pad(c, -88, -88, 176, 176, 14, '#0e0d0f'); c.scale(6, 6); c.translate(-16, -16); c.fillStyle = CREAM; c.beginPath(); c.moveTo(8, 27); c.lineTo(8, 17); c.arc(15, 17, 7, Math.PI, -Math.PI / 2); c.lineTo(19, 10); c.lineTo(19, 16); c.lineTo(16.5, 16); c.arc(16.5, 18.5, 2.5, -Math.PI / 2, Math.PI, true); c.lineTo(14, 27); c.fill(); c.fillStyle = '#ff4a30'; c.fillRect(19, 10, 10, 6); c.restore();
  word(c, '149', 90, 790, 72, '#ff6a52', 800, 'center'); word(c, 'rules', 422, 786, 48, '#ff6a52', 800, 'center');
  // a marker's label
  pad(c, 512, 640, 512, 128, 0, '#c4210f'); word(c, 'REDLINE', 540, 724, 66, CREAM, 800); for (let i = 0; i < 5; i++) pad(c, 860 + i * 28, 660, 14, 88, 4, '#8d1206');
  // the eye: a scanner's lens
  const e = c.createRadialGradient(640, 896, 8, 640, 896, 126); e.addColorStop(0, '#ffffff'); e.addColorStop(0.16, '#ffd0c2'); e.addColorStop(0.34, '#ff3b22'); e.addColorStop(0.62, '#7c0a04'); e.addColorStop(1, '#140304'); c.fillStyle = e; c.fillRect(512, 768, 256, 256); c.strokeStyle = '#ff8a72'; c.lineWidth = 3; for (const r of [52, 78, 102]) { c.beginPath(); c.arc(640, 896, r, 0, TAU); c.stroke(); }
}

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), on = { vertexColors: true, map }, gloss = k.mat('#ffffff', { ...on, rough: 0.2, coat: 1 }), shell = k.mat('#ffffff', { ...on, rough: 0.16, coat: 1, side: THREE.DoubleSide }), matte = k.mat('#ffffff', { ...on, rough: 0.6, side: THREE.DoubleSide }), steel = k.mat('#ffffff', { vertexColors: true, rough: 0.25, metal: 0.85 }), lit = k.lit('#ffffff', 1.25, on);
  const put = (to, m, ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit) o.castShadow = false; return o; };
  const b = k.group(0, 1.0, 0, g);
  // the body: a ringed abdomen, a chest, a collar with the mark on it
  put(b, gloss, dye(at(ball(1, 40).scale(0.8, 0.52, 0.82), 0, -0.02, -0.36), DARK, 0.6), ...[0, 1, 2, 3, 4].map((i) => dye(at(tor(0.735 - Math.abs(i - 1) * 0.055, 0.045, 44).scale(1, 0.62, 1), 0, -0.05, -0.1 - i * 0.2), i % 2 ? '#8e160c' : COAL, 0.7)), dye(at(ball(1, 36).scale(0.74, 0.5, 0.46), 0, -0.02, 0.38), DARK, 0.6), print(at(new THREE.SphereGeometry(1, 44, 20, 0, TAU, 0, 1.45).scale(0.79, 0.55, 0.5), 0, 0.03, 0.36), [0, 640, 512, 256], 1.62, 1.04, 'top').translate(0, 0, 0));
  put(b, steel, dye(at(tor(0.71, 0.028, 60).scale(1, 0.7, 1), 0, 0.02, 0.06), '#c9ccd6'), dye(at(tor(0.5, 0.04, 48).scale(1, 0.8, 1), 0, 0.0, 0.76), '#b9bcc8'));
  // pages folded under the wing cases, three a side
  const pages = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const p = k.group(s * 0.1, 0.36 - i * 0.04, 0.1, b); put(p, matte, at(print(new THREE.PlaneGeometry(1.0, 0.84), [640, (i % 2) * 320, 384, 320], 1.0, 0.84), 0, 0, 0, -Math.PI / 2, 0, 0).translate(0, 0, -0.5).rotateY(Math.PI).translate(0, 0, -1.0), dye(at(rod([-0.5, 0, -0.08], [0.5, 0, -0.08], 0.02, 8)), RED)); return { p, s, i }; }));
  // the wing cases
  const cases = [-1, 1].map((s) => {
    const p = k.group(0, 0.03, 0.12, b), half = new THREE.SphereGeometry(1, 40, 26, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, 1.62).scale(0.95, 0.72, 0.98), edge = /** @type {number[][]} */ ([]);
    for (let i = 0; i <= 26; i++) { const q = (i / 26) * Math.PI; edge.push([s * 0.004, Math.sin(q) * 0.725, Math.cos(q) * 0.985 - 0.5]); }
    const rim = /** @type {number[][]} */ ([]); for (let i = 0; i <= 26; i++) { const q = (i / 26) * Math.PI; rim.push([s * Math.sin(q) * 0.96, -0.035, Math.cos(q) * 0.99 - 0.5]); }
    put(p, shell, at(print(half, [0, 0, 640, 640], 1.9, 1.94, 'top'), 0, 0, -0.5)); put(p, steel, dye(tube(edge, 0.022, 48), '#3a3238', 1), dye(tube(rim, 0.034, 48), '#dcdfe8', 1)); return { p, s };
  });
  // the head: two lenses, a jaw like a pair of braces, feelers that end in lights
  const h = k.group(0, 0.12, 0.9, b); h.scale.setScalar(1.24); const jaws = /** @type {any[]} */ ([]), feel = /** @type {any[]} */ ([]), eyes = /** @type {any[]} */ ([]);
  put(h, gloss, dye(ball(1, 34).scale(0.46, 0.38, 0.38), DARK, 0.7), dye(at(rbox(0.5, 0.07, 0.3, 0.035, 3), 0, 0.31, 0.2, 0.5), RED), dye(at(rbox(0.62, 0.2, 0.3, 0.1, 4), 0, -0.2, 0.2, 0.2), COAL), dye(at(rbox(0.36, 0.09, 0.2, 0.04, 3), 0, -0.13, 0.36, 0.3), RED));
  for (const s of [-1, 1]) {
    const e = k.group(s * 0.27, 0.1, 0.36, h); e.rotation.set(-0.14, s * 0.42, 0); put(e, steel, dye(tor(0.205, 0.04, 36), '#d8dbe4'), dye(at(cyl(0.23, 0.2, 36, 0.2), 0, 0, -0.12, Math.PI / 2), '#4a4650')); const glass = k.group(0, 0, 0, e); put(glass, lit, print(at(new THREE.SphereGeometry(0.2, 28, 14, 0, TAU, 0, 1.35).rotateX(Math.PI / 2).scale(1, 1, 0.6), 0, 0, -0.01), [512, 768, 256, 256], 0.4, 0.4)); eyes.push(glass);
    const j = k.group(s * 0.24, -0.2, 0.3, h), jaw = poly([[-0.06, -0.06, 0.05], [0.2, 0.02, 0.1], [0.27, 0.24, 0.12], [0.12, 0.52, 0.06], [-0.13, 0.56, 0.02], [0.05, 0.38, 0.06], [0.02, 0.3, 0.02], [0.1, 0.27, 0.05], [0.07, 0.14, 0.06], [-0.07, 0.08, 0.05]].map(([x = 0, y = 0, q = 0]) => [s * x, y, q])); put(j, gloss, at(dye(slab(jaw, 0.13, 0.04, 4, 10), RED, 0.8), 0, 0, 0, Math.PI / 2), dye(at(ball(0.11, 16), 0, 0, 0), COAL)); j.scale.setScalar(0.74); jaws.push({ j, s });
    const f = k.group(s * 0.2, 0.3, 0.12, h); put(f, gloss, dye(tube([[0, 0, 0], [s * 0.16, 0.34, 0.1], [s * 0.42, 0.62, 0.16], [s * 0.74, 0.72, 0.3]], 0.026, 30), COAL, 1), ...[0.34, 0.6].map((y, i) => dye(at(ball(0.045, 12), s * (0.16 + i * 0.24), y, 0.1 + i * 0.05), RED))); put(f, lit, dye(at(ball(0.085, 18), s * 0.76, 0.73, 0.31), '#ff4a30', 1)); feel.push({ f, s });
  }
  // the horn is the mark: seen from the side, an r with its red bar levelled at whoever is next
  const horn = k.group(0, 0.24, 0.02, h), U = 0.052, r = poly([[-7, -13], [-7, 5, 6.6], [4, 5], [4, -1], [-1, -1, 2.4], [-1, -13]].map(([x = 0, y = 0, q = 0]) => [x * U, y * U, q * U])), side = (geo) => at(geo, 0, 0, 0, 0, -Math.PI / 2);
  put(horn, gloss, side(at(dye(slab(r, 0.26, 0.035, 4, 12), CREAM, 0.86), 0, 0.62, 0)), dye(at(lathe([[0.2, 0], [0.22, 0.05], [0.19, 0.12], [0.17, 0.13]], 28), 0, -0.05, 0.14), DARK)); const bar = put(horn, lit, dye(at(rbox(0.25, 6 * U, 13 * U, 0.03, 3), 0, 0.62 + 2 * U, 10.6 * U), RED, 0.9)); bar.castShadow = true;
  // six legs on their own hips, a marker over each front one
  const legs = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => {
    const p = k.group(s * 0.55, -0.2, 0.42 - i * 0.5, b), z = [0.34, 0.02, -0.38][i] ?? 0, kn = [s * 0.55, 0.32, z * 0.8], ft = [s * 0.98, -0.8, z * 1.55];
    put(p, gloss, dye(at(ball(0.17, 18), 0, 0, 0), COAL), dye(tube([[0, 0, 0], [s * 0.3, 0.22, z * 0.45], kn], 0.1, 14), DARK, 0.8), dye(at(ball(0.135, 18), kn[0], kn[1], kn[2]), RED), dye(tube([kn, [s * 0.86, -0.12, z * 1.2], [s * 0.93, -0.55, z * 1.45]], 0.065, 16), COAL, 0.8), dye(rod([s * 0.93, -0.52, z * 1.44], ft, 0.045, 10), DARK), ...[0, 1, 2].map((j) => dye(at(cyl(0.035, 0.13, 8, 0.003), s * (0.82 + j * 0.06), 0 - j * 0.18, z * (1.1 + j * 0.12), 0, 0, -s * 1.1), RED)));
    put(p, steel, dye(at(tor(0.115, 0.02, 22), (kn[0] ?? 0) * 0.86, 0.29, z * 0.7, 0, 0, s * 0.9), '#c9ccd6'), ...[-1, 1].map((q) => dye(rod([ft[0] ?? 0, -0.77, ft[2] ?? 0], [(ft[0] ?? 0) + s * 0.12, -0.8, (ft[2] ?? 0) + q * 0.1], 0.025, 8), '#c9ccd6'))); return { p, s, i };
  }));
  const pens = [-1, 1].map((s) => { const p = k.group(s * 0.62, 0.12, 0.6, b), can = at(cyl(0.12, 0.74, 28), 0, 0, 0.16, Math.PI / 2); put(p, gloss, print(can, [512, 640, 512, 128], 0.3, 0.8), dye(at(cyl(0.135, 0.12, 28), 0, 0, -0.24, Math.PI / 2), DARK), dye(at(cyl(0.115, 0.16, 28, 0.07), 0, 0, 0.61, Math.PI / 2), COAL)); put(p, lit, dye(at(cyl(0.06, 0.16, 18, 0.028), 0, 0, 0.75, Math.PI / 2), '#ff5a3c', 1)); put(p, steel, dye(at(tor(0.13, 0.02, 26), 0, 0, 0.5), '#dcdfe8'), dye(rod([0, 0, 0], [-s * 0.16, -0.22, -0.16], 0.05, 10), '#8a8e9a')); return { p, s }; });
  return { g, tick(t, a) {
    const j = a.hurt * Math.sin(t * 62), open = 0.03 + Math.max(0, Math.sin(t * 0.7) - 0.86) * 0.7 + a.charge * 0.5 + a.strike * 0.85, look = Math.sin(t * 0.9) * sm(-0.2, 0.5, Math.sin(t * 0.37));
    b.position.set(j * 0.04, 1.0 + Math.sin(t * 2) * 0.03 - a.charge * 0.14 + a.strike * 0.12 - a.hurt * 0.14, a.strike * 0.3 - a.charge * 0.16); b.rotation.set(-0.34 - a.charge * 0.16 + a.strike * 0.24 + a.hurt * 0.12, look * 0.06, j * 0.05 + Math.sin(t * 1.1) * 0.012);
    for (const { p, s } of cases) p.rotation.set(open * 0.55, -s * open * 0.95, s * open * -0.5);
    for (const { p, s, i } of pages) { const f = sm(0.1, 0.9, open), w = f * Math.sin(t * 26 + i) * 0.05; p.rotation.set(f * (0.34 + i * 0.1) + w, -s * f * (0.5 + i * 0.42), -s * f * 0.24); p.scale.setScalar(0.78 + f * 0.32); }
    h.rotation.set(a.charge * 0.22 - a.strike * 0.2 + a.hurt * 0.3 + Math.sin(t * 1.3) * 0.03, look * 0.28, j * 0.08); horn.rotation.x = Math.sin(t * 1.6) * 0.015 - a.strike * 0.16;
    eyes.forEach((e) => { const wink = Math.sin(t * 0.83 + 2) > 0.988 ? 0.1 : 1; e.position.set(Math.sin(t * 2.6) * 0.012, 0, 0); e.scale.set(1 + a.charge * 0.14, wink * (1 + a.charge * 0.14 - a.hurt * 0.6), 1); });
    for (const { j: q } of jaws) q.rotation.x = 0.42 + a.charge * 0.2 - a.strike * 0.3; for (const { j: q, s } of jaws) q.rotation.y = -s * (0.02 + Math.max(0, Math.sin(t * 3.1)) * 0.05 - a.charge * 0.36 + a.strike * 0.1);
    for (const { f, s } of feel) f.rotation.set(Math.sin(t * 2.3 + s) * 0.07 - a.charge * 0.4 + a.go * 0.3, 0, s * (Math.sin(t * 1.9 + s * 2) * 0.06 - a.hurt * 0.4));
    for (const { p, s, i } of legs) { const w = (i + (s > 0 ? 1 : 0)) % 2 ? 1 : -1, step = a.go * Math.sin(t * 17) * w; p.rotation.set(0.34 + a.charge * 0.16 - a.strike * 0.24, step * 0.4, s * (Math.max(0, step) * 0.3 + (a.charge * 0.1 - a.strike * 0.08))); }
    for (const { p, s } of pens) { p.rotation.set(-0.1 + Math.sin(t * 1.7 + s) * 0.04 - a.charge * 0.3 + a.strike * 0.1, s * (0.34 - a.strike * 0.28), 0); p.position.z = 0.6 - a.charge * 0.14 + a.strike * 0.34; }
  } };
}
