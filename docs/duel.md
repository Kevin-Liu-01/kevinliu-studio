# The duel

The battle rebuilt as a singles duel on a 3D stage (Kevin, 12-20: "something like pokemon showdown, web based "3d"
pokemon duels that we already built a lot of but i didnt like the result"). Served at `/duel` by the dev server only
(`injectRoute` in `astro.config.mjs`), so no build ships it. If Kevin takes it, it replaces `/battle` and `/battle/arena`.

## What it is

- The battle's own engine (showdown-v2), unchanged: taken from the shipped kit at run time (`engine.js`, never bundled,
  as `scripts/rules.mjs` asks). Teams of three, one card out each, four moves, switching, Guard, the Kit's two items,
  traits, statuses, misses and critical hits, and the rival's own policy (also the Auto key). The engine decides
  everything; the page only shows its events.
- Any of the engine's 26 cards: `?team=a,b,c&rival=x,y,z&seed=N` replays a deal, and the page writes its own deal into
  the address. Without one it deals a legal team from the seed and the engine picks the rival.

## The stage (`stage.js`, `duel.css`)

A real 3D field in CSS, no WebGL: one `preserve-3d` world under a perspective. The floor recedes, the rival lead's own
world (its wide picture, softened and graded on a canvas once) stands at the far edge, and the floor takes that
picture's colour, so each battle is a place. Each side's card stands on a lit platform in its own colour, its
character (the card room's cut-out, or the broadcast's) always turned to the camera, breathing.

The camera is six registered properties on the world (target, distance, yaw, pitch); a shot is one Web Animation:
the opening flies in from the far world, each lead is thrown onto its platform as its printed card, lands flat and the
character rises out of it; a move pushes in from behind the attacker; the end turns to the winner.

## A turn (`main.js`, `fx.js`, `clock.js`)

The engine's events for the turn play as one sequence. A move: caption, the card's own sound, the camera pushes in,
the attacker lunges (Game, Infra) or rears and casts, the discipline's own travel crosses the field on one canvas
(Infra blocks, Agent homing orbs, a Data bit stream, a Game pixel star, a Shader prism beam, Type glyphs, Interface
windows and a cursor click), a hit-stop, the target flashes and is knocked back, a ring on the floor, the number, the
health drains behind a ghost bar. Misses sidestep. Knock-outs drain the colour and sink into the platform. Everything runs on one scene
clock: Speed (1, 1.5, 2) and holding the stage or Space (three times faster) reach what is already playing.

Sound is the site's player with the battle's slice and each card's own kit (`card:<id>`: entrance, every move,
knock-out), loaded after the first press.

## Around it (`hud.js`)

The site's flat room: name plates with health (exact for yours, a percentage for the rival's), status and how many
of the three still stand; the deck (four moves with discipline, power, accuracy, uses and Strong or Weak against the
card it faces; the bench as printed cards; Guard, Kit, Auto); the log beside the stage (behind a Log key on a phone).
Keys: 1 to 4, G, K, A.

## Not done

- Replay links and resume, team picking from the wall's dock, the Machine view, translations, the Markdown twin.
- The engine holds 26 of the 31 cards and some numbers lag the printed cards (Sabot Round 80 against 94): the rounds'
  battle needs a release before the duel can show the rest.
- Phone memory (`pnpm phone-gate`), paint capture and the perf harness have not been run on it.

The earlier column game from 12-19 is kept at `/duel/columns` (`src/duel/columns/`) for reference.

## Sources read

- Subset Games on Into the Breach: every attack is shown so a loss feels earned.
  https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-
- Kotaku's review of it: announced attacks and no chance to miss make the answer the game.
  https://kotaku.com/into-the-breach-the-kotaku-review-1823365331
- Game Developer on Marvel Snap: both sides act at once over three places, six rounds, three to four minutes.
  https://www.gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns
