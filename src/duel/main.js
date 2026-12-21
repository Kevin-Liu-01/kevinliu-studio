// The duel's flow: deal two teams of three, bring the leads onto the field, ask for a command, play the engine's events
// for the turn as one sequence on the stage, and again until one side has no card standing. The engine decides
// everything; this file only shows it.
import { E, ready } from './engine.js';
import * as S from './stage.js';
import * as FX from './fx.js';
import * as H from './hud.js';
import { wait, freeze, setSpeed, setHurry, T } from './clock.js';
import { disc, STATUS, STAT } from './palette.js';
import { initSound, cards as soundCards, sfx, sig, music, stopMusic } from './audio.js';

const $ = (s, e = document) => e.querySelector(s);
const CAST = JSON.parse($('#duel-cast').textContent);
const root = $('.duel');
const q = new URLSearchParams(location.search);
const SPEED_KEY = 'kevin-liu-studio:duel-speed';
const SPEEDS = [1, 1.5, 2];

let match = null, run = 0, seen = new Set([0]);
const sideOf = (uid) => uid.split(':')[0];
const slotOf = (uid) => Number(uid.split(':')[1]);
const who = (id) => CAST[id] ?? { title: id, energy: '#c9c2b8', deep: '#3a332c', figure: '', world: '', card: '' };
const titleOf = (uid) => who(match.state.teams[sideOf(uid)][slotOf(uid)]).title;
const named = (side, t) => (side === 'rival' ? `The rival's ${t}` : t);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function plate(side, st = match.state) {
  const s = st.sides[side], f = s.team[s.active], c = who(f.id);
  FX.status(side, f.hp > 0 ? f.status : null);
  H.plate(side, { title: c.title, energy: c.energy, hp: f.hp, maxHp: f.maxHp, status: f.status, stages: f.stages, team: s.team.map((t, i) => ({ hp: t.hp, active: i === s.active })), seen });
}
function benchOf(side, st = match.state) {
  const s = st.sides[side];
  return s.team.map((f, i) => ({ slot: i, title: who(f.id).title, figure: who(f.id).card, hp: f.hp, maxHp: f.maxHp })).filter((f) => f.slot !== s.active);
}

// ---------------------------------------------------------------- one turn's events, shown
async function present(events) {
  for (let i = 0; i < events.length; i++) {
    const e = events[i], st = e.state ?? match.state;
    switch (e.kind) {
      case 'turn':
        H.log(`Turn ${e.turn}`, 'turn');
        S.guard('player', false); S.guard('rival', false);
        break;
      case 'switch': await doSwitch(e, st); break;
      case 'move': {
        let j = i + 1;
        while (j < events.length && ['trait', 'crit', 'hit', 'miss'].includes(events[j].kind) && events[j].side === e.side) j++;
        while (j < events.length && events[j].kind === 'trait' && ['hit', 'crit'].includes(events[j - 1]?.kind)) j++;
        await doMove(e, events.slice(i + 1, j));
        i = j - 1;
        break;
      }
      case 'guard': {
        sfx('bt.guard');
        S.guard(e.side, true);
        FX.aura('Infra', e.side, { color: '#cfe0ff' });
        H.log(`${esc(named(e.side, titleOf(e.fighter)))} braces behind a guard`);
        await H.caption(`${named(e.side, titleOf(e.fighter))} braces behind a guard.`);
        break;
      }
      case 'item': {
        const t = sideOf(e.target), on = st.sides[t].active === slotOf(e.target);
        sfx(`bt.item.${e.item}`);
        H.log(`${e.side === 'player' ? 'You use' : 'The rival uses'} <b>${esc(e.name)}</b> on ${esc(titleOf(e.target))}${e.detail ? `: ${esc(e.detail)}` : ''}`);
        H.caption(`${e.side === 'player' ? 'You use' : 'The rival uses'} ${e.name} on ${titleOf(e.target)}.`);
        if (on) {
          FX.heal(t); S.bob(t, true);
          if (e.hp && e.hp[1] !== e.hp[0]) { H.pop(S.spot(t), `+${e.hp[1] - e.hp[0]}`, 'heal'); await H.health(t, e.hp[0], e.hp[1], st.sides[t].team[slotOf(e.target)].maxHp); }
          else await wait(600);
        } else await wait(700);
        plate(t, st);
        break;
      }
      case 'status': await doStatus(e, st); break;
      case 'effect': await doEffect(e, st); break;
      case 'trait': {
        const d = disc(E.fighterDef(match.state.teams[e.side][slotOf(e.fighter)]).disciplines[0]);
        sfx('bt.trait');
        H.shout(`${e.trait}${e.detail ? ` · ${e.detail}` : ''}`, 'trait', d.hue);
        H.log(`${esc(named(e.side, titleOf(e.fighter)))}: ${esc(e.trait)}${e.detail ? ` (${esc(e.detail)})` : ''}`, 'trait');
        if (e.trait === 'Relaunch') await H.caption(`${named(e.side, titleOf(e.fighter))} relaunched and holds on!`);
        else await wait(380);
        break;
      }
      case 'ko': {
        const id = match.state.teams[e.side][slotOf(e.fighter)];
        sig(id, 'ko', 'bt.ko');
        H.log(`${esc(named(e.side, titleOf(e.fighter)))} is down`, 'ko');
        H.caption(`${named(e.side, titleOf(e.fighter))} is down!`, { hold: 0.6 });
        FX.status(e.side, null);
        FX.ko(e.side, who(id).energy);
        await S.faint(e.side);
        plate(e.side, st);
        await wait(300);
        break;
      }
      default: break;
    }
  }
}

