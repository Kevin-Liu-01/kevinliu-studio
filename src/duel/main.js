// The duel's flow: deal two teams of three, go to the rival's ground, bring the leads on, ask for a command, play the
// engine's events for the turn as one sequence, and again until one side has no card standing. The engine decides
// everything; this file only shows it. Captions never hold a turn up: the next thing starts as soon as it can be seen.
import { E, ready } from './engine.js';
import * as G from './gfx.js';
import * as W from './world.js';
import * as A from './actors.js';
import * as FX from './fx.js';
import * as H from './hud.js';
import * as T from './trainers.js';
import * as M from './moves/index.js';
import { model, loadModel } from './models/index.js';
import { wait, freeze, tween, ease, setSpeed, setHurry } from './clock.js';
import { disc, STATUS, STAT } from './palette.js';
import { initSound, cards as soundCards, sfx, sig, music, stopMusic } from './audio.js';

/** @returns {any} */
const $ = (/** @type {string} */ s, /** @type {any} */ e = document) => e.querySelector(s);
/** @type {Record<string, any>} */
const CAST = JSON.parse($('#duel-cast').textContent);
const root = $('.duel'), q = new URLSearchParams(location.search), SPEED_KEY = 'kevin-liu-studio:duel-speed', SPEEDS = [1, 1.5, 2];

