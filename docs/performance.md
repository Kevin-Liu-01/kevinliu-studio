# Performance and first paint

The bar (Kevin, 2026-11-05, from `less-is-more-web` section 7): the first paint is static and complete, no navigation
waits on a fetch, every image and island has its space before it arrives, the face is preloaded with a metric-matched
fallback, motion uses only `transform` and `opacity`, canvases and loops cost nothing idle or off screen, and CLS is
0.01 or less. How each part is held, and how to check it.

## What holds it

| Part | Where | What it does |
| --- | --- | --- |
| The face | `public/fonts/katagami-round-site.woff2`, `src/layouts/Base.astro` | One 33 KiB subset of Katagami Round (every character the site prints), preloaded first on every page, named by content address (`?v=`) and cached for a year. `font-display: block`, to keep card titles stable while the face loads (`markup.js` ADV). The fallback is Arial cut to its width and line (106.9% up to weight 600, Arial Bold at 102% above), so a page that ever paints before it lands keeps every line where it was. No page inlines a face; the guard fails on one. |
| Content addresses | `src/lib/assets.ts`, `vercel.json` | Every stylesheet and script a page names (`/ex/`, `/sound/`, `/battle/`) and every face under `/fonts/` carries `?v=<hash>` and is `immutable` for a year; so are the frame and effect drawings under `/ex/borders/` and `/ex/fx/`, whose `?v=` the rounds write as the file's own sha-256. A face or drawing asked for without `?v=`, the `design/` drawings (their `?v=` is another file's hash), every plain picture address and the files the rounds' own scripts load revalidate or keep a day. The build hashes public/'s bytes, then `scripts/minify-dist.mjs` minifies the code and renames every year-kept stylesheet and script in every page by the minified bytes it serves (`readdress`), so a new esbuild or minify option also changes the address. The guard fails on an unversioned `/ex/` or `/fonts/` reference, on a face or drawing whose `?v=` is not its hash, on a year-kept stylesheet or script whose `?v=` is not the served file's hash, and on one named by anything but a page; `scripts/cache-rules.test.mjs` reads the rules in `vercel.json`; the smoke test checks the headers. |
| The wall's first paint | `src/views/Home.astro`, `src/styles/home.css` | The wall paints immediately. It loads the first 14 cards on desktop and the first two on touch, giving the first poster priority. Distant cards keep their size with `content-visibility`. The deck and pack fetch their background posters within a screen of the viewport. |
| Card borders | `src/lib/rims.ts`, `src/pages/frames/`, `Base.astro` | A cacheable stylesheet carries a small copy of all the border strips for the first paint. A single card page embeds just its own. Each project loads one full sheet at native image priority and replaces its strips together after decode. If it fails, the first print stays in place. The wall’s CSS budget includes the 16 KB preview (52.9 KB measured, 54 KB cap). At 390px and 3× the first five sheets total 93 KB, down from the shared 613 KB file. `scripts/bake-rule.test.mjs` checks the addresses, the first two eager images and the first five sheets’ size. |
| Pack landing | `src/scripts/pack.js`, `src/scripts/wells.js`, `scripts/phone-memory.mjs` | Only empty slots display a plus. A flying card stays solid until its portrait replaces it in the same paint, even on a skipped deal. Run `node scripts/card-arrivals.js <base-url> chromium` and repeat with `webkit` to check the landing, an interrupted deal, a cold load and a scrolled return from battle. |
| Team removal and Undo | `src/scripts/returns.js`, `scripts/phone-memory.mjs`, `scripts/card-returns.js` | Each action publishes the final slot order once. Browser animations move the existing portraits and their painted logos. Undo retraces an unfinished flight from its current position. A later Undo uses the card’s current gallery position. Offscreen trips cross the corresponding edge without scrolling the page. |
| Scrolling the wall | `src/scripts/wall.js`, `src/styles/home.css` | Each pocket keeps its size while the browser skips offscreen layout and painting. A wheel gesture defers hover until `scrollend`, with a timer fallback. The final card under the pointer lifts. Clicks, focus and touch remain immediate. |
| Playing a move on a card page or in the lens | `src/scripts/move-stage.js`, `lens-moves.js`, `move-preview.js` | The battle renderer and two fighters load at the first move asked for. One plays at a time, and it stops when it leaves the screen, the lens closes, the card changes, the tab hides or motion is paused. |
| Wall canvases | `scripts/lib/gallery-memory.mjs`, `scripts/phone-memory.mjs` | A resting wall shows the printed posters. A hover or drag can claim one live surface. Moving to a second card releases the previous surface synchronously. A drop, opening the lens, hiding the tab or leaving the page also releases it. The lens and pack manage separate surfaces. |
| Card motion | `scripts/lib/lens-memory.mjs`, `src/styles/home.css` | Tilt the print as one piece. Its art, glow and foreground share the same transform. The sleeve sits below them, with the selection seal above. A resting touch card gives its hidden back no layout box. |
| Touch deals | `src/scripts/pack.js`, `src/battle/prints` | Only dealt cards request Mat prints. The tear uses the packet's original clock. Browser animations handle the flips, sweep and flight to each well. Normal completion and skip release the same nodes and animations. The three-card animation runs for 1.65 to 1.81 seconds after a tap, including the rival. |
| Poster sizes | `scripts/sync.mjs`, `src/lib/cards.ts` | The wall prints each poster and front-effects poster with its half beside it (`srcset`, the rounds' `posters/posters.json`), so a card drawn under 252 px wide at 1x fetches the half; a card page prints the whole poster (`ladder: false`). |
| Key states | `src/components/Header.astro` | The Human and Machine switch, sound and pause keys take the state their scripts give them after load as the header parses, so no icon flips on screen. |
| View Transitions | `Base.astro`, `BattleFrame.astro`, `frame.css` | The header is one named element and holds still on every page change. The battle rises over the page it was opened from and drops away on the way back, with transform and opacity on two snapshots. From one battle to another the old field fades over the new one. The 3D battle's title is part of the printed page, so it is what rises, and its field is built behind it ([duel.md](duel.md), Speed). On return, the wall waits for Play to parse and restores the saved offset before taking the new snapshot. Browsers without cross-document transitions navigate directly. Reduced motion and Pause skip this animation. Travelling card transitions remain limited to fine pointers. |
| Prefetch | `Header.astro`, `views/Card.astro` | The header's links and the card pager (`data-prefetch-later`) prefetch their page when in view, so the next HTML is in hand when the visitor clicks, but only once this page has loaded, at idle: Astro's own viewport strategy started as its module ran, and on the throttled phone a card page's poster landed about 0.2 s later for it (2026-11-26). |
| The first press | `public/sound/sound.js`, `docs/sound.md` | The sound kit makes its one `AudioContext` at the visitor's first press. The wall's idle warm-up context (11-05 to 12-03) cost about 90 to 150 ms of blocking time on the phone profile and saved WebKit's first sound about 20 ms, so it went (Kevin, 12-03; "Round 2" below). |
| Gallery records | `scripts/lib/gallery-memory.mjs` | A four-entry cache holds recently parsed detail templates. Hover, keyboard focus and lens navigation warm individual records at idle. A change to a translation or star count can invalidate a single entry. The gallery only prepares a battle after Play receives user intent. |
| The signature | `src/components/Signature.astro`, `src/lib/pen.ts` | The tab icon starts whole, undraws the kl mark in its stroke order, redraws it and holds: the original SVG `<link>` whose `href` changes every 90 ms only while the ink moves (0.3 ms a frame at most, about 8 ms of script in 10 s, measured 2026-11-18), the whole mark in a hidden tab, nothing under Pause or reduced motion. It starts at idle after load on fine pointers and skips frames during scroll and press activity. The header's mark undraws and redraws in one seamless loop while the mouse or keyboard focus is on it, and is whole again in the frame after it leaves (the loop is cancelled; until 12-10 it finished its pass, up to 1.6 s), with Web Animations on the mask's dash offsets; its mask is built on the first hover, so pages carry no extra markup. Chrome never shows a sizeless PNG next to `favicon.svg` and the 32 px `.ico`, so the frames are SVG. Safari keeps the static icon. |
| Battle keys | `scripts/sync.mjs` transforms | A key's raise and colour change at once; only its press moves. |
| Minified round code | `scripts/minify-dist.mjs` (in `pnpm build`) | Every script and stylesheet under `dist/` except `_astro` is rewritten with whitespace and syntax minified and every name kept (`scripts/minify-dist.test.mjs`); `public/` keeps the rounds' bytes. On the wire: round scripts 953 to 755 KB, round stylesheets 103 to 57 KB, the wall's render-blocking CSS 57 to 26 KB (2026-11-26). |
| The battle's board pictures | `scripts/sync.mjs` transform on `kit.js` | A board card prints with `sizes` (0.53 of the width standing, 0.37 of the height lying down, the widest a board card is drawn), so `markup.js` takes the smallest subject cut at least as wide as its device pixels. Scene cards print the full cut as before. |
| A phone's memory | `scripts/phone-memory.mjs`, `index.astro`, `site.css`, `Release.astro` | On a touch screen the shared WebGL canvas stops at 2048 and the density at 1.5, an off-screen card gives its canvases back, the next pack is cut at the press, wall pictures stay lazy, a card more than a screen away paints no filters, and the wall and the battle give back their GPU memory and pictures when they leave. See Memory below. |

## Checking it

Numbers come from a Vercel preview, never this Mac's local server (its load average sits in the hundreds). Paint
recordings come from local runs, where only the order and count of paints are meaningful.

1. `vercel deploy` from a clean `git archive` of the commit (so `dist/` and caches are not uploaded), without `--prod`.
2. `VERCEL_OIDC_TOKEN="$(vercel project token kevinliu-studio --scope kl01s-projects)" node scripts/smoke.mjs <url>`.
3. Metrics: agent-browser with the header `x-vercel-trusted-oidc-idp-token` (the same token), a `PerformanceObserver`
   init script for LCP, layout shifts and event timing, and `performance.getEntriesByType('resource')` for bytes. A
   fresh browser per page and width (1440 x 900, and `set device "iPhone 14"`), three runs, the median.
4. Paint timelines: `pnpm build`, serve `dist/` locally, drive agent-browser, and record with
   `node scripts/paint-capture.mjs "$(agent-browser get cdp-url)" <dir> <stop-file>`. Turn the frames into a video with
   the ffmpeg line in that script's header, then run the `ui-recording-timeline` skill (rauchg/skills) on it. Look at
   the sheets: the living grounds' 1 to 3% shimmer after the wall is complete is ambient, not a paint.

### The perf harness (scripts/perf)

Local measurements of one build, for comparing two builds on this Mac; never part of `pnpm build`, never against
www. Run each under the load gate, one at a time, and stop the server when done.

- `node scripts/perf/serve.mjs dist <port> --h2 [--rtt=150 --kbps=1600]` serves `dist/` with clean addresses and
  Brotli over HTTP/2; `--rtt=150 --kbps=1600` is Lighthouse's slow 4G (one shared downlink, two more RTTs per new
  connection). Each run first asks `/__reset`, which cuts the last run's streams so they never share the next run's
  downlink.
