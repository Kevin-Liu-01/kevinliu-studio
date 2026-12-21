// The battle page: r4/play's one page for Mat and Arena (vendor/battle/mat/index.html, synced), split into its head
// and body so the site can add its own metadata. It is served at /battle and /battle/arena with <base> set to the
// folder it was written for, so every relative path in it resolves as authored. The globals that the page computed
// from its own address in the rounds point at this site's copies instead: the card code at /ex/, scene media at
// /battle/r3/, card pictures at /battle/gallery/. The rewrite is a pure function of the page's text
// (`splitBattlePage`), so scripts/battle-page.test.mjs runs it over a later battle pin's page before that pin moves.
import fs from 'node:fs';
import { transformSync } from 'esbuild';
import path from 'node:path';
import { versioned } from './assets.ts';
import { nth } from './checked.ts';

export type Mode = 'mat' | 'arena';
type Versioned = (file: string) => string;

function swap(text: string, pairs: [string | RegExp, string][]) {
  for (const [find, to] of pairs) {
    const n = typeof find === 'string' ? text.split(find).length - 1 : (text.match(new RegExp(find, find.flags.includes('g') ? find.flags : find.flags + 'g')) ?? []).length;
    if (n !== 1) throw new Error(`battle page: expected one ${String(find).slice(0, 80)}, found ${n}`);
    text = text.replace(find, to);
  }
  return text;
}
// the same text wherever it occurs, at least once
function swapEvery(text: string, find: string, to: string) {
  const n = text.split(find).length - 1;
  if (n < 1) throw new Error(`battle page: expected ${find.slice(0, 80)} at least once, found 0`);
  return text.split(find).join(to);
}

// the page's own classic and module scripts at the foot of the body, loaded by their content address
const BODY_OWN = ['shared/excard.js', 'vendor/cards/art.js', 'vendor/cards/card-env.gen.js', 'vendor/cards/card-sprite.gen.js', 'vendor/broadcast/media.js', 'vendor/broadcast/kit.js', 'shared/battle.js'];
// a modulepreload the head names itself, in any form other than `<link rel="modulepreload" href="../...">`, which the
// rewrite below reads, would keep a relative or wrong address
const PRELOAD_TAG = /<link\b[^>]*\brel=["']?modulepreload\b[^>]*>/g;
const PRELOAD_OWN = /<link rel="modulepreload" href="\.\.\/([^"]+)">/g;

export function splitBattlePage(src: string, v: Versioned = versioned) {
  // the page's own sheets and scripts by their content address, so a second visit reuses them without asking (vercel.json)
  const own = (attr: 'href' | 'src', file: string): [string, string] => [`${attr}="../${file}"`, `${attr}="${v(`/battle/${file}`)}"`];
  // the card code is the wall's (round 5 prints the home page's card, r4/play shared/excard.js), served at /ex/
  const ex = (attr: 'href' | 'src', file: string): [string, string] => [`${attr}="../../../r4/ex/${file}"`, `${attr}="${v(`/ex/${file}`)}"`];

  let head = swap(src.slice(src.indexOf('<head>') + 6, src.indexOf('</head>')), [
    [/<title>[^<]*<\/title>\n?/, ''],
    [/<meta name="description"[^>]*>\n?/, ''],
    [/<meta name="viewport"[^>]*>\n?/, ''],
    [/<meta charset="utf-8">\n?/, ''],
    ['<meta name="gallery" content="../../../r3/cards/">', '<meta name="gallery" content="/battle/gallery/">'],
    ["new URL('../../../r3/battle/', location.href).href", "new URL('/battle/r3/', location.href).href"],
    ["new URL('../../../r4/ex/', location.href).href", "new URL('/ex/', location.href).href"],
    ex('href', 'card.css'),
    own('src', 'shared/pace.js'),
    ...(['shared/room.css', 'vendor/broadcast/stage.css', 'shared/battle.css', 'shared/hud.css'] as const).map((f) => own('href', f)),
  ]);
  // every head script that reads the mode from the folder (the stylesheet's; from battle 613e63644 also the preload's)
  // must read it at /battle/arena, which has no trailing slash here
  head = swapEvery(head, '/\\/arena\\//.test(location.pathname)', '/\\/arena(\\/|$)/.test(location.pathname)');
  // the head's own module preloads (from battle 613e63644): a script the body loads by its content address is preloaded
  // at that address, or the browser fetches it twice; every other module at the plain address its import resolves to
  const tags = (head.match(PRELOAD_TAG) ?? []).length;
  let read = 0;
  head = head.replace(PRELOAD_OWN, (_, file: string) => {
    read++;
    return `<link rel="modulepreload" href="${BODY_OWN.includes(file) ? v(`/battle/${file}`) : `/battle/${file}`}">`;
  });
  if (read !== tags) throw new Error(`battle page: the head names ${tags} modulepreloads, ${read} written as <link rel="modulepreload" href="../..."> (src/lib/battle.ts reads only that form)`);
  preloadScript(head); // its shape is checked now, so a changed preload script fails the build here

  const body = swap(src.slice(src.indexOf('<body>') + 6, src.indexOf('</body>')), [
    ['<a class="key" id="leave" href="../../../r3/cards/index.html">Leave</a>', '<a class="key" id="leave" href="/">Leave</a>'],
    ...['fighters.js', 'media.gen.js', 'face.gen.js', 'design/card.js', 'design/plan.gen.js', 'markup.js'].map((f) => ex('src', f)),
    ...BODY_OWN.map((f) => own('src', f)),
  ]);
  const htmlAttrs = src.match(/<html([^>]*)>/)?.[1] ?? '';
  return { head, body, htmlAttrs };
}

