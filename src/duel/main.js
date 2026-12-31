// The duel's flow: deal two teams of three, go to the rival's ground, bring the leads on, ask for a command, play the
// engine's events for the turn as one sequence, and again until one side has no card standing. The engine decides
// everything; this file only shows it. Captions never hold a turn up: the next thing starts as soon as it can be seen.
import { E, ready, rules } from './engine.js';
import { damageSteps } from '../battle/engine.js';
import * as G from './gfx.js';
import * as W from './world.js';
import * as A from './actors.js';
import * as FX from './fx.js';
import * as H from './hud.js';
import * as D from './deck.js';
import * as O from './opening.js';
import * as T from './trainers.js';
import * as M from './moves/index.js';
import { model, loadModel } from './models/index.js';
import { wait, freeze, slow, tween, ease, setSpeed, setHurry } from './clock.js';
import { disc, STATUS } from './palette.js';
import * as N from './words.js';
import { CAST, faceIn, reprint } from './cast.js';
import { initSound, cards as soundCards, sfx, sig, music, stopMusic } from './audio.js';
import { installTips } from '../scripts/tip.js';

installTips();

/** @returns {any} */
const $ = (/** @type {string} */ s, /** @type {any} */ e = document) => e.querySelector(s);
/** @type {Record<string, any>} */
// `say` is one of the page's own lines, in its language (words.js)
const root = $('.duel'), say = N.t, q = new URLSearchParams(location.search), hash = new URLSearchParams(location.hash.slice(1)), asked = (/** @type {string} */ k) => hash.get(k) ?? q.get(k), SPEED_KEY = 'kevin-liu-studio:duel-speed', SPEEDS = [1, 1.5, 2];