- `PLAYWRIGHT_CORE=<dir> node scripts/perf/load.mjs <base> <route...> [--profile=iphone|desktop] [--engine=webkit]
  [--runs=3] [--out=a.jsonl]`: cold loads in a fresh context each, FCP, LCP, load, TBT, CLS, bytes and, on a
  `/battle` route, `live` (the move buttons answer). `iphone` is Playwright's iPhone 15 Pro (393 x 852 at 3x, touch)
  with Chromium at 4x CPU; `desktop` is 1440 x 900 at 2x with a fine pointer.
- `node scripts/perf/interact.mjs <base> [--profile=] [--reps=5] [--only=pack,lift,lens,move,duel]`: INP (Event Timing)
  for Open Pack, a card lifted (a 450 ms touch hold and a drag, or a mouse drag), the lens opened, and the first
  move in Classic (`move`) and in the 3D battle (`duel`), with the long animation frames
  in the 2.5 s after each press (blocking time and the scripts that ran), frames over 34 ms, and the time to visible feedback. It prints p75 per interaction. WebKit has neither Event Timing nor
  long-animation-frame entries, so there INP falls back to event time to the next frame and lift is skipped.
- `node scripts/perf/compare.mjs a.jsonl b.jsonl [--tol=0.10]`: route medians side by side; exit 1 past the tolerance.
  Two runs of one build agree before a difference between two builds means anything: on 2026-12-03 two passes of three
  cold runs (iPhone profile, slow 4G; the wall, a card page and the Mat) agreed within 8.1% on FCP, LCP and `live`.
- `PERF_CHANNEL=chrome` measures in the installed Chrome instead of Playwright's Chromium.
- Both measuring scripts refuse to run (exit 3) when WebGL reports a software renderer: headless Chromium falls back
  to SwiftShader without `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`, and its readback made the wall look
  like 12 s of blocking time against 0.24 s on the GPU.

## 2026-11-05 round

Previews: before `kevinliu-studio-ompzcprnp` (main 9c6dcba), after `kevinliu-studio-bdtg9om9u` (eaaa07e), both
measured in the same window, three runs each, the median (CLS the worst). This Mac's load average ran from 7 to over
300 during the runs, so LCP and INP carry its noise; bytes, CLS and paint counts do not.

| Page | Width | LCP ms | CLS | INP ms (first-press script ms) | JS KB | Font KB | HTML KB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 1440 | 5,988 → 4,904 | 0 → 0 | 664 (630) → 136 (5) | 200 → 200 | 85.0 → 27.2 | 62.4 → 38.9 |
| `/` | 390 | 4,108 → 3,668 | 0 → 0 | 1,572 (1,531) → 488 (6) | 200 → 200 | 85.0 → 27.2 | 62.4 → 38.9 |
| `/about` | 1440 | 752 → 1,216 | 0 → 0 | 32 → 40 | 3 → 3 | 44.2 → 27.2 | 12.3 → 12.8 |
| `/about` | 390 | 1,648 → 1,232 | 0 → 0 | 32 → 24 | 3 → 3 | 44.2 → 27.2 | 12.3 → 12.8 |
| `/cards/turboslide` | 1440 | 3,096 → 912 | 0 → 0 | 32 → 32 | 3 → 3 | 85.0 → 27.2 | 38.6 → 14.0 |
| `/cards/turboslide` | 390 | 2,468 → 1,576 | 0 → 0 | 24 → 24 | 3 → 3 | 85.0 → 27.2 | 38.6 → 14.0 |
| `/battle` | 1440 | 3,896 → 1,920 | 0 → 0 | 64 → 0 | 470 → 474 | 28.8 → 28.8 | 3.4 → 3.6 |
| `/battle` | 390 | 2,252 → 1,300 | 0 → 0 | 136 → 0 | 470 → 474 | 28.8 → 28.8 | 3.4 → 3.6 |
| `/battle/arena` | 1440 | 3,988 → 1,624 | 0 → 0 | 72 → 0 | 490 → 493 | 53.2 → 53.2 | 3.5 → 3.6 |
| `/battle/arena` | 390 | 4,036 → 3,476 | 0 → 0 | 0 → 40 | 490 → 493 | 53.2 → 53.2 | 3.5 → 3.6 |

Font KB counts the inline base64 face the room pages carried. HTML is the compressed transfer. Every card's images
still load on `/` (about 2.9 MB at 1440, 5 MB at 390 at DPR 3); the change is their order: the first screen first,
the rest once the page has loaded. A second visit fetches no stylesheet, script or face again (immutable by content
address), where before each revalidated. `/about` at 1440 and the battle numbers move with the machine's load; the
battle's pages are unchanged apart from cached script addresses. The raw runs are in the session notes folder
(`perf/before.jsonl`, `perf/after.jsonl`).

Paints from first paint to visually complete, and pops among them (local paint timelines; the battle's own
choreography, which this site only hosts, is listed but was not changed):

| Recording | 1440 before | 1440 after | 390 before | 390 after |
| --- | --- | --- | --- | --- |
| Cold load of `/` | 6 paints, 5 pops | 1, 0 | 1, 0 | 1, 0 |
| `/` → `/about` → `/cards/turboslide` → `/` | 5, 4 | 3, 0 | 4, 3 | 4, 1 (a 440 ms dark hold at load ~450) |
| Lens open and close | 6, 0 (840 ms frozen) | 5, 0 | 5, 1 | 6, 1 |
| `/` → `/battle` (Mat) | 7, 2 | not changed | 16, 5 | 22, 4 |
| Cold `/battle/arena` | 8, 2 | not changed | 17, 5 | 20, 3 |

Pops removed, with their causes:

1. The wall painted in six waves over 640 ms: card frames and text on flat colour, then posters, subjects, logos and
   front effects card by card. 131 eager images competed for the line. Now the first screen loads first and the page
   holds until it decodes.
2. Returning to `/` from a card crossfaded through a pale, then almost white frame (200 ms): `rituals.css` declares
   `@view-transition { navigation: auto }` and was loaded on card pages too.
3. Battle, About and the view switch jumped about 90 px on every navigation between `/` and any other page: only `/`
   rendered the sound and pause keys.
4. The sound key flipped from muted to on when the sound kit booted; the pause key and the Human and Machine switch
   could do the same.
5. A header-only shell painted 120 ms before the wall on return to `/` (from the first version of the hold, which hid
   only the wall).

Interaction: the first press on a card spent 5.5 s (on this Mac under load) inside the sound kit's first
`AudioContext`, whose constructor waits on the browser's audio service starting. A CPU profile of the same press
after the change: pointerdown 48 ms in all, 7 ms of script. At 390 (DPR 3) the remaining 600 to 800 ms is
presentation delay on this Mac's GPU, with the main thread idle; Speed Insights after shipping is the real number.

### The battle's pops and their causes (2026-11-10)

The four things the battle still did against "nothing pops", each with its cause in the round's code (r4/play; line
numbers are the site copies'). One is fixed here; three are requests to the play lane (plan 023 and its result in
the audit's `plans/results/`). Evidence: paint captures and a frame-by-frame reading of the page, before and after,
kept in `~/k7-rescue/improve-audit/lane-c/023/`. Local numbers show order only; a Vercel preview is needed for times.

1. **The Arena's pads faded out at the reveal. Fixed by a sync transform.** On a deal the Arena created its pads
   visible (`battle/arena/board.js:221`), laid the board out, and only then marked them hidden (`drawSides`, `:792`),
   so the page was revealed with both pads on an empty floor, they faded to nothing over 0.2 s (`arena.css:110-111`)
   and came back with each side's first card. Before: the first Arena frame shows both pads, the next frames none,
   then the player's again with its card. After: the first Arena frame has no pad, and each pad arrives once, with
   its card. The pads start hidden only on a deal: creating them hidden always was tried and made a switch from Mat
   to Arena fade them in, which the shipped pair does not (the first Arena frame after the switch has both pads, as
   before). The flags are created and marked in the same order but were never seen on a visible page before their
   card, so they are left alone.
2. **The interface hides and returns around every shot, not around the turn.** `battle/shared/battle.js:507` sets
   `data-scene` at each shot's start and `:547` removes it at each shot's end; the rail and console fade out under it
   (`mat.css:202`, `arena.css:251`) and back in after 0.25 s without it (`mat.css:56`), and the plates, the log and
   the turn tab flip `visibility` after 0.12 s (`battle/shared/hud.css:366`, `:427`). In the opening, between the two
   leads' entrances, the rail and console went from opacity 0 back to 1, stood for about 0.7 s and dropped to 0
   again. Left to the round: hide for the batch, not for each shot.
3. **The first paint waits on about a megabyte of blocking scripts, then on the whole boot.** Twelve classic scripts
   stand before the page's module (`vendor/battle/mat/index.html:96-107`, 1,064 KB uncompressed, `kit.js` 627 KB of
   it, holding all 18 battle cards' scenes for a hand that uses six), `battle.js:53` registers every scene at module
   top level, and `html[data-boot] #app { visibility: hidden }` (`battle/shared/battle.css:58`) hides the page, the
   static rail included, until a start has laid the board out. Locally the Arena's first frame came 2.3 s after the
   navigation, after one black frame; the Mat's came at 1.4 s with the board already in it. Left to the round: a kit
   per card, and a boot gate that lets the rail paint first.
