#!/usr/bin/env node
// Kevin's own card on /about (src/lib/me.ts): its pictures, drawn from the kl signature alone (public/favicon.svg, the
// mark the header, the tab and every card's collector chip print). Run after the mark or the card's hue changes:
//   node scripts/me-art.mjs
// It writes src/assets/me/, which Vite names by content address at build:
//   kl.svg       the subject: the signature in paper with an ink edge, cropped to its own ink, standing in the window
//   ground.svg   the card's ground in its hue: the signature written small in rows, as every card's ground prints its
//                product's own matter, brighter behind the subject
//   border.svg   the card's border: the deep tone with the signature in rows a shade lighter, like monogrammed paper
//   field.svg    the border's monogram rows as one seamless tile, for /about's first screen around the card
//   frame.svg    the Window family's frame (r4/ex design/families.js W): the card less its window and its text panel
//   box.json     the subject's ink box in its own units, read by me.ts to place it
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/assets/me');
const mark = fs.readFileSync(path.join(ROOT, 'public/favicon.svg'), 'utf8');
const KL = /\sd="([^"]+)"/.exec(mark)?.[1];
if (!KL) throw new Error('me-art: no path in public/favicon.svg');
// the card's hue: a signature's blue-black ink (me.ts HUE reads the same number from box.json)
const HUE = 262;

// OKLCH to sRGB hex (Björn Ottosson's matrices), clamped to the gamut
function hex(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return '#' + lin.map((x) => { const v = Math.max(0, Math.min(1, x)); const g = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(g * 255).toString(16).padStart(2, '0'); }).join('');
}
const o = (L, C) => hex(L, C, HUE);

