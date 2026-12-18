# Battle

One engine, two stages, one page: `src/components/BattlePage.astro`, served at `/battle` and `/battle/arena`. Arena is
the default on both; Mat is one press away and the address keeps the choice (`&mode=mat`). The engine is deterministic:
teams, a seed and the commands always replay the same battle.

- Address: `#team=a,b,c&rival=x,y,z&seed=N&v=2&mode=arena|mat`, with `&log=...&resume=1` while a battle runs (a reload
  picks it up where it was) and `&log=...` alone to watch a finished battle as a replay. A link from another engine
  (`v=`) or with `forms=1` plays the same teams from the start and says so.
- The home page's Play button opens it with the dock's teams. Leave returns to `/` with `#you=` so the dock keeps them.

## The 12-18 redesign (branch battle/arena-redesign)

Kevin, 12-18: the battle was "too slow and looks terrible". The page no longer prints r4/play's synced
`vendor/battle/mat/index.html` (`src/lib/battle.ts` stays for its test and the sync's notes, but no page imports it).
It is a small client of its own in `src/battle/`, bundled by Astro:

| File | Does |
| --- | --- |
| `engine.js` | Takes the engine from the shipped kit at run time (`/battle/vendor/broadcast/kit.js` sets `globalThis.bcKit`; `showdown.engine` + `showdown.Match`). Never bundled: the engine carries every card's record, and `scripts/rules.mjs` lets those ship only in the synced files. Checked to play the same battles as `vendor/battle/vendor/engine.js` over 8 seeds. |
| `scene.js` | One Canvas2D stage. Arena: a floodlit stadium bowl with crowd lights, sweeping lights, a perspective floor and glowing platforms. Mat: a playmat on a table with the seven-discipline ring, each fighter a hologram rising over its own card (scan lines and a sweep band cut to the figure's silhouette). One clock on scene time (speed x hurry), hit-stop, camera (wide, focus, shake by trauma squared, idle drift), particles, beams, flashes, letterbox. |
| `fx.js` | Enter, recall, faint; a travel and an impact for each of the seven disciplines (Infra hex blocks, Agent homing orbs, Data bit stream, Game pixel stars, Shader prism beam, Type glyphs, Interface windows and a cursor); damage numbers, stat arrows, heals, statuses, guard shell, confetti. |
| `hud.js` | Name plates with a delayed "ghost" HP bar, typewriter messages, the command dock (four moves with discipline, power, accuracy, PP and a Strong/Weak/Self tag; Guard, Switch, Kit, Auto), switch and kit sheets, the result card (MVP, stats, rematch, new rival, replay link). |
| `audio.js` | The site's player (`/sound/sound.js`, battle slice). Nothing is fetched before the visitor's first press; the player catches that press and starts the theme the battle asked for. |
| `main.js` | Address, dealing, the turn loop, turning each batch of engine events into beats, keys (1-4, G/S/K/A, Esc, M mode, X speed, L log, N sound; hold Space, or press and hold the stage, to hurry). |

The figures are the round's pre-rendered models (`/battle/media/figures/<id>/{front,rear}`); nothing from the franchise
the cards are inspired by.

Speed: x1, x2, x3 (saved in `kevin-liu-studio:battle-speed`), and holding Space runs the scene 3.5 times faster on top.
A playable battle is 17 requests and about 290 KB (production build, 2026-12-18); sound (about 1.5 MB) follows the
first press.

Research it follows (12-18): hit-stop of 60-120 ms and a white hit flash of 50-100 ms, screen shake scaled by trauma
squared, a delayed HP bar so a hit reads twice, speed settings and a hurry key (the most common complaint about turn
battles is slow animation), a gentle idle camera rather than a restless one, and menus that put a move's numbers and
matchup on the button.

Branch A (`design/redesign-a-1211`) could not be merged here: it pins its own card build (`81a2b3775`), main pins the
12-17 release (`cb8ec1663`), and the two need a merge in the rounds and a `pnpm sync`. The attempt is kept on the local
branch `battle/redesign-a-merge`. Branch B (`perf/battle-boot`) pins an older battle (`c5c7a994`); its boot ideas
apply to the old page, which this one replaces.

The sections below describe the page before the redesign.

## Round 5 (shipped with the release after 11-08)

Round 5 (r4/play at 42ff51c7, r4/play `SPEC.md`) prints the wall's own card (`shared/excard.js` hands `markup.js`'s
card to the kit; plain on phones, framed on desktop, as on the wall), adds one clock with a 1x, 1.5x and 2x speed
setting (`shared/pace.js`, X), the HUD (`shared/hud.js`: plates, the log rail, multiplier call-outs, tooltips with each
move's preview loop from `/battle/previews/`), and sound: `shared/battle.js` imports `/sound/sound.js` and plays r4/sound's
battle slice, following the stage's clock (`SPEC.md` section 10). The rail's speaker key (N) is the site's sound
setting (`kevin-liu-studio:sound`). The roster is still the engine's 18 cards (`vendor/battle/vendor/engine.js`). A card page's Moves list shows the same previews, for each move the battle fields under the card's own name (`previewOf` in `src/lib/cards.ts`; 60 of the 72 moves on the 18 fielded cards on 2026-11-10).

## Open work (written 2026-11-05, corrected 2026-11-10)

- The battle holds 18 of the 26 cards. The eight added on 11-01 have staged scenes in
  `r3/battle/broadcast/scenes/next/`; registering them (adopting `roster/battle-roster.json`, moving the scenes up,
  rebuilding the engine and kit) waits on a kit rebuild from r3/battle. The run that was writing r3/battle
  (battle-r4b) was retired on 2026-11-08 with its work left in place there, so that work has to be accepted or set
  aside first (rounds `r4/play/REQUESTS.md`, "battle-r4b, left in place").
- Since round 5 the board prints the wall's own card (above). The Broadcast kit's cutscenes still carry the round-3
  card sprite and art masks (`public/battle/vendor/cards/`); the same kit rebuild replaces them.
- Claude of Tanks' five new move videos (`r4/stage/cot2/footage`) go into r3/battle's media-moves with the same merge.
- The gallery's dock only offers teams the battle holds (`<meta name="battle-roster">`), so Play never opens a battle
  with a card it cannot field.
