# Sound

The kit is r4/sound's: ElevenLabs effects and music, mastered there, shipped here as Opus (`.webm`) with AAC (`.m4a`)
for older Safari. `public/sound` holds only what the two page manifests name. The ElevenLabs key, the raw takes, the
ledger and the generation receipts stay in the rounds and never come here; the sync scans for key shapes.

## Policy

- Sound answers the visitor's own actions: a press, a hover, a tilt, a flip, adding or removing a card, tearing a pack,
  and the battle they start.
- Nothing but the player and its manifest is fetched before the first gesture. The player unlocks audio on that gesture.
- When sound is enabled and the page is visible, browsers with `AudioContext.setSinkId` can prepare one suspended
  context without opening the audio device synchronously. The player connects the default output asynchronously
  and reuses that context on input. Other browsers keep their gesture unlock. If routing fails, the player closes
  the unusable context and falls back to the normal constructor. The patch lives in `scripts/phone-memory.mjs`.
- Under `prefers-reduced-motion` sound defaults to off. A saved choice (`localStorage['kevin-liu-studio:sound']`)
  always wins and syncs across tabs. The header's speaker button toggles it. A page that comes back from the back-forward cache reads it again.
- The wall's room theme (`mus.gallery`, -19.5 dB) starts on the first press with sound on: a tap, a mouse press, or
  Enter or Space on a control. Load, scroll, hover, Tab and arrow keys never start it. Opening the battle fades it
  out and unloads its audio (Kevin, 2026-11-29: "restore
  the wall music after first tap").

## Where it is wired

- Human and Machine use two short mono MP3s in `src/audio/`. The switch, degaussing and discharge sounds
  were made with Sound, trimmed, layered with a quiet pitch sweep and mastered together. Both start with
  the mechanical contact at 8 ms. The power-up lasts 310 ms and the power-down 240 ms, including decay.
  `src/scripts/mode-switch.js` loads `mode-audio.js` with both samples on pointer entry or focus while
  sound is enabled. Only an explicit change plays a cue. It uses the existing audio context when running
  and an inline audio element otherwise, so the switch needs no second audio context or card kit.
  Changing direction, muting, hiding the tab or leaving cuts the previous cue short. A sample arriving
  more than 140 ms late is dropped. The gallery patch in `scripts/phone-memory.mjs` removes the old
  `ui.mode` and excludes the shortcut buttons from generic taps. Test with `node scripts/mode-sound.js
  <base-url> chromium` and repeat with `webkit`.

- Home: `/sound/boot.gallery.js` sets `globalThis.Sound` and binds `#sound`. It loads after the first screen (Kevin,
  2026-11-28): `Home.astro` adds it at idle once the page has loaded, or at the visitor's first press or key if that
  comes sooner. During loading the header's speaker key still saves the preference. The boot forwards the latest
  trusted input and allows the press cue to play within its original 250 ms window.
  `gallery.js` and `rituals.js` carry the hooks from r4/sound `INTEGRATION.md` section 2, applied by the sync as
  anchored patches. Each call goes through `globalThis.Sound?.`, so a page whose sound fails behaves as before.
- Reordering on the wall (`src/scripts/reorder.js`) mixes `card.tilt` and `pack.fly` as neighbours move aside.
  A 100 ms cooldown keeps rapid changes of slot quiet. Both layers pan slightly toward the destination.
  When a drag or Shift+Arrow changes the order, the peaks of `card.flip` and `ui.tap` line up as the card lands.
  The snap plays after 115 ms or immediately with motion off. Cancelling or returning to the same slot skips it.
  Touch drags use the same timing for a 7 ms vibration per slot and an 18 ms bump at landing. These work with
  sound muted. Pausing motion or requesting reduced motion disables both. On a first drag the browser may only
  allow vibration on release, so missed ticks are discarded.
- A card page (`/cards/<id>`, in every language): the header's speaker key is there too, and a press on the card
  plays `card.lift` and that card's `sig.<id>.lift`. Nothing under `/sound/` is fetched before the visitor's first
  press of the card (or of the key, turning sound on): the page's inline script (`src/views/Card.astro`) then
  imports the player by its content address with `manifest.gallery.json` and the card's own `sig:<id>` group, and
  sets `globalThis.Sound` as the home page does. It does not use `bindToggle`, which would load the gallery's whole
  kit. In Machine view the card is hidden. The speaker key and view switch still work.
- The current Mat and Arena use `src/battle/audio.js` to import the player at entry. The manifest, effects and
  selected music wait for input. The speaker key shares the gallery's saved preference.
- The older round 5 (r4/play 42ff51c7, `SPEC.md` section 10) wires INTEGRATION.md section 3 in `shared/battle.js`: a
  dynamic import of `/sound/sound.js` with `manifest.battle.json`, the rail's speaker key (N) bound to the same saved
  choice, and every board moment and scene cue on the stage's own clock. It fetches the player and the manifest at load
  (`resumeAtLoad`) and the sounds at the first gesture on the page, or at load where the browser already lets the page
  play. A sync transform keeps that promise: `sound.js`'s `unlock()` treated a cue played before any gesture as one and
  fetched every wanted group, about 240 files and 2.3 MB, while every such cue was dropped. A second transform makes a cue asked for while the context is not yet unlocked return without fetching its file (the deal and the leads' entrances fetched 10 files with no gesture).
- Site transforms on `sound.js` (docs/sync.md): the battle's speaker key answers with `bt.ui.toggle`; the player's own timers keep real time under the battle's clock; a manifest that fails to load is asked for again on the next gesture.
