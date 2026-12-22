// node scripts/arena/rings.js — the marks set into each floor, drawn from straight above.
// CSS tilts them to the painting's camera. Every location has two layers: `base` is the
// floor's own material, `light` is a mask the page fills with the team's colour.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../../src/battle/rings/', import.meta.url));
fs.mkdirSync(out, { recursive: true });
const n = (v) => Number(v.toFixed(1));
const at = (r, a) => [n(100 + r * Math.cos(a)), n(100 + r * Math.sin(a))];
const turn = (count, fn) => Array.from({ length: count }, (_, i) => fn((i * 2 * Math.PI) / count, i)).join('');
const ring = (r, w, c, more = '') =>
  `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
const dashes = (r, count, fill) => {
  const part = (2 * Math.PI * r) / count;
  return `stroke-dasharray="${n(part * fill)} ${n(part * (1 - fill))}"`;
};
const poly = (points, c, more = '') => `<path d="M${points.map((p) => p.join(' ')).join('L')}Z" fill="${c}" ${more}/>`;
const star = (r, a, size, c, spikes = 4) => {
  const [x, y] = at(r, a);
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const b = a + (i * Math.PI) / spikes,
      q = i % 2 ? size * 0.32 : size;
    return [n(x + q * Math.cos(b)), n(y + q * Math.sin(b))];
  });
  return poly(points, c);
};
const leaf = (a, c, r = 79) => {
  const [x, y] = at(r - 5, a),
    [u, v] = at(r + 5, a + 0.17),
    [p, q] = at(r + 6, a + 0.03),
    [s, t] = at(r - 6, a + 0.15);
  return `<path d="M${x} ${y}Q${p} ${q} ${u} ${v}Q${s} ${t} ${x} ${y}" fill="${c}"/>`;
};
const line = (r, q, a, w, c) => {
  const [x, y] = at(r, a),
    [u, v] = at(q, a);
  return `<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`;
};

const art = {
  // A laurel cut into the slabs, with a pale worn lip.
  terrace: {
    base:
      ring(80, 25, '#1d2418', 'opacity=".34"') +
      ring(93, 1.6, '#f0ead0', 'opacity=".5"') +
      ring(67, 1.6, '#12170e', 'opacity=".6"') +
      turn(26, (a) => leaf(a, '#d9d8b6b0')),
    light: ring(90, 3.6, '#fff') + ring(69, 1.4, '#fffa') + turn(26, (a, i) => (i % 2 ? '' : leaf(a, '#fff6'))),
  },
  // Riveted iron over the furnace, hot along both seams.
  foundry: {
    base:
      ring(82, 21, '#120b0b', 'opacity=".82"') +
      ring(82, 15, '#352522') +
      ring(93.5, 2.2, '#ff7a24') +
      ring(70.5, 2.2, '#ffa13d') +
      turn(16, (a) => star(82, a + 0.196, 2.6, '#8d6a5b', 6)),
    light: ring(82, 6, '#fff', dashes(82, 16, 0.62) + ' transform="rotate(-7 100 100)"'),
  },
  // Brass let into the parquet around a compass rose.
  archive: {
    base:
      ring(82, 20, '#1a0d12', 'opacity=".5"') +
      ring(92.5, 2.4, '#e2b45c') +
      ring(71.5, 1.8, '#c8963f') +
      turn(24, (a) => star(82, a, 4, '#e9c372', 2)) +
      turn(8, (a, i) => {
        const r = i % 2 ? 38 : 62;
        return poly([at(r, a), at(12, a + 0.39), [100, 100]], '#e4b55d33') + poly([at(r, a), at(12, a - 0.39), [100, 100]], '#e4b55d59');
      }),
    light: ring(87.5, 3, '#fff') + turn(4, (a) => star(82, a + Math.PI / 4, 8, '#fff', 2)) + ring(76, 1.2, '#fffa'),
  },
  // A loaded brush pulled round the boards, dry where the paint ran out.
  atelier: {
    base:
      ring(83, 19, '#3a1c0c', 'opacity=".26"') +
      ring(84, 14, '#fff1d0', `opacity=".5" stroke-dasharray="463 65" stroke-linecap="round" transform="rotate(24 100 100)"`),
    light: [
      [86, 6, 1, 420, 20],
      [81.5, 3.2, 0.9, 455, 34],
      [90.5, 1.8, 0.8, 380, 52],
      [77.5, 1.3, 0.75, 300, 70],
      [94, 0.9, 0.6, 190, 160],
    ]
      .map(([r, w, o, length, from]) =>
        ring(r, w, '#fff', `opacity="${o}" stroke-dasharray="${length} 700" stroke-linecap="round" transform="rotate(${from} 100 100)"`),
      )
      .concat(turn(5, (a, i) => `<circle cx="${at(97 - (i % 2) * 28, a * 0.21 + 5.6)[0]}" cy="${at(97 - (i % 2) * 28, a * 0.21 + 5.6)[1]}" r="${1 + (i % 3) * 0.7}" fill="#fff"/>`))
      .join(''),
  },
  // A lit channel in wet plate, broken into a clock of cells.
  runtime: {
    base:
      ring(84, 18, '#020608', 'opacity=".8"') +
      ring(93.5, 1.4, '#7f98a0') +
      ring(74.5, 1.2, '#4b626a') +
      turn(12, (a) => line(75, 93, a, 1.6, '#7f98a0')) +
      turn(4, (a) => line(48, 64, a + Math.PI / 4, 1.4, '#7f98a088')),
    light: ring(84, 7, '#fff', dashes(84, 12, 0.76) + ' transform="rotate(3.6 100 100)"') + ring(67, 1.3, '#fffb', dashes(67, 48, 0.4)),
  },
  // A star dial engraved in the marble, gilded at the eight hours.
  observatory: {
    base:
      ring(84, 19, '#242d5e', 'opacity=".36"') +
      ring(93, 1.5, '#1d2550') +
      ring(74.5, 1.2, '#1d2550') +
      turn(72, (a, i) => line(75, i % 6 ? 78 : 81.5, a, 0.9, '#1d2550')) +
      turn(8, (a, i) => star(84.5, a, i % 2 ? 4.6 : 7.4, '#f1c25a')) +
      turn(8, (a, i) => line(i % 2 ? 24 : 40, 66, a, 0.8, '#1d255066')) +
      ring(40, 0.9, '#1d2550', 'opacity=".45"'),
    light: ring(90.5, 3.2, '#fff') + ring(70.5, 1.3, '#fffb') + turn(8, (a) => star(70.5, a + Math.PI / 8, 3.6, '#fff')),
  },
};
for (const [id, layers] of Object.entries(art))
  for (const [name, body] of Object.entries(layers))
    fs.writeFileSync(`${out}${id}-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>\n`);