/** @type {any} */ let match = null;
let run = 0, seen = new Set([0]), stopParty = () => {};
const sideOf = (/** @type {string} */ uid) => uid.split(':')[0] ?? 'player', slotOf = (/** @type {string} */ uid) => Number(uid.split(':')[1]);
const who = (/** @type {string} */ id) => CAST[id] ?? { id, title: id, energy: '#c9c2b8', deep: '#3a332c', card: '' };
const idOf = (/** @type {string} */ uid) => match.state.teams[sideOf(uid)][slotOf(uid)], titleOf = (/** @type {string} */ uid) => who(idOf(uid)).title;
const named = (/** @type {string} */ side, /** @type {string} */ t) => (side === 'rival' ? `Rival ${t}` : t);
const esc = (/** @type {any} */ s) => String(s).replace(/[&<>"]/g, (c) => /** @type {any} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nameOf = (/** @type {string} */ side, /** @type {string} */ uid) => named(side, titleOf(uid));
const B = (/** @type {any} */ s) => `<b>${esc(s)}</b>`;

function plate(/** @type {string} */ side, st = match.state) {
  const s = st.sides[side], f = s.team[s.active];
  FX.status(side, f.hp > 0 && A.sides[side].out ? f.status : null);
  H.plate(side, { title: who(f.id).title, disciplines: E.fighterDef(f.id).disciplines, hp: f.hp, maxHp: f.maxHp, status: f.status, stages: f.stages, team: s.team.map((/** @type {any} */ t, /** @type {number} */ i) => ({ hp: t.hp, active: i === s.active, card: who(t.id).card })), seen }); table(st);
}
const benchOf = (/** @type {string} */ side, st = match.state) => { const s = st.sides[side]; return s.team.map((/** @type {any} */ f, /** @type {number} */ i) => ({ slot: i, title: who(f.id).title, card: who(f.id).card, disciplines: E.fighterDef(f.id).disciplines, hp: f.hp, maxHp: f.maxHp })).filter((/** @type {any} */ f) => f.slot !== s.active); };

/** A trainer says one of its own lines. */
function speak(/** @type {string} */ side, /** @type {string} */ what, ms = 1900) { const r = T.two[side].who, text = r?.quotes[what]; if (!text) return; T.talk(side, ms * 0.7); H.bubble(side, { name: r.name, accent: r.accent, text, ms, at: () => T.head(side) }); }
G.onFrame(() => H.follow());

// ---------------------------------------------------------------- one turn, shown
async function present(/** @type {any[]} */ events, id = run) {
  for (let i = 0; i < events.length && id === run; i++) {
    const e = events[i], st = e.state ?? match.state;
    switch (e.kind) {
      case 'turn': H.log(`Turn ${e.turn}`, 'turn'); A.guard('player', false); A.guard('rival', false); break;
      case 'switch': await doSwitch(e, st); break;
      case 'move': {
        let j = i + 1;
        while (j < events.length && ['trait', 'crit', 'hit', 'miss'].includes(events[j].kind) && events[j].side === e.side) j++;
        while (j < events.length && events[j].kind === 'trait' && ['hit', 'crit'].includes(events[j - 1]?.kind)) j++;
        await doMove(e, events.slice(i + 1, j)); i = j - 1; break;
      }
      case 'guard': { const n = nameOf(e.side, e.fighter); sfx('bt.guard'); H.log(`${esc(n)} braces`); H.caption(`${B(n)} braces behind a guard`); A.guard(e.side, true); FX.ring(A.AT[e.side], '#8fd0ff', { r: 2.6 }); await wait(420); break; }
      case 'item': {
        const t = sideOf(e.target), on = st.sides[t].active === slotOf(e.target), f = st.sides[t].team[slotOf(e.target)]; sfx(`bt.item.${e.item}`);
        H.log(`${e.side === 'player' ? 'You use' : 'The rival uses'} ${B(e.name)} on ${esc(titleOf(e.target))}`); H.caption(`${e.side === 'player' ? 'You use' : 'The rival uses'} ${B(e.name)} on ${B(titleOf(e.target))}`);
        if (on) { FX.heal(t); A.bob(t, true); if (e.hp && e.hp[1] !== e.hp[0]) { H.pop(A.spot(t), `+${e.hp[1] - e.hp[0]}`, 'heal'); await H.health(t, e.hp[0], e.hp[1], f.maxHp); } else await wait(420); } else await wait(620);
        plate(t, st); break;
      }
      case 'status': await doStatus(e, st); break;
      case 'effect': await doEffect(e, st); break;
      case 'trait': { const d = disc(E.fighterDef(idOf(e.fighter)).disciplines[0]); sfx('bt.trait'); H.shout(e.trait, 'trait', d.light); H.log(`${esc(nameOf(e.side, e.fighter))}: ${esc(e.trait)}${e.detail ? ` (${esc(e.detail)})` : ''}`); if (e.trait === 'Relaunch') await H.caption(`${B(nameOf(e.side, e.fighter))} relaunched and holds on`, { hold: 0.4 }); else await wait(240); break; }
      case 'ko': {
        const id = idOf(e.fighter), n = nameOf(e.side, e.fighter); FX.status(e.side, null); A.shot(`hit${e.side}`, 260); sig(id, 'ko', 'bt.ko'); H.log(`${esc(n)} is down`, 'ko'); H.caption(`${B(n)} is down`);
        T.wince(e.side); if (match.phase !== 'over') speak(e.side, 'hit', 1700); FX.ko(e.side, who(id).energy); await A.faint(e.side); plate(e.side, st); await wait(160); break;
      }
      default: break;
    }
  }
}

async function doSwitch(/** @type {any} */ e, /** @type {any} */ st) {
  if (e.reason === 'lead') return;
  const side = e.side, slot = slotOf(e.to), c = who(e.card);
  if (e.from && st.sides[side].team[slotOf(e.from)]?.hp > 0) { H.caption(side === 'player' ? `Come back, ${B(titleOf(e.from))}` : `The rival calls back ${B(titleOf(e.from))}`); sfx('bt.switch.fly'); FX.status(side, null); T.act(side, 'command', 520); await A.recall(side, { to: T.hand(side) }); }
  if (side === 'rival') seen.add(slot);
  await bring(side, c, side === 'player' ? `Go, ${B(c.title)}` : `The rival sends out ${B(c.title)}`, st);
}
/** A card comes in: thrown, opened, seen. */
async function bring(/** @type {string} */ side, /** @type {any} */ c, /** @type {string} */ line, st = match.state) {
  await A.cast(side, c); H.caption(line); H.log(line, 'switch'); A.shot(`see${side}`, 460, { idle: 0 }); await T.toss(side); sfx('bt.launch');
  await A.enter(side, { from: T.hand(side), onOpen: () => { FX.arrive(side, c.energy); plate(side, st); A.shake(0.45); sig(c.id, 'entrance', 'bt.switch.fly'); } });
}

async function doMove(/** @type {any} */ e, /** @type {any[]} */ group) {
  const side = e.side, to = A.foe(side), d = e.move.discipline === 'Neutral' ? 'Infra' : e.move.discipline, hue = disc(d), hit = group.find((x) => x.kind === 'hit'), miss = group.find((x) => x.kind === 'miss'), crit = group.some((x) => x.kind === 'crit'), n0 = named(side, who(e.card).title);
  H.log(`${B(n0)} used <b>${esc(e.move.name)}</b>`, side); H.caption(`${B(n0)} used <b style="color:${hue.light}">${esc(e.move.name)}</b>`);
  for (const t of group.filter((x) => x.kind === 'trait')) { sfx('bt.trait'); H.shout(t.trait, 'trait', hue.light); }
  T.act(side, (e.power ?? 0) >= 90 ? 'special' : 'command', 900); if ((e.power ?? 0) >= 90) speak(side, 'special', 1500);
  sig(e.card, e.move.id, e.power ? `bt.disc.${d.toLowerCase()}.charge` : 'bt.support');
  if (!hit && !miss) { A.shot(`see${side}`, 360, { idle: 0 }); await M.play({ id: e.card, move: e.move.id, side, name: d, support: true }); return; }
  const tgt = sideOf((hit ?? miss).target), tf = (hit?.state ?? match.state).sides[tgt].team[slotOf((hit ?? miss).target)];
  const eff = hit?.effectiveness ?? 1, share = hit ? Math.min(1, hit.damage / tf.maxHp) : 0, power = e.power ?? 60, missed = Boolean(miss && !hit), strong = eff > 1.01, weak = eff < 0.99, hits = Math.max(1, hit?.hits ?? 1);
  A.shot(side, 340, { idle: 0 });
  /** @type {Promise<any>} */ let bar = Promise.resolve();
  const landed = async () => {
    if (share > 0.22 || crit) T.wince(to); A.struck(to, share); FX.land(d, to, { hard: share, crit, strong, weak }); A.shake(0.35 + share * 0.9 + (crit ? 0.3 : 0)); A.kick(to, 0.12 + share * 0.5);
    sfx(`bt.disc.${d.toLowerCase()}.hit`); sfx(crit ? 'bt.crit' : hits > 1 ? 'bt.hit.multi' : share > 0.33 ? 'bt.hit.heavy' : share > 0.15 ? 'bt.hit.medium' : 'bt.hit.light', { intensity: share });
    H.pop(A.spot(to), `${hit.damage}`, crit ? 'crit' : strong ? 'strong' : weak ? 'weak' : ''); if (crit) H.shout('Critical hit', 'crit'); else if (strong) { H.shout('Strong', 'strong', hue.light); sfx('bt.strong'); } else if (weak) { H.shout('Weak', 'weak'); sfx('bt.resisted'); }
    bar = H.health(tgt, hit.hp[0], hit.hp[1], tf.maxHp, 300 + share * 420); await freeze(crit ? 130 : share > 0.3 ? 95 : 55);
  };
  await M.play({ id: e.card, move: e.move.id, side, name: d, power, hits, miss: missed, onHit: (i, n) => { if (i < n - 1) { FX.tap(d, to); A.shake(0.28); A.flash(to, '#ffffff', 0.7, 80); sfx(`bt.disc.${d.toLowerCase()}.hit`); } else landed(); } });
  if (missed) { sfx('bt.miss'); H.shout('Missed', 'weak'); H.log(`${esc(named(tgt, who(tf.id).title))} dodged it`); await wait(420); }
  else { H.log(`${esc(named(tgt, who(tf.id).title))} lost ${Math.round((100 * hit.damage) / tf.maxHp)}%${hits > 1 ? ` in ${hits} hits` : ''}${crit ? ', a critical hit' : ''}${strong ? ', strong' : weak ? ', weak' : ''}`); await bar; plate(tgt, hit.state ?? match.state); await wait(130); }
}

async function doEffect(/** @type {any} */ e, /** @type {any} */ st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], on = st.sides[side].active === slotOf(e.fighter) && A.sides[side].out, nm = nameOf(side, e.fighter), t = e.effect;
  if (/Up$/.test(t) && t !== 'critUp') {
    const key = t.replace('Up', ''), up = (e.amount ?? 1) > 0, w = STAT[key] ?? key; sfx('bt.fx.statup'); if (on) { A.bob(side, up); FX.rise(side, up); H.pop(A.spot(side), `${w} ${up ? '+' : '−'}${Math.abs(e.amount)}`, up ? 'stat' : 'down'); }
    plate(side, st); H.log(`${esc(nm)}: ${w} ${up ? 'up' : 'down'}`); H.caption(`${B(nm)}: ${w} ${up ? (Math.abs(e.amount) > 1 ? 'way up' : 'up') : 'down'}`); await wait(480);
  } else if (t === 'critUp') { sfx('bt.fx.critup'); if (on) { A.bob(side); FX.rise(side, true, '#ffd931'); } H.log(`${esc(nm)} lines up a critical hit`); H.caption(`${B(nm)} lines up a critical hit`); await wait(480); }
  else if (t === 'barrier') { sfx('bt.fx.barrier'); if (on) { A.guard(side, true); FX.ring(A.AT[side], '#8fd0ff', { r: 2.8 }); } H.log(`${esc(nm)} raises a barrier`); H.caption(`${B(nm)} raises a barrier`); await wait(460); }
  else if (t === 'heal' || t === 'drain') { sfx('bt.fx.heal'); H.log(`${esc(nm)} restores ${e.amount}`); H.caption(`${B(nm)} restores ${e.amount}`); if (on && e.hp && e.hp[1] > e.hp[0]) { FX.heal(side); H.pop(A.spot(side), `+${e.hp[1] - e.hp[0]}`, 'heal'); await H.health(side, e.hp[0], e.hp[1], f.maxHp, 380); } else await wait(300); plate(side, st); }
  else if (t === 'recoil') { sfx('bt.fx.recoil'); H.log(`${esc(nm)} takes ${e.amount} recoil`); H.caption(`${B(nm)} takes ${e.amount} recoil`); if (on && e.hp) { A.struck(side, 0.12); H.pop(A.spot(side), `${e.amount}`, 'weak'); await H.health(side, e.hp[0], e.hp[1], f.maxHp, 300); } plate(side, st); }
}

async function doStatus(/** @type {any} */ e, /** @type {any} */ st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], s = STATUS[e.status] ?? { name: e.status, hue: '#ffffff' }, nm = nameOf(side, e.fighter);
  if (e.change === 'applied') { sfx(`bt.status.${e.status}`); FX.ring(A.AT[side], s.hue, { r: 2.8 }); FX.pillar(A.AT[side], s.hue); A.flash(side, s.hue, 0.9, 320); plate(side, st); H.log(`${esc(nm)}: ${s.name}`); H.caption(`${B(nm)} ${/** @type {any} */ ({ burn: 'is burning', poison: 'is poisoned', sleep: 'fell asleep', stun: 'is stunned' })[e.status] ?? `has ${s.name}`}`); await wait(520); }
  else if (e.change === 'tick') { sfx(`bt.status.${e.status}.tick`); A.flash(side, s.hue, 0.8, 240); A.struck(side, 0.08); H.caption(`${B(nm)} is hurt by ${s.name.toLowerCase()}`); if (e.damage) H.pop(A.spot(side), `${e.damage}`, 'weak'); if (e.hp) await H.health(side, e.hp[0], e.hp[1], f.maxHp, 300); plate(side, st); }
  else if (e.change === 'skip') { sfx('bt.status.skip'); A.bob(side, false); H.caption(`${B(nm)} ${e.status === 'sleep' ? 'is fast asleep' : 'is stunned and can’t move'}`); await wait(620); }
  else if (e.change === 'cleared') { sfx('bt.status.clear'); plate(side, st); H.caption(`${B(nm)} shook off ${s.name.toLowerCase()}`); await wait(420); }
}

