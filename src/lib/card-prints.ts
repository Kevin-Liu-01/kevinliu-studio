// The pack and battle use flattened card faces on phones. Only send URLs for this
// language, in the existing language script. Only drawn cards fetch an image.
import { DEFAULT } from '../i18n/locales.mjs';
import { versioned } from './assets';
import { fighters } from './cards';

export function cardPrints(code: string, surface: 'pack' | 'battle') {
  if (code === DEFAULT) return '';
  const dir = `/editions/${code}/`;
  const prints = Object.fromEntries(fighters.map(({ id }) => {
    const full = versioned(`${dir}${id}.webp`);
    return [id, surface === 'pack' ? { full } : { full, small: versioned(`${dir}small/${id}.webp`) }];
  }));
  return `globalThis.CARD_PRINTS=${JSON.stringify(prints)};\n`;
}
