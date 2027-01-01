// The wall's /prints.js and its address (src/lib/full.ts). Apart from full.ts because plain Node, which loads that one, has no
// address for a stylesheet.
import sheet from '../styles/full.css?url';
import { fighters } from './cards';
import { contentHash } from './assets';
import { printsJs } from './full';
export const prints = printsJs(fighters.map((f) => f.id), sheet);
export const printsUrl = `/prints.js?v=${contentHash(prints)}`;
