// The battle stage's code rules (scripts/sync.mjs STAGES.battle), here so scripts/lib/imports.test.mjs applies the same
// rules to a later battle pin's listing.

/** r4/play's two layouts and its shared page code: every script and sheet in mat/, arena/ and shared/. @param {string} f */
export const battleCode = (f) => /^(mat|arena)\/[\w.-]+\.(js|css)$/.test(f) || /^shared\/[\w.-]+\.(js|css)$/.test(f);

/**
 * What is left of the battle's card copies (round 5 prints r4/ex's): the art masks, the kit's card sprite and its
 * Broadcast chunks, the faces; and every frozen engine (`vendor/engine-v<n>.js`), which shared/engines.js imports only to
 * replay an address stamped with that engine (v=1: the 2026-11-01 engine; from battle 613e63644, v=2: the 26-card engine
 * production shipped at battle pin 223218dd). Today's engine runs inside the kit (vendor/broadcast/kit.js); its standalone
 * bundle, vendor/engine.js, ships build-only to vendor/battle for the roster (src/lib/cards.ts).
 * @param {string} f
 */
export const battleVendor = (f) => /^vendor\/((cards|broadcast|fonts)\/|engine-v\d+\.js$)/.test(f) && !/\.md$/.test(f);
