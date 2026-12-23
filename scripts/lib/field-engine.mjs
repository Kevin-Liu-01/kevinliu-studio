// Build v4 from the two pinned inputs. The old kit stays byte-for-byte intact for v3 replays.
// Apply the additions before the engine indexes the roster for validation and rival selection.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

export const additions = ['redline', 'shirushi', 'aurematica', 'lootbox-simulator', 'hackprinceton'];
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
  const data = JSON.stringify([...cards, ...fieldCards()], (k, v) => (omit.has(k) ? undefined : v));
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
  return source;
}

// Node consumers (card pages, offline bakes and tests) run the same module as Vite.
export const fieldEngine = () =>
  import(/* @vite-ignore */ 'data:text/javascript;base64,' + Buffer.from(fieldSource()).toString('base64'));
