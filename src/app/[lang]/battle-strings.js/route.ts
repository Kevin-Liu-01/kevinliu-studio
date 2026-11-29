// A translated battle's words (src/i18n/<locale>/battle.json): the page loads this before the battle's modules, which
// read globalThis.BATTLE_STRINGS key by key and fall back to English. Cached by content address (vercel.json).
import { battleStrings } from '../../../lib/i18n-battle';
import { OTHER } from '../../../i18n/locales.mjs';
import type { LangParams } from '../../../site/params';
import { text, JS } from '../../../site/text';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => OTHER.map((lang) => ({ lang }));
export async function GET(_: Request, { params }: LangParams) { return text(battleStrings((await params).lang), JS); }
