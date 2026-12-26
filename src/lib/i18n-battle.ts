// The script that hands a translated battle its words: globalThis.BATTLE_STRINGS, only the keys its language changes
// (src/i18n index.ts L(code).battle), so every other key keeps the battle's own English.
import { cardPrints, languageData } from './card-prints';
import { contentHash } from './assets';
import { L } from '../i18n';

export const battleStrings = (code: string) => languageData(
  `{BATTLE_STRINGS:${JSON.stringify(L(code).battle).replace(/</g, '\\u003c')},CARD_PRINTS:${cardPrints(code, 'battle')}}`,
  'Object.assign(globalThis,value)',
);
export const battleStringsSrc = (code: string) => `${L(code).p('/battle-strings.js')}?v=${contentHash(battleStrings(code))}`;