/** @type {any} */ let match = null;
let run = 0, seen = new Set([0]), stopParty = () => {};
const sideOf = (/** @type {string} */ uid) => uid.split(':')[0] ?? 'player', slotOf = (/** @type {string} */ uid) => Number(uid.split(':')[1]);
const who = (/** @type {string} */ id) => CAST[id] ?? { id, title: id, energy: '#c9c2b8', deep: '#3a332c', card: '' };
const idOf = (/** @type {string} */ uid) => match.state.teams[sideOf(uid)][slotOf(uid)], titleOf = (/** @type {string} */ uid) => who(idOf(uid)).title;
const named = (/** @type {string} */ side, /** @type {string} */ t) => (side === 'rival' ? say('rivalCard', { card: t }) : t);
const esc = (/** @type {any} */ s) => String(s).replace(/[&<>"]/g, (c) => /** @type {any} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nameOf = (/** @type {string} */ side, /** @type {string} */ uid) => named(side, titleOf(uid));
const B = (/** @type {any} */ s) => `<b>${esc(s)}</b>`;
/** A finger feels a blow land, on a phone that can. */
const buzz = (/** @type {number} */ ms) => { if (H.fingers.matches && !G.calm.matches) navigator.vibrate?.(ms); };
/** A fighter as it stands: a card that changes form (Princeton TD's towers) comes with the form and the level it is in. */
const asIs = (/** @type {any} */ f) => (f.form ? { ...who(f.id), form: f.form, level: f.level, accent: rules.formOf(f)?.accent } : who(f.id));
/** The line over the field and the same line in the log, given as how to write it: the log is written again in another language. */
const tell = (/** @type {() => string} */ line, kind = '', opts = {}) => { H.log(line, kind); return H.caption(line(), opts); };

const plateOf = (/** @type {string} */ side, /** @type {any} */ st) => { const s = st.sides[side], f = s.team[s.active]; return { title: who(f.id).title, as: towerOf(f), disciplines: E.fighterDef(f.id, f).disciplines, hp: f.hp, maxHp: f.maxHp, status: f.status, stages: f.stages, team: s.team.map((/** @type {any} */ t, /** @type {number} */ i) => ({ hp: t.hp, active: i === s.active, card: who(t.id).card })) }; };
/** Its tower, in a few words: which, and how high. */
const levelOf = (/** @type {any} */ level) => N.battle('level', { n: String(level).toUpperCase() });
const towerOf = (/** @type {any} */ f) => { const at = f.form && rules.formOf(f); return at ? `${N.name(at.name)} · ${levelOf(f.level)}` : ''; };
/** What each plate shows, which is behind the engine while a turn plays. */
const shown = /** @type {Record<string, any>} */ ({});
/** A fighter whose ability is ready is lit until it uses it. */
function glow(/** @type {string} */ side, st = match.state) {
  const s = st.sides[side], f = s.team[s.active], def = E.fighterDef(f.id, f), a = def.ability;
  FX.charged(side, a && !f.form && f.hp > 0 && A.sides[side].out && f.pp?.[E.ABILITY] && E.abilityReady(f) ? disc(a.discipline === 'Neutral' ? def.disciplines[0] : a.discipline) : null);
}
function plate(/** @type {string} */ side, st = match.state) {
  const s = st.sides[side], f = s.team[s.active]; shown[side] = st;
  FX.status(side, f.hp > 0 && A.sides[side].out ? f.status : null);
  glow(side, st);
  H.plate(side, plateOf(side, st)); table(st);
}

/** A trainer says one of its own lines. */
function speak(/** @type {string} */ side, /** @type {string} */ what, ms = 1900) { const r = T.two[side].who; if (!r?.quotes[what]) return; T.talk(side, ms * 0.7); H.bubble(side, { name: r.name, accent: r.accent, text: () => N.quote(r.id, what, r.quotes[what]), ms, at: () => T.head(side) }); }
G.onFrame(() => H.follow());

// ---------------------------------------------------------------- one turn, shown
async function present(/** @type {any[]} */ events, id = run) {
  for (let i = 0; i < events.length && id === run; i++) {
    const e = events[i], st = e.state ?? match.state;
    switch (e.kind) {
      case 'turn': H.log(() => say('turn', { n: e.turn }), 'turn'); A.guard('player', false); A.guard('rival', false); break;
      case 'switch': await doSwitch(e, st); break;
      case 'move': {
        let j = i + 1;
        while (j < events.length && ['trait', 'crit', 'hit', 'miss'].includes(events[j].kind) && events[j].side === e.side) j++;
        while (j < events.length && events[j].kind === 'trait' && ['hit', 'crit'].includes(events[j - 1]?.kind)) j++;
        await doMove(e, events.slice(i + 1, j)); i = j - 1; break;
      }
      case 'transform': await doTransform(e, st); break;
      case 'guard': { sfx('bt.guard'); tell(() => say('braces', { card: B(nameOf(e.side, e.fighter)) })); A.guard(e.side, true); FX.ring(A.AT[e.side], '#8fd0ff', { r: 2.6 }); await wait(420); break; }
      case 'item': {
        const t = sideOf(e.target), on = st.sides[t].active === slotOf(e.target), f = st.sides[t].team[slotOf(e.target)]; sfx(`bt.item.${e.item}`);
        tell(() => say(e.side === 'player' ? 'youUse' : 'rivalUses', { item: B(N.itemName(e.item, e.name)), card: B(titleOf(e.target)) }));
        if (on) { FX.heal(t); A.bob(t, true); if (e.hp && e.hp[1] !== e.hp[0]) { H.pop(() => A.spot(t), `+${e.hp[1] - e.hp[0]}`, 'heal'); await H.health(t, e.hp[0], e.hp[1], f.maxHp); } else await wait(420); } else await wait(620);
        plate(t, st); break;
      }
      case 'status': await doStatus(e, st); break;
      case 'effect': await doEffect(e, st); break;
      case 'trait': { const d = disc(E.fighterDef(idOf(e.fighter)).disciplines[0]); sfx('bt.trait'); H.shout(N.name(e.trait), 'trait', d.light); H.log(() => { const more = N.detail(e); return `${esc(nameOf(e.side, e.fighter))}: ${esc(N.name(e.trait))}${more ? ` (${esc(more)})` : ''}`; }); if (e.trait === 'Relaunch') await H.caption(say('relaunched', { card: B(nameOf(e.side, e.fighter)) }), { hold: 0.4 }); else await wait(240); break; }
      case 'ko': {
        const id = idOf(e.fighter); FX.status(e.side, null); FX.charged(e.side, null); A.shot(`hit${e.side}`, 260); sig(id, 'ko', 'bt.ko'); tell(() => say('down', { card: B(nameOf(e.side, e.fighter)) }), 'ko'); buzz(60); if (!G.calm.matches) slow(0.4, 420);
        T.wince(e.side); if (match.phase !== 'over') speak(e.side, 'hit', 1700); FX.ko(e.side, who(id).energy); await A.faint(e.side); plate(e.side, st); await wait(160); break;
      }
      default: break;
    }
  }
}

async function doSwitch(/** @type {any} */ e, /** @type {any} */ st) {
  if (e.reason === 'lead') return;
  const side = e.side, slot = slotOf(e.to), c = asIs(st.sides[side].team[slotOf(e.to)]);
  if (e.from && st.sides[side].team[slotOf(e.from)]?.hp > 0) { H.caption(say(side === 'player' ? 'back' : 'rivalBack', { card: B(titleOf(e.from)) })); sfx('bt.switch.fly'); FX.status(side, null); FX.charged(side, null); T.act(side, 'command', 520); await A.recall(side, { to: T.hand(side) }); }
  if (side === 'rival') seen.add(slot);
  await bring(side, c, () => say(side === 'player' ? 'go' : 'rivalGo', { card: B(c.title) }), st);
}
/** A card comes in: thrown, opened, seen. */
/** A trainer, close, from the court: their own pose, and their name. */
async function meet(/** @type {string} */ side) {
  const { who: t, root: at } = T.two[side], p = at.position, d = A.AT[A.foe(side)].clone().sub(p).setY(0).normalize(), off = G.V(-d.z, 0, d.x).multiplyScalar(side === 'player' ? 0.9 : -0.9), from = (/** @type {number} */ k, /** @type {number} */ y) => p.clone().addScaledVector(d, k).add(off).setY(y), to = p.clone().addScaledVector(off, -0.4).setY(1.35);
  A.shot([from(5.4, 0.8), to], 0, { idle: 0 }); A.shot([from(4.3, 1.25), to], 1100, { idle: 0 }); T.act(side, 'greet', 1100); sfx('bt.switch.fly'); speak(side, 'enter', 1200);
  await O.name({ text: t.name, sub: N.role(t.id, t.title), color: t.accent, side }, 820);
}
/** A lead's own entrance: seen from the ground as it bursts out of its card, with its name. */
async function hero(/** @type {string} */ side, /** @type {any} */ c, /** @type {() => string} */ line, /** @type {any} */ st) {
  await A.cast(side, c); H.caption(line()); H.log(line, 'switch'); A.shot(`see${side}`, 0, { idle: 0 }); await T.toss(side); sfx('bt.launch'); A.shot(`hero${side}`, 330, { idle: 0 }); let named = Promise.resolve();
  await A.enter(side, { from: T.hand(side), onOpen: () => { FX.arrive(side, c.energy); FX.pillar(A.AT[side], c.energy, { r: 1.7, ms: 760 }); A.shake(0.7); buzz(30); sig(c.id, 'entrance', 'bt.switch.fly'); A.shot(`hero${side}2`, 1300, { idle: 0, curve: ease.out }); named = O.name({ text: c.title, sub: towerOf(st.sides[side].team[st.sides[side].active]) ?? '', marks: E.fighterDef(c.id).disciplines, color: c.energy, side, art: c.art, big: true }, 1050).then(() => plate(side, st)); } });
  await wait(260); A.signal(side, 'strike', 1, 220).then(() => A.signal(side, 'strike', 0, 420, ease.inOut)); await named;
}
async function bring(/** @type {string} */ side, /** @type {any} */ c, /** @type {() => string} */ line, st = match.state) {
  await A.cast(side, c); H.caption(line()); H.log(line, 'switch'); A.shot(`see${side}`, 460, { idle: 0 }); await T.toss(side); sfx('bt.launch');
  await A.enter(side, { from: T.hand(side), onOpen: () => { FX.arrive(side, c.energy); plate(side, st); A.shake(0.45); sig(c.id, 'entrance', 'bt.switch.fly'); } });
}

/** A tower goes up, or grows: the engine fires its first shot in the move that follows. */
async function doTransform(/** @type {any} */ e, /** @type {any} */ st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], c = asIs(f), up = e.change === 'upgrade', line = () => `${B(nameOf(side, e.fighter))}: ${esc(N.battle(up ? 'verb.upgrade' : 'verb.build', {}))} · ${B(N.name(e.name))} · ${esc(levelOf(e.to.level))}`;
  sfx('bt.launch'); tell(line, side); A.shot(`see${side}`, 360, { idle: 0 }); T.act(side, 'command', 700);
  await A.morph(side, c, { onChange: () => { FX.arrive(side, e.accent); A.shake(up ? 0.7 : 0.5); H.shout(up ? levelOf(e.to.level) : N.name(e.name), 'strong', e.accent); sfx('bt.fx.statup'); plate(side, st); buzz(25); } });
  await wait(260);
}

async function doMove(/** @type {any} */ e, /** @type {any[]} */ group) {
  // a card's ability comes once a battle, so it is announced: the card's own face crosses the field with its name
  if (e.move.index === E.ABILITY) { FX.charged(e.side, null); sfx('bt.launch'); await H.cutin({ side: e.side, name: e.move.name, art: who(e.card).art, color: who(e.card).energy, still: G.calm.matches }); }
  const side = e.side, to = A.foe(side), d = e.move.discipline === 'Neutral' ? 'Infra' : e.move.discipline, hue = disc(d), hit = group.find((x) => x.kind === 'hit'), miss = group.find((x) => x.kind === 'miss'), crit = group.some((x) => x.kind === 'crit'), n0 = () => named(side, who(e.card).title);
  H.log(() => say('used', { card: B(n0()), move: B(N.name(e.move.name)) }), side); H.caption(say('used', { card: B(n0()), move: `<b style="color:${hue.light}">${esc(N.name(e.move.name))}</b>` }));
  for (const t of group.filter((x) => x.kind === 'trait')) { sfx('bt.trait'); H.shout(N.name(t.trait), 'trait', hue.light); }
  T.act(side, (e.power ?? 0) >= 90 ? 'special' : 'command', 900); if ((e.power ?? 0) >= 90) speak(side, 'special', 1500);
  sig(e.card, e.move.id, e.power ? `bt.disc.${d.toLowerCase()}.charge` : 'bt.support');
  if (!hit && !miss) { A.shot(`see${side}`, 360, { idle: 0 }); await M.play({ id: e.card, move: e.move.id, side, name: d, support: true }); return; }
  const tgt = sideOf((hit ?? miss).target), tf = (hit?.state ?? match.state).sides[tgt].team[slotOf((hit ?? miss).target)];
  const eff = hit?.effectiveness ?? 1, share = hit ? Math.min(1, hit.damage / tf.maxHp) : 0, power = e.power ?? 60, missed = Boolean(miss && !hit), strong = eff > 1.01, weak = eff < 0.99, hits = Math.max(1, hit?.hits ?? 1);
  A.shot(side, 340, { idle: 0 });
  // a move of several blows takes the health a share at a time, and says the whole of it on the last
  const steps = hit ? damageSteps(hit) : [];
  /** @type {Promise<any>} */ let bar = Promise.resolve();
  const landed = async () => {
    if (share > 0.22 || crit) T.wince(to); A.struck(to, share); FX.land(d, to, { hard: share, crit, strong, weak }); A.shake(0.35 + share * 0.9 + (crit ? 0.3 : 0)); A.kick(to, 0.12 + share * 0.5);
    sfx(`bt.disc.${d.toLowerCase()}.hit`); sfx(crit ? 'bt.crit' : hits > 1 ? 'bt.hit.multi' : share > 0.33 ? 'bt.hit.heavy' : share > 0.15 ? 'bt.hit.medium' : 'bt.hit.light', { intensity: share });
    H.pop(() => A.spot(to), `${hit.damage}`, crit ? 'crit' : strong ? 'strong' : weak ? 'weak' : ''); buzz(crit ? 45 : share > 0.2 ? 25 : 12); if (crit) H.shout(say('crit'), 'crit'); else if (strong) { H.shout(say('strong'), 'strong', hue.light); sfx('bt.strong'); } else if (weak) { H.shout(say('weak'), 'weak'); sfx('bt.resisted'); }
    bar = H.health(tgt, hit.hp[0], hit.hp[1], tf.maxHp, 300 + share * 420); await freeze(crit ? 130 : share > 0.3 ? 95 : 55);
  };
  await M.play({ id: e.card, move: e.move.id, side, name: d, power, hits, miss: missed, onHit: (i, n) => { if (i < n - 1) { const s = steps[i]; FX.tap(d, to); A.shake(0.28); A.flash(to, '#ffffff', 0.7, 80); sfx(`bt.disc.${d.toLowerCase()}.hit`); if (s) { H.pop(() => A.spot(to), `${s.damage}`, 'tap'); H.step(tgt, s.hp); } } else landed(); } });
  if (missed) { sfx('bt.miss'); H.shout(say('missed'), 'weak'); H.log(() => say('dodged', { card: B(named(tgt, who(tf.id).title)) })); await wait(420); }
  else { H.log(() => [say('lost', { card: B(named(tgt, who(tf.id).title)), n: Math.round((100 * hit.damage) / tf.maxHp) }), hits > 1 && say('inHits', { n: hits }), crit && say('crit'), strong ? say('strong') : weak && say('weak')].filter(Boolean).join(' · ')); await bar; plate(tgt, hit.state ?? match.state); await wait(130); }
}

async function doEffect(/** @type {any} */ e, /** @type {any} */ st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], on = st.sides[side].active === slotOf(e.fighter) && A.sides[side].out, nm = () => nameOf(side, e.fighter), t = e.effect;
  if (/Up$/.test(t) && t !== 'critUp') {
    const key = t.replace('Up', ''), up = (e.amount ?? 1) > 0, w = () => N.stat(key); sfx('bt.fx.statup'); if (on) { A.bob(side, up); FX.rise(side, up); H.pop(() => A.spot(side), `${w()} ${up ? '+' : '−'}${Math.abs(e.amount)}`, up ? 'stat' : 'down'); }
    plate(side, st); tell(() => say(up ? (Math.abs(e.amount) > 1 ? 'wayUp' : 'up') : 'dn', { card: B(nm()), stat: w() })); await wait(480);
  } else if (/^(atk|def|spd)Down$/.test(t)) { const w = () => N.stat(t.slice(0, 3)); sfx('bt.fx.recoil'); if (on) { A.bob(side, false); FX.rise(side, false); H.pop(() => A.spot(side), `${w()} −${e.amount}`, 'down'); } plate(side, st); tell(() => say('dn', { card: B(nm()), stat: w() })); await wait(480); }
  else if (t === 'refill' || t === 'wipe') { const line = () => N.battle(`ability.${t}`, { n: e.amount }); sfx(t === 'wipe' ? 'bt.fx.recoil' : 'bt.fx.statup'); if (on) { if (t === 'wipe') A.guard(side, false); A.bob(side, t !== 'wipe'); FX.rise(side, t !== 'wipe', t === 'wipe' ? undefined : '#8fd0ff'); } plate(side, st); tell(() => `${B(nm())}: ${esc(line())}`); await wait(480); }
  else if (t === 'critUp') { sfx('bt.fx.critup'); if (on) { A.bob(side); FX.rise(side, true, '#ffd931'); } tell(() => say('critUp', { card: B(nm()) })); await wait(480); }
  else if (t === 'barrier') { sfx('bt.fx.barrier'); if (on) { A.guard(side, true); FX.ring(A.AT[side], '#8fd0ff', { r: 2.8 }); } tell(() => say('barrier', { card: B(nm()) })); await wait(460); }
  else if (t === 'heal' || t === 'drain') { sfx('bt.fx.heal'); tell(() => say('restores', { card: B(nm()), n: e.amount })); if (on && e.hp && e.hp[1] > e.hp[0]) { FX.heal(side); H.pop(() => A.spot(side), `+${e.hp[1] - e.hp[0]}`, 'heal'); await H.health(side, e.hp[0], e.hp[1], f.maxHp, 380); } else await wait(300); plate(side, st); }
  else if (t === 'recoil') { sfx('bt.fx.recoil'); tell(() => say('recoil', { card: B(nm()), n: e.amount })); if (on && e.hp) { A.struck(side, 0.12); H.pop(() => A.spot(side), `${e.amount}`, 'weak'); await H.health(side, e.hp[0], e.hp[1], f.maxHp, 300); } plate(side, st); }
}

