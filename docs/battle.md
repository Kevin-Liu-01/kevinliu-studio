# Battle

`/battle` opens Mat. `/battle/arena` opens Arena. Both routes use `src/components/BattlePage.astro` and the same browser client under `src/battle/`. The gallery can send a team of three to either route. Leave returns the two teams and seed to the gallery. The experimental `/duel` route has its own [notes](duel.md).

## Playing

Mat lays the two leads and four reserves on a star chart. Arena puts both teams and their trainers on one of six painted floors. Choose the other view at any time with the header buttons or **M**. Health, the turn, team order and match history stay with the match.

- Hover or focus a move for its forecast. The striped portion of the opponent's health bar shows the upper end of damage from an ordinary hit against the current target. A guard, critical hit, switch or earlier action can change it.
- Click the move name, press **1–4**, or drag the move onto the field to play. Drag back over the controls or press **Escape** during the drag to cancel.
- Tap the move emblem or use **Shift + 1–4** for details. Arena shows the move with the current pair of fighters. Tap that preview to replay it. Mat shows a film where available. These previews never consume a turn. A move with an adjustable weight opens its control before casting.
- Use the pause icon to stop ambient motion and shorten turns. The site shares this preference between the gallery and the battle. Reduced motion also suppresses automatic previews.
- Select a fighter or health bar to inspect it. Select a reserve on your side to open the switch choices. The turn label explains who goes first.
- **G** guards, **S** switches, **K** opens the kit, and **A** toggles automatic play. Princeton TD also has a control for building and upgrading towers.
- **X** cycles speed, **N** toggles sound, **L** opens the log and **R** replays the last turn. Tap the field or press **Space** to skip playback. At the end, watch the whole battle, rematch or draw another rival.

## Links and rules

For example, open [a tower match](/battle/arena#team=princeton-td,katagami,bday-land&rival=jarhead,elo,cotfly&seed=30&map=observatory). The fragment can include `team`, `rival`, `seed`, `mode`, `map`, `leaders`, `log`, `v`, `forms` and `resume`. A log with `resume=1` continues play. A completed match opens as a replay. Invalid hand or replay data produces a warning and a playable fallback.

The gallery and the battle engine currently assign different costs to several cards. Both starter teams must fit both budgets so the gallery can restore the hand on Leave. A custom link can still specify a battle-legal team that exceeds the gallery's budget. The gallery applies its own rules on return.

`engine.js` adapts the synced kit and rules. The version recorded in a replay selects the engine that produced it. Forecasts use its damage calculation without advancing the random sequence. `main.js` submits actions and records the resulting commands. `scene.js` groups engine events for playback, so skipping or replaying has no effect on outcomes.

## Rendering and checks

- `hud.js` keeps existing fighter nodes while their identities stay the same. `aim.js` reads geometry at pickup and coalesces pointer movement into one draw per frame. CSS steps the Arena's idle poses without a JavaScript frame loop.
- `battle.css` and the local SVGs draw the chart, cards and seals. `arena.css` uses the gallery's colors and controls. Arena requests the selected floor, two active sprite sheets, one eight-frame idle strip for each reserve and the two trainers. A portrait phone gets the center crop of the floor.
- `scripts/arena/actors.js` builds articulated models with the offline renderer in `pixel.js`. Run `node scripts/arena/bake.js` to regenerate the 32 pairs of WebP sheets, the idle strips, the firing and contact points and the phone floors. An optional list of model IDs limits sheet regeneration. Each sheet has eight rows of eight 160 × 128 pixel frames. The player uses the rear view, and the rival faces the camera. Select a reserve on the field to open the switch or inspection panel. The seven Princeton TD towers each have a sheet, with the current level displayed on the field.
- In Arena, the two reserves wait behind each trainer. On a switch, `exchange.js` measures the active mark and the chosen reserve's feet. `travel.js` sends the pair along separate paths and keeps the third teammate in place. Runners stride, vehicles reverse, and airborne fighters lift clear of their shadows. A defeated fighter stays down during a replacement.
- `node scripts/arena/bake.js --travel` regenerates just the advancing, returning and turning strips. Each direction gets 24 frames. They load on demand for an exchange or a close attack. Slow connections keep the existing idle art until the next sheet loads. Reduced motion goes straight to the new formation.
- `sprites.js` maps combat events to fighter and trainer poses. `motion.js` shares frame ranges and timing between the renderer and the game. Each gesture starts on the displayed cell and returns through neutral before idle restarts. `attacks.js` maps project and move IDs to choreography. `particles.js` draws the current move at up to 30 updates per second (up to 60 during projectile flight and melee strikes) on a temporary canvas capped at 720 × 460 pixels. Skip and view changes cancel the drawing and release the canvas. The same code draws the preview.
- `ranged.js` plans shots from the loaded sprite’s joints. `node scripts/arena/bake.js --contacts` projects the firing points and barrel angles for each view and records sixteen points on each defender’s outline in `launches.json`. When adding a ranged attack, register its emitter with `port` inside the drawing joint. Use `main` for the usual source or the effect path for an alternate. Repeat a key to alternate sources. Each rolled hit gets a flight group. The sprite holds through the last launch, the canvas triggers recoil on each arrival, and the final contact applies the combined result.
- `attacks.js` classifies dashes, slams, races and selected move IDs as melee. `melee.js` plans the approach, each strike and the return for both the field and the move preview. It uses the active fighters' foot positions and the visible edges of the idle and extended poses in `contacts.json`. Regenerate those marks with `node scripts/arena/bake.js --contacts`. Misses trigger a dodge before the swing. Recoil scales with damage, and a change in playback speed applies on the next action.
- Run `node --test scripts/arena.test.mjs` to check move coverage, frame bounds, idle and travel handoffs, switch paths, reserve order and floor sizes. For a mobile check, verify that pause stops the idle poses, a preview leaves the URL unchanged, the field is clear after Skip and rotating the phone preserves the match.
- The synced client and engine files come through `pnpm sync`. `scripts/battle-page.test.mjs` checks compatibility with the upstream page. The site owns the rendered battle shell.
- Run `node --test scripts/battle-client.test.mjs` for art coverage, forecasts, turn order, tower state, invalid links and replay compatibility. Run `pnpm build` for the site checks. For browser verification, test the gallery round trip, a view change mid-turn, dragging and canceling, a saved link, an automatic finish and a replay. Include a small phone and reduced motion.
