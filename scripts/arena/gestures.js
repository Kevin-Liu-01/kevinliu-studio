// Offline animation score. Pose the original joints in object space before
// projection. Wind-up, strike and follow-through blend back into idle frame 0.
// The same pose can be sampled by the rasterizer and by the muzzle bake.
import { loaded, impact, moveLength } from '../../src/battle/motion.js';

const ease = (n) => n * n * (3 - 2 * n);
const tau = 2 * Math.PI;
const { sin, cos } = Math;

// a = anticipation, b = release, c = overshoot, u = time through the entire gesture.
// Only animate the channels a move uses. The joints (including the grip,
// cover hinges, wing roots, lens and turret) belong to the individual rigs.
const performances = {
  ashsong: {
    'three-knocks': (a, b, c) => ({ tap: a + .4 * c, fire: b, pitch: -.14 * a + .18 * b }),
    floodgate: (a, b, c) => ({ guard: a, cheer: b, lift: 6 * b, tap: b, bank: .14 * c }),
    'reef-dive': (a, b, c) => ({ pitch: -.28 * a + .24 * b, lift: 12 * a + 4 * b, step: b - c }),
    'take-shelter': (a, b) => ({ guard: b, twist: -.7 * b, load: a + b, tap: a }),
  },
  emberfold: {
    'burn-loop': (a, b, c, u) => ({ fold: a, spin: u, twist: tau * u, fire: b, bank: .18 * c }),
    'ground-fold': (a, b) => ({ fold: a, lift: 11 * a, pitch: -.31 * a + .18 * b, guard: b }),
    'gear-shift': (a, b, c) => ({ fold: b, load: a, spin: .35 * b, twist: -.37 * a + .25 * c }),
    'wheel-rush': (a, b, c, u) => ({ spin: 2 * u, bank: .23 * a - .2 * c, fire: b, guard: a }),
  },
  entropic: {
    'marble-cloud': (a, b, c, u) => ({ t: u, scatter: b, fire: b, load: a, bank: -.24 * a + .17 * c }),
    'heat-death': (a, b) => ({ lift: 9 * a, bank: .42 * a, guard: a, scatter: b, pitch: .3 * b }),
    'wrong-answer': (a, b, c) => ({ twist: .52 * a - .46 * b, bank: .32 * b - .28 * c, fire: b }),
    'more-heat': (a, b, c, u) => ({ t: 2 * u, lift: 8 * b, scatter: a, guard: c, bank: tau * u }),
  },
  fieldwork: {
    'box-select': (a, b, c) => ({ select: a - .6 * b, load: a, fire: b, bank: -.15 * c }),
    'live-patch': (a, b, c, u) => ({ t: u, bank: .46 * a - .38 * b, select: c, lift: 7 * b }),
    inspect: (a, b) => ({ twist: .4 * a, fire: b, pitch: .17 * b, select: -.5 * a }),
    undo: (a, b, c, u) => ({ twist: -tau * u, select: b, guard: a, cheer: c }),
  },
  'claude-of-tanks': {
    'sabot-round': (a, b, c) => ({
      load: a,
      fire: b,
      guard: 0.8 * a,
      barrel: -0.07 * a + 0.09 * b - 0.04 * c,
      recoil: 5 * b,
    }),
    killcam: (a, b, c) => ({
      turret: -0.51 * a + 0.38 * b - 0.1 * c,
      barrel: 0.31 * a - 0.1 * b,
      scan: a + b,
      sway: -a + b,
    }),
    'one-spec': (a, b, c) => ({
      guard: a + b,
      turret: 0.48 * a - 0.18 * b,
      hatch: 12 * b,
      barrel: -0.16 * a + 0.48 * b + 0.15 * c,
    }),
    'column-fire': (a, b, c) => ({
      load: a,
      fire: b,
      barrel: 0.32 * a + 0.18 * b - 0.1 * c,
      turret: -0.2 * a + 0.19 * b,
      roll: 0.4 * b,
      recoil: 2 * c,
    }),
  },
  katagami: {
    'bezier-points': (a, b, c, u) => ({
      sway: -a + b,
      twist: 0.56 * a - 0.65 * b,
      fire: b,
      t: u,
      bank: 0.36 * a - 0.24 * b,
    }),
    'weight-axis': (a, b, c) => ({
      guard: a,
      load: a + b,
      lift: 9 * b,
      width: 0.6 * b,
      fire: 0.45 * b,
      bank: 0.09 * c,
    }),
    'shared-skeleton': (a, b, c, u) => ({
      t: u,
      load: b,
      twist: -0.6 * a + 0.12 * c,
      bank: -0.46 * a - 0.29 * b,
      lift: 5 * c,
    }),
    'confusables-apart': (a, b, c) => ({
      sway: a - b,
      guard: 0.55 * b,
      fire: b,
      bank: -0.7 * a + 0.48 * b - 0.23 * c,
      twist: 0.39 * b,
    }),
  },
  glyphfield: {
    'material-lab': (a, b, c) => ({ load: a, fire: b, twist: 0.85 * a - 0.2 * b, pitch: 0.36 * b, t: 0.15 * c }),
    'motion-study': (a, b, c, u) => ({ t: u, bank: -0.5 * a + 0.4 * b, lift: 7 * b - 5 * c, sway: a - b }),
    'editable-layers': (a, b, c) => ({
      guard: b,
      lift: -8 * a + 8 * b,
      pitch: -0.48 * a + 0.3 * b,
      t: -0.13 * b,
      twist: -0.38 * c,
    }),
    'agent-api': (a, b, c) => ({
      t: 0.42 * a + 0.75 * b + c,
      fire: 0.76 * b,
      twist: -0.65 * a + 0.5 * b,
      bank: 0.28 * c,
    }),
  },
  jarhead: {
    'wake-word': (a, b, c) => ({
      guard: a,
      cheer: b,
      fire: 0.34 * b,
      lift: 10 * b - 3 * c,
      pitch: 0.22 * a - 0.29 * b,
    }),
    reflex: (a, b, c) => ({ load: a, fire: b, twist: 0.35 * a - 0.5 * b, guard: 0.6 * a, bank: -0.18 * c }),
    threads: (a, b, c, u) => ({
      t: u,
      sway: a - b,
      twist: -0.44 * a + 0.51 * b,
      bank: -0.36 * a + 0.34 * b,
      cheer: 0.7 * a + 0.47 * c,
    }),
    'swift-hands': (a, b, c) => ({
      fire: a + c,
      cheer: 0.74 * b,
      guard: b,
      twist: -0.62 * a + 0.62 * b - 0.28 * c,
      lift: 4 * a,
    }),
  },
  turboslide: {
    'live-pointers': (a, b, c) => ({
      step: a - b,
      load: 0.35 * a,
      head: 0.48 * a - 0.32 * b,
      lift: 2 * (a + b),
      fire: 0.24 * c,
    }),
    'perfect-export': (a, b, c) => ({ load: a, fire: b, lid: 9 * b, pitch: -0.14 * a + 0.09 * c }),
    'two-tone': (a, b, c) => ({
      head: -0.4 * a + 0.55 * b,
      lid: -8 * a,
      bank: 0.09 * a - 0.09 * b,
      fire: a,
      step: 0.55 * c,
    }),
    'revision-check': (a, b, c) => ({ load: b, lid: 7 * a - 4 * b + 3 * c, step: -0.5 * a, head: 0.37 * b, guard: a }),
  },
  'sandbox-arena': {
    'side-by-side': (a, b, c) => ({
      twist: 0.48 * a - 0.29 * b + 0.1 * c,
      roll: 0.68 * b,
      fin: 0.33 * a,
      fire: 0.4 * b,
    }),
    'verified-finish': (a, b, c) => ({
      roll: a + 2 * b,
      load: a,
      fire: b,
      pitch: -0.2 * b,
      lift: 2 * a + 9 * b,
      fin: -0.28 * c,
    }),
    'tail-latency': (a, b, c) => ({
      roll: 0.39 * a - b,
      twist: -0.33 * a + 0.61 * b,
      fin: 0.8 * b,
      hit: b,
      lift: 4 * c,
    }),
    'session-keys': (a, b, c) => ({
      fin: 1.2 * b,
      hit: a,
      twist: 0.13 * b,
      load: b,
      pitch: 0.09 * a - 0.1 * c,
      lift: 4 * a + 5 * c,
    }),
  },
  loop: {
    'source-scan': (a, b, c) => ({ load: a, t: 0.11 * a - 0.06 * b, twist: -0.57 * a + 0.49 * b, lift: 6 * c }),
    'refresh-run': (a, b, c, u) => ({ t: u, fire: b, pitch: 0.25 * a, lift: 8 * a - 3 * b }),
    'full-diff': (a, b, c) => ({ guard: b, t: -0.19 * a + 0.18 * b - 0.08 * c, bank: -0.42 * a + 0.33 * b, load: b }),
    'queue-fan-out': (a, b, c, u) => ({
      load: a + b,
      t: -u,
      twist: 0.25 * a - 0.81 * b,
      pitch: 0.44 * b,
      lift: 4 * a - 5 * c,
    }),
  },
  'agent-pets': {
    'sixteen-looks': (a, b, c) => ({
      cheer: a,
      fire: b,
      twist: 0.49 * a - 0.5 * b,
      step: -0.5 * b,
      sway: -a + b,
      lift: 5 * c,
    }),
    'run-cycle': (a, b, c, u) => ({
      step: sin(tau * 2 * u),
      guard: 0.28 * a,
      fire: 0.46 * b,
      sway: a - b,
      lift: 5 * sin(tau * 2 * u) ** 2,
    }),
    'needs-attention': (a, b, c) => ({
      step: 0.4 * a,
      cheer: 0.97 * b,
      load: a,
      lift: 7 * b + 2 * c,
      sway: a - 0.5 * b,
    }),
    'safety-border': (a, b, c) => ({
      guard: b,
      step: -0.72 * a,
      twist: -0.39 * a + 0.12 * c,
      cheer: 0.5 * a,
      sway: -b,
    }),
  },
  'agent-machines': {
    provision: (a, b, c) => ({ load: a, head: -0.44 * a, lid: 11 * b, fire: 0.8 * b, step: 0.44 * c }),
    'four-runtimes': (a, b, c, u) => ({ head: 0.41 * a - 0.37 * b, step: sin(2 * tau * u), t: u, fire: b }),
    'provider-route': (a, b, c) => ({ load: 0.4 * b, step: b, head: -0.65 * a + 0.68 * b - 0.19 * c, bank: -0.11 * a }),
    'worker-library': (a, b, c) => ({ step: -a, head: 0.23 * b, lid: 7 * a - 5 * b + 3 * c, t: 0.4 * b, guard: b }),
  },
  prototemplate: {
    'horizon-field': (a, b, c) => ({ load: a, lift: 7 * a - 9 * b, pitch: 0.43 * a - 0.21 * b + 0.17 * c, sway: b }),
    'studio-field': (a, b, c, u) => ({ t: u, bank: -0.41 * a + 0.81 * b, twist: -0.52 * b, lift: 3 * c }),
    'type-field': (a, b, c) => ({
      twist: 0.64 * a - 0.36 * b,
      pitch: -0.52 * b + 0.12 * c,
      fire: a,
      lift: -5 * a + 4 * b,
    }),
    'every-sentence': (a, b, c, u) => ({ fire: b, sway: a - b, load: 0.76 * c, bank: 0.47 * a - 0.75 * b, t: -u }),
  },
  mailroom: {
    rules: (a, b, c) => ({ load: a, guard: b, lift: -6 * a + 12 * b, pitch: -0.35 * a + 0.29 * b - 0.12 * c }),
    'five-questions': (a, b, c, u) => ({ fire: b, t: u, sway: a - b, twist: -0.3 * a + 0.46 * b, bank: 0.29 * c }),
    'ask-in-plain-words': (a, b) => ({
      guard: a,
      load: b,
      sway: -a + b,
      lift: 6 * a - 8 * b,
      bank: -0.32 * a + 0.46 * b,
    }),
    undo: (a, b, c) => ({ fire: a, t: -0.25 * b, pitch: 0.43 * a - 0.31 * b, twist: 0.71 * b - 0.19 * c, lift: 8 * b }),
  },
  'local-search': {
    'browser-query': (a, b, c) => ({ load: 0.3 * a, head: -0.46 * a + 0.38 * b, fire: 0.68 * b, lid: 5 * c }),
    'stable-json': (a, b, c) => ({ load: a, step: -0.48 * a, head: 0.38 * a, lid: 9 * b, pitch: 0.17 * b - 0.08 * c }),
    '148-7-ms': (a, b, c) => ({
      fire: b,
      step: -a + b,
      head: 0.46 * a - 0.21 * b,
      pitch: -0.16 * a,
      lift: 2 * (a + b) + 4 * c,
    }),
    '53-4-tokens': (a, b, c) => ({ step: 0.4 * b, lid: 4 * a - 11 * b, load: b, head: -0.56 * b + 0.25 * c }),
  },
  'bday-land': {
    'plus999-love': (a, b, c) => ({ lift: -6 * a + 8 * b - 3 * c, fire: b, guard: a, sway: 0.38 * b }),
    'whack-a-gnome': (a, b, c) => ({ lift: 7 * a - 13 * b, pitch: -0.37 * a + 0.52 * b - 0.19 * c, fire: b, load: a }),
    'leave-a-card': (a, b, c) => ({
      load: a + b,
      twist: 0.61 * a - 0.46 * b,
      bank: 0.21 * a - 0.25 * b,
      fire: 0.57 * c,
    }),
    'light-a-candle': (a, b, c, u) => ({
      t: u,
      guard: b,
      sway: -a + b,
      lift: 8 * a - 4 * c,
      bank: -0.33 * a + 0.17 * b,
    }),
  },
  powerlifting: {
    'primary-mark': (a, b, c) => ({ load: a, fire: b, step: -0.5 * a + 0.6 * b, sway: a - b, lift: 4 * c }),
    'chamfered-alphabet': (a, b, c) => ({
      load: 0.55 * a + 0.33 * b,
      step: a,
      twist: 0.51 * a - 0.38 * b,
      bar: 0.26 * b - 0.08 * c,
    }),
    '84-icons': (a, b, c) => ({ load: 0.32 * a, step: -b, bar: -0.34 * a + 0.43 * b - 0.19 * c, sway: -a }),
    'six-colorways': (a, b, c) => ({ guard: a, fire: a, cheer: b, twist: -0.28 * a, bar: 0.09 * c }),
  },
  cotfly: {
    'integrate-and-fire': (a, b, c, u) => ({
      load: a,
      t: u * 2,
      sway: a,
      lift: -5 * a - 6 * b,
      pitch: 0.18 * b,
      fire: 0.43 * c,
    }),
    inhibition: (a, b, c) => ({
      bank: 0.46 * a - 0.86 * b,
      twist: 0.44 * a - 0.39 * b,
      fire: 0.6 * b,
      lift: -3 * b + 3 * c,
    }),
    'sugar-boost': (a, b, c, u) => ({
      t: u * 3,
      pitch: -0.47 * b,
      bank: -0.36 * a + 0.21 * c,
      lift: -9 * a - 3 * b,
      sway: b,
    }),
    'fire-button': (a, b, c) => ({
      load: 0.42 * a,
      fire: b,
      pitch: -0.26 * a + 0.26 * b,
      lift: 4 * c,
      twist: 0.23 * a,
    }),
  },
  'kevin-wiki': {
    'knowledge-graph': (a, b, c, u) => ({ load: a, fire: b, t: u, twist: 0.35 * a, lift: 4 * c }),
    'hybrid-search': (a, b, c) => ({
      sway: a - b,
      guard: 0.68 * a,
      bank: 0.35 * a - 0.47 * b,
      t: 0.37 * b,
      lift: -4 * c,
    }),
    'capture-ingest': (a, b, c) => ({
      guard: b,
      lift: 6 * a - 8 * b,
      pitch: -0.33 * a + 0.46 * b - 0.15 * c,
      load: 0.52 * a,
    }),
    'self-heal': (a, b, c, u) => ({ t: -u, guard: a, twist: -0.54 * a + 0.68 * b, fire: 0.43 * b, sway: c }),
  },
  atlas: {
    'fluid-cover': (a, b, c) => ({ bank: 0.42 * a - 0.44 * b, pitch: 0.37 * a, lift: 6 * a - 7 * b, load: 0.52 * c }),
    'magazine-pages': (a, b, c, u) => ({ t: u, load: a + b, lift: -5 * a + 5 * b, twist: 0.65 * b - 0.16 * c }),
    'translated-titles': (a, b, c) => ({ twist: -0.61 * a + 0.33 * b, bank: -0.73 * a + 0.15 * c, fire: b }),
    'dot-globe': (a, b, c, u) => ({ t: -u, pitch: -0.49 * b, lift: 9 * b - 4 * c, bank: 0.37 * b }),
  },
  'sigil-ui': {
    'preset-swap': (a, b, c) => ({ step: -a + b, fire: b, twist: 0.42 * a - 0.36 * b, guard: 0.5 * c }),
    'one-design-file': (a, b, c) => ({ guard: a, fire: 0.6 * a, step: -b, lift: 7 * b, twist: -0.28 * c }),
    'agent-skills': (a, b, c, u) => ({
      step: sin(2 * tau * u),
      fire: 0.75 * b,
      guard: 0.29 * a,
      twist: -0.52 * a + 0.48 * b,
    }),
    doctor: (a, b, c) => ({ guard: b, step: 0.5 * a, lift: 5 * a, twist: 0.24 * b, bank: -0.09 * c }),
  },
  ariadne: {
    'check-in-by-text': (a, b, c) => ({ load: a, lift: 7 * a - 11 * b, sway: b, pitch: 0.36 * b - 0.12 * c }),
    'color-quest': (a, b, c, u) => ({ t: u, fire: 0.78 * b, twist: 0.62 * a - 0.51 * b, bank: -0.29 * c }),
    'drink-order': (a, b, c) => ({ load: b, sway: -a, pitch: -0.55 * b, lift: -7 * a + 6 * b, twist: 0.31 * c }),
    'room-board': (a, b, c, u) => ({ t: -u, bank: -0.42 * a + 0.39 * b, fire: a, lift: 4 * c }),
  },
  'dedalus-terminal': {
    'password-hunt': (a, b, c) => ({ load: a, head: -0.38 * a + 0.46 * b, t: 0.44 * b, guard: c }),
    'tab-complete': (a, b, c) => ({
      fire: b,
      step: a - b,
      head: 0.28 * a,
      lift: 2 * (a + b),
      lid: 4 * a - 4 * b,
      cheer: 0.63 * c,
    }),
    'four-candles': (a, b, c) => ({ cheer: b, t: 0.72 * a, lid: 7 * a + 4 * b, guard: 0.77 * a, head: -0.16 * c }),
    'achievement-inbox': (a, b, c) => ({ guard: b, cheer: a, head: 0.52 * a - 0.34 * b, step: -0.65 * a, lid: -6 * c }),
  },
  sevenfold: {
    'hybrid-search': (a, b, c, u) => ({ t: u, load: a, fire: b, twist: -0.49 * a + 0.31 * b, sway: c }),
    'duplicate-check': (a, b, c) => ({ guard: b, load: 0.77 * a, pitch: 0.35 * b, lift: -6 * b, bank: 0.21 * c }),
    'chat-with-papers': (a, b, c) => ({
      sway: a - b,
      bank: -0.49 * a + 0.41 * b,
      guard: 0.6 * a,
      t: 0.25 * b,
      lift: 5 * c,
    }),
    'saved-workbench': (a, b, c) => ({
      guard: a,
      lift: 6 * b,
      twist: 0.42 * a - 0.62 * b,
      pitch: -0.51 * b,
      fire: 0.35 * c,
    }),
  },
  ommc: {
    'test-portal': (a, b, c) => ({ load: a, twist: 0.36 * a - 0.45 * b, pitch: 0.37 * b, lift: -4 * c }),
    'team-of-four': (a, b, c, u) => ({ t: u, fire: b, sway: a - b, lift: 4 * b, bank: 0.14 * c }),
    'problem-atlas': (a, b, c, u) => ({ t: -u, bank: -0.58 * a + 0.47 * b, twist: 0.32 * b, lift: -4 * a + 4 * c }),
    'saved-locally': (a, b, c) => ({ guard: b, load: 0.76 * b, pitch: -0.43 * a, lift: 5 * a - 8 * b + 2 * c }),
  },
  elo: {
    'blind-pair': (a, b, c) => ({ guard: a, fire: b, sway: -a + b, twist: 0.28 * a - 0.2 * c }),
    'elo-replay': (a, b, c) => ({ twist: -0.89 * a + 0.43 * b - 0.24 * c, sway: b, guard: 0.64 * b }),
    'mcp-server': (a, b, c) => ({ lift: 6 * a + 7 * b, sway: a - b, head: 0.65 * a - 0.32 * b, guard: c }),
    'change-vote': (a, b, c) => ({ sway: a - b, head: -0.36 * a + 0.48 * b, fire: a, lift: 4 * c }),
  },
  relay: {
    'live-browser': (a, b, c) => ({ load: a, step: 0.5 * a, head: -0.53 * a + 0.27 * b, fire: 0.32 * c }),
    '1v1': (a, b, c) => ({ guard: a, fire: b, step: -a + b, head: 0.42 * a - 0.45 * b, lift: 2 * (a + b) + 3 * c }),
    'jev-choice': (a, b, c) => ({ cheer: a, guard: 0.53 * b, head: 0.36 * a - 0.73 * b, step: 0.52 * c }),
    'watch-replay': (a, b, c, u) => ({ t: -u, guard: b, lid: 5 * a - 8 * b, head: 0.24 * c, cheer: b }),
  },
  podium: {
    'fewest-reviews-first': (a, b, c) => ({ load: a, fire: 0.5 * b, head: -0.35 * a + 0.21 * b, twist: 0.46 * c }),
    'block-of-five': (a, b, c, u) => ({ t: u, fire: b, cheer: a, lift: 4 * b, twist: 0.73 * b - 0.11 * c }),
    'rank-top-three': (a, b, c) => ({ lift: 8 * a, fire: a, head: 0.17 * a - 0.48 * b + 0.14 * c, sway: b }),
    'status-matrix': (a, b, c) => ({ twist: -0.69 * a + 0.54 * b, sway: -a, cheer: b, load: b, head: 0.13 * c }),
  },
  redline: {
    'inline-flags': (a, b, c) => ({ load: 0.5 * a, sway: a - b, step: 0.5 * a, twist: -0.41 * a + 0.45 * b, guard: c }),
    'why-and-fix': (a, b, c) => ({ cheer: a, guard: 0.42 * a, fire: b, lift: 6 * b, pitch: 0.08 * c }),
    'ai-tells': (a, b, c, u) => ({
      step: sin(2 * tau * u),
      guard: a,
      fire: 0.52 * b,
      twist: 0.23 * a - 0.31 * b + 0.19 * c,
    }),
    'agent-prompt': (a, b, c) => ({ load: a, cheer: b, step: -0.62 * a, sway: b, twist: -0.28 * c }),
  },
  shirushi: {
    'seal-script': (a, b, c) => ({
      load: a,
      fire: b,
      sway: 0.4 * a,
      twist: 0.17 * a - 0.2 * b,
      lift: 6 * b + 5 * c,
    }),
    'thirty-styles': (a, b, c, u) => ({ step: sin(tau * u), twist: 0.67 * a - 0.46 * b, cheer: 0.8 * b, sway: c }),
    'seal-paste': (a, b, c) => ({ guard: a, sway: a - b, twist: -0.39 * a + 0.43 * b, fire: 0.53 * b, lift: 4 * c }),
    'press-again': (a, b, c, u) => ({ cheer: b, load: sin(2 * tau * u) ** 2, guard: c, twist: -0.18 * b }),
  },
  aurematica: {
    'golden-grid': (a, b, c) => ({ load: a, fire: b, sway: 0.76 * a, bank: -0.13 * a + 0.23 * b, blink: c > 0.8 }),
    'spiral-wordmark': (a, b, c, u) => ({ bank: u * tau, lift: 9 * a + 9 * b, step: 0.74 * b, twist: 0.17 * c }),
    'collection-index': (a, b, c) => ({ twist: -0.49 * a + 0.45 * b, step: -a + b, cheer: 0.35 * b, lift: 3 * c }),
    'paper-and-ink': (a, b, c) => ({ guard: b, cheer: a, pitch: 0.32 * a - 0.43 * b, lift: -7 * a + 5 * c }),
  },
  'lootbox-simulator': {
    'crate-opening': (a, b, c) => ({ guard: 0.31 * a, load: a, fire: b, lift: 5 * b - 5 * c }),
    'portal-summon': (a, b, c) => ({ twist: 0.67 * a - 0.53 * b, cheer: a, sway: a - b, lift: 8 * b - 2 * c }),
    'drop-tables': (a, b, c) => ({ bank: -0.47 * a + 0.43 * b - 0.19 * c, load: 0.63 * a, sway: b, lift: -5 * b }),
    'add-boxes': (a, b, c, u) => ({
      guard: b,
      cheer: 0.5 * a,
      step: sin(tau * 2 * u),
      lift: 8 * sin(tau * 2 * u) ** 2,
      twist: -0.35 * c,
    }),
  },
  hackprinceton: {
    hackheist: (a, b, c) => ({ step: -0.62 * a, twist: 0.8 * a - 0.68 * b + 0.24 * c, load: a, guard: b, sway: a - b }),
    retrohacks: (a, b, c) => ({
      twist: -0.46 * a + 0.54 * b,
      cheer: 0.73 * a,
      fire: 0.67 * b,
      step: b,
      lift: 6 * b + 3 * c,
    }),
    coffeehacks: (a, b, c, u) => ({ guard: a, step: sin(tau * u), fire: b, lift: 8 * a + 3 * c, sway: -b }),
    'landing-page-template': (a, b, c) => ({ load: a, cheer: b, step: 0.42 * a, sway: a, twist: 0.14 * c }),
  },
};

