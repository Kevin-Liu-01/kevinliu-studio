// The cards, the trainers and the icons, from the one file every language's battle shares (../lib/duel.ts). The page asks for it ahead.
const at = document.querySelector('.duel')?.getAttribute('data-cast') ?? '';
/** @type {{ CAST: Record<string, any>, ROSTER: any[], ICONS: string }} */
export const { CAST, ROSTER, ICONS } = await import(/* @vite-ignore */ at);
document.querySelector('.sprite')?.insertAdjacentHTML('beforeend', ICONS);