async function doStatus(/** @type {any} */ e, /** @type {any} */ st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], s = STATUS[e.status] ?? { name: e.status, hue: '#ffffff' }, nm = () => nameOf(side, e.fighter);
  if (e.change === 'applied') { sfx(`bt.status.${e.status}`); FX.ring(A.AT[side], s.hue, { r: 2.8 }); FX.pillar(A.AT[side], s.hue); A.flash(side, s.hue, 0.9, 320); plate(side, st); tell(() => say(/** @type {any} */ ({ burn: 'burning', poison: 'poisoned', sleep: 'slept', stun: 'stunned' })[e.status], { card: B(nm()) })); await wait(520); }
  else if (e.change === 'tick') { sfx(`bt.status.${e.status}.tick`); A.flash(side, s.hue, 0.8, 240); A.struck(side, 0.08); H.caption(say('hurt', { card: B(nm()), status: N.condition(e.status) })); if (e.damage) H.pop(() => A.spot(side), `${e.damage}`, 'weak'); if (e.hp) await H.health(side, e.hp[0], e.hp[1], f.maxHp, 300); plate(side, st); }
  else if (e.change === 'skip') { sfx('bt.status.skip'); A.bob(side, false); tell(() => say(e.status === 'sleep' ? 'asleep' : 'stuck', { card: B(nm()) })); await wait(620); }
  else if (e.change === 'cleared') { sfx('bt.status.clear'); plate(side, st); tell(() => say('shook', { card: B(nm()), status: N.condition(e.status) })); await wait(420); }
}