async function doSwitch(e, st) {
  if (e.reason === 'lead') return;
  const side = e.side, slot = slotOf(e.to);
  if (e.from && st.sides[side].team[slotOf(e.from)]?.hp > 0) {
    H.caption(side === 'player' ? `${titleOf(e.from)}, come back!` : `The rival calls back ${titleOf(e.from)}.`, { hold: 0.3 });
    sfx('bt.switch.fly');
    FX.status(side, null);
    await S.recall(side);
  }
  if (side === 'rival') seen.add(slot);
  const c = who(e.card);
  await S.cast(side, c);
  H.log(`${side === 'player' ? 'Go' : 'The rival sends out'} <b>${esc(c.title)}</b>`, 'switch');
  S.shot(side, 420);
  H.caption(side === 'player' ? `Go, ${c.title}!` : `The rival sends out ${c.title}!`, { hold: 0.3 });
  sfx('bt.launch');
  await S.enter(side, { onLand: () => { FX.arrive(side, c.energy); sig(e.card, 'entrance', 'bt.switch.fly'); } });
  plate(side, st);
  await S.shot('wide', 420);
}

async function doMove(e, group) {
  const side = e.side;
  const d = e.move.discipline === 'Neutral' ? 'Infra' : e.move.discipline;
  const hit = group.find((x) => x.kind === 'hit'), miss = group.find((x) => x.kind === 'miss'), crit = group.some((x) => x.kind === 'crit');
  const name = named(side, who(e.card).title);
  H.log(`<b>${esc(name)}</b> used <b style="color:${disc(d).hue}">${esc(e.move.name)}</b>`, side);
  const said = H.caption(`${name} used ${e.move.name}!`, { hold: 0.2 });
  for (const t of group.filter((x) => x.kind === 'trait')) { sfx('bt.trait'); H.shout(`${t.trait}${t.detail ? ` · ${t.detail}` : ''}`, 'trait', disc(d).hue); }
  sig(e.card, e.move.id, e.power ? `bt.disc.${d.toLowerCase()}.charge` : 'bt.support');
  // a move with no target is a support move: the caster glows, and its effect events follow
  if (!hit && !miss) {
    S.shot(side, 380);
    S.rear(side, 420);
    await wait(120);
    FX.aura(d, side);
    await said;
    await wait(260);
    return;
  }
  const t = sideOf((hit ?? miss).target), tf = (hit?.state ?? match.state).sides[t].team[slotOf((hit ?? miss).target)];
  const eff = hit?.effectiveness ?? 1, share = hit ? Math.min(1, hit.damage / tf.maxHp) : 0.1;
  S.shot(`from-${side}`, 420);
  const power = e.power ?? 60, missed = Boolean(miss && !hit);
  // gather, then go: Game charges in, the others throw from where they stand
  if (d === 'Game') { await FX.charge(d, side, { power }); await S.lunge(side); }
  else { S.rear(side, 620); await FX.charge(d, side, { power }); }
  if (missed) wait(d === 'Game' ? 0 : 200).then(() => S.sidestep(t));
  await FX.shoot(d, side, { hits: hit?.hits ?? 1, power, miss: missed });
  if (missed) {
    sfx('bt.miss');
    H.shout('Missed', 'weak');
    H.log(`${esc(named(t, tf ? who(tf.id).title : ''))} dodged it`);
    await said;
    await wait(300);
    return;
  }
  const strong = eff > 1.01, weak = eff < 0.99, n = Math.max(1, hit.hits ?? 1);
  for (let k = 0; k < n; k++) {
    const last = k === n - 1;
    if (last) await freeze(crit ? 120 : share > 0.3 ? 90 : 55);
    S.struck(t, last ? share : share * 0.4);
    FX.land(d, t, { hard: last ? share : share * 0.4, crit: crit && last, weak, strong: strong && last });
    S.shake(Math.min(1, (last ? share * 1.8 : 0.2) + (crit && last ? 0.35 : 0)));
    sfx(`bt.disc.${d.toLowerCase()}.hit`);
    if (k < n - 1) await wait(150);
  }
  sfx(crit ? 'bt.crit' : n > 1 ? 'bt.hit.multi' : share > 0.33 ? 'bt.hit.heavy' : share > 0.15 ? 'bt.hit.medium' : 'bt.hit.light', { intensity: share });
  H.pop(S.spot(t), `${hit.damage}`, crit ? 'crit' : strong ? 'strong' : weak ? 'weak' : '');
  if (crit) H.shout('Critical hit', 'crit');
  else if (strong) { H.shout('Strong', 'strong', disc(d).hue); sfx('bt.strong'); }
  else if (weak) { H.shout('Weak', 'weak'); sfx('bt.resisted'); }
  H.log(`${esc(named(t, who(tf.id).title))} lost ${Math.round((100 * hit.damage) / tf.maxHp)}%${n > 1 ? ` in ${n} hits` : ''}${crit ? ', a critical hit' : ''}${strong ? ', strong' : weak ? ', weak' : ''}`);
  await H.health(t, hit.hp[0], hit.hp[1], tf.maxHp, 420 + share * 600);
  plate(t, hit.state ?? match.state);
  await said;
}

