# Architecture entropy: map, progress and task pool

Kevin, 2026-11-28: reduce the codebase's architectural entropy round by round (one source of truth per fact, one
implementation per concept, deep modules, low coupling, local change, deletion over accumulation, enforced by checks).
This file is the progress log, the task pool and the list waiting on Kevin. Decisions are in `docs/adr/`. Raw
measurements and the mapping run are in `~/k7-rescue/arch-2026-11-28/`.

## The map (2026-11-28, production main ba959ef)

Two repositories. The rounds (`portfolio-design-rounds`, private) write the cards (`r4/ex`), the battle (`r4/play`) and
the sound (`r4/sound`). This site copies them in with `scripts/sync.mjs` (allow-lists, a per-stage pin, about 113
anchored text patches) and prints them at build.

| Layer | Owns | Depends on |
| --- | --- | --- |
| Round material (`public/ex`, `public/battle`, `public/sound`, `public/og`, `vendor/`) | the card, battle and sound code, as synced | nothing here; changed only by `pnpm sync` |
| Build-time data (`src/lib/cards.ts`) | loads `fighters.js`, `markup.js` and the env through `node:vm`; the roster, `card()`, the battle roster | round material |
| Facts (`src/lib/site.ts`, `src/i18n/`) | Kevin's bio, links, per-card site overrides; the locales; the translated strings | cards.ts |
| Text model (`src/lib/twins.ts`) | every Markdown twin, `llms*.txt`, the TWINS route registry | cards, site, i18n |
| Derived surfaces (`schema.ts`, `machine.ts`, `share.ts`, `i18n-room.ts`, `i18n-battle.ts`) | JSON-LD, the Machine view, share images, the translated wall and battle | twins, cards, i18n |
| Frame and views (`src/frame/`, `src/site/`) | the page head, header, footer; each page kind | everything above |
| Routes (`src/app/[lang]/(group)/`, route handlers) | thin root layouts and pages: a view plus a language code | views, twins |
| Gate (`package.json` build, `scripts/`) | lint, tests, lock, translation source, Next, flatten, static shell, minify, lastmod, release guard | dist, the repo |

No import cycles among `src/lib` and `src/i18n` (checked import by import).

### Who writes the shared runtime state

| State | Writers | Note |
| --- | --- | --- |
| `html[data-mode]`, `localStorage ill-mode` | `src/frame/inline.ts` boot and MODE_SWITCH; `gallery.js` `setMode` on the wall | two writers for one switch on `/` |
| `html[data-paused]`, `ill-pause` | `src/frame/inline.ts` boot only; `gallery.js` `setPaused` writes `ill-pause` but not the flag | the favicon loop ignores Pause on the wall (bug, round side) |
| `kevin-liu-studio:sound`, `ill-mode`, `ill-pause` | keys in `src/lib/state.mjs` (with the one sound-wanted rule); `sound.js` and `gallery.js` use the same keys, checked by `architecture.test.mjs` | `html[data-sound]` is now written only by `sound.js`, and read nowhere |
| `html[data-hold]` | `src/site/home.tsx` | the wall's first-paint hold |
| `self.__table` | `gallery.js` | read by `src/site/home.tsx` (Machine dock) and RELEASE in `src/frame/inline.ts` (bfcache address) |
| wall address `#you=&rival=&seed=` | `gallery.js`; RELEASE (`src/frame/inline.ts`) re-serializes it | two writers of one format |

### Technical solutions in use

Next.js 16 static export with its client runtime removed (`scripts/static-shell.ts`); inline scripts for pre-paint work; round HTML built as strings and patched with exact-once
string and regex swaps; translation by reverse-matching the rounds' English (wall) and by a string table (battle);
content addresses (`?v=sha256[0:10]`); `html[data-*]` flags as the cross-script state bus; Vercel's legacy `routes`
list; `node:test`; `oxlint`; esbuild for minifying round code; satori and sharp for share images.

## Rounds