// ---------------------------------------------------------------- asking
/** Leave the interface its room: the view is centred in what the plates and the deck leave free. On an upright phone
 * the field gets the deck's place back while a turn plays; on its side the deck stands in the two corners the thumbs reach. */
let first = true, toured = false;
for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { if (root.dataset.phase === 'intro') setHurry(3.5); }, { capture: true, passive: true });
function room() {
  const small = H.small.matches, tall = innerHeight > innerWidth, plate = $('.plate.rival').offsetHeight || 58, asking = root.dataset.phase === 'command';
  const deck = $('.deck').offsetHeight, to = root.dataset.phase === 'end' ? { top: 0, bottom: small && !tall ? 10 : deck * (tall ? 1 : 0.8) } : small && tall ? { top: plate + 8, bottom: asking ? deck + plate + 24 : plate + 92 } : small ? { top: 14, bottom: asking ? 26 : 10 } : { top: 0, bottom: 140 }, from = { top: G.free.top, bottom: G.free.bottom };
  if (asking) root.style.setProperty('--deckh', `${deck}px`);
  if (from.top === to.top && from.bottom === to.bottom) return;
  tween(first ? 0 : 320, (t) => { G.free.top = from.top + (to.top - from.top) * t; G.free.bottom = from.bottom + (to.bottom - from.bottom) * t; G.aimView(); }, ease.inOut); first = false;
}
let upright = innerHeight > innerWidth;
// a phone turned over is another picture: the camera goes to where that one is taken from
addEventListener('resize', () => { room(); const now = innerHeight > innerWidth; if (now !== upright) { upright = now; if (root.dataset.phase === 'command') setTimeout(() => { if (root.dataset.phase === 'command') A.shot('wide', 300); }, 340); } });
// your plate stands on the deck on an upright phone, whatever the deck holds
new ResizeObserver(() => { if (root.dataset.phase === 'command') room(); }).observe($('.deck'));
const command = () => { root.dataset.phase = 'command'; for (const side of ['player', 'rival']) glow(side); A.shot('wide', 420); showReplay(); };
/** Let go of a question nobody will answer, because another battle starts or the last turn is shown again. */
/** @type {(v?: any) => void} */ let leaveAsk = () => {};
/** How to draw what the deck holds again, while it holds something. */
/** @type {(() => any) | null} */ let redraw = null;
const away = () => { redraw = null; D.away(); };
/** The weight you last set on a move that takes one (Katagami's Weight Axis). */
let weight = 0;
const figure = (/** @type {any} */ v) => `/battle/media/figures/princeton-td/forms/${v.form}-${v.level}.webp`;
/** Princeton TD's towers as the deck shows them: what stands, and every one that can go up now. */
function towersOf(/** @type {any} */ f, /** @type {any} */ foe, /** @type {boolean} */ active) {
  const at = f.form && rules.formOf(f); if (!at) return null; const level = levelOf;
  const list = !active ? [] : match.legal().filter((/** @type {any} */ a) => a.kind === 'build' || a.kind === 'upgrade').sort((/** @type {any} */ a, /** @type {any} */ b) => (a.kind === 'upgrade' ? 0 : 1) - (b.kind === 'upgrade' ? 0 : 1)).map((/** @type {any} */ act) => {
    const v = rules.towerPreview(match.state, 'player', act), n = v.numbers[0], m = v.moves[0]; return { act, up: act.kind === 'upgrade', name: N.name(v.name), level: level(v.level), art: figure(v), accent: rules.forms[f.id].forms[v.form].accent, move: m.name, feature: m.feature, power: n.power, hits: n.hits, damage: n.damage, share: Math.min(100, Math.round((100 * n.damage) / foe.maxHp)) };
  });
  return { name: N.name(at.name), role: at.role, level: level(f.level), accent: at.accent, art: figure(f), left: f.upgrades, list };
}
/** Everything the deck needs to know of your three cards, against the one they face. */
function hand(/** @type {any} */ pick, /** @type {boolean} */ must) {
  const st = match.state, s = st.sides.player, foe = st.sides.rival.team[st.sides.rival.active], theirs = E.fighterDef(foe.id, foe).disciplines, legal = match.legal();
  const expect = (/** @type {any} */ f, /** @type {any} */ m) => { if (!m?.power) return null; try { return E.expectedDamage(f, foe, m, m.axis ? weight || m.axis.default : undefined); } catch { return null; } };
  const team = s.team.map((/** @type {any} */ f, /** @type {number} */ slot) => {
    const def = E.fighterDef(f.id, f), c = who(f.id), active = slot === s.active; if (!weight) weight = def.moves.find((/** @type {any} */ m) => m.axis)?.axis.default ?? 0;
    return { slot, active, id: f.id, title: c.title, card: c.card, art: c.art, energy: c.energy, hp: f.hp, maxHp: f.maxHp, disciplines: def.disciplines, trait: def.trait, pace: Math.sign(E.effectiveSpeed(f) - E.effectiveSpeed(foe)), best: Math.max(...def.disciplines.map((/** @type {string} */ d) => E.matchup(d, theirs))),
      can: must ? f.hp > 0 && !active : legal.some((/** @type {any} */ a) => a.kind === 'switch' && a.to === slot), moves: def.moves.map((/** @type {any} */ m, /** @type {number} */ index) => ({ ...m, index, pp: f.pp[index], of: m.pp, e: expect(f, m) })), tower: towersOf(f, foe, active && !must),
      ability: !f.form && def.ability && { ...def.ability, index: E.ABILITY, e: expect(f, def.ability), state: !f.pp[E.ABILITY] ? 'used' : E.abilityReady(f) ? 'ready' : 'charging' } };
  });
  const me = s.team[s.active];
  return { must, team, foe: { title: who(foe.id).title, hp: foe.hp, max: foe.maxHp, disciplines: theirs }, matchup: E.matchup, legal: must ? [] : legal, kit: match.kit('player'), kitLeft: E.KIT_USES - st.stats.player.items, kitAll: E.KIT_USES, weight, keep: (/** @type {number} */ w) => { weight = w; },
    weigh: (/** @type {any} */ m, /** @type {number} */ w) => ({ ...E.moveNumbers(me, m, w), damage: E.expectedDamage(me, foe, m, w).damage }), pick: (/** @type {any} */ a) => { sfx('bt.ui.confirm'); buzz(8); pick(a); }, auto: () => { sfx('bt.ui.confirm'); buzz(8); pick('auto'); } };
}
/** @returns {Promise<any>} */
const ask = (must = false) => new Promise((resolve) => { leaveAsk = (v = null) => resolve(v); command(); redraw = () => D.ask(hand(resolve, must)); redraw(); room(); });

