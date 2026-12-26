// Build v4 from the two pinned inputs. The old kit stays byte-for-byte intact for v3 replays.
// Apply the additions before the engine indexes the roster for validation and rival selection.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { abilityOf } from './abilities.mjs';

export const additions = ['redline', 'shirushi', 'aurematica', 'lootbox-simulator', 'hackprinceton', 'ashsong', 'emberfold', 'entropic', 'fieldwork'];
const read = (file) => readFileSync(file, 'utf8');

function fieldCards() {
  const room = {};
  runInNewContext(read('public/ex/fighters.js'), room);
  return additions.map((id) => {
    const { title, year, disciplines, stats, total, cost, trait, moves } = room.FIGHTERS.find((f) => f.id === id);
    return {
      id,
      title,
      year,
      disciplines,
      stats,
      total,
      cost,
      trait,
      moves: moves.map(({ uses, face: _face, ...move }) => ({
        id: move.name.toLowerCase().replaceAll(' ', '-'),
        ...move,
        pp: uses,
      })),
    };
  });
}

export function fieldSource() {
  let source = read('vendor/battle/vendor/engine.js');
  function replace(anchor, value) {
    if (source.split(anchor).length !== 2) throw Error('Review battle engine update at ' + anchor);
    source = source.replace(anchor, () => value);
  }
  // esbuild prints a JS literal, including single-quoted strings. Leave source
  // links, evidence and author notes on the project pages that actually use them.
  const match = /^var FIGHTERS = (\[[\s\S]*?^\]);/m.exec(source);
  if (!match) throw Error('Missing engine roster');
  const cards = runInNewContext(match[1]);
  for (const id of additions)
    if (cards.some((f) => f.id === id)) throw Error('Already fielded by upstream engine: ' + id);
  const omit = new Set(['url', 'repo', 'facts', 'receipt', 'note', 'hook']);
  const roster = [...cards, ...fieldCards()].map((f) => ({ ...f, ability: abilityOf(f.id) }));
  const data = JSON.stringify(roster, (k, v) => (omit.has(k) ? undefined : v));
  replace(match[0], 'var FIGHTERS = ' + data + ';');
  replace(
    'var VERSION = "showdown-v3";',
    `
var VERSION = "showdown-v4";
// Unlike Persistent, the seal and inventory keep stages without curing status.
function keepStages({ f }) {
  return f.stages.atk || f.stages.def || f.stages.spd ? 'Stats Kept' : null;
}
Object.assign(TRAITS, {
  "Boat Shell": { endActive: ({ f }) => f.hp * 2 <= f.maxHp ? { stat: "def", cap: 1 } : null },
  "Heat Shield": { immune: (status) => status === "burn" },
  "Disorder": { hits: (_c, move, rolled) => move.hits ? Math.max(2, rolled) : 1 },
  "Live Preview": { spread: () => 1 },
  "Whole File": { grader: true },
  "Kept Style": { switchOut: keepStages },
  "Saved Inventory": { switchOut: keepStages },
  "Reserved Frames": { spread: () => 1 },
  "Next Season": { endActive: () => ({ stat: "atk", cap: 2 }) }
});
`,
  );
  replace('trait: "Hidden Grader", detail:', 'trait: A.trait.name, detail:');
  replace('trait: "Persistent", detail:', 'trait: fighterDef(out.id).trait.name, detail:');
  abilities(replace);
  return source;
}