// ---------------------------------------------------------------- asking
/** Leave the HUD its room: the view is centred in what the deck and plates leave free. */
let first = true;
function room() {
  const mat = where === 'mat', small = matchMedia('(max-width: 900px)').matches, wide = innerWidth > innerHeight, d = $('.deck').offsetHeight;
  const asking = ['command', 'end'].includes(root.dataset.phase), to = small && !wide ? { top: 140, bottom: asking ? Math.max(300, d) + 110 : 190 } : { top: 0, bottom: mat ? 190 : 96 }, from = { top: G.free.top, bottom: G.free.bottom };
  if (from.top === to.top && from.bottom === to.bottom) return;
  // on a tall screen the field takes the deck's place while a turn plays
  tween(first ? 0 : 320, (t) => { G.free.top = from.top + (to.top - from.top) * t; G.free.bottom = from.bottom + (to.bottom - from.bottom) * t; G.aimView(); }, ease.inOut); first = false;
}
addEventListener('resize', room);
// your plate stands on the deck on a small screen, whatever the deck holds
new ResizeObserver(() => { if (root.dataset.phase === 'command') root.style.setProperty('--deckh', `${$('.deck').offsetHeight}px`); }).observe($('.deck'));
const command = () => { root.dataset.phase = 'command'; A.shot('wide', 420); };
/** Let go of a question nobody will answer, because another battle starts. */
let leaveAsk = () => {};
/** @returns {Promise<any>} */
const ask = () => new Promise((resolve) => {
  leaveAsk = () => resolve(null);
  const st = match.state, s = st.sides.player, f = s.team[s.active], def = E.fighterDef(f.id), foe = st.sides.rival.team[st.sides.rival.active]; command();
  H.ask({ who: { ...who(f.id), slot: s.active, hp: f.hp, maxHp: f.maxHp, disciplines: def.disciplines }, moves: def.moves.map((/** @type {any} */ m, /** @type {number} */ i) => ({ ...m, pp: f.pp[i], of: m.pp })), foeDisc: E.fighterDef(foe.id).disciplines, foeHp: foe.hp, foeMax: foe.maxHp, pace: Math.sign(E.effectiveSpeed(f) - E.effectiveSpeed(foe)), matchup: E.matchup, expect: (/** @type {any} */ m) => { try { return E.expectedDamage(f, foe, m); } catch { return null; } },
    legal: match.legal(), kit: match.kit('player'), kitLeft: E.KIT_USES - st.stats.player.items, bench: benchOf('player', st), pick: (/** @type {any} */ a) => { sfx('bt.ui.confirm'); resolve(a); }, auto: () => { sfx('bt.ui.confirm'); resolve('auto'); } });
  room();
});
/** @returns {Promise<number | null>} */
const askReplace = () => new Promise((resolve) => { leaveAsk = () => resolve(null); command(); const foe = match.state.sides.rival.team[match.state.sides.rival.active]; H.askReplace({ bench: benchOf('player'), foeDisc: E.fighterDef(foe.id).disciplines, matchup: E.matchup, pick: (/** @type {number} */ slot) => { sfx('bt.ui.confirm'); resolve(slot); } }); room(); });

