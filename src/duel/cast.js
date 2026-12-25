// The cards, the trainers and the icons, from the one file every language's battle shares (../lib/duel.ts). The page asks for it ahead.
const at = document.querySelector('.duel')?.getAttribute('data-cast') ?? '';
/** @type {{ CAST: Record<string, any>, ROSTER: any[], ICONS: string }} */
export const { CAST, ROSTER, ICONS } = await import(/* @vite-ignore */ at);
// a translated page has its own prints of the cards, named in its language's table (../lib/card-prints.ts)
const PRINTS = /** @type {{ CARD_PRINTS?: Record<string, { full: string }> }} */ (globalThis).CARD_PRINTS;
if (PRINTS) for (const c of Object.values(CAST)) c.card = PRINTS[c.id]?.full ?? c.card;
document.querySelector('.sprite')?.insertAdjacentHTML('beforeend', ICONS);