async function doEffect(e, st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], on = st.sides[side].active === slotOf(e.fighter);
  const nm = named(side, titleOf(e.fighter)), t = e.effect;
  if (/Up$/.test(t) && t !== 'critUp') {
    const key = t.replace('Up', ''), up = (e.amount ?? 1) > 0;
    sfx('bt.fx.statup');
    if (on) { S.bob(side, up); FX.rise(side, up); H.pop(S.spot(side), `${STAT[key] ?? key} ${up ? '+' : ''}${e.amount}`, up ? 'stat' : 'weak'); }
    plate(side, st);
    H.log(`${esc(nm)}: ${STAT[key] ?? key} ${up ? 'up' : 'down'}`);
    await H.caption(`${nm}'s ${STAT[key] ?? key} ${up ? (Math.abs(e.amount) > 1 ? 'rose sharply' : 'rose') : 'fell'}!`);
  } else if (t === 'critUp') {
    sfx('bt.fx.critup');
    if (on) { S.bob(side); FX.rise(side, true, '#ffe066'); }
    H.log(`${esc(nm)} lines up a critical hit`);
    await H.caption(`${nm} is lining up a critical hit.`);
  } else if (t === 'barrier') {
    sfx('bt.fx.barrier');
    if (on) { S.guard(side, true); FX.aura('Infra', side, { color: '#9fd0ff' }); }
    H.log(`${esc(nm)} raises a barrier`);
    await H.caption(`${nm} raises a barrier.`);
  } else if (t === 'heal' || t === 'drain') {
    sfx('bt.fx.heal');
    if (on && e.hp && e.hp[1] > e.hp[0]) {
      FX.heal(side);
      H.pop(S.spot(side), `+${e.hp[1] - e.hp[0]}`, 'heal');
      await H.health(side, e.hp[0], e.hp[1], f.maxHp, 460);
    }
    plate(side, st);
    H.log(`${esc(nm)} restores ${e.amount}`);
    await H.caption(t === 'drain' ? `${nm} drains back ${e.amount}.` : `${nm} restores ${e.amount}.`);
  } else if (t === 'recoil') {
    sfx('bt.fx.recoil');
    if (on && e.hp) { S.struck(side, 0.15); H.pop(S.spot(side), `${e.amount}`, 'weak'); await H.health(side, e.hp[0], e.hp[1], f.maxHp, 380); }
    plate(side, st);
    H.log(`${esc(nm)} takes ${e.amount} recoil`);
    await H.caption(`${nm} takes ${e.amount} recoil.`);
  }
}

