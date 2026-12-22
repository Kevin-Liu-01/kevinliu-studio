// The share images (1200 x 630) for pages the rounds draw none for: /about, /cards, /launches, /battle, /battle/classic and
// the 404.
// Each is built at build time from the cards' own share images (public/og/<id>.jpg, the card cropped out of its
// ground) and the site's face, laid out by satori and rastered by sharp. The face is Katagami Round at two static
// weights, instanced from public/fonts/katagami-round-site.woff2 (so it holds exactly the characters the site prints):
//   python3 -c "from fontTools.ttLib import TTFont; from fontTools.varLib import instancer as i
//   for w in (500, 800): f = i.instantiateVariableFont(TTFont('public/fonts/katagami-round-site.woff2'), {'wght': w}); f.flavor = None; f.save(f'src/share/katagami-round-{w}.ttf')"
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { fighters, KL_PATH, cardIds } from './cards';
import { NAME } from './site';
import { entry } from './checked.ts';
import { LAUNCHES } from './launches';

const ROOT = process.cwd();
const W = 1200;
const H = 630;
const fonts = [500, 800].map((weight) => ({ name: 'Katagami Round', weight: weight as 500 | 800, style: 'normal' as const, data: fs.readFileSync(path.join(ROOT, `src/share/katagami-round-${weight}.ttf`)) }));

// the card's face inside its own share image (the rounds center it at the same place in every one)
const CARD = { left: 402, top: 42, width: 396, height: 553 };
const cardCache = new Map<string, string>();
async function cardArt(id: string) {
  if (!cardCache.has(id)) {
    const buf = await sharp(path.join(ROOT, `public/og/${id}.jpg`)).extract(CARD).resize(316).jpeg({ quality: 88 }).toBuffer();
    cardCache.set(id, `data:image/jpeg;base64,${buf.toString('base64')}`);
  }
  return cardCache.get(id)!;
}
// The Arena share image’s ground: the battle’s archive map, blurred and darkened once and checked in, because sharp’s
// blur rasters different bytes on Vercel (Linux) than on a Mac and would date /battle/classic on every deploy
// (scripts/lastmod.mjs). Made again after that map changes with:
//   node --input-type=module -e "import sharp from 'sharp'; await sharp('public/battle/assets/maps/archive.webp').resize(1200, 630, { fit: 'cover' }).blur(3).modulate({ brightness: 0.65 }).jpeg({ quality: 82 }).toFile('src/share/arena-ground.jpg')"
const arenaGround = () => `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, 'src/share/arena-ground.jpg')).toString('base64')}`;

