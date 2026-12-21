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

## The fighters (`tools/duel-depth`, `src/duel/fighters/`)

Each card's character is a lit solid, not a picture. Kevin, 12-20: "we have to do better than using the existing
assets. start from what we have already as a base", and chose depth reliefs built on this Mac over paid image-to-3D
models. `tools/duel-depth/depth.mjs` reads each cut-out (the card room's, else the broadcast's) through Depth Anything
V2 Small (Apache-2.0, ONNX, about a second a card) and writes a 320 px depth map with the solid silhouette in alpha:
the model's depth inside the figure, blended with a swell toward its middle so flat marks read round, falling to
nothing at the edge. A mostly see-through figure (Katagami's letter) keeps all it shows; a panel (Turboslide's slide)
takes mostly the swell, since the model reads its picture as hills. The tool keeps its own install
(`cd tools/duel-depth && npm install && node depth.mjs [id ...]`), so the site's install never pulls the model's runtime.

The stage builds the solid in the browser from that map: a relief for the front, a shallower greyed mirror for the
back, a rim in the card's deep colour between them, all painted with the cut-out. Every card gets the same area (a slim
tower is not dwarfed by a tank). A fighter can flash, lunge, rear, be knocked back, dodge, hop or slump, and a
knock-out burns it away from the inside in its own colour.

## The stage (`stage.js`, `duel.css`)

One WebGL scene (three.js), one context. The rival lead's world (its wide picture, softened) stands on a curved screen
behind a floor painted as a court in that picture's colour, with fog and a haze between. A key light casts real
shadows, a sky light takes the field's colours, each fighter has a rim light in its card's colour, and a blow lights
the target in the attacker's. Glow (bloom) runs on desktop only. On a touch screen the pixel ratio is capped at 1.5,
textures at 1024 px and the shadow map at 1024. The scene is drawn only while it is on screen and the tab is in
front. The camera is a position and a target tweened on the scene clock: the opening flies in from the far world, each
lead is thrown onto its platform as its printed card and rises in a column of light, and a blow is seen from where the
target's face shows.

## A turn (`main.js`, `clock.js`)

The engine's events for the turn play as one sequence. A move: caption, the card's own sound, the camera pushes in, the
attacker gathers its discipline's light, the move crosses, a hit-stop holds every spark in the air, the target flashes
and is knocked back, the number, the health drains behind a ghost bar. Misses fly past a sidestep. Everything runs on
one scene clock: Speed (1, 1.5, 2) and holding the stage or Space (three times faster) reach what is already playing.

## The effects (`fx.js`)

Kevin, 12-20, picked "Better effects next". They were drawings on a 2D canvas over the stage; they are now in the scene,
so they pass behind and in front of the fighters, light them, and leave pieces on the floor with shadows. Four pooled
parts: sprites (one instanced draw from a sheet painted at load), solids that tumble and bounce, Interface's window
panes, and shader shapes (floor rings, shock spheres, the beam). No image files.

| Discipline | Gathers | Travels | Lands |
| --- | --- | --- | --- |
| Infra | blocks rack up overhead | the rack is thrown in a high arc | blocks break off and bounce |
| Agent | light drawn in | orbs that each curve their own way | sparkles |
| Data | light drawn in | a double helix of bits | bits fall |
| Game | light drawn in | a charge that leaves its own shape behind | a star and bright cubes |
| Shader | an orb and a flare | a beam with three strands wound round it | a rainbow ring |
| Type | letters circle the caster | letters in a fan | letters fall |
| Interface | light drawn in | windows thrown like cards, then a click | shards |

A status stays on its fighter while it lasts (embers, bubbles, Zs, sparks, and a pulse of its colour from the feet up).
Support moves wind the discipline's sign up round the caster, stats raise or sink chevrons, healing sends up plus signs,
a knock-out lifts off as embers, a win drops paper. Critical and heavy hits tear the picture outward for a moment
(desktop only, a pass that is off otherwise). `prime()` draws one of everything out of sight during loading, and
`warm()` builds the bench while the first command is chosen, so no turn waits for a shader or a fighter. Reduced motion
keeps a third of the pieces and drops the flash, the tear, the shake and the dust.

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
- Phone memory (`pnpm phone-gate`), paint capture and the perf harness have not been run on it, nor has a real
  phone: full battles were played in headless Chrome on this Mac's GPU at 1440x900 and at 390x844 with touch (60 frames
  a second, its cap; the worst frame 50 ms at the desktop size and 83 ms at the phone size).
- A fighter's back is its front mirrored and greyed; the shots keep the camera on the front half.

The earlier column game from 12-19 is kept at `/duel/columns` (`src/duel/columns/`) for reference.

## Sources read

- Subset Games on Into the Breach: every attack is shown so a loss feels earned.
  https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-
- Kotaku's review of it: announced attacks and no chance to miss make the answer the game.
  https://kotaku.com/into-the-breach-the-kotaku-review-1823365331
- Game Developer on Marvel Snap: both sides act at once over three places, six rounds, three to four minutes.
  https://www.gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns
