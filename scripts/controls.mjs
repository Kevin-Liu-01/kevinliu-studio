#!/usr/bin/env node
// Negative controls for the release guard (bug class C22): verify-build must pass a built dist and fail each planted
// change below, naming the problem each one plants. A guard that passes a broken dist protects nothing, so run this
// after a change to verify-build.mjs or to what a page must carry. It clones dist (copy-on-write where the disk
// allows), plants one change at a time, runs verify-build on the clone, and puts the file back. About 5 s a run;
// heavy, so never in `pnpm build`.
//   node scripts/controls.mjs [dist]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PHONE } from './phone-memory.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist'));
const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'controls-'));
fs.cpSync(DIST, copy, { recursive: true, mode: fs.constants.COPYFILE_FICLONE });
const at = (rel) => path.join(copy, rel);
const read = (rel) => fs.readFileSync(at(rel));
/** a text edit that must change the file: `from` occurs, and is replaced once (or everywhere with `all`) */
const edit = (rel, from, to, all = false) => () => {
  const t = read(rel).toString('utf8');
  if (!t.includes(from)) throw new Error(`control: ${rel} does not contain ${JSON.stringify(from)}`);
  fs.writeFileSync(at(rel), all ? t.replaceAll(from, to) : t.replace(from, to));
};
const remove = (rel) => () => { if (!fs.existsSync(at(rel))) throw new Error(`control: ${rel} is not in dist`); fs.rmSync(at(rel)); };
const flip = (rel, offset) => () => { const b = read(rel); b[offset % b.length] ^= 1; fs.writeFileSync(at(rel), b); };
const append = (rel, buf) => () => fs.writeFileSync(at(rel), Buffer.concat([read(rel), buf]));
// a TIFF header whose first IFD holds the GPS pointer (scripts/location.mjs)
const gps = (() => { const b = Buffer.alloc(26); b.write('II*\0', 0, 'latin1'); b.writeUInt32LE(8, 4); b.writeUInt16LE(1, 8); b.writeUInt16LE(0x8825, 10); return b; })();
const phoneFile = '/' + (Object.keys(PHONE)[0] ?? '').replace(/^public\//, '');
const firstH1 = (html) => /<h1[\s>][\s\S]*?<\/h1>/.exec(html)?.[0] ?? '';

// [what is planted, the problem verify-build must name for it, the files it touches, the change]. A control holds only
// when verify-build fails naming that problem: a planted change can also break a check it was not aimed at (a byte
// appended to a year-kept script fails every page's ?v= token), and that failure alone proves nothing about the aim
/** @type {[string, string, string[], () => void][]} */
export const PLANTED = [
  ['a page without its h1', '/cards/elo.html: 0 h1 elements', ['/cards/elo.html'], edit('/cards/elo.html', '<h1', '<h2')],
  ['a page with two h1', '/about.html: 2 h1 elements', ['/about.html'], () => edit('/about.html', '</body>', `${firstH1(read('/about.html').toString())}</body>`)()],
  ['a canonical off the production host', '/cards.html: canonical https://kevinliu.example/cards', ['/cards.html'], edit('/cards.html', '<link rel="canonical" href="https://www.kevinliu.studio', '<link rel="canonical" href="https://kevinliu.example')],
  ['a translated page whose html lang is English', '/es/about.html: html lang is not es', ['/es/about.html'], edit('/es/about.html', '<html lang="es"', '<html lang="en"')],
  ['a page without a description', '/battle.html: description is 0 characters', ['/battle.html'], edit('/battle.html', '<meta name="description"', '<meta name="x-description"')],
  ['a share image that is not there', 'og:image https://www.kevinliu.studio/og/elo.jpg does not exist in dist', ['/og/elo.jpg'], remove('/og/elo.jpg')],
  ['a Markdown twin that is not there', 'Markdown twin /cards/elo.md missing', ['/cards/elo.md'], remove('/cards/elo.md')],
  ['a franchise name in a script', '/ex/markup.js: franchise name', ['/ex/markup.js'], append('/ex/markup.js', Buffer.from(`\n// ${'Pok'}e${'mon'}\n`))],
  ['a face whose bytes moved under its ?v= token', '/fonts/katagami-round-site.woff2?v=', ['/fonts/katagami-round-site.woff2'], flip('/fonts/katagami-round-site.woff2', 4097)],
  ['a poster a page shows that is not there', 'broken reference posters/elo.webp', ['/ex/posters/elo.webp'], remove('/ex/posters/elo.webp')],
  ['GPS in a share image', '/og/home.jpg: GPS in EXIF', ['/og/home.jpg'], append('/og/home.jpg', gps)],
  ['JSON-LD that claims a rating', '/cards/katagami.html: JSON-LD: ItemPage has aggregateRating', ['/cards/katagami.html'], edit('/cards/katagami.html', '"@type":"ItemPage"', '"@type":"ItemPage","aggregateRating":{"@type":"AggregateRating","ratingValue":5}')],
  ['two JSON-LD blocks', '/about.html: 2 JSON-LD blocks', ['/about.html'], edit('/about.html', '</head>', '<script type="application/ld+json">{}</script></head>')],
  ['a heading in llms.txt that is not an H2', '/llms.txt: line 18 is a heading that is not an H2', ['/llms.txt'], edit('/llms.txt', '\n## ', '\n### x\n\n## ')],
  ['a sitemap without a language\'s cards', 'sitemap: does not list /ja/cards', ['/sitemap-0.xml'], edit('/sitemap-0.xml', '<url><loc>https://www.kevinliu.studio/ja/cards</loc>', '<url><loc>https://www.kevinliu.studio/ja/cards-x</loc>')],
  ['a face inlined as base64', '/cards.html: a font is inlined as base64', ['/cards.html'], edit('/cards.html', '</head>', '<style>@font-face{src:url(data:font/woff2;base64,AAAA)}</style></head>')],
  ['a round stylesheet named without its ?v=', '/cards.html: /ex/ui.css has no ?v= content address', ['/cards.html'], edit('/cards.html', '</head>', '<link rel="stylesheet" href="/ex/ui.css"></head>')],
  ['a link to a bare fragment under <base>', '/index.html: link #top resolves against <base>', ['/index.html'], edit('/index.html', '</body>', '<a href="#top">top</a></body>')],
  ['a round file without its phone memory patches', 'lacks the phone memory patches', [phoneFile], edit(phoneFile, 'kevinliu.studio phone memory', 'kevinliu.studio', true)],
  // the site graph (scripts/lib/site-graph.mjs)
  ['an img without alt', 'site: /about.html: an img without alt', ['/about.html'], edit('/about.html', '</body>', '<img src="/favicon.svg"></body>')],
  ['an id used twice', 'site: /cards.html: id "x-twice" is used twice', ['/cards.html'], edit('/cards.html', '</body>', '<i id="x-twice"></i><i id="x-twice"></i></body>')],
  ['a page with two canonicals', 'site: /cards/elo.html: 2 canonicals', ['/cards/elo.html'], edit('/cards/elo.html', '</head>', '<link rel="canonical" href="https://www.kevinliu.studio/cards/elo"></head>')],
  ['hreflang one way', 'site: /about.html: hreflang es names /es/about.html, whose alternates differ', ['/es/about.html'], edit('/es/about.html', 'hreflang="ja" href="https://www.kevinliu.studio/ja/about"', 'hreflang="ja" href="https://www.kevinliu.studio/ja/cards"')],
  ['a sitemap that misses a card page', 'site: sitemap: does not list https://www.kevinliu.studio/cards/elo', ['/sitemap-0.xml'], () => { const t = read('/sitemap-0.xml').toString(); const n = t.replace(/<url><loc>https:\/\/www\.kevinliu\.studio\/cards\/elo<\/loc>.*?<\/url>/, ''); if (n === t) throw new Error('control: no elo entry'); fs.writeFileSync(at('/sitemap-0.xml'), n); }],
  ['an llms.txt that leaves the Arena out', 'site: /fr/llms.txt: does not name /fr/battle/classic.md', ['/fr/llms.txt'], edit('/fr/llms.txt', 'https://www.kevinliu.studio/fr/battle/classic.md', 'https://www.kevinliu.studio/fr/battle.md', true)],
  ['a card printed without its family', '/cards/elo.html: card elo prints without its family', ['/cards/elo.html'], edit('/cards/elo.html', ' data-fam="', ' data-x="', true)],
  ['a worker left unstamped', '/sw.js: neither the kill switch nor a worker stamped', ['/sw.js'], () => { const t = read('/sw.js').toString(); fs.writeFileSync(at('/sw.js'), t.replace(/^const BUILD="[^"]*";$/m, 'const BUILD="unstamped";')); }],
  ['a worker stamped for other pages', "/sw.js: stamped 000000000000, but this build's pages hash to", ['/sw.js'], () => { const t = read('/sw.js').toString(); fs.writeFileSync(at('/sw.js'), t.replace(/^const BUILD="[^"]*";$/m, 'const BUILD="000000000000";')); }],
  ['a page the worker serves without its register script', "/about.html: lacks the worker's register script", ['/about.html'], edit('/about.html', 'navigator.serviceWorker.register("/sw.js")', 'navigator.serviceWorker.getRegistration("/sw.js")')],
];

const guard = (dir) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/verify-build.mjs'), dir], { encoding: 'utf8' });
let bad = 0;
try {
  const clean = guard(copy);
  console.log(`clean dist: exit ${clean.status}`);
  if (clean.status !== 0) { console.error(clean.stderr.split('\n').slice(0, 8).join('\n')); process.exit(1); }
  for (const [what, expect, files, plant] of PLANTED) {
    const kept = new Map(files.map((f) => [f, fs.existsSync(at(f)) ? read(f) : null]));
    plant();
    const r = guard(copy);
    const named = r.stderr.split('\n').find((l) => l.startsWith('  ') && l.includes(expect));
    const held = r.status === 1 && named !== undefined;
    const said = named ?? (r.status === 1 ? `fails, but never names "${expect}"` : '');
    console.log(`${held ? 'fails' : 'MISSED'}  ${what}${said ? `: ${said.trim().slice(0, 110)}` : ''}`);
    if (!held) bad++;
    for (const [f, b] of kept) if (b) fs.writeFileSync(at(f), b); else fs.rmSync(at(f), { force: true });
  }
} finally {
  fs.rmSync(copy, { recursive: true, force: true });
}
console.log(`controls: ${PLANTED.length - bad} of ${PLANTED.length} planted changes fail verify-build, each naming its problem`);
process.exit(bad ? 1 : 0);
