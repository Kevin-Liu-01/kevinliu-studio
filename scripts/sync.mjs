#!/usr/bin/env node
// Pulls the finished round material into this repo by allow-list. The design rounds stay the source; nothing here is
// edited by hand. A rerun after a round finishes pulls its latest files, rewrites sync.lock.json and removes files the
// rounds no longer ship.
//   pnpm sync            copy, transform, scan, write sync.lock.json
//   pnpm sync --check    copy nothing; exit 1 when any synced file differs from the rounds
//   --admit-unpinned     let a file the pin does not have ship with new bytes (looked at first)
//   ROUNDS=<dir>         the rounds folder to read (default ~/Documents/ChatGPT/portfolio-design-rounds/2026-10-30), or an
//                        export of it (git archive at the pins plus the git-ignored frame SVGs)
// Each stage ships the rounds as they were at its pinned commit (PIN below): a tracked file that differs from its stage's
// pin stops the sync, so a plain `pnpm sync` never pulls round work nobody has reviewed. A release moves a pin.
// Stages and their owners are in docs/sync.md. Every destination folder below belongs to this script alone.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { scanBuffer } from './rules.mjs';
import { editions, projectAssets } from './projects/publish.js';
import { PHONE } from './phone-memory.mjs';
import { safeKey } from './lock-check.mjs';
import { CLOSED } from '../src/lib/closed-repos.mjs';
import { why } from './lib/why.mjs';
import { still } from './lib/still.mjs';
import { fitMarks } from './lib/fx-fit.mjs';
import { OWN, OWN_EDGES, ownArt } from './lib/own-art.mjs';
import { battleCode, battleVendor } from './lib/battle-files.mjs';
import { isShippedScript, unshippedImports } from './lib/imports.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// the rounds' git checkout: the pins are read from it, and the lock names it, whichever folder ROUNDS reads
const ROUNDS_GIT = path.join(os.homedir(), 'Documents/ChatGPT/portfolio-design-rounds/2026-10-30');
const ROUNDS = process.env.ROUNDS ?? ROUNDS_GIT;
// the rounds commit each stage ships, the one its release's ship checks passed: the cards of 11-07 (Breakout final)
// with the card loading states, ground.js's WebKit layers, the quick lens close and desktop Safari's face layers (fine
// pointer only; 5b56f0b0, branch e6-faces), and on it the Claude of Tanks scene 1.31x larger and 050525's cursor one
// cell after the final 5 (Kevin, 12-01; 1e53fbb1, branch cards/art-1201), and on 1e53fbb1's own panels ("before is
// best"), the later fixes that keep its look, every move and trait description in at most two lines, the panel 0.044W
// lower with each hero grown half as far as 12-03's first try, Podium's patterned room back and Claude of Tanks' near
// track whole under a gate (Kevin, 12-03; d4f9ccb4, branch cards/before-whole-1202), and on it a half-size glow
// (AVIF, WebP fallback) the page picks by drawn size, pixel-identical on a phone (e13456ad, branch cards/glow-half-1203),
// and on it Kevin's card order (his first ten, Kevin Wiki, Atlas and Sigil UI at 17 to 19, Elo, Relay and Podium last, at
// every wall width; 050525's card links to 050525.kevinliu.studio) merged with the deck's promo card, Portfoliomon
// Showdown, that turns to a card of the previous site (Kevin, 12-03 and 12-04; baf08482, branch cards/release-1204), and on
// it Kevin Wiki's art redrawn from the wiki's gated public graph only (the 10-30 capture held private pages' positions),
// its effect in its own atlas so the other 25 cards' atlases stay baf08482's bytes, under the wiki gate (37cfebfa, branch
// cards/wiki-gate-1204), and on it Kevin Wiki's card fact counting public pages only (1,304 pages and 7,794 links; the
// old line printed a total that included private pages), faces unchanged (fa40b774, branch cards/wiki-closeout-1204), and
// on it card release pass 2 (Kevin, 12-08 to 12-11): 31 cards with redline, Shirushi, Aurematica, Lootbox Simulator and
// HackPrinceton, the re-ranked stats, eleven new primaries and the alternates that pass the fill floors (924d28d84, branch
// cards/release-1211), then the 12-15 card release (cards/release-1215: Kevin's 12-14 picks, the burst under every card)
// under redesign A, the wall as the app (branch cards/redesign-a-1211); the sound's 11-29 pass (d294a734, branch sound/pass-1129: knockout tags, third variants, the site's six sound.js patches
// upstream, the wall's room theme on the first press, the re-made phone tap, and the wall's music in 8 s pieces on a
// phone); the battle's round 5 with its sound (r4/play REQUESTS.md, judges at 2d8d89d1), and on it the battle's string
// table and the HUD's card-text overrides (0a919baa, branch play/strings-on-42ff51c7: round 5 with shared/strings.js,
// no round 6); the battle then moved to battle-026 (refs/heads/battle-026 223218dd: dev-E2 fcdc5446 replayed on c5c7a994,
// every pop-up skippable with a Skip key, the boot cuts, Kevin Wiki media), which carries production f28393ef itself, so the
// site needs no bench-row, cardText or board-card-size transform, and on it the battle's three faces cut again from Katagami
// 2.0 (42082168, branch play/katagami-2-0-on-223218dd)
// On it the lens's frame row by each frame's name with its markup fetched on first use, the card's logo on the record's
// name line, and the team sleeve back to 0.016 (Kevin 12-20; e05724e63, branch cards/frames-1220)
// On it the frames upgrade (Kevin 12-21, "abc are all good"): every frame in depth, and each card's struck and bezel
// frames with its motifs kept, the frame names fetched at idle and with the first lens (6d89c0ea8, branch cards/frames-up-1221)
// On it eleven new Turboslide pictures of its own editor and slides pulled apart in layers in the EX look, every old one gone (Kevin 12-29 and 12-30;
// 6e9cec0fa, branch cards/turboslide-1229)
// On it Turboslide's move pictures and its frame's slides in the same look (Kevin 12-30; e5aff321a, same branch)
const PIN = { cards: 'e5aff321a', sound: 'e581f231', battle: 'e05724e63' };
const CHECK = process.argv.includes('--check');
// a file the stage's pin does not have ships only with the bytes the last lock recorded, unless admitted on purpose
const ADMIT = process.argv.includes('--admit-unpinned');

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
// scratch folders are never listed (r4/ex/.work alone is about 67 GB)
const PRUNE = new Set(['.work', '.git', 'shots', 'study', 'node_modules', 'takes', 'before', 'harness', 'src', 'game', 'repo', '__pycache__']);
const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (PRUNE.has(e.name) ? [] : walk(path.join(dir, e.name))) : e.isFile() || e.isSymbolicLink() ? [path.join(dir, e.name)] : [])) : []);
const rel = (from, f) => path.relative(from, f).split(path.sep).join('/');

// ---------- what ships ----------
// A rule is { from, to, files } where files(listing) picks paths relative to `from`; `to` is relative to the repo.
const IMG = /\.(webp|avif|png|jpg|jpeg|svg|mp4|webm)$/i;
const SKIP = /(^|\/)(src|\.work|tools|shots|study|before|harness)\//;
// a named file the round no longer has stops the sync instead of quietly leaving the site
const only = (...names) => (list) => {
  const missing = names.filter((n) => !list.includes(n));
  if (missing.length) throw new Error(`missing named files: ${missing.join(', ')}`);
  return names;
};
// round captures that show text the site may not ship: the Elo sign-in placeholder names General Translation, and the
// Turboslide hero prints a photographer's credit. The battle's media manifest points those cards elsewhere (TRANSFORMS).
const DROP = new Set(['media/elo/card-elo-hub.png', 'media/turboslide/ts-hero-agents-repo.webp']);

const EX = `${ROUNDS}/r4/ex`;
// the deck's promo card (media/previous-site) prints a baked ground with its half, and its turned face is a fragment
// (card.html) gallery.js fetches at idle near the deck, so it ships by name here (pageFiles skips .html)
const CARD_MEDIA = /^media\/[\w-]+\/(pop(@2x|@0\.5x|@0\.25x)?\.webp|cast\.webp|logo\.(svg|webp)|set@2x\.webp|glow(@2x|@0\.5x)?\.webp|glow@0\.5x\.avif|ground(@0\.5x)?\.webp|card\.html)$/;

const STAGES = {
  // r4/ex: the 26 cards. Runtime files go to public/ex (served at /ex/); build-only modules go to vendor/ex.
  cards: [
    { from: EX, to: 'public/ex', files: only('ui.css', 'card.css', 'rituals.css', 'fighters.js', 'engine.js', 'media.gen.js', 'art.js', 'motion.js', 'markup.js', 'rituals.js', 'gallery.js', 'ground.js', 'grounds/shell.js', 'grounds/recipes.js', 'grounds/programs.gen.js') },
    { from: EX, to: 'public/ex', files: (l) => l.filter((f) => /^posters\/[\w-]+(@0\.5x)?\.(webp|avif)$/.test(f)) },
    { from: EX, to: 'public/ex', files: (l) => l.filter((f) => /^grounds\/[\w-]+\.webp$/.test(f)) },
    // the Arena's auras (round 6) read each card's grounds/matter.js through EX_CARD.base (/ex/), beside fx/<id>/fx.svg
    { from: EX, to: 'public/ex', files: only('grounds/matter.js') },
    { from: EX, to: 'public/ex', files: (l) => l.filter((f) => CARD_MEDIA.test(f) || f === 'media/prototemplate/window@2x.webp') },
    { from: EX, to: 'public/ex', files: (l) => l.filter((f) => /^(borders\/[\w-]+\/(border|over|trim)\.svg|fx\/[\w-]+\/fx\.svg|design\/(frames|lit|fxcut)\/[\w.-]+\.svg|icons\/frost(@2x)?\.webp)$/.test(f)) },
    { from: `${EX}/og`, to: 'public/og', files: (l) => l.filter((f) => /^[\w-]+\.jpg$/.test(f)) },
    // everything the round's own page loads and prints: its sheets and scripts, the card families markup.js prints
    // through at build (design/card.js, design/plan.gen.js), and every file those name (pageFiles below). A file the round
    // adds to its page ships with no new rule here, so the wall never falls back to plain cards again.
    { from: EX, to: 'public/ex', files: pageFiles },
    // the round page's head alone (its sheets and scripts, in order): src/lib/cards.ts loads the same list
    { from: EX, to: 'vendor/ex', files: only('index.html') },
    { from: EX, to: 'vendor/ex', files: only('bands.json', 'vendor/neu-tokens.css', 'tools/wall-rule.mjs', 'posters/posters.json', 'posters/previews.json') },
    // the faces and the icon set: src/lib/cards.ts reads them at build, and the battle prints the wall's own card
    // (r4/play shared/excard.js), so the page loads them at runtime from /ex/ too
    { from: EX, to: 'public/ex', files: only('face.gen.js', 'icons/icons.svg', 'icons/card-symbols.svg') },
  ],
  // r4/sound: the kit's own allow-list (tools/ship.mjs): the player, its types, the gallery boot, two manifests, and
  // exactly the Opus and AAC files they name. Never the takes, the ledger or the receipts.
  sound: [{ from: `${ROUNDS}/r4/sound`, to: 'public/sound', files: soundFiles }],
  // r4/play: one battle page for Mat and Arena (round 5: r4/play SPEC.md). It prints the wall's own cards from r4/ex
  // (public/ex, the cards stage), reads scene media from r3/battle and card pictures from r3/cards, so those runtime
  // folders come too, and plays r4/sound's battle slice from ../../sound (public/sound). vendor/ is r4/play's 11-01
  // bundle of r3.
  battle: [
    // the two layouts and the shared page code: battle, runtime, fx, leaders, plan, and round 5's pace, hud, icons and
    // excard scripts with its hud and room sheets
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: (l) => l.filter(battleCode) },
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: only('shared/pace.js', 'shared/hud.js', 'shared/icons.js', 'shared/excard.js', 'shared/hud.css', 'shared/room.css') },
    // round 6: each Princeton TD still's ink box, read by shared/runtime.js and arena/ptd-worker.js
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: only('arena/ptd-ink.json') },
    // what is left of the battle's card copies (round 5 prints r4/ex's): the art masks, the kit's card sprite, chunks and
    // faces; and every frozen engine (engine-v1.js, and from battle 613e63644 engine-v2.js), each fetched only to replay a
    // saved battle stamped with it (scripts/lib/battle-files.mjs)
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: (l) => l.filter(battleVendor) },
    // each move's loop and its poster at the contact, for the move tooltip (shared/hud.js PREVIEWS)
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: (l) => l.filter((f) => /^previews\/[\w.-]+\.(webm|webp)$/.test(f)) },
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: (l) => l.filter((f) => /^media\//.test(f) && !/(proof\.png|@3x\.)/.test(f) && !SKIP.test(f) && /\.(webp|png|json)$/.test(f)) },
    { from: `${ROUNDS}/r4/play`, to: 'public/battle', files: (l) => l.filter((f) => /^assets\/maps\/[\w.-]+\.webp$/.test(f)) },
    // build-only: the page itself (src/lib/battle.ts), and the engine's roster and rules (src/lib/cards.ts battleRoster),
    // bundled from the same r3/battle source as the kit
    { from: `${ROUNDS}/r4/play`, to: 'vendor/battle', files: only('mat/index.html', 'vendor/engine.js') },
    { from: `${ROUNDS}/r3/battle`, to: 'public/battle/r3', files: (l) => l.filter((f) => /^(broadcast\/media|media|media-moves)\//.test(f) && !SKIP.test(f) && !DROP.has(f) && (IMG.test(f) || /^broadcast\/media\/.*\.json$/.test(f))) },
    { from: `${ROUNDS}/r3/cards`, to: 'public/battle/gallery', files: (l) => l.filter((f) => /^(posters|grounds|media)\//.test(f) && !SKIP.test(f) && IMG.test(f)) },
  ],
};

// The round page's closure: the sheets and scripts r4/ex/index.html loads, the two build-time modules markup.js requires
// beside itself, and every picture, clip or font any of them (or the round's printed pages) names; a sheet's own names
// resolve against the sheet. Code ships only by name (the head and the rules above), never because some file mentions
// it. A name counts only when it is a file the round has outside the scratch folders.
const PAGE_REF = /(?:\.\.?\/)?(?:[\w@.-]+\/)*[\w@.-]+\.(?:webp|avif|png|jpg|jpeg|svg|mp4|webm|woff2)\b/g;
function pageHead(html) {
  const end = html.indexOf('</head>');
  if (end < 0) throw new Error('the round page has no </head>');
  const head = html.slice(0, end);
  const found = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"[^>]*>|<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1] ?? m[2]);
  // every sheet and script the head loads, however its tag is written: one the pattern above cannot read would neither
  // ship nor load, and the wall would print without it
  const tags = (head.match(/<link\b[^>]*\brel=["']?stylesheet/gi) ?? []).length + (head.match(/<script\b[^>]*\bsrc=/gi) ?? []).length;
  if (found.length !== tags) throw new Error(`the round page's head loads ${tags} sheets and scripts, but ${found.length} are written the way the sync reads them (<link rel="stylesheet" href="..."> and <script src="..."></script>)`);
  return found;
}
function pageFiles(list) {
  const have = new Set(list.filter((f) => !SKIP.test(f) && !/\.(html|md)$/.test(f)));
  const seeds = [...pageHead(fs.readFileSync(`${EX}/index.html`, 'utf8')), 'design/card.js', 'design/plan.gen.js'];
  const missing = seeds.filter((f) => !have.has(f));
  if (missing.length) throw new Error(`the round page names files it does not have: ${missing.join(', ')}`);
  const out = new Set(), todo = [...seeds];
  // the printed pages name pictures relative to the round's root; a sheet names them relative to itself
  const read = (text, dir) => { for (const m of text.matchAll(PAGE_REF)) { const f = path.posix.normalize(path.posix.join(dir, m[0])); if (have.has(f) && !out.has(f)) todo.push(f); } };
  for (const page of list.filter((f) => f === 'index.html' || /^cards\/[\w-]+\/index\.html$/.test(f))) read(fs.readFileSync(`${EX}/${page}`, 'utf8'), '');
  while (todo.length) {
    const f = todo.pop();
    if (out.has(f)) continue;
    out.add(f);
    if (/\.(css|js)$/.test(f) && seeds.includes(f)) read(fs.readFileSync(`${EX}/${f}`, 'utf8'), f.endsWith('.css') ? path.posix.dirname(f) : '');
  }
  // design/bake/ holds the rim bake every card prints at rest (data-bake, src/lib/cards.ts env.bake: Kevin, 12-01, the
  // frames on every screen); its record and rungs reach the page through each card's own style, so they are named here
  for (const f of list) if (/^design\/bake\/[\w.-]+\.(?:webp|json)$/.test(f)) out.add(f);
  // the lens's frame swatches and move stills (rounds tools/frame-thumbs.mjs, tools/move-thumbs.mjs, 12-20): asked for only
  // when a lens shows them
  for (const f of list) if (/^design\/(?:frame|move)-thumbs\/[\w.-]+\.webp$/.test(f)) out.add(f);
  return [...out].sort();
}

function soundFiles(list) {
  const out = ['sound.js', 'boot.gallery.js', 'manifest.gallery.json', 'manifest.battle.json'];
  for (const m of ['manifest.gallery.json', 'manifest.battle.json']) {
    const man = JSON.parse(fs.readFileSync(`${ROUNDS}/r4/sound/${m}`, 'utf8'));
    // a cue's files, and the pieces a phone streams it in (mus.gallery: r4/sound e581f231)
    for (const c of Object.values(man.cues)) for (const f of [...c.files, ...(c.pieces?.list ?? []).map((x) => x.file)]) for (const ext of [man.formats.primary, man.formats.fallback]) out.push(`out/${f}.${ext}`);
  }
  const set = [...new Set(out)];
  const missing = set.filter((f) => !list.includes(f));
  if (missing.length) throw new Error(`sound: the manifests name files the kit does not have: ${missing.slice(0, 5).join(', ')}`);
  return set;
}

// ---------- transforms: the only edits, applied on the way in ----------
// Each returns the new text. A patch names the exact text it attaches to; if a round changes that text the patch
// matches zero or two places and the sync stops, so a hook is never dropped quietly.
function patch(file, text, pairs) {
  for (const [find, replace] of pairs) {
    const n = text.split(find).length - 1;
    if (n !== 1) throw new Error(`${file}: patch anchor found ${n} times, expected once:\n  ${find.slice(0, 120)}`);
    text = text.replace(find, () => (typeof replace === 'function' ? replace(find) : replace));
  }
  return text;
}
// the same anchor in `n` places, each replaced
function everyOf(file, text, find, replace, n) {
  const got = text.split(find).length - 1;
  if (got !== n) throw new Error(`${file}: anchor found ${got} times, expected ${n}:\n  ${find.slice(0, 120)}`);
  return text.split(find).join(replace);
}
const HIDE = '  .mark { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }';
const KEY_EASE = 'transition: box-shadow 160ms, transform 90ms, background-color 160ms;', KEY_MOVE = 'transition: transform 90ms;';
const NARROW_ARENA = `/* ============================================================ kevinliu.studio: the rail at 320 px (scripts/sync.mjs) */
@media (max-width: 359px) {
  .rail { grid-template-columns: minmax(0, 1fr); }
  .team-rail { gap: 4px; }
  .pips { gap: 3px; }
  .pip, .pip-face, .pip-back { width: 22px; }
  .pip { height: 35px; }
  .pip-face, .pip-back { height: 31px; }
}

`;
const after = (add) => (find) => find + add;
const before = (add) => (find) => add + find;
// r4/sound INTEGRATION.md section 2, the gallery's hooks, as written for the merge run. The player is reached only
// through globalThis.Sound?. so a page whose sound failed to load behaves as before.
const SND = "\n  const SND = () => globalThis.Sound || null;\n  const snd = (id, o) => SND()?.play(id, o) ?? null;\n  const pan = (el) => SND()?.panOf(el) ?? 0;";
const CUES = "\n  document.addEventListener('cue', (e) => { const d = e.detail || {}, p = d.el ? pan(d.el) : 0; switch (d.id) {\n    case 'ui.hover': snd('ui.hover', { pan: p, key: d.card }); if (d.card) SND()?.load('sig:' + d.card); break;\n    case 'ui.step': snd('ui.step', { pan: p }); if (d.card) SND()?.load('sig:' + d.card); break;\n    case 'card.tilt': snd('card.tilt', { key: d.card, pan: p }); break;\n    case 'ui.press': case 'pack.grab': snd(d.id, { pan: p }); break;\n    case 'pack.tear.grain': snd(d.id, { gainDb: d.gainDb, pan: p }); break;\n    case 'pack.reveal': snd('pack.reveal', { cost: Math.min(4, Math.max(1, d.cost || 1)) }); snd(d.base + d.n >= SIZE ? 'team.complete' : 'team.add', { offsetMs: 0 }); break;\n    case 'team.add': case 'team.complete': snd(d.id, { offsetMs: 0 }); break;\n    case 'card.lift': snd('card.lift'); snd('lift', { card: d.card }); break;\n    case 'entry': { const S = SND(); if (S?.entryCues) S.schedule(S.entryCues()); else snd('ui.tap'); break; }\n    case 'ui.mode': case 'ui.toggle': case 'ui.tap': case 'card.flip': case 'card.step': case 'card.close': case 'team.remove': case 'team.refuse': case 'pack.rip': case 'pack.reseal': snd(d.id); break;\n  } });";
// a card's pinned commit links only where a visitor can open its repository (src/lib/closed-repos.mjs), on every card
// face (the battle prints the wall's markup.js)
const nolink = (t) => [/  const NOLINK = new Set\(\[[^\]]*\]\);/.exec(t)?.[0] ?? '<none>', `  const NOLINK = new Set(${JSON.stringify(CLOSED)});`];
// card.css carries the frosted slips' 1x tile as a 30 KB base64 data URL, the fallback of var(--frost, ...), so the
// sheet paints wherever the rounds serve it (r4/ex card.css, round ex.5). Every page here sets --frost (ui.css on the
// pages Base.astro frames, BattlePage.astro on the battle), so the fallback is never painted and it leaves the
// render-blocking sheet: about 25 KB less gzipped on every page that prints a card
const FROST = '.card { --frost-tile: var(--frost, url("data:image/webp;base64,';
const frost = (t) => { const a = t.indexOf(FROST), e = a < 0 ? -1 : t.indexOf('"))', a); return [e < 0 ? '<none>' : t.slice(a, e + 3), '.card { --frost-tile: var(--frost, none)']; };
const TRANSFORMS = {
  // where a redrawn card's picture crosses its frame (scripts/lib/own-art.mjs)
  'public/ex/media.gen.js': (t) => patch('media.gen.js', t, OWN_EDGES),
  // the round page's head only, for src/lib/cards.ts: its body prints every card, which the site prints itself
  'vendor/ex/index.html': (t) => pageHead(t).map((f) => (/\.css$/.test(f) ? `<link rel="stylesheet" href="${f}"${/data-card-style-sheet/.test(t.slice(t.indexOf(`href="${f}"`), t.indexOf('>', t.indexOf(`href="${f}"`)))) ? ' data-card-style-sheet' : ''}>` : `<script defer src="${f}"></script>`)).join('\n') + '\n',
  // the battle page lives at /battle and /battle/arena here, and returns to the cards at /
  'public/battle/shared/battle.js': (t) => patch('battle.js', t, [
    // where only the speed in force shows (a phone), a press steps to the next and hides the pressed key; focus moves to
    // the key now shown, so a keyboard or a screen reader is not dropped to the page
    ["pace.setSpeed(pace.SPEEDS[(i + 1) % pace.SPEEDS.length]); } else pace.setSpeed(s); };", "pace.setSpeed(pace.SPEEDS[(i + 1) % pace.SPEEDS.length]); if (document.activeElement === b) sp.querySelector('[aria-pressed=\"true\"]')?.focus({ preventScroll: true }); } else pace.setSpeed(s); };"],
    // the layout switch renames the tab; it keeps this site's page titles instead
    ["const TITLES = { mat: 'Card Mat', arena: 'Arena' };", "const TITLES = { mat: 'Battle | Kevin Liu', arena: 'Battle, Arena | Kevin Liu' };"],
    ["/\\/arena\\//.test(location.pathname)", "/\\/arena(\\/|$)/.test(location.pathname)"],
    ["return `../../../r3/cards/index.html${p}`;", "return `/${p}`;"],
    // (plan 008's address and boot errors, the mode key, keptError, bootFailed and the fixture's catch, are round 6's own
    // code from battle pin 3bc364c1: r4/play REQUESTS.md "Round 6 closed")
    // one batch's outcomes are announced together: a shot lands all its events in one loop, and each one overwrote
    // the live region, so a hit was lost behind the knockout that followed it. battle-026 gathers a turn committed at
    // once (commitNow's liveLines); every other burst in one loop is still gathered here
    ["let liveLines = null;\nfunction live(text) { if (liveLines) liveLines.push(text); else $('#live').textContent = text; }", "let liveLines = null, liveBurst = [];\n// kevinliu.studio: a burst written in one loop is announced together, not only its last line (scripts/sync.mjs)\nfunction live(text) { if (liveLines) { liveLines.push(text); return; } if (!liveBurst.length) queueMicrotask(() => { $('#live').textContent = liveBurst.join(' '); liveBurst = []; }); liveBurst.push(text); }"],
    // (Enter or Space on a focused speed, mode or sound key presses that key instead of skipping the scene: the battle's
    // own code since battle-026's Skip key, which also skips on Escape)
    // the page's h1 is its wordmark (src/lib/battle.ts); the result's title is the next level down
    ["  el('h1', '', r, txt(win === 'draw' ? 'result.draw' : win === 'player' ? 'result.victory' : 'result.defeat'));", "  el('h2', '', r, txt(win === 'draw' ? 'result.draw' : win === 'player' ? 'result.victory' : 'result.defeat')); // kevinliu.studio: the page keeps one h1 (scripts/sync.mjs)"],
    // a replay that a new battle overtakes leaves that battle's state alone, and one that throws unlocks the console
    ["  if (busy || !lastShot?.scene) return;\n  busy = true; render();\n  const s = { ...lastShot.scene, variant: reduced() ? 'reduced' : 'full' };", "  if (busy || !lastShot?.scene) return;\n  const my = gen; // kevinliu.studio: a replay that a new battle overtakes leaves that battle's state alone (scripts/sync.mjs)\n  busy = true; render();\n  try {\n  const s = { ...lastShot.scene, variant: reduced() ? 'reduced' : 'full' };"],
    ["  await stage.play(s, c, {});\n  delete app.dataset.scene;\n  busy = false; render();\n}\n$('#replay').onclick = () => replayLast();", "  await stage.play(s, c, {});\n  } finally {\n    if (app.dataset.scene === 'replay') delete app.dataset.scene;\n    if (my === gen) { busy = false; render(); }\n  }\n}\n$('#replay').onclick = () => replayLast();"],
    // a new hand lets the card kits of cards it does not hold go: each kit is 0.7 to 2.6 MB decoded and none was
    // ever released, so New Rival hands piled them up
    ["  soundReady.then((S) => { if (!S || my !== gen) return; S.stop(undefined, 120); for (const id of [...match.team, ...match.rival]) S.load(`card:${id}`); });", "  // kevinliu.studio: the last hand's card kits that this hand does not hold give their decoded audio back (scripts/sync.mjs)\n  soundReady.then((S) => { if (!S || my !== gen) return; S.stop(undefined, 120); const hand = new Set([...match.team, ...match.rival]); for (const id of soundCards) if (!hand.has(id)) S.unload?.(`card:${id}`); soundCards = hand; for (const id of hand) S.load(`card:${id}`); });"],
    ["let Sound = null, shotSound = null;", "let Sound = null, shotSound = null, soundCards = new Set();"],
    // redesign A round 5: the speed tray's glyph is the cards' pace dial (r4/ex/icons, which shared/excard.js adds)
    [`sp.innerHTML = '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><use href="#bi-speed"/></svg>';`, `sp.innerHTML = '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-spd"/></svg>';`],
  ]),
  // (the Arena's map key and the deal's hidden pads are round 6's own code from battle pin 3bc364c1)
  // the card code is the wall's, served at /ex/ (the rounds' ../../../r4/ex/). A phone prints each card plain, as the
  // wall does (Kevin, 11-08, "Desktop-only frames"): a family's frame SVG layers held about 250 MB on an iPhone
  'public/battle/shared/excard.js': (t) => patch('excard.js', t, [
    ["const EX = new URL('../../../r4/ex/', document.currentScript.src).href;", "const EX = new URL('/ex/', document.currentScript.src).href;\n  const PLAIN = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4; // kevinliu.studio: frames on desktop only"],
    ['card: (f, opts, e) => resolve(M.card(', 'card: (f, opts, e) => resolve((PLAIN ? M.baseCard : M.card)('],
  ]),
  // (a board card's subject ladder, the kit's "mini" print sizes, is the rounds' own code from battle pin 223218dd)
  // the battle's media manifest: the two dropped captures give way to clean ones from the same project (the rounds'
  // gate notes and the Prototemplate loop's address are their own from battle pin c5c7a994: 0 gate lists, and the loop
  // points at media-moves/prototemplate/every-sentence.mp4)
  'public/battle/vendor/broadcast/media.js': (t) => patch('media.js', t, [
    ['"card":{"src":"media/elo/card-elo-hub.png","kind":"image","w":2880,"h":1800}', '"card":{"src":"media-moves/elo/blind-pair.webp","kind":"image","w":1920,"h":1080}'],
    ['"card":{"src":"media/turboslide/ts-hero-agents-repo.webp","kind":"image","w":2560,"h":1280}', '"card":{"src":"media/turboslide/ts-same-actions.webp","kind":"image","w":2564,"h":1178}'],
  ]),
  // round 5's rail (the mode pair, the speed key, the speaker, Log and Leave) fits down to 360 px; at 320 Leave ran 15 px
  // off the screen (next-release ship checks), so under 360 the keys and gaps tighten until it ends 8 px in
  'public/battle/shared/hud.css': (t) => patch('hud.css', t, [['  #app .rail-keys .seg .key { min-width: 0; }\n}\n', after(`/* kevinliu.studio: the rail at 320 px (scripts/sync.mjs) */
@media (max-width: 359px) {
  #app .rail-keys { gap: 3px; }
  #app .rail-keys .key { padding: 0 7px; }
  #app .speed .key { min-width: 38px; padding: 0 6px; }
  #app .key.snd { min-width: 34px; padding: 0 6px; }
}
`)],
    // round 6 on a short phone: the Switch, Send In and Kit sheets were capped under the rail (150 px at 320 x 568), so
    // their lower rows sat under the move console behind an inner scroll; they take the console's room, as the Tower
    // sheet already does. A tower tile's multiplier chip wraps inside its pill instead of running past the tile (14 to 29
    // px at 320); under 390 the tiles drop their number hints (aria-keyshortcuts stays) and under 360 the tower still
    // shrinks, so the chip fits whole. A keyboard-focused move keeps its ring while the mouse rests on another move
    ['#moves:has(.cmove:hover) .cmove:focus-visible:not(:hover) { outline-color: transparent; }', '#moves:has(.cmove:hover) .cmove:focus-visible:not(:hover):not([data-keyed]) { outline-color: transparent; }'],
    ['.pl-hpnum b { display: inline-block; min-width: 3ch; text-align: end; }\n', after(`/* kevinliu.studio: round 6's sheets and tower chips on a phone (scripts/sync.mjs) */
@media (max-width: 719px) and (max-height: 740px), (max-width: 359px) {
  #app .panel:not([data-kind="tower"]) { position: fixed; left: 8px; right: 8px; top: auto; bottom: 8px; max-height: min(78vh, calc(100vh - 80px), calc(100vh - var(--hud-rail-b, 36px) - 44px)); overflow-y: auto; overscroll-behavior: contain; }
}
#app .panel :is(.key.tw-tile, .key.tw-do) .hx { max-width: 100%; box-sizing: border-box; flex-wrap: wrap; white-space: normal; }
@media (max-width: 389px) {
  #app .panel .key.tw-tile { padding-left: 8px; }
  #app .panel .key.tw-tile kbd { display: none; }
}
@media (max-width: 359px) { #app .panel .key.tw-tile .tw-still { --h: 44px !important; } }
`)]]),
  // the battle's wordmark (a paragraph; the page's h1 is the site's own rules section, BattlePage.astro) leaves the layout
  // on phones but stays in the accessibility tree
  // a key's raise and colour change at once; only its press moves (transform), so no frame repaints a shadow
  // the result's title is an h2 here (the page has its own h1), so its two rules follow it. The Mat's
  // reduced-motion rule arrived from the round-5 merge with an unclosed selector list and no declarations, so the
  // browser dropped it and the Mat's rail, console, keys and slots kept their transitions under reduced motion; it is
  // the rule from before that merge again, less the retired .kit-chip
  'public/battle/mat/mat.css': (t) => patch('mat.css', everyOf('mat.css', t, '.result h1 {', '.result h2 {', 2), [
    ['  .mark { display: none; }', HIDE],
    [KEY_EASE, KEY_MOVE],
    ['  .rail, .console, .key, .slot-lift, .slot[data-dim], }', '  .rail, .console, .key, .slot-lift, .slot[data-dim], .result, #app[data-scene] .rail, #app[data-scene] .console, .slot[data-zone="finale"] :is(.chips, .tokens) { transition: none !important; }\n}'],
  ]),
  // at 320 px the Arena's team rail (two teams of pips and the turn) was 33 px wider than the rail, and the grid column
  // it shares with the keys grew with it, so Leave slid off screen: the column holds the rail's width, and the pips and
  // gaps tighten until the team rail fits
  'public/battle/arena/arena.css': (t) => patch('arena.css', everyOf('arena.css', everyOf('arena.css', t, '  .mark { display: none; }', HIDE, 2), '.result h1 {', '.result h2 {', 2), [
    ['/* ============================================================ reduced motion: every step a still */', before(NARROW_ARENA)],
    [KEY_EASE, KEY_MOVE],
  ]),
  // Local Search and Kevin Wiki moved to their own subdomains after the cards' pin (Kevin, 2026-11-13): the build, the
  // lens and the battle's card faces read their live link from here. Sandbox Arena's canonical is www.sandboxarena.dev,
  // and podium-ashy.vercel.app only redirects to hackprinceton-podium.vercel.app (2026-12-15). Drop this when the rounds
  // carry the new addresses
  'public/ex/fighters.js': (t) => patch('fighters.js', t, [
    ["    url: 'https://lsearch.dev/',", "    url: 'https://localsearch.kevinliu.studio/',"],
    ["    url: 'https://kevin-wiki.vercel.app',", "    url: 'https://wiki.kevinliu.studio/',"],
    ["    url: 'https://sandboxarena.vercel.app',", "    url: 'https://www.sandboxarena.dev',"],
    ["    url: 'https://podium-ashy.vercel.app',", "    url: 'https://hackprinceton-podium.vercel.app',"],
  ]),
  // the lens's Visit link gets its address when a card opens; a placeholder "#" would resolve against <base> to /ex/
  'public/ex/markup.js': (t) => patch('markup.js', t, [
    ['<a class="press visit" target="_blank" rel="noopener" href="#">', '<a class="press visit" target="_blank" rel="noopener">'],
    // aria-label on a div without a role is ignored: the rival's side is a group
    ['<div class="side rival" aria-label="Rival">', '<div class="side rival" role="group" aria-label="Rival">'],
    nolink(t),
    // no commit line at the foot of a card's record (Kevin 12-23); the card's face and its Markdown twin keep the hash
    ['${pin ? `<p class="pin">${pin}</p>` : \'\'}${[f.credit', '${[f.credit'],
    ["    const sha = pn ? `${f.id}@${pn.sha}${pn.date ? ', ' + pn.date : ''}` : '';\n", ''],
    ["    const pin = !pn ? '' : sourceOf(f) ? `<a href=\"${esc(sourceOf(f))}/commit/${esc(pn.sha)}\" target=\"_blank\" rel=\"noopener\">${t(sha)}</a>` : `<span>${t(sha)}</span>`;\n", ''],
    ['const pn = pinOf(f, face), what = whatOf(f, face);\n    // the card\'s own mark, the one', 'const what = whatOf(f, face);\n    // the card\'s own mark, the one'],
  ]),
  // (the phone tray's wrap, 8ea1bfb, is in the rounds' own ui.css from cards pin 8c77bd35: no patch here)
  // family K's rule under each power's name is set 4.9cqw down its row, and WebKit sets the row's first text line higher
  // than Chromium does, so in Safari the rule struck through that line (release 11-07 ship checks); the rule is left out.
  // (the trait, move and foot grid tracks that WebKit resolved against half the card are upstream from cards pin
  // 8f2836bd7, rounds 76d90bdef: no track on the face uses cq, vw, vh or rem, and the rounds' tools/test.mjs fails one)
  'public/ex/card.css': (t) => patch('card.css', t, [
    // one line for every title (Kevin, 11-02 and 12-22): the fit is taken from Katagami Sans' advances and the face now
    // prints in Katagami Round, where Claude of Tanks, Local Search and Princeton TD run past the slot by up to 0.3cqw of
    // the 3.2 it keeps before the health block, and broke in two. From 174 px every title has that room
    ['@container (width < 200px) { .card .name { max-width: 47.5cqw; } }', before('@container (width >= 174px) { .card .name { white-space: nowrap; } }\n')],
    ['background: linear-gradient(color-mix(in oklab, var(--k) 82%, transparent), color-mix(in oklab, var(--k) 82%, transparent)) 2.4cqw 4.9cqw / calc(100% - 4.8cqw) 0.3cqw no-repeat,\n    linear-gradient(', 'background: linear-gradient('],
    frost(t),
  ]),
  // public/sound/sound.js ships as the rounds made it: its six site patches (no fetch before an unlocked context, the
  // bfcache re-read, the battle's speaker key, real-time timers, the manifest-failure re-arm and unload(group)) are
  // upstream since sound pin 523151c7 (r4/sound SOUND.md 15). Its one site patch is redesign A's S8:
  'public/sound/sound.js': (t) => patch('sound.js', t, [
    // redesign A, S8: the press that unlocks keeps only the context, its resume and the silent buffer; the manifest and
    // the files start the frame after (a requestAnimationFrame, then a task), so the press's own frame paints first.
    // S.unlocked is set in the press, so its play() and a pending press resolve as before.
    ['  if (S.opts.first && !S.m) {', before('  // kevinliu.studio: the loading leaves the press\'s task (scripts/sync.mjs, redesign A S8)\n  requestAnimationFrame(() => setTimeout(() => {\n')],
    ["}).catch(() => { S.unlocked = false; if (!S.gesturesBound) { bindGestures(); S.gesturesBound = true; } }); // the next gesture asks again (the site's request)\n}", (f) => f.slice(0, -2) + '\n  }, 0));\n}'],
  ]),
  'public/ex/ui.css': (t) => patch('ui.css', t, [
    // the dock's two ends have the same padding and every well the same corner (Kevin, 12-22). 12 px on a wide screen and
    // 10 on a phone keep the first well's 10 px corner clear of the dock's 28 px one
    // (its width is its contents': centred by left: 50%, it was held to half the screen, which broke the ink count into
    // three lines and more on a tablet)
    ['padding: 5px 6px 5px 9px;', 'padding: 5px 12px; width: max-content; max-width: calc(100vw - 16px);'],
    [`/* the first well stands inside the pill's round end, concentric with it (round 6, Kevin 12-19: the leftmost picture was cut
   by the dock's curve, a 10 px corner 5 px in from a 28 px end): 9 px in, its outer corners 19 px, so its corner's circle
   (centre 28, 24 from the dock's corner) lies 1 px inside the end's (28, 32; r 28) and the picture's ring follows it */
.side.you .well:first-child { border-radius: 19px 10px 10px 19px; }
`, '/* just past the phone the longest languages need the room between */\n@media (min-width: 640px) and (max-width: 699px) { .dock { gap: 5px; padding-inline: 8px; } }\n'],
    ['align-items: center; gap: 4px; padding: 6px;', 'align-items: center; gap: 4px; padding: 6px 10px; width: auto; max-width: none;'],
    // the narrowest phones have no pixel to spare in the row
    ["  .rlogo { width: 18px; height: 18px; border-radius: 5px; }\n", before('  @media (max-width: 379px) { .dock { padding-inline: 6px; } }\n')],
    // and at 320 px the row left the ink count no width at all, so it printed over the wells beside it: on those phones
    // the wells are 6 px narrower and the rival's stack closer, which gives the count its room
    ["  .rival .well { box-shadow: var(--sink-s), -2px 0 4px oklch(32% 0.05 260 / 0.16); }\n", after('  @media (max-width: 379px) { .well { width: 32px; } .rival .well + .well { margin-left: -26px; } }\n')],
    [`  /* the phone's dock is a grid whose first well stands at its foot's round corner only: that corner 16 px, concentric
     enough to sit 3.5 px inside the dock's 28 px corner at 6 px in */
  .side.you .well:first-child { border-radius: 10px 10px 10px 16px; }
`, ''],
    // an empty dock stands where a filled one does: its left edge was freed when it was the narrower of the two, which now
    // sets it 8 px off centre and moves it at the first pick
    ["  .dock[data-size='compact'] { left: auto; }\n", ''],
  ]),
  'public/ex/gallery.js': (t) => patch('gallery.js', t, [
    // hovering or focusing a card on a desktop opens no line over the dock (Kevin, 12-22): the card already says it. A
    // phone keeps the line, which is part of its dock and follows the scroll
    ["const readout = $('.dock .readout'),", "const readout = fine.matches ? null : $('.dock .readout'),"],
    // live GitHub stars (src/scripts/stars.js): a card's record written before the live count came is dropped, so its next
    // lift writes it again with the live count; with no id (a translated wall's records arriving, i18n-room.ts recordsJs)
    // every record is dropped and an open lens's is written again in place
    ['  const sheets = {};\n', "  const sheets = {};\n  globalThis.__sheetDrop = (id) => { if (id) { delete sheets[id]; return; } for (const k in sheets) delete sheets[k]; if (I.id && recEl.dataset.id === I.id) { recEl.dataset.id = ''; writeSheet(I.id); } };\n"],
    // The wall sends a cue event at each input it sounds (the rounds' cue(), gallery.js and rituals.js); the site plays
    // them through the pinned player here, in the input's own task, with the options its manifest takes. One listener
    // instead of a patch per call site, so a change to the wall's code moves no anchor. Cues the pinned manifest does
    // not hold (rival.deal) stay silent.
    ["const BATTLE = new URL($('meta[name=\"battle\"]').content, document.baseURI).href;", after(SND + CUES + "\n  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('a, button'); if (b && !b.closest('.card, #pause, #sound, [data-mode-set], #play, #pack, .addbtn, .close')) snd('ui.tap'); });")],
    // only the Pause key's press saves the visitor's choice (setPaused below)
    ["cue('ui.toggle', pauseBtn); setPaused(pauseBtn.getAttribute('aria-pressed') !== 'true'); });", "cue('ui.toggle', pauseBtn); setPaused(pauseBtn.getAttribute('aria-pressed') !== 'true', true); });"],
    // the lens's address is the card's own page here (/cards/<id>), not a folder under the page's <base>
    ["if (push) { history.pushState({ card: id }, '', `cards/${id}/`); I.pushed = true; }", "if (push) { history.pushState({ card: id }, '', `/cards/${id}`); I.pushed = true; } retitle();"],
    ["history.replaceState({ card: id }, '', `cards/${id}/`);", "history.replaceState({ card: id }, '', `/cards/${id}`); retitle();"],
    ["else history.replaceState(null, '', document.baseURI.replace(location.origin, '') + location.search + location.hash);", "else { history.replaceState(null, '', '/' + location.search + location.hash); retitle(); }"],
    ["location.pathname.replace(/cards\\/[^/]+\\/$/, '')", "location.pathname.replace(/\\/cards\\/[^/]+$/, '/')"],
    // the bare P key played from anywhere on the page (WCAG 2.1.4); it plays while focus is in the dock, where the Play
    // button announces it (aria-keyshortcuts)
    ["(e.key === 'p' || e.key === 'P') && !e.target.closest('input, textarea')", "(e.key === 'p' || e.key === 'P') && e.target.closest && e.target.closest('.dock')"],
    // (a pack's "Rival" and "Pack" lines: the 12-10 wall batches one task's lines itself and deals the rival in the press,
    // so the say() queue and the deal hold this file used to patch are gone upstream)
    // the rival's wells hold copies hidden from assistive technology (copyOf), so each filled well names its card
    ["      w.classList.toggle('full', !!id);\n    });\n    const g = $('.gauge');", "      w.classList.toggle('full', !!id);\n      if (id) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', titleOf(id)); } else { w.removeAttribute('role'); w.removeAttribute('aria-label'); }\n    });\n    const g = $('.gauge');"],
    // the lens's arrow keys step to cards the wall has not scrolled to; the card that takes focus back comes into view
    ["      cards[id].el.focus({ preventScroll: true });\n    },\n  });", "      { const el = cards[id].el, r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }\n    },\n  });"],
    // reduced motion starts the page paused (Base.astro), and the boot call saved that as the visitor's own choice; only
    // the Pause key's press saves now
    ["  function setPaused(on) {", "  function setPaused(on, save) {"],
    ["    try { localStorage.setItem('ill-pause', on ? '1' : '0'); } catch (e) {}", "    if (save) try { localStorage.setItem('ill-pause', on ? '1' : '0'); } catch (e) {}"],
    // a lens that Forward reopened is on its own history entry too: leaving it steps back, as a pushed lens does, where
    // replaceState left two identical entries
    ["        if (I.pushed && history.state && history.state.card) history.back();", "        if (history.state && history.state.card) history.back();"],
    // the Machine view hides the lens (machine.css), so a card's history entry opens nothing there
    ["    if (id && cards[id]) openInspect(id, { push: false });", "    if (id && cards[id] && root.dataset.mode !== 'machine') openInspect(id, { push: false });"],
    // while the lens holds /cards/<id> the tab, the history entry and a bookmark carry that card page's own title
    // (Seo.astro: "<card> | Kevin Liu"); the wall's own title comes back when the address does
    ["  const titleOf = (id) => F[id].title;", after("\n  const TITLE0 = document.title;\n  const retitle = () => { const c = history.state && history.state.card; document.title = c && F[c] ? `${F[c].title} | ${TITLE0}` : TITLE0; };")],
    ["  addEventListener('popstate', (e) => {\n    const id = e.state && e.state.card;", "  addEventListener('popstate', (e) => {\n    retitle();\n    const id = e.state && e.state.card;"],
  ]),
  // (public/ex/rituals.js ships as the rounds made it: its pack and lens sounds are cue events, played above)
};

// Binary edits, the same contract for images: the Elo API captures end in a Lifecycle paragraph that names General
// Translation's email domain. Its heading and two lines (rows 760 to 830 of 900, white ground) are painted out; the
// battle's own crop of that capture (rows 463 to 747) is untouched.
const paintOut = (top, bottom) => async (buf) => {
  const img = sharp(buf), { width, height, format } = await img.metadata();
  if (width !== 1440 || height !== 900) throw new Error(`Elo capture is ${width}x${height}, expected 1440x900; recheck the painted rows`);
  const box = await sharp({ create: { width, height: bottom - top, channels: 3, background: '#ffffff' } }).png().toBuffer();
  const out = img.composite([{ input: box, top, left: 0 }]);
  return format === 'webp' ? out.webp({ lossless: true }).toBuffer() : out.png().toBuffer();
};
const BINARY = {
  'public/battle/r3/media/elo/llms-txt.png': paintOut(760, 830),
  'public/battle/r3/media-moves/elo/mcp-server.webp': paintOut(760, 830),
  // a card's picture drawn again for this site (scripts/art)
  ...Object.fromEntries(Object.keys(OWN).map((dest) => [dest, async () => ownArt(dest)])),
};

// ---------- the scan: scripts/rules.mjs, the same rules the release guard reads dist with ----------

// ---------- run: read, transform and scan everything first; write only when nothing failed ----------
const LOCK = path.join(REPO, 'sync.lock.json');
const prev = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, 'utf8')) : { stages: {} };
/** @type {{ rounds: string, head: string | null, pins: typeof PIN, synced: string | null, stages: Record<string, any> }} */
const lock = { rounds: ROUNDS_GIT, head: null, pins: PIN, synced: null, stages: {} };
const problems = [];
/** @type {[string, Buffer][]} */
const writes = [];
/** @type {string[]} */
const removes = [];
// every file a TRANSFORMS, PHONE or BINARY patch names must be one a rule ships (checked after the stages)
const PATCHED = new Set([...Object.keys(editions), ...Object.keys(TRANSFORMS), ...Object.keys(PHONE), ...Object.keys(BINARY)]);
const shipped = new Set();
// every shipped runtime script's text, read after the stages for imports of files no rule ships (scripts/lib/imports.mjs)
/** @type {Map<string, string>} */
const scripts = new Map();
let unpinned = 0;
for (const [stage, rules] of Object.entries(STAGES)) {
  const files = {};
  const pinned = blobsAt(PIN[stage], rules.map((r) => rel(ROUNDS, r.from)));
  if (!pinned) { problems.push(`${stage}: cannot read pinned commit ${PIN[stage]} in ${ROUNDS_GIT}`); continue; }
  for (const r of rules) {
    const where = `${stage}: ${rel(ROUNDS, r.from) || '.'} -> ${r.to}`;
    if (!fs.existsSync(r.from)) { problems.push(`${where}: missing source`); continue; }
    let picked;
    try { picked = r.files(walk(r.from).map((f) => rel(r.from, f))); } catch (e) { problems.push(`${where}: ${why(e)}`); continue; }
    if (!picked.length) { problems.push(`${where}: matched no files`); continue; }
    for (const f of picked) {
      const src = path.join(r.from, f), dest = `${r.to}/${f}`;
      if (files[dest]) continue; // two rules may pick the same file
      if (PATCHED.has(dest)) shipped.add(dest);
      let buf = fs.readFileSync(src);
      // the file as it was at the stage's pin. A file the pin does not have (the frame SVGs were generated and committed
      // only after 30e69931) cannot be checked against it, so it ships only as the last lock recorded it
      const at = pinned.get(rel(ROUNDS, src));
      if (at === undefined) unpinned++;
      else if (at !== blobSha(buf)) { problems.push(`${dest}: ${rel(ROUNDS, src)} differs from the ${stage} pin ${PIN[stage]}`); continue; }
      try {
        if (TRANSFORMS[dest]) buf = Buffer.from(TRANSFORMS[dest](buf.toString('utf8')));
        if (dest.endsWith('.svg')) buf = Buffer.from(fitMarks(dest, buf.toString('utf8')));
        if (PHONE[dest]) buf = Buffer.from(PHONE[dest](buf.toString('utf8')));
        if (editions[dest]) buf = Buffer.from(editions[dest](buf.toString('utf8')));
        if (BINARY[dest]) buf = await BINARY[dest](buf);
        // no transition in any sheet of the cards (scripts/lib/still.mjs), after the anchored patches read the rounds' text
        if (stage === 'cards' && dest.endsWith('.css')) buf = Buffer.from(still(buf.toString('utf8')).css);
      } catch (e) { problems.push(`${dest}: ${why(e)}`); continue; }
      for (const h of scanBuffer(dest, buf)) problems.push(`${dest}: ${h}`);
      if (isShippedScript(dest)) scripts.set(dest, buf.toString('utf8'));
      if (at === undefined && !ADMIT && prev.stages[stage]?.list?.[dest]?.sha256 !== sha(buf)) problems.push(`${dest}: ${rel(ROUNDS, src)} is not in the ${stage} pin ${PIN[stage]} and is ${prev.stages[stage]?.list?.[dest] ? 'not the bytes the lock records' : 'new'} (look at it, then --admit-unpinned)`);
      files[dest] = { src: rel(ROUNDS, src), sha256: sha(buf), bytes: buf.length };
      const abs = path.join(REPO, dest);
      if (!(fs.existsSync(abs) && sha(fs.readFileSync(abs)) === files[dest].sha256)) writes.push([abs, buf]);
    }
  }
  if (stage === 'cards') {
    for (const [dest, buf] of await projectAssets()) {
      if (files[dest]) throw Error('Site edition now in rounds: ' + dest);
      files[dest] = { src: 'scripts/projects/publish.js', sha256: sha(buf), bytes: buf.length };
      const abs = path.join(REPO, dest);
      if (!(fs.existsSync(abs) && sha(fs.readFileSync(abs)) === files[dest].sha256)) writes.push([abs, buf]);
    }
  }
  // a file this stage shipped last time and no longer ships leaves the repo; nothing the sync never wrote is touched
  for (const dest of Object.keys(prev.stages[stage]?.list ?? {})) {
    // only a plain path inside a synced folder is ever removed, whatever the previous lock says
    if (!safeKey(dest)) { problems.push(`${dest}: sync.lock.json lists a path outside the synced folders; restore the lock (git checkout sync.lock.json)`); continue; }
    if (!files[dest] && fs.existsSync(path.join(REPO, dest))) removes.push(path.join(REPO, dest));
  }
  lock.stages[stage] = { files: Object.keys(files).length, bytes: Object.values(files).reduce((a, f) => a + f.bytes, 0), list: files };
}
// a patch whose file no rule shipped was never applied: the round renamed or dropped the file, and the fix it carried
// (or the paint-out of a capture, which no text scan can see) would be lost without a word
for (const key of PATCHED) if (!shipped.has(key)) problems.push(`${key}: a TRANSFORMS, PHONE or BINARY patch names this file, but no rule shipped it (renamed or dropped in the rounds?)`);
// a shipped script that imports a file no rule shipped would fetch a 404 when it runs (battle 613e63644's engine-v2.js)
for (const p of unshippedImports(scripts, new Set(Object.values(lock.stages).flatMap((s) => Object.keys(s.list))))) problems.push(p);
// one battle engine: the battle pin was built from the cards pin's roster and words (the CARDS_COMMIT its engine
// records), and the cards pin's battle-roster.json from the battle pin's balance; scripts/battle-roster.test.mjs then
// checks the shipped numbers themselves, at every build
{
  const engine = path.join(ROUNDS, 'r4/play/vendor/engine.js');
  const built = fs.existsSync(engine) ? fs.readFileSync(engine, 'utf8').match(/CARDS_COMMIT\s*=\s*["']([0-9a-f]{40})["']/)?.[1] : undefined;
  if (!built) problems.push('battle: r4/play/vendor/engine.js records no CARDS_COMMIT; pin a battle built by r3/battle tools/build-data.mjs --cards');
  else {
    for (const [file, a, b] of [['r4/ex/copy/overrides.json', built, PIN.cards], ['r3/battle/engine/balance.overrides.json', PIN.battle, PIN.cards]]) {
      const x = blobsAt(a, [file])?.get(file), y = blobsAt(b, [file])?.get(file);
      if (!x || x !== y) problems.push(`${file}: ${a.slice(0, 9)} and ${b.slice(0, 9)} differ; build the battle and the cards from one roster and one balance`);
    }
    // the roster may gain what the battle never reads (a card's pictures) after the battle is built, so compare the
    // battle's form of it: the cards pin's battle-roster.json must be what the battle's roster and balance make
    const at = (c, f) => { try { return JSON.parse(execFileSync('git', ['-C', ROUNDS_GIT, 'show', `${c}:./${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 })); } catch { return null; } };
    const { battleOf } = await import(path.join(ROUNDS, 'r4/ex/roster/tools/build-battle.mjs'));
    const roster = at(built, 'r4/ex/roster/roster.json'), balance = at(PIN.battle, 'r3/battle/engine/balance.overrides.json'), printed = at(PIN.cards, 'r4/ex/roster/battle-roster.json');
    const plays = roster && balance ? battleOf(roster, balance) : null;
    if (!plays || !printed || JSON.stringify([plays.RULES, plays.FIGHTERS]) !== JSON.stringify([printed.RULES, printed.FIGHTERS])) problems.push(`r4/ex/roster/battle-roster.json at ${PIN.cards.slice(0, 9)} is not the battle's form of ${built.slice(0, 9)}'s roster with ${PIN.battle.slice(0, 9)}'s balance; build the battle and the cards from one roster and one balance`);
  }
}
// the rounds' commits: one per stage, every tracked file checked against it above
lock.head =[...new Set(Object.values(PIN))].join(' + ');
for (const [stage, s] of Object.entries(lock.stages)) console.log(`${stage}: ${s.files} files, ${(s.bytes / 1e6).toFixed(1)} MB, pinned at ${PIN[stage]}`);
if (unpinned) console.log(`${unpinned} shipped files are not in their pinned commit; each ships only as the lock records it${ADMIT ? ' (--admit-unpinned: new bytes admitted)' : ''}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s); nothing was written. Fix them at the source or by a transform:`);
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
  process.exit(1);
}
if (CHECK) {
  console.log(writes.length || removes.length ? `stale: ${writes.length} changed, ${removes.length} to remove (run pnpm sync)` : 'in sync');
  for (const [abs] of writes) console.log(`  changed ${path.relative(REPO, abs)}`);
  for (const abs of removes) console.log(`  remove  ${path.relative(REPO, abs)}`);
  process.exit(writes.length || removes.length ? 1 : 0);
}
for (const [abs, buf] of writes) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(`${abs}.tmp`, buf); fs.renameSync(`${abs}.tmp`, abs); }
for (const abs of removes) fs.rmSync(abs);
// the lock changes only when the shipped files or the rounds' commit do, so a no-op rerun leaves no diff
const same = JSON.stringify(prev.stages) === JSON.stringify(lock.stages) && prev.head === lock.head && JSON.stringify(prev.pins) === JSON.stringify(lock.pins);
if (!same) { lock.synced = new Date().toISOString(); fs.writeFileSync(`${LOCK}.tmp`, JSON.stringify(lock, null, 1) + '\n'); fs.renameSync(`${LOCK}.tmp`, LOCK); }
console.log(`synced from ${lock.head ?? 'a folder without git'}: ${writes.length} written, ${removes.length} removed${same ? ', lock unchanged' : ''}`);

// path -> git blob id of every file under `dirs` at `commit`, or null when the rounds' checkout cannot answer
function blobsAt(commit, dirs) {
  try {
    const prefix = execFileSync('git', ['-C', ROUNDS_GIT, 'rev-parse', '--show-prefix'], { encoding: 'utf8' }).trim();
    const out = execFileSync('git', ['-C', ROUNDS_GIT, 'ls-tree', '-r', '-z', '--full-tree', commit, '--', ...dirs.map((d) => prefix + d)], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const m = new Map();
    for (const line of out.split('\0').filter(Boolean)) { const [meta, f] = line.split('\t'); m.set(f.slice(prefix.length), meta.split(' ')[2]); }
    return m;
  } catch { return null; }
}
function blobSha(buf) { return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex'); }
