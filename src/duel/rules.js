// The duel's rules, pure and deterministic: no dice, no clock, no DOM. A round is two lines of three, played left to
// right. A card fights the card it faces, so where you stand it is its target, its turn and its matchup at once.
//
//   damage  = power x Reach / Proof x matchup x link, where power is the number printed on the card
//   matchup = the ring printed on every card: 1.5x on the next discipline, 0.67x on the previous, dual ones multiply
//   link    = a move that follows the previous column's move along the ring: 1.3x, then 1.6x
//   first   = support moves, then quick moves, then Pace. A card that falls or is stunned first does not strike
//   rest    = a move rests for the round after it is played
//
// What a card prints as a chance becomes certain when linked (a stun, every hit of a many-hit move), so luck is a plan.
export const RING = ['Infra', 'Agent', 'Data', 'Game', 'Shader', 'Type', 'Interface'];
export const LINK = [1, 1.3, 1.6];
const next = (d) => RING[(RING.indexOf(d) + 1) % RING.length];
export const follows = (a, b) => Boolean(a && b) && next(a) === b;
export const matchup = (d, defender) => defender.disciplines.reduce((x, e) => x * (next(d) === e ? 1.5 : next(e) === d ? 0.67 : 1), 1);

/** The slice's traits, each the sentence its card prints. `seeded` needs none: here no card's damage varies. */
const TRAIT = {
  'bday-land': { allHits: true }, 'princeton-td': { allHits: true }, powerlifting: { noStun: true }, jarhead: { relaunch: true }, elo: { upset: true },
};
export const traitOf = (f) => TRAIT[f.id] ?? {};

export const fresh = (def, uid) => ({ uid, def, hp: def.stats.hp, up: { atk: 0, def: 0, spd: 0 }, sure: false, rest: -1, relaunched: false });
export const alive = (c) => c.hp > 0;
export const isSupport = (m) => !m.power;
const stage = (n) => 1 + 0.25 * Math.max(-2, Math.min(3, n));

/** How many times a move lands: its sure hits, or every hit when it is linked or its card's trait says so. */
export function hitsOf(card, move, link) {
  if (!move.hits) return 1;
  const { min, max } = move.hits;
  return link > 0 || traitOf(card.def).allHits ? max : Math.max(1, Math.floor((min + max) / 2));
}
export function damage(a, b, move, link, guard = 0) {
  if (isSupport(move)) return 0;
  const reach = a.def.stats.atk * stage(a.up.atk), proof = b.def.stats.def * stage(b.up.def);
  let x = move.power * hitsOf(a, move, link) * (reach / proof) * matchup(move.discipline, b.def) * LINK[link];
  if (a.sure) x *= 1.5;
  if (move.executeThreshold && b.hp / b.def.stats.hp <= move.executeThreshold) x *= 1.5;
  if (traitOf(a.def).upset) x *= 2 * (1 - 1 / (1 + 10 ** ((b.def.total - a.def.total) / 400)));
  return Math.max(1, Math.round(x * (1 - guard)));
}
/** The links of a line: 0, 1 or 2 for each column. An empty column breaks the line. */
export function linksOf(line, plan) {
  let n = 0;
  return line.map((c, i) => {
    if (!c || !alive(c) || plan[i] == null) { n = 0; return 0; }
    const p = line[i - 1], d = c.def.moves[plan[i]].discipline;
    const prev = p && alive(p) && plan[i - 1] != null ? p.def.moves[plan[i - 1]].discipline : null;
    n = follows(prev, d) ? Math.min(2, n + 1) : 0;
    return n;
  });
}
const quick = (c, m) => [isSupport(m) ? 9 : m.priority ?? 0, c.def.stats.spd * stage(c.up.spd)];
export function youFirst(y, ym, r, rm) {
  const [a, s] = quick(y, ym), [b, t] = quick(r, rm);
  return a !== b ? a > b : s >= t;
}
/** Who a column faces: the card across, or the nearest one still standing (the left one when two are as near). */
export function facing(line, i) {
  for (const k of [0, -1, 1, -2, 2]) if (line[i + k] && alive(line[i + k])) return i + k;
  return -1;
}
export const choices = (c) => c.def.moves.map((_, i) => i).filter((i) => i !== c.rest);
const copy = (line) => line.map((c) => c && { ...c, up: { ...c.up } });

/**
 * Plays one round. `you` and `foe` are lines of three cards, `yp` and `fp` the move each column plays. Returns the new
 * lines and the beats in order, each with everything a stage needs to show it.
 */
