// The card system at build time. The rounds' own modules print every card (markup.js), so the static HTML is the
// settled first paint and the gallery script only wakes it. This mirrors r4/ex build.mjs's env; the files come from
// `pnpm sync` (public/ex is served, vendor/ex is build-only).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { CLOSED as CLOSED_IDS } from './closed-repos.mjs';
import { inkOnly } from './ink.mjs';
import { redate } from './stars.mjs';
import STARS from './stars.gen.mjs';
import { nth, entry } from './checked.ts';

const ROOT = process.cwd();
const EX = path.join(ROOT, 'public/ex');
const VX = path.join(ROOT, 'vendor/ex');
// The rounds write classic scripts that also export through CommonJS. This repo is ESM ("type": "module"), so each
// file runs in its own CommonJS sandbox with a require that resolves beside it.
const loaded = new Map<string, any>();
function require(file: string): any {
  if (loaded.has(file)) return loaded.get(file);
  const module: any = { exports: {} };
  const g: any = {};
  const ctx: any = { module, exports: module.exports, globalThis: g, console, require: (p: string) => require(path.resolve(path.dirname(file), p)) };
  g.globalThis = g;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  const out = Object.keys(module.exports).length ? module.exports : g;
  loaded.set(file, out);
  return out;
}

export type Fact = { value: number | string; unit?: string; receipt: string };
export type Move = { name: string; power?: number; text?: string; feature?: string; receipt: string; [k: string]: unknown };
export type Fighter = {
  id: string;
  title: string;
  year: number;
  disciplines: string[];
  stats: { hp: number; atk: number; def: number; spd: number };
  total: number;
  cost: number;
  trait?: { name: string; rule: string; receipt: string };
  moves: Move[];
  facts: Record<string, Fact>;
  url?: string;
  repo?: string;
  what?: string;
  credit?: string;
  pinned?: { sha: string; date: string };
  special?: unknown;
};

// The record this site reads from the rounds' fighters.js, checked as it loads: a field the rounds rename or drop stops
// the build here and names the card, instead of printing an empty fact, an undefined year or a missing receipt.
function checkRecords(fs: Fighter[]) {
  const bad: string[] = [];
  const need = (f: Fighter, ok: unknown, what: string) => { if (!ok) bad.push(`${f?.id ?? '?'}: ${what}`); };
  const str = (x: unknown) => typeof x === 'string' && x.length > 0;
  const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
  for (const f of fs) {
    need(f, str(f.id) && /^[a-z0-9-]+$/.test(f.id), 'id');
    need(f, str(f.title), 'title');
    need(f, num(f.year), 'year');
    need(f, num(f.cost) && num(f.total), 'cost and total');
    need(f, Array.isArray(f.disciplines) && f.disciplines.length > 0 && f.disciplines.every(str), 'disciplines');
    need(f, f.stats && ['hp', 'atk', 'def', 'spd'].every((k) => num((f.stats as Record<string, unknown>)[k])), 'stats hp, atk, def, spd');
    need(f, Array.isArray(f.moves) && f.moves.length > 0 && f.moves.every((m) => str(m.name) && str(m.receipt)), 'moves with a name and a receipt');
    need(f, f.facts && Object.values(f.facts).every((x) => (str(x.value) || num(x.value)) && str(x.receipt)), 'facts with a value and a receipt');
    need(f, !f.trait || (str(f.trait.name) && str(f.trait.rule)), 'trait name and rule');
    need(f, !f.pinned || (str(f.pinned.sha) && str(f.pinned.date)), 'pinned sha and date');
    need(f, f.what === undefined || typeof f.what === 'string', 'what');
  }
  if (bad.length) throw new Error(`fighters.js no longer matches the card record this site reads (src/lib/cards.ts):\n  ${bad.join('\n  ')}`);
  return fs;
}

