// The duel's words in the page's language: its own (src/i18n/<locale>/ui.json `duel`, printed into the page by Duel.astro) and
// the ones the battle already had (public/battle/shared/strings.js: statuses, stats, traits, items, what trainers say).
// Move and trait names are translated here, where they are printed: the engine, the moves' films and the replays keep the originals.
// Card names are printed as they are, in every language.
import { STATUS, STAT } from './palette.js';
import { moveLabel } from '../battle/labels.js';
import { eventDetail } from '../battle/event-text.js';

const read = () => /** @type {Record<string, string>} */ (JSON.parse(document.querySelector('#duel-words')?.textContent ?? '{}'));
let OWN = read();
/** One of the duel's own lines, its {placeholders} filled in as they are (markup the caller built). */
export const t = (/** @type {string} */ key, /** @type {Record<string, any>} */ vars = {}) => (OWN[key] ?? key).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
/** @type {(key: string, vars?: Record<string, any>, count?: number) => string} */ let shared = () => '';
/** Take the battle's table once it has loaded. */
export function learn(/** @type {(key: string, vars?: Record<string, any>, count?: number) => string} */ table, /** @type {() => void} */ relabel) { shared = table; again = relabel; }
let again = () => {};
/** The page has changed language in place (scripts/switch-language.js): read its lines again. */
export function relearn() { OWN = read(); again(); }
/** One of the battle's own lines, the ones both battles say. */
export const battle = (/** @type {string} */ key, /** @type {Record<string, any>} */ vars, /** @type {number | undefined} */ n = undefined) => (n === undefined ? shared(key, vars) : shared(key, { ...vars, n }, n));
const or = (/** @type {string} */ key, /** @type {string} */ english) => shared(key) || english;
export const status = (/** @type {string} */ id) => or(`status.${id}`, /** @type {any} */ (STATUS)[id]?.name ?? id);
/** A status inside a sentence. */
export const condition = (/** @type {string} */ id) => or(`status.${id}.lower`, status(id).toLowerCase());
export const stat = (/** @type {string} */ id) => or(`stat.${id}`, /** @type {any} */ (STAT)[id] ?? id);
export const discipline = (/** @type {string} */ id) => or(`discipline.${id}`, id);
export const rule = (/** @type {string} */ id, /** @type {string} */ english) => or(`card.${id}.trait.rule`, english);
export const feature = (/** @type {string} */ id, /** @type {string} */ move, /** @type {string} */ english) => or(`card.${id}.move.${move}.feature`, english);
const table = /** @type {{ BATTLE_STRINGS?: Record<string, string> }} */ (globalThis);
/** A move's or a trait's name in the page's language. */
export const name = (/** @type {string} */ english) => table.BATTLE_STRINGS?.[`name.${english}`] ?? english;
/** The same name for a key or a band: where a long word may break, and how many ems its widest line takes (battle/labels.js). */
export const fitted = (/** @type {string} */ english) => { const { caption, fit } = moveLabel(name(english)); return `<span class="fit" style="--fit:${fit}">${caption.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`; };
export const item = (/** @type {string} */ id, /** @type {string} */ english) => (document.documentElement.lang === 'en' ? english : or(`item.${id}`, english));
export const itemName = (/** @type {string} */ id, /** @type {string} */ english) => or(`item.name.${id}`, english);
/** What a trait or an item did, from the words the engine wrote it down in. */
export const detail = (/** @type {any} */ event) => eventDetail(event, shared);
export const quote = (/** @type {string} */ id, /** @type {string} */ what, /** @type {string} */ english) => or(`leader.${id}.quote.${what}`, english);
export const role = (/** @type {string} */ id, /** @type {string} */ english) => or(`leader.${id}.title`, english);
export const verb = (/** @type {string} */ id) => OWN[`battle.${id}`] ?? id;
export const close = () => verb('close');
