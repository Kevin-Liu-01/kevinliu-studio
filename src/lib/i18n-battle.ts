// The script that hands a translated battle its words: globalThis.BATTLE_STRINGS, only the keys its language changes
// (src/i18n index.ts L(code).battle), so every other key keeps the battle's own English.
import { cardPrints } from './card-prints';
import { contentHash } from './assets';
import { L } from '../i18n';

export const battleStrings = (code: string) => `/* kevinliu.studio, ${L(code).name}: the battle's words (src/lib/i18n-battle.ts) */\nglobalThis.BATTLE_STRINGS=${JSON.stringify(L(code).battle).replace(/</g, '\\u003c')};\n${cardPrints(code, 'battle')}`;
export const battleStringsSrc = (code: string) => `${L(code).p('/battle-strings.js')}?v=${contentHash(battleStrings(code))}`;
/** The site's own words, which come with the page and not with the synced table (src/battle/engine.js): the abilities', and in
 * English the labels of i18n/battle-labels.json, which a translated page has in its table. */
export const abilityWords = (code: string) => JSON.stringify({ ...(L(code).en ? L(code).battle : {}), ...Object.fromEntries((['ability', 'abilityCharging', 'abilityUsed', 'abilityBench', 'abilityRefill', 'abilityWipe'] as const).map((k) => [`ability.${k.slice(7).toLowerCase() || 'name'}`, L(code).t(`battle.${k}`)])) });