// ---------------------------------------------------------------- where: the arena chosen, or the rival lead's own ground
/** The arenas, in the order they are picked from: one for each discipline, and the card table. */
const ARENAS = ['Data', 'Type', 'Interface', 'Game', 'Infra', 'Agent', 'Shader', 'Mat'];
/** The one asked for by the address or picked in this battle; none leaves it to the rival's lead, with the table once in eight. */
let arena = ARENAS.find((a) => a === asked('place')) ?? '';
const segs = /** @type {any[]} */ ([...document.querySelectorAll('.modes [data-where]')]);
/** The address holds the battle: its teams, its seed and every command so far, so a reload or a shared link opens on the same
 * turn, and the header's links carry it to the other two (../battle/main.js reads and writes the same). Leave gives the wall its team back. */
function save() {
  const at = new URLSearchParams(location.search); for (const k of ['team', 'rival', 'seed', 'trainer', 'mode', 'place']) at.delete(k);
  const rec = match.record(), over = match.phase === 'over', hash = rules.toHash({ ...rec, forms: Boolean(match.forms), stamp: true }) + (!match.forms && rules.needsForms(match.team, match.rival) ? '&forms=0' : ''), go = hash + (!over && hash.includes('&log=') ? '&resume=1' : '');
  const own = go + (arena ? `&place=${arena}` : ''), path = location.pathname + (at.size ? `?${at}` : '');
  history.replaceState(history.state, '', path + own);
  const [mine, theirs] = [T.two.player.who?.id, T.two.rival.who?.id];
  for (const a of segs) a.href = a.dataset.where === 'arena' ? path + own : `${root.dataset.classic}${go}&mode=${a.dataset.where === 'mat' ? 'mat' : 'arena'}${mine && theirs ? `&leaders=${mine},${theirs}` : ''}`;
  for (const a of /** @type {any} */ (document.querySelectorAll('header.top .brand, header.top [data-home]'))) a.href = `${root.dataset.home}#you=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}`;
  // the current place and another language both keep the match in hand
  for (const a of /** @type {any} */ (document.querySelectorAll('header.top .links [aria-current=page]'))) a.hash = location.hash;
  // another language stands where this one does, on the first turn and on the result too; a finished battle's own address still plays it through
  for (const a of /** @type {any} */ (document.querySelectorAll('#lang-menu a'))) a.hash = go.includes('&resume=1') ? go : `${go}&resume=1`;
}
addEventListener('hashchange', () => location.reload());
/** Go to where this battle stands. Returns the place's name. */
const placeFor = (/** @type {string} */ lead) => arena || (match.seed % 8 === 7 ? 'Mat' : E.fighterDef(lead).disciplines[0]);
async function go(/** @type {string} */ lead) { const name = await W.travel(placeFor(lead)); A.frames(W.here().shots); H.cloths(W.here().cloth); H.arenaName(name); if (match) table(); return name; }
/** The card table shows both teams' cards as they stand. */
function table(st = match.state) { W.here().sync?.(Object.fromEntries(['player', 'rival'].map((side) => [side, st.sides[side].team.map((/** @type {any} */ f, /** @type {number} */ i) => ({ id: f.id, face: () => A.faceOf(who(f.id)), hp: f.hp / f.maxHp, active: i === st.sides[side].active, seen: side === 'player' || seen.has(i) }))]))); }
const pause = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
// The header prints the battle's keys twice, in its pill and in the More sheet (../components/Header.astro). Both copies are one key.
const keys = (/** @type {string} */ name) => /** @type {any[]} */ ([...document.querySelectorAll(`header.top [data-key="${name}"]`)]);
const closeMore = () => $('#more-sheet:popover-open')?.hidePopover();
/** Speed changes in place, so its sheet stays open; the others show something under it. */
const onKey = (/** @type {string} */ name, /** @type {() => void} */ fn, stay = false) => { for (const b of keys(name)) b.onclick = () => { if (!stay) closeMore(); fn(); }; };
let moving = false;
/** Change the arena under a battle that goes on. */
async function switchTo(/** @type {string} */ to) {
  if (moving || !match || root.dataset.phase === 'load') return; moving = true; const was = arena; arena = to; save();
  root.dataset.veil = ''; H.quiet(); await pause(200); G.hold(true);
  try { await go(match.state.teams.rival[0]); T.stand(W.here().stand); room(); A.shot(root.dataset.phase === 'end' ? 'won' : 'wide', 0); await G.compile(G.scene); }
  catch (err) { console.error(err); arena = was; save(); } // the line dropped: the field that was up stays up
  G.hold(false); await G.drawn(); delete root.dataset.veil; moving = false;
}
const places = $('.arenas'), openPlaces = (/** @type {boolean} */ on) => { places.hidden = !on; $('.where').setAttribute('aria-expanded', String(on)); if (on) { openPick(false); H.arenas(ARENAS, placeFor(match.state.teams.rival[0]), (/** @type {string} */ to) => { openPlaces(false); $('.where').focus({ preventScroll: true }); switchTo(to); }); } };
$('.where').onclick = () => { if (match) openPlaces(places.hidden); };
const picker = $('.pick'), backToTrainer = () => keys('trainer').find((b) => b.offsetParent)?.focus({ preventScroll: true });
const openPick = (/** @type {boolean} */ on) => { picker.hidden = !on; for (const b of keys('trainer')) b.setAttribute('aria-expanded', String(on)); if (on) H.trainers(T.ROSTER, T.two.player.who?.id, async (/** @type {string} */ id) => { await T.choose(id); H.me(T.two.player.who); save(); openPick(false); backToTrainer(); speak('player', 'enter', 1500); }); };
onKey('trainer', () => openPick(picker.hidden));
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!picker.hidden) { openPick(false); backToTrainer(); } if (!places.hidden) { openPlaces(false); $('.where').focus({ preventScroll: true }); } });
addEventListener('pointerdown', (/** @type {any} */ e) => { if (!picker.hidden && !e.target.closest('.pick, [data-key=trainer]')) openPick(false); if (!places.hidden && !e.target.closest('.arenas, .where')) openPlaces(false); if (H.small.matches && root.hasAttribute('data-log') && !e.target.closest('.log, [data-key=log]')) showLog(); });