const { RULES, FIGHTERS } = require(path.join(EX, 'fighters.js')) as { RULES: any; FIGHTERS: Fighter[] };
// A card's reach (its GitHub stars) is the build's own count (scripts/stars.mjs, src/lib/stars.mjs), with the day it was
// read in its receipt: the card page, the lens's sheets, the twins and llms.txt print it, and src/scripts/stars.js puts
// the live count over it after the page paints. The battle's ATK rank and deck cost stay the rounds' dated snapshot
// (stats and cost, untouched here), so live stars never move a team's cost.
for (const f of FIGHTERS) {
  const r = f.facts?.reach, s = STARS.stars[f.id as keyof typeof STARS.stars] as [number, string] | undefined;
  if (r && s) f.facts.reach = { ...r, value: s[0], receipt: redate(r.receipt, s[1]) };
}
const { RECIPES } = require(path.join(EX, 'grounds/recipes.js'));
const ART = require(path.join(EX, 'art.js'));
export const M = require(path.join(EX, 'markup.js'));
const FACE = require(path.join(EX, 'face.gen.js')).FACE;
const MEDIA = (require(path.join(EX, 'media.gen.js')).MEDIA || {}).media || {};
const BANDS = JSON.parse(fs.readFileSync(path.join(VX, 'bands.json'), 'utf8')).cards ?? {};
const WALL = await import(/* @vite-ignore */ path.join(VX, 'tools/wall-rule.mjs'));

// VP8X / VP8 / VP8L header: width and height of a webp the card prints
const webpSize = (rel: string) => {
  const b = fs.readFileSync(path.join(EX, rel));
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};

// The poster ladder (r4/ex tools/posters.cjs): each poster's half beside it, recorded in posters.json (synced to
// vendor/ex, build-only). markup.js prints a poster's srcset by width when its card is printed with sizes and
// env.posters names a half for it.
const POSTERS = JSON.parse(fs.readFileSync(path.join(VX, 'posters/posters.json'), 'utf8'));
// Each card's loading state (r4/ex tools/previews.py): its art window and poster baked small, which markup.js prints as
// the card's .pv and the head's ARRIVE script (M.ARRIVE, inlined by every page that prints cards) shows until the
// card's pictures are decoded.
const PREVIEWS = JSON.parse(fs.readFileSync(path.join(VX, 'posters/previews.json'), 'utf8'));
// The rim bake (r4/ex tools/bake-rims.mjs): design/card.js prints a card's rim at rest from the atlas when the record was
// struck from that card's exact rim
const BAKE = JSON.parse(fs.readFileSync(path.join(EX, 'design/bake/rims.json'), 'utf8'));
// The set's own atlas is named once per page, as rounds' build.mjs BAKE_RULE does: design/card.js prints its urls inline
// only on a card with its own atlas, so a room page without this rule paints no baked rim at all (12-21: the wall's
// default frames went blank when every rim folded into the shared atlas). Relative under the room's <base href="/ex/">.
export const bakeRule: string = `.rim[data-bake]{${require(path.join(EX, 'design/card.js')).bakeVars(BAKE)}}`;
export const env = { recipes: RECIPES, bands: BANDS, media: MEDIA, art: ART, size: webpSize, face: FACE, order: FIGHTERS.map((f) => f.id), set: FIGHTERS.length, posters: POSTERS, previews: PREVIEWS, bake: BAKE };
// A card page draws its card up to 440 px wide and has no gallery.js to keep `sizes` at the drawn width, so a
// caller may ask for the whole posters only (opts.ladder === false).
const NO_LADDER = { ...env, posters: { half: {} } };
export const fighters = checkRecords(FIGHTERS);
export const rules = RULES;
export const byId = Object.fromEntries(FIGHTERS.map((f) => [f.id, f]));
// a list of card ids the site keeps by hand (a schema type, /about's order, a share image's fan): the build stops when
// one names no card, so a card the rounds rename or drop never quietly loses its entry
export function cardIds<T extends readonly string[]>(ids: T, where: string): T {
  const gone = ids.filter((id) => !byId[id]);
  if (gone.length) throw new Error(`${where}: no card ${gone.map((id) => `"${id}"`).join(', ')}`);
  return ids;
}
export const byCard = <V>(o: Record<string, V>, where: string) => (cardIds(Object.keys(o), where), o);
export const GALLERY_SIZES = WALL.sizes();
export const wallCss: string = WALL.css();
export const masks = ART.masks();

