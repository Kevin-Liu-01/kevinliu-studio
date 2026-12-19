# The duel

The battle designed from nothing but the cards, their moves, their art and its poses (Kevin, 12-19: "imagine we were
designing this system from scratch"). One playable slice: six cards, served at `/duel` by the dev server only
(`injectRoute` in `astro.config.mjs`), so no build ships it. If Kevin takes the direction it replaces `/battle`.

## Rules (`src/duel/rules.js`)

- Three cards face three. **A card fights the one it faces**, so where you stand is who you hit and who hits you.
- The rival lines up and shows its moves first. You then swap your cards and pick one move each, and see the exact result
  of the round before you press Fight: the numbers come from the same `play()` that resolves it.
- Columns resolve left to right. In a column, support goes first, then quick moves, then the higher Pace. A card that falls
  or is stunned before its turn does not act, and the board says Stopped.
- **Links**: a move whose discipline follows the one to its left in the ring hits for x1.3, then x1.6. A linked move's
  chance effect is certain.
- A move rests for a round after it is used. No misses, rolls, items, bench or energy.
- The rival does not know your line. It weighs its plans against eight line-ups you might take and plays one of its better
  ones; `nerve` sets how strict it is (0.85 in the slice).

Simulated at 0.85, 80 seeded battles a policy, each team in turn: random play wins 19% and 8%, never moving a card 71%
and 79%, always the hardest hit 49% and 36%, one of the better answers 89% and 93%, the search behind Suggest 100%. Median 3 to 6 rounds. So
reading the board beats hitting hardest, but a careful player nearly always wins, and not moving at all wins too often:
the full version needs harder rivals.

## The take (`duel.js`, `duel.css`, `slice.js`)

The real printed cards lie in the site's own room. A round is one take: the move's film (the rounds' own footage of the
feature) wipes across the room, the card's cut-out leaps from its frame in that move's pose, its name is set large with its
feature line, it lands on the card it faces and the health drops. Six moves take about 8 seconds; hold to run three times faster.
`slice.js` maps each move to its pose and film. Pale interface footage takes the card's colour (`wash`).

Cards move by drag or by the arrow keys. Reduced motion drops the shake and the wipe. Class names must not collide with the
card's own (`.hp`, `.ln`, `.mn`, `.tr` and others in `card.css`).

## Not done

The other 25 cards and their traits, poses and films (eight have nearly black previews, so check the footage first); sound;
translations; harder rivals; picking a team; the address and replay links; phone memory and paint measurements.

## Sources read

- Subset Games on Into the Breach: every attack is shown so a loss feels earned.
  https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-
- Kotaku's review of it: announced attacks and no chance to miss make the answer the game.
  https://kotaku.com/into-the-breach-the-kotaku-review-1823365331
- Game Developer on Marvel Snap: both sides act at once over three places, six rounds, three to four minutes.
  https://www.gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns
