// Every page exists in every language: /en/... is generated and scripts/flatten.ts moves it to the root.
import { CODES } from '../i18n/locales.mjs';

export const langs = () => CODES.map((lang) => ({ lang }));
export type LangParams = { params: Promise<{ lang: string }> };
