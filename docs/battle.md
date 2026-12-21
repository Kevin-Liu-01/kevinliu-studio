# Battle

`/battle` opens Mat. `/battle/arena` opens Arena. Both routes use `src/components/BattlePage.astro` and the same browser client under `src/battle/`. The gallery can send a team of three to either route. Leave returns the two teams and seed to the gallery. The experimental `/duel` route has its own [notes](duel.md).

## Playing

Mat lays the two leads and four reserves on a star chart. Arena puts the leads and trainers on one of six painted floors. Choose the other view at any time with the header buttons or **M**. Health, the turn, team order and match history stay with the match.

- Hover or focus a move for its forecast. The striped portion of the opponent's health bar shows the upper end of damage from an ordinary hit against the current target. A guard, critical hit, switch or earlier action can change it.
- Click the move name, press **1–4**, or drag the move onto the field to play. Drag back over the controls or press **Escape** during the drag to cancel.
- Tap the move emblem or use **Shift + 1–4** for specifics and a film where available. A move with an adjustable weight opens its control before casting.
- Select a fighter or health bar to inspect it. Select a reserve on your side to open the switch choices. The turn label explains who goes first.
- **G** guards, **S** switches, **K** opens the kit, and **A** toggles automatic play. Princeton TD also has a control for building and upgrading towers.
- **X** cycles speed, **N** toggles sound, **L** opens the log and **R** replays the last turn. Tap the field or press **Space** to skip playback. At the end, watch the whole battle, rematch or draw another rival.

## Links and rules

For example, open [a tower match](/battle/arena#team=princeton-td,katagami,bday-land&rival=jarhead,elo,cotfly&seed=30&map=observatory). The fragment can include `team`, `rival`, `seed`, `mode`, `map`, `leaders`, `log`, `v`, `forms` and `resume`. A log with `resume=1` continues play. A completed match opens as a replay. Invalid hand or replay data produces a warning and a playable fallback.

The gallery and the battle engine currently assign different costs to several cards. Both starter teams must fit both budgets so the gallery can restore the hand on Leave. A custom link can still specify a battle-legal team that exceeds the gallery's budget. The gallery applies its own rules on return.

`engine.js` adapts the synced kit and rules. The version recorded in a replay selects the engine that produced it. Forecasts use its damage calculation without advancing the random sequence. `main.js` submits actions and records the resulting commands. `scene.js` groups engine events for playback, so skipping or replaying has no effect on outcomes.

## Rendering and checks

- `hud.js` keeps existing fighter nodes while their identities stay the same. `aim.js` reads geometry at pickup and coalesces pointer movement into one draw per frame. The stage has no idle frame loop.
- `battle.css` and the local SVGs draw the chart, cards and seals. Arena requests the selected floor and two trainers. The figure path for Princeton TD uses tower form and level. Move videos load on inspection. The sound player shares the site's sound preference.
- The synced client and engine files come through `pnpm sync`. `scripts/battle-page.test.mjs` checks compatibility with the upstream page. The site owns the rendered battle shell.
- Run `node --test scripts/battle-client.test.mjs` for art coverage, forecasts, turn order, tower state, invalid links and replay compatibility. Run `pnpm build` for the site checks. For browser verification, test the gallery round trip, a view change mid-turn, dragging and canceling, a saved link, an automatic finish and a replay. Include a small phone and reduced motion.