async function doStatus(e, st) {
  const side = e.side, f = st.sides[side].team[slotOf(e.fighter)], s = STATUS[e.status] ?? { name: e.status, hue: '#ffffff' };
  const nm = named(side, titleOf(e.fighter));
  if (e.change === 'applied') {
    sfx(`bt.status.${e.status}`);
    FX.aura('Shader', side, { color: s.hue });
    plate(side, st);
    H.log(`${esc(nm)}: ${s.name}`);
    await H.caption(`${nm} ${{ burn: 'is burning!', poison: 'is poisoned!', sleep: 'fell asleep!', stun: 'is stunned!' }[e.status] ?? `has ${s.name}.`}`);
  } else if (e.change === 'tick') {
    sfx(`bt.status.${e.status}.tick`);
    S.struck(side, 0.12);
    if (e.damage) H.pop(S.spot(side), `${e.damage}`, 'weak');
    if (e.hp) await H.health(side, e.hp[0], e.hp[1], f.maxHp, 380);
    plate(side, st);
    await H.caption(`${nm} is hurt by ${s.name.toLowerCase()}.`);
  } else if (e.change === 'skip') {
    sfx('bt.status.skip');
    S.bob(side, false);
    await H.caption(`${nm} ${e.status === 'sleep' ? 'is fast asleep.' : 'is stunned and can’t move.'}`);
  } else if (e.change === 'cleared') {
    sfx('bt.status.clear');
    plate(side, st);
    await H.caption(`${nm} shook off ${s.name.toLowerCase()}.`);
  }
}

// ---------------------------------------------------------------- asking
function ask() {
  return new Promise((resolve) => {
    const st = match.state, s = st.sides.player, f = s.team[s.active], def = E.fighterDef(f.id);
    const foe = st.sides.rival.team[st.sides.rival.active];
    root.dataset.phase = 'command';
    H.ask({
      who: { ...who(f.id), slot: s.active, hp: f.hp, maxHp: f.maxHp },
      moves: def.moves.map((m, i) => ({ ...m, uses: m.pp, pp: f.pp[i] })),
      foeDisc: E.fighterDef(foe.id).disciplines, matchup: E.matchup,
      legal: match.legal(), kit: match.kit('player'), kitLeft: E.KIT_USES - st.stats.player.items,
      bench: benchOf('player', st),
      pick: (a) => { sfx('bt.ui.confirm'); resolve(a); },
      auto: () => { sfx('bt.ui.confirm'); resolve('auto'); },
    });
  });
}
function askReplace() {
  return new Promise((resolve) => {
    root.dataset.phase = 'command';
    H.caption(`Who goes in next?`, { hold: 0 });
    H.askReplace({ bench: benchOf('player'), pick: (slot) => { sfx('bt.ui.confirm'); resolve(slot); } });
  });
}

// ---------------------------------------------------------------- a battle
async function start({ team, rival, seed }) {
  const id = ++run;
  await ready;
  if (id !== run) return;
  const teams = E.legalTeams();
  seed = seed ?? ((Math.random() * 2 ** 31) >>> 0);
  team = team ?? teams[seed % teams.length];
  match = new E.Match({ team, rival, seed });
  seen = new Set([0]);
  history.replaceState(null, '', `?team=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}`);
  FX.clear();
  root.dataset.phase = 'load';
  H.plates(false); H.busy('Dealing the cards');
  $('.log ol').innerHTML = '';
  soundCards([...match.team, ...match.rival]);
  const lead = { player: match.state.teams.player[match.state.sides.player.active], rival: match.state.teams.rival[match.state.sides.rival.active] };
  [...match.team, ...match.rival].forEach((x) => { const i = new Image(); i.src = who(x).figure; const p = new Image(); p.src = who(x).card; });
  await Promise.all([S.field(who(lead.rival).world), S.cast('rival', who(lead.rival)), S.cast('player', who(lead.player))]);
  await FX.prime();
  if (id !== run) return;
  // the opening: the far world first, then each lead thrown onto its platform
  root.dataset.phase = 'intro';
  await S.shot('intro', 0);
  H.busy(`${match.rival.map((x) => who(x).title).join(' · ')}`);
  H.caption(`A rival team steps up: ${match.rival.map((x) => who(x).title).join(', ')}.`, { hold: 0.3 });
  music('mus.arena');
  await S.shot('rival', 1300, 'cubic-bezier(.6,0,.2,1)');
  H.caption(`The rival sends out ${who(lead.rival).title}!`, { hold: 0.2 });
  sfx('bt.launch');
  await S.enter('rival', { onLand: () => { FX.arrive('rival', who(lead.rival).energy); sig(lead.rival, 'entrance', 'bt.switch.fly'); } });
  H.log(`The rival sends out <b>${esc(who(lead.rival).title)}</b>`, 'switch');
  plate('rival');
  S.shot('player', 600);
  await wait(250);
  H.caption(`Go, ${who(lead.player).title}!`, { hold: 0.2 });
  sfx('bt.launch');
  await S.enter('player', { onLand: () => { FX.arrive('player', who(lead.player).energy); sig(lead.player, 'entrance', 'bt.switch.fly'); } });
  H.log(`Go, <b>${esc(who(lead.player).title)}</b>`, 'switch');
  plate('player');
  await S.shot('wide', 600);
  if (id !== run) return;
  // while the first command is chosen, everyone still on the bench is built
  S.warm([...match.team, ...match.rival].filter((x) => x !== lead.player && x !== lead.rival).map(who));
  while (id === run) {
    if (match.phase === 'over') return end(id);
    let events;
    if (match.mustReplace) events = match.replace(await askReplace());
    else { const a = await ask(); events = a === 'auto' ? match.step() : match.act(a); }
    if (id !== run) return;
    root.dataset.phase = 'turn';
    H.busy('');
    await present(events);
    await S.shot('wide', 450);
  }
}