// ---------------------------------------------------------------- where: the lead's own ground, or the card table
const WHERE_KEY = 'kevin-liu-studio:duel-where'; let where = q.get('mode') ?? ''; try { where ||= localStorage.getItem(WHERE_KEY) ?? ''; } catch { /* private mode */ } if (where !== 'mat') where = 'arena';
const segs = /** @type {any[]} */ ([...document.querySelectorAll('[data-where]')]), showWhere = () => { root.dataset.where = where; for (const b of segs) b.setAttribute('aria-pressed', String(b.dataset.where === where)); };
showWhere();
/** Go to where this battle stands. Returns the place's name. */
async function go(/** @type {string} */ lead) { const name = await W.travel(where === 'mat' ? 'Mat' : E.fighterDef(lead).disciplines[0]); A.frames(W.here().shots); if (match) table(); return name; }
/** The card table shows both teams' cards as they stand. */
function table(st = match.state) { W.here().sync?.(Object.fromEntries(['player', 'rival'].map((side) => [side, st.sides[side].team.map((/** @type {any} */ f, /** @type {number} */ i) => ({ id: f.id, face: () => A.faceOf(who(f.id)), hp: f.hp / f.maxHp, active: i === st.sides[side].active, seen: side === 'player' || seen.has(i) }))]))); }
let moving = false;
for (const b of segs) b.onclick = async () => {
  if (moving || b.dataset.where === where || !match || root.dataset.phase === 'load') return; moving = true; where = b.dataset.where; try { localStorage.setItem(WHERE_KEY, where); } catch { /* private mode */ } showWhere();
  root.dataset.veil = ''; H.quiet(); await new Promise((r) => setTimeout(r, 200)); await go(match.state.teams.rival[0]); T.stand(W.here().stand); room(); A.shot(root.dataset.phase === 'end' ? 'won' : 'wide', 0); await G.compile(G.scene); delete root.dataset.veil; moving = false;
};
const whoBtn = $('.tools .who'), picker = $('.pick'); const openPick = (/** @type {boolean} */ on) => { picker.hidden = !on; whoBtn.setAttribute('aria-expanded', String(on)); if (on) H.trainers(T.ROSTER, T.two.player.who?.id, async (/** @type {string} */ id) => { await T.choose(id); H.me(T.two.player.who); openPick(false); whoBtn.focus({ preventScroll: true }); speak('player', 'enter', 1500); }); };
whoBtn.onclick = () => openPick(picker.hidden); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !picker.hidden) { openPick(false); whoBtn.focus({ preventScroll: true }); } }); addEventListener('pointerdown', (/** @type {any} */ e) => { if (!picker.hidden && !e.target.closest('.pick, .who')) openPick(false); });

// ---------------------------------------------------------------- a battle
let current = Promise.resolve();
/** Deal and play. A battle still going is let go of first, at the end of what it is showing. */
function start(/** @type {{ team?: string[], rival?: string[], seed?: number }} */ o) { const id = ++run, before = current; leaveAsk(); setHurry(3); root.dataset.veil = ''; current = before.catch(() => {}).then(() => { setHurry(1); return play(o, id); }); return current; }
async function play(/** @type {{ team?: string[], rival?: string[], seed?: number }} */ { team, rival, seed }, /** @type {number} */ id) {
  stopParty(); await ready; if (id !== run) return;
  const teams = E.legalTeams(); seed = seed ?? ((Math.random() * 2 ** 31) >>> 0); team = team ?? teams[seed % teams.length];
  // an address can ask for a team over the budget, or a card that is not in the engine: deal one instead
  try { match = new E.Match({ team, rival, seed }); } catch { match = new E.Match({ team: teams[seed % teams.length], seed }); }
  seen = new Set([0]);
  history.replaceState(null, '', `?team=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}${q.has('mode') ? `&mode=${where}` : ''}`);
  root.dataset.phase = 'load'; delete root.dataset.veil; H.plates(false); H.away(); H.hush(); H.quiet(); H.clearLog(); FX.clear(); M.clear(); A.clearCast(); soundCards([...match.team, ...match.rival]);
  const lead = { player: match.state.teams.player[match.state.sides.player.active], rival: match.state.teams.rival[match.state.sides.rival.active] };
  await Promise.all([document.fonts.load('800 20px "Katagami Round"'), document.fonts.load('600 20px "Katagami Mono"')]).catch(() => {});
  const place = await go(lead.rival); await T.meet(match.seed, q.get('trainer')); T.stand(W.here().stand); H.me(T.two.player.who);
  await Promise.all([A.cast('rival', who(lead.rival)), A.cast('player', who(lead.player))]);
  room(); A.shot('sky', 0, { idle: 0 }); await M.loadMoves([...match.team, ...match.rival]); await FX.prime(); await M.prime(); await T.prime(); 
  // all six, before the curtain: built while the first turn plays, the bench made it stutter
  await A.warm([['player', who(lead.player)], ['rival', who(lead.rival)], ...(['player', 'rival'].flatMap((side) => match.state.teams[side].filter((/** @type {string} */ x) => x !== /** @type {any} */ (lead)[side]).map((/** @type {string} */ x) => [side, who(x)])))]);
  if (id !== run) return;
  // the place first, from the air, then each lead thrown onto the court
  root.dataset.phase = 'intro'; music('mus.arena');
  const drop = H.card({ place, player: { who: T.two.player.who, team: match.team.map((/** @type {string} */ x) => who(x).card) }, rival: { who: T.two.rival.who, team: match.rival.map((/** @type {string} */ x, /** @type {number} */ i) => (i ? null : who(x).card)) } });
  await Promise.all([A.shot('wide', 1700, { idle: 0 }), wait(1500)]); drop(); if (id !== run) return; speak('rival', 'enter', 1700);
  await bring('rival', who(lead.rival), `The rival sends out ${B(who(lead.rival).title)}`);
  await bring('player', who(lead.player), `Go, ${B(who(lead.player).title)}`);
  if (id !== run) return; speak('player', 'enter', 1500);
  while (id === run) {
    if (match.phase === 'over') return end(id);
    let events; if (match.mustReplace) { const to = await askReplace(); if (to === null) return; events = match.replace(to); } else { const a = await ask(); if (a === null) return; events = a === 'auto' ? match.step() : match.act(a); }
    if (id !== run) return; root.dataset.phase = 'turn'; H.away(); room(); await present(events, id);
  }
}

