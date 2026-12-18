// The battle, end to end: reads the address, deals the hand on the deterministic engine (./engine.js: the kit's copy
// of vendor/battle/vendor/engine.js, the same rules, CPU and logs the rounds' battle plays), then turns every batch of engine events into a beat on the
// stage, in the HUD and in sound. Mat and Arena are two stages for the same battle, switched in place.
//
// Address: #team=a,b,c&rival=x,y,z&seed=N&v=2&mode=arena|mat, with &log=...&resume=1 while a battle is under way (a
// reload picks it up where it was) and &log=... alone to watch a finished battle as a replay.
import { E, ready } from './engine.js';
import { Scene } from './scene.js';
import * as FX from './fx.js';
import { Hud } from './hud.js';
import { disc, STATUS, STAT } from './palette.js';
import { initSound, sfx, music, stopMusic, setGroups } from './audio.js';

const root = document.getElementById('bt');
const $ = (s) => root.querySelector(s);
const q = new URLSearchParams(location.search);
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = reducedQuery.matches || q.get('reduced') === '1';
const HOME = root.dataset.home || '/';
const other = (s) => (s === 'player' ? 'rival' : 'player');
const title = (id) => E.fighterDef(id).title;
const SPEED_KEY = 'kevin-liu-studio:battle-speed';

const scene = new Scene($('#bt-stage'), { reduced });
const hud = new Hud(root, scene);

// ---------------------------------------------------------------- the address
function readHash() {
  const raw = location.hash.replace(/^#/, '');
  const p = new URLSearchParams(raw);
  const list = (k) => (p.get(k) ? p.get(k).split(',').map((s) => s.trim()).filter(Boolean) : null);
  const seed = /^\d+$/.test(p.get('seed') ?? '') ? Number(p.get('seed')) >>> 0 : null;
  const mode = p.get('mode') === 'mat' || p.get('mode') === 'arena' ? p.get('mode') : null;
  const v = p.get('v');
  const usable = (!v || v === vnum()) && p.get('forms') !== '1';
  return { team: list('team'), rival: list('rival'), seed, mode, log: usable ? p.get('log') : null, resume: p.get('resume') === '1', refused: !usable && Boolean(p.get('log')) };
}
const vnum = () => E.VERSION.replace(/\D/g, '');
function writeHash() {
  if (!match) return;
  const r = match.record();
  const parts = [`team=${r.team.join(',')}`, `rival=${r.rival.join(',')}`, `seed=${r.seed}`, `v=${vnum()}`];
  if (r.log && match.phase !== 'over') parts.push(`log=${r.log}`, 'resume=1');
  else if (r.log) parts.push(`log=${r.log}`);
  parts.push(`mode=${mode}`);
  history.replaceState(null, '', `${location.pathname}${location.search}#${parts.join('&')}`);
  $('.bt-brand').href = leaveHref();
}
function leaveHref() { return match ? `${HOME}#you=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}` : HOME; }
function replayHref() {
  const r = match.record();
  return `${location.origin}${location.pathname}#team=${r.team.join(',')}&rival=${r.rival.join(',')}&seed=${r.seed}&v=${vnum()}${r.log ? `&log=${r.log}` : ''}&mode=${mode}`;
}

/** A legal hand of three for a seed: the engine's budget (7) and no repeats. */
function dealTeam(seed) {
  const R = rngOf(seed ^ 0xa5a5);
  const ids = E.FIGHTERS.map((f) => f.id);
  for (let tries = 0; tries < 400; tries++) {
    const t = [];
    while (t.length < 3) { const id = ids[Math.floor(R() * ids.length)]; if (!t.includes(id)) t.push(id); }
    if (E.teamCost(t) <= E.RULES.team.budget) return t;
  }
  return E.legalTeams()[0];
}
function rngOf(seed) { let a = seed >>> 0 || 7; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const newSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) % 1e9;

// ---------------------------------------------------------------- pictures
const hiDpr = Math.min(2, devicePixelRatio || 1);
const figSrc = (id, view, big) => `/battle/media/figures/${id}/${view}${big && innerWidth * hiDpr > 900 ? '@2x' : ''}.webp`;
const imgCache = new Map();
function img(src) {
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((res, rej) => {
      const i = new Image(); i.decoding = 'async'; i.src = src;
      i.decode().then(() => res(i), () => (i.complete && i.naturalWidth ? res(i) : rej(new Error(`picture ${src}`))));
    }));
  }
  return imgCache.get(src);
}
/** The stage's fighter for a team member, dressed once: its rear for the player's side, its front for the rival's. */
const actorCache = new Map();
function actorFor(side, slot) {
  const uid = `${side}:${slot}`;
  if (!actorCache.has(uid)) {
    const id = match.state.teams[side][slot], def = E.fighterDef(id);
    actorCache.set(uid, Promise.all([img(figSrc(id, side === 'player' ? 'rear' : 'front', true)), img(figSrc(id, 'front', side === 'player'))])
      .then(([body, face]) => scene.make(side, def, body, face)));
  }
  return actorCache.get(uid);
}
const known = new Map();
async function bring(side, slot) {
  const a = await actorFor(side, slot);
  known.set(`${side}:${slot}`, a);
  scene.use(side, a);
  return a;
}

