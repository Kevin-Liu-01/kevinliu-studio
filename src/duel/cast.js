// The cards, the trainers and the icons, from the one file every language's battle shares (../lib/duel.ts). The page asks for it ahead.
const at = document.querySelector('.duel')?.getAttribute('data-cast') ?? '';
/** @type {{ CAST: Record<string, any>, ROSTER: any[], ICONS: string }} */
export const { CAST, ROSTER, ICONS } = await import(/* @vite-ignore */ at);
/** A card's face in a language, from its table of prints (../lib/card-prints.ts); English uses the one in this file.
 * @typedef {Record<string, { full: string }> | null | undefined} Prints */
const faces = Object.fromEntries(Object.values(CAST).map((c) => [c.id, c.card])), printed = () => /** @type {{ CARD_PRINTS?: Prints }} */ (globalThis).CARD_PRINTS;
export const faceIn = (/** @type {string} */ id, /** @type {Prints} */ prints) => prints?.[id]?.full ?? faces[id];
/** Take the faces of the page's language: at the start, and when the page changes language in place. */
export function reprint() { for (const c of Object.values(CAST)) c.card = faceIn(c.id, printed()); }
reprint();
document.querySelector('.sprite')?.insertAdjacentHTML('beforeend', ICONS);
