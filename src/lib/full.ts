/// <reference types="astro/client" />
// The last art printing of every card: the project's 3D model from the battle on a foil in the card's own colours, over the
// whole face (src/styles/full.css). scripts/full bakes both pictures. It is one more entry in the card's list of printings
// (the rounds' media.gen.js), so the lens, the wall and a card's page print it with the code that prints the others: the
// figure is its subject, and the foil stands where a printing's glow does, a picture the same size as the card.
import AT from '../full/figures.json' with { type: 'json' };
import { entry } from './checked.ts';

// Vite turns each glob into the files' built addresses. What loads the cards in plain Node (the tests, the GT extraction) has
// no glob: there a picture is its own source path, and only its name is ever read
type Urls = Record<string, string>;
const urls = (glob: () => Record<string, unknown>): Urls | null => { try { return Object.fromEntries(Object.entries(glob()).map(([k, v]) => [k.replace(/^.*\/|\.\w+$/g, ''), String(v)])); } catch { return null; } };
const FOILS = urls(() => import.meta.glob('../full/foil/*.avif', { eager: true, query: '?url', import: 'default' }));
const FIGURES = urls(() => import.meta.glob('../full/figure/*.webp', { eager: true, query: '?url', import: 'default' }));
// a page that prints cards stands under <base href="/ex/">, and the rounds' code writes its pictures from there
const foil = (k: string) => `..${FOILS ? entry(FOILS, k, 'card foil') : `/src/full/foil/${k}.avif`}`;
const figure = (k: string) => `..${FIGURES ? entry(FIGURES, k, 'card figure') : `/src/full/figure/${k}.webp`}`;

type At = { w: number; h: number; x: number; y: number; s: number };
type Printing = { label: string; name: string; primary?: boolean; pop?: Record<string, any> };
/** The printing's label, which styles/full.css reads off the card (data-art), and its English name. */
export const FULL = 'full', NAME = '3D model';
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

/** The printing of one card, as media.gen.js writes an alternate, or null where its pictures are not baked. */
export function fullOf(id: string): Printing | null {
  const m = (AT as Record<string, At>)[id];
  if (!m) return null;
  const box = [m.x, m.y, m.x + m.s, m.y + (m.s * m.h) / m.w].map((v) => r4(v / 100));
  return { label: FULL, name: NAME, pop: {
    src: figure(id), hi: figure(id), w: m.w, h: m.h, lw: m.w, box,
    cuts: [[r4(168 / m.w), figure(`${id}@t`), Math.min(168, Math.round((120 * m.w) / m.h))], [0.5, figure(`${id}@s`), Math.round(m.w * 0.5)]],
    glow: { src: foil(id), w: 1008, h: 1408, lw: 1008, box: [0, 0, 1, 1.3968], cuts: [[0.5, foil(`${id}@s`), 504]] },
  } };
}
/** A card's printings with this one last. A card with one picture gets that picture named first. */
export const withFull = (id: string, list: Printing[] | undefined): Printing[] | undefined => {
  const f = fullOf(id);
  return f ? [...(list?.length ? list : [{ label: 'own', name: 'Art', primary: true }]), f] : list;
};

/** What the wall runs after media.gen.js and before gallery.js: the same printing on every card's record (/prints.js). Its
 * stylesheet comes once the page has loaded, or at the first press if that is sooner: no card on the wall starts with it. */
export const printsJs = (ids: string[], sheet: string) => `/* kevinliu.studio: each card's 3D printing (src/lib/full.ts) */
(function(G){var R=${JSON.stringify(Object.fromEntries(ids.flatMap((id) => { const f = fullOf(id); return f ? [[id, f]] : []; })))},M=G.MEDIA&&G.MEDIA.media;
if(M)for(var id in R)if(M[id])M[id].printings=(M[id].printings&&M[id].printings.length?M[id].printings:[{label:"own",name:"Art",primary:true}]).concat(R[id]);
var on=function(){if(!on)return;on=null;var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(sheet)};document.head.append(l)},go=function(){on&&on()};
addEventListener("pointerdown",go,{capture:true,once:true});addEventListener("keydown",go,{capture:true,once:true});if(document.readyState==="complete")go();else addEventListener("load",function(){setTimeout(go,1200)},{once:true})})(globalThis);
`;
