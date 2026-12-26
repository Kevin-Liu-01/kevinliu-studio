// Direction, prop and number of strokes for every move. IDs follow the versioned
// rules so a replay still gets its own effect when move order changes.
export const attacks = {
  ashsong: ['#34dac8', {
    'three-knocks': 'pulse echo 3', floodgate: 'rain wave 7', 'reef-dive': 'dash wave 3', 'take-shelter': 'shield bell 1',
  }],
  emberfold: ['#ff7729', {
    'burn-loop': 'orbit fire 6', 'ground-fold': 'slam tarmac 3', 'gear-shift': 'rise gear 2', 'wheel-rush': 'track wheel 2',
  }],
  entropic: ['#ffc134', {
    'marble-cloud': 'salvo marble 4', 'heat-death': 'beam fire 1', 'wrong-answer': 'type scramble 5', 'more-heat': 'vortex marble 6',
  }],
  fieldwork: ['#479fff', {
    'box-select': 'click bounds 1', 'live-patch': 'split patch 2', inspect: 'scan search 1', undo: 'rewind revert 3',
  }],
  redline: [
    '#ff465b',
    {
      'inline-flags': 'scan finding 1',
      'why-and-fix': 'click bulb 1',
      'ai-tells': 'type tell 5',
      'agent-prompt': 'rise prompt 4',
    },
  ],
  shirushi: [
    '#ff5639',
    {
      'seal-script': 'slam imprint 1',
      'thirty-styles': 'grid stamp 9',
      'seal-paste': 'salvo inkdrop 5',
      'press-again': 'rewind seal 3',
    },
  ],
  aurematica: [
    '#ffca47',
    {
      'golden-grid': 'grid ratio 5',
      'spiral-wordmark': 'vortex wordmark 10',
      'collection-index': 'sort photo 6',
      'paper-and-ink': 'shield duotone 6',
    },
  ],
  'lootbox-simulator': [
    '#bd83ff',
    {
      'crate-opening': 'rain shard 6',
      'portal-summon': 'scope gate 1',
      'drop-tables': 'rainbow rarity 6',
      'add-boxes': 'rise coffer 5',
    },
  ],
  hackprinceton: [
    '#2ed9c9',
    {
      hackheist: 'track vault 3',
      retrohacks: 'orbit poster 8',
      coffeehacks: 'dash espresso 4',
      'landing-page-template': 'page browser 3',
    },
  ],
  'claude-of-tanks': [
    '#ffab38',
    {
      'sabot-round': 'ballistic shell 1',
      killcam: 'scope target 1',
      'one-spec': 'shield plate 6',
      'column-fire': 'salvo shell 5',
    },
  ],
  jarhead: [
    '#49dfff',
    {
      'wake-word': 'pulse mic 3',
      reflex: 'click pointer 3',
      threads: 'braid sine 3',
      'swift-hands': 'type pointer 5',
    },
  ],
  'agent-pets': [
    '#ffbd79',
    {
      'sixteen-looks': 'orbit paw 16',
      'run-cycle': 'dash paw 8',
      'needs-attention': 'pulse ! 3',
      'safety-border': 'shield paw 4',
    },
  ],
  'bday-land': [
    '#ff6fa7',
    {
      'plus999-love': 'salvo heart 7',
      'whack-a-gnome': 'slam hammer 3',
      'leave-a-card': 'page letter 3',
      'light-a-candle': 'rise candle 1',
    },
  ],
  cotfly: [
    '#ff7957',
    {
      'integrate-and-fire': 'network neuron 8',
      inhibition: 'braid minus 3',
      'sugar-boost': 'orbit cube 5',
      'fire-button': 'ballistic fire 3',
    },
  ],
  powerlifting: [
    '#ff962a',
    {
      'primary-mark': 'slam weight 1',
      'chamfered-alphabet': 'type ABC 6',
      '84-icons': 'grid weight 12',
      'six-colorways': 'rainbow weight 6',
    },
  ],
  'sandbox-arena': [
    '#ff5f4b',
    {
      'side-by-side': 'track car 2',
      'verified-finish': 'dash flag 5',
      'tail-latency': 'track timer 4',
      'session-keys': 'orbit key 2',
    },
  ],
  'local-search': [
    '#50e9be',
    {
      'browser-query': 'scope search 2',
      'stable-json': 'type {} 4',
      '148-7-ms': 'dash search 6',
      '53-4-tokens': 'shrink [] 5',
    },
  ],
  mailroom: [
    '#ffaf4c',
    {
      rules: 'sort letter 5',
      'five-questions': 'salvo ? 5',
      'ask-in-plain-words': 'type letter 3',
      undo: 'rewind letter 4',
    },
  ],
  loop: [
    '#ff8739',
    {
      'source-scan': 'scan gear 2',
      'refresh-run': 'orbit gear 4',
      'full-diff': 'type +/- 6',
      'queue-fan-out': 'network gear 5',
    },
  ],
  'agent-machines': [
    '#80b7ff',
    {
      provision: 'rise rack 3',
      'four-runtimes': 'grid rack 4',
      'provider-route': 'network cloud 5',
      'worker-library': 'sort rack 6',
    },
  ],
  turboslide: [
    '#59baff',
    {
      'live-pointers': 'braid pointer 4',
      'perfect-export': 'page slide 3',
      'two-tone': 'split slide 2',
      'revision-check': 'scan check 4',
    },
  ],
  glyphfield: [
    '#bc83ff',
    {
      'material-lab': 'rainbow gem 6',
      'motion-study': 'braid gem 4',
      'editable-layers': 'rise slide 4',
      'agent-api': 'network gem 6',
    },
  ],
  katagami: [
    '#ff81a6',
    {
      'bezier-points': 'curve nib 4',
      'weight-axis': 'type Aa 5',
      'shared-skeleton': 'network nib 5',
      'confusables-apart': 'split Il 2',
    },
  ],
  prototemplate: [
    '#a494ff',
    {
      'horizon-field': 'vortex star 11',
      'studio-field': 'rainbow slide 6',
      'type-field': 'rain Aa 12',
      'every-sentence': 'type line 7',
    },
  ],
  elo: [
    '#ffe171',
    {
      'blind-pair': 'split ? 2',
      'elo-replay': 'rewind rank 3',
      'mcp-server': 'network rank 4',
      'change-vote': 'orbit check 2',
    },
  ],
  relay: [
    '#cd9aff',
    {
      'live-browser': 'click bubble 3',
      '1v1': 'split bubble 2',
      'jev-choice': 'sort bubble 4',
      'watch-replay': 'rewind bubble 4',
    },
  ],
  'kevin-wiki': [
    '#69edcb',
    {
      'knowledge-graph': 'network node 8',
      'hybrid-search': 'scope page 3',
      'capture-ingest': 'vortex page 6',
      'self-heal': 'rise plus 6',
    },
  ],
  ariadne: [
    '#ff82cc',
    {
      'check-in-by-text': 'braid bubble 3',
      'color-quest': 'rainbow pin 6',
      'drink-order': 'rise glass 2',
      'room-board': 'grid pin 9',
    },
  ],
  'sigil-ui': [
    '#889cff',
    {
      'preset-swap': 'split tile 2',
      'one-design-file': 'page tile 4',
      'agent-skills': 'sort tile 5',
      doctor: 'scan plus 3',
    },
  ],
  'dedalus-terminal': [
    '#72f9a9',
    {
      'password-hunt': 'type **** 6',
      'tab-complete': 'dash >_ 5',
      'four-candles': 'salvo candle 4',
      'achievement-inbox': 'rise letter 3',
    },
  ],
  sevenfold: [
    '#ff9572',
    {
      'hybrid-search': 'scan page 3',
      'duplicate-check': 'shrink page 2',
      'chat-with-papers': 'page bubble 5',
      'saved-workbench': 'shield page 5',
    },
  ],
  podium: [
    '#ffcc58',
    {
      'fewest-reviews-first': 'sort rank 4',
      'block-of-five': 'grid rank 5',
      'rank-top-three': 'slam rank 3',
      'status-matrix': 'grid check 9',
    },
  ],
  ommc: [
    '#ff685c',
    {
      'test-portal': 'vortex pi 7',
      'team-of-four': 'network pi 4',
      'problem-atlas': 'rain math 9',
      'saved-locally': 'shield cube 4',
    },
  ],
  atlas: [
    '#6bdcff',
    {
      'fluid-cover': 'curve globe 5',
      'magazine-pages': 'page page 7',
      'translated-titles': 'type Aa 8',
      'dot-globe': 'orbit globe 8',
    },
  ],
  'princeton-td': [
    '#ffb452',
    {
      'missile-battery': 'salvo rocket 5',
      'wave-schedule': 'track flag 3',
      'offscreen-layers': 'rise tile 4',
      'boss-wave': 'slam crown 1',
    },
  ],
};
const towers = [
  ['ballistic', 'shell', 'cannon-shot improved-cannon heavy-cannon gatling-gun flamethrower traverse'],
  ['dash', 'flag', 'foot-soldiers armored-troops elite-guard centaur-stables royal-cavalry dinky-guard'],
  ['vortex', 'snow', 'slowing-field enhanced-slowing arcane-library eq-smasher blizzard quiet-hours'],
  ['salvo', 'fire', 'field-mortar siege-mortar grand-mortar ember-foundry'],
  ['network', 'zap', 'tesla-zapper enhanced-zapper tesla-coil focused-beam chain-lightning capacitor'],
  ['pulse', 'note', 'crescendo resonance forte shockwave-siren symphony-hall tuning'],
  ['orbit', 'coin', 'club-dues popular-dues grand-dues investment-bank recruitment-center paw-points'],
];
for (const [style, prop, moves] of towers) {
  moves
    .split(' ')
    .forEach((key, i) => (attacks['princeton-td'][1][key] = `${i === 5 ? 'shield' : style} ${prop} ${i + 2}`));
}
// The bake and the player share the same move order, even when a replay
// puts a move in a different command slot. Towers share two permanent moves.
const sheets = Object.fromEntries(Object.entries(attacks).map(([id, [, moves]]) => [id, Object.keys(moves)]));
for (const [i, form] of ['cannon', 'station', 'library', 'mortar', 'lab', 'arch', 'club'].entries()) {
  const permanent = ['wave-schedule', 'boss-wave'];
  // The original card uses the lab model when played without upgrades.
  if (form === 'lab' || form === 'mortar') permanent.push('missile-battery', 'offscreen-layers');
  sheets['td-' + form] = [...towers[i][2].split(' '), ...permanent];
}
export const sheetMoves = (model) => sheets[model];
// The signature abilities (scripts/lib/abilities.mjs). The sprite sheets hold rows for the four moves only, so each
// ability strikes with one of its card's own moves: id, trajectory, prop, count, borrowed move.
export const specials = {
  ashsong: 'drowned-bell salvo bell 3 three-knocks',
  emberfold: 'firestorm vortex fire 8 burn-loop',
  entropic: 'clausius-5 grid scramble 9 wrong-answer',
  fieldwork: 'handoff network patch 5 live-patch',
  'claude-of-tanks': 'five-shells rain shell 5 column-fire',
  katagami: '14913-glyphs vortex Aa 10 weight-axis',
  glyphfield: 'four-formats salvo slide 4 editable-layers',
  jarhead: 'self-rewrite rewind prompt 4 wake-word',
  turboslide: 'one-action-table network pointer 6 live-pointers',
  'sandbox-arena': 'photo-finish track flag 3 side-by-side',
  loop: 'version-bump rise gear 6 source-scan',
  'agent-pets': 'mood-swing vortex paw 8 needs-attention',
  'agent-machines': 'files-survive shield rack 4 provision',
  prototemplate: '27-directions grid slide 9 studio-field',
  redline: 'full-rulebook rain finding 9 inline-flags',
  shirushi: 'carved-by-sound pulse imprint 3 seal-paste',
  mailroom: 'clean-sweep vortex letter 8 rules',
  'local-search': 'cache-hit pulse {} 3 browser-query',
  'bday-land': 'festival-night orbit candle 8 plus999-love',
  powerlifting: 'kilos-and-pounds split weight 2 84-icons',
  cotfly: 'full-throttle dash fire 4 inhibition',
  'kevin-wiki': '7794-links grid node 9 knowledge-graph',
  atlas: 'survey-sheet grid pin 6 magazine-pages',
  'sigil-ui': 'contrast-check rainbow tile 6 one-design-file',
  ariadne: 'peak-hour rain bubble 5 check-in-by-text',
  'dedalus-terminal': 'birthday-synth pulse note 5 four-candles',
  sevenfold: 'exact-title ballistic page 1 hybrid-search',
  ommc: 'final-round ballistic pi 3 test-portal',
  aurematica: 'all-93-frames rain photo 9 collection-index',
  'lootbox-simulator': 'legendary-pull pulse coffer 3 portal-summon',
  hackprinceton: '36-hours vortex timer 6 retrohacks',
  elo: 'new-alias type **** 6 blind-pair',
  relay: '306-replays grid bubble 9 jev-choice',
  podium: 'opposite-ends split rank 2 block-of-five',
};
// These keep their project effects, but deliver them at arm's reach. Replay
// data has no range field, so classification follows move IDs, never power.
const closeMoves = new Set([
  'sixteen-looks',
  'reflex',
  'swift-hands',
  'refresh-run',
  '1v1',
  'bezier-points',
  'confusables-apart',
  'inhibition',
  'preset-swap',
]);
export function signature(id, move) {
  const entry = attacks[id];
  const [ability, ...special] = (specials[id] || '').split(' ');
  if (ability === move) move = special.pop();
  else special.length = 0;
  const [path, icon, n] = special.length ? special : (entry?.[1][move] || 'ballistic star 1').split(' ');
  const melee = path === 'dash' || path === 'track' || path === 'slam' || (!special.length && closeMoves.has(move));
  return { move, path, icon, melee, n: Number(n), color: entry?.[0] || '#cce8ff' };
}
