// The battle's own deterministic engine, taken at run time from the battle's shipped kit (/battle/vendor/broadcast/kit.js,
// synced) through the loader both battles use (../battle/engine.js). It is never bundled: the engine carries every card's
// record, and those records may ship only in the synced files that scripts/rules.mjs allows.
// `E` is filled in place once `ready` resolves, so modules can import it before the kit has loaded. `rules` deals a hand,
// reads a saved battle out of an address and writes this one into it, the same way the pixel battle does.
import { loadBattle } from '../battle/engine.js';
import { learn } from './words.js';

/** @type {any} */ export const E = {};
/** @type {any} */ export let rules = null;
const data = /** @type {any} */ (document.querySelector('main.duel')).dataset;

export const ready = loadBattle(data).then((b) => {
  rules = b.rules; learn(b.t);
  Object.assign(E, rules.engine);
  // a battle played on an engine that has since been frozen, or with towers, plays where those still stand
  if (/(?:^|[#&])log=[^&]/.test(location.hash) && (b.frozen || /[#&]forms=1(?:&|$)/.test(location.hash))) { location.replace(data.classic + location.hash); return new Promise(() => {}); }
  return E;
});