export function play(you, foe, yp, fp) {
  const L = { you: copy(you), foe: copy(foe) }, P = { you: yp, foe: fp };
  const links = { you: linksOf(L.you, yp), foe: linksOf(L.foe, fp) };
  const guard = new Map(), stunned = new Set(), beats = [];
  const strike = (side, i, first) => {
    const c = L[side][i], to = side === 'you' ? 'foe' : 'you';
    if (!c || !alive(c)) return;
    const mi = P[side][i], m = c.def.moves[mi], link = links[side][i];
    if (stunned.has(c.uid)) { beats.push({ kind: 'stunned', side, i, uid: c.uid }); return; }
    c.rest = mi;
    const base = { side, i, uid: c.uid, move: mi, link, first };
    if (isSupport(m)) {
      const s = m.selfEffect, amt = s.amount, k = LINK[link];
      const b = /** @type {any} */ ({ kind: 'support', ...base, effect: s.type });
      if (s.type === 'barrier') { guard.set(c.uid, Math.min(0.85, amt * k)); b.value = guard.get(c.uid); }
      if (s.type === 'heal') { const h = Math.min(c.def.stats.hp - c.hp, Math.round(amt * k)); c.hp += h; b.value = h; b.hp = c.hp; }
      for (const [t, key] of [['atkUp', 'atk'], ['defUp', 'def'], ['spdUp', 'spd']]) if (s.type === t) { c.up[key] = Math.min(3, c.up[key] + amt + (link > 0 ? 1 : 0)); b.value = c.up[key]; }
      if (s.type === 'critUp') { c.sure = true; b.value = 1; }
      beats.push(b);
      return;
    }
    const t = facing(L[to], i);
    if (t < 0) return;
    const d = L[to][t], dmg = damage(c, d, m, link, (guard.get(d.uid) ?? 0) * (1 - (m.piercing ?? 0))), before = d.hp;
    const sure = c.sure; c.sure = false;
    let hp = Math.max(0, before - dmg), saved = false;
    if (hp === 0 && traitOf(d.def).relaunch && !d.relaunched) { hp = 1; d.relaunched = true; saved = true; }
    d.hp = hp;
    if (m.selfEffect?.type === 'critUp') c.sure = true;
    if (m.selfEffect?.type === 'spdUp') c.up.spd = Math.min(3, c.up.spd + 1);
    let stun = false;
    if (m.effect?.type === 'stun' && link > 0 && hp > 0 && !traitOf(d.def).noStun && first) { stunned.add(d.uid); stun = true; }
    beats.push({ kind: 'strike', ...base, to: t, target: d.uid, damage: dmg, hits: hitsOf(c, m, link), matchup: matchup(m.discipline, d.def), guarded: guard.has(d.uid), sure, before, hp, saved, stun, ko: hp === 0 });
  };
  for (let i = 0; i < 3; i++) {
    const y = L.you[i], f = L.foe[i], ya = y && alive(y), fa = f && alive(f);
    const yf = ya && (!fa || youFirst(y, y.def.moves[yp[i]], f, f.def.moves[fp[i]]));
    for (const [side, first] of yf ? [['you', true], ['foe', false]] : [['foe', true], ['you', false]]) {
      if (over(L)) break;
      strike(side, i, first);
    }
  }
  return { you: L.you, foe: L.foe, beats, links, over: over(L) };
}
export const over = ({ you, foe }) => (!foe.some((c) => c && alive(c)) ? 'you' : !you.some((c) => c && alive(c)) ? 'foe' : null);
export const total = (line) => line.reduce((n, c) => n + (c ? c.hp / c.def.stats.hp + (alive(c) ? 0.6 : 0) : 0), 0);

const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
export function* plans(line) {
  const opt = line.map((c) => (c && alive(c) ? choices(c) : [null]));
  for (const a of opt[0]) for (const b of opt[1]) for (const c of opt[2]) yield [a, b, c];
}
/** Every line a side can take: its orders times its moves. */
export function* lines(line) { for (const o of ORDERS) { const l = o.map((k) => line[k]); for (const p of plans(l)) yield { line: l, plan: p }; } }

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/**
 * The rival commits first and in the open. It does not know where you will stand, so it weighs its lines against a few
 * line-ups you might take, then plays one of its better ones: `nerve` 0 is any of them, 1 always the strongest.
 */
export function intend(foe, you, rand, nerve = 0.5) {
  const all = [...lines(you)], sample = Array.from({ length: 8 }, () => all[Math.floor(rand() * all.length)]);
  const scored = [...lines(foe)].map((o) => {
    let s = 0;
    for (const y of sample) { const r = play(y.line, o.line, y.plan, o.plan); s += total(r.foe) - total(r.you); }
    return { ...o, s };
  }).sort((x, y) => y.s - x.s);
  return scored[Math.floor(rand() * (1 - nerve) * scored.length)];
}
/** The strongest answer to a shown line: the CPU's own play, and the page's "Suggest". */
export function best(you, foe, fp) {
  let top = /** @type {any} */ (null);
  for (const o of lines(you)) { const r = play(o.line, foe, o.plan, fp), s = total(r.you) - total(r.foe); if (!top || s > top.s) top = { ...o, s }; }
  return top;
}