// ---------------------------------------------------------------- showing it again
const first1 = () => match.events[1]?.state ?? match.state;
/** The turn just played: what stood before it, and its events. */
const lastTurn = () => { const k = match?.events.findLastIndex((/** @type {any} */ e) => e.kind === 'turn') ?? -1; return k > 0 ? { from: match.events[k - 1].state, events: match.events.slice(k) } : null; };
const showReplay = () => { for (const b of keys('replay')) b.disabled = root.dataset.phase !== 'command' || !lastTurn(); };
/** Stand both sides as they were at a moment, with nobody walking on. */
async function stageAs(/** @type {any} */ st) {
  root.dataset.veil = ''; await pause(200); FX.clear(); M.sweep(); H.quiet();
  for (const side of ['player', 'rival']) { const f = st.sides[side].team[st.sides[side].active]; A.guard(side, false); await A.cast(side, asIs(f)); if (f.hp > 0) A.place(side); plate(side, st); T.act(side, 'idle', 0); }
  T.stand(W.here().stand); A.shot('wide', 0); room(); delete root.dataset.veil;
}
async function rewatch(/** @type {any[]} */ events, /** @type {any} */ from, /** @type {number} */ id) {
  root.dataset.phase = 'turn'; root.dataset.replay = ''; away(); stopParty(); showReplay();
  await stageAs(from); await wait(260); await present(events, id); if (id === run) { await wait(300); await stageAs(match.state); } delete root.dataset.replay;
}
onKey('replay', () => leaveAsk('replay'));

