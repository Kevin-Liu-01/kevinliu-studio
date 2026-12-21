// The battle's own deterministic engine (showdown-v2), taken at run time from the battle's shipped kit
// (/battle/vendor/broadcast/kit.js, synced: it sets globalThis.bcKit, whose showdown.engine is vendor/engine.js's exports
// and showdown.Match its Match). It is never bundled: the engine carries every card's record, and those records may
// ship only in the synced files that scripts/rules.mjs allows; the kit is also the file the battle has always cached.
// `E` is filled in place once `ready` resolves, so modules can import it before the kit has loaded.
export const E = {};
export const KIT = '/battle/vendor/broadcast/kit.js';

export const ready = new Promise((resolve, reject) => {
  const take = () => {
    const sd = globalThis.bcKit?.showdown;
    if (!sd?.engine || !sd.Match) return false;
    Object.assign(E, sd.engine, { Match: sd.Match });
    resolve(E);
    return true;
  };
  if (take()) return;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = KIT;
  s.onload = () => { if (!take()) reject(new Error('the battle kit loaded without its engine')); };
  s.onerror = () => reject(new Error('the battle kit did not load'));
  document.head.append(s);
});
