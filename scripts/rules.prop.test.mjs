// Properties of the content rules (scripts/rules.mjs, scripts/location.mjs; bug class C3 in docs/bugs.md): a banned
// name is caught however a browser or a reader would render it, ordinary text is never flagged, a repo path and its
// site path get the same allow-list answer, and a GPS block is found wherever it sits until it is zeroed. Each
// property has a mutation control: the same property run against a copy of the module with one planted change must
// fail, so none can pass vacuously. The names are written in pieces, as in rules.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { scanBuffer, gtAllowed, sitePath } from './rules.mjs';
import { hasLocation } from './location.mjs';
import { OTHER } from '../src/i18n/locales.mjs';
import { property, forAll, int, bool, pick, oneOf, map, array, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const RULES = path.join(import.meta.dirname, 'rules.mjs'), LOCATION = path.join(import.meta.dirname, 'location.mjs');
const FRANCHISE = 'franchise name', GT_HIT = 'General Translation outside the Atlas card';
// each name as its two halves: the rules read it whole, or split at that join by spaces, hyphens or underscores
// (625b4dc); a franchise half split this way is matched only at a word's start, so the generator puts one before it
const NAMES = [
  { parts: ['Pok' + 'e', 'mon'], hit: FRANCHISE }, { parts: ['Pok' + 'e', 'ball'], hit: FRANCHISE },
  { parts: ['Pok' + 'e', 'dex'], hit: FRANCHISE }, { parts: ['Nin', 'tendo'], hit: FRANCHISE },
  { parts: ['Game', 'Freak'], hit: FRANCHISE }, { parts: ['General', 'Translation'], hit: GT_HIT },
];

// ---- one character, written any way a page, a script or a JSON string would render as that character
const hex = (n, w = 0) => n.toString(16).padStart(w, '0');
const caseHex = (s) => map(bool(), (up) => (up ? s.toUpperCase() : s));
/** @param {string} ch @returns {import('./lib/prop.mjs').Gen<string>} */
const encode = (ch) => {
  const n = /** @type {number} */ (ch.codePointAt(0));
  const ways = [
    () => ch,
    (d) => `&#${'0'.repeat(d(3))}${n};`,
    (d) => `&#${pick(['x', 'X'])(d)}${caseHex(hex(n))(d)};`,
    (d) => `\\u${caseHex(hex(n, 4))(d)}`,
    (d) => `\\u{${caseHex(hex(n))(d)}}`,
  ];
  if (n < 0x100) ways.push((d) => `\\x${caseHex(hex(n, 2))(d)}`);
  // the full-width form of an ASCII letter (NFKD folds it back)
  if (/[A-Za-z]/.test(ch)) ways.push(() => String.fromCodePoint(n + 0xfee0));
  return oneOf(...ways);
};
// an accent on a letter: composed (NFC), or a combining mark after it, literal or escaped
const MARKS = [0x300, 0x301, 0x302, 0x303, 0x308, 0x30a, 0x327, 0x328];
const accent = (ch) => oneOf(
  () => ch,
  map(pick(MARKS), (m) => (/[A-Za-z]/.test(ch) && (ch + String.fromCodePoint(m)).normalize('NFC').length === 1 ? (ch + String.fromCodePoint(m)).normalize('NFC') : ch + String.fromCodePoint(m))),
  map(record({ m: pick(MARKS), w: int(0, 2) }), ({ m, w }) => ch + [String.fromCodePoint(m), `&#${m};`, `\\u${hex(m, 4)}`][w]),
);
// é the ways the rules list by name (069fc8e)
const E_ACUTE = ['é', 'é', '&eacute;', '&#233;', '&#xe9;', '\\u00e9', '\\xe9', '\\u{e9}', 'É', '&Eacute;', 'è', '&egrave;'];
// a character no one sees, written in any of its forms
const INVISIBLE = ['­', '&shy;', '​', '&#8203;', '&#x200B;', '‌', '&zwnj;', '‍', '&zwj;', '⁠', '﻿', '\\u200b', '\\u00ad'];
// what may sit at the join of a split name
const SEPARATOR = [' ', '-', '_', '\n', '\t', ' ', '&nbsp;', ' ', '&thinsp;', '&ensp;', '&emsp;', '‐', '‑', '–', '—', '&ndash;', '&mdash;', '&hyphen;', '&dash;', '　', '&#32;', '&#x2D;', '\\u0020', '\\x2d', '\\u{5f}'];
// what comes before a name: a word's start
const BEFORE = ['', ' ', '\n', '"', "'", '>', '(', '/', '[', '`', '-', '_'];

/** a letter of a name: any case, maybe accented, then encoded */
const letter = (ch) => (d) => {
  const c = d(2) ? ch.toUpperCase() : ch.toLowerCase();
  return d(4) === 0 ? accent(c)(d) : encode(c)(d);
};
/** a name's half: every letter written its own way, with invisible characters between any two letters */
const half = (s) => (d) => [...s].map((ch, i) => {
  const out = /e/i.test(ch) && i === 3 && /^pok/i.test(s) && d(3) === 0 ? pick(E_ACUTE)(d) : letter(ch)(d);
  return out + (i < s.length - 1 && d(6) === 0 ? pick(INVISIBLE)(d) : '');
}).join('');
/** a whole obfuscated name: its halves, joined directly, through invisibles, or split by a run of separators */
const spelled = ({ parts: [a, b] }) => (d) => {
  const join = oneOf(() => '', pick(INVISIBLE), map(array(pick(SEPARATOR), { min: 1, max: 3 }), (xs) => xs.join('')))(d);
  return half(a)(d) + join + half(b)(d);
};

// ---- ordinary text, with the near misses the rules must leave alone, written in the same encodings
const WORDS = ['bespoke', 'spoke', 'spokes', 'poker', 'poked', 'pokey', 'mon', 'monitor', 'monday', 'ball', 'balloon', 'dex', 'index', 'dexterous',
  'tannin', 'melanin', 'tendons', 'tendo', 'nine', 'ninja', 'game', 'games', 'gamer', 'frame', 'freeze', 'general', 'generally', 'generation',
  'translated', 'translator', 'transition', 'a', 'the', 'card', 'battle', 'type', 'sound', 'loop', 'atlas', 'karaoke', 'model', 'endgame', 'cafe'];
const benignWord = (d) => [...pick(WORDS)(d)].map((ch) => (d(5) === 0 ? letter(ch)(d) : ch)).join('');
const GAP = [' ', '  ', '\n', ', ', '. ', ' - ', '_', ': ', ' (', ') ', '&nbsp;', ' '];
/** benign text as a list of words and the gaps between them */
const benign = map(array(record({ w: benignWord, gap: pick(GAP) }), { min: 1, max: 14 }), (xs) => xs);
const text = (xs) => xs.map(({ w, gap }, i) => (i ? gap : '') + w).join('');
const flags = (scan, p, s) => scan(p, Buffer.from(s)).filter((h) => h === FRANCHISE || h === GT_HIT);

// ---- the properties, as functions of the scanner so the controls can run them on a mutant
const catches = (scan, name) => ({ words, at, before, spelled: s }) => {
  const xs = words.map((x) => ({ ...x }));
  const plain = text(xs);
  if (flags(scan, 'public/ex/gallery.js', plain).length) throw new Error(`the benign text alone is flagged: ${JSON.stringify(plain)}`);
  const k = Math.min(at, xs.length);
  // the name goes in as its own word, after a word's start
  const withName = text(xs.slice(0, k)) + (k ? ' ' : '') + before + s + (k < xs.length ? ' ' : '') + text(xs.slice(k));
  const hits = flags(scan, 'public/ex/gallery.js', withName);
  if (!hits.includes(name.hit)) throw new Error(`missed in text: ${JSON.stringify(withName)}`);
  // and as a folder in a file's path
  if (!scan(`public/ex/media/${before.replace(/[/\n]/g, '')}${s.replace(/\//g, '')}/pop.txt`, Buffer.from('fine')).some((h) => h.endsWith('in the path'))) throw new Error(`missed in a path: ${JSON.stringify(s)}`);
  return true;
};
const caseOf = (name) => record({ words: benign, at: int(0, 14), before: pick(BEFORE), spelled: spelled(name) });
const RUNS = 2000;

for (const name of NAMES) {
  property(`a banned name is caught in every spelling: ${name.parts.join(' ').toLowerCase()}`, caseOf(name), catches(scanBuffer, name), { runs: RUNS });
}
property('ordinary text is never flagged', benign, (xs) => {
  const s = text(xs);
  const hits = flags(scanBuffer, 'public/ex/gallery.js', s);
  if (hits.length) throw new Error(`${JSON.stringify(s)} flagged: ${hits}`);
  return true;
}, { runs: RUNS });

// ---- the allow-list reads repo paths and site paths alike, in every language
const SEG = ['ex', 'og', 'battle', 'cards', 'atlas', 'about', 'index', 'llms', 'fighters', 'gallery', 'arena', 'media', 'pop', '404', ...OTHER];
const EXT = ['.html', '.md', '.js', '.txt', '.webp', '.jpg', '.json', ''];
// random paths, and the shapes the allow-list names (a card's records, the pages that print every card, their twins)
const LISTED = ['/ex/fighters.js', '/ex/face.gen.js', '/vendor/ex/face.gen.js', '/llms.txt', '/about.md', '/cards/atlas.md', '/index.md', '/cards.html'];
const sitePathGen = oneOf(
  map(record({ segs: array(pick(SEG), { min: 1, max: 4 }), ext: pick(EXT) }), ({ segs, ext }) => '/' + segs.join('/') + ext),
  pick(LISTED),
  map(record({ c: pick(OTHER), p: pick(['/llms.txt', '/about.md', '/gallery.js', '/cards.md', '/battle.md', '/x.html']) }), ({ c, p }) => `/${c}${p}`),
);
const samePath = (allowed) => (p) => {
  const repo = 'public' + p, bare = p.slice(1), slashes = '//' + bare;
  const a = [allowed(p), allowed(repo), allowed(bare), allowed(slashes)];
  if (new Set(a).size !== 1) throw new Error(`${p}: site ${a[0]}, repo ${a[1]}, bare ${a[2]}, doubled slash ${a[3]}`);
  return sitePath(repo) === p;
};
property('a repo path and its site path get the same General Translation answer', sitePathGen, samePath(gtAllowed));

// ---- location: a GPS pointer in a TIFF header's first IFD, wrapped the way each format carries EXIF
const TAGS = [0x010f, 0x0110, 0x0112, 0x011a, 0x011b, 0x0128, 0x0131, 0x0132, 0x013b, 0x8769, 0x8298];
const tiffBlock = ({ le, pad, tags, gpsAt }) => {
  const all = tags.slice(); all.splice(Math.min(gpsAt, all.length), 0, 0x8825);
  const ifd = 8 + pad, b = Buffer.alloc(ifd + 2 + all.length * 12 + 4);
  b.write(le ? 'II*\0' : 'MM\0*', 0, 'latin1');
  const u16 = (v, o) => (le ? b.writeUInt16LE(v, o) : b.writeUInt16BE(v, o));
  const u32 = (v, o) => (le ? b.writeUInt32LE(v, o) : b.writeUInt32BE(v, o));
  u32(ifd, 4); u16(all.length, ifd);
  all.forEach((t, i) => { u16(t, ifd + 2 + i * 12); u16(4, ifd + 4 + i * 12); u32(1, ifd + 6 + i * 12); });
  return b;
};
const chunk = (type, body) => { const h = Buffer.alloc(8); h.write(type, 0, 'latin1'); h.writeUInt32LE(body.length, 4); return Buffer.concat([h, body]); };
const WRAP = {
  jpeg: (t) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe1, ((t.length + 8) >> 8) & 0xff, (t.length + 8) & 0xff]), Buffer.from('Exif\0\0', 'latin1'), t]),
  webp: (t) => Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBP', 'latin1'), chunk('VP8X', Buffer.alloc(10)), chunk('EXIF', t)]),
  png: (t) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('eXIf', t)]),
  avif: (t) => Buffer.concat([Buffer.from('\0\0\0\x1cftypavif', 'latin1'), Buffer.from('Exif\0\0', 'latin1'), t]),
};
// noise bytes that cannot spell a TIFF header, an XMP GPS property or a location atom
const noise = map(array(int(0x30, 0x39), { max: 40 }), (xs) => Buffer.from(xs));
const gpsCase = record({ le: bool(), pad: int(0, 12), tags: array(pick(TAGS), { max: 8 }), gpsAt: int(0, 8), kind: pick(Object.keys(WRAP)), head: noise, tail: noise });
const findsGps = (has) => (c) => {
  const t = tiffBlock(c), body = WRAP[c.kind](t);
  const file = Buffer.concat([c.head, body, c.tail]);
  if (has(file) !== 'GPS in EXIF') throw new Error(`${c.kind}: the GPS block is not found`);
  // zero the TIFF block where it sits: the file now carries no location
  const at = file.indexOf(t);
  file.fill(0, at, at + t.length);
  if (has(file) !== null) throw new Error(`${c.kind}: still reports ${has(file)} with the block zeroed`);
  return true;
};
property('a GPS block is found wherever it sits, and zeroing it clears the file', gpsCase, findsGps(hasLocation), { runs: RUNS });