// ---------------------------------------------------------------- state the HUD reads
let match = null, mode = 'arena', view = null, seenRival = new Set([0]);
function teamView(side, st = view) {
  const s = st.sides[side];
  return s.team.map((f, i) => ({ ...f, def: E.fighterDef(f.id), active: i === s.active, seen: side === 'player' || seenRival.has(i), thumb: figSrc(f.id, 'front', false) }));
}
function platesFrom(st = view, hp = {}) {
  for (const side of ['player', 'rival']) {
    const s = st.sides[side], f = s.team[s.active];
    hud.plate(side, f, E.fighterDef(f.id), teamView(side, st), hp[side] ?? f.hp);
  }
  benchFrom(st);
}
function benchFrom(st = view) {
  for (const side of ['player', 'rival']) {
    const s = st.sides[side];
    scene.setBench(side, s.team.map((f, i) => ({ i, f })).filter(({ i }) => i !== s.active).map(({ i, f }) => ({ actor: side === 'player' || seenRival.has(i) ? known.get(`${side}:${i}`) ?? null : null, down: f.hp <= 0 })));
  }
}
const nameOf = (uid) => { const [side, slot] = uid.split(':'); return title(match.state.teams[side][Number(slot)]); };
const sideOfUid = (uid) => uid.split(':')[0];
const slotOfUid = (uid) => Number(uid.split(':')[1]);
const who = (side, name) => (side === 'rival' ? `The rival's ${name}` : name);