4. **The font gate was not what held the page.** `html[data-fonts] body { visibility: hidden }`
   (`vendor/battle/mat/index.html:15`, 2 s cap) lifts when the 28.8 KB preloaded face arrives: 190 ms on the Arena
   against a first contentful paint at 2328 ms (kit.js at 236 ms), and 102 ms against 1160 ms on the Mat (kit.js at
   148 ms). It can only add blank time when the face arrives after the scripts and the boot.

Not looked at by this spike, as recorded before: the Arena's team rail shows flat squares before the card art; at
390 the move list slides up over the active cards. The lens's Escape drops its action bar a frame before the
dissolve (`gallery.js`).

## Memory (phones)

Kevin, 2026-11-06: "it crashes on mobile a lot". Safari kills a tab whose WebContent or GPU process passes its limit
(and shows "A problem repeatedly occurred"), and fails canvases past its canvas budget. Production (0d8fb9d) was
measured on three phone profiles and fixed on `fix/mobile-memory`.

The budget, per phone profile: canvas backing 64 MB or less, one WebGL context for the grounds (the battle has two),
nothing rastered ahead of a press, WebContent under 500 MB at its peak, and no growth across a three-minute soak
beyond the page mix.

What held the memory, measured in WebKit at iPhone 14 (390 x 844 at 3x):