async function end(/** @type {number} */ id) {
  const st = match.state, won = st.winner === 'player', side = won ? 'player' : 'rival'; root.dataset.phase = 'end'; stopMusic(); sfx(won ? 'bt.result.win' : 'bt.result.lose'); music(won ? 'mus.victory' : 'mus.defeat', { fade: 300 });
  H.plates(false); H.hush(); T.act(side, 'victory', 0); T.act(A.foe(side), 'defeat', 0); if (won) T.hop('player', G.V(-1.3, 0, -0.4)); speak(side, 'victory', 4200); A.shot(won ? 'won' : 'seerival', 900, { idle: 0.6 }); A.dance(side, () => id === run); const stop = FX.confetti(match[won ? 'team' : 'rival'].map((/** @type {string} */ x) => who(x).energy).concat(['#ffffff', '#ffd931']), side); stopParty = () => { stop(); stopParty = () => {}; };
  H.log(won ? 'You win' : 'The rival wins', 'end'); const dealt = new Map(), kos = new Map(); let last = ''; for (const e of match.events) { if (e.kind === 'hit') { dealt.set(e.actor, (dealt.get(e.actor) ?? 0) + e.damage); last = e.actor; } else if (e.kind === 'ko' && last && sideOf(last) !== e.side) kos.set(last, (kos.get(last) ?? 0) + 1); }
  const cards = ['player', 'rival'].flatMap((s) => st.sides[s].team.map((/** @type {any} */ f, /** @type {number} */ i) => ({ side: s, title: who(f.id).title, card: who(f.id).card, down: f.hp <= 0, dealt: dealt.get(`${s}:${i}`) ?? 0, kos: kos.get(`${s}:${i}`) ?? 0 }))), best = cards.filter((c) => c.side === side).sort((x, y) => y.dealt - x.dealt)[0];
  let streak = won ? 1 : 0; try { streak = won ? (Number(localStorage.getItem(STREAK_KEY)) || 0) + 1 : 0; localStorage.setItem(STREAK_KEY, String(streak)); } catch { /* private mode */ }
  await wait(700); if (id !== run) return;
  H.result({ won, turns: st.turn, streak, cards, line: best?.dealt ? `${best.title} dealt ${best.dealt}` : 'No damage dealt', again: () => start({}), rematch: () => start({ team: match.team, rival: match.rival }), team: pickTeam, share: () => navigator.clipboard.writeText(location.href).then(() => true, () => false) });
}