// ---------------------------------------------------------------- presenting a batch of events
async function present(events, { replay = false } = {}) {
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const st = e.state ?? view;
    switch (e.kind) {
      case 'turn': {
        hud.turn(e.turn);
        sfx('bt.turn');
        await Promise.all([FX.unguard(scene, 'player'), FX.unguard(scene, 'rival')]);
        break;
      }
      case 'switch': {
        if (e.reason === 'lead') break;
        const side = e.side, toSlot = slotOfUid(e.to);
        const cur = scene.actor(side);
        if (e.from && cur?.visible) {
          await hud.say(side === 'player' ? `${nameOf(e.from)}, come back!` : `The rival calls back ${nameOf(e.from)}.`, { hold: 0.4 });
          sfx('bt.switch.fly');
          await FX.recall(scene, side);
        }
        if (side === 'rival') seenRival.add(toSlot);
        const a = await bring(side, toSlot);
        a.status = st.sides[side].team[toSlot].status;
        view = st; platesFrom(st);
        hud.say(side === 'player' ? `Go, ${title(e.card)}!` : `The rival sends out ${title(e.card)}!`, { hold: 0.5 });
        sfx('bt.launch');
        await FX.enter(scene, side);
        await scene.wait(260);
        break;
      }
      case 'move': {
        let j = i + 1;
        while (j < events.length && ['trait', 'crit', 'hit', 'miss'].includes(events[j].kind) && events[j].side === e.side) j++;
        // a trait the target carries (Per-Rule Cap) can sit inside the group too
        while (j < events.length && events[j].kind === 'trait' && ['hit', 'crit'].includes(events[j - 1]?.kind)) j++;
        await doMove(e, events.slice(i + 1, j));
        i = j - 1;
        view = events[i].state ?? view;
        break;
      }
      case 'guard': {
        const side = e.side;
        sfx('bt.guard');
        FX.guard(scene, side);
        await hud.say(`${who(side, nameOf(e.fighter))} braces behind a guard.`, { hold: 0.6 });
        break;
      }
      case 'item': {
        const side = e.side, tSide = sideOfUid(e.target), tSlot = slotOfUid(e.target);
        sfx(`bt.item.${e.item}`);
        await hud.say(`${side === 'player' ? 'You use' : 'The rival uses'} ${e.name} on ${nameOf(e.target)}.`, { hold: 0.4 });
        const active = st.sides[tSide].active === tSlot;
        if (active && e.hp && e.hp[1] > e.hp[0]) {
          FX.heal(scene, tSide);
          FX.number(scene, tSide, `+${e.hp[1] - e.hp[0]}`, { color: '#5fffbe' });
          await hud.hp(tSide, e.hp[0], e.hp[1], st.sides[tSide].team[tSlot].maxHp);
        } else if (active) await FX.cast(scene, tSide, 'Data');
        view = st; platesFrom(st);
        if (e.detail) await hud.say(String(e.detail), { hold: 0.6 });
        break;
      }
      case 'status': {
        const side = e.side, f = st.sides[side].team[slotOfUid(e.fighter)], S = STATUS[e.status] ?? { name: e.status, hue: '#ffffff' };
        const nm = who(side, nameOf(e.fighter));
        const a = scene.actor(side);
        if (e.change === 'applied') {
          if (a) a.status = e.status;
          sfx(`bt.status.${e.status}`);
          FX.afflict(scene, side, S.hue);
          view = st; platesFrom(st);
          await hud.say(`${nm} ${{ burn: 'is burning!', poison: 'is poisoned!', sleep: 'fell asleep!', stun: 'is stunned!' }[e.status] ?? `has ${S.name}.`}`);
        } else if (e.change === 'tick') {
          sfx(`bt.status.${e.status}.tick`);
          FX.afflict(scene, side, S.hue);
          if (e.damage) FX.number(scene, side, `-${e.damage}`, { color: S.hue });
          if (e.hp) await hud.hp(side, e.hp[0], e.hp[1], f.maxHp, 380);
          view = st; platesFrom(st);
          await hud.say(`${nm} is hurt by ${S.name.toLowerCase()}.`, { hold: 0.6 });
        } else if (e.change === 'skip') {
          FX.afflict(scene, side, S.hue);
          await hud.say(`${nm} ${e.status === 'sleep' ? 'is fast asleep' : 'is stunned and can’t move'}.`);
        } else if (e.change === 'cleared') {
          if (a) a.status = null;
          sfx('bt.status.clear');
          view = st; platesFrom(st);
          await hud.say(`${nm} shook off ${S.name.toLowerCase()}.`, { hold: 0.6 });
        }
        break;
      }
      case 'effect': await doEffect(e, st); break;
      case 'trait': {
        const side = e.side, d = disc(E.fighterDef(match.state.teams[side][slotOfUid(e.fighter)]).disciplines[0]);
        sfx('bt.trait');
        hud.callout(`${e.trait}${e.detail ? ` · ${e.detail}` : ''}`, { tone: 'trait', color: d.hue });
        if (e.trait === 'Relaunch') await hud.say(`${who(side, nameOf(e.fighter))} relaunched and holds on!`);
        else await scene.wait(260);
        break;
      }
      case 'ko': {
        const side = e.side;
        sfx('bt.ko');
        await FX.faint(scene, side);
        view = st; platesFrom(st);
        await hud.say(`${who(side, nameOf(e.fighter))} is down!`);
        break;
      }
      case 'result': view = st; break;
      default: break;
    }
  }
  view = match.state;
  if (!replay) writeHash();
}

