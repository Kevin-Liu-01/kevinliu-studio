// What the 3D battle (src/duel/) knows of the cards and the trainers, and the icons it draws. The same in every language, so it is one
// file every battle page shares and a browser keeps (pages/battle/cast.js.ts); the page carries only the header's own icons.
import fs from 'node:fs';
import roster from '../../public/battle/media/trainers/roster.json';
import { contentHash } from './assets';
import { byId, hueOf } from './cards';

// The fighters are built in the browser (models/), so the page ships no picture of them, only each card's own face (pages/battle/face).
const cast = Object.fromEntries(Object.values(byId).map((f: any) => {
  const h = hueOf(f);
  return [f.id, { id: f.id, title: f.title, energy: h.energy ?? '#c9c2b8', deep: h.deep ?? '#3a332c', card: `/battle/face/${f.id}.webp`, art: `/battle/pop/${f.id}.webp` }];
}));
const trainers = roster.trainers.map(({ id, name, title, accent, quotes, breath, anchors }) => ({ id, name, title, accent, quotes, breath, anchors }));

// the site's own icons, the ones this page draws, and a few it adds in the same hand
const DRAWN = ['infra', 'agent', 'data', 'game', 'shader', 'type', 'interface', 'hp', 'atk', 'def', 'spd', 'swap', 'guard', 'kit', 'auto', 'sound', 'mute', 'log', 'pack', 'close', 'check', 'replay', 'play', 'pause', 'more', 'theme', 'language', 'arena', 'mat', 'leave', 'star'];
const own = fs.readFileSync('public/ex/icons/icons.svg', 'utf8').match(/<symbol id="i-[^"]+"[\s\S]*?<\/symbol>/g) ?? [];
const nameOf = (s: string) => s.match(/id="i-([^"]+)"/)?.[1] ?? '';
const corner = 'M4.5 3H8a1.5 1.5 0 0 1 0 3H6v2a1.5 1.5 0 0 1-3 0V4.500A1.500 1.500 0 0 1 4.500 3Z';
const added = `<symbol id="i-full" viewBox="0 0 24 24">${[0, 90, 180, 270].map((a) => `<path fill="currentColor" transform="rotate(${a} 12 12)" d="${corner}"/>`).join('')}</symbol>
<symbol id="i-ring" viewBox="0 0 24 24">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `<circle fill="currentColor" cx="${(12 + Math.cos(a) * 7.6).toFixed(2)}" cy="${(12 + Math.sin(a) * 7.6).toFixed(2)}" r="${i ? 2 : 3}"/>`; }).join('')}</symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M4.500 2.500h2.700a.8.8 0 0 1 .8.8v1.500h2.200V3.300a.8.8 0 0 1 .8-.8h2a.8.8 0 0 1 .8.8v1.500H16V3.300a.8.8 0 0 1 .8-.8h2.700a.8.8 0 0 1 .8.8v4.900a2 2 0 0 1-.7 1.500L18 11.100v7.400h1.300a1.500 1.500 0 0 1 0 3H4.700a1.500 1.500 0 0 1 0-3H6v-7.400L4.400 9.700a2 2 0 0 1-.7-1.500V3.300a.8.8 0 0 1 .8-.8ZM12 11.500a2.200 2.200 0 0 0-2.200 2.200v3.300a1 1 0 0 0 1 1h2.400a1 1 0 0 0 1-1v-3.300a2.200 2.200 0 0 0-2.200-2.200Z"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M12 2.250a9.750 9.750 0 1 1 0 19.500 9.750 9.750 0 0 1 0-19.500Zm0 4a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200Zm0 4.250a1.500 1.500 0 0 0-1.500 1.500v4a1.500 1.500 0 0 0 3 0v-4a1.500 1.500 0 0 0-1.500-1.500Z"/></symbol>`;
const all = [...own.filter((s) => DRAWN.includes(nameOf(s))), ...added.split('\n')];
/** The icons in the header, which stand in the page from its first paint. */
const HEADER = ['sound', 'mute', 'log', 'replay', 'ring', 'pack', 'full', 'leave', 'more', 'pause', 'play', 'theme', 'language', 'check', 'arena', 'mat'];
export const headerSprite = `<svg class="sprite" aria-hidden="true" focusable="false">${all.filter((s) => HEADER.includes(nameOf(s))).join('')}</svg>`;
export const castJs = `export const CAST = ${JSON.stringify(cast)}, ROSTER = ${JSON.stringify(trainers)}, ICONS = ${JSON.stringify(all.filter((s) => !HEADER.includes(nameOf(s))).join(''))};\n`;
export const castUrl = `/battle/cast.js?v=${contentHash(castJs)}`;