| Round | What | Status |
| --- | --- | --- |
| 0 | Measure every route and interaction on the throttled phone and desktop (docs/performance.md, 2026-11-28); prerender the next page on hover on desktops; analytics waits for a prerender to open | done: a88f95f |
| 1 | One build gate: lint, tests and every offline check inside `pnpm build`; the vercel.json route contract; dead scripts out (ADR 0001) | done: 0142f25 |
| 2 | English reads the same word tree as every language (F1); one content hash, host, abs, CODES, SITE, language split; locale typography in LOCALES; `scripts/architecture.test.mjs` enforces each single source and no import cycles | done: edfc3c2, b468ec3, c7a1409 |
| 3 | One twin endpoint over TWINS (F9); one twin lookup and one mode-key sync (P2, P3); a visitor's saved-choice keys and sound rule in `state.mjs` (P1); every hand-kept card id list guarded (F7); the rounds' card record checked as it loads, one vm loader (F3) | done: 7c838ed, d8d8e5d, be5b02f, 42c9d66, ab61769 |
| 4 | Independent review (3 lenses, each verified): the hover prerender could open a page with a stale view, so prerender starts at the press; a back-forward restore re-reads the view; pages read the twins' named blocks (F6), which fixed the ja and ko card pages' missing pinned line | done: 4919e8c, 3b99726, and the next commits |
| 5 | Kevin's calls (2026-11-28, all approved): phones print the 1x frost tile (89.2 to 22.7 KB); the wall's sound player loads after the first screen and the key saves the choice before it; one description cutter, in Seo (P5); lastmod from what a page prints, `lastmod.json` (L1, ADR 0003) | done: 3a39452, 7309406, ccd3977, 55ac22c |
| 6 | G1: in WebKit every print of a card's ground (15 a second per card) repainted the whole card, because the ground canvas painted into the card's own layer; the drawImage time was where the page waited on that repaint, not a GPU readback. ground.js (r4/ex 445a6c09) makes each print canvas its own compositing layer and keeps the atlas copy, and Base.astro's WebKit pause default is gone (a visitor's saved choice stands). The first cut (89ccbf21, live 2026-11-29 01:00 to the next release) also handed prints over as bitmaps, which cost Chrome 15 times ground.js's main-thread time (96 to 109 ms a second at rest, 349 with the lens open, against 6 to 7 and 14) for no frame | done: 2dd3989, f01dd61, and the layer-only release |
| 7 | N1: the twins' stats take the card's names (Reach, Proof, Pace) in all 8 languages, each from the battle's own translated stat names; the site translates in Kevin-GT, seeded with every shipped translation (Kevin, 2026-11-29). General Translation refused a run over the free tier (55,676 tokens for one line), so the 7 lines were made by hand and saved to the project | done: i18n/n1-kevin-gt |
| 8 | The card loading states (r4/ex ex/card-loading 628a81ca with G1's layers and the 110 ms lens close, pin 6ff5a40a; Escape back to the wall on the throttled phone 393 -> 135 ms): each card prints a 16 x 9 dot-screened preview of its art window over its poster colours, and markup.js ARRIVE (inlined in the head) shows its pictures in one 0.24 s fade once decoded (none from cache, before first paint or under reduced motion). Phone, cold load: frames with a card's art missing 76-79 of ~105 -> 0 on `/`, 37 -> 0 on `/ja`, 26 -> 0 on a card page, 66 -> 0 in the lens, 85 -> 0 in the pack; CLS 0. **Budget decision (2026-11-29): the wall HTML budget stays 62 KB**; the previews cost 218-230 B a card plus ~1.4 KB for ARRIVE, taking `/ja` from 56.9 to 59.8 KB, 2.2 KB under it. The next feature that prints on every wall card must pay for itself or raise the budget with its measurement (scripts/budgets.json) | done: release/card-loading |

## Task pool

Value and effort are 1 to 5. "After sync" means the fix edits files the battle-026 session owns until its sync lands.

| Id | Task | Value | Effort | When |
| --- | --- | --- | --- | --- |
| F8 | The card count comes from `fighters.length` in the description template | 2 | 2 | with the next translation run |
| F12 | Delete the missing-file fallbacks that silently drop the battle roster | 3 | 1 | after sync (battle-026 may move those files) |
| V1 | Read the press prerender's gain in a real browser on a preview. Claude in Chrome blocks prerendering too (2026-11-28: even an `immediate` rule never activated on the preview), as Playwright does; it needs a hand click with no extension or DevTools attached, or field data. Unprerendered, /about to / took 559 ms press to first paint in Kevin's Chrome | 3 | 1 | Kevin's hand, or field data |
| S1 | Ask r4/ex to save the view only on a press, not at gallery.js boot (the site half, re-reading the view on a back-forward restore, is done) | 2 | 1 | r4/ex request after sync |
| X1 | The battle-026 sync is run by the release session (Portfolio redesign), not battle-026; sequence ADR 0002 step 1 (sync.mjs) with that release | - | - | coordination |
| P7 | BattlePage.astro's rules panel splits battleMd; give it named parts like cardParts | 2 | 1 | after sync |
| P3b | Drop Seo's `twin` prop once BattlePage stops passing it (twinOf gives the same value) | 1 | 1 | after sync |
| P4 | battle.ts and BattlePage.astro move to `src/lib/patch.ts` swap and machine.ts esc | 2 | 1 | after sync |
| C1 | One card cost: the battle's number, printed by the wall too, with an architecture rule (Kevin, 2026-11-28; 7 cards' faces change) | 3 | 2 | after sync, through r4/ex |
| H1 | The English home description is 169 characters, over the 160 a result shows; English is printed uncut | 1 | 1 | Kevin (copy) |
| E6 | Card faces on their own compositing layers, for scrolling an animating wall at 1440 x 900 in WebKit (40 fps after G1). Shipped WebKit only (Kevin, 2026-11-29): ground.js marks a card `data-layered` with its ground surface where CSS parses `-apple-system-body`, and card.css layers the face's own z-indexed parts (.rim to .glw). WebKit scroll 52 -> 59 at iPhone size, 39 -> 51 at 1440 x 900 (5 runs interleaved, load 16 to 27); Chromium 60 / 60 with no card marked; WebKit page screenshots equal to the base; iPhone simulator memory peak within its range, mean +7 MB. Grouping .top, .band, .foot, .no and .what at z 7 scrolled the same but put each row's glass over the subject's overhang (OMMC, Local Search), and marking a card at its first paint gained nothing (faces became layers mid-scroll) | 2 | 2 | done: r4/ex a7b936f1 (branch e6-faces), next/rebuild 073bc56 |
| M12 | Rounds as a checked package, synced by pin with no JS transforms (design below) | 5 | 5 | after sync |
| B1-B3 | Upstream the 15 sound.js, ~40 wall and ~30 battle patches | 5 | 4 | after sync |
| A1-A3 | Mount paths and site adaptations become config the round code reads | 4 | 3 | after sync |
| D1 | One lean-device predicate shared by the wall, the battle and the site | 3 | 2 | after sync |
| D4 | The site imports the rounds' card env builder instead of copying it | 3 | 2 | after sync |
| T10 | `docs/sync.md` stops restating the patch list and pins | 2 | 1 | after sync |

## Waiting on Kevin

Kevin approved all seven calls on 2026-11-28 (relayed by the Portfolio redesign session): items 3 to 6 are round 5;
the ink cost (C1) and the stat names (N1) are in the task pool; merging and deploying `arch/entropy` waits for his yes
in this session, as the brief asks.

| Item | Why it needs Kevin |
| --- | --- |
| The site's Vercel firewall challenges a client after about 2,000 requests in a few minutes | a measurement run tripped it and the challenge then showed in Kevin's own browser on the same network; whether real visitors can hit it is a Vercel setting |
