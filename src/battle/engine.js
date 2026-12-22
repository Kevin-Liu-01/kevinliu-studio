// The synced rules own all outcomes, including older replay formats and tower upgrades.
// Keep the engine in its published kit so the bundle doesn't contain a second roster.
// Keep both starter teams within the gallery budget so Leave restores either hand.
export const DEFAULT = {
  team: ['claude-of-tanks', 'agent-pets', 'bday-land'],
  rival: ['jarhead', 'elo', 'cotfly'],
  seed: 30,
};
export const maps = ['observatory', 'terrace', 'foundry', 'archive', 'atelier', 'runtime'];
export const playmats = ['astrarium', 'seigaiha', 'momiji'];
const trainers = ['noor', 'bram', 'mae', 'sol', 'tavi', 'iona', 'oren', 'coda'];

export async function loadBattle(urls) {
  const [, { engineFor }, { createRules }, { t }] = await Promise.all(
    [urls.kit, urls.engines, '/battle/shared/rules.js', urls.strings].map(
      (url) => import(/* @vite-ignore */ new URL(url, location.origin).href),
    ),
  );
  const { engine, Match } = globalThis.bcKit.showdown;
  const version = await engineFor(location.hash, { ...engine, Match });
  return { rules: createRules(version.engine, { forms: version.forms }), refused: version.refused, frozen: Boolean(version.frozen), t };
}

export function settings(hash, defaultMode, seed) {
  const query = new URLSearchParams(hash.slice(1));
  const mode = query.get('mode') ?? '',
    map = query.get('map') ?? '';
  const pair = (query.get('leaders') || '').split(',');
  return {
    mode: ['arena', 'mat'].includes(mode) ? mode : defaultMode,
    mat: playmats.find((id) => id === query.get('mat')) ?? playmats[0],
    map: maps.includes(map) ? map : maps[seed % maps.length],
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
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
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

// Gallery stills follow the printed move order. A tower upgrade or Hard Reset
// can replace a move in the same slot, so look it up by ID before using its art.
export function moveMedia(engine, fighter, move) {
  const base = engine.FIGHTERS.find((f) => f.id === fighter.id);
  const index = base.moves.findIndex((m) => m.id === move.id);
  if (index < 0) return { art: figure(fighter) };
  return {
    art: `/ex/design/move-thumbs/${fighter.id}.${index}.webp`,
    clip: `/battle/previews/${fighter.id}.${move.id}`,
  };
}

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
