// The content rules, one copy for the sync's scan (scripts/sync.mjs) and the release guard (scripts/verify-build.mjs).
import { MEDIA, hasLocation } from './location.mjs';
import { OTHER } from '../src/i18n/locales.mjs';

export const TEXT = /\.(js|mjs|css|html|json|md|txt|svg|xml|webmanifest)$/i;

const ENTITY = { eacute: 'é', Eacute: 'É', egrave: 'è', Egrave: 'È', nbsp: ' ', shy: '­', amp: '&', hyphen: '-', dash: '-', ndash: '-', mdash: '-', ensp: ' ', emsp: ' ', thinsp: ' ', zwnj: '', zwj: '' };
// One spelling for every way a name can be written: escapes and entities decoded, accents off, invisible characters
// out, and every run of spaces, hyphens and underscores one space.
export function normalize(text) {
  return text
    .replace(/\\u\{([0-9a-f]{1,6})\}|\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi, (m, a, b, c) => { const n = parseInt(a ?? b ?? c, 16); return n <= 0x10ffff ? String.fromCodePoint(n) : m; })
    .replace(/&#x([0-9a-f]{1,6});|&#(\d{1,7});|&([a-z]+);/gi, (m, h, d, name) => { if (name) return ENTITY[name] ?? m; const n = h ? parseInt(h, 16) : Number(d); return n <= 0x10ffff ? String.fromCodePoint(n) : m; })
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(/[­​-‍⁠﻿]/g, '')
    .replace(/[\s_\-‐-―]+/g, ' ');
}

// read on normalize(text) and on normalize(path)
/** @type {[RegExp, string][]} */
export const NAMES = [[/poke(mon|ball|dex)|\bpoke (mon|ball|dex)|nintendo|\bnin tendo|game ?freak/i, 'franchise name']];
// read on the text as written (normalizing would break these shapes)
/** @type {[RegExp, string][]} */
export const RAW = [
  [/\/api\/(submissions|emails)\b/i, 'OMMC participant route'],
  [/xi-api-key/i, 'ElevenLabs header'],
  [/\bsk_[a-f0-9]{40,}\b/i, 'API key shape'],
];
export const GT = /general ?translation/i;
// General Translation appears only in the Atlas card's own records, the pages that print every card's line, and
// Kevin's own bio and facts, and the launch films' page and twin (docs/content.md). Paths are site paths: a repo path under public/ loses that prefix.
const GT_ALLOWED = new Set([
  '/ex/fighters.js', '/ex/media.gen.js', '/ex/face.gen.js',
  '/vendor/ex/face.gen.js', '/vendor/ex/roster/battle-roster.json', '/vendor/ex/copy/overrides.json',
  // the battle's roster holds the Atlas card from battle-026 (26 cards): its record (address and receipt) is the one
  // fighters.js carries, in the engine (build-only), the kit bundled from it and the frozen v2 engine that replays its links
  '/vendor/battle/vendor/engine.js', '/battle/vendor/broadcast/kit.js', '/battle/vendor/engine-v2.js',
  '/index.html', '/cards.html', '/cards.md', '/404.html', '/about.html', '/cards/atlas.html',
  '/index.md', '/about.md', '/launches.md', '/cards/atlas.md', '/llms.txt', '/llms-full.txt',
  // the same pages in every language, and the lens records a translated wall loads (src/i18n/locales.mjs; i18n-room.ts
  // recordsJs, which carry Atlas's record since 12-21, where the wall's shim carried them before)
  ...OTHER.flatMap((c) => [`/${c}.html`, `/${c}/cards.html`, `/${c}/cards.md`, `/${c}/404.html`, `/${c}/about.html`,
    `/${c}/index.md`, `/${c}/about.md`, `/${c}/launches.md`, `/${c}/llms.txt`, `/${c}/llms-full.txt`, `/${c}/records.js`]),
]);
export const sitePath = (p) => '/' + p.replace(/^\/+/, '').replace(/^public\//, '');
// every page names Kevin's employer in its Person node (worksFor, Kevin 2026-11-13); its Markdown twin, the battle's and
// the cards' synced code and every other card's twin still may not
const PAGE = new RegExp(`^/(?:(?:${OTHER.join('|')})(?:\\.html$|/))?(?:(?:index|cards|about|launches|photography|404|battle|battle/classic|cards/[\\w-]+|blog|blog/[\\w-]+)\\.html)?$`);
// a film's credits name the film they travel with (src/lib/launches.ts)
export const gtAllowed = (p) => GT_ALLOWED.has(sitePath(p)) || /^\/launches\/gt-[\w-]+\.txt$/.test(sitePath(p)) || /\/atlas[./]/.test(sitePath(p)) || (sitePath(p).endsWith('.html') && PAGE.test(sitePath(p)));

// every reason a shipped file may not ship: [] when it may
export function scanBuffer(p, buf) {
  const hits = [];
  const name = normalize(p);
  for (const [re, why] of NAMES) if (re.test(name)) hits.push(`${why} in the path`);
  if (GT.test(name) && !gtAllowed(p)) hits.push('General Translation in the path');
  if (TEXT.test(p)) {
    const raw = buf.toString('utf8'), t = normalize(raw);
    for (const [re, why] of RAW) if (re.test(raw)) hits.push(why);
    for (const [re, why] of NAMES) if (re.test(t)) hits.push(why);
    if (GT.test(t) && !gtAllowed(p)) hits.push('General Translation outside the Atlas card');
  } else {
    const t = buf.toString('latin1');
    if (/xi-api-key/i.test(t) || /sk_[a-f0-9]{40,}/i.test(t)) hits.push('key shape in binary');
    const where = MEDIA.test(p) && hasLocation(buf);
    if (where) hits.push(where);
  }
  return hits;
}