// the signature's ink box, from its own pixels (the path's control points overshoot its curves)
const R = 40; // px per unit
const raster = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${100 * R}" height="${100 * R}"><path d="${KL}"/></svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
for (let y = 0; y < raster.info.height; y++) for (let x = 0; x < raster.info.width; x++) {
  if (raster.data[(y * raster.info.width + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
}
const box = [x0 / R, y0 / R, (x1 + 1) / R, (y1 + 1) / R].map((v) => Math.round(v * 100) / 100);
const r2 = (v) => Math.round(v * 100) / 100;

// the subject: paper over an ink edge, the edge outside the ink (paint-order) so the letters keep their weight
const EDGE = 2.4;
const [bx0, by0, bx1, by1] = [box[0] - EDGE, box[1] - EDGE, box[2] + EDGE, box[3] + EDGE];
const sw = r2(bx1 - bx0), sh = r2(by1 - by0);
const SUBJECT_W = 1000;
const subject = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r2(bx0)} ${r2(by0)} ${sw} ${sh}" width="${SUBJECT_W}" height="${Math.round((SUBJECT_W * sh) / sw)}"><path d="${KL}" fill="${o(0.985, 0.012)}" stroke="${o(0.24, 0.09)}" stroke-width="${EDGE * 2}" stroke-linejoin="round" paint-order="stroke"/></svg>\n`;

// a field of small signatures in staggered rows: size s units tall, a step of dx by dy, each row offset half a step
function rows(x, y, w, h, s, dx, dy, fill, opacity, tilt) {
  const k = r2(s / (box[3] - box[1]));
  const use = [];
  for (let j = 0, yy = y + dy / 2; yy < y + h; j++, yy += dy) for (let xx = x - (j % 2 ? dx / 2 : 0); xx < x + w + dx; xx += dx) use.push(`<use href="#m" transform="translate(${r2(xx)} ${r2(yy)}) rotate(${tilt}) scale(${k}) translate(${r2(-(box[0] + box[2]) / 2)} ${r2(-(box[1] + box[3]) / 2)})"/>`);
  return `<g fill="${fill}" opacity="${opacity}">${use.join('')}</g>`;
}
const W = 1000, H = 1397;
// the energy's rays from behind the subject, every other wedge lit, as the set's grounds burst from their subjects
function burst(cx, cy, r, n, fill, opacity) {
  const wedges = [];
  for (let i = 0; i < n; i += 2) {
    const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI;
    wedges.push(`M${cx} ${cy}L${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))}L${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}Z`);
  }
  return `<path d="${wedges.join('')}" fill="${fill}" opacity="${opacity}"/>`;
}
const card = 'M48 0H952A48 48 0 0 1 1000 48V1349A48 48 0 0 1 952 1397H48A48 48 0 0 1 0 1349V48A48 48 0 0 1 48 0Z';

const ground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><path id="m" d="${KL}"/>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o(0.62, 0.15)}"/><stop offset="0.5" stop-color="${o(0.5, 0.16)}"/><stop offset="1" stop-color="${o(0.34, 0.12)}"/></linearGradient>
<radialGradient id="l" cx="500" cy="420" r="470" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${o(0.9, 0.07)}" stop-opacity="0.9"/><stop offset="0.55" stop-color="${o(0.75, 0.13)}" stop-opacity="0.35"/><stop offset="1" stop-color="${o(0.75, 0.13)}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<rect width="${W}" height="${H}" fill="url(#l)"/>
${burst(500, 420, 1500, 28, o(0.97, 0.04), 0.09)}
${rows(0, 140, W, 560, 52, 132, 92, o(0.97, 0.03), 0.2, -10)}
${rows(0, 700, W, H - 700, 30, 84, 58, o(0.97, 0.03), 0.12, -10)}
</svg>
`;

const border = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="none">
<defs><path id="m" d="${KL}"/></defs>
<path d="${card}" fill="${o(0.27, 0.1)}"/>
${rows(0, 0, W, H, 34, 92, 64, o(0.5, 0.14), 0.55, -10)}
<path d="${card}" fill="none" stroke="${o(0.72, 0.12)}" stroke-width="6" transform="translate(9 9) scale(0.982 0.987)"/>
</svg>
`;

// the border's monogram paper as one seamless tile (92 by 128 units, two of its staggered rows), so /about's first
// screen continues the card's border to the screen's edges at the card's own scale (site.css .me .cardpage)
const TX = 92, TY = 64;
const tileMarks = [];
for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) tileMarks.push([i * TX - (j % 2 ? TX / 2 : 0), TY / 2 + j * TY]);
const tk = r2(34 / (box[3] - box[1]));
const field = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TX} ${2 * TY}" width="${TX}" height="${2 * TY}">
<defs><path id="m" d="${KL}"/></defs>
<rect width="${TX}" height="${2 * TY}" fill="${o(0.27, 0.1)}"/>
<g fill="${o(0.5, 0.14)}" opacity="0.55">${tileMarks.map(([x, y]) => `<use href="#m" transform="translate(${r2(x)} ${r2(y)}) rotate(-10) scale(${tk}) translate(${r2(-(box[0] + box[2]) / 2)} ${r2(-(box[1] + box[3]) / 2)})"/>`).join('')}</g>
</svg>
`;

// the Window family's frame (W: the window 146 to 690, the text panel 702 to 1214, both edge to edge), as the rounds
// print it for every card of the family (public/ex/design/frames/<id>.svg)
const frame = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path fill="#fff" fill-rule="evenodd" d="${card.slice(0, -1)}ZM0 146H1000V690H0ZM0 702H1000V1214H0Z"/></svg>\n`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'kl.svg'), subject);
fs.writeFileSync(path.join(OUT, 'ground.svg'), ground);
fs.writeFileSync(path.join(OUT, 'border.svg'), border);
fs.writeFileSync(path.join(OUT, 'frame.svg'), frame);
fs.writeFileSync(path.join(OUT, 'field.svg'), field);
fs.writeFileSync(path.join(OUT, 'box.json'), JSON.stringify({ hue: HUE, ink: box, subject: { w: SUBJECT_W, h: Math.round((SUBJECT_W * sh) / sw) } }, null, 2) + '\n');
console.log(`me-art: wrote ${path.relative(ROOT, OUT)} (ink box ${box.join(' ')}, hue ${HUE})`);