const framedCard = (f: Fighter, opts: Record<string, unknown> = {}, e: typeof env = env) => M.card(f, { sizes: GALLERY_SIZES, ...opts }, e) as string;
// Every screen prints the framed card, its family and its own border (Kevin, 12-01: "add borders"). At rest its rim is
// the rounds' rim bake (design/bake/rims.json, env.bake): each strip one box showing its slice of one atlas for the
// set, with no mask, no filter and no layer, so a phone's wall card stays one raster (the 11-08 "desktop-only frames"
// held a plain print on phones because the SVG frames' layers took about 250 MB there). gallery.js swaps a desktop card
// drawn wider than the bake back to its SVG frame; a touch wall card keeps the bake.
export const card = (f: Fighter, opts: Record<string, unknown> = {}) => {
  const { ladder = true, ...o } = opts;
  const e = ladder ? env : NO_LADDER;
  // the card's print (its poster) names its card, for image search; the other pictures (subject, cast, logo beside the
  // printed name, effects) stay decorative. A wall card is a button named by its aria-label and a card page's stand is
  // hidden from assistive technology, so no screen reader reads the name twice
  return framedCard(f, o, e).replace(/(<img class="poster" [^>]*?) alt=""/, (_m: string, x: string) => `${x} alt="${f.title.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`);
};
// the lens's record; a card the battle holds prints the battle's still of each move (rounds design/move-thumbs)
export const sheet = (f: Fighter) => M.sheet(f, MEDIA, { stills: !battleRoster || f.id in battleRoster.cost }) as string;

// The text a card says about itself, for page copy, meta descriptions and twins: the face's own "what" line.
export const whatOf = (f: Fighter): string => String(f.what ?? '').trim();
export const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
export const moveLine = (mv: Move) => plain(M.moveText(mv));
const FACT: Record<string, string> = { hp: 'build', atk: 'reach', def: 'proof', spd: 'pace' };
export const factLines = (f: Fighter) => M.factOrder(f).map(([k]: [string]) => {
  const key = FACT[k];
  const fact = key === undefined ? undefined : f.facts[key];
  return key !== undefined && fact ? { key, stat: k, value: String(M.num(fact.value)), unit: String(M.unitOf(fact.value, fact.unit) ?? ''), receipt: fact.receipt } : null;
}).filter(Boolean) as { key: string; stat: string; value: string; unit: string; receipt: string }[];

// The logo a card prints in its top-left tile (media.gen.js), its address from the site root, and whether it is drawn
// in dark ink alone (lib/ink.ts); null when the card has none
export type Logo = { src: string; ground?: string; fill: boolean; ink: boolean };
export const logoOf = (f: Fighter): Logo | null => {
  const l = MEDIA[f.id]?.logo;
  if (!l?.src) return null;
  const ink = !l.ground && l.src.endsWith('.svg') && inkOnly(fs.readFileSync(path.join(EX, l.src), 'utf8'));
  return { src: `/ex/${l.src}`, ground: l.ground, fill: !!l.fill, ink };
};

// A card as a poster where the card itself is too large (a card page's related cards and pager, the /cards grid): its
// half-size AVIF where the build has one, else its full poster
export const posterOf = (id: string): string => (fs.existsSync(path.join(EX, 'posters', `${id}@0.5x.avif`)) ? `/ex/posters/${id}@0.5x.avif` : `/ex/posters/${id}.webp`);

// A mini of a card for the places too small for the card itself (a card page's related cards and pager, the /cards
// grid; after direction B's studio): its poster ground with its subject's smallest cut standing where the card prints
// it. The box is the subject's place on the art window (media.gen.js pop.box), the window 63 of the card's 88 high.
type Pop = { box: [number, number, number, number]; src: string; cuts?: [number, string, number][] };
export function miniHtml(f: Fighter): string {
  const p = (MEDIA[f.id] as { pop?: Pop } | undefined)?.pop;
  const sub = p ? `<img class="ms" src="/ex/${p.cuts?.[0]?.[1] ?? p.src}" alt="" loading="lazy" decoding="async" draggable="false" style="left:${(p.box[0] * 100).toFixed(1)}%;top:${(((p.box[1] * 63) / 88) * 100).toFixed(1)}%;width:${((p.box[2] - p.box[0]) * 100).toFixed(1)}%">` : '';
  // the poster is a lazy picture, not a background: a background is never lazy, so a card page's related and pager
  // posters, screens below, loaded beside the stand's pictures (iPhone 15 Pro pager 138 ms against the speed pass's 63;
  // redesign A fix 1, speed-1-7), and /cards fetched all 26 with the page
  return `<span class="mini"><img class="mp" src="${posterOf(f.id)}" alt="" loading="lazy" decoding="async" draggable="false">${sub}</span>`;
}