async function doMove(e, group) {
  const side = e.side, foe = other(side);
  const def = E.fighterDef(e.card);
  const m = e.struggle ? { ...E.STRUGGLE, discipline: 'Infra' } : { ...(def.moves[e.move.index] ?? {}), name: e.move.name, discipline: e.move.discipline === 'Neutral' ? 'Infra' : e.move.discipline, power: e.power ?? def.moves[e.move.index]?.power };
  const hit = group.find((x) => x.kind === 'hit'), miss = group.find((x) => x.kind === 'miss'), crit = group.some((x) => x.kind === 'crit');
  const traits = group.filter((x) => x.kind === 'trait');
  const dkey = String(m.discipline).toLowerCase();
  const said = hud.say(`${who(side, title(e.card))} uses ${m.name}!`, { hold: 0.25 });
  await scene.wait(scene.rush ? 40 : 200);
  for (const t of traits) { hud.callout(`${t.trait}${t.detail ? ` · ${t.detail}` : ''}`, { tone: 'trait', color: disc(m.discipline).hue }); sfx('bt.trait'); }
  sfx(m.power ? `bt.disc.${dkey}.charge` : 'bt.support');
  const tSide = hit ? sideOfUid(hit.target) : foe;
  const tf = hit && (hit.state ?? view).sides[tSide].team[slotOfUid(hit.target)];
  const eff = hit?.effectiveness ?? 1;
  const share = hit && tf ? hit.damage / tf.maxHp : 0.2;
  const strong = eff > 1.01, weak = eff < 0.99;
  let drained = null;
  await FX.move(scene, side, m, {
    miss: Boolean(miss) && !hit, hits: hit?.hits ?? 1, crit, strong, weak, share,
    onHit: (i, n) => {
      if (i === 0) {
        sfx(`bt.disc.${dkey}.hit`);
        sfx(crit ? 'bt.crit' : n > 1 ? 'bt.hit.multi' : share > 0.33 ? 'bt.hit.heavy' : share > 0.15 ? 'bt.hit.medium' : 'bt.hit.light', { intensity: share });
        if (hit) {
          FX.number(scene, tSide, String(hit.damage), { big: crit || share > 0.3, color: crit ? '#ffe066' : '#ffffff' });
          drained = hud.hp(tSide, hit.hp[0], hit.hp[1], tf.maxHp, 460 + Math.min(500, share * 900));
        }
        if (crit) hud.callout('Critical hit', { tone: 'crit' });
        else if (strong) { hud.callout(`Strong ×${+eff.toFixed(2)}`, { tone: 'strong', color: disc(m.discipline).hue }); sfx('bt.strong'); }
        else if (weak) { hud.callout(`Resisted ×${+eff.toFixed(2)}`, { tone: 'weak' }); sfx('bt.resisted'); }
      }
    },
  });
  await said;
  await drained;
  if (miss && !hit) { sfx('bt.miss'); hud.callout('Miss', { tone: 'weak' }); await hud.say(`${who(foe, title(match.state.teams[foe][(view ?? match.state).sides[foe].active]))} dodged it!`, { hold: 0.6 }); }
  if (hit) {
    view = hit.state ?? view; platesFrom(view);
    const lines = [];
    if (crit) lines.push('A critical hit!');
    if (strong) lines.push(eff > 2 ? 'It cuts right through!' : 'It hits hard against that discipline!');
    if (weak) lines.push(eff < 0.5 ? 'It barely lands.' : 'It’s resisted…');
    if (hit.graze) lines.push('Only a graze.');
    for (const l of lines) await hud.say(l, { hold: 0.55 });
  }
}

