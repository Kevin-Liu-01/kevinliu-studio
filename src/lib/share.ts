// The share images (1200 x 630) for pages the rounds draw none for: /about, /cards, /launches, /battle, /battle/arena and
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
import { entry, nth } from './checked.ts';
import { LAUNCHES } from './launches';
import { POSTS, type Full } from '../blog/posts';
import { GALLERY, PHOTOS, OPENING, photoSrc } from './photography';
import { OUTLINE, CLOTH, FACE } from './etching';

const ROOT = process.cwd();
const W = 1200;
const H = 630;
const fonts = [500, 800].map((weight) => ({ name: 'Katagami Round', weight: weight as 500 | 800, style: 'normal' as const, data: fs.readFileSync(path.join(ROOT, `src/share/katagami-round-${weight}.ttf`)) }));
// /photography is set in Aurematica's face, PP Mori (ASCII, cut with pyftsubset from the old site's two files)
const mori = ([400, 600] as const).map((weight) => ({ name: 'PP Mori', weight, style: 'normal' as const, data: fs.readFileSync(path.join(ROOT, `src/share/mori-${weight}.otf`)) }));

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
// blur rasters different bytes on Vercel (Linux) than on a Mac and would date /battle/arena on every deploy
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
      const ids = ['katagami-launch', 'glyphfield-launch', 'claude-of-tanks-trailer', 'gt-series-a-b', 'jarhead-launch', 'local-search-launch'].map((id) => entry(Object.fromEntries(LAUNCHES.map((x) => [x.id, x.id])), id, 'share.ts launches'));
      const row = async (xs: string[]) => h('div', { gap: 14 }, ...(await Promise.all(xs.map(still))));
      return h('div', { width: W, height: H, background: NIGHT, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 },
        h('div', { flexDirection: 'column', gap: 14 }, await row(ids.slice(0, 3)), await row(ids.slice(3))),
        h('div', { alignItems: 'center', gap: 22 }, signed(CLAY), word(`${LAUNCHES.length} films`, 34, '#b8afa4', 500)));
    },
  },
  photography: {
    alt: `${GALLERY}, photographs by ${NAME}`,
    draw: async () => {
      // the page's own opening: the plate with the drawn sitter between hairline rules, over the wordmark
      const w = 560, k = w / 1920, ph = Math.round(1080 * k), x = 320, y = 58;
      const shot = await sharp(path.join(ROOT, 'public', photoSrc(nth(OPENING, 0, 'opening')))).resize(1920).extract({ left: 0, top: 100, width: 1920, height: 1080 }).jpeg({ quality: 90 }).toBuffer();
      const lines = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" fill="none" stroke="#f2efe7" stroke-width="5">${[...OUTLINE, ...CLOTH, ...FACE].map((d) => `<path d="${d}"/>`).join('')}</svg>`;
      const at = { position: 'absolute' };
      const rule = (style: Record<string, unknown>) => h('div', { ...at, background: '#cbc7bd', ...style });
      const say = (text: string, style: Record<string, unknown>) => h('div', { ...at, fontSize: 26, lineHeight: 1.2, color: '#12110f', ...style }, text);
      return h('div', { width: W, height: H, background: '#f2efe7', fontFamily: 'PP Mori', position: 'relative' },
        rule({ left: 0, top: y - 1, width: W, height: 1 }), rule({ left: 0, top: y + ph, width: W, height: 1 }), rule({ left: x - 1, top: 0, width: 1, height: H }), rule({ left: x + w, top: 0, width: 1, height: H }),
        h('div', { ...at, left: x, top: y, width: w, height: ph, background: '#0b0b0a' }, img(`data:image/jpeg;base64,${shot.toString('base64')}`, { ...at, left: 0, top: 0, width: w, height: ph, opacity: 0.62 }), img(`data:image/svg+xml;base64,${Buffer.from(lines).toString('base64')}`, { ...at, left: 0, top: 0, width: w, height: ph })),
        say('Photography', { left: 32, top: y + 12, fontWeight: 600 }), say(`by ${NAME}`, { left: 32, top: y + 43, fontWeight: 600 }),
        say(`${PHOTOS.length} photographs`, { right: 32, top: y + 12, color: '#5b5851' }),
        h('div', { ...at, left: 24, bottom: 10, fontSize: 239, fontWeight: 600, lineHeight: 1, letterSpacing: -14.4, color: '#12110f' }, GALLERY.toLowerCase()));
    },
  },
  '404': {
    alt: 'Not found',
    draw: async () => h('div', { width: W, height: H, background: NIGHT, alignItems: 'center', justifyContent: 'center', gap: 70 },
      kl(180, CLAY),
      h('div', { flexDirection: 'column', gap: 22 }, word('Not found', 104, CLAY), word('Every card is at kevinliu.studio', 34, '#b8afa4', 500))),
  },
};

// the blog: a post's title on its color beside its toy's picture, and the index as a wall of the posts' colors
const posterArt = async (p: Full, w: number, ht: number) => {
  const f = path.join(ROOT, `src/blog/${p.id}/poster.webp`);
  return fs.existsSync(f) ? `data:image/png;base64,${(await sharp(f).resize(w, ht, { fit: 'cover' }).png().toBuffer()).toString('base64')}` : null;
};
const titleSize = (t: string) => (t.length <= 16 ? 96 : t.length <= 26 ? 82 : t.length <= 40 ? 70 : 60);
for (const p of POSTS) SHARES[p.share] = {
  alt: p.title,
  draw: async () => {
    const art = await posterArt(p, 660, 440);
    return h('div', { width: W, height: H, background: p.ground, alignItems: 'center', padding: '0 20px 0 64px', gap: 24 },
      h('div', { flexDirection: 'column', justifyContent: 'space-between', width: 430, height: 502, flexShrink: 0 },
        h('div', { fontSize: titleSize(p.title), fontWeight: 800, lineHeight: 0.98, color: p.ink }, p.title),
        signed(p.ink)),
      ...(art ? [img(art, { width: 660, height: 440, flexShrink: 0 })] : []));
  },
};
SHARES['blog'] = {
  alt: `${NAME}'s blog`,
  draw: async () => {
    const cols = 6, w = W / cols, ht = 157;
    // the first post takes the cells the others leave over
    const spare = (cols - (POSTS.length % cols)) % cols;
    const tiles = await Promise.all(POSTS.slice(0, cols * 3).map(async (p, i) => { const art = await posterArt(p, 180, 120); return h('div', { width: i ? w : w * (1 + spare), height: ht, background: p.ground, alignItems: 'center', justifyContent: 'center' }, ...(art ? [img(art, { width: 180, height: 120 })] : [])); }));
    return h('div', { width: W, height: H, background: NIGHT, flexDirection: 'column' },
      h('div', { width: W, height: ht * 3, flexWrap: 'wrap' }, ...tiles),
      h('div', { width: W, height: H - ht * 3, alignItems: 'center', padding: '0 40px', gap: 24 }, kl(72, CLAY), word(`${NAME}'s blog`, 72, CLAY)));
  },
};

export async function renderShare(name: string) {
  const s = entry(SHARES, name, 'share');
  const svg = await satori((await s.draw()) as any, { width: W, height: H, fonts: name === 'photography' ? mori : fonts });
  return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
