# The duel

The site's battle: a singles duel in a modelled 3D world, on the engine the battle already had. `/battle` is it, in one of eight
arenas. `/battle/classic` is the pixel battle (`docs/battle.md`), on its flat play mat (`#mode=mat`, the header's Mat) or in its own
arena (Classic). Each language has all three.

## What it is

Two teams of three, one card out on each side, a trainer behind each. You give a command, both sides act, and the turn
plays as one sequence. The engine (`engine.js`, the one Classic plays on, `docs/battle.md`) decides
everything; the page shows it. The world is made in code. The only pictures are each card's own face, cut out of its
share image, and the site's own eight trainers (`public/battle/media/trainers`). Nothing comes from the franchise.

The switch in the header goes to the other two on their own page. An old address of the 3D card table (`?mode=mat`) opens the flat
mat with the battle it holds (`engine.js`). The address holds the battle (`#team, rival, seed, log`, `forms=1` with towers,
`place` once an arena is picked, and `resume=1` while it is not over), written after every command, and
both pages read the same one (`src/battle/engine.js` `address`, `rules.parseHash`). So a battle under way carries over
between the three, a reload resumes it, and a link to a finished one plays it back. It has all of the engine's rules: abilities,
Princeton TD's towers and Katagami's weight.

| File | What |
| --- | --- |
| `main.js` | the flow: deal, intro, ask, play the engine's events, the end; the arena, speed, hurry, keys |
| `gfx.js` | the one WebGL context, light, glow and finish (one multisampled scene, a small glow, one last shader), the frame loop, the sharpness a slow machine steps down, the view fitted to what the HUD leaves free |
| `world.js`, `places/` | going to a place, and the eight arenas: one a discipline, and `Mat.js`, the card table. The rival's lead picks it, the table comes once in eight battles, and the name over the field opens a picker. `views/` has their pictures (`scripts/duel/previews.mjs <base> places`) |
| `land.js`, `stadium.js`, `yard.js` | what places are made of: sky and ground; stands and lights for Data, Type and Interface; the same for Game, Infra, Agent and Shader |
| `models/index.js`, `models/kit.js`, `models/cast/` | sizing and loading, the modelling kit, one file for each of the 35 fighters. `models/print.js` prints words and pictures onto a model's own surfaces, and `models/joints.js` has what jointed bodies share: one surface for a whole body, limbs that reach, hands that hold. A new card with no file yet stands as its card (`models/standee.js`) and plays its discipline's attacks; `scripts/duel-cast.test.mjs` fails until it has a model, four moves, its special move, and an icon and a still of each |
| `moves/index.js`, `moves/kit.js`, `moves/ui.js`, `moves/cast/` | playing a move, what a move is given (`x`), drawing for its screens, one file for each fighter's four and its special move; `moves/parts.js` has the printed slabs, the foe's plane, the flight of a prop, and where a prop stands beside a fighter so the shot holds both |
| `crowd.js`, `crowd.png` | the people in the stands: pixel figures, one draw for a stand. `scripts/duel/crowd.mjs` paints the sheet; run it after changing a look or a pose |
| `burst.js` | the card that cracks and breaks into its own pieces, and the star of rays behind the fighter that leaves it |
| `pace.js` | which frames are drawn and how sharp, learned from the screen it is on |
| `actors.js` | who stands where, how a fighter enters, acts, takes a blow and goes down; the camera's shots |
| `trainers.js` | the two trainers: throwing cards in, calling moves, wincing, speaking |
| `fx.js` | the effects' pools, one attack for each discipline, statuses, support, knock-outs |
| `opening.js` | what comes before a battle: the two sides against each other while it loads, and the names in the intro |
| `deck.js` | the commands: your three cards, the ability, four moves, the towers, the kit, a move's weight, and the result |
| `glyphs.js` | an icon of its own for every move, ability and tower shot, drawn in code |
| `hud.js`, `duel.css` | plates, line, callouts, numbers, log, the trainer and arena pickers, and three panels: a fighter's record, what beats what, picking a team |
| `previews/` | a still of every move, ability and tower shot, behind its button and in the record (`scripts/duel/previews.mjs` takes them; run it after a move or a stadium changes) |
| `cast.js`, `../lib/duel.ts` | the cards, trainers and icons, one cached file for every language (`/battle/cast.js`); a page swaps in its language's card prints, again when the language changes |
| `words.js` | the page's lines in its language (`src/i18n/<locale>/ui.json` `duel`), the shared battle table's, and move and trait names translated as they are printed |
| the `site:language` listener in `main.js` | another language in place (`docs/i18n.md`): the plates, the deck, the log, the result and the card faces are written again; the field and the turn carry on. A log line is given to `tell` or `H.log` as a function, so it can be |
| `../pages/battle/face/[id].webp.ts` | each card's face, cut from its share image |
| `../components/BattleFrame.astro`, `BattleModes.astro`, `../battle/header.css` | what the two battle pages share: the document, the site's own header over it (`Header.astro`, `battle="duel"` or `"classic"`), the switch between the three battles, and the battle's part of the header's styles |
| `clock.js` | the scene clock everything runs on, so speed, hurry and hit-stop reach all of it |

Keys: 1 to 4 a move, 5 the ability, X speed, N sound, S switch, G guard, K kit, A auto, I and O the two records, ? what beats what, T pick a team, M the
arenas, R the last turn again (at the end, the whole battle), L the log, F full screen, Space to hurry.

## Abilities

Each card but Princeton TD has one ability (`scripts/lib/abilities.mjs`, [how they work](battle.md)). It is the engine's fifth
move, `E.ABILITY`. The deck shows it as a foil bar across the top of the moves, with the card's own cutout standing out of its
edge (`/battle/pop/<id>.webp`): a shadow while it charges for one turn, then lit, then grey once used. A press while it charges
reads it. When it is used, a band with the cutout and the ability's name crosses the field (`hud.js` `cutin`), and the strike is the
card's own scene, keyed by the ability's id in its file in `moves/cast/`. The header's Pause and reduced motion show the name alone.

Princeton TD has towers there instead: seven, each at levels 1, 2, 3 and two last ones, 4a and 4b. A tower is another model of the
same fighter (`forms` in `models/cast/princeton-td.js`, `actors.js` `morph`) with its own shots in `moves/cast/princeton-td.js`.

## Small screens

Under 900 px wide or 520 px high the page behaves differently, not only smaller:

- The header keeps the site's places and one key. That key opens the switch, the trainer and the battle's other keys as a sheet, with their names.
- A plate is a name and a bar. A move's note is off screen until a finger holds the move (300 ms); lifting then plays nothing.
- Upright, the camera stands behind your side (`actors.js` `upright`, `gfx.js` `UPRIGHT`), so the fighters stand one above the
  other and stay large. The deck gives its place back to the field while a turn plays (`main.js` `room`).
- On its side, commands sit in the left corner and moves in the right, one for each thumb.
- On the narrowest screens the switch is three icons, sooner in the languages with longer words.

A page can be asked for: `?mode=mat|arena&team=a,b,c&rival=a,b,c&seed=1&trainer=<id>`.

## The fighters

`model(id, energy, { form, level })` gives `{ root, u, size, tick(t, a), dispose }`. A model faces +z with its feet on y 0 and moves its own
parts from `a = { charge, strike, hurt, go }`, each 0 to 1 (`go` is travel). `actors.js` moves the whole of it. The
uniforms `uFlash`, `uTint`, `uGone` whiten, tint and dissolve any model. Sizes are evened out in `models/index.js`
(`PRESENCE`). A fighter is a character, standing or in the air, never on a slab or a plinth, and holds what it carries. Each looks straight at the other for the whole battle, and each trainer stands behind its fighter on the same
line. Yours is seen from behind, so a back is made as carefully as a front; it turns to the camera only when it has won.

## The places

A stadium has stands with a crowd, one landmark behind the rival and something always moving. `mood.cheer` (0 to 1, set by
a blow) drives the crowd, the boards and the flashes. The crowd is pixel art in the trainers' style: twelve people, each from
three sides in eight poses, dressed in the place's colours. They breathe, clap, wave and jump in steps, a wave goes round now and
then, and half of them are yours: a blow to their fighter makes them gasp, one to the other side lifts them (`crowd.js`, `gasp`). Keep a place's bloom threshold above 1: under it a white screen
washes out.

Each has an environment of its own: its weather, its air, a floor that answers a blow (`hit(at, k)`, called by `fx.js`) and one slow
event every 25 to 45 seconds (`event()`). All of it is only for the eye. Nobody but the two trainers stands inside the walls, and
nothing in the background moves faster than it would. A paused page or reduced motion keeps the air still and has no events.

`Mat.js` is a playmat on a table with both teams' real cards on it. The fighters stand on the cards in play, each
card's edge is its health in light, and one that is out is turned over (`sync`). It frames its own shots, from above.

## The moves

`moves/cast/<fighter>.js` has one function for each of the fighter's moves, keyed by the engine's move id. Each shows
the feature it is named for, working: a screen stands in the world and runs it, then what it made hits the foe. `x`
gives a move its screens, props, camera and pools, and `x.hit(i, n)` lands blow `i` of `n` at the instant it is seen.

- A move that is missing or throws plays its discipline's attack, and one that runs too long is cut, so a battle never
  waits on a move.
- Screens are pooled and props are taken away when a move ends, so graphics memory stays flat.
- A shader is registered by the file (`export const shaders`) and compiled for the composer's buffer before the first
  turn (`gfx.js`, `compile`). Compiled for the page's own buffer, its first use held the page 400 to 900 ms.
- A texture in a material's options must not be written into the material's key: it was being encoded as a PNG.

## The effects

One attack for each discipline stands behind the moves. Every blow adds the same things in the discipline's colour
(`land`): flare, shell, ring, dust, light, the camera's push, a tear in the picture and a hit-stop, all scaled by the
share of health it took.

- One sprite draw holds light and matter (`add` 0 to 1): light alone vanishes against a bright sky.
- Clamp the base of every `pow()` in a shader. A base a hair under zero is NaN, and the bloom spreads one NaN pixel over
  the whole frame: the stage went black at a blow.

## The HUD

Your plate bottom left, the rival's top right, the commands bottom right. The panel has one size (`--sp --mv --act` in `duel.css`)
and nothing in it moves: the kit, the towers and a weight open in the moves' own box, and choosing another of your cards shows its
moves there with the switch under them. What is aimed at is explained above the panel's top edge. Aiming a move with a mouse or the
keyboard shows on the rival's bar what it should take (`E.expectedDamage`). Keys: 1 to 4, S switch, G guard, K kit,
A auto, Escape back, Space or a held press to hurry. On a tall screen the field takes the deck's place while a turn plays.

## Speed

- A turn is about 5.5 seconds at 1x (median, two attacks), a move 1.5 to 2.5. The first action starts with the press.
- The page is printed dark, with the title's bolt and the loading bar standing. The two sides come in from the edges once their
  pictures can be drawn, half a second in, and the field is built behind them (`opening.js`, `card`). A card lights up when its fighter is built, and the bar is what is done of what there is.
- The first battle of a visit has the whole intro, about seven seconds: the arena, each trainer, each lead bursting out of its card.
  A press hurries it, and later battles have only the leads.
- Every file the six fighters, their moves and the place need is asked for at once when the hand is dealt. The page names the
  chunks its code imports (`scripts/minify-dist.mjs`, `namesImports`), so they do not wait for one another.
- Nothing is drawn while a field is built (`gfx.js`, `hold`). The first picture of a new thing builds its programs one after
  another and holds the page; `compile` builds them side by side. `drawn` waits for real pictures, not for a length of time.
- Only the dev server asks each program whether it built (`checkShaderErrors`): the asking waits for it.
- All six fighters are built, compiled and drawn once under the ground while the page loads (`warm`). Built during the first turn, the bench held frames up to 683 ms. What moves are made of is drawn the same way
  (`moves/kit.js`, `prime`).
- The browser takes about a quarter of a second to open its audio output, so `audio.js` opens it while the battle loads,
  once the title is up.
- A fighter is seen from the first frame it is out of its card. A column of light used to hide it for over a second; keep what is
  drawn over it hard-edged and under a tenth of a second.
- A floor reads its noise and its cracks from two small pictures made at load (`gfx.js` `NOISE_READ`, `land.js` `vor`), and a
  spectator is two triangles. Worked out for every pixel, the floor alone was half of each frame.
- `pace.js` learns whether the screen shows 60 or 120 pictures a second. When a fast screen's beat is missed it draws a little
  softer, then every second picture at full sharpness, so motion stays even. It never climbs back in the middle of a battle.
- Measure with nothing else on the GPU: another browser, or a build, shows up as hitches of 100 to 600 ms.

## Checked, 2026-12-21

In headless Chrome on this Mac's GPU, against the dev server:

- All 104 moves from both sides at 1280x760 (the rival's as misses), then at phone size and with reduced motion: none
  throws, hangs or leaves anything in the scene.
- Whole battles, one at a time, that between them field all 26 fighters: arena and Mat at 1440x900, both at 390x844 with
  touch, one with reduced motion. 60 frames a second, 17 ms at the 99th percentile, 33 ms
  at worst. Three of the eight first caught a few longer frames (up to 333 ms) while other programs ran, and were clean
  when played again.
- Changing between the arena and the Mat four times in a battle: the match goes on and graphics memory stays flat.
- Every discipline's blow in every place, looking for a frame that goes black: none.

## Checked, 2026-12-23

redline, Shirushi, Aurematica, Lootbox Simulator and HackPrinceton have their own models and moves, against a build
served on this Mac:

- Their 20 moves from both sides at 1280x760 (the rival's as misses), then at phone size and with reduced motion: none
  throws, hangs or leaves anything in the scene. Each was looked at frame by
  frame from the player's side and at six moments from the rival's.
- A big prop stands before the fighter in the opening shot and steps aside (`parts.js`, `aside`) when the shot closes on
  the foe; left where it was it filled the picture and hid the blow.
- Lights near a pale prop stay under 20: at 40 and over the vault, the portal and the café burnt out white.

## Checked, 2026-12-30

Ashsong, Emberfold, Entropic and Fieldwork have their own models and moves, so every card on the wall fights in 3D.

- Their 16 moves from both sides, at phone size, and with reduced motion and a miss: none throws or hangs. Each was looked at
  frame by frame. The four played a whole battle to its end at 60 frames a second, 17 ms at the 99th percentile.
- A fighter's place (`pose.position`) is given in the field's directions and `actors.js` takes its turn off. Before this a dash
  ended beside the foe and a blow threw a fighter sideways.
- Page changes, filmed at 1280 and 390: home to the battle and back, the arena, the Mat and Classic, and the back button.

## Checked, 2026-12-31

All 35 fighters were modelled again and each has its special move; the eight arenas were rebuilt. Against a build served on this Mac,
with other programs keeping it busy:

- Every move, special move and tower shot from the rival's side, as a miss, at phone size and with reduced motion: none throws,
  hangs, loses its last blow or leaves anything in the scene. Each special was looked at frame by frame from the player's side.
- Nine whole battles that between them field all 35 cards, two at phone size and two with reduced motion: no error, 60 frames
  a second, 17 ms at the 99th percentile.
- A fighter builds in 14 to 64 ms, under 65,000 triangles and 35 draws. The battle is ready about a second after the page is opened.
- Page changes at 1280 and 390: home, the arena, the Mat, Classic and back, with the battle carried along.
- Seven battles in a row in WebKit at iPhone 15 Pro size: 60 frames a second, the page at 361 to 407 MB with no growth, graphics
  525 MB at the peak. Before `once.js` and the sound kits were let go it grew to 501 MB.
- The graphics context lost and restored in the middle of a battle: it comes back on the same turn.

## Checked, 2026-12-31, the crowd and the opening

Milliseconds for one frame, graphics chip included, at 1512 by 870 on a 2x screen (M3 Pro), the best of the passes, since other
programs were running. A 120 Hz screen allows 8.3.

| | Interface | Data | Infra | Agent | Shader | Game | Type | Mat |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Before | 8.6 | 11.6 | 11.5 | 14.0 | 13.5 | 8.5 | 9.2 | 13.7 |
| After | 8.2 | 8.2 | 8.1 | 7.9 | 9.1 | 7.9 | 8.1 | 8.1 |

The finish (the glow and the grade) is 3.3 to 3.6 of it in every place. Smaller pixels for the glow and no reloading between its
passes were tried, and changed nothing that could be measured.

## Not done

- A real phone. Sound has not been judged by ear.

The earlier column game from 12-19 is kept at `/duel/columns` (`src/duel/columns/`) for reference.
