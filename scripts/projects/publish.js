// Add site editions to the pinned card scripts, both in sync and offline.
// A poster carries its frame so no extra atlas or canvas is needed.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { illustrations } from './illustrations.js';
import { projects, face } from './data.js';

const json = x => JSON.stringify(x, null, 1);
const map = fn => json(Object.fromEntries(projects.map(f => [f.id, fn(f)])));
function insert(text, anchor, patch) {
  const bare = text.replace(/\/\/ Site editions start\n[\s\S]*?\/\/ Site editions end\n/, '');
  const parts = anchor ? bare.split(anchor) : [bare, ''];
  if (parts.length !== 2 || projects.some(f => bare.includes('"' + f.id + '"') || bare.includes("'" + f.id + "'")))
    throw Error('Review site editions against the new round at ' + anchor);
  return parts[0] + '// Site editions start\n' + patch + '\n// Site editions end\n' + anchor + parts[1];
}
function amend(text, anchor, applied) {
  if (text.includes(applied)) return text;
  if (text.split(anchor).length !== 2) throw Error('Review site edition patch at ' + anchor);
  return text.replace(anchor, () => applied);
}
// Every pocket already has its source index in --n, including future releases.
// Override just the swaps within a row that separate matching frame families.
// Explicit player order is inline and still wins. The pack has no --n.
function wallOrder(text) {
  const block = /\/\* wall-order:auto[\s\S]*?\/\* wall-order:end \*\//g;
  const current = text.match(block);
  if (current?.length !== 1) throw Error('Review the gallery row ordering');
  /** @type {[string, number[][]][]} */
  const rows = [
    ['(min-width: 564px) and (max-width: 1139.98px)', [[3, 4], [9, 10], [15, 16], [19, 20]]],
    ['(min-width: 1140px) and (max-width: 2257.98px)', [[7, 8], [9, 10], [13, 15], [21, 22], [23, 24], [29, 32]]],
    ['(min-width: 2258px)', [[7, 8], [18, 20], [23, 24], [29, 30, 31]]],
  ];
  const css = rows.map(([condition, cycles]) => {
    const orders = cycles.flatMap(cycle => cycle.map((n, i) => {
      const slot = cycle[(i + cycle.length - 1) % cycle.length];
      return '.wall > .pocket:nth-child(' + n + ') { order: ' + (slot - 1) + '; }';
    }));
    return '@container ' + condition + ' { ' + orders.join(' ') + ' }';
  });
  return text.replace(block, ['/* wall-order:auto (scripts/projects/publish.js) */',
    '.wall > .pocket { order: var(--n, 999); }', ...css, '/* wall-order:end */'].join('\n'));
}
export const editions = {
  'public/ex/ui.css': wallOrder,
  'public/ex/design/card.js': text => amend(text,
    '      if (!c) return M.baseCard(f, opts, env);',
    `      if (!c) {
        const ground = M.mediaOf(f, env).ground;
        let h = M.baseCard(f, opts, env);
        if (!ground || !ground.framed) return h;
        // The window and its foil border are a single print. Keep the standard
        // pane and window proportions, with the tilt glint on top of the foil.
        h = once(h, /^<div class="card/, '<div class="card dz', 'printed frame', f.id);
        h = once(h, ' data-id=', ' data-fam="W" data-finish="ink" data-id=', 'window family', f.id);
        return once(h, '<i class="pane"></i>', '<i class="pane" style="left:4cqw;top:14.6cqw;width:92cqw;height:54.4cqw"></i>', 'window pane', f.id);
      }`),
  'public/ex/gallery.js': text => {
    const safe = amend(text, '    cv.style.opacity = 0;', '    if (cv) cv.style.opacity = 0;');
    return amend(safe, "if (Ground.available && (fine.matches || params.has('og')))", "if (cv && Ground.available && (fine.matches || params.has('og')))");
  },
  'public/ex/markup.js': text => {
    const shadow = "    if (!p || !p.box) return '';";
    text = amend(text, shadow + '\n    // round ex.2', shadow + '\n    if (mediaOf(f, env).ground?.framed) return ""; // shadow is printed\n    // round ex.2');
    const anchor = 'const factOrder = (f) => STAT';
    const applied = anchor + '.filter(([k]) => f.facts[FACT[k]])';
    const order = amend(text, anchor, applied);
    const start = '<div class="figs">${figs}</div>';
    const end = '<time datetime="${sp.to}">${sp.to}</time></p>';
    const facts = amend(order, start, '${figs ? `' + start + '` : ""}');
    return amend(amend(facts, '<p class="span" data-days=', '${sp.exact ? `<p class="span" data-days='), end, end + '` : ""}');
  },
  // A new project may have no counts yet. It ranks last instead of throwing,
  // which left Play and Pack dead on the gallery.
  'public/ex/engine.js': text => amend(text, 'fighters.map((f) => f.facts[r.fact].value)', 'fighters.map((f) => f.facts[r.fact]?.value ?? 0)'),
  'public/ex/fighters.js': text => insert(text, "if (typeof module === 'object' && module.exports) module.exports = { RULES, FIGHTERS };",
    'FIGHTERS.splice(5, 0, ...' + json(projects.slice(0, 2)) + ');\nFIGHTERS.splice(FIGHTERS.length - 3, 0, ...' + json(projects.slice(2)) + ');'),
  'public/ex/face.gen.js': text => insert(text, "  if (typeof module === 'object' && module.exports) module.exports = { FACE };",
    'Object.assign(FACE, ' + map(face) + ');'),
  'public/ex/media.gen.js': text => insert(text, '',
    'Object.assign(globalThis.MEDIA.media, ' + map(({ id }) => ({
      pop: subject(id),
      ground: { framed: true, src: 'posters/' + id + '.webp', half: 'posters/' + id + '@0.5x.avif', w: 756, h: 1056 },
      logo: { src: 'media/' + id + '/logo.svg', kind: 'logo', fill: id !== 'fieldwork', ground: '#142f49' },
    })) + ');'),
};

