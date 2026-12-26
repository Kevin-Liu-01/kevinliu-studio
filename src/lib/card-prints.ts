// A deferred script installs its data on first load. During a language change
// the same content-addressed file only prepares a value on its own script tag.
// A superseded request can never publish words into the active page.
export function languageData(value: string, install: string) {
  return `(function(value){
var tag=typeof document!=="undefined"&&document.currentScript;
if(tag&&tag.hasAttribute("data-prepare"))tag.localeData=value;
else {${install}}
})(${value});`;
}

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
  return JSON.stringify(prints);
}
