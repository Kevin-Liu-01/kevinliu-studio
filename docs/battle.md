# Battle

One engine, two modes, one page: r4/play's `mat/index.html`, served at `/battle` (Mat) and `/battle/arena` (Arena).
The engine is deterministic: teams, a seed and the commands always replay the same battle.

- Address: `#team=a,b,c&rival=x,y,z&seed=N&mode=mat|arena&v=N` (also `&log=`, `&resume=1`, `&leaders=`, `&map=`). Every
  address the battle writes carries `v=` (battle-026 writes v=2). A link with `log=` and no `v=`, or `v=1`, replays on
  the frozen 2026-11-01 engine (`/battle/vendor/engine-v1.js`, fetched only then); a link without a log plays on the
  current engine. Seeded 18-card battles changed with battle-026 (three move powers moved to the card's printed
  numbers), so the same seed can end with another winner; saved replays do not change.
- A link that cannot start says why in the page's alert and plays the same teams without the log, or the default hand; mode= and map= accept only their own names; a boot that fails un-hides the page with the reason (sync transforms, and one inline script in BattlePage.astro).
- Mat plays on a card mat with Broadcast's cutscenes, call-outs and black bars. Arena plays on a painted floor with the
  eight original trainer figures from the round, each map calibrated so figures stand on the floor.
- The home page's Play button opens it with the dock's teams. Leave returns to `/` with `#you=` so the dock keeps them.

## Round 5 (shipped with the release after 11-08)

Round 5 (r4/play at 42ff51c7, r4/play `SPEC.md`) prints the wall's own card (`shared/excard.js` hands `markup.js`'s
card to the kit; plain on phones, framed on desktop, as on the wall), adds one clock with a 1x, 1.5x and 2x speed
setting (`shared/pace.js`, X), the HUD (`shared/hud.js`: plates, the log rail, multiplier call-outs, tooltips with each
move's preview loop from `/battle/previews/`), and sound: `shared/battle.js` imports `/sound/sound.js` and plays r4/sound's
battle slice, following the stage's clock (`SPEC.md` section 10). The rail's speaker key (N) is the site's sound
setting (`kevin-liu-studio:sound`).

## battle-026 (plan 026 Route C, rounds c5c7a994)

The engine's roster is all 26 cards (`vendor/battle/vendor/engine.js`); the kit, engine and figure manifest (26 entries)
move in one pin, since an engine with 26 fighters and an 18-entry manifest hangs the Arena at its entrance. Each of
the 104 moves has a preview loop; the eight added cards' 32 are default-scene clips (the card, an accent wipe and the
move name). Move clips are a stopgap: Kevin ruled 2026-11-30 that they retire in favour of live on-screen elements
built from each app's current look, and the clip path stays until the last card's live elements land.

## Open work (written 2026-11-05, corrected 2026-11-10)

- (Done in battle-026: the battle holds all 26 cards.)
- Since round 5 the board prints the wall's own card (above). The Broadcast kit's cutscenes still carry the round-3
  card sprite and art masks (`public/battle/vendor/cards/`); the same kit rebuild replaces them.
- Claude of Tanks' five new move videos (`r4/stage/cot2/footage`) go into r3/battle's media-moves with the same merge.
- The gallery's dock only offers teams the battle holds (`<meta name="battle-roster">`), so Play never opens a battle
  with a card it cannot field.