// ---- mutation controls: each property fails on a copy of its module with one planted change
const M = {
  // accents kept: a composed or combining accent no longer folds away
  accents: await mutant(RULES, ["normalize('NFKD')", "normalize('NFC')"]),
  // entities left undecoded
  entities: await mutant(RULES, ["if (name) return ENTITY[name] ?? m;", 'return m;']),
  // 625b4dc reverted: a franchise name split inside the word passes
  split: await mutant(RULES, ['|\\bnin tendo', '']),
  // the split franchise name matched anywhere, not only at a word's start
  boundary: await mutant(RULES, ['|\\bpoke (mon|ball|dex)|', '|poke (mon|ball|dex)|']),
  // the allow-list reads the path as written, so a repo path misses its site path's entry
  repoPath: await mutant(RULES, ["GT_ALLOWED.has(sitePath(p))", 'GT_ALLOWED.has(p)']),
  // the first IFD entry only
  firstEntry: await mutant(LOCATION, ['for (let i = 0; i < n; i++) if (u16(ifd + 2 + i * 12) === 0x8825)', 'for (let i = 0; i < 1; i++) if (u16(ifd + 2 + i * 12) === 0x8825)']),
};
test('mutation controls: every content-rule property fails on its planted change', () => {
  // a name property whose name only a decoder catches; and the GT one, whose allow-list check differs
  refuted('a banned name is caught in every spelling: poke mon (control: accents kept)', caseOf(NAMES[0]), catches(M.accents.scanBuffer, NAMES[0]));
  refuted('a banned name is caught in every spelling: nin tendo (control: entities undecoded)', caseOf(NAMES[3]), catches(M.entities.scanBuffer, NAMES[3]));
  refuted('a banned name is caught in every spelling: nin tendo (control: 625b4dc reverted)', caseOf(NAMES[3]), catches(M.split.scanBuffer, NAMES[3]));
  refuted('a banned name is caught in every spelling: general translation (control: entities undecoded)', caseOf(NAMES[5]), catches(M.entities.scanBuffer, NAMES[5]));
  refuted('ordinary text is never flagged (control: no word start)', benign, (xs) => flags(M.boundary.scanBuffer, 'public/ex/gallery.js', text(xs)).length === 0, { runs: RUNS });
  refuted('a repo path and its site path get the same General Translation answer (control: path as written)', sitePathGen, samePath(M.repoPath.gtAllowed));
  refuted('a GPS block is found wherever it sits (control: first entry only)', gpsCase, findsGps(M.firstEntry.hasLocation), { runs: RUNS });
});

// the domain the name properties sweep, so a later edit cannot quietly narrow it to nothing
test('the name generator writes every form it lists', () => {
  const seen = new Set();
  forAll('the name generator writes every form it lists', caseOf(NAMES[0]), (c) => {
    for (const s of [...E_ACUTE, ...INVISIBLE, ...SEPARATOR]) if (c.spelled.includes(s) && s.length > 1) seen.add(s);
    if (/[Ａ-ｚ]/.test(c.spelled)) seen.add('full width');
    if (/\p{M}/u.test(c.spelled)) seen.add('combining mark');
    return true;
  }, { runs: RUNS });
  for (const want of ['&eacute;', '&#233;', '\\u00e9', '&shy;', '&nbsp;', '&ndash;', 'full width', 'combining mark']) assert.ok(seen.has(want), want);
});