async function doEffect(e, st) {
  const side = e.side, nm = who(side, nameOf(e.fighter)), f = st.sides[side].team[slotOfUid(e.fighter)];
  const onStage = st.sides[side].active === slotOfUid(e.fighter);
  const t = e.effect;
  if (/Up$/.test(t) && t !== 'critUp') {
    const key = t.replace('Up', ''), up = (e.amount ?? 1) > 0;
    sfx('bt.fx.statup');
    if (onStage) FX.stat(scene, side, up, up ? '#6ae4ff' : '#ff7a9a');
    view = st; platesFrom(st);
    await hud.say(`${nm}'s ${STAT[key] ?? key} ${up ? (Math.abs(e.amount) > 1 ? 'rose sharply' : 'rose') : 'fell'}!`, { hold: 0.6 });
  } else if (t === 'critUp') {
    sfx('bt.fx.critup');
    if (onStage) FX.stat(scene, side, true, '#ffe066');
    await hud.say(`${nm} is lining up a critical hit.`, { hold: 0.6 });
  } else if (t === 'barrier') {
    sfx('bt.fx.barrier');
    if (onStage) { FX.guard(scene, side); }
    view = st; platesFrom(st);
    await hud.say(`${nm} raises a barrier.`, { hold: 0.6 });
  } else if (t === 'heal' || t === 'drain') {
    sfx('bt.fx.heal');
    if (onStage && e.hp && e.hp[1] > e.hp[0]) {
      FX.heal(scene, side);
      FX.number(scene, side, `+${e.hp[1] - e.hp[0]}`, { color: '#5fffbe' });
      await hud.hp(side, e.hp[0], e.hp[1], f.maxHp, 420);
    }
    view = st; platesFrom(st);
    await hud.say(t === 'drain' ? `${nm} drains back ${e.amount} HP.` : `${nm} restores ${e.amount} HP.`, { hold: 0.6 });
  } else if (t === 'recoil') {
    sfx('bt.fx.recoil');
    if (onStage && e.hp) { FX.impact(scene, side, 'Infra', { power: 20, share: 0.05 }); FX.number(scene, side, `-${e.amount}`, { color: '#ffb0b0' }); await hud.hp(side, e.hp[0], e.hp[1], f.maxHp, 360); }
    view = st; platesFrom(st);
    await hud.say(`${nm} takes ${e.amount} recoil.`, { hold: 0.6 });
  }
}

// ---------------------------------------------------------------- asking the player
function ask() {
  return new Promise((resolve) => {
    const st = match.state, s = st.sides.player, f = s.team[s.active];
    const foe = st.sides.rival.team[st.sides.rival.active];
    const kitOpen = E.KIT_USES - st.stats.player.items;
    hud.commands({
      fighter: f, def: E.fighterDef(f.id), foeDef: E.fighterDef(foe.id), legal: match.legal(), kit: match.kit('player'), kitOpen,
      team: teamView('player', st), matchup: E.matchup,
      onPick: (a) => { sfx('bt.ui.confirm'); hud.hideCommands(); resolve(a); },
      onAuto: () => { sfx('bt.ui.confirm'); hud.hideCommands(); resolve('auto'); },
    });
  });
}
function askReplace() {
  return new Promise((resolve) => {
    hud.prompt('Who goes in next?');
    const team = teamView('player', match.state);
    const legal = team.map((t, i) => ({ kind: 'replace', to: i })).filter((a) => team[a.to].hp > 0 && !team[a.to].active);
    hud.switchSheet({ team, legal, forced: true, title: 'Choose who goes in', onPick: (a) => { sfx('bt.ui.confirm'); resolve(a.to); } });
  });
}

