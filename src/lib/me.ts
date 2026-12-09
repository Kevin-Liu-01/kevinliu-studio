// Kevin as a card of his own set, the first thing /about shows (About.astro). It is printed by the rounds' own card code
// (markup.js through design/card.js, the same call that prints every project card), so its frame, type, slips, foot
// and collector chip are the set's. It is not a fighter: it is in no pack, battle, roster or n/26 count, and its
// collector mark is 00 of the set. Its pictures are drawn from the kl signature alone (scripts/me-art.mjs writes
// src/assets/me/, Vite names them by content address). It says what is true of the set and the site, not his life: his
// age, his school, his wins and his papers are on the page beside it (Kevin's words and the questions, from
// src/lib/site.ts), and a card that retold them would say each twice. Its four lines are about.me in src/i18n/*/ui.json:
// the face prints the English like every card face (docs/i18n.md), and a translated /about prints them in its language
// under the card (meLines, About.astro).
import path from 'node:path';
import { M, env, fighters } from './cards';
import { swap } from './patch';
import { NAME } from './site';
import { L } from '../i18n';
import box from '../assets/me/box.json';
import subject from '../assets/me/kl.svg?url&no-inline';
import ground from '../assets/me/ground.svg?url&no-inline';
import border from '../assets/me/border.svg?url&no-inline';
import frame from '../assets/me/frame.svg?url&no-inline';

const ID = 'kevin';
// the card's record in markup.js card()'s shape. No health and no power on its type move: like the deck's promo card it
// never fights, so its name takes the health block's room. Each line is a fact of the set (its cards, their years, the
// face they are set in, Katagami) or of the site (every page reads as Human or Machine)
const years = fighters.map((f) => f.year);
const lines = (code: string) => {
  const t = L(code).t;
  return { what: t('about.me.what'), trait: t('about.me.trait'), ship: t('about.me.ship', { n: fighters.length, from: Math.min(...years), to: Math.max(...years) }), typeset: t('about.me.typeset') };
};
const en = lines('en');
/** The card's four lines in a language, in the card's order (its trait, its moves, its foot). */
export const meLines = (code: string) => { const x = lines(code); return [x.trait, x.ship, x.typeset, x.what]; };
const record = {
  id: ID,
  title: NAME,
  promo: `00/${fighters.length}`,
  year: 2026,
  hue: box.hue,
  disciplines: ['Interface', 'Type'],
  what: en.what,
  stats: { hp: null, atk: null, def: null, spd: null },
  cost: 4,
  trait: { name: 'Two Views', rule: en.trait, receipt: 'Base.astro MODE_SWITCH' },
  moves: [
    { name: 'Ship', power: fighters.length, accuracy: 1, discipline: 'Interface', feature: en.ship, receipt: 'fighters.js' },
    { name: 'Typeset', power: null, accuracy: 1, discipline: 'Type', feature: en.typeset, receipt: 'markup.js ADV' },
  ],
};

// the subject stands in the window (0.146 to 0.690 card widths down) and rises past its top edge into the name bar's
// lower half, as the set's subjects break their windows; its box is its file's, the ink with the edge around it
const SUBJECT_W = 0.64;
const sub = { u0: (1 - SUBJECT_W) / 2, v0: 0.12 };
const sv = SUBJECT_W * (box.subject.h / box.subject.w);
const media = {
  ...env.media,
  [ID]: {
    logo: { src: subject, kind: 'logo' },
    ground: { src: ground, w: 1000, h: 1397 },
    pop: { src: subject, hi: subject, w: box.subject.w, h: box.subject.h, lw: box.subject.w, box: [sub.u0, sub.v0, sub.u0 + SUBJECT_W, sub.v0 + sv] },
  },
};
// the Window family's plan (design/plan.gen.js, the deck's promo card's entry): window and panel edge to edge, the
// card's own border in its frame, no front effect, an ink finish. design/card.js prints a module path under env.dzRoot;
// ROOT is a placeholder those two paths are swapped out of for the content-addressed files
const ROOT = '/me-card-art/';
const plan = {
  [ID]: {
    fam: 'W', panels: 0, ap: [[0, 146, 1000, 690, 0, 'rect', 0]], pic: [0, 146, 1000, 690], fit: null, finish: 'foil', emboss: false, standin: false,
    layers: { border: 'border.svg', over: null, trim: null, bv: null, ov: null, tv: null }, v: null,
    fx: { kind: 'none', form: null, technique: null, layer: null, v: null, flow: null }, set: null, hero: null, picture: null, poster: null,
  },
};

// the card's own tones (markup.js hueTokens of its hue), for /about's card cell
export const meHue: { energy: string; deep: string } = M.faceOf(record, { ...env, media }).hue;
// the subject's file, for the Machine view's art (lib/ascii.ts)
export const ME_SUBJECT = path.join(process.cwd(), 'src/assets/me/kl.svg');

/** Kevin's card as the card page's stand prints a card: not focusable, hidden from assistive technology (the page beside
 *  it says every word on it). */
export function meCard(): string {
  let html = M.card(record, { id: `c-${ID}`, focusable: false }, { ...env, media, plan, dzRoot: ROOT, bake: null }) as string;
  html = swap(html, `${ROOT}design/frames/${ID}.svg`, frame, 'me card frame', 2);
  html = swap(html, `${ROOT}borders/${ID}/border.svg`, border, 'me card border', 3);
  return html;
}