// The card page's one primary key on the card's own colour: its energy where black or white ink reads at 7:1 on it,
// else its deep colour, with the ink that reads best (WCAG relative luminance)
const lum = (hex: string) => {
  const n = hex.replace('#', '');
  const c = (n.length === 3 ? n.split('').map((x) => x + x).join('') : n).match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const [r = 0, g = 0, b = 0] = c;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
export function primaryOf(hue: Record<string, string>): { bg: string; ink: string } {
  for (const bg of [hue.energy, hue.deep, '#1a1714'].filter((x): x is string => /^#[0-9a-f]{3,6}$/i.test(x ?? ''))) {
    const L = lum(bg), w = ratio(L, 1), k = ratio(L, lum('#111111'));
    if (Math.max(w, k) >= 7) return { bg, ink: w >= k ? '#ffffff' : '#111111' };
  }
  return { bg: '#1a1714', ink: '#ffffff' };
}

// The card's own colours, for the page around it (face.gen.js: energy, deep, panel, glint, ink)
export const hueOf = (f: Fighter): Record<string, string> => (FACE?.[f.id]?.hue ?? {}) as Record<string, string>;

// The cards the battle holds, with its costs and budget, as gallery.js reads them from <meta name="battle-roster">: the
// engine's roster (vendor/battle/vendor/engine.js, bundled from r3/battle with the kit, build-only)
export const battleRoster = await (async () => {
  const file = path.join(ROOT, 'vendor/battle/vendor/engine.js');
  if (!fs.existsSync(file)) return null;
  const b = await import(/* @vite-ignore */ file) as { RULES: any; FIGHTERS: (Fighter & { moves: (Move & { id: string })[] })[] };
  return {
    budget: b.RULES.team.budget as number,
    cost: Object.fromEntries(b.FIGHTERS.map((f) => [f.id, f.cost])) as Record<string, number>,
    // each fielded card's engine move ids by the move's name: the key of its scene, sound cue and preview files
    moves: Object.fromEntries(b.FIGHTERS.map((f) => [f.id, Object.fromEntries(f.moves.map((m) => [m.name.toLowerCase(), m.id]))])) as Record<string, Record<string, string>>,
  };
})();

// The round page's own head (vendor/ex/index.html, the sync keeps it): the sheets and scripts a wall loads, in order. A
// sheet marked data-card-style-sheet is a card style's (Breakout), which styles/breakout/switch.js finds and never adds twice.
const HEAD = fs.readFileSync(path.join(VX, 'index.html'), 'utf8');
export const roundSheets = [...HEAD.matchAll(/<link rel="stylesheet" href="([^"]+)"( data-card-style-sheet)?>/g)].map((m) => ({ href: nth(m, 1), style: !!m[2] }));
// The frame printings' markup (design/frames.gen.js, frames.js, 70 KB) runs only from the lens's frame row, which reads
// each card's frame names from design/frame-names.gen.js and fetches the two on its first use (gallery.js loadFrames,
// Kevin 12-20), so no page loads them up front; the names too, fetched at idle and with the first lens (gallery.js
// loadNames, Kevin 12-21: every card has three frames or more), a translated wall's from /<code>/frame-names.js
const UNUSED = new Set(['design/frames.gen.js', 'frames.js', 'design/frame-names.gen.js']);
export const roundScripts = [...HEAD.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map((m) => nth(m, 1)).filter((f) => !UNUSED.has(f));

// The page head's piece the card needs: the neumorphic tokens (the face is public/fonts/katagami-round-site.woff2, Base.astro)
export const neuTokens = fs.readFileSync(path.join(VX, 'vendor/neu-tokens.css'), 'utf8').replace(/^\/\*.*\*\/\n/, '');

// The icon sprite build.mjs inlines at the foot of each page (icons.svg plus the card's own symbols), less the battle
// keys' glyphs (round 5), which only the battle draws: it gets the whole set from shared/excard.js. A page that does not
// load the wall's markup.js keeps only the symbols it names (scripts/minify-dist.mjs pruneSprite)
const ICONS_SVG = fs.readFileSync(path.join(EX, 'icons/icons.svg'), 'utf8');
const BATTLE_ONLY = ['mat', 'arena', 'log', 'leave', 'guard', 'kit', 'auto', 'replay'];
export const sprite = (() => {
  const s0 = ICONS_SVG.replace(new RegExp(`\\s*<symbol id="i-(?:${BATTLE_ONLY.join('|')})"[^>]*>.*?</symbol>`, 'g'), '')
    .replace(/<\?xml[^>]*>\s*/, '')
    .replace('<svg xmlns="http://www.w3.org/2000/svg">', '<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">')
    .trim();
  const kl = s0.match(/<symbol id="i-kl" viewBox="0 0 24 24"><path fill="currentColor" d="([^"]+)"/)?.[1] ?? '';
  const cs = fs.readFileSync(path.join(EX, 'icons/card-symbols.svg'), 'utf8').replace(/<!--[\s\S]*?-->\s*/, '').trim().replace('{{KL}}', kl);
  return s0.replace(/<\/svg>\s*$/, cs + '</svg>');
})();

export const KL_PATH: string = M.KL;

// A team of three that fits the battle's budget, in roster order, led by the given card
export function teamFor(lead: string): string[] | null {
  const r = battleRoster;
  if (!r || !(lead in r.cost)) return null;
  const cost = (id: string) => entry(r.cost, id, 'battle cost');
  const ids = Object.keys(r.cost).filter((id) => id !== lead);
  const left = r.budget - cost(lead);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = nth(ids, i), b = nth(ids, j);
    if (cost(a) + cost(b) <= left) return [lead, a, b];
  }
  return null;
}

// The team and rival the wall prints in its dock (redesign A, 12-11; PLAN.md R7/S3), so Play is live from the first
// visit with no script run. The rounds' markup.js M.defaultTeam(fighters, rules) decides it once it exists; until then
// this mirrors its contract: deterministic, within the budget, only cards the battle holds. Kevin's first card leads,
// with the first two after it in his order that fit the budget beside it, and the rival is the engine's own deal for
// that team and seed (engine.js rivalHand, as gallery.js deals it), so the wall and the battle agree on both.
const ENGINE = require(path.join(EX, 'engine.js'));
export const DEFAULT_SEED = 1;
export type Team = { you: string[]; rival: string[]; seed: number };
export function defaultTeam(): Team {
  // with the battle's holdings and its engine, as the rounds' build.mjs calls it: a card the pinned battle does not hold
  // yet (12-15: the five new cards on battle 42082168) never joins either side, or Play is printed held
  if (typeof M.defaultTeam === 'function') return M.defaultTeam(FIGHTERS, RULES, { holds: battleRoster, engine: ENGINE }) as Team;
  const r = battleRoster;
  const pool = FIGHTERS.filter((f) => !r || f.id in r.cost);
  const budget = r?.budget ?? RULES.team.budget;
  const cost = (f: Fighter) => r?.cost[f.id] ?? f.cost;
  const lead = nth(pool, 0, 'default team lead');
  let you: string[] | null = null;
  for (let i = 1; i < pool.length && !you; i++) for (let j = i + 1; j < pool.length && !you; j++) {
    const a = nth(pool, i), b = nth(pool, j);
    if (cost(lead) + cost(a) + cost(b) <= budget) you = [lead.id, a.id, b.id];
  }
  if (!you) throw new Error('cards.ts defaultTeam: no team of three fits the battle budget');
  const rival = ENGINE.rivalHand(RULES, pool, you, DEFAULT_SEED) as string[];
  return { you, rival, seed: DEFAULT_SEED };
}

// A move's battle preview for the card page's Moves list: the loop r4/play recorded of it (480 x 270) and its poster
// at the contact, /battle/previews/<card>.<engine move id>.webm and .webp (the battle's tooltips name them the same
// way, shared/hud.js). Only where the battle fields a move of the same name on that card: a move the card has since
// renamed prints none, because its loop still prints the old name. A preview the sync did not ship fails the build.
export function previewOf(f: Fighter, mv: Move): { poster: string; clip: string } | null {
  const id = battleRoster?.moves[f.id]?.[mv.name.toLowerCase()];
  if (!id) return null;
  const stem = `/battle/previews/${f.id}.${id}`;
  for (const ext of ['webp', 'webm']) {
    if (!fs.existsSync(path.join(ROOT, 'public', `${stem}.${ext}`))) throw new Error(`card ${f.id}: move "${mv.name}" has no preview at public${stem}.${ext}`);
  }
  return { poster: `${stem}.webp`, clip: `${stem}.webm` };
}

// the repositories a visitor cannot open, shared with the card faces' sync patch
const CLOSED = new Set(cardIds(CLOSED_IDS, 'closed-repos.mjs CLOSED'));
export const repoOf = (f: Fighter): string | undefined => (f.repo && !CLOSED.has(f.id) && !/\(private\)/.test(f.repo) ? f.repo.replace(/ .*$/, '') : undefined);

// The one sentence that answers "what is <card>": the card's own line with its name as the subject. Only a leading
// article is lowercased; a line that opens on a name ("General Translation's magazine") keeps its capitals.
export function answerOf(f: Fighter): string {
  const what = whatOf(f);
  if (/^(A|An|The) /.test(what)) return `${f.title} is ${what.charAt(0).toLowerCase()}${what.slice(1)}`;
  if (/^[A-Z][\w.]*(?: [A-Z][\w.]*)*'s /.test(what)) return `${f.title} is ${what}`;
  return `${f.title}: ${what}`;
}

// Three cards that share the most disciplines with this one (its first discipline counts double), nearest in the
// wall's order on a tie, so every card page links to its neighbours in kind rather than only in number.
export function relatedOf(f: Fighter, n = 3): Fighter[] {
  const i = FIGHTERS.indexOf(f);
  const score = (g: Fighter) => g.disciplines.reduce((s, d) => s + (d === f.disciplines[0] ? 2 : f.disciplines.includes(d) ? 1 : 0), 0);
  return FIGHTERS.filter((g) => g !== f)
    .map((g) => ({ g, s: score(g), d: Math.abs(FIGHTERS.indexOf(g) - i) }))
    .sort((a, b) => b.s - a.s || a.d - b.d)
    .slice(0, n)
    .map((x) => x.g);
}

// A card's art printings for its own page (media.gen.js printings, the rounds' printings.js): each key's label and name
// in order, the primary first, and the record PRINTINGS.apply reads, as inline JSON with only the fields it uses, so the
// stand prints them as the lens does without the page loading all of media.gen.js; null for a card with one picture
type Raw = { label: string; name: string; primary?: boolean; pop?: Record<string, any> };
const pick = (o: Record<string, any> | undefined, keys: string[]) => (o ? Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]])) : undefined);
// each key shows its printing's own subject at its smallest cut (round 5, Kevin 12-18: no "Art / Alt art 2" text pills)
const thumbOf = (pop?: object) => { const c = (pop as { cuts?: [number, string][] } | undefined)?.cuts?.[0]; return c ? `/ex/${c[1]}` : null; };
export function printingsOf(f: Fighter): { keys: { label: string; name: string; thumb: string | null }[]; json: string } | null {
  const P = (MEDIA[f.id] as { printings?: Raw[] } | undefined)?.printings;
  if (!Array.isArray(P) || P.length < 2) return null;
  const rec = P.map(({ label, name, primary, pop: a }) => (primary || !a ? { label, name, primary: true } : {
    label, name, pop: { ...pick(a, ['src', 'hi', 'w', 'h', 'lw', 'box', 'pixel', 'cuts']), glow: pick(a.glow, ['src', 'box', 'cuts', 'lw', 'w', 'h']), cast: pick(a.cast, ['src', 'box', 'w', 'h']) },
  }));
  const own = (MEDIA[f.id] as { pop?: object } | undefined)?.pop;
  return { keys: P.map(({ label, name, primary, pop }) => ({ label, name, thumb: thumbOf(primary || !pop ? own : pop) })), json: JSON.stringify(rec).replace(/</g, '\\u003c') };
}