// ---------------------------------------------------------------- the battle's arc
let runId = 0;
async function opening() {
  const id = runId;
  view = match.state;
  hud.showPlates(false);
  scene.bars(true, 1);
  await Promise.all([bring('rival', match.state.sides.rival.active), bring('player', match.state.sides.player.active)]);
  if (id !== runId) return;
  platesFrom(view);
  hud.turn(match.state.turn);
  root.dataset.phase = 'intro';
  await hud.say(`A rival team steps up: ${match.rival.map(title).join(', ')}.`, { hold: 0.4 });
  scene.camFocus('rival', 1.12, 3);
  sfx('bt.launch');
  hud.say(`The rival sends out ${title(match.active('rival').id)}!`, { hold: 0.4 });
  await FX.enter(scene, 'rival');
  await scene.wait(240);
  scene.camFocus('player', 1.06, 3);
  sfx('bt.launch');
  hud.say(`Go, ${title(match.active('player').id)}!`, { hold: 0.3 });
  await FX.enter(scene, 'player');
  scene.camWide();
  scene.bars(false);
  hud.showPlates(true);
  await scene.wait(200);
}
/** A battle picked up mid-way (a reload): both actives already standing. */
async function resumeAt() {
  view = match.state;
  for (const side of ['player', 'rival']) {
    const s = view.sides[side];
    if (side === 'rival') s.team.forEach((f, i) => { if (f.hp < f.maxHp || i === s.active || f.hp <= 0) seenRival.add(i); });
    const a = await bring(side, s.active);
    a.visible = true; a.grow = 1; a.white = 0; a.status = s.team[s.active].status;
  }
  for (const side of ['player', 'rival']) view.sides[side].team.forEach((f, i) => { if (side === 'player' || seenRival.has(i)) actorFor(side, i).then((a) => { known.set(`${side}:${i}`, a); benchFrom(); }); });
  platesFrom(view);
  hud.turn(view.turn);
  hud.showPlates(true);
}

async function loop() {
  const id = runId;
  while (id === runId) {
    if (match.phase === 'over') return end();
    let events;
    if (match.mustReplace) {
      const to = await askReplace();
      if (id !== runId) return;
      events = match.replace(to);
    } else {
      const a = await ask();
      if (id !== runId) return;
      events = a === 'auto' ? match.step() : match.act(a);
    }
    await present(events);
  }
}
async function end() {
  const st = match.state, won = st.winner === 'player', draw = !st.winner || st.winner === 'draw';
  stopMusic();
  sfx(won ? 'bt.result.win' : 'bt.result.lose');
  music(won ? 'mus.victory' : 'mus.defeat', { fade: 300 });
  const winSide = won ? 'player' : 'rival';
  const a = scene.actor(winSide);
  if (a?.visible && !draw) { scene.camFocus(winSide, 1.16, 2.5); if (won) FX.confetti(scene, [a.d1.hue, a.d2.hue, '#ffffff', '#ffe066']); }
  await hud.say(draw ? 'The battle ran out of turns.' : won ? 'You won the battle!' : 'The rival won the battle.', { hold: 0.8 });
  // the standout: the player's fighter with the most damage dealt, read from the events
  const dealt = new Map();
  for (const e of match.events) if (e.kind === 'hit' && e.side === 'player') { const uid = e.actor; dealt.set(uid, (dealt.get(uid) ?? 0) + e.damage); }
  const best = [...dealt.entries()].sort((x, y) => y[1] - x[1])[0];
  const mvp = best ? { title: nameOf(best[0]), src: figSrc(match.state.teams.player[slotOfUid(best[0])], 'front', true), line: `${best[1]} damage dealt` } : null;
  writeHash();
  hud.showResult({
    won, draw, turns: st.turn, stats: st.stats.player, mvp,
    onRematch: () => start({ team: match.team, rival: match.rival, seed: newSeed() }),
    onNew: () => start({ team: match.team, seed: newSeed() }),
    leaveHref: leaveHref(), shareHref: replayHref(),
  });
}