// ---------------------------------------------------------------- a battle
let current = Promise.resolve(), sound = /** @type {any} */ (null);
/** When each part of the load ended, for a profile. */
const mark = (/** @type {string} */ at) => performance.mark(`duel:${at}`); mark('code');
/** @typedef {{ team?: string[], rival?: string[], seed?: number, log?: any, forms?: boolean | null }} Hand */
/** Deal and play. A battle still going is let go of first, at the end of what it is showing. */
function start(/** @type {Hand} */ o) { const id = ++run, before = current; leaveAsk(); setHurry(3); root.dataset.veil = ''; current = before.catch(() => {}).then(() => { setHurry(1); return play(o, id); }); return current; }
async function play(/** @type {Hand} */ { team, rival, seed, log, forms = null }, /** @type {number} */ id) {
  stopParty(); await ready; if (id !== run) return;
  const teams = E.legalTeams(); seed = seed ?? ((Math.random() * 2 ** 31) >>> 0); team = team ?? teams[seed % teams.length];
  // an address can ask for a team over the budget, a card that is not in the engine, or a log that does not play: deal one instead
  match = null; for (const hand of [log && { team, rival, seed, log, forms }, { team, rival, seed, forms: log ? null : forms }, { team: teams[seed % teams.length], seed }]) { if (!hand || match) continue; try { match = rules.start(hand); } catch { /* the next one */ } }
  // a battle taken up again stands at its last turn; one that is over is shown from its start
  const past = Boolean(match.record().log?.length), kept = id === 1 && asked('resume') === '1', settled = match.phase === 'over', watch = past && settled && !kept, open = watch ? first1() : match.state;
  seen = new Set([0]); if (!watch) for (const e of match.events) if (e.kind === 'switch' && e.side === 'rival') seen.add(slotOf(e.to));
  root.dataset.phase = 'load'; delete root.dataset.veil; H.plates(false); away(); H.hush(); H.quiet(); H.clearLog(); FX.clear(); M.clear(); A.clearCast(); G.hold(true); // drawn again once warm() has every program
  // every file the battle reads is asked for now, all at once, and waited for where it is first needed
  const six = /** @type {string[]} */ ([...match.team, ...match.rival]), parts = [M.loadMoves(six), ...six.map((x) => loadModel(x))], files = Promise.all(parts); W.ahead(placeFor(match.rival[0])); for (const x of six) new Image().src = who(x).card;
  const on = (/** @type {string} */ side) => open.sides[side].team[open.sides[side].active], lead = { player: asIs(on('player')), rival: asIs(on('rival')) };
  // the match is announced while its field is built: the two trainers and their cards. Its place is named when it can be shown
  const two = T.pair(match.seed, asked('trainer')), title = O.card({ player: { who: two.player, lead: who(lead.player.id), team: match.team.map((/** @type {string} */ x) => who(x).card) }, rival: { who: two.rival, lead: who(lead.rival.id), team: match.rival.map((/** @type {string} */ x, /** @type {number} */ i) => (seen.has(i) ? who(x).card : null)) }, place: placeFor(match.state.teams.rival[0]) }), shownAt = performance.now();
  // the bar is what is done of what there is: seven files, the ground, and six fighters built and drawn once
  let did = 0; const done = (n = 1) => { did += n; title.step(did / 18); }; for (const x of parts) x.then(() => done());
  mark('title'); await Promise.race([title.seen, pause(750)]); await Promise.race([new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))), pause(100)]); // on the screen before the page is busy; a tab behind draws no frame
  sound ??= initSound($('#sound')); // opening the audio output holds the page a quarter of a second, so the title is up first
  const [place] = await Promise.all([go(match.state.teams.rival[0]).then((x) => { done(4); return x; }), T.meet(two), document.fonts.load('800 20px "Katagami Round"').catch(() => {})]); mark('place'); T.stand(W.here().stand); H.me(T.two.player.who); save();
  await files; await Promise.all([A.cast('rival', lead.rival), A.cast('player', lead.player)]); mark('cast');
  room(); A.shot('tour', 0, { idle: 0 });
  // all six, before the curtain: built while the first turn plays, the bench made it stutter
  await Promise.all([FX.prime(), M.prime(), T.prime(), A.warm([['player', lead.player], ['rival', lead.rival], ...(['player', 'rival'].flatMap((side) => open.sides[side].team.filter((/** @type {any} */ f) => f.id !== /** @type {any} */ (lead)[side].id).map((/** @type {any} */ f) => [side, asIs(f)])))], (side, c) => { done(); title.lit(side, /** @type {any} */ (match)[side === 'player' ? 'team' : 'rival'].indexOf(c.id)); })]); title.step(1); mark('ready');
  if (id !== run) return;
  // what is heard comes after what is seen: the sounds of six cards are most of the page's files
  soundCards([...match.team, ...match.rival]); music('mus.arena');
  if (kept || (past && !watch)) { root.dataset.phase = 'intro'; title.away(); await stageAs(open); if (id !== run) return; if (past && match.phase !== 'over') await tell(() => say('resumed'), '', { hold: 0.7 }); }
  else {
    // the sides part on the arena; it is gone round, each trainer is met, and each lead bursts out of its card. A press hurries it, and
    // after the first battle of a visit it is only the leads
    root.dataset.phase = 'intro'; const long = !toured && !G.calm.matches; toured = true;
    await wait(Math.max(0, 1300 - (performance.now() - shownAt))); title.away(); if (long) W.cheer?.(1);
    if (long) { A.shot('tour2', 1800, { idle: 0 }); await Promise.all([wait(1500), wait(260).then(() => O.name({ text: place, color: who(lead.rival.id).energy, big: true }, 1000))]); if (id !== run) return; await meet('rival'); } else await A.shot('wide', 700, { idle: 0 });
    if (id !== run) return; await hero('rival', lead.rival, () => say('rivalGo', { card: B(lead.rival.title) }), open);
    if (long && id === run) await meet('player');
    if (id !== run) return; await hero('player', lead.player, () => say('go', { card: B(lead.player.title) }), open);
    if (id !== run) return; setHurry(1);
    if (watch) { root.dataset.phase = 'turn'; await present(match.events, id); }
  }
  while (id === run) {
    if (match.phase === 'over') return end(id, settled, true);
    let events; const a = await ask(match.mustReplace); if (a === null || id !== run) return;
    if (a === 'replay') { const l = lastTurn(); if (l) await rewatch(l.events, l.from, id); continue; }
    if (match.mustReplace) events = match.replace(a); else events = a === 'auto' ? match.step() : match.act(a);
    save(); root.dataset.phase = 'turn'; showReplay(); away(); room(); await present(events, id);
  }
}

async function end(/** @type {number} */ id, again = false, told = !again) {
  const st = match.state, won = st.winner === 'player', side = won ? 'player' : 'rival'; root.dataset.phase = 'end'; showReplay(); stopMusic(); sfx(won ? 'bt.result.win' : 'bt.result.lose'); music(won ? 'mus.victory' : 'mus.defeat', { fade: 300 });
  H.plates(false); H.hush(); T.act(side, 'victory', 0); T.act(A.foe(side), 'defeat', 0); if (won) T.hop('player', G.V(-1.3, 0, -0.4)); speak(side, 'victory', 4200); A.shot(won ? 'won' : 'seerival', 900, { idle: 0.6 }); A.dance(side, () => id === run); const stop = FX.confetti(match[won ? 'team' : 'rival'].map((/** @type {string} */ x) => who(x).energy).concat(['#ffffff', '#ffd931']), side); stopParty = () => { stop(); stopParty = () => {}; };
  if (told) H.log(() => say(won ? 'win' : 'lose'), 'end'); const dealt = new Map(), kos = new Map(); let last = ''; for (const e of match.events) { if (e.kind === 'hit') { dealt.set(e.actor, (dealt.get(e.actor) ?? 0) + e.damage); last = e.actor; } else if (e.kind === 'ko' && last && sideOf(last) !== e.side) kos.set(last, (kos.get(last) ?? 0) + 1); }
  const tally = () => ['player', 'rival'].flatMap((s) => st.sides[s].team.map((/** @type {any} */ f, /** @type {number} */ i) => ({ side: s, title: who(f.id).title, card: who(f.id).card, down: f.hp <= 0, dealt: dealt.get(`${s}:${i}`) ?? 0, kos: kos.get(`${s}:${i}`) ?? 0 })));
  let streak = won ? 1 : 0; try { streak = again ? Number(localStorage.getItem(STREAK_KEY)) || 0 : won ? (Number(localStorage.getItem(STREAK_KEY)) || 0) + 1 : 0; localStorage.setItem(STREAK_KEY, String(streak)); } catch { /* private mode */ }
  await wait(700); if (id !== run) return;
  redraw = () => { const cards = tally(), best = cards.filter((c) => c.side === side).sort((x, y) => y.dealt - x.dealt)[0]; D.result({ won, turns: st.turn, streak, cards, line: best?.dealt ? say('best', { card: best.title, n: best.dealt }) : say('none'), again: () => start({}), rematch: () => start({ team: match.team, rival: match.rival }), watch: () => { const from = ++run; current = current.catch(() => {}).then(async () => { await rewatch(match.events, first1(), from); if (from === run) await end(from, true); }); }, team: pickTeam, share: () => navigator.clipboard.writeText(location.href).then(() => true, () => false) }); };
  redraw(); room();
}