// A tower rebuild changes its mechanism but keeps Wave Schedule and Boss Wave.
// The barrel, rotating mount, crown and eight buttresses have separate drives.
const tower = {
  'wave-schedule': (a, b, c) => ({ turret: 0.78 * a - 0.35 * b, lid: 6 * b, rails: 9 * a, lift: 5 * c }),
  'boss-wave': (a, b, c) => ({
    lid: -8 * a + 4 * b,
    rails: 12 * b,
    lift: 6 * a,
    head: -0.25 * a + 0.36 * b - 0.14 * c,
  }),
  'missile-battery': (a, b, c) => ({
    barrel: 0.43 * a,
    turret: -0.32 * a + 0.54 * b,
    fire: b,
    lid: 4 * a - 5 * c,
    rails: 6 * b,
  }),
  'offscreen-layers': (a, b, c) => ({ lid: 6 * a - 10 * b, turret: 0.92 * b, rails: 14 * a - 8 * b + 4 * c }),
  'cannon-shot': (a, b, c) => ({ load: a, fire: b, lid: -4 * b, head: -0.11 * b + 0.06 * c }),
  'improved-cannon': (a, b, c) => ({ turret: 0.32 * a - 0.35 * b, barrel: 0.2 * a, fire: 0.67 * b, rails: 8 * c }),
  'heavy-cannon': (a, b, c) => ({
    barrel: 0.46 * a + 0.14 * b,
    fire: 1.4 * b,
    lid: 8 * a - 6 * b,
    rails: 12 * b,
    turret: 0.13 * c,
  }),
  'gatling-gun': (a, b, c, u) => ({
    turret: 0.26 * sin(2 * tau * u),
    fire: sin(3 * tau * u) ** 2,
    rails: 9 * a + 6 * c,
  }),
  flamethrower: (a, b, c) => ({ turret: -0.55 * a + 0.56 * b - 0.23 * c, lid: 6 * b, barrel: -0.18 * b, rails: 6 * a }),
  traverse: (a, b, c) => ({ turret: 1.17 * a - 0.86 * b + 0.17 * c, rails: -8 * a + 9 * b }),
  'foot-soldiers': (a, b, c) => ({ rails: 7 * a - 3 * b, turret: 0.45 * b, head: 0.22 * a - 0.18 * c }),
  'armored-troops': (a, b, c) => ({ rails: 15 * a + 8 * b, lid: -6 * a + 5 * c, turret: -0.48 * b }),
  'elite-guard': (a, b, c) => ({ turret: -0.7 * a + 0.53 * b, lid: 4 * a - 5 * b, head: 0.38 * b - 0.22 * c }),
  'centaur-stables': (a, b, c, u) => ({ rails: 10 * sin(2 * tau * u), turret: 0.86 * a, lift: 6 * b, lid: -5 * c }),
  'royal-cavalry': (a, b, c) => ({ lift: 6 * a, turret: 1.6 * b, head: -0.32 * a, rails: -9 * a + 12 * c }),
  'dinky-guard': (a, b, c) => ({ lid: -12 * b, turret: 0.57 * a, rails: 9 * b + 6 * c }),
  'slowing-field': (a, b, c) => ({ turret: 0.58 * a - 0.36 * b, rails: 6 * b, lid: 4 * c }),
  'enhanced-slowing': (a, b, c) => ({ turret: -1 * a + 0.7 * b, rails: 10 * a, head: 0.23 * b - 0.07 * c }),
  'arcane-library': (a, b, c, u) => ({ turret: tau * u, rails: -5 * a + 10 * b, lid: 4 * b - 5 * c }),
  'eq-smasher': (a, b, c) => ({ lift: 5 * a, lid: -9 * b, rails: 14 * b, head: -0.2 * a + 0.34 * b - 0.19 * c }),
  blizzard: (a, b, c, u) => ({ turret: -tau * u, rails: 10 * cos(2 * tau * u) * (a + b), head: 0.21 * a, lid: 5 * c }),
  'quiet-hours': (a, b, c) => ({ rails: -12 * b, turret: 0.38 * a + 1.2 * b, lid: -7 * a + 4 * c }),
  'field-mortar': (a, b, c) => ({ barrel: 0.21 * a, fire: b, lid: 6 * a - 7 * b, rails: 6 * c }),
  'siege-mortar': (a, b, c) => ({ barrel: 0.51 * a - 0.18 * b, turret: 0.51 * b, fire: 1.2 * b, rails: 10 * c }),
  'grand-mortar': (a, b, c) => ({
    turret: 0.79 * a - 0.37 * b,
    fire: 1.46 * b,
    lid: 7 * a - 9 * b + 3 * c,
    rails: 12 * a,
  }),
  'ember-foundry': (a, b, c) => ({ barrel: -0.67 * a + 0.3 * b, rails: 14 * b, turret: 0.67 * b - 0.34 * c }),
  'tesla-zapper': (a, b, c) => ({ load: a, fire: b, head: -0.2 * a + 0.29 * b, rails: 5 * c }),
  'enhanced-zapper': (a, b, c) => ({
    t: 0.43 * a,
    fire: 0.6 * c,
    lid: -8 * a + 7 * b,
    rails: 14 * a,
    turret: 0.41 * b,
  }),
  'tesla-coil': (a, b, c, u) => ({ t: u, head: 0.39 * a - 0.24 * b, rails: 11 * b - 5 * c, load: b }),
  'focused-beam': (a, b, c) => ({ head: 0.56 * a + 0.24 * b, fire: b, rails: -7 * a, lid: -8 * b + 3 * c }),
  'chain-lightning': (a, b, c, u) => ({ t: -u, head: 0.42 * sin(2 * tau * u), fire: 0.85 * b, rails: 9 * a + 7 * c }),
  capacitor: (a, b, c) => ({ lid: -12 * b, load: 1.45 * b, rails: 10 * a + 14 * b, t: 0.62 * a - 0.24 * c }),
  crescendo: (a, b, c) => ({ lid: -8 * a + 5 * b, rails: 7 * b, bob: 4 * b, turret: 0.39 * c }),
  resonance: (a, b, c, u) => ({ turret: 0.6 * sin(2 * tau * u), rails: 7 * a + 9 * c, bob: 4 * b }),
  forte: (a, b, c) => ({ head: -0.4 * a + 0.51 * b, lid: -7 * b, rails: 14 * b - 5 * c }),
  'shockwave-siren': (a, b, c) => ({ turret: 1.1 * a - 0.93 * b, rails: 13 * a, lid: -5 * c }),
  'symphony-hall': (a, b, c, u) => ({ turret: tau * u, rails: -7 * a + 8 * b, lift: 4 * b, head: 0.15 * c }),
  tuning: (a, b, c) => ({ lid: -8 * b, head: 0.21 * a - 0.11 * c, turret: -0.73 * a + 0.57 * b }),
  'club-dues': (a, b, c) => ({ turret: 0.47 * a - 0.32 * b, rails: 7 * a, lid: 4 * c }),
  'popular-dues': (a, b, c) => ({ head: -0.33 * a + 0.24 * b, lid: 4 * a - 9 * b, rails: 8 * c }),
  'grand-dues': (a, b, c) => ({ turret: -0.94 * a + 0.71 * b, lid: 5 * b, rails: 10 * a - 5 * c }),
  'investment-bank': (a, b, c) => ({ rails: 12 * b, lid: -10 * a, turret: 1.3 * b - 0.33 * c }),
  'recruitment-center': (a, b, c, u) => ({ turret: -tau * u, lift: 4 * b, rails: 6 * a - 10 * b + 5 * c }),
  'paw-points': (a, b, c) => ({ turret: -0.61 * b, rails: 13 * a, lid: -9 * b, head: 0.18 * a - 0.24 * c }),
};

export function gesture(id, move, cell) {
  const score = id.startsWith('td-') ? tower : performances[id];
  if (!score?.[move]) throw Error('Missing gesture for ' + id + '/' + move);
  const p = cell + 1,
    d = loaded + 1,
    r = impact + 1;
  const end = moveLength + 1;
  const rise = (from, to) => ease(Math.max(0, Math.min(1, (p - from) / (to - from))));
  const a = rise(0, d) - rise(d, r);
  const b = rise(d, r) - rise(r, end);
  const c = rise(r, r + 4) - rise(r + 4, end);
  return score[move](a, b, c, p / end);
}