/** Deals a battle and plays it. `log` with `resume` picks one up; `log` alone replays it to its end. */
async function start({ team, rival, seed, log = null, resume = false }) {
  runId++;
  const id = runId;
  hud.hideResult(); hud.hideCommands(); hud.closeSheet();
  scene.parts.length = 0; scene.beams.length = 0; scene.screen.bars = 0; scene.camWide();
  actorCache.clear(); known.clear(); seenRival = new Set([0]);
  scene.actors = { player: null, rival: null }; scene.setBench('player', []); scene.setBench('rival', []);
  seed ??= newSeed();
  team ??= dealTeam(seed);
  try {
    match = new E.Match({ team, rival: rival ?? undefined, seed, log: log && resume ? log : undefined });
  } catch (err) {
    showError(`That battle link can't start (${err.message}). Playing a fresh hand instead.`);
    match = new E.Match({ team: dealTeam(seed), seed });
  }
  scene.setSeed(match.seed);
  writeHash();
  // every picture this battle can show, the actives first
  for (const side of ['player', 'rival']) match.state.teams[side].forEach((_, i) => { if (side === 'player' || i === 0) actorFor(side, i).then((a) => { known.set(`${side}:${i}`, a); if (id === runId) benchFrom(); }); });
  root.dataset.phase = 'play';
  if (log && !resume) {
    // a replay: deal the hand, then play every recorded event through
    const r = E.replay({ v: E.VERSION, team: match.team, rival: match.rival, seed: match.seed, log });
    if (r.error) { showError(`The replay can't be read (${r.error}).`); }
    else {
      await opening();
      if (id !== runId) return;
      root.dataset.replay = 'true';
      const evs = r.events.filter((e) => !(e.turn === 1 && e.act === 0 && e.kind === 'switch'));
      match = new E.Match({ team: match.team, rival: match.rival, seed: match.seed, log });
      await present(evs, { replay: true });
      delete root.dataset.replay;
      if (id !== runId) return;
      return end();
    }
  }
  if (log && resume && match.events.length > 2) await resumeAt();
  else await opening();
  if (id !== runId) return;
  music(`mus.${mode}`);
  loop();
}

// ---------------------------------------------------------------- the frame: mode, speed, sound, log, keys
function setMode(m, { quiet = false } = {}) {
  mode = m;
  root.dataset.mode = m;
  for (const b of root.querySelectorAll('[data-set-mode]')) b.setAttribute('aria-pressed', String(b.dataset.setMode === m));
  scene.setMode(m); scene.layout(); scene.bg = null;
  if (!quiet) { sfx('bt.ui.mode'); setGroups(m); music(`mus.${m}`); writeHash(); }
  document.title = `${m === 'arena' ? root.dataset.titleArena : root.dataset.titleMat}`;
}
function setSpeed(n) {
  scene.speed = n;
  for (const b of root.querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === n));
  try { localStorage.setItem(SPEED_KEY, String(n)); } catch { /* private mode */ }
}
function measure() {
  const top = $('.bt-top').getBoundingClientRect().height;
  const dock = $('.bt-dock').getBoundingClientRect();
  scene.setInsets(top, scene.H - dock.top + 4);
}
function showError(text) { const e = $('#bt-error'); e.textContent = text; e.hidden = false; setTimeout(() => { e.hidden = true; }, 6000); }

