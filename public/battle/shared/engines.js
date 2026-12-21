// Which engine a battle address plays on (improve plan 026; Kevin, 2026-11-11: the address carries an engine version so
// old links replay exactly). Every address the page writes names its engine with `v=<n>` (shared/rules.js toHash). One
// without `v=` was written before the stamp, by showdown-v1: with a log it replays on that engine, frozen as
// vendor/engine-v1.js (the bytes the site shipped from the 2026-11-01 kit until the 26-card engine); without a log it is
// a new hand on today's engine. showdown-v2 (the 26-card engine on the 18-card numbers, 2026-11-12 to the 31-card ranking)
// is frozen as vendor/engine-v2.js, the bytes production shipped at battle pin 223218dd. A frozen engine loads only for an
// address that needs it. No DOM: runs in Node too.
import { engineNumber, versionAsked, LABEL_MOVE_KEYS, LABEL_TRAIT_KEYS } from './rules.js';

/** Frozen engines by number. A rebuild that can change an outcome moves VERSION and freezes the old bundle here. */
export const FROZEN = { 1: () => import('../vendor/engine-v1.js'), 2: () => import('../vendor/engine-v2.js') };
/** The towers each frozen engine's records were played with (shared/forms-v2.js: the registry through battle pin 223218dd).
 *  The 31-card retune (showdown-v3) changed the towers' numbers, so a v1 or v2 Princeton TD record replays only on its own. */
export const FROZEN_FORMS = { 1: () => import('./forms-v2.js'), 2: () => import('./forms-v2.js') };

const LOG = /(?:^|[#?&])log=[^&]/;
const idsOf = (raw, key) => {
  const v = new RegExp(`(?:^|[#?&])${key}=([^&]*)`).exec(raw)?.[1] ?? '';
  let text = v;
  try { text = decodeURIComponent(v); } catch { /* keep the raw text */ }
  return text.split(',').map((s) => s.trim()).filter(Boolean);
};

/** The card's words win on every engine (Kevin's answers 4 and Q14): a frozen engine's moves take today's labels by card
 *  and move id, and its traits today's rule and receipt where the trait keeps its name. Labels never reach an outcome
 *  (LABEL_MOVE_KEYS, LABEL_TRAIT_KEYS; tools/rules-test.mjs R1-VERSION greps both bundles). */
export function relabel(frozen, current) {
  const now = new Map(current.FIGHTERS.map((f) => [f.id, f]));
  for (const f of frozen.FIGHTERS) {
    const c = now.get(f.id);
    if (!c) continue;
    for (const m of f.moves) {
      const n = c.moves?.find((x) => x.id === m.id);
      if (n) for (const k of LABEL_MOVE_KEYS) if (n[k] !== undefined) m[k] = n[k];
    }
    if (f.trait && c.trait?.name === f.trait.name) for (const k of LABEL_TRAIT_KEYS) if (c.trait[k] !== undefined) f.trait[k] = c.trait[k];
  }
}

/** `{ engine, v, frozen?, forms?, refused? }` for an address (`forms`: the frozen engine's towers, FROZEN_FORMS). `fixture` is a recorded fixture's own `engine` string (it wins over
 *  the address). `refused` is the version asked for when this page cannot play it (newer, unreadable, or its file would
 *  not load): the page then plays the hand from its start and says so, never a log on an engine that did not write it. */
export async function engineFor(hash, current, { fixture, labels = true } = {}) {
  const raw = String(hash ?? ''), now = engineNumber(current.VERSION);
  const asked = fixture !== undefined ? engineNumber(fixture) : versionAsked(raw);
  const want = asked ?? (LOG.test(raw) ? 1 : now);
  if (want === now) return { engine: current, v: now };
  if (!FROZEN[want]) return { engine: current, v: now, refused: want };
  let frozen;
  try { frozen = await FROZEN[want](); } catch { return { engine: current, v: now, refused: want }; }
  // an unstamped log that names a card the old engine never held was not written by it
  if (asked === null) {
    const known = new Set(frozen.FIGHTERS.map((f) => f.id));
    if (![...idsOf(raw, 'team'), ...idsOf(raw, 'rival')].every((id) => known.has(id))) return { engine: current, v: now };
  }
  let forms;
  try { forms = (await FROZEN_FORMS[want]?.())?.FORMS; } catch { return { engine: current, v: now, refused: want }; }
  if (labels) relabel(frozen, current);
  return { engine: frozen, v: want, frozen: true, forms };
}