// ---------------------------------------------------------------- the sheets
const STREAK_KEY = 'kevin-liu-studio:duel-streak';
/** A fighter's record as it stands now. */
function record(/** @type {string} */ side) {
  if (!match || A.sides[side].who == null) return; const s = match.state.sides[side], f = s.team[s.active], def = E.fighterDef(f.id), c = who(f.id), at = (/** @type {string} */ k) => ({ now: def.stats[k] * E.stageMultiplier(f.stages[k] ?? 0), stage: f.stages[k] ?? 0 });
  H.record({ side, id: f.id, title: c.title, card: c.card, cost: def.cost, disciplines: def.disciplines, trait: def.trait, moves: def.moves, stats: { hp: { now: f.hp }, atk: at('atk'), def: at('def'), spd: at('spd') }, beats: E.RING.filter((/** @type {string} */ d) => def.disciplines.some((/** @type {string} */ m) => E.matchup(m, [d]) > 1)), loses: E.RING.filter((/** @type {string} */ d) => E.matchup(d, def.disciplines) > 1) });
}
const ring = () => { if (match) { const on = (/** @type {string} */ side) => E.fighterDef(match.state.sides[side].team[match.state.sides[side].active].id).disciplines; H.ring({ mine: on('player'), theirs: on('rival') }); } };
const pickTeam = () => { if (match) H.picker({ cards: E.FIGHTERS.map((/** @type {any} */ f) => ({ id: f.id, title: who(f.id).title, card: who(f.id).card, cost: f.cost, disciplines: f.disciplines })), budget: E.RULES.team.budget, size: E.RULES.team.size, team: match.team, deal: () => { const all = E.legalTeams(); return all[Math.floor(Math.random() * all.length)]; }, go: (/** @type {string[]} */ team) => start({ team }) }); };
for (const side of ['player', 'rival']) $(`.plate.${side}`).onclick = () => record(side);
$('.ringb').onclick = ring; $('.teamb').onclick = pickTeam;
const fullBtn = $('.fullb'), full = () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.().catch(() => {}); }; fullBtn.hidden = !document.fullscreenEnabled; fullBtn.onclick = full;

