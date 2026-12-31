/// <reference path="./field.d.ts" />
// Each replay runs on its recorded engine. Only v3 needs the old broadcast kit.
// Keep both starter teams within the gallery budget so Leave restores either hand.
export const DEFAULT = {
  team: ['claude-of-tanks', 'agent-pets', 'bday-land'],
  rival: ['jarhead', 'elo', 'cotfly'],
  seed: 30,
};
export const maps = ['observatory', 'terrace', 'foundry', 'archive', 'atelier', 'runtime'];
export const playmats = ['studio', 'seigaiha', 'momiji'];
const trainers = ['noor', 'bram', 'mae', 'sol', 'tavi', 'iona', 'oren', 'coda'];

// Translate at the point of display. Combat, replay events and animation lookups keep their original keys.
export const cardName = (name) => globalThis.BATTLE_STRINGS?.[`name.${name}`] ?? name;

export async function loadBattle(urls) {
  const load = (url) => import(/* @vite-ignore */ new URL(url, location.origin).href);
  const hash = location.hash;
  const legacy = /(?:^|[#?&])v=0*3(?:&|$)/.test(hash);
  const [current, { engineFor }, { createRules }, { t, cardText }] = await Promise.all([
    legacy
      ? load(urls.kit).then(() => {
          const { engine, Match } = globalThis.bcKit.showdown;
          return { ...engine, Match };
        })
      : import('virtual:field-engine'),
    load(urls.engines),
    load('/battle/shared/rules.js'),
    load(urls.strings),
  ]);
  // Abilities and the English defaults for site-only labels come with the page.
  // Other languages supply their labels in the translated battle dictionary.
  let own = JSON.parse(urls.words);
  const relabel = () => { own = JSON.parse(urls.words); };
  const words = (key, values, count) => (own[key] ? own[key].replace('{n}', values?.n) : t(key, values, count));
  const version = await engineFor(hash, current);
  return { rules: createRules(version.engine, { forms: version.forms }), refused: version.refused, frozen: Boolean(version.frozen), t: words, cardText, relabel };
}

// The gallery can send the same seed on successive visits. Rotate the
// painting independently of combat, preserving shared and replay links.
export function settings(hash, defaultMode, seed, previous = '') {
  const query = new URLSearchParams(hash.slice(1));
  const mode = query.get('mode') ?? '',
    map = query.get('map') ?? '';
  const pair = (query.get('leaders') || '').split(',');
  return {
    mode: ['arena', 'mat'].includes(mode) ? mode : defaultMode,
    mat: playmats.find((id) => id === query.get('mat')) ?? playmats[0],
    map: maps.includes(map)
      ? map
      : map || query.has('log') || query.has('resume')
        ? maps[seed % maps.length]
        : maps[(Math.max(0, maps.indexOf(previous)) + 1) % maps.length],
    leaders:
      pair.length === 2 && pair.every((id) => trainers.includes(id))
        ? pair
        : [trainers[seed % 8], trainers[(seed + 3) % 8]],
    resume: query.get('resume') === '1',
  };
}

export function deal(rules, hash, refused, t) {
  const hand = rules.parseHash(hash);
  if (!hand.team) Object.assign(hand, { team: DEFAULT.team, rival: hand.rival ?? DEFAULT.rival });
  hand.seed ??= DEFAULT.seed;
  let warning = '';
  if (hand.log && refused !== undefined) {
    hand.log = undefined;
    hand.forms = null;
    warning = t('boot.version') + ' ' + t('boot.retryHand');
  }
  try {
    return { match: rules.start(hand), warning };
  } catch {
    const reason = t('boot.invalid');
    if (hand.log) {
      try {
        return {
          match: rules.start({ ...hand, log: undefined, forms: null }),
          warning: reason + ' ' + t('boot.retryHand'),
        };
      } catch {
        /* an invalid team falls back to the house hand */
      }
    }
    return { match: rules.start(DEFAULT), warning: reason + ' ' + t('boot.retryDefault') };
  }
}

export function address(rules, match, { mode, map, leaders, mat }) {
  const base = rules.toHash({ ...match.record(), forms: !!match.forms, stamp: true });
  const off = !match.forms && rules.needsForms(match.team, match.rival) ? '&forms=0' : '';
  const resume = match.phase !== 'over' && base.includes('&log=');
  const cloth = mat && mat !== playmats[0] ? `&mat=${mat}` : '';
  return base + off + (resume ? '&resume=1' : '') + `&mode=${mode}&map=${map}&leaders=${leaders.join(',')}` + cloth;
}

export const figure = (f, view = 'front', large = false) => {
  const name = f.id === 'princeton-td' ? `forms/${f.form || 'lab'}-${f.level || 1}` : view;
  return `/battle/media/figures/${f.id}/${name}${large ? '@2x' : ''}.webp`;
};
export const print = (id, small) => `/ex/media/${id}/pop${id === 'agent-pets' ? '' : small ? '@0.25x' : '@0.5x'}.webp`;

// Forecast a normal hit against the current opponent, without sampling the game's RNG.
// Guard, a critical hit, or a switch can change the actual damage.
export function forecast(engine, me, foe, move, weight) {
  const numbers = engine.moveNumbers(me, move, weight);
  if (!numbers.power) return numbers;
  const a = engine.traitOf(engine.fighterDef(me.id)),
    b = engine.traitOf(engine.fighterDef(foe.id));
  function hit(spread, count) {
    const n = move.hits ? (a.hits?.({ f: me }, move, count) ?? count) : 1;
    return engine.computeDamage(me, foe, move, numbers.power, {
      spread: a.spread?.(spread) ?? spread,
      hits: b.oneHit ? 1 : n,
      crit: false,
      guarded: false,
    });
  }
  const low = hit(0.92, move.hits?.min),
    high = hit(1.08, move.hits?.max);
  const relaunch = engine.fighterDef(foe.id).trait.name === 'Relaunch' && !foe.relaunched;
  return {
    ...numbers,
    lo: low.dealt,
    hi: high.dealt,
    ring: high.ring,
    floor: Math.max(relaunch ? 1 : 0, foe.hp - high.dealt),
    relaunch: relaunch && high.dealt >= foe.hp,
  };
}

// One beat per action. A trait between the attack and the hit stays with it.
// Turn boundaries and forced replacements can also appear in the same event list.
export function beats(events) {
  const out = [];
  for (const event of events) {
    if (event.kind === 'turn' || event.kind === 'result' || event.reason === 'lead') continue;
    const last = out.at(-1);
    if (!last || !event.act || last[0].turn !== event.turn || last[0].act !== event.act || event.kind === 'switch')
      out.push([event]);
    else last.push(event);
  }
  return out;
}

// Newest turn first, but never reverse the actions within a turn. End-of-turn
// ticks share act 3 even when both fighters lose HP. Attach their knockouts
// to the right fighter, independently of the order the engine emits them.
export function logTurns(events) {
  const turns = [];
  for (const group of beats(events)) {
    const { turn, act } = group[0];
    if (turns.at(-1)?.turn !== turn) turns.push({ turn, actions: [] });
    const { actions } = turns.at(-1);
    if (act !== 3) {
      actions.push(group);
      continue;
    }
    const ticks = new Map();
    for (const event of group) {
      const tick = ticks.get(event.fighter);
      if (tick && (event.kind === 'ko' || event.change === 'cleared')) tick.push(event);
      else {
        const action = [event];
        actions.push(action);
        if (event.change === 'tick') ticks.set(event.fighter, action);
      }
    }
  }
  return turns.reverse();
}

// Read-only preview. The match still decides legal recipients and resolves
// the item. Only show the amount a particular card can actually receive.
export function kitEffect(id, fighter) {
  const stat = { overclock: 'atk', firewall: 'def', 'turbo-mode': 'spd' }[id];
  if (stat) return { stat, gain: fighter ? Math.min(2, 3 - fighter.stages[stat]) : 2 };
  if (id === 'debugger') return { cure: true };
  if (id === 'rollback') return fighter ? { hp: Math.max(1, Math.round(fighter.maxHp / 2)) } : { revive: 50 };
  const hp = { 'code-snippet': 20, 'api-key': 50, 'server-patch': 150 }[id];
  if (!fighter) return hp ? { hp } : { full: true };
  return { hp: Math.min(hp ?? fighter.maxHp, fighter.maxHp - fighter.hp) };
}

// The engine settles guard, barriers, overkill and Relaunch once per move.
// Divide the actual HP loss cumulatively so rounding cannot change the result.
export function damageSteps(hit) {
  const [from, to] = hit.hp;
  const count = hit.hits || 1;
  let previous = from;
  return Array.from({ length: count }, (_, i) => {
    const hp = from - Math.floor(((from - to) * (i + 1)) / count);
    const damage = previous - hp;
    previous = hp;
    return { damage, hp };
  });
}