| Cause | Held | Fix |
| --- | --- | --- |
| The grounds' shared WebGL canvas grew to 4096 x 4096 to print all 26 cards' first frames at once | 128 MB (two buffers) | 2048 on a touch screen or a small-memory device; a frame that does not fit copies out and reuses it (ground.js already did). Density 1.5 there. |
| Every card's ground and front-effects canvases kept their backing store while scrolled away | 55 MB | A held print's canvas is 0 x 0 until the frame that draws it; a print is held as it leaves the screen |
| The 3D battle's painted pictures kept their canvases after upload, and Safari was slow to collect them | 34 to 81 MB, growing | `src/duel/once.js` gives a canvas back once the chip has it. A lost context reloads the page, which takes the battle up from its address |
| Each new hand of the 3D battle loaded six cards' sounds and dropped none | about 7 MB a battle | `audio.js`, `cards`, unloads the last battle's kits |
| A device-size filter buffer for every painted card (the cracks' glow covers the whole card) | about 190 MB of WebContent | A wall card more than a screen away paints no filters (`data-far`, `site.css`) |
| The next pack's three 3D card copies and packet, rastered on the stage at opacity 0.001, plus their well cards | GPU layers | Cut at the press on a touch screen, as under reduced motion |
| The battle prerendered behind the wall as soon as both teams exist (Chromium), and its opening cast built at idle | Pixel 7 profile, the wall with teams in the address, median of 3: renderers 179 to 171 MB (largest 155 to 147), GPU 535 to 430 MB (measured on a Mac at load average 340+, so noisy) | No prerender and no cast ahead of a press on a touch screen or a small-memory device (`scripts/phone-memory.mjs`) |
| All 26 cards' pictures fetched and decoded at idle | about 30 MB decoded before any scroll | Stay lazy on a touch screen |
| The battle's media preload kept a detached `<video preload="auto">` per clip | a decoder per clip until a collection | Drops its source once its first frame loads |
| Safari's back-forward cache keeps the wall and the battle alive behind the page in view | the whole page | On a touch screen they lose their WebGL contexts and drop canvases, clips and pictures as they enter it; a return loads them again, and the wall writes the dock's team into its address first so the reload keeps it (`node scripts/check-release.mjs dist/index.html`) |
| The battle's stage kept every card's cutscene world (a WebGL2 canvas each) once linked | a context per card with a world, up to 12 across a visit | On a touch screen or a small-memory device only the world going out and the one coming in are kept |
| The battle's media warm-up kept every fetched clip and picture as a Blob | the bytes of every warmed file, up to 111 MB of scene media | The Blob is dropped once it arrives |
| The cards' live prints drew behind the result and under the Log | a frame loop with nothing to show | They pause there |

### The phone wall's layers (2026-11-30)

Kevin, 2026-11-30, iPhone 15 Pro, iOS 27, Google app: the preview and production both crashed, and cards "keep flashing
in and out as i scroll". The simulator's 209 to 233 MB did not show it: it backs IOSurfaces on the host and counts them
as 0 bytes. WebKit's own Inspector LayerTree did (Playwright WebKit, iPhone 15 Pro at 3x, two scrolls end to end):

| Cause | Held | Fix (touch screens only) |
| --- | --- | --- |
| Each wall card's ground canvas was a compositing layer (ground.js layered, G1, 11-29), so WebKit composited everything painted over it in the card: glass, rim, shards, cracks, panels | 141 to 202 layers, 425 MB median and 895 MB peak of layer backing (about 300 MB a card in view); 17 layers and 39 to 46 MB without | A wall card is its poster: no ground surface, so no canvas (`scripts/phone-memory.mjs`, gallery.js). The lens, the pack and the stage keep their own live prints |
| The face is laid out at zoom 2 and drawn at scale 0.5 for a fine pointer's tilt, so every layer inside it rastered at four times a phone's pixels | 49 MB for one card's glass layer | The 2x face only under `(pointer: fine)` (rituals.css) |
| The pictures' 0.24 s arrival fade (card loading states, 11-29): an opacity transition is composited while it runs, and everything over it too | 261 layers and 168 MB just after a jump | No fade on a touch screen, as under reduced motion (`site.css`) |
| Filters on near cards (cracks, symbols, a cost 4 card's colour), switched on and off as each card crossed FAR's margin | a filter buffer per near card, and churn at the margin | No filter on any wall card on a touch screen (`site.css`) |

After: 17 layers at every reading, none in a wall card, 24.9 to 55.2 MB (the page's root tiles 13.8 to 34.5, the deck and
pack tiles up to 23.4, everything else 11.0 to 11.1), the same on both passes; WebKit phone scroll 54 to 59 fps. The
desktop is unchanged (WebKit card shots equal, Chromium within its run-to-run noise), and so are the battle (byte
identical) and the lens opened on a card's page (pixel identical; opened from the wall, a subject's edges differ by up
to 0.09% of pixels over 24 levels, from the wall's 1x decode). On a phone the wall's energy is its still poster, its
cards lose their glow and a cost 4 card's colour step, and without the 2x face `text-wrap: pretty` settles near-ties
otherwise: 7 of the 26 cards' 182 text blocks at 393 px break one word earlier (Turboslide, Prototemplate, bday.land and
Princeton TD's descriptions; Agent Pets', Relay's and Kevin Wiki's trait text), each still two lines. The text and its
box measure the same to four decimals; greedy wrapping would move 104 blocks, so it stays a known difference. Gates: `scripts/phone-wall.test.mjs` in every build, and before a release `PLAYWRIGHT_CORE=... pnpm phone-gate <served build>`,
which runs `scripts/memory/layers.mjs` (the layers, `pnpm phone-layers` alone) and then `scripts/memory/footprint.mjs`
(the WebContent process, `pnpm phone-footprint` alone; "The worker's claim (2026-12-04)" below). Not yet confirmed on Kevin's phone.

The lifted card (2026-11-30, after the release): a touch hold lifts a wall card to drag it to the dock. Even with the
posters-only wall a lift held 56 layers and 188 MB (the desktop tilt's streak and gloss layers and the body's 3D
context, none of which draws anything on a touch drag), and every drop left 25 layers and 24 MB on the card, for good:
the gloss kept a `translate3d` at opacity 0. Now a lift prints the card live from a pool of one (gallery.js through
`scripts/phone-memory.mjs`: made at the lift, removed once the card is home, its canvases released whole), the tilt's
layers are off on a touch screen and the live print paints into the card's own layer (`site.css`). Ten lifts and drops:
held 47 layers (the wall's 17 and the card's 30) and 76.8 MB; after each drop 17 layers and no live surface, the
tenth as the first. `pnpm phone-gate` runs those ten lifts.


### How it was measured

`scripts/memory/soak.mjs` (Playwright: WebKit for the iPhone profiles, Chromium on the Metal GPU for Pixel 7) serves
the same two builds (production's bytes, and this branch) and, per profile, scrolls and navigates every page for at
least three minutes: the wall (scrolled through, a card's lens opened and closed), two card pages, About, the Mat and
Arena battles (two presses each), two Back steps and the 404, sampling every 2 s. Process numbers are macOS
`phys_footprint`, the number iOS counts; canvas, WebGL, picture and video numbers come from an init script
(`scripts/memory/probe.js`). Run WebKit profiles one at a time. This Mac's load average sat between 110 and 155, so
times are slow; memory is not timing.

Desktop WebKit keeps more in its caches and surface pools than a phone, so the absolute process numbers are high for
an iPhone and the before and after difference is what counts. Canvas, WebGL and picture numbers are exact.

### Results

Three-minute soaks, before (production, 0d8fb9d) and after (this branch). Peaks over the whole soak; home medians over
every sample on the wall. No profile crashed in either build.

| Profile | WebContent or renderer peak | GPU process peak | Wall median, WebContent | Wall median, GPU | Canvas peak | Pictures decoded on the wall, peak |
| --- | --- | --- | --- | --- | --- | --- |
| iPhone 14, WebKit, 390 x 844 at 3x | 739 → 471 MB | 1,208 → 882 MB | 577 → 362 MB | 931 → 538 MB | 187 → 43 MB | 116 → 86 MB |
| iPhone SE, WebKit, 375 x 667 at 2x | 379 → 386 MB | 829 → 622 MB | 266 → 284 MB | 667 → 428 MB | 186 → 41 MB | 114 → 82 MB |
| Pixel 7, Chromium (Metal), 412 x 915 at 2.625x | 505 → 405 MB | 1,064 → 970 MB | 158 → 142 MB | 558 → 436 MB | 188 → 43 MB | 117 → 86 MB |

The shared WebGL canvas: 4096 x 4096 (128 MB with its two buffers) → 2048 x 2048 (32 MB) on every phone profile; live
card canvases on the wall: 52 → the 2 to 6 on screen. The before iPhone SE soak covered five pages in one loop (no
404); the after soak covered all six in two, so its WebContent peak is the Arena's, not the wall's. On the Pixel 7
each soak took about 15 minutes to reach every page on this loaded Mac; its first and last minutes show no growth
(renderer 155 → 127 MB before, 138 → 98 MB after).

Settled, the wall scrolled halfway and still for 3 s, iPhone 14, medians of 2 to 3 runs: GPU process 820 to 540 MB,
WebContent 345 to 180 MB.

On the iPhone 14 the wall's WebContent rose with every visit before (368, then 550 to 640, then 540 to 680 MB) and
rises more slowly after (130 to 180, then 430 to 470 just after the Arena, then 335 to 395 MB). Desktop WebKit keeps
that memory as cache while nothing asks for it back, in both builds. In an 820 s same-run soak (2026-11-07) the wall
rose 307 → 864 MB on the fix and 538 → 1,272 MB before; WebKit's low-memory warning
(`notifyutil -p org.WebKit.lowMemory`, the kind iOS sends before killing a tab) dropped both to about 60 to 120 MB
within 5 s. So a rising soak on desktop WebKit is not a leak by itself: send the warning and see what stays. The Arena itself holds about
400 MB of WebContent and two WebGL contexts (the battle round's board and broadcast kit); that is the next place to
look, in r4/play.


2026-11-09, the battle on a phone (plan 009). Before and after, one 150 s Auto battle (`?auto=1`, seed 30, three against
three), Chromium with Playwright's iPhone 14 descriptor (touch, mobile; `(pointer: coarse)` true): world canvases on the
stage 3 → 2, phase `result` in both. The soak's WebKit iPhone 14 profile (`/battle`, `/battle/arena` at rest, no battle
played, so the cap and the Blobs are not exercised): live GL contexts 2 → 2 on both pages; WebContent 231 → 213 MB and
203 → 229 MB; GPU process 686 → 903 MB and 599 → 731 MB. Those last four moved with the load of this Mac (load average
above 400, other builds running) and are not a result of the change. The pause check (Chromium, same descriptor): the
prints were running at rest (`paused` false), `paused` true with the Log open and false after it closed. The Blob
saving was not measured separately.

### The Machine view (2026-11-07)

The Machine view keeps the page laid out and shows each region's machine form in its box (docs/architecture.md). It
holds its cost down by loading nothing a card would: in Machine mode the wall's cards are `display: none` (a hidden
card kept its layout box, so its lazy pictures loaded as the wall scrolled) and the pack's fan paints no posters (its
hidden backgrounds fetched them, and the wall's lazy posters completed from that cache). iPhone 14, same run, two
rounds against the view it replaced: pictures 48.5 MB both, canvas equal or lower, WebContent 64 and 68 against 52 and
56 MB on the wall (the old view hid the whole page). Human mode is unchanged.

The terminal (2026-11-08) adds Katagami Mono, 21.7 KB, fetched at idle after a Human page has loaded (cached a year,
like the site face), and each card's art as text: home HTML 43.5 to 50.6 KB gzip, a card page 15.1 to 16.6, About
14.0 to 15.2. The art is built from the cards' own pictures at build, so no picture is decoded for it.

Measured again on 2026-11-10 (`gzip -9 -c dist/<page>.html | wc -c`, after the framed templates, round 5 and the
language key): home HTML 55,500 bytes gzip (341,792 raw), a card page (`cards/turboslide`) 17,239,
About 15,882.
### Decoded audio across hands (2026-11-10)

Method: Playwright Chromium with the iPhone 14 descriptor (coarse pointer true), three Auto hands at double speed with New Rival after each result, reading the player's own `Sound.stats().pcm` (decoded bytes). Before (build of `7245c52`; every New Rival hand kept its three new rival cards' kits for the rest of the visit):

| Moment | One-shots MB | Music MB | Total MB |
| --- | --- | --- | --- |
| hand 1, kit loaded | 26.2 | 0 | 26.2 |
| hand 1, result | 26.2 | 0 | 26.2 |
| hand 2, kit loaded | 32.5 | 28.5 | 60.9 |
| hand 2, result | 32.5 | 2.3 | 34.8 |
| hand 3, kit loaded | 39.3 | 28.5 | 67.7 |
| hand 3, result | 39.3 | 1.8 | 41.1 |

After (a new hand unloads the card kits it does not hold; the same three hands were dealt):

| Moment | One-shots MB | Music MB | Total MB |
| --- | --- | --- | --- |
| hand 1, kit loaded | 26.2 | 0 | 26.2 |
| hand 1, result | 26.2 | 0 | 26.2 |
| hand 2, kit loaded | 27.1 | 28.5 | 55.6 |
| hand 2, result | 27.1 | 2.0 | 29.1 |
| hand 3, kit loaded | 27.6 | 28.5 | 56.1 |
| hand 3, result | 27.6 | 1.8 | 29.4 |

`d` (one-shots at hand 3 loaded minus hand 1 loaded) was 13.1 MB before and is 1.4 MB after; at the third hand the page holds 11.7 MB less decoded audio (39.3 to 27.6). A group unloaded and loaded again through the player's own face gave its bytes back and took them again (`card:katagami`: 27.6, 26.1 after unload, 27.6 after load). An emulated phone on a loaded Mac is not a real phone: the decoded sizes are exact, the process totals on an iPhone were not measured. Themes are still decoded whole on every iPhone (28.5 MB while a hand plays), because the player's low-memory path tests `navigator.deviceMemory`, which Safari does not have; that is Kevin's decision.

## 2026-11-13 round

The speed and usability audit: `docs/speed-usability-2026-11-13.md` (measurements, fixes, what is left). The 12-10 site chrome speed pass: `docs/speed-2026-12-10.md`.

## 2026-11-26 round

Kevin asked for the site to be "much more performant" without losing the cards, the battle, the sound or the Claude
of Tanks hero. Branch `perf/fast-site`, from main fc3f955. Field numbers were not readable: the Speed Insights query
API (`vercel metrics vercel.speed_insights.*`) needs the paid Speed Insights Plus add-on. Everything below is lab.

How it was measured: Playwright Chromium with a real GPU, the throttled phone of 11-13 (412 x 823 at 1.75x, touch, 4x
CPU, 1.6 Mbps, 150 ms RTT) and 1440 x 900 at 1x; the gesture-required autoplay policy, and the battle's sound files
blocked until a press (Playwright counts a navigation as a user activation, so the battle's `resumeAtLoad` would
otherwise fetch about 200 sound files before the reveal, which a cold phone visit never does). Production first, then
the base build and this branch served from `dist/` over HTTP/2 (a self-signed local server; HTTP/1.1 misstates how a
low-priority prefetch competes with a high-priority poster), runs interleaved A, B, A, B, median of 3. This Mac's
load average sat at 30 to 45 from other work, so times carry its noise; bytes do not. "Reveal" is when the battle
lifts `data-boot`. Tools and raw runs: `~/k7-rescue/speed-2026-11-26/`.

Production, median of 3 (the battle rows with sound blocked):

| Page | Phone FCP | Phone LCP | 1440 FCP | 1440 LCP | 1440 TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 3.18 s | 4.34 s | 0.99 s | 1.94 s | 375 ms | 0 |
| `/cards/claude-of-tanks` | 1.92 s | 2.45 s | 0.51 s | 0.64 s | 0 | 0 |
| `/cards/turboslide` | 1.58 s | 1.98 s | 0.24 s | 0.31 s | 0 | 0 |
| `/about` | 1.11 s | 1.11 s | 0.26 s | 0.26 s | 0 | 0 |
| `/cards` | 0.72 s | 0.72 s | 0.16 s | 0.16 s | 0 | 0 |
| `/battle` | 9.90 s | 10.62 s | 0.82 s | 0.84 s | 0 | 0 |
| `/battle/arena` | 11.18 s | 11.18 s | 1.09 s | 2.13 s | 0 | 0 |

The costs, largest first:

1. **The battle on a phone.** Everything before the reveal is bandwidth: about 600 KB of scripts (`kit.js` 221 KB
   alone, as Vercel compresses it), then the six board cards' pictures, each card's subject at its full cut (941 to
   1200 px wide, 87 to 200 KB) for a card drawn 46 to 220 px wide. The Mat's reveal waits on the two leaders'
   atlases, which queue behind those pictures. The Arena's is a serial chain: scripts, the 281 KB floor map, the
   layout solve, the six figures, the card prints.
2. **The round code ships with its comments.** `public/` holds the rounds' bytes as the lock records them and Astro
   copied them out verbatim: the wall's render-blocking CSS was 57 KB on the wire (`card.css` 32 KB of it), the round
   scripts 953 KB in all.
3. **The wall's first second after load on a desktop** (r4/ex): `Ground.init()` 480 to 540 ms in one task, the first
   frame that draws the grounds 400 to 620 ms, the rituals' prewarm 180 to 1,010 ms. Field INP is 48 ms, so this
   went upstream.

Fixed:

- 5b1217b, the battle's board pictures (`kit.js` sync transform): a board card prints with `sizes`, so `markup.js`
  takes the smallest subject cut at least as wide as its device pixels. The sizes are the widest a board card is
  ever drawn, measured through Auto battles in both modes at 320, 390, 412, 730, 844 x 390 and 1440 wide: 0.52 of
  the width standing and 0.36 of the height lying down, which includes the phone Mat's enlarged turn and Auto's
  lunges. So a 3x phone keeps the full cuts and a 1x desktop or a 1.75x phone takes the half. At 1440 x 900 the
  board's screenshot differs from the previous build in 0.008% of its pixels by more than 16 levels (max 41).
- 8891de5, the next pages prefetch after this page has loaded (the Prefetch row above): a card page's poster had
  landed 0.2 s later under Astro's viewport timing once the CSS shrank.
- 15e9043, byte budgets in the build (`scripts/budgets.json`, `scripts/budgets.mjs`): the guard fails a page whose
  HTML, render-blocking CSS or scripts outgrow its kind's budget, about 10% over today's largest; main fails it on
  272 page checks.
- 7c54797, 47fda96, the build minifies the round code (`scripts/minify-dist.mjs`, tested): whitespace and syntax
  only, every name kept, nothing removed, nothing lowered, written only when smaller. Brotli at Vercel's level: round
  scripts 953 to 755 KB, round stylesheets 103 to 57 KB, the wall's render-blocking CSS 57 to 26 KB, a card page's
  47 to 24 KB. Every main route at 1440 and 390 loads with no error; four Auto battles (Mat and Arena, 1440 and 390)
  reach their result with no error; the wall's press, sound unlock, pack, Escape and Machine view behave as before;
  screenshots of the wall, `/cards`, two card pages, `/about` and `/ja/cards/katagami` at 1440, 730 and 390 match the
  previous build pixel for pixel.

Base (fc3f955) against this branch, throttled phone, local HTTP/2, interleaved, median of 3:

| Page | FCP | LCP | Battle reveal | Scripts | Render-blocking CSS | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 2.78 -> 2.24 s | 4.35 -> 4.75 s | | 190 -> 134 KB | 61 -> 31 KB | 0 -> 0 |
| `/cards/claude-of-tanks` | 1.63 -> 1.14 s | 2.31 -> 2.21 s | | 4 -> 5 KB | 47 -> 24 KB | 0 -> 0 |
| `/cards/turboslide` | 1.40 -> 1.02 s | 1.82 -> 1.82 s | | 4 -> 5 KB | 47 -> 24 KB | 0 -> 0 |
| `/battle` (Mat) | 9.06 -> 8.33 s | 9.78 -> 8.91 s | 8.96 -> 8.23 s | 559 -> 448 KB | 69 -> 38 KB | 0 -> 0 |
| `/battle/arena` | 10.18 -> 9.19 s | 10.18 -> 9.19 s | 10.02 -> 9.03 s | 631 -> 479 KB | 67 -> 37 KB | 0 -> 0 |

At 1440 x 900 (unthrottled, same server) every page moves by less than 0.1 s either way, inside this Mac's noise, with
the same byte savings. Over HTTP/1.1 the Mat's reveal moved 13.7 -> 10.4 s, because six connections queue the full
subject cuts behind each other.

Under DevTools throttling the wall's LCP read 0.4 s later while its first paint came 0.55 s sooner. That is the
throttling, not the page: DevTools shares the line evenly across requests and ignores priority, so the first card's
poster (65 KB, `fetchpriority="high"`) finished only once the low-priority requests the sooner CSS starts (the frost
tile, cards 3 and 4 inside Chrome's lazy-load distance, `sound.js`) had their share. The preview settled it (next
section): on one shaped link, where Vercel's HTTP/2 priorities decide what arrives first, the wall paints whole
0.1 s sooner.

### The preview (perf/fast-site b4b86da)

Production (main fc3f955's content) against the preview `kevinliu-studio-ghzgiomin`, throttled phone (4x CPU),
interleaved, one warm-up each, median of 5 on `/` and 3 elsewhere. Two network models: DevTools throttling (even
share per request), and `~/k7-rescue/speed-2026-11-26/tools/shape-proxy.mjs`, a CONNECT proxy that sends every tunnel
through one 1.6 Mbps, 150 ms link in the order the server sends, with TCP backpressure, as a phone's radio does
(`measure3.mjs --proxy=<port>`). The shaped link is the truer of the two for priority.

| Page | LCP, DevTools | LCP, shaped link | Battle reveal, shaped link | Scripts | Render-blocking CSS | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 4.34 -> 4.90 s | 2.98 -> 2.89 s | | 228 -> 150 KB | 69 -> 36 KB | 0 -> 0 |
| `/cards/claude-of-tanks` | 2.42 -> 2.28 s | 3.17 -> 1.56 s | | 17 -> 6 KB | 54 -> 28 KB | 0 -> 0 |
| `/battle` (Mat) | 10.36 -> 9.23 s | 16.06 -> 11.93 s | 15.78 -> 11.59 s | 594 -> 465 KB | 79 -> 45 KB | 0 -> 0 |
| `/battle/arena` | 10.47 -> 9.19 s | 11.74 -> 10.76 s | 11.64 -> 10.62 s | 728 -> 540 KB | 77 -> 44 KB | 0 -> 0 |

On the shaped link the wall's poster paints with its first paint on both, so its LCP is its FCP. The Mat gains most
there because its full subject cuts queued behind each other on the one link. The smoke check and `check-seo.mjs`
(249 pages) pass on the preview, and its versioned files are the local build's bytes with a year's cache. Raw runs:
`~/k7-rescue/speed-2026-11-26/preview/`.

Left for the rounds (`~/k7-rescue/speed-2026-11-26/UPSTREAM.md`; the r4/play ones went to the battle-026 session, which
owns r4/play and is rebuilding `kit.js`, so the site's `kit.js` patch stops the sync there until the kit carries it): carry the
board `sizes` in the kit; a reveal that awaits the board's pictures on purpose (the Arena reveals before Katagami's
subject lands on a slow phone, and the Mat's wait on them is an accident of request order); the Arena's serial chain
and its one map size; `kit.js` per card; content addresses for the battle's module graph; and splitting the
grounds' first second into idle tasks.

## 2026-11-28 round: what a visitor feels

Kevin, 2026-11-28: "the website interactions and loading and other stuff is still very bad". Every route and every
interaction measured on production's code (main ba959ef) served locally over HTTP/2, the throttled phone of 11-13 on
the one shaped link (`shape-proxy.mjs`) and 1440 x 900, three runs, the median. Tool: `~/k7-rescue/arch-2026-11-28/
tools/felt.mjs` (raw runs beside it). This Mac's load average sat at 30 to 77 from other work.

Production itself was measured once at 1440 and then left alone: about 2,000 requests in a few minutes from one
address made Vercel's firewall answer 403 and show its Security Checkpoint ("We're verifying your browser") to every
browser on that network, Kevin's included, for a few seconds. Measure local builds or previews, never production in
bulk. Two harness traps found on the way: Playwright turns the HTTP cache off while any request is routed (block files
with CDP `Network.setBlockedURLs` instead), and any DevTools session stops Chromium prerendering
(`PrerenderingDisabledByDevTools`), so a prerender's gain is read in a real browser. And `speed-2026-11-26/tools/serve2.mjs` keeps
each file's compressed body in memory, so restart it after a rebuild or a browser gets the old pages (`curl`, which
asks for no compression, gets the new ones).

Ranked by what a visitor waits for, phone first:

| # | What | Phone | 1440 | Owner |
| --- | --- | --- | --- | --- |
| 1 | Battle load (reveal) | Mat 11.3 s, Arena 9.7 s; one 3.1 to 7.0 s main-thread frame in `kit.js` | 0.58 s, Arena LCP 1.5 s | battle-026 (r4/play) |
| 2 | The wall, cold | FCP = LCP 2.7 s (held until the first screen decodes); the second card's art arrives 1.5 to 2 s later and pops in | FCP 0.89 s, LCP 1.67 s, TBT 138 ms | site and r4/ex |
| 3 | Back to the wall / the brand to the wall | 1.1 s / 1.7 s with the old page frozen meanwhile | 0.48 s / 0.51 s FCP, 1.0 to 1.1 s LCP | site |
| 4 | Battle Auto, Log, Mat and Arena | Auto INP 216 ms, frames up to 167 ms; Log 120 ms; a switch runs 250 to 380 ms of script | under 60 ms | battle-026 |
| 5 | Open Pack | INP 192 ms (`rituals.js`) | 56 ms | r4/ex |
| 6 | A card's lens / Escape | shown 252 ms / 386 ms | 88 ms / 382 ms | r4/ex (`gallery.js` timing) |
| 7 | Human view after Machine | | INP 192 ms, all presentation | site and r4/ex |
| 8 | Card page to card page, About, /cards | 0.37 to 0.83 s | under 0.11 s | fine |

Scroll, the sound and pause keys, and every page's CLS were fine (CLS 0 everywhere; no frame over 50 ms scrolling the
wall on the phone).

What the phone's wall waits on (cold, shaped link, priorities from CDP): the font and four sheets by 1.6 s, then the
first card (poster 65 KB, subject 67 KB) shares the line with the second card (poster 120 KB, full subject 136 KB,
since the phone draws it wider than the half cut), the frost tile at 2x (`icons/frost@2x.webp`, 89 KB, High, from
`ui.css`'s `image-set`), `sound.js` (15 KB, High) and the deferred round scripts (about 80 KB). The hold lifts at its
1 s cap before the second card has decoded.

Fixed here: the header's links and the card pager prerender from the press on a desktop (a88f95f, then on press
rather than hover after the branch's review: a hover prerender read the visitor's Human or Machine, Pause and sound
choices once, so a choice made between the hover and the click landed on a stale page, and the wall's gallery.js could
save the stale mode back), and analytics waits for a prerendered page to be opened. Not fixable here without a visual or timing call (pending in
docs/entropy.md): the frost tile at 1x on phones (89 to 23 KB), and loading the sound kit after the first screen.
Sent to battle-026 with these numbers: items 1 and 4.

## 2026-12-03 round: baselines on the perf harness

The first numbers from `scripts/perf` beyond the wall, one card page and the Mat. Before is origin/main 0a5d975,
after is perf/hundredx-1203 (tracks A, P, S and H merged). Both were built with `pnpm build` on this Mac and served
side by side by the same `scripts/perf/serve.mjs`, then measured with the same `load.mjs`, `interact.mjs` and
`scripts/memory/soak.mjs` from the after tree. Each block alternated before and after route by route, so drift in this
Mac's load (5 to 43 during the runs) hit both. Every run reported ANGLE Metal on the Apple M5 Max, and none erred.
Medians of 3 cold runs (CLS: the worst run; INP: p75 of 5). The raw runs are in the session notes folder
(`I-work/*.jsonl`). Speed Insights' field p75 is still unread: it waits on Kevin authorizing the Vercel connector.

What the after build changes on these pages: the wall finds its first screen with an IntersectionObserver instead of
a forced layout (S4), year-kept code is named by its served bytes (A5), and the inline boot and sound rules (A4, P5).
Nothing on the card pages or in the battle changes beyond those addresses, so their rows are a second baseline as much
as a comparison.

iPhone 15 Pro profile (393 x 852 at 3x, touch), Chromium at 4x CPU, slow 4G (150 ms RTT, 1.6 Mbps) over HTTP/2:

| Route | FCP ms | LCP ms | load ms | TBT ms | playable ms | KB |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 2,192 → 2,092 | 4,552 → 4,308 | 9,956 → 9,960 | 153 → 125 | | 4,156 → 4,155 |
| `/ja` | 2,276 → 2,228 | 5,468 → 5,280 | 11,868 → 11,896 | 133 → 272 | | 4,521 → 4,521 |
| `/zh` | 2,396 → 2,184 | 5,196 → 5,184 | 12,247 → 12,232 | 354 → 153 | | 4,587 → 4,590 |
| `/battle` | 10,652 → 10,908 | 15,844 → 15,808 | 3,219 → 3,276 | 12 → 9 | 16,065 → 16,435 | 2,809 → 2,804 |
| `/battle/arena` | 16,148 → 15,688 | 16,148 → 15,688 | 3,640 → 3,571 | 0 → 0 | 30,280 → 29,803 | 4,122 → 4,122 |

The wall's LCP fell 5.4% (4,552 to 4,308 ms, all three runs). Its TBT did not reach S4's 60 ms: the three walls
read 125 to 272 ms after against 133 to 354 before, and single runs spread by 2x (`/zh` before: 690, 354, 212). The
remaining long tasks are the idle AudioContext warm-up and the synced `gallery.js` and `rituals.js` (S4's profile in
the hundredx notes). The ja and zh walls load their CJK subsets and run 0.6 to 1.0 s behind the English wall on LCP.
The Mat's `playable` moved within one run's spread (after: 16,435, 18,226, 16,120).

The 24 card pages not measured before (all but turboslide and claude-of-tanks), same profile, page cap 20 s:

| Card | FCP ms | LCP ms | load ms | KB |
| --- | --- | --- | --- | --- |
| agent-machines | 1,232 → 1,252 | 1,860 → 1,796 | 5,010 → 5,014 | 1,073 → 1,074 |
| agent-pets | 1,208 → 1,228 | 1,824 → 1,748 | 4,513 → 4,510 | 981 → 982 |
| ariadne | 1,244 → 1,176 | 2,596 → 2,572 | 7,191 → 7,172 | 1,482 → 1,482 |
| atlas | 1,192 → 1,164 | 1,936 → 1,936 | 4,690 → 4,686 | 1,017 → 1,017 |
| bday-land | 1,192 → 1,172 | 1,892 → 1,892 | 5,247 → 5,246 | 1,121 → 1,122 |
| cotfly | 1,176 → 1,176 | 1,788 → 1,784 | 5,099 → 5,090 | 1,092 → 1,092 |
| dedalus-terminal | 1,168 → 1,196 | 1,168 → 1,196 | 4,920 → 4,927 | 1,059 → 1,059 |
| elo | 1,160 → 1,172 | 1,736 → 1,732 | 4,781 → 4,788 | 1,036 → 1,036 |
| glyphfield | 1,180 → 1,216 | 3,492 → 3,484 | 5,722 → 5,727 | 1,210 → 1,211 |
| jarhead | 1,160 → 1,220 | 1,624 → 1,632 | 5,193 → 5,206 | 1,113 → 1,113 |
| katagami | 1,172 → 1,184 | 2,196 → 2,200 | 4,913 → 4,917 | 1,056 → 1,057 |
| kevin-wiki | 1,188 → 1,224 | 1,728 → 1,752 | 5,081 → 5,100 | 1,089 → 1,089 |
| local-search | 1,240 → 1,272 | 1,384 → 1,388 | 4,580 → 4,595 | 994 → 994 |
| loop | 1,280 → 1,228 | 1,408 → 1,408 | 4,963 → 4,948 | 1,060 → 1,060 |
| mailroom | 1,228 → 1,232 | 1,400 → 1,412 | 4,900 → 4,912 | 1,051 → 1,051 |
| ommc | 1,236 → 1,232 | 1,956 → 1,956 | 4,982 → 4,994 | 1,066 → 1,067 |
| podium | 1,172 → 1,164 | 1,172 → 1,164 | 5,545 → 5,544 | 1,177 → 1,177 |
| powerlifting | 1,164 → 1,184 | 1,616 → 1,624 | 4,911 → 4,917 | 1,057 → 1,057 |
| princeton-td | 1,224 → 1,280 | 4,948 → 4,968 | 6,885 → 6,908 | 1,426 → 1,423 |
| prototemplate | 1,284 → 1,216 | 1,876 → 2,004 | 5,541 → 5,493 | 1,161 → 1,161 |
| relay | 1,268 → 1,252 | 1,384 → 1,400 | 4,600 → 4,626 | 994 → 993 |
| sandbox-arena | 1,248 → 1,196 | 3,036 → 3,020 | 5,257 → 5,244 | 1,114 → 1,110 |
| sevenfold | 1,208 → 1,272 | 1,664 → 1,732 | 4,892 → 4,908 | 1,047 → 1,045 |
| sigil-ui | 1,212 → 1,188 | 1,688 → 1,684 | 6,059 → 6,039 | 1,266 → 1,266 |

Across the 24, the median card reads FCP 1,208 → 1,216 ms, LCP 1,762 → 1,750 ms, load 4,996 → 5,004 ms, about
1,070 KB, TBT 0 and CLS 0 on every page: unchanged, as expected. The slow ones are the cards whose largest paint is not
the poster: princeton-td (LCP 4.9 s), glyphfield (3.5 s), sandbox-arena (3.0 s) and ariadne (2.6 s, 1.48 MB). They
are the K2 targets once the cards pin moves.

Desktop 1440 x 900 at 2x, fine pointer, Chromium unthrottled, unshaped network over HTTP/2:

| Route | FCP ms | LCP ms | TBT ms | playable ms | KB |
| --- | --- | --- | --- | --- | --- |
| `/` | 536 → 564 | 584 → 716 | 0 → 0 | | 5,309 → 5,494 |
| `/ja` | 948 → 756 | 1,500 → 884 | 168 → 0 | | 5,682 → 5,688 |
| `/zh` | 536 → 780 | 868 → 852 | 64 → 0 | | 5,812 → 5,848 |
| `/cards/turboslide` | 124 → 116 | 124 → 116 | 0 → 0 | | 1,132 → 1,132 |
| `/cards/claude-of-tanks` | 112 → 160 | 112 → 160 | 0 → 0 | | 1,339 → 1,339 |
| `/battle` | 404 → 372 | 404 → 372 | 0 → 0 | 5,233 → 5,227 | 4,455 → 4,455 |
| `/battle/arena` | 500 → 504 | 1,440 → 1,444 | 0 → 0 | 5,070 → 5,076 | 5,238 → 5,238 |

On desktop the wall deals a different first screen each visit, so its largest paint is a different picture each run
(584 to 1,120 ms before, 600 to 988 after on `/`), and three runs do not separate the builds on LCP. Blocking time
does separate them: the walls' nine before runs summed 1,439 ms of TBT (280, 557, 168, 336, 64, 34 and three 0s),
the nine after runs 16 ms. Bytes are counted up to the page cap and the wall loads cards as it idles, so they vary
by run (`/` after: 5,365 to 5,538 KB).

INP p75 per interaction, 5 cold reps (`interact.mjs`; fast network; the LoAF column is the median blocking time of
long animation frames in the 2.5 s after the press):

| Profile | Interaction | INP p75 ms | INP max ms | LoAF blocking ms | Frames over 34 ms |
| --- | --- | --- | --- | --- | --- |
| iPhone | Open Pack | 208 → 128 | 344 → 136 | 18 → 19 | 3 → 2 |
| iPhone | Lift a card | 64 → 64 | 312 → 88 | 0 → 0 | 0 → 0 |
| iPhone | Lens | 72 → 104 | 72 → 264 | 0 → 0 | 2 → 2 |
| iPhone | Battle move | 112 → 96 | 120 → 112 | 64 → 34 | 10 → 9 |
| Desktop | Open Pack | 88 → 80 | 104 → 120 | 0 → 0 | 1 → 1 |
| Desktop | Lift a card | 32 → 24 | 40 → 24 | 0 → 0 | 0 → 0 |
| Desktop | Lens | 80 → 80 | 80 → 80 | 0 → 0 | 1 → 1 |
| Desktop | Battle move | 72 → 64 | 72 → 64 | 0 → 0 | 1 → 0 |

The iPhone set ran at a load near 39 and its outliers (Open Pack 344 ms before, the lens 264 ms after) are single
reps; the H3 baseline at load 20 read Open Pack 136, lift 64, lens 64 and move 104. Every interaction stays under
200 ms at p75 after; Open Pack's remaining time is `gallery.js` pointerdown (33 to 51 ms) and the battle move's is
`battle.js` `MessagePort.onmessage` (116 to 146 ms), both synced files. Lift is measured from the 450 ms hold's end,
and the card lifts 371 to 415 ms after the touch.

Battle memory, WebKit with Playwright's iPhone 14 profile (`PAGES=/battle,/battle/arena node scripts/memory/soak.mjs
<base> <label> pages iphone-14`): peak over a load, ten scroll stops and four battle presses, two passes each.
Process numbers are macOS phys_footprint of this Mac's WebKit processes, not a phone's:

| Page | Pass | WebContent MB | GPU process MB | canvas MB | GL contexts | textures MB | images MB | nodes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/battle` | 1 | 287 → 290 | 1,041 → 1,002 | 27.6 → 27.8 | 2 → 2 | 11.2 → 11.2 | 78.8 → 78.8 | 1,638 → 1,638 |
| `/battle` | 2 | 278 → 298 | 1,019 → 1,039 | 27.8 → 27.6 | 2 → 2 | 11.2 → 11.2 | 77.3 → 77.3 | 1,631 → 1,632 |
| `/battle/arena` | 1 | 345 → 370 | 778 → 772 | 33.2 → 33.2 | 2 → 2 | 8.5 → 8.5 | 94.1 → 117.2 | 1,816 → 1,856 |
| `/battle/arena` | 2 | 446 → 437 | 777 → 788 | 33.2 → 33.2 | 2 → 2 | 8.5 → 8.5 | 117.2 → 94.1 | 1,856 → 1,816 |

The battle is unchanged between the builds, so these are its baseline for battle-026 (W5: "battle memory no worse").
The Mat peaks at about 290 MB of WebContent with two live GL contexts and 78 MB of decoded pictures. The Arena peaks
at 345 to 446 MB, a spread both builds show from pass to pass, with 94 or 117 MB of decoded pictures. The
phone gate (wall layers) passed on the after build: 17 layers, a 55.2 MB peak, and 74.9 to 84.2 MB with a card held.

### What verification found, and what is still open (2026-12-03)

An independent pass re-measured each item's pass rule on the merged head. What it changed or settled:

- **S4 misses its own rule, and cannot meet it on free ground.** Five alternating cold runs of the wall on the
  iPhone profile (Chromium 4x, Metal, slow 4G over HTTP/2, load 21 to 38), 0a5d975 against the fixed head: TBT
  334, 335, 338, 314, 375 → 225, 291, 319, 406, 339 ms (median 335 → 319), against a 60 ms target. LCP 4,560 → 4,328
  ms (−5.1%, inside "no worse than +5%"), FCP 2,312 → 2,164, CLS 0. The phone gate passes (17 layers, 55.2 MB peak,
  74.9 to 84.2 MB with a card held). The forced layout S4 removed ran before first paint, so it never counted toward
  TBT. To put a number on the rest, a scratch copy of the head's dist with the idle AudioContext warm-up taken out
  (never shipped) ran three times beside the head: TBT 461, 351, 285 → 195, 192, 223 ms (median 351 → 195), LCP
  unchanged. So the warm-up is about 155 ms of the wall's TBT. That is the S5 trade, and Kevin decides it. The other
  ~195 ms are long tasks in the synced `gallery.js` (measure and rectOf), `rituals.js` (warmLens) and `ground.js`
  (boot), which belong to the card rebuild. S4 stays committed: it is a 5% LCP gain with the gate green, and its TBT
  half is open until S5 and the card rebuild land.
- **The wall's hold could have stuck.** S4 had moved the 1 s cap on `data-hold` inside the observer's first callback,
  and an observer with nothing to observe never calls back. The cap is a plain timer again, and
  `scripts/hold.prop.test.mjs` holds the rule (it fails the S4 script, shrunk to a wall with no pockets).
- **verify-build's negative controls now check why a planted change fails.** Since A5, appending to `/ex/markup.js`
  fails 24 pages' `?v=` tokens. So the planted franchise name failed the build whether or not the content scan
  caught it. Each control in `scripts/controls.mjs` now names the problem it plants, and it holds only when
  verify-build names that problem: 26 of 26 hold. With the scan switched off, the franchise and GPS controls report
  MISSED. verify-build used to print only its first 60 problems, so it could hide a banned name behind 232 token
  lines. It now prints the first 60, then up to 3 of every other kind.
- **`PROP_RUNS` no longer lowers a test's own run count.** `PROP_RUNS=200` used to cut P1's, A3's and A6's 2,000 to
  5,000 cases down to 200. Now a test's own `runs` is its floor, and `PROP_RUNS` only raises it (with `PROP_SEED`
  set, as in a replay, it is exact). `PROP_RUNS=200 pnpm test` runs the full counts: 153 tests in 1.6 to 1.7 s.