// A signature ability is command slot 4 (`m5` in a link), after the card's four moves. No link recorded before abilities
// holds an m5, the slot draws nothing from the random sequence, and Hard Reset still looks at the four moves alone, so
// every older showdown-v4 record replays to the same state (field-engine.test.mjs).
function abilities(replace) {
  replace(
    'var K = 1.25;',
    `var K = 1.25;
var ABILITY = 4;
var ABILITY_CHARGE = 1;
var abilityReady = (f) => f.pp[ABILITY] > 0 && f.charge >= ABILITY_CHARGE;`,
  );
  replace('pp: def.moves.map((m) => m.pp),', 'pp: [...def.moves, ...(def.ability ? [def.ability] : [])].map((m) => m.pp),\n    charge: 0,');
  replace('used: def.moves.map(() => 0),', 'used: [...def.moves, ...(def.ability ? [def.ability] : [])].map(() => 0),');
  replace('critBoost: f.critBoost, pp: [...f.pp] }))', 'critBoost: f.critBoost, pp: [...f.pp], charge: f.charge }))');
  replace(
    'index === -1 ? f.pp.every((p) => p <= 0) ? STRUGGLE : void 0 : fighterDef(f.id).moves[index];',
    `index === -1 ? tired(f) ? STRUGGLE : void 0 : index === ABILITY ? fighterDef(f.id).ability : fighterDef(f.id).moves[index];
var tired = (f) => f.pp.every((p, i) => i === ABILITY || p <= 0);`,
  );
  replace(
    `  f.pp.forEach((pp, index) => {
    if (pp > 0) out.push({ kind: "move", index });
  });
  if (!out.length) out.push({ kind: "move", index: -1 });`,
    `  f.pp.forEach((pp, index) => {
    if (pp > 0 && index !== ABILITY) out.push({ kind: "move", index });
  });
  if (!out.length) out.push({ kind: "move", index: -1 });
  if (abilityReady(f)) out.push({ kind: "move", index: ABILITY });`,
  );
  replace(
    `if (a.index === -1) return f.pp.every((p) => p <= 0) ? []`,
    `if (a.index === ABILITY && f.pp[ABILITY] > 0) return abilityReady(f) ? [] : ["This ability is still charging."];
      if (a.index === ABILITY && f.pp[ABILITY] === 0) return ["This ability is spent."];
      if (a.index === -1) return tired(f) ? []`,
  );
  // One turn in play charges it. A switch keeps the charge.
  replace('        f.turnsIn++;\n', '        f.turnsIn++;\n        if (f.charge < ABILITY_CHARGE) f.charge++;\n');
  replace(
    `      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: before - att.hp, hp: [before, att.hp] });
    }
  }
}`,
    `      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: before - att.hp, hp: [before, att.hp] });
    }
  }
  for (const also of move.also ?? []) applyAlso(em, side, att, def, also);
}
// What an ability always does after its strike. A foe it has just knocked out has nothing left to lower.
function applyAlso(em, side, att, def, { type, amount }) {
  const foeSide = other(side);
  const say = (on, f, extra) => emit(em, { kind: "effect", side: on, fighter: f.uid, effect: type, amount, ...extra });
  const mend = (f) => {
    const before = f.hp;
    f.hp = Math.min(f.maxHp, f.hp + amount);
    if (f.hp > before) emit(em, { kind: "effect", side, fighter: f.uid, effect: "heal", amount: f.hp - before, hp: [before, f.hp] });
  };
  if (type === "heal") mend(att);
  else if (type === "team") em.state.sides[side].team.forEach((f) => f !== att && f.hp > 0 && mend(f));
  else if (type === "cure") {
    if (!att.status) return;
    const status = att.status;
    att.status = null;
    att.statusTurns = 0;
    emit(em, { kind: "status", side, fighter: att.uid, status, change: "cleared" });
  } else if (type === "refill") {
    const moves = fighterDef(att.id).moves;
    att.pp = att.pp.map((pp, i) => i === ABILITY ? pp : Math.min(moves[i].pp, pp + amount));
    say(side, att);
  } else if (type === "critUp" || type === "barrier") {
    const key = type === "critUp" ? "critBoost" : "barrier";
    att[key] = Math.max(att[key], amount);
    say(side, att);
  } else if (type.endsWith("Up")) say(side, att, { stage: applyStage(att, type.slice(0, 3), amount) });
  else if (def.hp <= 0) return;
  else if (type === "wipe") {
    if (!def.barrier && !Object.values(def.stages).some((n) => n > 0)) return;
    def.barrier = 0;
    for (const stat in def.stages) def.stages[stat] = Math.min(0, def.stages[stat]);
    say(foeSide, def);
  } else say(foeSide, def, { stage: applyStage(def, type.slice(0, 3), -amount) });
}`,
  );
  // The shared fair policy weighs the extras with the same prices it puts on a move's own effect.
  replace(
    `  if (index >= 0) {
    if (!kills && streakOf`,
    `  for (const { type, amount } of move.also ?? []) {
    const fresh = ratio > 0.4 ? 1 : 0.4;
    if (type === "heal") score += Math.min(amount, a.maxHp - a.hp) * 0.9;
    else if (type === "team") score += 0.45 * state.sides[side].team.reduce((n, f) => n + (f !== a && f.hp > 0 ? Math.min(amount, f.maxHp - f.hp) : 0), 0);
    else if (type === "cure") score += a.status ? 25 : 0;
    else if (type === "barrier") score += a.barrier ? 0 : 24 * fresh;
    else if (type === "critUp") score += a.critBoost ? 0 : 14 * fresh;
    else if (type === "refill") score += 3 * a.pp.filter((p, i) => i !== ABILITY && p < 3).length;
    else if (type === "wipe") score += damage < d.hp ? 45 * d.barrier + 16 * Object.values(d.stages).reduce((n, s) => n + Math.max(0, s), 0) : 0;
    else if (type.endsWith("Up")) score += a.stages[type.slice(0, 3)] < 2 ? { atkUp: 26, defUp: 20, spdUp: 10 }[type] * amount * fresh : 0;
    else if (damage < d.hp) score += 16 * amount;
  }
  if (index >= 0) {
    if (!kills && streakOf`,
  );
  replace('export {\n  BASE_CRIT,', 'export {\n  ABILITY,\n  ABILITY_CHARGE,\n  abilityReady,\n  BASE_CRIT,');
}

// Node consumers (card pages, offline bakes and tests) run the same module as Vite.
export const fieldEngine = () =>
  import(/* @vite-ignore */ 'data:text/javascript;base64,' + Buffer.from(fieldSource()).toString('base64'));
