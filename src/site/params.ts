// Every page exists in every language: /en/... is generated and scripts/flatten.mjs moves it to the root.
import { CODES } from '../i18n/locales.mjs';
import { fighters } from '../lib/cards';

export const langs = () => CODES.map((lang) => ({ lang }));
export const cardParams = () => CODES.flatMap((lang) => fighters.map((f) => ({ lang, id: f.id })));
export type LangParams = { params: Promise<{ lang: string }> };
export type CardParams = { params: Promise<{ lang: string; id: string }> };
