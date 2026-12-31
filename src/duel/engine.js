// The battle's own deterministic engine, taken at run time through the loader both battles use (../battle/engine.js): the one
// built from the pinned engine and the gallery's records (scripts/lib/field-engine.mjs), or the one a replay was recorded on.
// `E` is filled in place once `ready` resolves, so modules can import it before the engine has loaded. `rules` deals a hand,
// reads a saved battle out of an address and writes this one into it, the same way the pixel battle does.
import { loadBattle } from '../battle/engine.js';
import { learn } from './words.js';

/** @type {any} */ export const E = {};
/** @type {any} */ export let rules = null;
const data = /** @type {any} */ (document.querySelector('main.duel')).dataset;
// the mat is the flat one again: an address made while it was a 3D table opens it there, with its battle
if (/[?&]mode=mat(?:&|$)/.test(location.search) || /[#&]mode=mat(?:&|$)/.test(location.hash)) location.replace(`${data.classic}${location.hash.replace(/[#&]mode=[^&]*/, '') || '#'}&mode=mat`.replace('#&', '#'));

export const ready = loadBattle(data).then((b) => {
  rules = b.rules; learn(b.t, b.relabel);
  Object.assign(E, rules.engine);
  // a battle played on an engine that has since been frozen plays where that one still stands
  if (/(?:^|[#&])log=[^&]/.test(location.hash) && b.frozen) { location.replace(data.classic + location.hash); return new Promise(() => {}); }
  return E;
});