type El = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (El | string)[]): El => ({ type, props: { style: { display: 'flex', ...style }, children } });
const img = (src: string, style: Record<string, unknown>): El => ({ type: 'img', props: { src, style } });
const kl = (size: number, color: string) => img(`data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 5 80 80"><path fill="${color}" d="${KL_PATH}"/></svg>`).toString('base64')}`, { width: size, height: size });

const CLAY = '#e9e4dc';
const INK = '#2a2520';
const NIGHT = '#1d1a17';
const card = async (id: string, w: number, extra: Record<string, unknown> = {}) => img(await cardArt(id), { flexShrink: 0, width: w, height: Math.round((w * CARD.height) / CARD.width), borderRadius: Math.round(w * 0.045), boxShadow: '0 18px 40px rgba(20,16,12,0.28)', ...extra });
const word = (text: string, size: number, color: string, weight = 800) => h('div', { fontSize: size, fontWeight: weight, color, lineHeight: 1, letterSpacing: -size * 0.02 }, text);
const signed = (color: string) => h('div', { alignItems: 'center', gap: 14 }, kl(44, color), word(NAME, 34, color));

const TEAM = cardIds(['claude-of-tanks', 'katagami', 'bday-land'], 'share.ts TEAM');
const RIVAL = cardIds(['jarhead', 'mailroom', 'cotfly'], 'share.ts RIVAL');
// a fan never shrinks to fit its row (satori shrinks flex children by default), so no card leaves the frame
const fan = async (ids: string[], w: number, tilt: number) => h('div', { alignItems: 'center', flexShrink: 0, padding: '0 12px' }, ...(await Promise.all(ids.map((id, i) => card(id, w, { marginLeft: i ? -w * 0.42 : 0, transform: `rotate(${(i - 1) * tilt}deg) translateY(${i === 1 ? -10 : 8}px)` })))));

export const SHARES: Record<string, { alt: string; draw: () => Promise<El> }> = {
  about: {
    alt: `${NAME}, with the Claude of Tanks, Katagami and Turboslide cards`,
    draw: async () => h('div', { width: W, height: H, background: CLAY, alignItems: 'center', gap: 64, padding: '0 0 0 88px' },
      h('div', { flexDirection: 'column', gap: 26 }, kl(96, INK), word(NAME, 112, INK), word(`${fighters.length} projects as cards`, 34, '#6b6259', 500)),
      await fan(cardIds(['katagami', 'claude-of-tanks', 'turboslide'], 'share.ts about'), 212, 7)),
  },
  cards: {
    alt: `All ${fighters.length} of ${NAME}'s project cards`,
    draw: async () => {
      const per = Math.ceil(fighters.length / 2);
      const row = async (ids: string[]) => h('div', { gap: 8 }, ...(await Promise.all(ids.map((id) => card(id, 84, { boxShadow: '0 6px 14px rgba(20,16,12,0.22)' })))));
      const ids = fighters.map((f) => f.id);
      return h('div', { width: W, height: H, background: CLAY, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 },
        h('div', { flexDirection: 'column', gap: 10, alignItems: 'center' }, await row(ids.slice(0, per)), await row(ids.slice(per))),
        h('div', { alignItems: 'center', gap: 22 }, signed(INK), word(`${fighters.length} cards`, 34, '#6b6259', 500)));
    },
  },
  battle: {
    alt: 'Three project cards against three more on the card mat',
    draw: async () => h('div', { width: W, height: H, background: CLAY, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 },
      h('div', { alignItems: 'center', gap: 40 }, await fan(TEAM, 196, 5), word('vs', 64, INK), await fan(RIVAL, 196, 5)),
      signed(INK)),
  },
  arena: {
    alt: 'Three project cards against three more on the Arena floor',
    draw: async () => h('div', { width: W, height: H, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, backgroundImage: `url(${arenaGround()})`, backgroundSize: `${W}px ${H}px` },
      h('div', { alignItems: 'center', gap: 40 }, await fan(TEAM, 196, 5), word('vs', 64, CLAY), await fan(RIVAL, 196, 5)),
      signed(CLAY)),
  },
  launches: {
    alt: `Stills from ${NAME}'s launch films`,
    draw: async () => {
      // six films' posters (public/launches/<id>.jpg), cropped to one 16:9 tile each
      const still = async (id: string) => img(`data:image/jpeg;base64,${(await sharp(path.join(ROOT, `public/launches/${id}.jpg`)).resize(320, 180, { fit: 'cover' }).jpeg({ quality: 84 }).toBuffer()).toString('base64')}`, { width: 320, height: 180, borderRadius: 10 });
      const ids = ['katagami-launch', 'glyphfield-launch', 'claude-of-tanks-trailer', 'gt-series-a', 'jarhead-launch', 'local-search-launch'].map((id) => entry(Object.fromEntries(LAUNCHES.map((x) => [x.id, x.id])), id, 'share.ts launches'));
      const row = async (xs: string[]) => h('div', { gap: 14 }, ...(await Promise.all(xs.map(still))));
      return h('div', { width: W, height: H, background: NIGHT, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 },
        h('div', { flexDirection: 'column', gap: 14 }, await row(ids.slice(0, 3)), await row(ids.slice(3))),
        h('div', { alignItems: 'center', gap: 22 }, signed(CLAY), word(`${LAUNCHES.length} launch films`, 34, '#b8afa4', 500)));
    },
  },
  '404': {
    alt: 'Not found',
    draw: async () => h('div', { width: W, height: H, background: NIGHT, alignItems: 'center', justifyContent: 'center', gap: 70 },
      kl(180, CLAY),
      h('div', { flexDirection: 'column', gap: 22 }, word('Not found', 104, CLAY), word('Every card is at kevinliu.studio', 34, '#b8afa4', 500))),
  },
};

export async function renderShare(name: string) {
  const s = entry(SHARES, name, 'share');
  const svg = await satori((await s.draw()) as any, { width: W, height: H, fonts });
  return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
