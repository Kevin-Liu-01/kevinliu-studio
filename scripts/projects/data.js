// Site editions, added after the pinned rounds. Keep the print and battle records together.
// Only projects with a measured commit history get a pace. Stats are the fixed battle balance.
import { ABILITIES } from '../lib/abilities.mjs';

const history = (sha, n, days, from, to) => ({
  pinned: { sha, date: to },
  facts: {
    build: { value: n, unit: 'commits', receipt: 'git rev-list --count ' + sha },
    pace: { value: +(n / days).toFixed(2), unit: 'commits per active day', receipt: n + ' commits over ' + days + ' distinct commit dates, ' + from + ' to ' + to },
  },
});
const field = history('41b13e2', 77, 8, '2026-07-06', '2026-12-22');
field.facts.reach = { value: 3, unit: 'GitHub stars', receipt: 'gh api repos/Kevin-Liu-01/Fieldwork --jq .stargazers_count (2026-12-26)' };
field.repo = 'https://github.com/Kevin-Liu-01/Fieldwork';

function project(title, what, disciplines, [hp, atk, def, spd, cost], [name, rule], moves, record = {}) {
  const id = title.toLowerCase(), url = 'https://' + id + '.kevinliu.studio';
  const ability = ABILITIES[id];
  return {
    id, title, url, what, year: 2026, disciplines, facts: {}, ...record,
    stats: { hp, atk, def, spd }, total: +(hp * .4 + atk + def + spd).toFixed(1), cost,
    trait: { name, rule, receipt: url },
    moves: moves.map(([name, feature, discipline, power, options]) => ({
      name, feature, discipline, power, accuracy: 1, uses: power >= 90 ? 5 : 10, receipt: url, ...options,
    })),
    special: [{ feature: ability.receipt, fact: ability.feature, receipt: url }],
  };
}
const repeat = (min, max = min) => ({ hits: { min, max } });
const boost = (type, amount = 1) => ({ selfEffect: { type, amount, chance: 1 } });
export const projects = [
  project('Ashsong', 'An adventure with a girl and a giant otter in a drowned village.', ['Game', 'Data'], [318, 110, 125, 103, 2],
    ['Boat Shell', 'At half health or less, the otter braces its shell and gains one Defense step.'], [
      ['Three Knocks', 'Nara taps out a call. Three knocks echo back across the water.', 'Data', 27, repeat(3)],
      ['Floodgate', 'Opening a gate sends a wall of seawater through the village.', 'Game', 94],
      ['Reef Dive', 'The otter dives under the waves and strikes first.', 'Game', 58, { priority: 1 }],
      ['Take Shelter', 'Nara ducks under the boat shell to block part of the next blow.', 'Game', 0, boost('barrier', .4)],
    ], history('0ea872f', 174, 6, '2026-12-18', '2026-12-26')),
  project('Emberfold', 'A 3D action game where a trail of fire folds the road.', ['Game', 'Shader'], [303, 127, 102, 125, 3],
    ['Heat Shield', 'Driving through its own fire leaves it immune to burns.'], [
      ['Burn Loop', 'A ring of fire closes around the convoy and can inflict a burn.', 'Shader', 73, { effect: { type: 'burn', chance: .25 } }],
      ['Ground Fold', 'Close the loop to buckle the road under the wheels.', 'Game', 98],
      ['Gear Shift', 'Fold into a vehicle to gain a Speed step.', 'Game', 0, boost('spdUp')],
      ['Wheel Rush', 'Two blazing wheels cut through the convoy in quick succession.', 'Game', 39, repeat(2)],
    ]),
  project('Entropic', 'A parody lab where an AI turns order into chaos.', ['Shader', 'Agent'], [284, 117, 101, 104, 1],
    ['Disorder', 'Even a chaotic burst fires at least two marbles.'], [
      ['Marble Cloud', 'Loose marbles scatter across the lab and ricochet off its walls.', 'Shader', 25, repeat(1, 4)],
      ['Heat Death', 'The heat simulation spreads until every pixel glows.', 'Shader', 91],
      ['Wrong Answer', 'The lab assistant confidently returns a muddled answer.', 'Agent', 71],
      ['More Heat', 'Turn up the heat in the lab to gain an Attack step.', 'Shader', 0, boost('atkUp')],
    ]),
  project('Fieldwork', 'A visual HTML and CSS editor for running websites.', ['Interface', 'Type'], [295, 106, 112, 112, 2],
    ['Live Preview', 'The preview matches the edit exactly. Damage has no random spread.'], [
      ['Box Select', 'Click an element to snap a selection box around it.', 'Interface', 78],
      ['Live Patch', 'HTML and CSS update together in one live draft.', 'Type', 42, repeat(2)],
      ['Inspect', 'Read the styles under the cursor and strike first.', 'Interface', 57, { priority: 1 }],
      ['Undo', 'Revert the last edit to restore 60 health.', 'Interface', 0, boost('heal', 60)],
    ], field),
];

export const palettes = {
  ashsong: [185, '#20b9b2', '#16434b', '#b1e2d2', '#ffedbe', '#162f39', '#ffe3ac', '#995733'],
  emberfold: [30, '#ff8736', '#792505', '#ffbf86', '#ffeaa5', '#3c190f', '#ffd988', '#86311b'],
  entropic: [47, '#efb131', '#473222', '#ffda88', '#fff3cd', '#21170c', '#fff1d0', '#5d4535'],
  fieldwork: [208, '#4faeff', '#113766', '#b3dcff', '#d4f7ff', '#0d2840', '#f0fcff', '#375d83'],
};
export function face(f) {
  const [h, energy, deep, panel, glint, ink, metalHi, metalLo] = palettes[f.id];
  const ring = ['Infra', 'Agent', 'Data', 'Game', 'Shader', 'Type', 'Interface'];
  const edge = (n) => ring.filter((d, i) => f.disciplines.includes(ring[(i + n + 7) % 7]));
  const weak = edge(1), resist = edge(-1);
  return {
    idx: [0, 1], moves: f.moves.slice(0, 2).map(m => m.name),
    weak: weak.filter(d => !resist.includes(d)).map(d => [d, 1.5]),
    resist: resist.filter(d => !weak.includes(d)).map(d => [d, .67]),
    hue: { h, energy, deep, panel, glint, ink, metalHi, metalLo }, nf: .0715,
    pinned: f.pinned, what: f.what,
  };
}
