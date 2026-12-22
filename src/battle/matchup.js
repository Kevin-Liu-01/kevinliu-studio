// The seven disciplines form a ring. Read a move or a whole fighter against
// an opponent before the command is spent, with the engine's own numbers.
const arrow = (up) =>
  `<svg class="ring-arrow" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="${
    up ? 'M6 0 12 6V8.4L6 4.6 0 8.4V6zM6 5.6 9.6 8v3L6 9 2.4 11V8z' : 'M6 12 0 6V3.6L6 7.4 12 3.6V6zM6 6.4 2.4 4V1L6 3 9.6 1V4z'
  }"/></svg>`;

// A strong and a resisted discipline multiply to 1.005. That is an even fight.
export const tone = (ring) => (ring > 1.1 ? 'up' : ring < 0.9 ? 'down' : '');
export const word = (t, ring) => (tone(ring) ? t('ring.' + tone(ring)) : '');

// The best of a fighter's attacks against the other's disciplines.
export function reach(E, from, to) {
  const { disciplines } = E.fighterDef(to.id, to);
  const attacks = E.fighterDef(from.id, from).moves.filter((m) => m.power);
  return attacks.length ? Math.max(...attacks.map((m) => E.matchup(m.discipline, disciplines))) : 1;
}

// Colour, arrow and word all say the same thing. The factor is the exact one.
export const badge = (t, ring) =>
  tone(ring)
    ? `<span class="ring" data-ring="${tone(ring)}">${arrow(tone(ring) === 'up')}${word(t, ring)}<i>×${ring.toLocaleString('en', { maximumFractionDigits: 2 })}</i></span>`
    : '';

// Two answers decide a switch: what it does to them, and what they do to it.
export function outlook(E, t, f, foe) {
  const line = (key, ring, good) =>
    tone(ring)
      ? `<span class="outlook" data-good="${good}">${t(key, { up: badge(t, ring), down: '' })}</span>`
      : '';
  const out = reach(E, f, foe),
    back = reach(E, foe, f);
  return line('tip.disc.attacks', out, tone(out) === 'up') + line('tip.disc.hits', back, tone(back) === 'down');
}
