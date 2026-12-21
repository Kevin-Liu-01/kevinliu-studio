# The duel

The battle rebuilt from nothing as a singles duel in a modelled 3D world, on the engine the battle already has. `/duel`,
on the dev server only (`astro.config.mjs`): it is not in a build, and `/battle` is unchanged until Kevin says it takes
that place.

## What it is

Two teams of three, one card out on each side. You give a command, both sides act, and the turn plays as one sequence.
The engine (`engine.js`, the shipped kit, loaded at run time and never bundled) decides everything; the page shows it.
Everything seen is made in code: no pictures are shipped but each card's own face, and nothing from the franchise.

| File | What |
| --- | --- |
| `main.js` | the flow: deal, intro, ask, play the engine's events, the end; speed, hurry, keys |
| `gfx.js` | the one WebGL context, light, bloom and finish, the frame loop, the view fitted to what the HUD leaves free |
| `world.js` | seven places, one for each discipline; the rival's lead picks it |
| `models/` | the 26 fighters, modelled with moving parts (`a.js`, `b.js`, `c.js`), and their kit (`kit.js`) |
| `actors.js` | who stands where, how a fighter enters, acts, takes a blow and goes down; the camera's shots |
| `fx.js` | the effects: three pools, one attack for each discipline, statuses, support, knock-outs |
| `hud.js`, `duel.css` | plates, line, callouts, numbers, deck, log |
| `clock.js` | the scene clock everything runs on, so speed, hurry and hit-stop reach all of it |

## The fighters

`model(id, energy)` gives `{ root, u, size, tick(t, a), dispose }`. A model faces +z with its feet on y 0 and moves its own
parts from `a = { charge, strike, hurt, go }`, each 0 to 1 (`go` is travel). `actors.js` moves the whole of it. The
uniforms `uFlash`, `uTint`, `uGone` whiten, tint and dissolve any model. Sizes are evened out in `models/index.js`.

## The effects

One for each discipline, thrown from the attacker and timed to land with the number: Infra drops racks, Agent sends a
swarm of stars, Data raises a chart that breaks the ground up to the foe, Game charges in a trail of blocks, Shader fires
a beam wound with three strands, Type throws heavy letters, Interface shuts four windows on the foe and clicks. Every
blow adds the same things in the discipline's colour (`land`): flare, shell, ring, dust, light, the camera's push, a
tear in the picture and a hit-stop, all scaled by the share of health it took.

- One sprite draw holds light and matter (`add` 0 to 1): light alone vanishes against a bright sky.
- Clamp the base of every `pow()` in a shader. A base a hair under zero is NaN, and the bloom spreads one NaN pixel over
  the whole frame: the stage went black at a blow.

## The HUD

Your plate bottom left, the rival's top right, four moves in their discipline's colour. Aiming a move with a mouse or the
keyboard shows on the rival's bar what it should take (`E.expectedDamage`). Keys: 1 to 4, S switch, G guard, K kit,
A auto, Escape back, Space or a held press to hurry. On a tall screen the field takes the deck's place while a turn plays.

## Speed

- A turn is about 4 seconds at 1x (median, two attacks), and the first action starts with the press. Captions hold nothing up.
- Fighters are built, compiled and drawn once under the ground before they are needed (`warm`). Without the hidden draw
  the first entrance of a card held the page up to 417 ms.
- The browser takes about a quarter of a second to open its audio output, so `audio.js` opens it while the battle loads.

## Checked, 2026-12-21

Whole battles in headless Chrome on this Mac's GPU, at 1440x900, at 390x844 with touch, and with reduced motion:
60 frames a second, 17 ms at the 99th percentile. Every control by key. Graphics memory flat over a rematch.

## Not done

- A real phone, `pnpm phone-gate`, paint capture and the perf harness. Sound has not been judged by ear.
- Team picking, translations, the Machine view and the Markdown twin.
- The engine holds 26 of the 31 cards, and some numbers lag the printed cards (Sabot Round 80 against 94): the rounds'
  battle needs a release before the duel can show the rest.

The earlier column game from 12-19 is kept at `/duel/columns` (`src/duel/columns/`) for reference.