// ---------- the head's preload script (battle 613e63644) ----------
// From 613e63644 the head fetches the battle's code before its stylesheets: the layout's board with its static imports,
// and each card's Broadcast chunks for the hand in the address, from a chunk map the rounds write (tools/chunk-map.mjs).
// It names them relative to the page's folder; under <base href="/battle/<mode>/"> they resolve to /battle/<mode>/ and
// /battle/vendor/broadcast/, which the sync ships. The site leaves the script as written and checks its three address
// forms and both maps here, so a round that changes them stops the build instead of preloading a 404.
const CHUNK_MAP = /\/\* chunk-map:begin \(tools\/chunk-map\.mjs\) \*\/ var chunks = (\{.*?\}); \/\* chunk-map:end \*\//;
const CODE_MAP = /var code = (\{[^;]*?\})\[mode\];/;
const FORMS = ["'../' + mode + '/' + f + '.js'", "'../vendor/broadcast/' + f", "'../' + mode + '/' + mode + '.css'"];

type PreloadScript = { code: Record<Mode, string[]>; chunks: Record<string, string[]> };
const isList = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string' && /^[\w./-]+$/.test(s) && !s.includes('..'));

/** The preload script's maps, or null for a page without one (battle pins before 613e63644). */
export function preloadScript(head: string): PreloadScript | null {
  if (!head.includes('chunk-map:begin')) return null;
  const c = CHUNK_MAP.exec(head), k = CODE_MAP.exec(head);
  if (!c || !k) throw new Error('battle page: the preload script changed shape (its chunk map or code map); re-check src/lib/battle.ts');
  for (const f of FORMS) if (!head.includes(f)) throw new Error(`battle page: the preload script no longer builds its addresses as ${f}; re-check src/lib/battle.ts`);
  const code: unknown = JSON.parse(nth(k, 1).replace(/'/g, '"').replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":'));
  const chunks: unknown = JSON.parse(nth(c, 1));
  const rec = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
  if (!rec(code) || !isList(code.mat) || !isList(code.arena)) throw new Error('battle page: the preload script\'s code map is not { mat: [...], arena: [...] }');
  if (!rec(chunks) || !Object.values(chunks).every(isList)) throw new Error('battle page: the preload script\'s chunk map is not { id: [files] }');
  return { code: { mat: code.mat, arena: code.arena }, chunks: chunks as Record<string, string[]> };
}

// an address in the page, as served under its <base>
const at = (mode: Mode, href: string) => new URL(href, `https://kevinliu.studio/battle/${mode}/`).pathname;

/** The modules the page's head preloads itself on the route of `mode`: its static links and its layout's code. */
export function pagePreloads(head: string, mode: Mode) {
  const out = new Set<string>();
  for (const m of head.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)) out.add(at(mode, nth(m, 1)));
  const s = preloadScript(head);
  if (s) for (const f of s.code[mode]) out.add(at(mode, `../${mode}/${f}.js`));
  return out;
}

/** Every file the head can preload on either route for any hand, as served (/battle/...). */
export function preloadTargets(head: string) {
  const out = new Set<string>();
  for (const mode of ['mat', 'arena'] as const) {
    for (const f of pagePreloads(head, mode)) out.add(f);
    out.add(at(mode, `../${mode}/${mode}.css`));
  }
  for (const files of Object.values(preloadScript(head)?.chunks ?? {})) for (const f of files) out.add(at('mat', `../vendor/broadcast/${f}`));
  return [...out].sort();
}

/** The head's preloads that name no file (`exists` takes a served path such as /battle/shared/fx.js). */
export const missingPreloads = (head: string, exists: (file: string) => boolean) => preloadTargets(head).filter((f) => !exists(f));

// ---------- the module graph ----------
// The battle's ES modules, walked from the files at build: battle.js's static imports, and the mode's board graph (which
// battle.js imports dynamically once it starts). Without a hint the browser met them as a 3 to 4 level waterfall, and
// only after the twelve classic scripts at the foot of the body had run; a modulepreload per module starts every one
// with the page. Each href is the exact address its import resolves to (unversioned, as the modules name each other),
// so the browser reuses the preload. Dynamic imports (the other mode, the sound player) are left to load when asked.
const IMPORT = /\bimport\s*(?:[\w*{}\s,$]*?\bfrom\s*)?['"](\.{1,2}\/[^'"]+\.js)['"]/g;
/** `read` takes a path inside the battle folder (shared/battle.js) and returns its text. */
export function graphOf(read: (file: string) => string, entry: string, seen = new Set<string>()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const m of read(entry).matchAll(IMPORT)) {
    const next = path.posix.normalize(path.posix.join(path.posix.dirname(entry), nth(m, 1)));
    if (next.startsWith('..')) continue; // outside the battle (the sound player is imported dynamically anyway)
    graphOf(read, next, seen);
  }
  return seen;
}

/** The modules the site preloads beside the page's own: the graph the page does not already name (none, when it names it all). */
export function sitePreloads(head: string, mode: Mode, read: (file: string) => string) {
  const shared = [...graphOf(read, 'shared/battle.js')].filter((f) => f !== 'shared/battle.js');
  const page = pagePreloads(head, mode);
  return [...new Set([...shared, ...graphOf(read, `${mode}/board.js`)])].map((f) => `/battle/${f}`).filter((f) => !page.has(f));
}

// ---------- this build ----------
const PUBLIC = path.join(process.cwd(), 'public');
export const battlePage = splitBattlePage(fs.readFileSync(path.join(process.cwd(), 'vendor/battle/mat/index.html'), 'utf8'));
{
  const missing = missingPreloads(battlePage.head, (f) => fs.existsSync(path.join(PUBLIC, f)));
  if (missing.length) throw new Error(`battle page: the head preloads files the sync did not ship: ${missing.slice(0, 5).join(', ')}`);
}
const readBattle = (file: string) => fs.readFileSync(path.join(PUBLIC, 'battle', file), 'utf8');
const preloads = { mat: sitePreloads(battlePage.head, 'mat', readBattle), arena: sitePreloads(battlePage.head, 'arena', readBattle) };
export const modulePreloads = (mode: Mode) => preloads[mode];

// ---------- the head as the page prints it ----------
// battle-026's head (0f8fdc91) carries its scripts' and styles' notes as comments, which every visitor downloaded: on the
// translated battle pages they were 1.7 KB of the 12 KB budget. The checks above read the head as written (the preload
// script by its chunk-map comments), so only the printed copy is minified, with scripts/minify-dist.mjs's settings:
// whitespace and syntax minified, names kept, no lowering. JSON and importmap blocks are left as they are.
const INLINE = /<(script|style)((?:\s[^>]*)?)>([\s\S]*?)<\/\1>/g;
export function minifyInline(html: string) {
  return html.replace(INLINE, (tag, name: string, attrs: string, code: string) => {
    if (!code.trim() || /\ssrc=/.test(attrs) || /type="(?!module")[^"]*"/.test(attrs)) return tag;
    const out = transformSync(code, name === 'style'
      ? { loader: 'css', minifyWhitespace: true, charset: 'utf8', legalComments: 'inline' }
      : { loader: 'js', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, treeShaking: false, target: 'esnext', charset: 'utf8', legalComments: 'inline' }).code.trim();
    return `<${name}${attrs}>${out}</${name}>`;
  });
}
// and its HTML notes (<!-- ... -->) are dropped from the printed copy too
export const battleHead = minifyInline(battlePage.head).replace(/<!--[\s\S]*?-->\n?/g, '');