// ---------------------------------------------------------------- what is always there: speed, hurry, sound, log, keys
const speedBtn = $('.speed'), logBtn = $('.logb'); let speed = Number(localStorage.getItem(SPEED_KEY)) || 1; if (!SPEEDS.includes(speed)) speed = 1;
const showSpeed = () => { setSpeed(speed); speedBtn.textContent = `${speed}×`; speedBtn.setAttribute('aria-label', `Speed ${speed} times`); }; showSpeed();
speedBtn.onclick = () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1; try { localStorage.setItem(SPEED_KEY, String(speed)); } catch { /* private mode */ } showSpeed(); };
logBtn.onclick = () => logBtn.setAttribute('aria-pressed', String(root.toggleAttribute('data-log')));
// one key each, whatever is on screen
const KEYS = /** @type {Record<string, () => void>} */ ({ i: () => record('player'), o: () => record('rival'), '?': ring, t: pickTeam, l: () => logBtn.click(), f: () => { if (!fullBtn.hidden) full(); }, m: () => segs.find((b) => b.dataset.where !== where)?.click() });
const hurry = (/** @type {boolean} */ on) => setHurry(on ? 3 : 1), playing = () => !['command', 'end'].includes(root.dataset.phase);
$('.arena').addEventListener('pointerdown', (/** @type {any} */ e) => { if (!e.target.closest('button, dialog') && playing()) hurry(true); });
addEventListener('pointerup', () => hurry(false)); addEventListener('pointercancel', () => hurry(false)); addEventListener('blur', () => hurry(false));
addEventListener('keydown', (/** @type {any} */ e) => {
  if (H.sheetOpen() || e.target.closest?.('input, textarea')) return;
  if (e.key === ' ' && playing() && !e.target.closest?.('button:not([disabled])')) { e.preventDefault(); hurry(true); }
  if (!playing() && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) { const b = $(`.deck [data-key="${CSS.escape(e.key.length === 1 ? e.key.toLowerCase() : e.key)}"]`); if (b && !b.disabled && e.key !== 'Enter') { e.preventDefault(); b.click(); return; } }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && KEYS[e.key.toLowerCase()]) { e.preventDefault(); KEYS[e.key.toLowerCase()]?.(); }
});
addEventListener('keyup', (e) => { if (e.key === ' ') hurry(false); });
// the check scripts read the running battle through this; the dev server is the only thing that serves it
if (import.meta.env.DEV) /** @type {any} */ (window).__duel = { E, G, W, A, FX, H, M, T, setSpeed, model, loadModel, match: () => match };
initSound($('.snd')); G.begin();
start({ team: q.get('team')?.split(',').filter(Boolean), rival: q.get('rival')?.split(',').filter(Boolean), seed: q.get('seed') ? Number(q.get('seed')) >>> 0 : undefined }).catch((err) => { console.error(err); root.dataset.phase = 'error'; H.caption(`The battle could not start: ${esc(err.message)}`); });
