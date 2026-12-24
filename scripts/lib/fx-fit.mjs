// The front effects around each card (ex/fx, ex/design/fxcut) are clipped 66 units past the card's sides, where the
// gap between two cards ends. Seven rounds drew a mark across that line, so it printed sliced: a heart, a cloud, a yarn
// ball, a tape, coffee beans, a chip, a character, three slides (Kevin, 2026-12-24). Each moves inside whole. The
// anchors are the rounds' own text, and scripts/card-art.test.mjs fails a shipped file whose mark still stands where it did.
const once = (id, text, find, replace) => {
  const n = text.split(find).length - 1;
  if (n !== 1) throw new Error(`fx-fit ${id}: "${find.slice(0, 60)}" found ${n} times, expected once`);
  return text.replace(find, () => replace);
};
/** the run from one anchor up to the next, moved by (x, y) */
const move = (id, text, from, to, x, y = 0) => {
  const a = text.indexOf(from), b = text.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`fx-fit ${id}: no run from "${from.slice(0, 60)}"`);
  return `${text.slice(0, a)}<g transform="translate(${x} ${y})">${text.slice(a, b)}</g>${text.slice(b)}`;
};

const FIT = {
  'agent-pets': (id, s) => s.replace(/<rect x="(10[1-7]\d(?:\.\d+)?)" y="(3\d\d(?:\.\d+)?)"/g, (_m, x, y) => `<rect x="${(x - 21).toFixed(2)}" y="${y}"`),
  'agent-machines': (id, s) => move(id, s, '<path d="M-46 596Q', '<circle cx="8" cy="602"', 47),
  ariadne: (id, s) => move(id, s.replaceAll('M-24 166H66', 'M3 166H66'), '<circle cx="-24" cy="166" r="25"', '<g transform="translate(44 310)', 27, 7),
  'bday-land': (id, s) => once(id, s, 'translate(-38 550) rotate(-38)', 'translate(-16 550) rotate(-38)'),
  hackprinceton: (id, s) => [['70 1040 250', -8, 0], ['-20 1030 330', -9, 0], ['-35 1036 480', -10, 0], ['15 1034 600', -10, 0], ['-40 1004 668', 0, -18], ['80 1050 682', -10, -12]]
    .reduce((t, [r, x, y]) => once(id, t, `"rotate(${r})"`, `"translate(${x} ${y}) rotate(${r})"`), s),
  loop: (id, s) => once(id, s, 'translate(962 154)', 'translate(920 154)'),
  shirushi: (id, s) => move(id, move(id, s, '<path d="M55.7 617.5', '</g>', 0, -10), '<path d="M945.4 635.3', '<g transform="translate(0 -10)', -16, -4),
  turboslide: (id, s) => once(id, s, 'matrix(1.088 0 0 1.088 -44 137.15)', 'matrix(1.088 0 0 1.088 -70 133.15)'),
};

/** dest: the file's path under public/; text: its svg. A print with other effects (no clip, no such mark) is left as is. */
export function fitMarks(dest, text) {
  const id = dest.match(/^public\/ex\/(?:fx\/([\w-]+)\/fx|design\/fxcut\/([\w-]+)(?:@[\w-]+)?)\.svg$/)?.slice(1).find(Boolean);
  return id && FIT[id] && SAME[id].test(text) ? FIT[id](id, text) : text;
}
/** what the mark is recognised by: an alternative art may draw its own effects */
const SAME = {
  'agent-pets': /<rect x="1016\.86"/, 'agent-machines': /<\/g><path d="M-46 596Q/, ariadne: /M-24 166H66/, 'bday-land': /translate\(-38 550\)/,
  hackprinceton: /"rotate\(70 1040 250\)"/, loop: /translate\(962 154\)/, shirushi: /"13\.8"\/><path d="M945\.4 635\.3/, turboslide: /1\.088 -44 137\.15/,
};
export const FITTED = Object.keys(FIT);