const art = name => fs.readFileSync(new URL('art/' + name, import.meta.url));
const motifs = {
  ashsong: '<path d="M-12 10Q0 -4 12 10T36 10T60 10T84 10M-12 16Q0 2 12 16T36 16T60 16T84 16"/>',
  emberfold: '<path d="M0 23L18 1H35L17 23ZM36 23L54 1H71L53 23Z"/>',
  entropic: '<path d="M2 6h12v12H2zM24 4l11 3-3 11-11-3zM43 9l8-5 5 8-8 5zM63 13h4v4h-4z"/>',
  fieldwork: '<path d="M0 12H72M12 0V24M36 0V24M60 0V24"/><path fill="white" d="M7 7h10v10H7zM55 7h10v10H55z"/>',
};
// A separate transparent foreground uses the original cards' cut ladder.
// All detail, including the metal, ruling and cast shadow, is baked offline.
const svg = (w,h,body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">${body}</svg>`);
const width = 810, height = 450, x = -27, y = 90;
const subject = id => {
  const src = 'media/' + id + '/subject.webp';
  return {
    src, hi: src, w: width, lw: width, h: height,
    box: [x, y, x + width, y + height].map(v => v / 756),
    cuts: [[.5, 'media/' + id + '/subject-half.webp', width/2]],
  };
};

async function poster(f, photo) {
  const { id } = f;
  const { ink, panel, energy, deep, metalHi, metalLo } = face(f).hue;
  const { scene, hero, etch } = illustrations[id](photo);
  const rays = Array.from({ length: 54 }, (_, i) =>
    `<path d="M378 355l-23 950 84 -2Z" transform="rotate(${i * 360/54} 378 355)" fill="${i%2 ? '#fff' : deep}"/>`).join('');
  const border = svg(756,1056,`<defs>
    <linearGradient id="foil" x2="1" y2=".04">
      <stop stop-color="${metalLo}"/><stop offset=".16" stop-color="${metalHi}"/><stop offset=".29" stop-color="${metalLo}"/>
      <stop offset=".48" stop-color="${metalHi}"/><stop offset=".61" stop-color="white"/>
      <stop offset=".7" stop-color="${metalLo}"/><stop offset=".93" stop-color="${metalHi}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient>
    <linearGradient id="base" x2=".12" y2="1">
      <stop stop-color="${deep}"/><stop offset=".42" stop-color="${energy}"/>
      <stop offset=".55" stop-color="${panel}"/><stop offset=".8" stop-color="${energy}"/>
      <stop offset=".96" stop-color="${panel}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient>
    <pattern width="72" height="24" id="m" patternUnits="userSpaceOnUse">
      <g stroke="${ink}" stroke-width="2.8" fill="none">${motifs[id]}</g>
    </pattern>
    <clipPath id="picture"><rect x="13" y="110" width="730" height="409" rx="10"/></clipPath>
    </defs>
    <rect width="756" height="1056" fill="url(#base)"/>
    <g opacity=".19">${rays}</g>
    <g fill="none" stroke="${deep}" stroke-width="2.5" opacity=".26">${etch}</g>
    <rect width="756" height="1056" fill="url(#m)" opacity=".13"/>
    <path fill="${deep}" d="M0 0H25V1056H0ZM731 0H756V1056H731Z"/>
    <path fill="url(#foil)" d="M6 0H22V1056H6ZM734 0H750V1056H734Z"/>
    <path fill="url(#m)" d="M6 0H22V1056H6ZM734 0H750V1056H734Z"/>
    <path fill="url(#foil)" d="M0 0H756V24H0ZM0 1032H756V1056H0Z"/>
    <path fill="url(#m)" d="M0 0H756V24H0ZM0 1032H756V1056H0Z"/>
    <rect x="6" y="103" width="744" height="423" rx="12" stroke="${deep}" stroke-width="5" fill="url(#foil)"/>
    <g clip-path="url(#picture)"><g transform="translate(0 105)">${scene}</g></g>
    <rect x="14" y="110" width="728" height="409" rx="10" stroke="${ink}" stroke-width="4" fill="none"/>
    <rect x="2" y="2" width="752" height="1052" rx="34" fill="none" stroke="url(#foil)" stroke-width="5"/>`);
  const cut = svg(width,height,`<g transform="translate(${-x} ${105-y})">${hero}</g>`);
  const fg = await sharp(cut,{ density: 144 }).resize(width).png().toBuffer();
  const shadow = await sharp(fg).extract({ left:-x-7, top:0, width:756, height }).blur(8)
    .linear([0,0,0,.55],[23,11,26,0]).png().toBuffer();
  const image = await sharp(border).composite([{ input: shadow, left:0, top:y+11 }]).png().toBuffer();
  return { image, fg };
}

export async function projectAssets() {
  const assets = new Map();
  for (const f of projects) {
    const { id } = f, photo = art(id + (id === 'entropic' ? '.png' : '.jpg'));
    const { image, fg } = await poster(f, photo);
    assets.set('public/ex/' + subject(id).src, await sharp(fg).webp({ quality: 92 }).toBuffer());
    assets.set('public/ex/' + subject(id).cuts[0][1], await sharp(fg).resize(width/2).webp({ quality: 86 }).toBuffer());
    assets.set('public/ex/posters/' + id + '.webp', await sharp(image).webp({ quality: 86 }).toBuffer());
    assets.set('public/ex/posters/' + id + '@0.5x.avif', await sharp(image).resize(378).avif({ quality: 63 }).toBuffer());
    assets.set('public/ex/media/' + id + '/logo.svg', art(id + '.svg'));
    // The large ability banner and the command strip request an isolated
    // subject. Cut the front idle cell once, never the rectangular poster.
    const idle = await sharp('src/battle/sheets/tall/' + id + '.webp')
      .extract({ left: 0, top: 0, width: 160, height: 128 }).png().toBuffer();
    const actor = sharp(idle).trim({ threshold: 1 });
    for (const [scale, width] of Object.entries({ '0.25': 112, '0.5': 224 })) {
      const sprite = actor.clone().resize(width, width, {
        fit: 'contain', kernel: 'nearest', background: { r: 0, g: 0, b: 0, alpha: 0 },
      });
      assets.set('public/ex/media/' + id + '/pop@' + scale + 'x.webp', await sprite.webp({ lossless: true }).toBuffer());
    }
    const print = 'src/battle/prints/' + id + '.webp';
    const card = await sharp(print).resize(396, 553).png().toBuffer();
    assets.set('public/og/' + id + '.jpg', await sharp(photo).resize(1200, 630).blur(26)
      .composite([{ input: card, left: 402, top: 42 }]).jpeg({ quality: 91 }).toBuffer());
  }
  return assets;
}

if (import.meta.main) {
  const file = 'sync.lock.json';
  const lock = JSON.parse(fs.readFileSync(file, 'utf8')), stage = lock.stages.cards;
  const sha = data => createHash('sha256').update(data).digest('hex');
  const files = await projectAssets();
  for (const [dest, patch] of Object.entries(editions)) files.set(dest, Buffer.from(patch(fs.readFileSync(dest, 'utf8'))));
  const changes = [];
  for (const [dest, data] of files) {
    const old = stage.list[dest], sha256 = sha(data);
    if (fs.existsSync(dest) && old?.sha256 !== sha(fs.readFileSync(dest))) throw Error('Unrecorded changes in ' + dest);
    if (old?.sha256 === sha256 && fs.existsSync(dest)) continue;
    stage.list[dest] = { src: old?.src || 'scripts/projects/publish.js', sha256, bytes: data.length };
    stage.files += old ? 0 : 1;
    stage.bytes += data.length - (old?.bytes || 0);
    changes.push([dest, data]);
  }
  if (changes.length) changes.push([file, json(lock) + '\n']);
  for (const [dest, data] of changes) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest + '.tmp', data);
    fs.renameSync(dest + '.tmp', dest);
  }
}
