# Sound

The kit is r4/sound's: ElevenLabs effects and music, mastered there, shipped here as Opus (`.webm`) with AAC (`.m4a`)
for older Safari. `public/sound` holds only what the two page manifests name. The ElevenLabs key, the raw takes, the
ledger and the generation receipts stay in the rounds and never come here; the sync scans for key shapes.

## Policy

- Sound answers the visitor's own actions: a press, a hover, a tilt, a flip, adding or removing a card, tearing a pack,
  and the battle they start.
- Before the first gesture a page fetches only the player, its manifest and the few cues its first press plays, which
  it decodes at idle on an `OfflineAudioContext` (no audio device starts; init `warm`, a sync transform on
  `sound.js`), so that press sounds in its own frame (Kevin, 12-10: "make every single operation ... 100x faster").
  The player unlocks audio on that gesture. The battle asks for nothing warm.
- The kit makes its one `AudioContext` at the visitor's first press. From 11-05 to 12-03 the wall also made a silent
  one at idle and closed it, because a browser's first context once waited 4.7 s on its audio service inside the first
  press on a busy machine. On the perf harness (12-03) it cost the wall 90 to 150 ms of blocking time on the phone
  profile and saved WebKit's first sound about 20 ms, so it went (Kevin, 12-03; docs/performance.md, "Round 2").
- Under `prefers-reduced-motion` sound defaults to off. A saved choice (`localStorage['kevin-liu-studio:sound']`)
  always wins and syncs across tabs. The header's speaker button toggles it. A page that comes back from the back-forward cache reads it again.
- The wall's room theme (`mus.gallery`, -19.5 dB) starts on the first press with sound on: a tap, a mouse press, or
  Enter or Space on a control. Load, scroll, hover, Tab and arrow keys never start it, and a press made before the
  boot runs waits for the next one. Opening the battle fades it out and unloads its audio (Kevin, 2026-11-29: "restore
  the wall music after first tap").

## Where it is wired

- Home: `/sound/boot.gallery.js` sets `globalThis.Sound` and binds `#sound`. It loads after the first screen (Kevin,
  2026-11-28): `Home.astro` adds it at idle once the page has loaded, or at the visitor's first press or key if that
  comes sooner. A press before it runs makes no sound; the key still flips and saves the choice, which the player reads
  when it starts.
  `gallery.js` and `rituals.js` carry the hooks from r4/sound `INTEGRATION.md` section 2, applied by the sync as
  anchored patches. Each call goes through `globalThis.Sound?.`, so a page whose sound fails behaves as before.
- A card page (`/cards/<id>`, in every language): the header's speaker key is there too, and a press on the card
  plays `card.lift` and that card's `sig.<id>.lift`. At idle once the page has loaded, the page's inline script
  (`src/views/Card.astro`) imports the player by its content address with `manifest.gallery.json` and the card's own
  `sig:<id>` group, decodes `card.lift`, `sig.<id>.lift` and `ui.sound.on` warm, and sets `globalThis.Sound` as the
  home page does. A press before that idle boots it at once. It does not use `bindToggle`, which would load the gallery's whole
  kit. In the Machine view the card is not shown, so only the key works.
- Battle: round 5 (r4/play 42ff51c7, `SPEC.md` section 10) wires INTEGRATION.md section 3 in `shared/battle.js`: a
  dynamic import of `/sound/sound.js` with `manifest.battle.json`, the rail's speaker key (N) bound to the same saved
  choice, and every board moment and scene cue on the stage's own clock. It fetches the player and the manifest at load
  (`resumeAtLoad`) and the sounds at the first gesture on the page, or at load where the browser already lets the page
  play. A sync transform keeps that promise: `sound.js`'s `unlock()` treated a cue played before any gesture as one and
  fetched every wanted group, about 240 files and 2.3 MB, while every such cue was dropped. A second transform makes a cue asked for while the context is not yet unlocked return without fetching its file (the deal and the leads' entrances fetched 10 files with no gesture).
- Site transforms on `sound.js` (docs/sync.md): the battle's speaker key answers with `bt.ui.toggle`; the player's own timers keep real time under the battle's clock; a manifest that fails to load is asked for again on the next gesture.
