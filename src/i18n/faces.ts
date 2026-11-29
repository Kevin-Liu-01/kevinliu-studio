// The faces scripts/i18n-fonts.py cut (src/i18n/fonts.json), typed: each face's file, the locales it is preloaded for,
// the unicode-range it covers beyond the site face (range) and beyond the battle's subset (battleRange), and its chars.
import json from './fonts.json';

export type Face = { file: string; locales: readonly string[]; base?: string; range: string; battleRange: string; chars: string };
export const FACES: Readonly<Record<string, Face>> = json;
