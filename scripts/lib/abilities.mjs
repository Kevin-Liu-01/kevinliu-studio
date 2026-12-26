// One signature ability per card, charged by fighting and used once a battle. Each one is a real feature of the project:
// `receipt` names the entry of the card's `special` list (public/ex/fighters.js) the line comes from, and
// field-engine.test.mjs fails when that entry goes away. Princeton TD has its towers instead (forms.js).
//
// An ability is the engine's own move with one more field: `also`, the effects that always follow it. The engine applies
// atkUp, defUp, spdUp, critUp, barrier and heal as it does for a move, and these five beside them (field-engine.mjs):
//   cure    clears the fighter's own condition        team    heals every standing teammate on the bench
//   refill  gives every move back some of its uses    wipe    drops the foe's barrier and raised stats
//   atkDown, defDown, spdDown                         lowers one of the foe's stats
/** @typedef {{ name: string, discipline: string, power: number, accuracy?: number, hits?: [number, number], priority?: number, piercing?: number, executeThreshold?: number, effect?: { type: string, chance: number }, also?: [string, number?][], feature: string, receipt: string }} Ability */
/** @type {Record<string, Ability>} */
export const ABILITIES = {
  ashsong: {
    name: 'Drowned Bell', discipline: 'Data', power: 38, hits: [3, 3],
    feature: 'The submerged bell answers with three pulses of sound.',
    receipt: 'A bell beneath the sea',
  },
  emberfold: {
    name: 'Firestorm', discipline: 'Shader', power: 102, effect: { type: 'burn', chance: 1 },
    feature: 'A curtain of fire sweeps across the folded track and burns the target.',
    receipt: 'A closed trail of fire',
  },
  entropic: {
    name: 'Clausius 5', discipline: 'Agent', power: 92, also: [['wipe']],
    feature: 'Clausius 5.5 scrambles the result, erasing barriers and stat boosts.',
    receipt: 'Clausius 5.5',
  },
  fieldwork: {
    name: 'Handoff', discipline: 'Interface', power: 92, also: [['team', 45]],
    feature: 'Send the patch to a coding agent and restore health to the bench.',
    receipt: 'Copy a patch for an agent',
  },
  'claude-of-tanks': {
    name: 'Five Shells', discipline: 'Game', power: 25, hits: [5, 5], piercing: 0.5,
    feature: 'AP, APCR, HEAT, HE and APFSDS rounds each fly their own way, and all five fire.',
    receipt: 'Five shell classes with their own ballistics',
  },
  katagami: {
    name: '14,913 Glyphs', discipline: 'Type', power: 115, also: [['critUp', 0.25]],
    feature: 'The Sans alone draws 14,913 glyphs, for Latin, Greek, Cyrillic and 28 more scripts.',
    receipt: 'A large glyph set',
  },
  glyphfield: {
    name: 'Four Formats', discipline: 'Shader', power: 30, hits: [4, 4],
    feature: 'One design leaves the studio as a PNG, an SVG, a GIF and a JSON file.',
    receipt: 'Four delivery formats',
  },
  jarhead: {
    name: 'Self Rewrite', discipline: 'Agent', power: 0, also: [['heal', 90], ['cure'], ['atkUp', 1]],
    feature: 'It can rewrite its own code in a separate copy, test it, and apply it only after your yes.',
    receipt: 'Rewrites itself after your yes',
  },
  turboslide: {
    name: 'One Action Table', discipline: 'Agent', power: 95, priority: 1, also: [['spdUp', 1]],
    feature: 'One table of 203 actions runs the editor, its 179 agent tools and its 187 web addresses.',
    receipt: 'One action table drives every transport',
  },
  'sandbox-arena': {
    name: 'Photo Finish', discipline: 'Infra', power: 105, priority: 2,
    feature: 'Two sandboxes race the same task, and the same seed always replays the same race.',
    receipt: 'Simulation by default, never a silent fallback',
  },
  loop: {
    name: 'Version Bump', discipline: 'Agent', power: 110, also: [['refill', 3], ['atkUp', 1]],
    feature: 'Loop holds over 100 verified skills, many of them at versions 16 to 21.',
    receipt: 'Skills that kept improving',
  },
  'agent-pets': {
    name: 'Mood Swing', discipline: 'Agent', power: 75, effect: { type: 'stun', chance: 1 },
    feature: 'Local hooks turn your agent working, waiting, finishing or failing into pet animations.',
    receipt: 'A local bridge turns agent hook events into pet states',
  },
  'agent-machines': {
    name: 'Files Survive', discipline: 'Infra', power: 0, also: [['heal', 100], ['barrier', 0.4]],
    feature: 'Files survive when a cloud machine stops and starts again, so an agent picks up its work.',
    receipt: 'Persistence stated per provider',
  },
  prototemplate: {
    name: '27 Directions', discipline: 'Shader', power: 110, also: [['spdUp', 1]],
    feature: '27 website designs run live from one shared source.',
    receipt: 'Twenty-seven directions over one source of truth',
  },
  redline: {
    name: 'Full Rulebook', discipline: 'Interface', power: 110, also: [['defDown', 1]],
    feature: 'All 149 rules run at once, from security and design to performance and tests.',
    receipt: '149 rules in 11 families, each explained',
  },
  shirushi: {
    name: 'Carved by Sound', discipline: 'Type', power: 105, also: [['wipe']],
    feature: 'A Latin name is read into Chinese characters by its sound, as Chinese writes foreign names.',
    receipt: 'Latin names read by sound',
  },
  mailroom: {
    name: 'Clean Sweep', discipline: 'Data', power: 100, also: [['wipe'], ['cure']],
    feature: 'One run labels new mail, archives stragglers and throws out expired codes.',
    receipt: 'Rules do the bulk for free',
  },
  'local-search': {
    name: 'Cache Hit', discipline: 'Infra', power: 90, priority: 2, also: [['spdUp', 1]],
    feature: 'An answer it has already saved comes back in 6.5 ms.',
    receipt: 'Measured speed',
  },
  'bday-land': {
    name: 'Festival Night', discipline: 'Game', power: 105, also: [['team', 50]],
    feature: 'Twelve festival booths open on the island, from star catch to karaoke.',
    receipt: 'Twelve festival booths star the birthday blob',
  },
  powerlifting: {
    name: 'Kilos and Pounds', discipline: 'Type', power: 70, hits: [2, 2],
    feature: 'Every weight is on the page in kilograms and in pounds, so switching never flashes.',
    receipt: 'kg and lb with no flash',
  },
  cotfly: {
    name: 'Full Throttle', discipline: 'Agent', power: 110, also: [['spdUp', 2]],
    feature: 'The harder its 49 driving neurons fire, the faster the fly drives.',
    receipt: 'The circuit changes how the fly drives',
  },
  'kevin-wiki': {
    name: '7,794 Links', discipline: 'Data', power: 110, also: [['atkUp', 1]],
    feature: 'The public graph joins 1,304 pages with 7,794 links.',
    receipt: 'A live 3D knowledge graph with private pages filtered out',
  },
  atlas: {
    name: 'Survey Sheet', discipline: 'Type', power: 105, also: [['spdDown', 1], ['critUp', 0.25]],
    feature: "Every issue prints a map of its story's places, with a legend and a scale bar.",
    receipt: 'A map in every issue',
  },
  'sigil-ui': {
    name: 'Contrast Check', discipline: 'Interface', power: 100, also: [['atkDown', 1]],
    feature: "Every push checks all 44 looks for colors that can't be read.",
    receipt: 'Contrast checked on every push',
  },
  ariadne: {
    name: 'Peak Hour', discipline: 'Agent', power: 24, hits: [5, 5],
    feature: 'At its live event it handled 494 messages in the busiest hour.',
    receipt: 'One night in production',
  },
  'dedalus-terminal': {
    name: 'Birthday Synth', discipline: 'Interface', power: 70, effect: { type: 'sleep', chance: 1 },
    feature: 'The first password you type starts a melody, built live from square waves with no audio file.',
    receipt: 'A synth with no audio files',
  },
  sevenfold: {
    name: 'Exact Title', discipline: 'Data', power: 110, priority: 1,
    feature: "Type a paper's real title and it goes above every ranked result.",
    receipt: 'Exact titles go first',
  },
  ommc: {
    name: 'Final Round', discipline: 'Data', power: 105, executeThreshold: 0.5,
    feature: 'Top teams go on to a final round, three days of proof questions.',
    receipt: 'Two rounds, teams of four',
  },
  aurematica: {
    name: 'All 93 Frames', discipline: 'Type', power: 115, also: [['atkUp', 1]],
    feature: 'The arrow keys step the lightbox through all 93 photographs.',
    receipt: 'A lightbox for the keyboard',
  },
  'lootbox-simulator': {
    name: 'Legendary Pull', discipline: 'Game', power: 130,
    feature: 'Nine boxes hold 189 drops in six rarities, and this pull lands on a legendary.',
    receipt: 'Nine boxes, 189 drops',
  },
  hackprinceton: {
    name: '36 Hours', discipline: 'Interface', power: 100, also: [['refill', 3], ['spdUp', 1]],
    feature: 'Each season is a 36-hour hackathon with a theme of its own.',
    receipt: 'Three seasons, three themes',
  },
  elo: {
    name: 'New Alias', discipline: 'Data', power: 105, also: [['atkDown', 1]],
    feature: 'Each option hides behind a 12-character code that changes with every decision.',
    receipt: 'Blind pairs',
  },
  relay: {
    name: '306 Replays', discipline: 'Data', power: 110, also: [['critUp', 0.3]],
    feature: 'All 306 recorded runs can be played back and checked.',
    receipt: '306 trials, every one replayable',
  },
  podium: {
    name: 'Opposite Ends', discipline: 'Data', power: 58, hits: [2, 2],
    feature: 'When two judges share a block of teams, one walks it forwards and the other in reverse.',
    receipt: 'Two judges on one block start at opposite ends',
  },
};

/** The ability as the engine's roster carries it. */
export function abilityOf(id) {
  const a = ABILITIES[id];
  if (!a) return undefined;
  const { receipt: _receipt, hits, also, ...move } = a;
  return {
    id: a.name.toLowerCase().replaceAll(',', '').replaceAll(' ', '-'),
    accuracy: 1,
    ...move,
    pp: 1,
    ...(hits && { hits: { min: hits[0], max: hits[1] } }),
    ...(also && { also: also.map(([type, amount = 1]) => ({ type, amount })) }),
  };
}