root.addEventListener('click', (ev) => {
  const t = ev.target.closest('button');
  if (!t) return;
  if (t.dataset.setMode) setMode(t.dataset.setMode);
  else if (t.dataset.speed) { setSpeed(Number(t.dataset.speed)); sfx('bt.ui.toggle'); }
  else if (t.id === 'bt-log-open') openLog();
});
function openLog() {
  const d = $('#bt-log'), ol = d.querySelector('ol');
  ol.innerHTML = '';
  for (const line of hud.log) { const li = document.createElement('li'); li.textContent = line; ol.append(li); }
  d.showModal(); sfx('bt.ui.open');
  ol.lastElementChild?.scrollIntoView({ block: 'end' });
}
$('#bt-log-close').addEventListener('click', () => { $('#bt-log').close(); sfx('bt.ui.close'); });
// the rush: hold Space, or press and hold the stage, and the beat plays 3.5x with its words at once
const rushOn = () => { scene.rush = true; root.dataset.rush = 'true'; };
const rushOff = () => { scene.rush = false; delete root.dataset.rush; };
$('#bt-stage').addEventListener('pointerdown', rushOn);
$('.bt-msg').addEventListener('pointerdown', rushOn);
addEventListener('pointerup', rushOff); addEventListener('pointercancel', rushOff); addEventListener('blur', rushOff);
addEventListener('keydown', (ev) => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if ($('#bt-log').open) return;
  const k = ev.key.toLowerCase();
  if (k === ' ' && !ev.target.closest?.('button')) { ev.preventDefault(); rushOn(); return; }
  if (k === 'escape' && !hud.sheet.hidden && hud.sheet.dataset.closable === 'true') { hud.closeSheet(); sfx('bt.ui.close'); return; }
  if (k === 'm') { setMode(mode === 'arena' ? 'mat' : 'arena'); return; }
  if (k === 'x') { setSpeed(scene.speed >= 3 ? 1 : scene.speed + 1); return; }
  if (k === 'l') { openLog(); return; }
  if (k === 'n') { $('#bt-sound').click(); return; }
  if (root.dataset.phase !== 'command' || !hud.sheet.hidden) return;
  const btn = /^[1-4]$/.test(k) ? hud.moves.children[Number(k) - 1] : { g: 0, s: 1, k: 2, a: 3 }[k] !== undefined ? hud.acts.children[{ g: 0, s: 1, k: 2, a: 3 }[k]] : null;
  if (btn && !btn.disabled) { ev.preventDefault(); btn.click(); }
});
addEventListener('keyup', (ev) => { if (ev.key === ' ') rushOff(); });
addEventListener('hashchange', () => {
  if (!E.VERSION) return; // the kit has not loaded: the boot reads the address itself
  const h = readHash();
  if (!match || (h.team?.join() === match.team.join() && h.rival?.join() === match.rival.join() && h.seed === match.seed)) { if (h.mode && h.mode !== mode) setMode(h.mode, { quiet: true }); return; }
  start({ team: h.team, rival: h.rival, seed: h.seed ?? undefined, log: h.log, resume: h.resume });
});

// ---------------------------------------------------------------- boot
setMode(new URLSearchParams(location.hash.slice(1)).get('mode') === 'mat' ? 'mat' : root.dataset.defaultMode ?? 'arena', { quiet: true });
let saved = 1;
try { saved = Number(localStorage.getItem(SPEED_KEY)) || 1; } catch { /* */ }
setSpeed([1, 2, 3].includes(saved) ? saved : 1);
new ResizeObserver(measure).observe($('.bt-dock'));
measure();
scene.start();
delete document.documentElement.dataset.boot;
ready.then(() => {
  const h = readHash();
  if (h.mode && h.mode !== mode) setMode(h.mode, { quiet: true });
  if (h.refused) showError('That link was saved by an older battle; playing the same teams from the start.');
  initSound(mode, $('#bt-sound'));
  return start({ team: h.team, rival: h.rival, seed: h.seed ?? undefined, log: h.log, resume: h.resume });
}).catch((err) => { console.error(err); showError(`The battle stopped: ${err.message}`); });