async function end(id) {
  const st = match.state, won = st.winner === 'player';
  root.dataset.phase = 'end';
  stopMusic();
  sfx(won ? 'bt.result.win' : 'bt.result.lose');
  music(won ? 'mus.victory' : 'mus.defeat', { fade: 300 });
  const side = won ? 'player' : 'rival';
  S.shot(side, 900);
  if (won) FX.confetti(match.team.map((x) => who(x).energy).concat(['#ffffff', '#ffe066']), side);
  H.log(won ? 'You win' : 'The rival wins', 'end');
  await H.caption(won ? 'You won the battle!' : 'The rival won the battle.', { hold: 0.6 });
  if (id !== run) return;
  const dealt = new Map();
  for (const e of match.events) if (e.kind === 'hit' && e.side === 'player') dealt.set(e.actor, (dealt.get(e.actor) ?? 0) + e.damage);
  const best = [...dealt.entries()].sort((x, y) => y[1] - x[1])[0];
  H.result({
    won, turns: st.turn, line: best ? `${titleOf(best[0])} dealt ${best[1]}` : 'No damage dealt',
    again: () => start({}), rematch: () => start({ team: match.team, rival: match.rival }),
  });
}

// ---------------------------------------------------------------- controls that stay: speed, hurry, sound, keys
const speedBtn = $('.speed');
let speed = Number(localStorage.getItem(SPEED_KEY)) || 1;
if (!SPEEDS.includes(speed)) speed = 1;
const showSpeed = () => { setSpeed(speed); speedBtn.textContent = `${speed}×`; speedBtn.setAttribute('aria-label', `Speed ${speed} times`); };
showSpeed();
speedBtn.onclick = () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; try { localStorage.setItem(SPEED_KEY, String(speed)); } catch { /* */ } showSpeed(); };
const stageEl = $('.arena');
const hurry = (on) => setHurry(on ? 3 : 1);
stageEl.addEventListener('pointerdown', (e) => { if (!e.target.closest('button') && root.dataset.phase !== 'command') hurry(true); });
addEventListener('pointerup', () => hurry(false)); addEventListener('pointercancel', () => hurry(false));
addEventListener('keydown', (e) => {
  if (e.key === ' ' && root.dataset.phase !== 'command' && !e.target.closest('button')) { e.preventDefault(); hurry(true); }
  if (root.dataset.phase === 'command' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const b = $(`.deck [data-key="${e.key.toLowerCase()}"]`);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  }
});
addEventListener('keyup', (e) => { if (e.key === ' ') hurry(false); });
$('.logb')?.addEventListener('click', () => root.toggleAttribute('data-log'));
initSound($('.snd'));
void T;

start({
  team: q.get('team')?.split(',').filter(Boolean),
  rival: q.get('rival')?.split(',').filter(Boolean),
  seed: q.get('seed') ? Number(q.get('seed')) >>> 0 : undefined,
}).catch((err) => { console.error(err); H.caption(`The battle could not start: ${err.message}`); });