- **smoke.mjs checks the atlases' cache again.** Each baked atlas must carry a max-age of a day or more (vercel.json's
  media rule). Locally, through the route emulator: the whole dist passes. With one atlas hidden, smoke names it. With
  the media rule cut to `max-age=0`, smoke names all nine atlases.

Still open, and none of it is estimated: Speed Insights' field p75 is unread until Kevin authorizes the Vercel
connector, so H4 is not complete. A1's smoke run against a preview of the new main, and A2's three preview requests
(`/en/cards/elo`, `/cards/index` and `/en` should each answer 308), are the coordinator's. Locally both hold.

## Round 2 (2026-12-03): the share videos, the vendor copies, the sound warm-up, a service worker

Branch perf/hundredx-r2 from main fdbe84c; logs and raw runs in `~/k7-rescue/hundredx-1203/build/r2-main.md`.

- **O1, share videos**: 27 `public/og/*.mp4` gone, 29.6 MB of `public/` (the plan's 36 MB was the whole og folder).
  No page prints `og:video`; every page keeps its `og:image`.
- **B1 and B2, vendor copies**: seven `vendor/ex` files the build never read, or read as copies of `public/ex` files.
  dist byte-identical, 5,500 tracked lines gone.
- **S5, the sound warm-up** (Kevin: move it to the first press). Pass rule, written before: wall TBT on the iPhone
  profile falls by 150 ms or more (median of 5 interleaved cold runs against main fdbe84c), and WebKit's first press to
  first sound rises by 50 ms at most. `scripts/perf/interact.mjs` now reports that latency (`audio`: the later of the
  first audio source started and its context running, from the press's pointerdown) and each AudioContext
  constructor's own time (`ctxNew`).
  - Wall TBT, Chromium 4x, Metal, slow 4G over HTTP/2, load 17 to 59: main 346, 344, 457, 408, 1019 → 241, 293, 261,
    221, 266 ms (median 408 → 261, **−147**). A second set with the order reversed, load 30 to 45: main 376, 435, 339,
    344, 345 → 283, 217, 187, 254, 256 (median 345 → 254, **−91**). LCP unchanged (4,332 → 4,336; 4,324 → 4,308).
  - WebKit (iPhone profile, unthrottled HTTP/2, 7 interleaved reps): first press to first sound, median 148 → 169 ms
    (+21). The constructor itself takes 0 to 3 ms in headless WebKit, before and after.
  - **The TBT half is not met** (−147 and −91 against −150); the latency half is. J's three-run attribution (−156)
    was at the top of the range. The change stays as its own commit: it removes a long task with no cost to the first
    sound worth hearing, and the coordinator can drop it.
- **S6, a service worker** (Kevin: add one). `src/lib/sw.mjs`, served as `/sw.js`, registered at idle after load from
  every page but the battle's. A navigation is stale-while-revalidate; a fetch of a page (Astro's prefetch on WebKit) is
  kept for the click that follows; the pages open when the worker first takes over are cached then, so the second
  visit is already a cached one; `?v=` and `/_astro/` files are cache first; every battle page and battle module (C5)
  and every other file of the site go to the network through the worker's own fetch; another site's requests are left
  alone. Caches are named by the build (since b5c652c: the hash of every page, stamped into `dist/sw.js` by
  `scripts/minify-dist.mjs`; beda4ab used the deploy id and fell back to `local`) and a new worker deletes the old
  ones. `SW=off` builds the kill switch. Pass rule, written before: WebKit repeat-visit wall LCP 150
  ms or less, in-site card navigation 150 ms or less, deploy N+1 visible by the second navigation, offline first visit
  unaffected, the kill switch removes the worker and its caches, phone gate PASS, and a routing property.
  - One WebKit finding shaped it: a request a worker leaves alone skips the browser's cache in WebKit. With the
    first version, a second visit fetched the wall's pictures again in full (5.5 MB in an ephemeral context, 3.4 MB in
    a persistent one, by the server's own log). Forwarding them through the worker's fetch, which reads that cache, took
    it to the posters the faster page asks for sooner (0.5 MB, unthrottled). `scripts/perf/repeat.mjs` uses a fresh
    persistent profile a run for that reason, and `scripts/perf/serve.mjs --cache` answers with vercel.json's
    Cache-Control and ETags.
  - Measured (WebKit, iPhone 15 Pro profile, slow 4G over HTTP/2 with production's cache rules, 5 interleaved runs,
    main fdbe84c → S6, load 36 to 57): wall repeat visit LCP 420, 532, 732, 520, 472 → 756, 388, 460, 364, 368
    (median **520 → 388 ms**); in-site card navigation (the pager's next card, prefetched) 244, 224, 220, 212, 212 → 112,
    96, 92, 168, 120 (median **220 → 112 ms**); a card page not seen before 332 → 320; cold wall unchanged (2,700 →
    2,504, 2.38 MB both).
  - **The wall's repeat LCP misses 150 ms.** The page now comes from the cache in 10 to 85 ms, but DOMContentLoaded
    lands at 190 to 490 ms (the wall's deferred round scripts) and the hold waits for the first card's poster to
    decode, so the paint is the wall's own work: the card rebuild's K2 and K3, not the network. In-site navigation
    meets its rule.
  - Deploys, one WebKit profile on one origin (`build/r2-work/s6-func.*`): deploy n1 → n2 shows n1 on the first
    navigation and n2 on the second and after; the kill switch build leaves no registration after the first navigation
    and no cache after the second, and the page is no longer controlled. An offline first visit fails the same way with
    and without the worker. (Playwright's WebKit offline mode also fails a cached page, so offline reads from the cache
    are not measured here.)
  - Phone gate PASS (17 layers, 55.2 MB peak, held 74.9 to 84.2 MB). `scripts/sw.prop.test.mjs`: 3,000 generated
    addresses (every battle path and module network, other sites network, pages SWR, page fetches kept, ?v= and
    /_astro/ cache first, the rest network), every year-kept address in vercel.json cache first unless the battle's
    (through the route emulator), the worker's shipped text routing as the module does, the kill switch, and over dist
    every page and every ?v= reference; a control without the battle exclusion fails.

### Round 2 under verification (2026-12-03, b5c652c to bb6e4d0)

The coordinator's check of beda4ab found the worker could blank pages and outlive its deploy; b5c652c and bb6e4d0
answer it (each change is in `src/lib/sw.mjs`'s header and in `scripts/sw.worker.prop.test.mjs`, which runs the
shipped worker text against generated visits, deploys, clock steps and cache faults). cdd4f5f keeps the 216 pages'
`lastmod` dates: share tags (`og:*`, `twitter:*`) date no page. Raw rows: `~/k7-rescue/hundredx-1203/build/r2c-work/`.

- **What changed in the worker.** Every cache step fails soft to the network. A page answering 404, 410 or a redirect
  is dropped from the cache. A new build's worker takes over at once (`skipWaiting`, `clients.claim`; the claim went on 2026-12-04, "The worker's
  claim" below) and a replaced
  worker never writes again, so no cache outlives its deploy. A cached page is served before the network only for
  ten minutes; after that the network comes first, so an old page never runs beside a new deploy's unversioned modules
  (`shell.js` → `ground.js`, `boot.gallery.js` → `sound.js`). A `?v=` file is kept only when its bytes hash to its
  token (sha-256, or sha-1 for the rim bake's atlases). A page is kept once per path (no copy per `utm_`/`fbclid`
  query), 48 at most. A page without the register script (a rollback to a deployment from before the worker, or
  `SW=off`) makes the worker delete its caches and unregister. The cache name is the hash of every page, stamped
  into `dist/sw.js`; verify-build fails an unstamped worker and smoke checks `/sw.js`.
- **Deploy rehearsal** (one WebKit profile, bb6e4d0's dist restamped as n1 and n2): n1 on the first navigation, n2 on
  the second, caches only n2's after the switch; the kill switch build leaves no registration and no cache after one
  navigation; a rollback to fdbe84c (its `/sw.js` a 404) shows the cached n1 page once, then leaves no registration
  and no cache by the second navigation.
  An offline first visit fails the same way with and without the worker.
- **Repeat visit** (WebKit, iPhone 15 Pro profile, slow 4G over HTTP/2, `--cache`, 5 interleaved runs at load 47 to
  76): wall LCP main 488, 576, 540, 524, 464 → 468, 552, 448, 568, 520 (median 524 → 520); in-site card navigation 420,
  276, 268, 224, 404 → 88, 100, 120, 104, 104 (median 276 → **104, met**); a card not seen before 332 → 324. That set
  ran at a higher load than the earlier ones (beda4ab 520 → 388, coordinator 512 → 404). Head against beda4ab in 15
  interleaved pairs with the server's log: medians 404 and 416 in one three-way set (the worker with the cache read
  moved before the network: 408), so the fixes cost the repeat visit nothing measurable.
- **The repeat LCP rule (150 ms) is out of the worker's reach.** With no network at all (unthrottled, warm caches) the
  wall's repeat LCP is 464, 420, 300 on main and 312, 460, 424 with the worker: the page comes from the cache in 8 to
  11 ms, then the wall's DOM, deferred scripts and the first poster's decode take the rest (the LCP element is the
  first card's poster). K2 and K3 own that.
- **Battle bytes were a WebKit Resource Timing artifact.** With the worker, WebKit lists each forwarded request more
  than once (148 entries, 93 distinct, against 99 and 93 on main) and gives those entries a nonzero `transferSize`.
  The server's own log for the same visits: first battle visit after the wall 78 responses, 3,152 KB on main and 79,
  3,160 KB with the worker; second visit 10 responses, 0 KB, and 11, 2 KB (the extra one is `/sw.js`'s update check).
  Time to live unchanged (5,587 to 6,072 against 5,369 to 5,476 ms).
- **S5 TBT** (Chromium 4x, Metal, slow 4G over HTTP/2, 7 interleaved cold runs, each started below load 60): main 508,
  493, 458, 476, 466, 452, 483 → 281, 265, 294, 326, 323, 320, 333 (median 476 → 320, **−156**). Six sets today:
  −147 and −91 (the builder's), −322 and −275 (the coordinator's), −315 (S5's build alone, 7 runs) and −156: met in
  four of six. With the warm-up gone the median is 254 to 340 in every set; main's moves from 345 to 655.
- Phone gate PASS (17 layers, peak 56.4 MB, held 74.9 to 84.2 MB). `pnpm test` 174 of 174. verify-build: 256 pages,
  3,805 files.

### The worker's claim (2026-12-04, finished 2026-12-08)

battle-026's phone lens found main 1de31a7 at about twice fdbe84c's memory on the iPhone 15 Pro profile, with the
battle unchanged: the wall settled at 340 to 424 MB against 190 to 294, every leg over the 500 MB phone budget with the
arena. The excess was all "untagged (VM_ALLOCATE) (graphics)" in the WebContent process, decoded pictures outside any
layer, so `scripts/memory/layers.mjs` (47.9 MB of backing in both builds) could not see it. Raw rows, bisect and tools:
`~/k7-rescue/phone-mem-1204/` (r1 to r3, bisect, fix/logs).

- **Bisect** (WebKit as iPhone 15 Pro, local serves of each build, wall leg, median settled / graphics VM / after
  WebKit's memory warning): fdbe84c 202 / 91 / 142; dabfd21 206 / 91 / 142; d13939d 204 / 90 / 148; 3666574 (the
  merge 2c7690d of perf/hundredx-r2, S6's service worker) 345 / 246 / 331; 7d35c75 348 / 248 / 333; 1de31a7 346 / 234
  / 321. Blocking the worker on 1de31a7 gives 202 / 93 / 150. Canvases (27, 36.7 MB), the one WebGL context, the
  decoded `<img>` pictures (54 MB), layers, video and audio were equal in both builds.
- **Cause.** WebKit shares no picture a worker answered (`respondWith`) through its memory cache, and keeps those
  copies outside the cache's decoded-size pruning. So each card that lays out a CSS picture or poster fetches and
  decodes its own copy (`frost.webp` 36 to 42 times, the 20 MB `rims.webp` three times), the graphics VM grows with
  every card scrolled past, and the memory warning frees none of it while the wall is open. Two paths reach it: the
  worker claimed the first visit's wall halfway through its life (`clients.claim()`), and on the phone's usual path
  (the wall, a card page, the wall again in the same tab) the worker answered every picture of the second wall while
  the first load's copies were still in the memory cache. A wall the worker controlled from its first request in a
  fresh tab did not show it.
- **Fix** (`src/lib/sw.mjs`). The worker leaves every request whose destination is an image alone (`<img>`, CSS
  backgrounds and masks, whatever the address), and it never claims a page it did not load. A page an older worker
  controls still passes to the new one when it activates (`skipWaiting`), so a deploy takes over at once. The page
  cache, the `?v=` cache for scripts and styles, the pass-through for the rest and the kill switch are unchanged.
  3e080e3 (the claim alone) fixed the first visit but not the wall seen again after a card page: 395 to 447 MB settled,
  graphics 287 to 310, 224 to 238 repeated pictures (load 40 to 57, no lifts; 1de31a7 462 to 532 and 361 to 393; no
  worker at all on the same build 321 and 192 to 194; pictures left alone 295 to 298 and 165 to 166, 1 repeat).
- **After** (90b01ec, WebKit as iPhone 15 Pro, `scripts/memory/footprint.mjs`, 3 runs each, median scroll peak /
  settled / graphics VM / after the warning, load 46 to 58). Preview `kevinliu-studio-dat8tpemg` (through a local proxy
  with the OIDC token): first visit 200 / 192 / 93 / 147, return 194 / 179 / 93 / 143, the wall after a card page
  288 / 270 / 158 / 150; one repeated picture a leg. Its local build: 197 / 192 / 92 / 147, 195 / 189 / 92 / 144,
  305 / 304 / 165 / 163. `layers.mjs` on the preview: 14 layers, 51.9 MB peak backing, PASS twice (a third run at load
  41 caught 13 card layers at its first reading, 4 s after load, and passed every reading after it).
- **Takeover.** A phone that already runs 1de31a7's worker (which claims): its next wall is answered by the old worker,
  the new worker installs and takes that page over (one `controllerchange`, one main-frame navigation, no reload loop,
  only the new build's caches left), and the wall holds 193 to 195 MB settled, 93 graphics, 140 to 141 after the
  warning (three runs over 3e080e3's build; the picture change does not touch this path). The next wall is the new worker's from its first
  request.
- **Trade-off.** Pictures the worker leaves alone no longer reach the browser's HTTP cache through its pass-through:
  on 12-03 WebKit fetched them again in full on a second visit (3.4 MB of wall pictures). That is bandwidth on a
  return visit, not memory; it has not been measured again on this build (`~/k7-rescue/phone-mem-1204/fix/tools/
  repeat.mjs` with `serve-count.mjs` is queued for it).
- **Gate.** `pnpm phone-gate <served build>` runs `layers.mjs` and then `scripts/memory/footprint.mjs`: the wall's
  first visit, its return visit and the wall after a card page in one tab (`/cards/claude-of-tanks`), failing on a
  picture asked for more than twice or more than 5 repeats on a leg and, on macOS, on the WebContent footprint (first
  and return: scroll peak 300 MB, settled 260, graphics 130, after the warning 200; after a card page 380, 360, 240,
  260). It fails 1de31a7 (first visit 83 to 91 repeats, 336 / 234 / 284) and passes fdbe84c (no repeats, 181 / 91 /
  137; 12-04, first and return legs). On the wall after a card page (12-08, the same path without the lifts) 1de31a7
  had 104 to 201 repeats and 3e080e3 224 to 238, both far over the caps; no worker had 1, pictures left alone 1.
- **Returning to the wall (2026-12-21).** On WebKit 2413 with the iPhone 15 Pro profile, opening a card and
  revisiting the wall on `0a71acbd` downloaded 59 lazy card images twice. A local server with production cache
  headers recorded 7.4 MB of extra responses. The wall now starts each lazy image's `sizes` with `auto` so
  the browser can choose a source at layout. The previous sizes remain as a fallback for eager images and
  older browsers. Both fresh and persistent profiles repeated only the small Previous Site border SVG.

## Styles by page (2026-12-21)

`site.css` is on every page, so it holds only what every page uses. The home wall's rules are in `home.css` (Home alone),
the repairs to the synced card faces in `faces.css` (Home and Card), the mini poster in `mini.css` (Cards and Card), and
running text in `prose.css` (About, Films, 404).
Moving them out made room under the 14 KB budget of the plain pages; a rule that names `.wall`, `.card` or `.mini` belongs
in one of those three.
