// A move, played: `cast/<fighter>.js` holds that fighter's four, one function each, keyed by the engine's move id. Fetched when a
// team that has the fighter is dealt. A move with no file, or one that throws, plays its discipline's own attack.
import * as FX from '../fx.js';
import * as A from '../actors.js';
import { wait } from '../clock.js';
import { disc } from '../palette.js';
import { context, register, prime, clear, sweep } from './kit.js';

const FILES = /** @type {Record<string, () => Promise<any>>} */ (import.meta.glob('./cast/*.js')), MOVES = /** @type {Record<string, any>} */ ({});
export { prime, clear, sweep };
export async function loadMoves(/** @type {string[]} */ ids) { await Promise.all(ids.map(async (id) => { try { const m = await FILES[`./cast/${id}.js`]?.(); if (m) { MOVES[id] = m.default; register(id, m.shaders); } } catch (e) { console.error(`moves of ${id}`, e); } })); }
/** For the bench: put a file's moves in by hand. */
export function put(/** @type {string} */ id, /** @type {any} */ m) { MOVES[id] = m.default; register(id, m.shaders); }

/** Play one move to the moment its last blow has landed. `onHit(i, n)` fires for each. A support move has no blow. */
export async function play(/** @type {{ id: string, move: string, side: string, name: string, power?: number, hits?: number, miss?: boolean, support?: boolean, onHit?: (i: number, n: number) => void }} */ { id, move, side, name, power = 60, hits = 1, miss = false, support = false, onHit = () => {} }) {
  const f = MOVES[id]?.[move], to = A.foe(side), d = disc(name);
  if (!f) { if (support) { await A.windup(side, 220); FX.aura(side, d.hue); A.release(side, 0); await wait(380); } else { wait(230 + power * 0.6).then(() => A.shot(`hit${to}`, 420, { idle: 0 })); await FX.attack(name, side, { power, hits, miss, onHit }); } return; }
  const x = context({ id, side, name, power, hits, miss, onHit });
  if (!support) FX.gather(side, d, 12, 240);
  await A.windup(side, support ? 180 : 230);
  let failed = false;
  // a move may never hold the battle: one that throws or runs on is over, and its blow still lands
  await Promise.race([Promise.resolve().then(() => f(x)).catch((e) => { failed = true; console.error(`${id}.${move}`, e); }), wait(support ? 2600 : 4200)]);
  if (A.sides[side].a.charge > 0.5) A.release(side, 0.2);
  if (!support && !miss && !x.landed()) { if (!failed) console.warn(`${id}.${move} ended without its last blow`); A.shot(`hit${to}`, 200, { idle: 0 }); x.hit(x.hits - 1); }
}