// ---------------------------------------------------------------- the sheets
const STREAK_KEY = 'kevin-liu-studio:duel-streak';
/** A fighter's record as it stands now: the one that is out, or another of its team. */
function record(/** @type {string} */ side, slot = -1) {
  if (!match || A.sides[side].who == null) return; const s = match.state.sides[side], i = slot < 0 ? s.active : slot, f = s.team[i], def = E.fighterDef(f.id, f), c = who(f.id), at = (/** @type {string} */ k) => ({ now: def.stats[k] * E.stageMultiplier(f.stages[k] ?? 0), stage: f.stages[k] ?? 0 });
  H.record({ side, id: f.id, title: c.title, as: towerOf(f), card: c.card, cost: def.cost, disciplines: def.disciplines, trait: def.trait, moves: def.ability && !f.form ? [...def.moves, { ...def.ability, own: true }] : def.moves, stats: { hp: { now: f.hp }, atk: at('atk'), def: at('def'), spd: at('spd') }, beats: E.RING.filter((/** @type {string} */ d) => def.disciplines.some((/** @type {string} */ m) => E.matchup(m, [d]) > 1)), loses: E.RING.filter((/** @type {string} */ d) => E.matchup(d, def.disciplines) > 1),
    team: s.team.map((/** @type {any} */ x, /** @type {number} */ n) => ({ slot: n, on: n === i, down: x.hp <= 0, title: who(x.id).title, card: side === 'player' || seen.has(n) ? who(x.id).card : '' })), see: (/** @type {number} */ n) => record(side, n) });
}
const ring = () => { if (match) { const on = (/** @type {string} */ side) => E.fighterDef(match.state.sides[side].team[match.state.sides[side].active].id).disciplines; H.ring({ mine: on('player'), theirs: on('rival') }); } };
const pickTeam = () => { if (match) H.picker({ cards: E.FIGHTERS.map((/** @type {any} */ f) => ({ id: f.id, title: who(f.id).title, card: who(f.id).card, cost: f.cost, disciplines: f.disciplines })), budget: E.RULES.team.budget, size: E.RULES.team.size, team: match.team, deal: () => { const all = E.legalTeams(); return all[Math.floor(Math.random() * all.length)]; }, go: (/** @type {string[]} */ team) => start({ team }) }); };
for (const side of ['player', 'rival']) $(`.plate.${side}`).onclick = () => record(side);
onKey('beats', ring); onKey('team', pickTeam);
// the whole page, so the header and its keys come along
const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }; for (const b of keys('full')) b.hidden = !document.fullscreenEnabled; onKey('full', full);

// ---------------------------------------------------------------- what is always there: speed, hurry, sound, log, keys
let speed = Number(localStorage.getItem(SPEED_KEY)) || 1; if (!SPEEDS.includes(speed)) speed = 1;
const showSpeed = () => { setSpeed(speed); for (const b of keys('speed')) { $('b', b).textContent = `${speed}×`; b.setAttribute('aria-label', `${N.verb('speed')}, ${speed}×`); } }; showSpeed();
onKey('speed', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1; try { localStorage.setItem(SPEED_KEY, String(speed)); } catch { /* private mode */ } showSpeed(); }, true);
const showLog = () => { const on = String(root.toggleAttribute('data-log')); for (const b of keys('log')) b.setAttribute('aria-pressed', on); }; onKey('log', showLog);
// one key each, whatever is on screen
const KEYS = /** @type {Record<string, () => void>} */ ({ i: () => record('player'), o: () => record('rival'), '?': ring, t: pickTeam, l: showLog, f: () => { if (document.fullscreenEnabled) full(); }, r: () => keys('replay')[0]?.click(), x: () => keys('speed')[0]?.click(), n: () => $('#sound').click(), m: () => { if (match) openPlaces(places.hidden); } });
const hurry = (/** @type {boolean} */ on) => setHurry(on ? 3 : 1), playing = () => !['command', 'end'].includes(root.dataset.phase);
$('.arena').addEventListener('pointerdown', (/** @type {any} */ e) => { if (!e.target.closest('button, dialog') && playing()) hurry(true); });
addEventListener('pointerup', () => hurry(false)); addEventListener('pointercancel', () => hurry(false)); addEventListener('blur', () => hurry(false));
addEventListener('keydown', (/** @type {any} */ e) => {
  if (H.sheetOpen() || e.target.closest?.('input, textarea') || $('header.top [popover]:popover-open')) return;
  if (e.key === ' ' && playing() && !e.target.closest?.('button:not([disabled])')) { e.preventDefault(); hurry(true); }
  if (!playing() && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) { const b = $(`.deck [data-key="${CSS.escape(e.key.length === 1 ? e.key.toLowerCase() : e.key)}"]`); if (b && !b.disabled && e.key !== 'Enter') { e.preventDefault(); b.click(); return; } }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && KEYS[e.key.toLowerCase()]) { e.preventDefault(); KEYS[e.key.toLowerCase()]?.(); }
});
addEventListener('keyup', (e) => { if (e.key === ' ') hurry(false); });
// another language, in place (../scripts/switch-language.js): it fetches and checks everything first, then changes the page's own
// words and asks each part to draw its lines again. The field, the turn and whatever is moving carry on
document.addEventListener('site:prints', (/** @type {any} */ { detail }) => { for (const id of new Set(match ? [...match.team, ...match.rival] : [])) { const i = new Image(); i.src = faceIn(id, detail.prints); detail.waits.push(i.decode().catch(() => {})); } });
document.addEventListener('site:language', () => {
  N.relearn(); reprint(); A.reface(who); showSpeed(); if (T.two.player.who) H.me(T.two.player.who);
  if (root.dataset.phase === 'error') H.caption(say('failed'));
  if (!match) return;
  H.relog(); H.resay(); for (const side of ['player', 'rival']) if (shown[side]) H.replate(side, plateOf(side, shown[side]));
  if (redraw) { D.again(redraw); room(); } save();
});
// the check scripts read the running battle through this; the dev server is the only thing that serves it
if (import.meta.env.DEV || import.meta.env.PUBLIC_DUEL_BENCH) /** @type {any} */ (window).__duel = { E, G, W, A, FX, H: { ...H, ...D }, M, T, setSpeed, model, loadModel, match: () => match };
G.begin();
ready.then(() => {
  const saved = rules.parseHash(location.hash), list = (/** @type {string} */ k) => q.get(k)?.split(',').filter(Boolean);
  return start({ team: saved.team ?? list('team'), rival: saved.rival ?? list('rival'), seed: saved.seed ?? (q.get('seed') ? Number(q.get('seed')) >>> 0 : undefined), log: saved.log, forms: saved.forms });
}).catch((err) => { console.error(err); root.dataset.phase = 'error'; H.caption(say('failed')); });
