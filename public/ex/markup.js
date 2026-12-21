// One card, one source: the markup of the card, its back, the inspection sheet, the dock, the deck and
// the pack. build.mjs prints it into the static pages (the first paint) and gallery.js fills the lens with
// the same functions. Works as a classic script (globalThis.MARKUP) and as a CommonJS module.
//   card(f, opts, env)   env = { face, media, order, set, art, recipes } (each optional: without face or media it reads
//                        face.gen.js and media.gen.js beside it; the page never prints a card, it clones the printed one)
//   sheet(f, media, o)   the record: name, figures with receipts, range, the four moves as rows, pinned commit, credit
//   dock(you, rival, fighters, rules), deck(), pack(fighters), header(), inspect()
//   icon(name, cls)      a <use> of the sprite build.mjs inlines from icons/icons.svg (the only svg source)
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MARKUP = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // fonts/typeset.mjs, verbatim: the subset carries exactly what this can output (tools/check.mjs compares them).
  const UNIT = /(\d)\s(ms|s|px|fps|KB|MB)\b/g;
  function typeset(text) {
    return text
      .normalize('NFC')
      .replace(/\.\.\./g, '…')
      .replace(/(^|[\s(])-(?=\d)/g, '$1−')
      .replace(UNIT, '$1 $2')
      .replace(/(^|[\s(])"/g, '$1“')
      .replace(/"/g, '”')
      .replace(/(^|[\s(])'/g, '$1‘')
      .replace(/'/g, '’');
  }
  const t = (s) => esc(typeset(String(s ?? '')));
  const num = (v) => (typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: 3 }) : String(v));
  const pct = (v) => Math.round(v * 10000) / 100 + '%';
  // a unit agrees with its number: 1 commit, 1 GitHub star, 1 commit per active day (the sheet and the twins)
  const unitOf = (v, unit) => (v === 1 ? String(unit).replace(/^(.*?)s(?= per |$)/, '$1') : String(unit));
  const icon = (name, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" data-icon="${name}"><use href="#i-${name}"/></svg>`;

  // The kl signature from src/components/kevin-liu-mark.tsx, for the favicon. The back draws the same
  // signature from the icon set (icons/src/icons.mjs, `kl`), so the page has one svg source.
  const KL = 'M13.29 73.13L19.08 62.87L25.81 48.72L28.91 41.75L30.73 37.33L32.26 33.21L33.44 29.44L34.20 26.10L34.39 24.61L34.46 23.24L34.37 21.98L34.12 20.82L33.64 19.72L32.80 18.61L31.80 18.00L30.68 17.59L29.46 17.46L28.23 17.66L27.10 18.15L26.12 18.86L25.25 19.73L24.49 20.72L23.18 23.00L22.60 24.28L21.56 27.09L20.24 31.81L19.49 35.21L18.84 38.74L17.84 45.92L17.21 52.81L20.80 54.39L24.14 52.20L32.36 46.38L34.93 44.74L36.48 43.88L37.85 43.28L38.93 43.03L39.30 43.05L39.50 43.17L39.47 43.33L39.21 43.44L38.83 43.37L38.39 43.01L38.31 43.51L37.86 44.29L36.46 45.76L34.39 47.29L32.73 48.27L30.94 49.18L29.05 49.99L26.18 50.99L23.43 51.67L21.00 52.00L20.39 56.13L21.79 57.03L23.22 58.38L24.72 60.18L27.89 64.55L29.65 66.79L30.96 68.18L32.42 69.40L34.10 70.37L35.02 70.71L35.99 70.94L36.99 71.04L38.00 71.00L37.77 71.08L39.41 70.72L40.83 70.03L42.17 69.10L43.51 67.96L44.86 66.60L46.23 65.02L47.63 63.25L50.46 59.19L53.27 54.57L54.65 52.09L57.28 46.93L59.68 41.64L60.76 38.99L62.65 33.82L64.08 28.94L64.59 26.67L64.96 24.53L65.18 22.53L65.21 20.71L65.07 19.05L64.71 17.55L64.09 16.18L64.11 16.26L63.31 15.11L62.23 14.17L60.78 13.61L59.21 13.69L57.81 14.28L56.59 15.20L55.49 16.35L54.46 17.71L52.53 20.96L50.71 24.84L49.02 29.22L47.49 33.96L46.16 38.93L45.07 44.00L44.28 49.01L43.83 53.85L43.76 56.16L43.80 58.38L43.96 60.50L44.26 62.51L44.71 64.30L45.30 65.90L46.03 67.35L46.90 68.64L47.93 69.75L49.08 70.66L50.33 71.35L51.64 71.85L52.98 72.16L54.35 72.31L55.74 72.31L57.14 72.20L60.01 71.67L61.49 71.26L64.53 70.20L69.30 68.08L75.64 63.91L82.13 59.20L81.87 58.80L76.49 61.47L71.24 63.81L63.33 66.97L60.54 67.81L59.24 68.08L56.86 68.33L55.80 68.29L54.00 67.91L53.27 67.58L52.10 66.71L51.18 65.52L50.77 64.76L50.03 62.74L49.73 61.45L49.39 58.14L49.36 56.21L49.42 54.14L49.82 49.71L50.15 47.39L51.02 42.62L51.56 40.23L52.81 35.51L54.23 31.03L55.77 26.95L56.56 25.11L58.14 21.94L59.61 19.61L60.92 17.95L61.00 17.37L61.36 17.31L61.89 17.74L62.37 18.44L62.68 19.46L62.81 20.78L62.78 22.37L62.57 24.18L62.21 26.18L61.06 30.63L60.29 33.03L58.43 38.06L57.35 40.64L54.97 45.82L52.37 50.85L51.01 53.26L48.23 57.73L46.84 59.75L44.11 63.22L42.81 64.62L41.56 65.75L40.41 66.58L39.39 67.05L38.62 67.15L38.23 66.92L38.00 67.00L37.54 66.86L36.74 66.45L35.52 65.49L34.16 64.04L29.43 57.66L27.53 55.44L26.09 54.09L25.30 53.49L23.56 52.49L21.61 51.87L21.00 56.00L24.08 55.87L26.23 55.51L28.43 54.96L31.73 53.86L33.87 52.97L35.92 51.96L38.73 50.27L41.14 48.37L42.47 46.93L43.03 46.13L43.50 45.24L43.83 44.26L43.99 43.19L43.90 42.07L43.55 40.98L42.66 39.88L41.64 39.29L40.59 39.07L39.65 39.11L38.82 39.28L36.52 40.18L33.27 42.05L30.61 43.83L22.39 49.64L19.20 51.61L22.79 53.19L23.39 46.55L24.07 41.37L24.95 36.30L26.02 31.59L27.24 27.52L28.11 25.32L29.37 22.99L30.41 21.47L30.72 21.34L31.47 21.34L31.77 21.70L31.98 22.35L32.06 23.26L32.00 24.38L31.50 27.16L31.07 28.78L29.91 32.39L28.39 36.41L25.60 43.01L16.85 61.81L12.71 72.87Z';
  // The set's back, one for all 26 (it hides which card it is): the burst of the set's hues and the kl signature struck
  // large, the same mark as the seal in every collector chip (Kevin 11-02: "for the kl badge use our proper logo").
  const BACK = `<div class="back" aria-hidden="true"><i class="tint"></i>${icon('kl', 'emb')}</div>`;

  const PREVIOUS = 'https://portfoliomon.kevinliu.studio';
  // the previous site's own name, the deck's label and its promo card's title (Kevin 12-04: "change previous site to
  // Portfoliomon Showdown"; tools/art/previous-card.mjs prints the same into the card's record)
  const PREVIOUS_NAME = 'Portfoliomon Showdown';
  const NOLINK = new Set(["agent-pets","bday-land","powerlifting","elo","kevin-wiki","sandbox-arena","dedalus-terminal"]); // private or unpushed: receipts print as text
  const STAT = [['hp', 'Health'], ['atk', 'Reach'], ['def', 'Proof'], ['spd', 'Pace']];
  const FACT = { hp: 'build', atk: 'reach', def: 'proof', spd: 'pace' };

  // ---------- the card (EX.md 5 to 17: frame B, Glass, with the judges' grafts) ----------
  // Layers, back to front (EX.md 13): .en (the energy: poster, then canvas.ground; the only clip) 1, .rim 2, .pane and
  // its cracks 3, the smoked bars and frosted slips 4, .pop (the subject) 5, .fx (the front effects) and the shards 6,
  // type 7. Nothing that holds .pop or .fx clips. Every size is cqw of the card (1cqw = W / 100), on EX.md 5's zone map.
  //   env = { face (face.gen.js FACE, else globalThis.FACE), media (media.gen.js), order (Kevin's order of ids, for the
  //   collector number), set (the roster's size), art, recipes } ; opts = { id, focusable, hi, extra, cls, style, back }
  const WIN = { u0: 0.034, u1: 0.966, v0: 0.146, v1: 0.690 }; // 12-03: 0.544W tall (Kevin: "bigger hero", then "hero images should be not as huge"), 0.500W since round ex.2, 0.454W before
  // Name fit (EX.md 5), decided from the face's own advances so nothing measures at run time and a new card needs no
  // step (round ex.2, engineer: the hand-typed table is gone). ADV is Katagami Sans at weight 800 for U+0020 to U+007E,
  // in thousandths of an em, measured in Chromium from fonts/katagami-sans-cards.woff2 with kerning off
  // (icons/tools/name-fit.mjs writes this line). A title's width is the sum; this face's kerning tightens most titles
  // (up to 1.9%) and widens none by more than 0.7%, so the fit keeps 0.7% in hand. The slot is 0.42W, from 0.156 to
  // 0.032W short of a three digit health block. Every title sets on one line at its fit (Kevin 11-02: "for long titles
  // that are spilling in two lines, like claude of tanks and agent machines ... i meant make them ONE line"), and
  // card.css centres it on the bar's centre line. The slot was 0.362W while the seal stood before the health block;
  // once Kevin moved the seal to the collector chip, the long names took that room, so one line of Claude of Tanks
  // sets at 0.052W rather than 0.045W. face.gen.js carries nf from this (tools/face-data.mjs).
  const ADV = [209,366,605,659,663,1037,689,363,385,385,596,690,363,473,363,406,701,436,642,663,695,640,635,591,672,635,363,363,690,690,690,590,1047,782,666,707,705,625,598,714,749,288,593,749,574,950,768,722,654,736,665,671,682,724,782,1070,774,764,686,385,406,385,497,489,392,592,627,578,642,582,450,629,642,289,289,600,289,935,642,592,627,642,427,581,391,642,623,870,602,627,585,496,397,496,690];
  const SLOT = 0.42;
  const advOf = (s) => {
    let w = 0;
    for (const ch of String(s)) { const c = ch.codePointAt(0); w += (c >= 32 && c < 127 ? ADV[c - 32] : 700) / 1000; }
    return w;
  };
  // A card that prints no health number (a promo card: the deck's face) keeps the set's clearance before its type icons
  // instead: a full slot ends 0.032W before the health block (0.576W, the block at 0.608W), and the icons stand at 0.822W,
  // so its slot runs 0.156W to 0.790W. Portfoliomon Showdown sets on one line there at 0.0517W, beside the set's longest
  // names (Agent Machines 0.0515W, Claude of Tanks 0.052W), and under the 9 px floor (below 174 px) it breaks as they do.
  const SLOT_FREE = 0.634;
  const fitOf = (title, slot = SLOT) => Math.min(0.0715, Math.floor(((0.993 * slot) / Math.max(advOf(title), 0.001)) * 10000) / 10000);
  // The face title (owner ex.4, Kevin 11-02: "i meant make them ONE line"): a title whose one-line fit falls under 0.05W
  // (10.7 px on the 215 px wall) prints a short form on the face, so it reads as a name and not as a label. The full title
  // stays in the card's label, the info back, the inspect sheet and the twins, and the what line keeps the rest
  // ("Princeton's powerlifting club website ..."). f.short, when the roster carries one, wins; Kevin may choose another.
  const SHORT = { powerlifting: 'Powerlifting' };
  const faceTitle = (f) => f.short || SHORT[f.id] || f.title;
  // face.gen.js's nf is fitted to the title; a face title takes its own fit
  const freeOf = (f) => f.stats.hp == null;
  const nameFit = (f, face) => { const ft = faceTitle(f); return { nf: freeOf(f) ? fitOf(ft, SLOT_FREE) : ft === f.title && face && face.nf ? face.nf : fitOf(ft) }; };
  const r4 = (v) => Math.round(v * 10000) / 100; // card widths to cqw, two decimals
  // A block never ends on a short line (round ex.5, craft): balance narrowed every line of a block to even them out, and
  // pretty alone still left 38 of 104 blocks ending on a line under 0.40 of the column. So the face fills each line
  // (card.css text-wrap: pretty), and a block whose last line could fall under half the column keeps its last words
  // together (.kw, white-space: nowrap) until they make at least 0.42 of it, never more than 0.7: the words that would have ended a line short are carried down with
  // the ones before them, the line above keeps the rest of its fill, and no block gains a line. ADV5 is Katagami Sans at
  // weight 500 for U+0020 to U+007E and then EXTRA5, in thousandths of an em, kerning off (icons/tools/text-fit.mjs
  // writes this line); the face's columns are cqw of the card, so a block wraps the same at every width from 225 px.
  const ADV5 = [265,292,498,639,646,994,654,314,369,369,522,668,305,463,305,371,647,407,617,630,657,604,594,572,631,594,305,305,668,668,668,529,984,711,657,693,703,617,603,706,745,273,576,689,575,914,757,712,642,741,648,655,654,740,711,1005,703,698,642,369,371,369,477,463,338,569,604,556,619,564,400,604,603,253,253,560,253,889,603,573,604,619,388,540,342,603,576,830,559,577,560,442,347,442,668,279,477,474,173,915,668,668];
  const EXTRA5 = [0x2019, 0x201c, 0x201d, 0x202f, 0x2026, 0x2212, 0xd7];
  const adv5 = (s) => {
    let w = 0;
    for (const ch of s) { const c = ch.codePointAt(0); const i = c >= 32 && c < 127 ? c - 32 : EXTRA5.indexOf(c) >= 0 ? 95 + EXTRA5.indexOf(c) : -1; w += (i >= 0 ? ADV5[i] : 600) / 1000; }
    return w;
  };
  // each column in ems of its own type: the trait rule and a move's description run 86.4cqw at 4cqw (the band's
  // 93.2cqw less its 1.4cqw pads and the slip's 1.8 and 2.2), the what line 68.7cqw at 3.75cqw (72.1 less 1.8 and 1.6)
  const COL = { body: 86.4 / 4, what: 68.7 / 3.75 };
  // the block's last line as a greedy fill would set it, in its column's share; the face's kerning tightens a line by up
  // to 2%, so the advances are taken at 0.985
  function lastLine(words, col) {
    let cur = '';
    for (const x of words) { const t = cur ? cur + ' ' + x : x; if (0.985 * adv5(t) <= col || !cur) cur = t; else cur = x; }
    return (0.985 * adv5(cur)) / col;
  }
  // how many lines a block takes in its column on a greedy fill (the same estimate as lastLine): a description of three
  // lines or more is set balanced (craft ex.5: text-wrap pretty set 15 of 49 three-line descriptions as one long line
  // over two short ones, Katagami 0.93 / 0.55 / 0.48), a shorter one stays pretty so it fills its lines
  // kept()'s last words wrap as one unit (span.kw is nowrap), so they count as one token here
  function linesOf(text, col) {
    const s = typeset(String(text ?? ''));
    const k = kept(text, col).match(/<span class="kw">([^<]*)<\/span>$/);
    const tail = k ? k[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'") : null;
    const words = tail && s.endsWith(tail) ? [...s.slice(0, s.length - tail.length).trim().split(' ').filter(Boolean), tail] : s.split(' ');
    // read a little wide (1.02 of the advances, where lastLine reads 0.985): a block the estimate sets on two full lines
    // can take a third in the page, and balancing a block that stays on two costs nothing a reader sees
    let cur = '', n = 1;
    for (const x of words) { const t = cur ? cur + ' ' + x : x; if (1.02 * adv5(t) <= col || !cur) cur = t; else { cur = x; n++; } }
    return n;
  }
  function kept(text, col) {
    const s = typeset(String(text ?? ''));
    const words = s.split(' ');
    // a block whose estimate ends between half and 0.85 of the column prints as it is, one run with no span (of 35 such
    // blocks, the shortest real last line is 0.58); one that ends shorter, or so full that a word may yet wrap, keeps
    // its tail together (.work/face-ex5/wrap-pretty.json against the estimate)
    const last = words.length < 3 ? 1 : lastLine(words, col);
    if (words.length < 3 || (last >= 0.5 && last < 0.85)) return esc(s);
    const sp = ADV5[0] / 1000;
    let k = 1, w = adv5(words[words.length - 1]);
    while (k < words.length - 1 && w < 0.42 * col) {
      const nw = w + sp + adv5(words[words.length - 1 - k]);
      if (nw > 0.7 * col) break;
      w = nw; k++;
    }
    if (k < 2) return esc(s);
    return `${esc(words.slice(0, -k).join(' '))} <span class="kw">${esc(words.slice(-k).join(' '))}</span>`;
  }
  // a seeded generator, so a card's shards and cracks are the same on every print
  function rng(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    let s = h >>> 0;
    return () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  // The pane breaks where the subject crosses it: at both ends of every span along which its own alpha crosses the
  // window's foot and sides (media.gen.js pop.cross, measured from the pixels by tools/media.py). Spans closer than
  // 0.03W merge and slivers under 0.012W drop, so a picture with a ragged edge breaks the pane in a few clean places.
  function breaks(pop) {
    const c = (pop && pop.cross) || {};
    const clean = (list) => (list || []).reduce((out, [a, b]) => { const l = out[out.length - 1]; if (l && a - l[1] < 0.03) l[1] = b; else out.push([a, b]); return out; }, []).filter(([a, b]) => b - a >= 0.012);
    const pts = [];
    for (const [a, b] of clean(c.foot)) {
      if (a > WIN.u0 + 0.01) pts.push({ u: a, v: WIN.v1, nx: 0, ny: 1, side: -1 });
      if (b < WIN.u1 - 0.01) pts.push({ u: b, v: WIN.v1, nx: 0, ny: 1, side: 1 });
    }
    for (const [a, b] of clean(c.left)) { if (a > WIN.v0 + 0.01) pts.push({ u: WIN.u0, v: a, nx: -1, ny: 0, side: -1 }); if (b < WIN.v1 - 0.01) pts.push({ u: WIN.u0, v: b, nx: -1, ny: 0, side: 1 }); }
    for (const [a, b] of clean(c.right)) { if (a > WIN.v0 + 0.01) pts.push({ u: WIN.u1, v: a, nx: 1, ny: 0, side: -1 }); if (b < WIN.v1 - 0.01) pts.push({ u: WIN.u1, v: b, nx: 1, ny: 0, side: 1 }); }
    return pts.slice(0, 8);
  }
  const P = (x, y) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;
  // a shard never lands on type: the provenance strip, the trait header and every text row below the foot
  const KEEP = [[0.146, 0.139, 0.48, 0.192], [0.04, 0.702, 0.96, 1.4], [0.03, 0.03, 0.97, 0.15]];
  function glass(f, pop) {
    const R = rng('glass:' + f.id);
    const clear = (cx, cy, r) => KEEP.every(([a, b, c, d]) => cx + r < a || cx - r > c || cy + r < b || cy - r > d);
    const q = (v) => Math.round(v * 1000);
    let shards = '', cracks = '', flakes = '';
    for (const b of breaks(pop)) {
      const tx = -b.ny, ty = b.nx; // along the edge
      const n = 3 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const along = (R() - 0.5) * 0.05 + b.side * 0.012;
        const out = 0.006 + R() * (b.ny ? 0.01 : 0.05);
        const cx = b.u + tx * along + b.nx * out, cy = b.v + ty * along + b.ny * out;
        const s = 0.012 + R() * 0.022, a0 = R() * 6.283, k = 3 + (R() < 0.5 ? 1 : 0);
        const pts = [];
        for (let j = 0; j < k; j++) { const a = a0 + (j / k) * 6.283 + (R() - 0.5) * 0.9; const r = s * (0.45 + R() * 0.75) * (j % 2 ? 0.55 : 1); pts.push([q(cx + Math.cos(a) * r), q(cy + Math.sin(a) * r * 0.8)]); }
        if (!clear(cx + 0.0035, cy + 0.005, s * 1.2 + 0.0035)) continue;
        // one path for every shard: M to the first corner, l by each step after it (short relative numbers)
        shards += `M${pts[0][0]} ${pts[0][1]}` + pts.slice(1).map((p, j) => `l${p[0] - pts[j][0]} ${p[1] - pts[j][1]}`).join('') + 'z';
      }
      // cracks: from the break point back into the pane, each a few jittered segments, under the subject
      for (let j = 0; j < 3; j++) {
        let x = b.u, y = b.v;
        const ang = Math.atan2(-b.ny, -b.nx) + (R() - 0.5) * 2.2 + b.side * 0.35;
        let px = q(x), py = q(y), line = `M${px} ${py}`;
        const len = 0.05 + R() * 0.1;
        for (let k = 0; k < 3; k++) {
          const a = ang + (R() - 0.5) * 0.7;
          x = Math.max(WIN.u0 + 0.004, Math.min(WIN.u1 - 0.004, x + (Math.cos(a) * len) / 3));
          y = Math.max(WIN.v0 + 0.004, Math.min(WIN.v1 - 0.004, y + (Math.sin(a) * len) / 3));
          const nx = q(x), ny = q(y);
          line += `l${nx - px} ${ny - py}`; px = nx; py = ny;
        }
        cracks += line;
      }
    }
    // cost 4: glitter flakes round the subject (EX.md 15), small diamonds
    if (f.cost >= 4 && pop && pop.box) {
      const [u0, v0, u1, v1] = pop.box;
      for (let i = 0; i < 14; i++) {
        const x = Math.max(0.05, Math.min(0.95, u0 + R() * (u1 - u0))), y = v0 + R() * (Math.min(v1, WIN.v1) - v0), s = q(0.003 + R() * 0.004);
        if (!clear(x, y, s / 1000)) continue;
        flakes += `M${q(x)} ${q(y) - s}l${s} ${s}l${-s} ${s}l${-s} ${-s}z`;
      }
    }
    return {
      crk: cracks ? `<svg class="crk" viewBox="0 0 1000 1397" preserveAspectRatio="none" aria-hidden="true"><path d="${cracks}"/></svg>` : '',
      // the shards' shadow is a copy of their outline offset on the room's 1:2 vector (0.25W by 0.5W in hundredths), drawn
      // in the svg rather than as a CSS filter, so the layer squashes with its neighbours
      shards: shards || flakes ? `<svg class="shards" viewBox="0 0 1000 1397" preserveAspectRatio="none" aria-hidden="true"><path class="sd" transform="translate(2.5 5)" d="${shards}${flakes}"/>${shards ? `<path class="sh" d="${shards}"/>` : ''}${flakes ? `<path class="fl" d="${flakes}"/>` : ''}</svg>` : '',
    };
  }
  // The subject (EX.md 13): art/pop/<id>.json's cut, placed by its box in card widths; .art (the battle and the rituals
  // read it) is the whole pop-out layer, so a tilt moves the subject over its print and a lift raises it.
  function mediaOf(f, env) {
    const given = ((env && env.media) || {})[f.id];
    if (given && given.pop && given.logo) return given;
    const file = (mediaFile() || {})[f.id];
    return file ? { ...file, ...(given || {}), pop: (given && given.pop) || file.pop, logo: (given && given.logo) || file.logo } : given || {};
  }
  function popOf(f, env) { return mediaOf(f, env).pop || null; }
  // card(f, { lazy: true }) (engineer ex.4): every picture of a card below the first rows waits until it nears the
  // viewport and decodes off the main thread. Each keeps its width and height, so nothing moves when it lands (CLS 0),
  // and the card's own energy colour (.en) shows until its poster does. The default prints eager pictures (the battle).
  // card(f, { lazy: 'prints' }) (12-14, round 3: the wall after its first row): only the energy's prints wait, the poster
  // and the front effect's poster, the bytes of a wall, and they decode as an eager poster does. The subject, its cast and
  // the logo stay eager: with a lazy subject, or a poster decoded async, a card's layers formed another way on some loads
  // and drew Agent Pets' pixel art through another filter (test-grounds C8, 4.4% of its pixels over 24; under a loaded
  // host 14 loads of 14 against 0 of 14 with these prints)
  const LAZY = ' loading="lazy" decoding="async"', LAZY_PRINTS = ' loading="lazy"';
  // sizes for a subject bw card widths wide, from the card's own drawn width: one CSS length, or [[media, length], ...]
  // in source-size order with the last media null (build.mjs GALLERY_SIZES, the gallery's own --card formula). Written
  // tight (12-11, the page's 64 KB gzip budget): no space round * or after a comma, and no parentheses round a length
  // that is one term (a bare length or one min()/max() call), so the browser reads the same lengths in fewer bytes
  const oneTerm = (l) => {
    if (/^[\w.%]+$/.test(l)) return true;
    const m = /^(?:min|max|calc)\(/.exec(l);
    if (!m) return false;
    let d = 0;
    for (let i = m[0].length - 1; i < l.length; i++) { if (l[i] === '(') d++; else if (l[i] === ')' && --d === 0) return i === l.length - 1; }
    return false;
  };
  // and a subject one card width wide prints calc(<length>) without the 1* (the redline lane, 12-11), the same length
  const sizesOf = (sz, bw, k = Math.round(bw * 10000) / 10000) => (Array.isArray(sz) ? sz : [[null, sz]]).map(([m, l]) => `${m ? m + ' ' : ''}calc(${k === 1 ? l : `${k}*${oneTerm(l) ? l : `(${l})`}`})`).join(',');
  function pop(f, env, hiNow, lz = '', sz = null) {
    const p = popOf(f, env);
    if (!p) return `<span class="pop art obj" data-pending></span>`;
    const [u0, v0, u1, v1] = p.box;
    const h = Math.round((p.h * p.lw) / p.w);
    // the cut ladder (energy ex.4, by width): media.gen.js pop.cuts [[0.25, src, w], [0.5, src, w]], the rest cut
    // area-averaged to a quarter and a half of its width. A caller that knows how wide its card draws (opts.sizes) prints
    // srcset by width with the subject's sizes, so the browser takes the smallest file at least as wide as the subject's
    // device px: a 241 px wall card the quarter cut at 1x and the half at 2x, a 480 px card or a 3x phone the rest cut,
    // and never a cut drawn larger than its file (gallery.js keeps each wall subject's sizes at its own drawn width).
    // Pixel art, a hi print and a caller without sizes or cuts (the battle's env, components.html) print src alone.
    const cuts = sz && !hiNow && !p.pixel && Array.isArray(p.cuts) && p.cuts.length ? [...p.cuts].sort((a, b) => a[0] - b[0]) : null;
    const set = cuts ? ` srcset="${cuts.map(([k, u, w]) => `${esc(u)} ${w || Math.round(p.lw * k)}w`).join(', ')}, ${esc(p.src)} ${p.lw}w" sizes="${esc(sizesOf(sz, u1 - u0))}"` : '';
    return `<span class="pop art obj"${p.pixel ? ' data-pixel' : ''} style="left:${r4(u0)}cqw;top:${r4(v0)}cqw;width:${r4(u1 - u0)}cqw"><img src="${hiNow ? p.hi : p.src}"${set} alt="" width="${p.lw}" height="${h}"${lz} draggable="false"></span>${glow(p, hiNow, lz, sz)}`;
  }
  // The subject's glow (r4/stage/cot HANDOFF 2a, round ex.4): additive light its own picture cannot hold (muzzle fire,
  // fireball cores), media.gen.js pop.glow { src, hi, box? }, on the subject's box unless it carries its own. It is a
  // direct child of .face right after .pop, because .pop is its own stacking context and plus-lighter inside it would
  // have no backdrop. A subject without a glow prints nothing. Its half (battle boot speed, 12-03: media.gen.js pop.glow.cuts
  // [[0.5, avif, w, webp]], tools/media.py glow_half) prints with the rest glow as srcset by width where the caller knows
  // how wide its card draws (sz), as the subject's cut ladder does, so a card drawn at half the rest glow's width or less
  // takes the half and every larger draw (a 3x phone's wall card, a 480 px card) the rest glow as before.
  function glow(p, hiNow, lz = '', sz = null) {
    const g = p.glow;
    if (!g || !g.src) return '';
    const [u0, v0, u1] = g.box || p.box;
    const w = g.w || p.w, h = g.h || p.h, lw = g.lw || p.lw;
    const half = sz && !hiNow && Array.isArray(g.cuts) && g.cuts.length ? g.cuts[0] : null;
    const set = half ? ` srcset="${esc(half[1])} ${half[2]}w, ${esc(g.src)} ${Math.round(half[2] / half[0])}w" sizes="${esc(sizesOf(sz, u1 - u0))}"` : '';
    return `<img class="glw" src="${hiNow && g.hi ? g.hi : g.src}"${set} alt="" width="${lw}" height="${Math.round((h * lw) / w)}"${lz} draggable="false" style="left:${r4(u0)}cqw;top:${r4(v0)}cqw;width:${r4(u1 - u0)}cqw">`;
  }
  // The subject's cast shadow lies on the print, not on the room (round ex.1, collector and energy): its own silhouette
  // (the same picture as a mask), offset on the room's 1:2 vector and blurred, inside .en, which clips to the card, so
  // only the subject's solid pixels ever cross the trim and nothing soft spills onto the gutter
  function cast(f, env, lz = '') {
    const p = popOf(f, env);
    if (!p || !p.box) return '';
    // round ex.2 (energy): baked once beside the subject (tools/art/keepout-cut.py), the same shadow prints as a plain
    // picture, so no mask or blur joins any repaint; the live mask stays only for a subject with no baked cast
    if (p.cast) {
      const [c0, c1, c2] = p.cast.box;
      return `<img class="cast" src="${p.cast.src}" alt="" width="${p.cast.w}" height="${p.cast.h}"${lz} draggable="false" style="left:${r4(c0)}cqw;top:${r4(c1)}cqw;width:${r4(c2 - c0)}cqw">`;
    }
    const [u0, v0, u1] = p.box;
    const h = Math.round((p.h * p.lw) / p.w);
    return `<i class="cast" style="left:${r4(u0 + 0.0075)}cqw;top:${r4(v0 + 0.015)}cqw;width:${r4(u1 - u0)}cqw;aspect-ratio:${p.lw} / ${h};-webkit-mask-image:url(${p.src});mask-image:url(${p.src})"></i>`;
  }
  const FXBOX = { left: -7.143, top: 7.102, width: 114.286, height: 44.318 }; // ground.js FXBOX on the card, in %
  // The poster ladder (energy ex.5, the engineer's first load): beside each poster tools/posters.cjs bakes its half,
  // posters/<id>@0.5x.avif (252 x 352) and posters/<id>-fx@0.5x.webp (288 x 156), and records them in posters/posters.json
  // half { bytes, fx }. A card printed with opts.sizes (the gallery's wall) takes its poster and its front effects' poster
  // by width as its subject takes its cut, so a 241 px wall card draws the half at 1x and the whole at 2x; a caller
  // without sizes (the battle, the components sheet) or a card without a half prints src alone. env.posters (posters.json)
  // wins; else node reads the file beside this one, and a page or a bundle (no require) reads nothing.
  const postersFile = () => {
    if (!('POSTERS' in required)) {
      required.POSTERS = null;
      // eslint-disable-next-line no-undef
      try { if (typeof require === 'function') { const name = './posters/' + 'posters.json'; required.POSTERS = require(name); } } catch (e) {}
    }
    return required.POSTERS;
  };
  const halfOf = (f, env, kind) => { const P = (env && env.posters) || postersFile(); const h = P && P.half; return !!(h && h[kind] && h[kind][f.id]); };
  // the whole poster as AVIF where posters.json records it (bg-burst-1214 round 3): the wall's srcset and the pack's fan take
  // it; posters/<id>.webp stays the src for a caller without sizes and for the battle's HUD
  const wholeOf = (f, env) => { const P = (env && env.posters) || postersFile(); return P && P.avif && P.avif[f.id] ? `posters/${f.id}.avif` : `posters/${f.id}.webp`; };
  const posterSet = (f, env, sz) => (sz && halfOf(f, env, 'bytes') ? ` srcset="posters/${esc(f.id)}@0.5x.avif 252w, ${esc(wholeOf(f, env))} 504w" sizes="${esc(sizesOf(sz, 1))}"` : '');
  const fxSet = (f, env, sz) => (sz && halfOf(f, env, 'fx') ? ` srcset="posters/${esc(f.id)}-fx@0.5x.webp 288w, posters/${esc(f.id)}-fx.webp 576w" sizes="${esc(sizesOf(sz, 576 / 504))}"` : '');
  const fx = (f, lz = '', set = '') => `<span class="fx" aria-hidden="true"><img src="posters/${f.id}-fx.webp"${set} alt="" width="576" height="312"${lz} draggable="false"><canvas width="576" height="312"></canvas></span>`;
  // The loading state (card loading, 2026-11-28, Kevin: "build better loading states for cards"): while its art is on its
  // way a card shows .pv, its art window as it prints at rest (poster, cast and subject) as one tiny picture and its poster
  // as three colours, both baked from the real files by tools/previews.py into posters/previews.json. card.css draws the
  // window through a dot screen, so the card reads as being printed, in its own colours with its subject's mass where the
  // subject lands, never as a blank or flat box. ARRIVE (below) shows the card's pictures together once they are decoded.
  // env.previews (the file's content) wins; else node reads the file beside this one, and a page or a bundle (no
  // require) reads nothing and prints no .pv, so the battle's cards print as before.
  const previewsFile = () => {
    if (!('PREVIEWS' in required)) {
      required.PREVIEWS = null;
      // eslint-disable-next-line no-undef
      try { if (typeof require === 'function') { const name = './posters/' + 'previews.json'; required.PREVIEWS = require(name); } } catch (e) {}
    }
    return required.PREVIEWS;
  };
  const previewOf = (f, env) => { const P = (env && env.previews) || previewsFile(); const c = P && P.cards && P.cards[f.id]; return c && c.w && c.g ? c : null; };
  // the colour of a three-stop gradient (previews.json g) at s, 0 at the top and 1 at the foot
  const sliceOf = (g, s) => {
    const c = (g.match(/#[0-9a-f]{6}/g) || []).map((x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)));
    if (c.length !== 3) return c[0] ? `rgb(${c[0].join(' ')})` : 'transparent';
    const [a, b, k] = s < 0.5 ? [c[0], c[1], s * 2] : [c[1], c[2], (s - 0.5) * 2];
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
  };
  const pvOf = (pv) => (pv ? `<i class="pv" style="--pw:url(${pv.w});--pp:${pv.g}"></i>` : '');
  // ARRIVE: the page's own script for the loading state, inlined in <head> by each page that prints cards with .pv
  // (build.mjs here, the site's pages), so it runs before any card is parsed. It marks the page (html[data-arrive]), which
  // lets card.css hide a card's pictures behind .pv; when every picture of a card (its poster, cast, subject, glow and front
  // effects) is loaded and decoded it sets the card's data-in to "fade" and they come in over 0.24 s (card.css), or to "" at
  // once before the page has painted and under reduced motion. A picture that fails counts as arrived. A copy of a card (gallery.js copyOf) takes
  // the card's state, and one whose picture changes (toHi) loses it until the new one arrives. self.Arrive.check(card)
  // asks again. It listens on document: a picture's load event never reaches window. A picture that has loaded once
  // counts as arrived while a new cut loads (gallery.js resizes each wall subject at boot): the browser keeps showing
  // the first until the new one is in, though complete reads false meanwhile. Before the page is live a card whose pictures are
  // in shows at once, without waiting on decode(): the site's hold already decodes the first screen, and a decode that
  // resolved a few frames after the hold let go showed the first screen's previews for 80 ms at 1440.
  const ARRIVE = `(function(){var R=document.documentElement,S='.en>img,.pop>img,.face>img.glw,.fx>img',live=0,rm=matchMedia('(prefers-reduced-motion: reduce)');R.setAttribute('data-arrive','');function wait(i){return(i.getAttribute('src')||i.getAttribute('srcset'))&&!i.complete&&!i.__in}function show(c){if(c.hasAttribute('data-in'))return;if(live&&!rm.matches){c.setAttribute('data-in','fade');setTimeout(function(){if(c.getAttribute('data-in')==='fade')c.setAttribute('data-in','')},400)}else c.setAttribute('data-in','')}function check(c){if(!c||c.hasAttribute('data-in'))return;var l=c.querySelectorAll(S),p=[];for(var k=0;k<l.length;k++)if(wait(l[k]))return;if(!live)return show(c);for(k=0;k<l.length;k++)if(l[k].decode&&l[k].naturalWidth)p.push(l[k].decode().catch(function(){}));c.__arrive=(c.__arrive||0)+1;var n=c.__arrive;Promise.all(p).then(function(){if(n===c.__arrive)show(c)})}function on(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.closest){t.__in=1;check(t.closest('.card'))}}document.addEventListener('load',on,true);document.addEventListener('error',on,true);function sweep(){var l=document.querySelectorAll('.card:not([data-in])');for(var k=0;k<l.length;k++)check(l[k])}document.addEventListener('DOMContentLoaded',sweep);function go(){if(R.hasAttribute('data-hold'))return requestAnimationFrame(go);requestAnimationFrame(function(){live=1})}requestAnimationFrame(go);self.Arrive={check:check,sweep:sweep}})()`;

  // multipliers print the multiplication sign (U+00D7, in the subset) before tabular figures: 30 ×2, ×1.5
  const TIMES = '×';
  function power(mv) {
    if (mv.power == null) return ''; // a promo card's move (the deck's face) does not fight: no power prints
    const h = mv.hits;
    const x = !h ? '' : h.min === h.max ? `${TIMES}${h.min}` : `${TIMES}${h.min} to ${h.max}`;
    return `${mv.power}${x ? `<small>${x}</small>` : ''}`;
  }
  const costIcons = (mv, f, ic = icon) => (mv.adapts ? f.disciplines : [mv.discipline]).map((d) => ic(d.toLowerCase())).join('');
  const mult = (m) => TIMES + String(m);
  function matchCell(cls, list, label, ic = icon) {
    // one icon per discipline, grouped by multiplier, so two at x1.5 print one multiplier
    const groups = {};
    for (const [d, m] of list || []) (groups[m] = groups[m] || []).push(d);
    const body = Object.entries(groups).map(([m, ds]) => `${ds.map((d) => ic(d.toLowerCase())).join('')}<b>${mult(m)}</b>`).join('');
    const sr = (list || []).map(([d, m]) => `${d} ${mult(m)}`).join(', ') || 'none';
    return `<span class="${cls}">${ic(cls, 'lab')}${body || '<b class="none"></b>'}<span class="sr">${label}: ${sr}</span></span>`;
  }
  // The face's derived data comes from face.gen.js (env.face or globalThis.FACE). A caller without it (r3/battle's
  // CARD_ENV today) still prints every card: the face moves, weak and resist are derived here by face-data.mjs's own
  // rules and the battle engine's ring (RULES.ring and its matchup), and the hue tokens from the hue's OKLCH formulas
  // (EX.md 8), with the hue from f.hue or, failing that, a stable spread of the id.
  const RING = ['Infra', 'Agent', 'Data', 'Game', 'Shader', 'Type', 'Interface'];
  function matchup(ring, attack, defenders) {
    const a = ring.indexOf(attack);
    if (a < 0) return 1;
    let m = 1;
    for (const d of defenders) {
      const i = ring.indexOf(d);
      if (i === (a + 1) % ring.length) m *= 1.5;
      else if (i === (a - 1 + ring.length) % ring.length) m *= 0.67;
    }
    return Math.round(m * 10000) / 10000;
  }
  const meanHits = (m) => { const h = m.hits; if (h == null) return 1; if (typeof h === 'number') return h; if (Array.isArray(h)) return (h[0] + h[1]) / 2; return ((h.min ?? 1) + (h.max ?? h.min ?? 1)) / 2; };
  const expected = (m) => (m.power || 0) * meanHits(m) * (m.accuracy == null ? 1 : m.accuracy > 1 ? m.accuracy / 100 : m.accuracy);
  // A card whose moves are its sites (HackPrinceton, Kevin 12-09: "each move is each hackprinceton website") marks them
  // with move.face, and its face prints those rows in place of the two hardest hitters; every other card is unchanged
  function faceIndex(f) {
    const site = f.moves.map((m, i) => (m.face ? i : -1)).filter((i) => i >= 0);
    if (site.length) return site;
    const moves = f.moves.map((m, i) => ({ m, i, e: expected(m) }));
    const hitting = moves.filter((x) => x.e > 0).sort((a, b) => b.e - a.e || a.i - b.i).slice(0, 2);
    const rest = moves.filter((x) => !hitting.includes(x)).sort((a, b) => a.i - b.i);
    return [...hitting, ...rest].slice(0, 2).map((x) => x.i).sort((a, b) => a - b);
  }
  function hueTokens(h) {
    const o = (l, c) => `oklch(${l} ${c} ${h})`;
    return { h, energy: o(0.72, 0.15), deep: o(0.42, 0.13), panel: o(0.82, 0.075), glint: o(0.95, 0.045), ink: o(0.2, 0.03), metalHi: o(0.92, 0.035), metalLo: o(0.5, 0.05) };
  }
  function deriveFace(f, env) {
    const rules = (env && env.rules) || (typeof globalThis !== 'undefined' && globalThis.RULES) || {};
    const ring = rules.ring || RING;
    const m = ring.map((a) => [a, matchup(ring, a, f.disciplines || [])]);
    let h = typeof f.hue === 'number' ? f.hue : null;
    if (h == null) { let x = 2166136261; for (const ch of f.id) x = Math.imul(x ^ ch.charCodeAt(0), 16777619); h = ((x >>> 0) % 360); }
    return { idx: faceIndex(f), weak: m.filter(([, x]) => x >= 1.5 - 1e-9), resist: m.filter(([, x]) => x <= 0.67 + 1e-9), hue: hueTokens(h) };
  }
  // A caller without face.gen.js or media.gen.js in its env (r3/battle's CARD_ENV, which carries only each card's object
  // and window) still prints the real hue, name fit, subject and logo: the two generated files sit beside this one and
  // are CommonJS too, so node and the battle's esbuild bundle read them here (round ex.2, engineer). A page loads them as
  // classic scripts first (globalThis.FACE and MEDIA), and there require is undefined, so nothing is fetched twice.
  const G = typeof globalThis !== 'undefined' ? globalThis : {};
  const required = {};
  const beside = (key) => {
    if (!(key in required)) {
      try {
        // eslint-disable-next-line no-undef
        const m = key === 'FACE' ? require('./face.gen.js') : require('./media.gen.js');
        required[key] = (m && m[key]) || G[key] || null; // media.gen.js sets globalThis.MEDIA
      } catch (e) { required[key] = null; }
    }
    return required[key];
  };
  const faceFile = () => G.FACE || beside('FACE');
  const mediaFile = () => { const m = G.MEDIA || beside('MEDIA'); return (m && m.media) || null; };
  const givenFace = (f, env) => ((env && env.face) || faceFile() || {})[f.id];
  const faceOf = (f, env) => {
    const given = givenFace(f, env);
    if (given && given.hue) return given;
    const d = deriveFace(f, env);
    return given ? { ...d, ...given, hue: d.hue } : d;
  };
  const orderOf = (env) => (env && env.order) || ((typeof globalThis !== 'undefined' && globalThis.FIGHTERS) || []).map((x) => x.id);
  // The logo tile (EX.md 9): the product's own mark from media.gen.js (art/pop/<id>.json logo). A mark drawn for a dark
  // ground sits on it (logo.ground); a full tile of its own (logo.fill) prints edge to edge.
  function logo(f, env, lz = '') {
    const l = mediaOf(f, env).logo;
    if (!l) return `<span class="logo" data-logo="none"></span>`;
    const st = l.ground ? ` style="--lg:${esc(l.ground)}"` : '';
    return `<span class="logo${l.ground ? ' on' : ''}${l.fill ? ' fill' : ''}" data-kind="${esc(l.kind)}"${st}><img src="${esc(l.src)}" alt=""${lz} draggable="false"></span>`;
  }
  const squares = (n) => `<span class="cost" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
  // the provenance strip hangs where the subject leaves the window's top band free (media.gen.js pop.prov, measured from
  // the subject's alpha); where it never does, the strip does not print (the sha is on the collector line and the back)
  // (engineer ex.5: a caller whose defs carry no pin, the battle's engine defs and roster/battle-roster.json, prints no
  // strip and no sha, rather than throwing on f.pinned.sha)
  const provOf = (f, p, pin) => (pin && pin.sha ? `<span class="prov${p && p.prov === null ? ' none' : ''}"${p && p.prov != null && p.prov !== 0.156 ? ` style="left:${r4(p.prov)}cqw"` : ''}>${f.year != null ? f.year + ' ' : ''}${esc(pin.sha)}</span>` : '');
  // A card's pin and its what line come from its fighter, else from face.gen.js (env.face, or the file beside this one),
  // which carries both for every card: the battle's defs carry neither (engineer ex.5, the swap rehearsal). With
  // neither, the face prints no sha and no what slip.
  const pinOf = (f, face) => (f.pinned && f.pinned.sha ? f.pinned : face && face.pinned && face.pinned.sha ? face.pinned : null);
  const whatOf = (f, face) => f.what || (face && face.what) || '';
  const STATS_SR = [['hp', 'Health'], ['atk', 'Reach'], ['def', 'Proof'], ['spd', 'Pace']];

  // Icons whose silhouette is a ring round a separate mark (i-atk, 'Reach', on the info back and in the sheet only)
  // never print on the face: in a cost chip, a type slot, the trait or the footer they would read as an energy roundel
  // (originality ex.4). faceIcon refuses them, so a later change fails at build time; E14b counts them in the browser.
  const RINGED = new Set(['atk']);
  const faceIcon = (name, cls) => { if (RINGED.has(name)) throw new Error(`markup.js: icon ${name} is a ring round a mark and never prints on a card face`); return icon(name, cls); };
  // A site row (move.face): the site's capture chip (its live hero, the season's theme mark as the page draws it) across
  // both lines, then the move's cost icons, its name, its season, its power, and one line under them. The move's accuracy
  // and full feature stay on the info back and in the inspection (infoBack, sheet).
  function siteRow(mv, f, lz = '') {
    const fc = mv.face;
    const chip = fc.chip ? `<span class="chip"><img src="${esc(fc.chip)}" alt=""${lz} draggable="false"></span>` : '';
    return `<div class="move site" data-disc="${mv.discipline}"${chip ? ' data-chip' : ''}>${chip}<span class="mc${mv.adapts ? ' two' : ''}">${costIcons(mv, f, faceIcon)}</span><span class="mn">${t(mv.name)}</span><span class="ms">${t(fc.season || '')}</span><span class="mp">${power(mv)}</span><span class="md">${kept(fc.line || mv.feature, COL.body)}</span></div>`;
  }
  function baseCard(f, { id = 'card-' + f.id, focusable = true, hi = false, extra = '', cls = '', style = '', back = '', lazy = false, sizes = null } = {}, env = {}) {
    const lz = lazy === true ? LAZY : '', lzp = lazy === true ? LAZY : lazy ? LAZY_PRINTS : '';
    const face = faceOf(f, env);
    const hu = face.hue;
    const order = orderOf(env);
    const no = String(order.indexOf(f.id) + 1 || 0).padStart(2, '0');
    const set = env.set || order.length || 26;
    const fit = nameFit(f, face);
    const p = popOf(f, env);
    const pv = previewOf(f, env);
    const pin = pinOf(f, face), what = whatOf(f, face);
    // a promo card (the deck's face, media.gen.js media['previous-site'].ground) prints its own baked ground with its half,
    // in place of a fighter's poster and live ground canvas: no shader program draws it
    const gr = mediaOf(f, env).ground || null;
    // the burst's centre in card widths, as ground.js subjectOf() takes it (the subject's centre, else the window's), so
    // the cost 4 etch runs along the energy's own rays
    const [bu, bv] = (p && (p.centre || (p.box && [(p.box[0] + p.box[2]) / 2, (p.box[1] + p.box[3]) / 2]))) || [0.5, (WIN.v0 + WIN.v1) / 2];
    const vars = `--hue:${Math.round(hu.h)};--e:${hu.energy};--d:${hu.deep};--p:${hu.panel};--g:${hu.glint};--k:${hu.ink};--mh:${hu.metalHi};--ml:${hu.metalLo};--nf:${fit.nf};--bu:${r4(bu)}cqw;--bv:${r4(bv)}cqw`;
    const desc = STATS_SR.map(([k, n]) => `${n} ${f.stats[k]}`).join(', ');
    const a11y = focusable
      ? ` role="button" tabindex="0" aria-label="${esc(f.title)}, ${f.cost} ink${f.cost > 1 ? 's' : ''}" aria-describedby="d-${f.id}" aria-keyshortcuts="Enter A Space F"`
      : ' aria-hidden="true"';
    const [p1, p2] = f.disciplines;
    const moves = face.idx.map((i) => {
      const mv = f.moves[i];
      if (mv.face) return siteRow(mv, f, lz);
      return `<div class="move" data-disc="${mv.discipline}"><span class="mc${mv.adapts ? ' two' : ''}">${costIcons(mv, f, faceIcon)}</span><span class="mn">${t(mv.name)}</span><span class="mp">${power(mv)}</span><span class="md"${linesOf(mv.feature, COL.body) >= 3 ? ' data-bal' : ''}>${kept(mv.feature, COL.body)}</span></div>`;
    }).join('');
    const g = glass(f, p);
    // cost 4's glitter (EX.md 15, round ex.5): each field of flakes is a mask fixed to the card (.gl) over a colour of the
    // card's own hue family (.tw) that rituals.js slides with the tilt, as it slides the rim's streak, so different flakes
    // catch the light as the card turns: the print's soft glitter and the window's sharp flakes in .en, the text panel's
    // over the slips
    const tw = (k) => `<i class="gl ${k}" aria-hidden="true"><i class="tw"></i></i>`;
    const chase = f.cost >= 4;
    // a face move that adapts carries both icons, so every chip on that card takes its width and the names keep one column
    const col2 = face.idx.some((i) => f.moves[i].adapts);
    const site = face.idx.some((i) => f.moves[i].face);
    return `<div class="card${cls ? ' ' + cls : ''}" id="${id}" data-id="${f.id}" data-cost="${f.cost}" data-hue="${Math.round(hu.h)}"${col2 ? ' data-col="2"' : ''}${site ? ' data-face="site"' : ''}${a11y} style="${vars}${style}">
<div class="body"><div class="face">
<span class="en">${gr ? `<img class="poster" src="${esc(gr.src)}"${gr.half && sizes ? ` srcset="${esc(gr.half)} ${gr.w / 2}w, ${esc(gr.src)} ${gr.w}w" sizes="${esc(sizesOf(sizes, 1))}"` : ''} alt="" width="${gr.w}" height="${gr.h}"${lzp} draggable="false">` : `<img class="poster" src="posters/${f.id}.webp"${posterSet(f, env, sizes)} alt="" width="504" height="704"${lzp} draggable="false"><canvas class="ground" width="504" height="704" aria-hidden="true"></canvas>`}${pvOf(pv)}${cast(f, env, lz)}${chase ? tw('gp') + tw('gq') + tw('gw') : ''}</span>
<i class="rim"><i class="spec"></i></i><i class="pane"></i>${g.crk}<i class="sill"></i>
<div class="top">${logo(f, env, lz)}<span class="nm${freeOf(f) ? ' free' : ''}"><span class="name">${t(faceTitle(f))}</span></span><span class="hp">${f.stats.hp == null ? '' : `${faceIcon('hp', 'hpi')}<b class="hpn">${f.stats.hp}</b>`}<span class="types">${faceIcon(p2.toLowerCase(), 't2')}${faceIcon(p1.toLowerCase(), 't1')}</span></span></div>
${provOf(f, p, pin)}
<div class="band"><div class="trait"><span class="ti">${faceIcon('trait')}</span><span class="tn">${t(f.trait.name)}</span><span class="tr">${t(f.trait.rule)}</span></div>${moves}</div>
<div class="foot">${matchCell('weak', face.weak, 'Weak', faceIcon)}${matchCell('resist', face.resist, 'Resist', faceIcon)}${squares(f.cost)}</div>
<div class="no">${icon('kl', 'seal')}<b>${f.promo ? esc(f.promo) : `${no}/${set}`}</b>${pin ? `<span class="rc">${esc(String(pin.sha).slice(0, 7))}</span>` : ''}</div>
${what ? `<div class="what"><p>${kept(what, COL.what)}</p></div>` : ''}${chase ? tw('gt') : ''}
${pop(f, env, hi, lz, sizes)}${g.shards}${gr ? '<span class="fx" aria-hidden="true"></span>' : fx(f, lzp, fxSet(f, env, sizes))}<span class="glarebox"><i class="glare"></i></span>
</div>${back === 'info' ? infoBack(f, env.media) : BACK}<i class="sleeve"></i></div>${focusable ? `<span class="sr" id="d-${f.id}">${desc}</span>` : ''}${extra}</div>`;
  }

  // The card's family (EX.md 23): design/card.js prints the card above in its family (its own border, finish, aperture,
  // text construction, picture placement and front effect) whenever design/plan.gen.js is loaded beside this file: a page
  // loads both as classic scripts before this one (globalThis.DESIGN_CARD, DESIGN_PLAN); node and the battle's esbuild
  // bundle require them here. A caller without the plan, or a card the plan does not hold, prints as above.
  let dz;
  function family() {
    if (dz !== undefined) return dz;
    let W = G.DESIGN_CARD || null, PLAN = G.DESIGN_PLAN || null;
    try {
      // eslint-disable-next-line no-undef
      if (!W) W = require('./design/card.js');
      // eslint-disable-next-line no-undef
      if (!PLAN) PLAN = require('./design/plan.gen.js');
    } catch (e) {}
    dz = W && W.make && PLAN && PLAN.cards ? W.make({ baseCard, mediaOf, popOf, sizesOf }, PLAN) : null;
    return dz;
  }
  function card(f, opts, env) { const D = family(); return D ? D.card(f, opts || {}, env || {}) : baseCard(f, opts, env); }

  // The info back (EX.md 6 and 7): the inspection's flip side. The product's logo large, what it is, the trait with its
  // receipt, all four moves with power, accuracy, uses and receipts, the four facts with receipts, the pinned commit
  // and the credit. Set at T3 only (the lens), at EX.md 7's sizes, and never smaller than 9 px.
  function infoBack(f, media) {
    const m = mediaOf(f, { media });
    const l = m.logo;
    // the hue tokens print only from face.gen.js; without it the back inherits the card's own (it sits inside the card)
    const face = givenFace(f, {});
    const hu = face ? face.hue : null;
    const pin = pinOf(f, face), what = whatOf(f, face);
    const st = hu ? ` style="--hue:${Math.round(hu.h)};--e:${hu.energy};--d:${hu.deep};--p:${hu.panel};--g:${hu.glint};--k:${hu.ink};--mh:${hu.metalHi};--ml:${hu.metalLo}"` : '';
    // a receipt's line range (106-107) never breaks across lines
    const rcpt = (s) => t(s).replace(/\d+[-\u2010\u2011]\d+/g, (m) => `<span class="nb">${m}</span>`);
    const mv = f.moves.map((x) => `<li><p class="ih"><span class="mc">${costIcons(x, f)}</span><b>${t(x.name)}</b><span class="im">${Math.round(x.accuracy * 100)}% to land, ${x.uses} uses</span><span class="ip">${power(x)}</span></p><p class="if">${t(x.feature)}</p><code>${rcpt(x.receipt)}</code></li>`).join('');
    // a value and its unit never part ('192.75 commits per active day'), and the label wraps whole after them
    const facts = factOrder(f).map(([k, name]) => {
      const fact = f.facts[FACT[k]];
      return `<li>${icon(k)}<p><span class="vu"><b>${t(num(fact.value))}</b> ${t(unitOf(fact.value, fact.unit))}</span> <span class="lb">${t(name)} ${f.stats[k]}</span></p><code>${rcpt(fact.receipt)}</code></li>`;
    }).join('');
    const credit = [f.credit, m.credit].filter(Boolean).map((c) => `<p class="credit">${t(c)}</p>`).join('');
    const long = [f.trait, ...f.moves].reduce((n, x) => n + String(x.receipt || '').length, 0) > 560;
    // the back is a collectible too (collector ex.4): the card's own energy, its poster, under the slips at reduced alpha,
    // inside the rim of its cost
    return `<div class="back info${long ? ' long' : ''}" aria-hidden="true"${st}><img class="ibg" src="posters/${esc(f.id)}.webp" alt="" width="504" height="704" draggable="false"><i class="rim"><i class="spec"></i></i><div class="ib">
<div class="ihd">${l ? `<span class="ilogo${l.ground ? ' on' : ''}${l.fill ? ' fill' : ''}"${l.ground ? ` style="--lg:${esc(l.ground)}"` : ''}><img src="${esc(l.src)}" alt="" draggable="false"></span>` : ''}<div><h3>${t(f.title)}</h3>${what ? `<p class="iwhat">${t(what)}</p>` : ''}</div></div>
<div class="itrait"><p><span class="ti">${icon('trait')}</span><b>${t(f.trait.name)}</b> ${t(f.trait.rule)}</p><code>${rcpt(f.trait.receipt)}</code></div>
<ol class="imoves">${mv}</ol>
<div class="irc"><ul class="ifacts">${facts}</ul>
${pin ? `<p class="ipin">${t(`${f.id}@${pin.sha}${pin.date ? ', ' + pin.date : ''}`)}</p>` : ''}${credit}</div>
</div></div>`;
  }

  // ---------- the inspection sheet (ANATOMY 2.3): disciplines, facts, trait, moves, commit, credit ----------
  const STATNAME = { atk: 'Reach', def: 'Proof', spd: 'Pace' };
  function effectText(fx) {
    if (!fx) return '';
    const k = String(fx.type || '');
    if (k === 'heal') return `restores ${fx.amount} health`;
    if (k === 'barrier') return `raises a ${Math.round(fx.amount * 100)}% barrier`;
    if (/^crit/.test(k)) return 'sharpens its next hit';
    const s = STATNAME[k.slice(0, 3)];
    return s ? `raises its ${s}` : '';
  }
  function timesText(h) {
    if (!h) return '';
    const word = (n) => ['', 'once', 'twice', 'three times', 'four times', 'five times'][n] || `${n} times`;
    return h.min === h.max ? ` ${word(h.min)}` : `, ${h.min} to ${h.max} times`;
  }
  function moveText(mv) {
    const parts = [];
    const p = mv.power;
    if (mv.axis && typeof p === 'number') parts.push(`hits for ${p} at ${mv.axis.tag} ${mv.axis.default}`);
    else if (typeof p === 'number' && p > 0) parts.push(`hits for ${p}${timesText(mv.hits)}${mv.accuracy < 1 ? `, ${Math.round(mv.accuracy * 100)}% of the time` : ''}`);
    const fx = effectText(mv.selfEffect);
    if (fx) parts.push(fx);
    if (mv.effect && mv.effect.type === 'stun') parts.push(`stuns ${Math.round(mv.effect.chance * 100)}% of the time`);
    if (mv.piercing) parts.push(`cuts through ${Math.round(mv.piercing * 100)}% of a barrier`);
    if (mv.executeThreshold) parts.push(`finishes a target under ${Math.round(mv.executeThreshold * 100)}% health`);
    if (mv.adapts) parts.push('takes the discipline that hits hardest');
    if (mv.priority > 0) parts.push('goes first');
    if (mv.priority < 0) parts.push('goes last');
    const act = parts.length ? parts.join(' and ') : 'holds its ground';
    return `<b>${t(mv.name)}</b> ${t(act)}. ${t(mv.feature)}.`.replace(/\.\.$/, '.');
  }
  // A move's numbers as the battle's own tooltips print them (r3/battle, the site's battle.json "tip." and "self." keys, in
  // English here): each phrase is a span naming its key and its values (data-t, data-a), so a page in another language
  // prints the battle's words for it (the site's i18n room) and a key the battle renames fails that build, not the page
  const MOVEWORD = {
    'tip.toHit': 'to hit', 'tip.pp': 'PP', 'tip.priority': 'Priority {n}', 'tip.critical': 'Critical {n}%', 'tip.pierces': 'Pierces {n}% of barrier',
    'tip.execute': '\u00d71.3 under {n}% HP', 'tip.adapts': "Takes its card's better discipline", 'tip.axis': 'Weight axis {min} to {max}',
    'tip.effect': '{status} {n}%', 'status.stun': 'Stun', 'self.stat': '{stat} +{n}{chance}', 'self.crit': 'Crit +{n}%{chance}',
    'self.barrier': 'Barrier {n}%{chance}', 'self.heals': 'Heals {n} HP{chance}', 'self.chance': ' {n}%', 'stat.atk': 'Reach', 'stat.def': 'Proof', 'stat.spd': 'Pace',
  };
  // a value that names another key (@status.stun) is that key's words; an empty one stays empty
  const moveWord = (k, a = {}) => MOVEWORD[k].replace(/\{(\w+)\}/g, (m, x) => (x in a ? (String(a[x]).startsWith('@') ? MOVEWORD[String(a[x]).slice(1)] : String(a[x])) : m));
  const wordSpan = (k, a) => `<span data-t="${k}"${a ? ` data-a="${esc(Object.entries(a).map(([x, v]) => `${x}=${v}`).join(';'))}"` : ''}>${esc(moveWord(k, a))}</span>`;
  const per = (v) => Math.round(v * 100);
  // the phrases after a move's power: how often it lands and its uses, then what else the engine gives it, in the
  // battle's order (to hit, PP, priority, critical, pierce, execute, axis, adapts, its status, its own effect)
  function moveNumbers(mv) {
    const out = [`<span><b>${per(mv.accuracy)}%</b> ${wordSpan('tip.toHit')}</span>`, `<span><b>${mv.uses}</b> ${wordSpan('tip.pp')}</span>`];
    if (mv.priority) out.push(wordSpan('tip.priority', { n: mv.priority > 0 ? `+${mv.priority}` : mv.priority }));
    if (mv.critChance) out.push(wordSpan('tip.critical', { n: per(mv.critChance) }));
    if (mv.piercing) out.push(wordSpan('tip.pierces', { n: per(mv.piercing) }));
    if (mv.executeThreshold) out.push(wordSpan('tip.execute', { n: per(mv.executeThreshold) }));
    if (mv.axis) out.push(wordSpan('tip.axis', { min: mv.axis.min, max: mv.axis.max }));
    if (mv.adapts) out.push(wordSpan('tip.adapts'));
    if (mv.effect && mv.effect.type === 'stun') out.push(wordSpan('tip.effect', { status: '@status.stun', n: per(mv.effect.chance) }));
    const fx = mv.selfEffect, k = fx && String(fx.type);
    if (fx) {
      const chance = fx.chance < 1 ? moveWord('self.chance', { n: per(fx.chance) }) : '';
      const stat = k && /^(atk|def|spd)Up$/.exec(k);
      if (stat) out.push(wordSpan('self.stat', { stat: `@stat.${stat[1]}`, n: fx.amount, chance }));
      else if (k === 'critUp') out.push(wordSpan('self.crit', { n: per(fx.amount), chance }));
      else if (k === 'barrier') out.push(wordSpan('self.barrier', { n: per(fx.amount), chance }));
      else if (k === 'heal') out.push(wordSpan('self.heals', { n: fx.amount, chance }));
    }
    return out.join('');
  }
  // A move's row in the record (Kevin 12-20: "make all correct moves actually represented"): the battle's still of it
  // (design/move-thumbs, tools/move-thumbs.mjs; a card the battle does not hold prints its discipline's mark there), its
  // discipline, name and power as its face prints them, and its numbers; the feature it stands for and its receipt behind
  // its disclosure, so the four rows hold in the wide record with nothing to scroll (verify D9b)
  // The cards the battle does not hold whose move rows still show a picture of each move: their own product, shot at the
  // commit their receipts cite (media/<id>/src/sources.json, one file per move by its name; tools/move-thumbs.mjs bakes
  // them beside the battle's stills)
  const OWN_STILLS = ['redline'];
  function moveRow(f, mv, i, stills) {
    const tile = stills ? `<img src="design/move-thumbs/${esc(f.id)}.${i}.webp" alt="" width="56" height="40" loading="lazy" decoding="async" draggable="false">` : icon(String(mv.discipline).toLowerCase());
    return `<details class="mv" data-disc="${esc(mv.discipline)}"><summary><span class="mvt">${tile}</span><span class="mvh"><span class="mc">${costIcons(mv, f)}</span><b>${t(mv.name)}</b><span class="mp">${power(mv)}</span></span><span class="mvn">${moveNumbers(mv)}</span></summary><p class="mvf">${t(mv.feature)}</p><code>${t(mv.receipt)}</code></details>`;
  }
  // media: media.gen.js's entries (env.media in the build, MEDIA.media in the page); a frame's credit prints last
  // Facts with a value lead and a zero follows them (owner ex.4: Powerlifting's sheet opened on '0 GitHub stars'), in
  // STAT's order otherwise; the info back and the sheet list them alike.
  const factOrder = (f) => STAT.map((s, i) => [s, i]).sort(([a, i], [b, j]) => (f.facts[FACT[a[0]]].value === 0) - (f.facts[FACT[b[0]]].value === 0) || i - j).map(([s]) => s);
  // The commit range a card's work spans, from its pace receipt ("... over 17 distinct commit dates, 2026-10-07 to
  // 2026-10-29"), else its year (redesign A, the record's range bar; B graft spanOf)
  const RANGE = /(\d{4}-\d\d-\d\d) to (\d{4}-\d\d-\d\d)/;
  function spanOf(f) {
    const r = String((f.facts && f.facts.pace && f.facts.pace.receipt) || '');
    const m = r.match(RANGE);
    const from = m ? m[1] : `${f.year}-01-01`, to = m ? m[2] : `${f.year}-12-31`;
    const days = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1);
    return { from, to, days, exact: !!m };
  }
  const hostOf = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return ''; } };
  const sourceOf = (f) => (f.repo && !NOLINK.has(f.id) ? f.repo.replace(/ .*$/, '') : '');
  // The record (redesign A, 12-11, in B's order): the name on its logo's line and what it is; then (in the lens, its keys) the four
  // figures as one row, each its number and unit with its receipt behind its own disclosure; the range of dates its work
  // spans; the card's four moves as rows, each receipt behind its own disclosure (the trait is the card's own, printed
  // beside it); then the pinned commit and the credit. The lens lifts .rhead
  // beside Close and puts its keys before the record and its frame printings before the pin (its art under the card).
  function sheet(f, media, o = {}) {
    const face = givenFace(f, {});
    const m = mediaOf(f, { media });
    const l = m.logo;
    const pn = pinOf(f, face), what = whatOf(f, face);
    // the card's own mark, the one its face prints, opens the name's line (Kevin 12-20: "use the logo to left of the card
    // name"); a mark in dark ink alone (media.gen.js logo.ink) takes the text's colour on the dark theme (ui.css)
    const logoHtml = l ? `<span class="rlogo${l.ground ? ' on' : ''}${l.fill ? ' fill' : ''}${l.ink ? ' ink' : ''}"${l.ground ? ` style="--lg:${esc(l.ground)}"` : ''}><img src="${esc(l.src)}" alt="" width="40" height="40" draggable="false"></span>` : '';
    const figs = factOrder(f).map(([k]) => {
      const fact = f.facts[FACT[k]];
      // its stat's mark closes the summary, after the figure and its unit (the line a page localizes, the site's i18n
      // room); Reach (GitHub stars) wears the star (Kevin 12-20), the others the card's own stat marks
      const v = num(fact.value);
      return `<details class="fig" data-stat="${k}"><summary><b>${t(v)}</b> <span class="unit">${t(unitOf(fact.value, fact.unit))}</span>${icon(k === 'atk' ? 'star' : k)}</summary><code>${t(fact.receipt)}</code></details>`;
    }).join('');
    const sp = spanOf(f);
    // every move the battle gives the card, in its order, as rows (moveRow; Kevin 12-20: "make all correct moves actually
    // represented", after round 6 had kept only the two the face does not print). o.stills: the battle holds the card, so
    // each move has its still (gallery.js passes inBattle); a card in OWN_STILLS has its own product's picture of each move
    const moves = f.moves.map((mv, i) => moveRow(f, mv, i, o.stills !== false || OWN_STILLS.includes(f.id))).join('');
    const sha = pn ? `${f.id}@${pn.sha}${pn.date ? ', ' + pn.date : ''}` : '';
    const pin = !pn ? '' : sourceOf(f) ? `<a href="${esc(sourceOf(f))}/commit/${esc(pn.sha)}" target="_blank" rel="noopener">${t(sha)}</a>` : `<span>${t(sha)}</span>`;
    return `<div class="rhead"><div class="rname"><h2>${logoHtml}${t(f.title)}</h2>${what ? `<p class="swhat">${t(what)}</p>` : ''}</div></div>
<div class="figs">${figs}</div>
<p class="span" data-days="${sp.days}"><time datetime="${sp.from}">${sp.from}</time><i class="bar" style="--d:${Math.min(1, sp.days / 365).toFixed(3)}"></i><time datetime="${sp.to}">${sp.to}</time></p>
${moves ? `<div class="moves">${moves}</div>` : ''}
${pin ? `<p class="pin">${pin}</p>` : ''}${[f.credit, ((media || {})[f.id] || {}).credit].filter(Boolean).map((c) => `<p class="credit">${t(c)}</p>`).join('')}`;
  }

  // ---------- the header, the pack, the deck, the dock, the inspection ----------
  // Every text state is two labels stacked in one grid cell, so the cell is as wide as the wider and a
  // state change moves nothing. Only the first is read; the other is for the eye.
  const weights = (s) => `<span class="stack2"><span class="lab l-off">${s}</span><span class="lab l-on" aria-hidden="true">${s}</span></span>`;
  function header() {
    return `<header class="top">
<h1>Kevin Liu</h1>
<div class="seg" role="group" aria-label="View" style="--i:0">${['Human', 'Machine'].map((v, i) => `<button type="button" data-mode-set="${v.toLowerCase()}" aria-pressed="${!i}">${weights(v)}</button>`).join('')}</div>
<button type="button" class="press icon" id="pause" aria-pressed="false" aria-label="Pause Motion"><span class="swapi">${icon('pause', 'off')}${icon('play', 'on')}</span></button>
</header>`;
  }
  // The pack is printed with all the worlds as level bands, one each, stacked by hue round the wheel from the top, so the
  // closed packet reads as the set's one spectrum. Each band is a plain box showing its own poster at the packet's size
  // (the poster drawn 1/n of the box tall and placed where the band sits), so its product's matter runs across it, the
  // same files the fan drew (its half at 1x where one is baked; since 12-14 one picture cut from them, below) and nothing
  // clipped or masked. (craft, variety and
  // originality ex6: wedges from a point under the foot printed a 26-ray burst, burst share 0.28 on the variety judge's
  // crop, and card-shaped tiles in columns still read 0.25 there, their upright sides running to the same point.)
  // the bands' order, by hue round the wheel from the top (build.mjs passes it to tools/pack.py)
  function fanOrder(fighters, env) {
    const hueOf = (f) => { const h = (faceOf(f, env) || {}).hue; return h && typeof h.h === 'number' ? h.h : 0; };
    return fighters.map((f, i) => ({ f, i, h: hueOf(f) })).sort((x, y) => x.h - y.h || x.i - y.i).map(({ f }) => f);
  }
  // The pack's print (12-14, round 3): tools/pack.py cuts every band's slice from its poster into one picture,
  // posters/pack.avif and its half, recorded in posters/pack.json (env.pack) with the order it was cut in. Where that order
  // is this one the bands keep only their colours and the one picture lies over them, so the closed pack fetches one
  // poster-sized file, not every card's whole poster (2.5 MB of AVIF at load on a phone, whatever the wall deferred).
  function fan(fighters, RATIO, env) {
    const n = fighters.length;
    const order = fanOrder(fighters, env);
    const pk = env && env.pack && Array.isArray(env.pack.order) && env.pack.order.join() === order.map((f) => f.id).join() ? env.pack : null;
    const P = (v) => Math.round(Math.min(1, Math.max(0, v)) * 10000) / 100;
    let out = '';
    order.forEach((f, k) => {
      const t = k / n, h = 1 / n;
      // a band whose poster is still on its way shows that poster's colour at the band's own slice (its three colours,
      // tools/previews.py, read at the slice's middle), so the closed packet is never a blank stripe
      const pv = previewOf(f, env);
      const col = pv ? `background-color:${sliceOf(pv.g, t + h / 2)};` : '';
      if (pk) { out += `<i style="${col}top:${P(t)}%;bottom:${P(1 - t - h)}%"></i>`; return; }
      // the half alone where one is baked: the dock's packet is 22 to 24 px wide (72 device px at 3x, well under its 252),
      // and a 2x candidate made a phone fetch all 26 full posters at load, again when the wall's pre-warm asked for them
      // (phone review 2). The tear's ghost, up to 200 px wide, takes the full poster at 2x (rituals.js packet). Where
      // posters/pack.json's one picture holds this order (pk) the bands keep only their colours and that picture prints
      const id = f.id, bg = halfOf(f, env, 'bytes') ? `url(posters/${id}@0.5x.avif)` : `url(${wholeOf(f, env)})`;
      out += `<i style="${col}background-image:${bg};top:${P(t)}%;bottom:${P(1 - t - h)}%;background-size:100% ${n * 100}%;background-position:0 ${P(t / (1 - h))}%"></i>`;
    });
    if (pk) out += `<i style="background-image:${pk.half ? 'image-set(url(posters/pack@0.5x.avif) 1x, url(posters/pack.avif) 2x)' : 'url(posters/pack.avif)'}"></i>`;
    return `<span class="fan">${out}</span>`;
  }
  // The Pack key (redesign A, 12-11): the dock's, no longer a tile on the wall. A press deals a whole team and the rival in
  // its own task (gallery.js deal); once a team stands it reads New Pack (data-state="new"). Its packet is the set's one
  // spectrum (fan), drawn as the key's face, so the tear (rituals.js) parts the strip across it.
  function pack(fighters, RATIO, env, used = false) {
    let strip = '';
    for (let i = 0; i < 12; i++) strip += `<i style="--i:${i}"></i>`;
    return `<button type="button" class="key pack" id="pack" data-state="${used ? 'new' : 'open'}" aria-label="${used ? 'New Pack' : 'Open Pack'}" aria-keyshortcuts="N">
<span class="pk" aria-hidden="true"><span class="half l">${fan(fighters, RATIO, env)}</span><span class="half r">${fan(fighters, RATIO, env)}</span><span class="strip">${strip}</span></span><span class="stack2" aria-hidden="true"><span class="lab l-open">${icon('pack')}<span class="t">Open Pack</span></span><span class="lab l-new">${icon('pack')}<span class="t">New Pack</span></span></span>
</button>`;
  }
  function deck() {
    return `<a class="deck" id="deck" href="${PREVIOUS}" target="_blank" rel="noopener" aria-label="${PREVIOUS_NAME}">
<span class="pile" aria-hidden="true"><span class="cardlike p2">${BACK}</span><span class="cardlike p1">${BACK}</span></span>
<span class="cardlike lead" aria-hidden="true">${BACK}<span class="prev"></span></span>
</a>`;
  }
  // Play: the dock's one primary, always live: with a team still forming (fill) its press deals the rest into the dock
  // and then enters (12-20, gallery.js play); held while a team holds a card the battle does not hold yet (Battle Soon,
  // ui.css).
  const playButton = (ready, cls = '') => `<button type="button" class="play${cls}" id="play" data-state="${ready ? 'go' : 'fill'}" aria-label="Play" aria-keyshortcuts="P"><span class="stack2" aria-hidden="true"><span class="lab l-go">${icon('play')}<span class="t">Play</span></span><span class="lab l-wait">${icon('play')}</span></span></button>`;
  // Add To Team: the record's primary, in the card's hue; one control, its labels in one cell: Add To Team, Remove, Swap In
  // (a full team: the chooser below it), Team Full, and Over Budget where the card costs more than the team can still
  // spend (round 5b: no cost pips on the key, which read as part of its label; the dock says the inks in words)
  const addButton = (state = 'add', cls = '') => `<button type="button" class="addbtn${cls}" data-state="${state}"${/full|over/.test(state) ? ' aria-disabled="true"' : ''} aria-label="${ADD_LABEL[state]}" aria-keyshortcuts="Enter A"><span class="stack2" aria-hidden="true"><span class="lab l-add">${icon('add', 'rot')}Add To Team</span><span class="lab l-remove">${icon('add', 'rot')}Remove</span><span class="lab l-swap">${icon('swap')}Swap In</span><span class="lab l-full">Team Full</span><span class="lab l-over">Over Budget</span></span></button>`;
  const ADD_LABEL = { add: 'Add To Team', remove: 'Remove', swap: 'Swap In', full: 'Add To Team, Team Full', over: 'Add To Team, Over Budget' };
  // A light well picture (B graft): the card's poster at its half and its logo, never a copy of the whole card. The logo
  // is a canvas that gallery.js draws from the wall card's own logo picture (logoInto), so a well asks for no second copy
  // of it (on a phone whose worker answers the pictures, WebKit shares none between two <img>s: phone-1-8). gallery.js
  // writes the same into a well on every team change.
  function wellPic(f, env = {}) {
    if (!f) return '';
    const l = mediaOf(f, env).logo;
    return `<span class="pic" data-id="${esc(f.id)}"><img class="pp" src="posters/${esc(f.id)}@0.5x.avif" alt="" width="252" height="352" decoding="async" draggable="false">${l ? `<span class="pl${l.ground ? ' on' : ''}"${l.ground ? ` style="--lg:${esc(l.ground)}"` : ''}><canvas width="36" height="36"></canvas></span>` : ''}</span>`;
  }
  // The default team and rival (redesign A, C graft): printed into the page, so Play is live from the first visit. Your
  // team is greedy in Kevin's order within the budget (a card is taken while the rest can still be filled at one ink
  // each), led by Claude of Tanks; the rival is the battle's own deal against it at the given seed. o.holds: the battle's
  // roster (id -> its cost there, plus budget), so both teams are ones the battle holds. Pure and deterministic.
  function defaultTeam(fighters, rules, o = {}) {
    const size = rules.team.size, budget = rules.team.budget, seed = o.seed || 30;
    const H = o.holds || null;
    const ok = (f) => !H || f.id in H.cost;
    const costIn = (ids) => (H ? ids.reduce((a, id) => a + H.cost[id], 0) : 0);
    const pool = fighters.filter(ok);
    const you = [];
    let spent = 0;
    for (const f of pool) {
      if (you.length === size) break;
      const rest = size - you.length - 1;
      if (spent + f.cost + rest > budget) continue;
      if (H && costIn([...you, f.id]) + rest > H.budget) continue;
      you.push(f.id); spent += f.cost;
    }
    let E = o.engine || null;
    // eslint-disable-next-line no-undef
    if (!E) try { E = G.Engine || (typeof require === 'function' ? require('./engine.js') : null); } catch (e) { E = null; }
    const rival = E && you.length === size ? E.rivalHand(rules, pool, you, seed) : [];
    return { you, rival, seed };
  }
  // The dock (redesign A, 12-11): one element, never remounted, read as one sentence: the readout of the card under the
  // hand (its logo, what it is and its live address), your three wells, the budget, the rival's three, the Pack key and
  // Play. With no card picked it is compact (data-size="compact"): the Pack key alone. Each well keeps an empty .hold (the
  // site prints its Machine line after it) and shows its card's picture beside it (wellPic).
  function dock(you, rival, fighters, rules, env) {
    const byId = (id) => fighters.find((f) => f.id === id);
    const n = you.reduce((a, id) => a + byId(id).cost, 0), B = rules.team.budget, SZ = rules.team.size;
    const both = you.length === SZ && rival.length === SZ;
    const wells = (who) => [0, 1, 2].map((i) => {
      const id = (who === 'you' ? you : rival)[i];
      const pic = id ? wellPic(byId(id), env) : '';
      return who === 'you'
        ? `<button type="button" class="well${id ? ' full' : ''}" data-slot="${i}" aria-label="${id ? 'Remove ' + esc(byId(id).title) : 'Fill Team, Slot ' + (i + 1)}"${id ? '' : ' tabindex="-1"'}>${icon('add', 'plus')}<span class="hold"></span>${pic}${icon('close', 'rm')}</button>`
        : `<span class="well${id ? ' full' : ''}" data-slot="${i}"${id ? ` role="img" aria-label="${esc(byId(id).title)}"` : ''}><span class="hold"></span>${pic}</span>`;
    }).join('');
    return `<nav class="dock" aria-label="Teams" data-size="${you.length ? 'team' : 'compact'}" data-keeps-toast>
<div class="readout" aria-live="off" hidden><canvas class="rlogo" width="84" height="84"></canvas><span class="rwhat"></span><span class="rlive"></span></div>
<div class="side you">${wells('you')}</div>
<div class="mid"><span class="gauge" role="img" aria-label="${n} of ${B} inks"><span class="n" data-roll>${n}</span> of ${B} inks</span></div>
<div class="side rival" role="group" aria-label="Rival">${wells('rival')}</div>
<div class="keys">${pack(fighters, 0, env, you.length === SZ)}${playButton(both)}</div>
</nav>`;
  }
  // The lens: a modal dialog over the card's whole world. The card stands in .ins-card with the step keys at its edges (each
  // named by the card it steps to, gallery.js, so no new word is printed) and
  // its place in the roster ("5 / 26", two counters); the record stands beside it (desktop) or under it as a bottom sheet
  // (phone): its head (logo, name, what, Close), its keys (Add To Team with the card's cost, Live with its address, Source,
  // Card Page), the Swap In chooser, the record, then the printings.
  // The one status line (#toast, motion.js Kit.toast) is printed with the lens, outside the page that turns inert under it
  // (#behind): the lens takes it in while it is open (gallery.js), so an Undo raised from the lens is pressed in the lens,
  // and a press anywhere in the lens keeps it (data-keeps-toast)
  function inspect() {
    return `<div class="toast" id="toast" role="status" hidden></div>
<div class="inspect" id="inspect" role="dialog" aria-modal="true" aria-label="Card" tabindex="-1" data-keeps-toast hidden>
<p class="sr" role="status" id="ins-status"></p>
<i class="room" aria-hidden="true"></i>
<div class="ins-card"></div>
<button type="button" class="press icon step" data-step="prev" aria-keyshortcuts="ArrowLeft">${icon('prev')}</button>
<button type="button" class="press icon step" data-step="next" aria-keyshortcuts="ArrowRight">${icon('next')}</button>
<p class="lpos" data-lpos aria-hidden="true"><span class="roll" data-roll>1</span> / <span class="roll" data-roll>26</span></p>
<aside class="sheet">
<i class="grab" aria-hidden="true"></i>
<div class="sheet-head"><div class="rhead"></div><button type="button" class="press icon close" aria-label="Close" data-tip="Close" aria-keyshortcuts="Escape">${icon('close')}</button></div>
<div class="sheet-body">
<div class="acts">${addButton()}<a class="press visit" target="_blank" rel="noopener">${icon('visit')}<span class="host"></span></a><a class="press src" target="_blank" rel="noopener" href="#">${icon('source')}<span>Source</span></a><a class="press page" data-page href="#">${icon('page')}<span>Card Page</span></a></div>
<div class="swapin" role="group" aria-label="Swap In" hidden></div>
<div class="rec"></div>
</div>
</aside>
</div>`;
  }

  return { ARRIVE, previewOf, esc, typeset, t, kept, linesOf, adv5, ADV5, COL, num, unitOf, icon, faceIcon, RINGED, KL, BACK, PREVIOUS, PREVIOUS_NAME, STAT, ADD_LABEL, ADV, SLOT, SLOT_FREE, advOf, fitOf, nameFit, faceTitle, SHORT, factOrder, faceOf, faceIndex, WIN, FXBOX, breaks, glass, mediaOf, popOf, pop, glow, logo, power, card, baseCard, family, sizesOf, infoBack, sheet, spanOf, hostOf, sourceOf, moveText, moveRow, MOVEWORD, OWN_STILLS, header, fan, fanOrder, pack, deck, dock, inspect, playButton, addButton, wellPic, defaultTeam, weights };
});
