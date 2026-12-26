# Bug ledger

Every fix this site and its design rounds recorded, each with the property class that would have caught it and
the test that holds (or will hold) the class, or the reason no test can. The classes and their properties are
specified in the hundredx bug map (2026-12-03); the plan items named in the Test column (H, A, P, W, K, R) are
the work that turns each class into a property test.

Snapshot 2026-12-03 12:20 UTC. Site: `git log --all` over 387 commits (origin/main 0a5d975).
Rounds: `git log --all -- r3 r4` over 606 commits (main cfc4c9fc).

## How a row was chosen and classified

- **Site commits**: every commit whose message (subject or body) contains "fix", "revert" or "no longer", any case,
  on any branch, plus every site commit the bug map cites as a fix written as a plain sentence. Cherry-picks on two
  branches are two rows. `node scripts/bugs-ledger.mjs` checks that every such commit has a row.
- **Bug-map ids** (B1 to B101): every fixed bug the map names, in its class.
- **Rounds commits**: the same word search over commits that touch `r3/` or `r4/` (both lanes), on every branch,
  plus the rounds commits the map cites.
- **Rounds REQUESTS and NOTES**: every item (a request line, a bullet or a paragraph) with one of the words, in the
  38 tracked REQUESTS*.md and NOTES*.md files of r3 and r4 on main. Identical items in several lanes are one row
  (the Also column). 24 copies under `.work/`, `sim/` and `*.before.md` were read and skipped as snapshots of these files.
- **Kevin-Wiki**: `kb get kevinliu-studio` (the page: no fix entries) and the 44 inbox notes queued for it, of which
  7 mention a fix. The wiki page is private, so its rows carry a label, not its text.

The By column says who classified a row: a bug-map id (exact), `hand` (read and classified one by one), or `rule`
(a keyword rule over the subject, kept after a read of the row). Every NOTES/REQUESTS row was read; the hand ones
are where the rule was wrong. A NOTES item that lists several fixes takes its main class; its other fixes have
their own commit rows.

## Totals

| Source | Rows | Classified |
| --- | --- | --- |
| Site commits | 162 | 162 (100%) |
| Bug-map ids | 101 | 101 (100%) |
| Rounds commits (r3, r4) | 339 | 339 (100%) |
| Rounds REQUESTS and NOTES items | 430 | 430 (100%) |
| Kevin-Wiki notes | 7 | 7 (100%) |
| **All** | **1039** | **1039 (100%), 0 unclassified** |

## Classes

| Class | What the property says | Test | Tier | Site | Map | Rounds | Notes | Wiki |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | Anchored patches apply exactly once | W4 `scripts/sync.test.mjs` patch property (after battle-026); r4/play tools/anchors-check.mjs today | NODE | 6 | 5 | 2 | 5 | 0 |
| C2 | The sync plan and the lock | W4 sync-plan property; P7 `lock-check` pins (`scripts/lock-check.test.mjs`) | NODE | 9 | 5 | 0 | 0 | 1 |
| C3 | Content rules (banned names, the employer, location metadata) | P1 `scripts/rules.test.mjs` obfuscation property | NODE | 4 | 5 | 0 | 8 | 1 |
| C4 | Bare-address links end where the address ends | A6 `linkify()` property | NODE | 6 | 3 | 0 | 0 | 0 |
| C5 | Translation shims reach a fixed point in one pass | A3 `tr(tr(s))` property | NODE | 3 | 4 | 0 | 0 | 0 |
| C6 | Saved choices, view state and back-forward restores | A4 `SOUND_WANTED` exhaustive test; P5 inline scripts under node:vm; `scripts/near.prop.test.mjs` (the hold's test until redesign A deleted the hold) | NODE | 10 | 5 | 0 | 2 | 0 |
| C7 | Battle link parsing and the record codec | W1 (r4/play rules-test R4/R5 on `prop.mjs`) | NODE | 1 | 5 | 5 | 1 | 0 |
| C8 | Battle rules, determinism and timing caps | W1 engine properties; r4/play speed-check S2 flash scan | NODE + BROWSER | 0 | 5 | 44 | 24 | 0 |
| C9 | One action at a time; late events act only on their own generation | browser walk today (r4/play dbl and auto checks); NODE after the controllers are extracted (W5/K) | BROWSER | 0 | 6 | 7 | 5 | 0 |
| C10 | Every acquire has its release; pools stay bounded | `pnpm phone-gate`; H4 battle memory (`scripts/memory/soak.mjs pages`) | BROWSER | 4 | 7 | 5 | 5 | 1 |
| C11 | Text fitting by the advance-table model | K4 text-model properties (r4/ex markup.js) | NODE | 1 | 2 | 4 | 7 | 0 |
| C12 | Ink stays on its own paper; nothing paints over a read | K4 fit and keep-out renders; r4/play S3 clear and legibility | BROWSER | 4 | 4 | 63 | 24 | 0 |
| C13 | Nothing leaves the screen or shifts, at any width, language or state | C13 browser walk (widths 320-1920 x languages); `scripts/machine-check.mjs` | BROWSER | 19 | 6 | 21 | 10 | 0 |
| C14 | Content addresses, cache rules and build determinism | A5 `?v=` names the served bytes; P2 lastmod and cache-rule properties; `scripts/sw.worker.prop.test.mjs` | NODE | 12 | 4 | 1 | 8 | 0 |
| C15 | Routes and content negotiation | A2 `scripts/routes.test.mjs`; P3 locale paths; A7 Accept property | NODE | 8 | 3 | 0 | 2 | 0 |
| C16 | Records validated where they are made; one source per fact | P4 facts, repoOf and cardIds properties; W2 printed stats | NODE | 7 | 5 | 7 | 24 | 1 |
| C17 | What is fetched, and when | `scripts/budgets.test.mjs` static half; request-log walk (W5, K2) | NODE + BROWSER | 10 | 6 | 9 | 11 | 0 |
| C18 | Composited layers and GPU memory on WebKit | `pnpm phone-gate`; `scripts/phone-wall.test.mjs` static CSS | BROWSER | 10 | 4 | 1 | 10 | 0 |
| C19 | Accessibility in every reachable state | P6 static half over dist; browser walk for live regions | NODE + BROWSER | 5 | 4 | 0 | 4 | 0 |
| C20 | Build-step contracts (minify, faces, types, CI) | P5 minify equivalence; the i18n face guard in `verify-build` | NODE | 8 | 4 | 6 | 4 | 0 |
| C21 | Sound scheduling and level | r4/sound tools/check.mjs; W (battle cue timing) | NODE | 0 | 4 | 5 | 0 | 0 |
| C22 | Checks that cannot pass vacuously | P5 negative controls per checker | NODE | 6 | 3 | 23 | 40 | 0 |
| C23 | Wall order and grid geometry | r4/ex tools/wall-order and wall-rule properties (track R) | NODE | 0 | 1 | 1 | 0 | 0 |
| C24 | Pen geometry of the signature | P5 `src/lib/pen.ts` property | NODE | 1 | 1 | 0 | 0 | 0 |
| C25 | Authored look of a scene or card | not testable: an art-direction judgment with no invariant a property can state; held by the frame review and the judges | none | 3 | 0 | 89 | 67 | 0 |

| Not a test, and why | Site | Rounds | Notes | Wiki |
| --- | --- | --- | --- | --- |
| not a defect: adds tests | 3 | 0 | 0 | 0 |
| not a defect: refactor | 3 | 0 | 5 | 0 |
| not testable: decision or open | 0 | 3 | 52 | 1 |
| not testable: gate run | 0 | 15 | 38 | 0 |
| not testable: heading | 0 | 0 | 10 | 0 |
| not testable: merge | 7 | 0 | 0 | 0 |
| not testable: other codebase | 0 | 0 | 0 | 1 |
| not testable: record | 12 | 23 | 62 | 1 |
| not testable: revert | 0 | 3 | 2 | 0 |
| not testable: snapshot | 0 | 2 | 0 | 0 |

## Site commits

| Commit | Date | On main | Class | Test | By | Message |
| --- | --- | --- | --- | --- | --- | --- |
| 115fd28b | 2026-12-26 | yes | C17 | scripts/bake-rule.test.mjs, scripts/card-arrivals.js | hand | Paint borders on a cold load and on return from battle while detail images download |
| 52707ed3 | 2026-12-26 | yes | C9 | scripts/card-arrivals.js | hand | Handle a canceled idle font download when leaving the wall |
| f26992b9 | 2026-12-26 | yes | C13 | scripts/card-arrivals.js | hand | Keep cards opaque as they land and clear each occupied slot’s plus |
| 07d8cb07 | 2026-12-25 | yes | C13 | scripts/language-switch.mjs | hand | Preserve the footer offset as responsive photographs decode |
| f4f402e7 | 2026-12-25 | yes | C13 | scripts/language-switch.mjs, scripts/arena/language-switch.js | hand | Keep scroll, open cards, selected frames and battles mounted through a language change |
| 45861674 | 2026-12-25 | yes | C13 | scripts/arena/language-switch.js | hand | Keep the battle state and positions stable when changing language |
| c01b5a46 | 2026-12-25 | yes | C13 | scripts/card-copy.test.mjs, scripts/arena/text-fit.js | hand | Translate battle details and fit item labels in the kit |
| 12f8da5a | 2026-12-25 | yes | C13 | scripts/arena/text-fit.js, card-copy.test.mjs | hand | Keep multi-hit damage beside the full translated name in the gallery |
| 8fe54d44 | 2026-12-25 | yes | C13 | scripts/arena/text-fit.js | hand | Fit translated attacks in the hand and command buttons |
| 4aae99b7 | 2026-12-25 | yes | C13 | scripts/arena/text-fit.js | hand | Keep translated descriptions inside their cards and clear of the footer |
| bb6e4d0 | 2026-12-03 | no | C14 | sw.worker.prop.test.mjs (a sha-256 and a sha-1 token are kept, a version token is not) | hand | S6: a ?v= token may name its bytes by sha-1 too (the rim bake's atlases are kept again) |
| b5c652c | 2026-12-03 | no | C14 | sw.worker.prop.test.mjs (cache model over generated visits, faults and deploys; 6 controls) | hand | S6 fix: the worker fails soft, forgets gone pages, rotates and leaves on its own |
| cdd4f5f | 2026-12-03 | no | C14 | lastmod.test.mjs (share tags date no page) | hand | O1 fix: share tags date no page; the 216 pages keep their dates |
| beda4ab | 2026-12-03 | no | C17 | sw.worker.prop.test.mjs (the worker forwards this site's other GETs) | hand | S6: a service worker, pages stale-while-revalidate, the battle network only |
| dfb4ffe | 2026-12-03 | no | not a defect: refactor | dist byte-identical | hand | B1, B2: drop the vendor/ex files the build never reads and its duplicate copies |
| 872d592 | 2026-12-03 | no | not a defect: refactor | scripts/state.test.mjs, hold.prop.test.mjs | hand | S5: the sound kit's AudioContext is made at the first press only |
| 62d0a3e | 2026-12-03 | no | not a defect: refactor | verify-build (no og:video) | hand | O1: drop the share videos (public/og/*.mp4) |
| fdbe84c | 2026-12-03 | yes | not testable: record |  | hand | docs(perf): S4 measured again; what verification fixed and what stays open |
| bf43950 | 2026-12-03 | no | C6 | hold.prop.test.mjs | hand | home: the wall shows after 1 s whatever its observer does |
| 35a3568 | 2026-12-03 | no | C14 | smoke.test.mjs | hand | test(smoke): the baked atlases are cached for a day at least |
| 83cd2b9 | 2026-12-03 | no | C22 | P5 | hand | test(controls): each planted change must fail verify-build for its own reason |
| 66c4f96 | 2026-12-03 | no | C22 | H1 | hand | test(prop): PROP_RUNS raises a property's run count and never lowers it |
| b6da1ac | 2026-12-03 | no | not testable: merge |  | hand | merge: track A, real counterexamples fixed (A1-A6) |
| bd1a8c1 | 2026-12-03 | no | C4 | A6 | hand | refactor(links): one linkify() for the Machine view and the battle rules |
| e6833e2 | 2026-12-03 | no | not testable: record |  | hand | docs(memory): the P track's property tests, fixes and limits |
| 08e3486 | 2026-12-03 | no | C14 | A5, P2 | hand | fix(cache): a year-kept stylesheet or script is named by the bytes served |
| d511ada | 2026-12-03 | no | C2 | W4, P7 | hand | fix(lock-check): the lock's pins and head must be scripts/sync.mjs PIN |
| f23a71d | 2026-12-03 | no | not a defect: adds tests |  | rule | test(prop): pen geometry, inline scripts, the minifier and the checkers' negative controls |
| 54543df | 2026-12-03 | no | C6 | A4, P5 | hand | fix(sound): the page's sound rule says what sound.js preference() says |
| 82cb165 | 2026-12-03 | no | C5 | A3 | hand | fix(i18n): the room's label rewrite is a fixed point in every language |
| 8c56b2c | 2026-12-03 | no | not a defect: adds tests |  | rule | test(prop): facts, closed repositories and card id lists as properties |
| e737ed0 | 2026-12-03 | no | not a defect: adds tests |  | rule | test(prop): the content rules as properties, each with a mutation control |
| d0792d7 | 2026-12-03 | no | C15 | A2, P3 | rule | fix(routes): /en/<path> goes to /<path>, and <page>/index to its page |
| 18a8f01 | 2026-12-02 | no | C1 | W4 | hand | fix(smoke): check the baked frame atlases the wall names, not a border drawing |
| 8cadbab | 2026-12-02 | no | C1 | W4 | B4 | fix(smoke): check the baked frame atlases the wall names, not a border drawing |
| c11b32e | 2026-12-02 | yes | C12 | K4 | hand | sync(cards): pin r4/ex at 252691ee; every tail 1 css px clear on a 3x screen, move names off th… |
| 23865f2 | 2026-12-01 | yes | C12 | K4 | hand | sync(cards): pin r4/ex at a0419c74; every description's tails on paper, crisp picture edges, Se… |
| 93b6e06 | 2026-12-01 | no | not testable: record |  | rule | docs(memory): battle-026 fix step, no site-layer fix; the translate run still blocks the build |
| 5a40d2a | 2026-12-01 | yes | C12 | K4 | hand | sync(cards): pin r4/ex at a82ea354; descenders on the name tab, the footer rule clear, 050525's… |
| 4c5ffd5 | 2026-12-01 | no | C3 | P1 | B13 | fix(rules): the battle's engine and kit may carry the Atlas card's record |
| ecec553 | 2026-12-01 | no | C2 | W4, P7 | rule | fix(sync): battle-026's media manifest has no gate lists and its own Prototemplate address |
| fcd803d | 2026-12-01 | no | C1 | W4 | B3 | fix(phone-memory): the kit's preload anchor takes battle-026's 'a' spelling |
| d50769e | 2026-12-01 | yes | C25 | not testable: authored look | hand | sync(cards): pin r4/ex at 1e53fbb1; the tank scene 1.31x larger and 050525's cursor after the f… |
| 2c97636 | 2026-11-30 | yes | not testable: record |  | rule | docs(memory): desktop Safari's face layers on the lift fix |
| 35008c0 | 2026-11-30 | yes | C18 | phone gate | rule | sync(cards): pin r4/ex at 5b56f0b0; desktop Safari's face layers (E6) on the phone fix, fine po… |
| 0d5be63 | 2026-11-30 | no | not testable: record |  | rule | docs(memory): the lift fix in production |
| c736ba0 | 2026-11-30 | no | C18 | phone gate | rule | sync(cards): pin r4/ex at 5b56f0b0; desktop Safari's face layers (E6) on the phone fix, fine po… |
| 9fa844a | 2026-11-30 | yes | C10 | phone gate, H4 | B45 | fix(phone): a touch-lifted card prints live from a pool of one, and leaves nothing behind at th… |
| 47ce447 | 2026-11-30 | no | C10 | phone gate, H4 | B45 | fix(phone): a touch-lifted card prints live from a pool of one, and leaves nothing behind at th… |
| 5530520 | 2026-11-30 | yes | not testable: record |  | rule | docs(memory): the phone wall fix in production |
| d7b7af6 | 2026-11-30 | no | not testable: record |  | rule | docs(memory): the phone wall fix in production |
| 6b7da21 | 2026-11-30 | yes | C22 | P5 | hand | fix(phone-gate): reach a protected preview with the smoke check's bypass header, on its own ori… |
| d77ab7d | 2026-11-30 | no | C22 | P5 | hand | fix(phone-gate): reach a protected preview with the smoke check's bypass header, on its own ori… |
| 72d15da | 2026-11-30 | no | C18 | phone gate | B82 | fix(phone-gate): the amended bytes rule (outside the root and the deck and pack tiles, flat and… |
| f9125e7 | 2026-11-30 | yes | C18 | phone gate | B82 | fix(phone-gate): the amended bytes rule (outside the root and the deck and pack tiles, flat and… |
| 596bd4d | 2026-11-30 | no | C18 | phone gate | B82 | fix(phone-gate): judge scroll history without the page's root tiles, which move with each readi… |
| 836aba7 | 2026-11-30 | yes | C18 | phone gate | B82 | fix(phone): a touch screen's wall card is one raster and no composited layer |
| 330f757 | 2026-11-30 | no | C18 | phone gate | B82 | fix(phone): a touch screen's wall card is one raster and no composited layer |
| 251450d | 2026-11-29 | no | C14 | A5, P2 | B66 | fix(next): every page's addresses exactly as before, so no lastmod moves |
| 73dab9b | 2026-11-29 | yes | C20 | P5 | B91 | types: the build scripts are type-checked, and pnpm build runs both type checks |
| 350b88e | 2026-11-28 | yes | C20 | P5 | B90 | fix(fonts): serve Katagami 1.8's ext and CJK faces, and credit Plex and Frex in the font licence |
| 5880c82 | 2026-11-28 | yes | C20 | P5 | B90 | fix(fonts): serve Katagami 1.7, with the Plex and Frex CJK companions cut to the features the s… |
| bba8c2d | 2026-11-28 | yes | C18 | phone gate | hand | perf(webkit): Safari and iPhone start the wall paused until the visitor chooses |
| 8597ab8 | 2026-11-28 | yes | not testable: record |  | rule | docs(memory): the 11-28 release, the arena share fix and where the lag lives now |
| 5eca53b | 2026-11-28 | yes | C14 | A5, P2 | B65 | fix(share): the Arena share image's ground is baked once, so a Vercel build stops re-dating /ba… |
| 7309406 | 2026-11-28 | yes | C17 | budgets | hand | perf(wall): load the sound player after the first screen |
| be5b02f | 2026-11-28 | yes | C6 | A4, P5 | hand | A visitor's saved choices have one set of keys and one sound rule |
| d8d8e5d | 2026-11-28 | yes | C15 | A2, P3 | hand | A page's twin is looked up once, and the mode keys are set once |
| b468ec3 | 2026-11-28 | yes | C14 | A5, P2 | rule | One content hash, host, abs, CODES, SITE and language split |
| edfc3c2 | 2026-11-28 | yes | C15 | A2, P3 | hand | English reads the same word tree as every other language |
| 18e8a39 | 2026-11-18 | yes | C24 | P5 | B101 | The signature loops from the whole mark: undraw, then redraw |
| 04d370f | 2026-11-18 | yes | C16 | P4 | hand | About lists Kevin's six first, each name with its card's logo |
| 5389bba | 2026-11-13 | no | not testable: record |  | rule | docs(memory): the scroll fix and where this session paused |
| e82fc5d | 2026-11-13 | yes | not testable: merge |  | rule | merge perf/speed-usability b154b5a into release/next (the late-subject fix; the role commit, sa… |
| b154b5a | 2026-11-13 | yes | not testable: record |  | rule | docs: the scrolling phone's late subjects and their fix |
| e611e03 | 2026-11-13 | yes | C17 | budgets | B76 | A card's pictures are there when a phone scrolls to it |
| e8d2b6f | 2026-11-13 | yes | C16 | P4 | hand | Name [employer] on the home page and in every page's Person node; About says 20 |
| c03cce0 | 2026-11-13 | yes | C17 | budgets | B76 | A phone no longer downloads every poster with the home page |
| 28a2d9e | 2026-11-12 | yes | C13 | browser walk | B59 | i18n: a translated plate no longer ellipsizes its trait's name by a sub-pixel |
| a99c4b0 | 2026-11-12 | yes | C16 | P4 | hand | i18n: round 6's battle reads its cards' words in every language again |
| ae23dfb | 2026-11-11 | yes | C2 | W4, P7 | rule | sync: cards pin 8c77bd35 -> 1061ba7c (the ship check's two card fixes); the bake rungs stay beh… |
| 7a329fc | 2026-11-11 | yes | C25 | not testable: authored look | hand | sync: the ex cards' refit and og refilm (cards pin 30e69931 -> 8c77bd35) |
| 6f7fac9 | 2026-11-10 | yes | C13 | browser walk | B59 | fix(i18n): a plate keeps its trait's name whole; a phone's result keys take two lines |
| 318e2b0 | 2026-11-10 | yes | C13 | browser walk | B59 | fix(i18n): the battle's boxes give way to translated words |
| 4320309 | 2026-11-10 | yes | C13 | browser walk | B59 | fix(i18n): the German plate footer and the Spanish bench word fit |
| 34e0bf8 | 2026-11-10 | yes | C13 | browser walk | B59 | fix(i18n): translated battle words fit the tooltip, turn tab, plate, result and bench |
| 91c3812 | 2026-11-10 | yes | not testable: merge |  | rule | merge improve/p2-wall (lane B: plans 013, 014, 015, 016, 017 and 016's translated-wall fix) |
| 94d6d2e | 2026-11-10 | yes | not testable: merge |  | rule | merge improve/016-shim-split into lane B (improve/p2-wall) |
| d444d23 | 2026-11-10 | no | not testable: record |  | rule | docs(plans): 016's translated-wall fix |
| 17419cd | 2026-11-10 | yes | C5 | A3 | B20 | fix(i18n): a translated wall translates each line of a joined announcement |
| 5e5dadb | 2026-11-10 | yes | C25 | not testable: authored look | hand | fix(battle): on a deal the Arena's pads start hidden instead of fading out at the reveal |
| 625b4dc | 2026-11-10 | yes | C3 | P1 | B12 | fix(scan): a franchise name split inside the word is caught |
| e1be225 | 2026-11-10 | yes | C14 | A5, P2 | B66 | fix(seo): llms.txt sections are link lists, lastmod counts what a page prints, the docs say wha… |
| 71156ef | 2026-11-10 | yes | not testable: merge |  | rule | merge main d3fc558 (the eight-language release) into feat/i18n |
| 7245c52 | 2026-11-10 | yes | C6 | A4, P5 | B24 B42 | fix(sound): the choice survives Back, the battle's key answers, waits keep real time, a failed… |
| f3b3474 | 2026-11-10 | yes | C19 | P6 | B85 | fix(battle): every outcome announced, the Mat's reduced-motion rule restored, one h1, a guarded… |
| 770e9fd | 2026-11-10 | no | C6 | A4, P5 | B24 | fix(sound): the choice survives Back, the battle's key answers, waits keep real time, a failed… |
| b21b1ea | 2026-11-10 | yes | C19 | P6 | hand | fix(wall): each card's page link works before the gallery's scripts boot |
| 411803a | 2026-11-10 | no | C19 | P6 | B85 | fix(battle): every outcome announced, the Mat's reduced-motion rule restored, one h1, a guarded… |
| a1fd411 | 2026-11-10 | yes | C6 | A4, P5 | B23 | fix(wall): save Pause only when pressed, one history entry a lens, the card's title on its addr… |
| 6047eee | 2026-11-10 | yes | C16 | P4 | B70 | fix(about): each fact names the question it answers, so striking one moves no other answer |
| 48ff66b | 2026-11-10 | no | C16 | P4 | B70 | fix(about): each fact names the question it answers, so striking one moves no other answer |
| c70da0f | 2026-11-10 | yes | C19 | P6 | B86 | fix(wall): Play's key only from the dock, every status message spoken, the rival named, focus i… |
| d3fc558 | 2026-11-09 | yes | C13 | browser walk | B59 | fix(i18n): translated headers fit from 640 to 879 px |
| 4025230 | 2026-11-09 | yes | C15 | A2, P3 | hand | fix(i18n): llms.txt names each language's home twin and the Accept header |
| b1bf077 | 2026-11-09 | yes | C13 | browser walk | B59 | fix(i18n): the release ship check's layout findings |
| f2ff841 | 2026-11-09 | yes | C13 | browser walk | B59 | fix(i18n): the release ship check's layout findings |
| a02d33c | 2026-11-09 | yes | C6 | A4, P5 | B25 | fix(release): a phone keeps the team after Back on every language's wall |
| 424ca6c | 2026-11-09 | yes | C6 | A4, P5 | B25 | fix(wall): a phone keeps the dock's team when it comes back to the wall |
| af3a1fd | 2026-11-09 | yes | C5 | A3 | hand | fix(i18n): keep twin.everyPageTwin as translated; 004's wording waits for a GT pass |
| 5626714 | 2026-11-09 | yes | C19 | P6 | B87 | fix(machine): headings and the home link keep their names for screen readers in the Machine view |
| 93a2013 | 2026-11-09 | yes | C7 | W1 | B28 | fix(battle): a link that cannot start says why and never leaves the page hidden |
| 0d3af36 | 2026-11-09 | yes | C4 | A6 | B17 B19 B22 | fix(i18n): no rewrite loop on es and pt, battle icons, bounded twin links, stale-source stop |
| 5d0a7da | 2026-11-09 | yes | C1 | W4 | B1 | fix(sync): stop when a patch never met its file; phone patches written all or nothing |
| 0322913 | 2026-11-09 | yes | C17 | budgets | B75 | fix(sound): a cue asked for before the context is unlocked fetches nothing |
| 069fc8e | 2026-11-09 | yes | C3 | P1 | B11 | fix(scan): one set of content rules for the sync and the guard, every spelling and path read |
| 2200a43 | 2026-11-09 | yes | C15 | A2, P3 | B68 | fix(routes): Markdown only for a client that prefers it; a missing .md is a plain 404; no frami… |
| 01f51d4 | 2026-11-09 | yes | C15 | A2, P3 | B67 | fix(i18n): language homes serve their page, not their Markdown twin |
| cac5d2b | 2026-11-09 | yes | C13 | browser walk | B59 B88 | fix(i18n): CJK nav keys hold their Machine address; check-seo knows language homes |
| 0314a94 | 2026-11-09 | yes | C13 | browser walk | B59 | fix(i18n): fit the language key and the battle rail on every screen |
| 4f7394a | 2026-11-09 | no | not testable: record |  | rule | docs(plans): the improve deep audit's 30 plans, their order and the rejected findings |
| 1eb1c0f | 2026-11-09 | yes | C17 | budgets | B75 | fix(sound): no sound fetched before the first gesture on the battle |
| 84ccb1c | 2026-11-09 | yes | C2 | W4, P7 | B8 B57 | fix: ship-check findings: battle rail at 320, unpinned round files, two guards |
| 0a225f9 | 2026-11-09 | yes | C2 | W4, P7 | B8 | feat(battle): round 5 with its sound, and a rounds commit pinned per stage |
| 9bf3dea | 2026-11-08 | yes | C4 | A6 | B16 B88 | Keep every box in place when switching to the Machine view |
| 907a0c8 | 2026-11-08 | yes | C4 | A6 | B16 | Merge fix/private-commit-links 243f448: no commit links into private repositories, no comma in… |
| 768a8b3 | 2026-11-08 | yes | C12 | K4 | B53 | fix(cards): size the card's rows and foot so Safari lays them out as Chromium does |
| 8ea1bfb | 2026-11-07 | yes | C13 | browser walk | B58 | fix(release): wrap the lens tray inside a phone's width |
| ae535dd | 2026-11-07 | yes | C2 | W4, P7 | B8 | fix(release): clear the 11-07 ship-check blockers in the sync config |
| 3bb42ce | 2026-11-07 | yes | not testable: merge |  | rule | Merge machine/aligned's two memory fixes into the seo/aeo merge |
| 8a068df | 2026-11-07 | yes | C15 | A2, P3 | hand | Fix what the review found, and document the search layer |
| dfe9b47 | 2026-11-07 | yes | C13 | browser walk | hand | Align the Machine view to the page's own regions |
| 4df1e39 | 2026-11-06 | yes | not testable: merge |  | rule | Merge branch 'perf/no-pops' into fix/mobile-memory |
| eaaa07e | 2026-11-05 | yes | C13 | browser walk | hand | Keep the header still between pages |
| 0c7ddff | 2026-11-05 | yes | C14 | A5, P2 | hand | Make the site paint whole and cache what it names |
| 384e952 | 2026-11-05 | yes | C3 | P1 | B14 | Fix the review findings and add Kevin's bio and email |
| c93cf5d | 2026-11-28 | yes | C1 | W4 | B2 | Views patch round HTML through one swap that fails on a missing anchor |
| 9308b05 | 2026-11-09 | yes | C1 | W4 | B4 | perf(cards): one copy of each card's shared markup, no unused frame code, no wasted fx posters |
| e8d6418 | 2026-11-09 | yes | C2 | W4, P7 | B6 | feat(guard): every build checks the synced folders against the lock |
| e553832 | 2026-11-07 | yes | C2 | W4, P7 | B7 | Mark the lock's rounds head dirty only for files the sync ships |
| b4f6ac5 | 2026-11-07 | yes | C2 | W4, P7 | B10 | Ship the round page's own closure so the wall prints its card families |
| 243f448 | 2026-11-08 | yes | C4 | A6 | B16 B71 | Stop linking commits in private repositories, and keep a comma out of a Machine link |
| 3a607bf | 2026-11-13 | yes | C4 | A6 | B18 | The battle's rules link a bare address only up to its last ASCII character |
| 3b99726 | 2026-11-28 | yes | C6 | A4, P5 | B26 | A page restored from the back-forward cache shows the view chosen since |
| 4919e8c | 2026-11-28 | yes | C6 | A4, P5 | B26 | Prerender the next page from the press, not the hover |
| 4e42cd5 | 2026-11-10 | yes | C10 | phone gate, H4 | B46 | perf(sound): a new hand lets the last hand's card kits go |
| 356cb7f | 2026-11-09 | yes | C10 | phone gate, H4 | B47 | perf(battle): a phone keeps two shader worlds, the warm-up keeps no bytes, the prints pause at… |
| ccd3977 | 2026-11-28 | yes | C11 | K4 | B52 | refactor(seo): one description cutter, in Seo |
| 52617e8 | 2026-11-05 | yes | C13 | browser walk | B57 | Hold the whole home page for its first screen; set key states before paint |
| dc73dd9 | 2026-11-13 | yes | C13 | browser walk | B57 | Round 6 fits a 320 px phone; the speed key and the language key work for keyboards and voice |
| afc2cde | 2026-11-12 | yes | C13 | browser walk | B59 | i18n: the phone turn tab fits at 320 in every language |
| eccdcc2 | 2026-11-12 | yes | C13 | browser walk | B59 | i18n: a translated rival strip shows whole Seen chips at 320 |
| 4071fa6 | 2026-11-07 | yes | C13 | browser walk | B61 | Keep a card page inside the screen in the Machine view |
| d83333f | 2026-11-07 | yes | C13 | browser walk | B61 | Keep the nav's boxes at 730 and the stand's last line at 320; find a card's twin blocks by what… |
| acce5a0 | 2026-11-10 | yes | C14 | A5, P2 | B63 | perf(cache): the faces by content address; a year only for addresses that hold their content |
| 55ac22c | 2026-11-28 | yes | C14 | A5, P2 | B66 | feat(seo): date each page by what it prints, not by its source files |
| 5f111f4 | 2026-11-13 | yes | C15 | A2, P3 | B69 | Redirect /sitemap.xml to the sitemap index; name the answer engines' crawlers in robots.txt |
| 42c9d66 | 2026-11-28 | yes | C16 | P4 | B72 | Every hand-kept list of card ids fails the build when it names no card |
| ab61769 | 2026-11-28 | yes | C16 | P4 | B72 | The rounds' card record is checked as it loads, through one loader |
| c3da46d | 2026-11-10 | yes | C17 | budgets | B76 | perf(wall): a touch screen fetches two cards' pictures with the page, not fourteen |
| 018faee | 2026-11-07 | yes | C17 | budgets | B77 | feat(cards): print frames on desktop only, and keep family B names whole in Safari |
| cecd3b1 | 2026-11-09 | yes | C17 | budgets | B78 | perf(wall): no battle prerender and no opening cast ahead of a press on a phone |
| 15e9043 | 2026-11-26 | yes | C17 | budgets | B80 | The build fails a page that grows past its byte budget |
| 2dd3989 | 2026-11-29 | yes | C18 | phone gate | B81 | sync(cards): pin r4/ex at 89ccbf21, ground.js prints each card on its own layer |
| f01dd61 | 2026-11-29 | yes | C18 | phone gate | B81 | perf(webkit): Safari and iPhone animate the wall again; G1's cause recorded |
| 47fda96 | 2026-11-26 | yes | C20 | P5 | B89 | minify-dist: its contract is tested (names, unused code, modules and syntax kept; the phone mar… |
| 7c54797 | 2026-11-26 | yes | C20 | P5 | B89 | The build minifies the round code it ships |
| 8bc7361 | 2026-11-29 | yes | C20 | P5 | B91 | types: the site's TypeScript runs at Astro's strictest preset |
| c18d181 | 2026-11-26 | yes | C20 | P5 | B92 | ci: the check workflow can also be run by hand |
| 07c310e | 2026-11-10 | yes | C20 | P5 | B92 | ci: the workflow calls the checks this branch has, on current action versions |
| 8b1f0b5 | 2026-11-08 | yes | C22 | P5 | hand | Record the terminal Machine view and correct the 11-07 CLS claim |
| 2df4d43 | 2026-11-10 | yes | C22 | P5 | B99 | refactor(checks): one JPEG reader, share-tag check and HTTP helper for the guard and the deploy… |

## Bug-map ids

| Id | Class | Test | Fix commits |
| --- | --- | --- | --- |
| B1 | C1 | W4 | 5d0a7da |
| B2 | C1 | W4 | c93cf5d |
| B3 | C1 | W4 | fcd803d |
| B4 | C1 | W4 | 8cadbab, 9308b05 |
| B5 | C1 | W4 | 7e870bd2 |
| B6 | C2 | W4, P7 | e8d6418 |
| B7 | C2 | W4, P7 | e553832 |
| B8 | C2 | W4, P7 | 0a225f9, 84ccb1c, ae535dd |
| B9 | C2 | W4, P7 | rounds notes |
| B10 | C2 | W4, P7 | b4f6ac5 |
| B11 | C3 | P1 | 069fc8e |
| B12 | C3 | P1 | 625b4dc |
| B13 | C3 | P1 | 4c5ffd5 |
| B14 | C3 | P1 | 384e952 |
| B15 | C3 | P1 | rounds notes |
| B16 | C4 | A6 | 243f448, 907a0c8, 9bf3dea |
| B17 | C4 | A6 | 0d3af36 |
| B18 | C4 | A6 | 3a607bf |
| B19 | C5 | A3 | 0d3af36 |
| B20 | C5 | A3 | 17419cd |
| B21 | C5 | A3 | rounds notes |
| B22 | C5 | A3 | 0d3af36 |
| B23 | C6 | A4, P5 | a1fd411 |
| B24 | C6 | A4, P5 | 7245c52, 770e9fd |
| B25 | C6 | A4, P5 | 424ca6c, a02d33c |
| B26 | C6 | A4, P5 | 3b99726, 4919e8c |
| B27 | C6 | A4, P5 | rounds notes |
| B28 | C7 | W1 | 93a2013 |
| B29 | C7 | W1 | rounds notes |
| B30 | C7 | W1 | 54ded855 |
| B31 | C7 | W1 | rounds notes |
| B32 | C7 | W1 | rounds notes |
| B33 | C8 | W1 | rounds notes |
| B34 | C8 | W1 | 01339dd9 |
| B35 | C8 | W1 | rounds notes |
| B36 | C8 | W1 | rounds notes |
| B37 | C8 | W1 | rounds notes |
| B38 | C9 | browser walk | 3bc364c1 |
| B39 | C9 | browser walk | rounds notes |
| B40 | C9 | browser walk | rounds notes |
| B41 | C9 | browser walk | 11b8d126 |
| B42 | C9 | browser walk | 7245c52 |
| B43 | C9 | browser walk | 55b51824 |
| B44 | C10 | phone gate, H4 | 1061ba7c |
| B45 | C10 | phone gate, H4 | 9fa844a, 47ce447 |
| B46 | C10 | phone gate, H4 | 4e42cd5 |
| B47 | C10 | phone gate, H4 | 356cb7f |
| B48 | C10 | phone gate, H4 | rounds notes |
| B49 | C10 | phone gate, H4 | rounds notes |
| B50 | C10 | phone gate, H4 | rounds notes |
| B51 | C11 | K4 | rounds notes |
| B52 | C11 | K4 | ccd3977 |
| B53 | C12 | K4 | 768a8b3 |
| B54 | C12 | K4 | rounds notes |
| B55 | C12 | K4 | rounds notes |
| B56 | C12 | K4 | rounds notes |
| B57 | C13 | browser walk | 52617e8, 84ccb1c, 67842bc9, dc73dd9 |
| B58 | C13 | browser walk | 8ea1bfb, 1061ba7c |
| B59 | C13 | browser walk | 0314a94, cac5d2b, d3fc558, b1bf077, f2ff841, 34e0bf8, 4320309, 318e2b0, 6f7fac9, 28a2d9e, afc2cde, eccdcc2 |
| B60 | C13 | browser walk | rounds notes |
| B61 | C13 | browser walk | 4071fa6, d83333f |
| B62 | C13 | browser walk | 633e19bb, b2399d10 |
| B63 | C14 | A5, P2 | acce5a0 |
| B64 | C14 | A5, P2 | rounds notes |
| B65 | C14 | A5, P2 | 5eca53b |
| B66 | C14 | A5, P2 | e1be225, 55ac22c, 251450d |
| B67 | C15 | A2, P3 | 01f51d4 |
| B68 | C15 | A2, P3 | 2200a43 |
| B69 | C15 | A2, P3 | 5f111f4 |
| B70 | C16 | P4 | 6047eee, 48ff66b |
| B71 | C16 | P4 | 243f448 |
| B72 | C16 | P4 | 42c9d66, ab61769 |
| B73 | C16 | P4 | rounds notes |
| B74 | C16 | P4 | rounds notes |
| B75 | C17 | budgets | 1eb1c0f, 0322913 |
| B76 | C17 | budgets | c03cce0, c3da46d, e611e03 |
| B77 | C17 | budgets | 018faee |
| B78 | C17 | budgets | cecd3b1 |
| B79 | C17 | budgets | 628a81ca, 3c2f91fc |
| B80 | C17 | budgets | 15e9043 |
| B81 | C18 | phone gate | 2dd3989, f01dd61 |
| B82 | C18 | phone gate | 330f757, 836aba7, 596bd4d, 72d15da, f9125e7 |
| B83 | C18 | phone gate | rounds notes |
| B84 | C18 | phone gate | 5b56f0b0 |
| B85 | C19 | P6 | 411803a, f3b3474 |
| B86 | C19 | P6 | c70da0f |
| B87 | C19 | P6 | 5626714 |
| B88 | C19 | P6 | cac5d2b, 9bf3dea |
| B89 | C20 | P5 | 47fda96, 7c54797 |
| B90 | C20 | P5 | 350b88e, 5880c82 |
| B91 | C20 | P5 | 73dab9b, 8bc7361 |
| B92 | C20 | P5 | c18d181, 07c310e |
| B93 | C21 | sound check | ca3b1837 |
| B94 | C21 | sound check | rounds notes |
| B95 | C21 | sound check | 9b15ef14, 2e7481cd, 523151c7, e581f231 |
| B96 | C21 | sound check | rounds notes |
| B97 | C22 | P5 | 21a676a7 |
| B98 | C22 | P5 | 8b1f0b5 |
| B99 | C22 | P5 | 2df4d43 |
| B100 | C23 | R | 0b7ee61f |
| B101 | C24 | P5 | 18e8a39 |

## Rounds commits (r3 and r4)

| Commit | Date | On main | Class | Test | By | Message |
| --- | --- | --- | --- | --- | --- | --- |
| ab32c7c3 | 2026-12-03 | no | not testable: record |  | rule | r4/ex: NOTES on the verify's fixes: the Breakout plate, four heroes grown, the Spec… |
| 2b752d47 | 2026-12-02 | no | not testable: record |  | rule | r4/ex: NOTES on before, whole: 1e53fbb1's look, the fixes that keep it, two-line de… |
| 04562baa | 2026-12-02 | no | C12 | K4 | rule | r4/ex: on 1e53fbb1's panel, the trait name's descenders stay on its tab and the Sch… |
| b815074f | 2026-12-02 | no | not testable: record |  | hand | r4/ex: the derived files for the carried fixes, Podium, 050525, Claude of Tanks and… |
| 74c39be0 | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead lower in a screen run on to 0.646, at 1e53fbb1's size, no notch on a… |
| 71a226e5 | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: on 1e53fbb1's look, the later fixes that keep it: solid white names, the sho… |
| 865571b0 | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: WIP 1e53fbb1's panel paint on today's type, and the frame's rail rises with… |
| 8567da48 | 2026-12-02 | no | C12 | K4 | rule | r4/ex: Jarhead's capture clears its Save, the star clears the rim, fix1 sits even,… |
| 4da227db | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's screen runs on to 0.646, the art sits even in it, fix1 keeps its h… |
| df0f584b | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art moves down 0.038W at its own size, and the screen notch goes (… |
| 3979e468 | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art moves down only as far as the notch island stays covered, at i… |
| e0a79b3f | 2026-12-02 | no | C12 | K4 | rule | r4/ex: Claude of Tanks' front tank keeps its whole near track (12-01) |
| 25a6f805 | 2026-12-01 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art sits a little lower under the top bar (12-01) |
| ce2897fa | 2026-12-02 | no | C12 | K4 | rule | r4/ex: Jarhead's capture clears its Save, the star clears the rim, fix1 sits even,… |
| e9e8e5d0 | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's screen runs on to 0.646, the art sits even in it, fix1 keeps its h… |
| ae36ae1a | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art moves down 0.038W at its own size, and the screen notch goes (… |
| 252691ee | 2026-12-02 | no | not testable: record |  | rule | r4/ex: NOTES on the verifiers' findings on a0419c74, their fixes and the checks (12… |
| 4752f89e | 2026-12-02 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art moves down only as far as the notch island stays covered, at i… |
| 27c7619b | 2026-12-02 | no | C12 | K4 | rule | r4/ex: the Rail ruler's long ticks clear the names' descenders; Katagami's g no lon… |
| e5ee0470 | 2026-12-02 | no | C12 | K4 | rule | r4/ex: every description tail 1 css px clear on a 3x screen, from the panel's own d… |
| b066dfce | 2026-12-02 | no | C12 | K4 | rule | r4/ex: Claude of Tanks' front tank keeps its whole near track (12-01) |
| ac528f68 | 2026-12-01 | no | C25 | not testable: authored look | rule | r4/ex: Jarhead's art sits a little lower under the top bar (12-01) |
| a0419c74 | 2026-12-01 | no | C12 | K4 | rule | r4/ex: the Window slip's refracting rim keeps its top and sides, so a last line's t… |
| 656f9bea | 2026-12-01 | no | C22 | P5 | rule | r4/ex: the sprite's short paths live in tools/relpath.mjs, so verify.mjs reads them… |
| 150613b9 | 2026-12-01 | no | C12 | K4 | rule | r4/ex: the Window slip's refracting rim keeps its top and sides, so a last line's t… |
| a82ea354 | 2026-12-01 | no | not testable: record |  | rule | r4/ex: NOTES on the verifiers' findings, their fixes and the checks (12-01) |
| 18789615 | 2026-12-01 | no | C12 | K4 | rule | r4/ex: no plate paints over a glyph; a poster's type sits in one layer over its lin… |
| 4e8113a6 | 2026-12-01 | no | not testable: record |  | rule | docs(battle): the site sync notes for fix pass 3 |
| 2216cb79 | 2026-12-01 | no | C16 | P4 | rule | fix(battle): a move's tooltip names the trait that shapes its range |
| 51661b1a | 2026-12-01 | no | C16 | P4 | rule | fix(battle): the Fused Rank plate says what its card says |
| d1453800 | 2026-12-01 | no | C12 | K4 | rule | fix(battle): Arena trait plates keep off the numbers and the actor tags |
| 99fd043d | 2026-12-01 | no | C25 | not testable: authored look | rule | fix(battle): ridden plates are read by hand, and a beaten card keeps its plate |
| 0c16131d | 2026-12-01 | no | C17 | budgets | rule | fix(battle): a lead whose pop-up pictures have not loaded enters on the board |
| 08de92e9 | 2026-12-01 | no | C25 | not testable: authored look | hand | fix(battle): turn-end gains with no blow to ride are told by the log alone |
| 4b2bca83 | 2026-12-01 | no | C11 | K4 | rule | r4/ex: the text room, every description at 4.8 with the panel raised by the least t… |
| 2a7cf25d | 2026-12-01 | no | not testable: record |  | rule | docs(battle): the pop-up line carries fix pass 2's final readings |
| 3a839749 | 2026-12-01 | no | C10 | phone gate, H4 | rule | fix(battle): the leads' decoded pop-up pictures are held until the battle is live |
| 49474f51 | 2026-12-01 | no | not testable: record |  | rule | docs(battle): the site sync notes for fix pass 2 |
| 20f0170a | 2026-12-01 | no | C17 | budgets | rule | fix(battle): the leads' pop-up pictures go ahead of the hands' prints, one lead at… |
| 04449fc8 | 2026-12-01 | no | C25 | not testable: authored look | rule | fix(battle): trait plates ride the blow beside them and stay on screen |
| d5c50871 | 2026-12-01 | no | C9 | browser walk | rule | fix(battle): a tooltip shown again for the same key takes its new content |
| 0b63a615 | 2026-12-01 | no | not testable: record |  | hand | build(battle): commit K, the kit outputs built from 21beb842 |
| 196b7557 | 2026-12-01 | no | C11 | K4 | hand | r4/ex: a poster's head bands keep its rows at chip height; the checks on the bigger… |
| e0366ef4 | 2026-12-01 | no | C25 | not testable: authored look | rule | r4/ex: every card's own border on a touch screen, printed flat from the rim bake (K… |
| 7fda9c00 | 2026-12-01 | no | C11 | K4 | rule | r4/ex: bigger type on all 26 cards, fitted per card into the panel (Kevin, 12-01) |
| 21beb842 | 2026-12-01 | no | C22 | P5 | hand | fix(battle): previews.mjs calls a move own only when a scene file plays it |
| 3c4eba5e | 2026-12-01 | no | C16 | P4 | rule | fix(battle): trait plates on the board carry the trait value |
| 6aa08037 | 2026-12-01 | no | C17 | budgets | rule | fix(battle): the leads pop-up pictures load before the first entrance |
| 8ff4edb1 | 2026-12-01 | no | C9 | browser walk | rule | fix(battle): a long press that opened a tooltip never fires the move |
| f228b891 | 2026-12-01 | no | C17 | budgets | rule | fix(battle): agent-pets asks for its knockout sheet when the card enters |
| 6e13b3aa | 2026-12-01 | no | C14 | A5, P2 | hand | fix(battle): the engine and director banners take KIT_DATE |
| 1e53fbb1 | 2026-12-01 | no | C25 | not testable: authored look | rule | r4/ex: the tank scene 1.31x larger and 050525's cursor after the final 5, on 5b56f0… |
| f861018c | 2026-12-01 | no | C25 | not testable: authored look | rule | r4/ex: 050525's block cursor drawn one cell after the final 5 (Kevin, 12-01) |
| 44b7e2b2 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): loop's Queue Fan-out lands its first chip on the near half from the ri… |
| 632d2c8f | 2026-11-30 | no | C20 | P5 | rule | fix(battle): rebuild the battle subset from Katagami 1.6 |
| f0d4b6ce | 2026-11-30 | no | C8 | W1 | rule | fix(battle): mailroom's three rival fulls leave the allowance at 6 |
| da59f148 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): mailroom's Ask In Plain Words keeps its high framing |
| 40d794e8 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): the new drawn battles read 5 |
| b9740dce | 2026-11-30 | no | C8 | W1 | rule | fix(battle): battleflash finishes every drawn hand |
| 163e5dd9 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): glyphfield's Agent API full reads 5 on a phone |
| f0b4da21 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): bday-land's Whack-a-Gnome repeat lands on a solid card at the bonk |
| 42204b13 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): katagami's Bezier Points dents the card on the impact frame |
| 78426a69 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): bday-land's Whack-a-Gnome repeat lands on a solid card again |
| f8d7eeae | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): agent-pets' Needs Attention cat lands on the footage's cat |
| 0906b686 | 2026-11-30 | no | C25 | not testable: authored look | hand | fix(battle): turboslide's Revision Check flies its stale sheet in the last 60 ms |
| 6fb97489 | 2026-11-30 | no | C13 | browser walk | rule | fix(battle): claude-of-tanks' One Spec card stays in its slot and the knockout hull… |
| 49076dee | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): glyphfield's entrance holds the impact's light and Agent API's print i… |
| 23dec9a4 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): elo's Elo Replay swaps its rows without the crossing frames |
| ff6f8539 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): katagami's Bezier Points lands with the dent as its light |
| f7003025 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): name the four signature moves Kevin allows at six |
| e420af61 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): bday-land's Leave a Card repeat sticks its star at its size |
| f6288d45 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): katagami's Weight Axis lands its card inside the hit's light |
| d454a91c | 2026-11-30 | no | C25 | not testable: authored look | hand | fix(battle): turboslide's slide is in under the band and a repeat's write runs into… |
| 1061a519 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): claude-of-tanks' full whip carries less and a Killcam repeat's number… |
| b41b280a | 2026-11-30 | no | C13 | browser walk | rule | fix(battle): powerlifting's tiger fades in place and a full crit drops the card's s… |
| de65c53a | 2026-11-30 | no | C8 | W1 | rule | fix(battle): agent-pets' repeats hold to five |
| f4a77ca0 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): bday-land's repeats and entrance hold to five |
| cfdef195 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): glyphfield's study comes up under the band and a repeat's print sweeps… |
| 16a5cafa | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): elo's band sizes its pairs by the band's short side |
| 55ef4047 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): a repeat's recoil lands inside its own light |
| 6e24e993 | 2026-11-30 | no | C20 | P5 | hand | fix(battle): prototemplate's Type Field names its bars predicate apart from the kit… |
| 2e05cccf | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): powerlifting's Primary Mark holds the loaded mark into the card's arri… |
| dd10107c | 2026-11-30 | no | C8 | W1 | rule | fix(battle): kevin-wiki's Hybrid Search and Capture Ingest hold the battles to five |
| d0f25f12 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): glyphfield's Agent API draws its two responses as hairlines |
| 1d8b759e | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): elo's Elo Replay lands without the frame's white |
| 2e760c08 | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): claude-of-tanks's entrance is placed, not flown in |
| fcc64976 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): agent-pets's Run Cycle and Sixteen Looks hold the battles to five |
| 2f6e2e3b | 2026-11-30 | no | C8 | W1 | rule | fix(battle): turboslide's scenes cut toward five changes a second |
| d337d59c | 2026-11-30 | no | C8 | W1 | rule | fix(battle): relay's scenes hold to five changes a second |
| 2a2b1b2a | 2026-11-30 | no | C20 | P5 | rule | fix(battle): princeton-td's iris bars pass the strict types |
| 02700df8 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): prototemplate's scenes hold to five changes a second |
| 38bcc597 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): princeton-td's scenes hold to five changes a second |
| 3dfb8fdc | 2026-11-30 | no | C8 | W1 | rule | fix(battle): powerlifting's scenes cut toward five changes a second |
| c2ecf4d4 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): mailroom's scenes cut toward five changes a second |
| 1e0ea9f2 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): loop's scenes hold to five changes a second |
| 28eab415 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): local-search's scenes hold to five changes a second |
| a3576ac4 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): kevin-wiki's scenes hold to five changes a second |
| 610857b4 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): katagami's scenes hold to five changes a second |
| fb50d1bd | 2026-11-30 | no | C8 | W1 | rule | fix(battle): jarhead's scenes hold to five changes a second |
| 9868cc5a | 2026-11-30 | no | C8 | W1 | rule | fix(battle): glyphfield's scenes cut toward five changes a second |
| 40e3369d | 2026-11-30 | no | C8 | W1 | rule | fix(battle): elo's scenes cut toward five changes a second |
| 769c4612 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): cotfly's scenes hold to five changes a second |
| 5a7b0ca6 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): claude-of-tanks's scenes cut toward five changes a second |
| 48b48068 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): bday-land's scenes cut toward five changes a second |
| 82b7ad66 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): agent-pets's scenes cut toward five changes a second |
| e80dffd2 | 2026-11-30 | no | C8 | W1 | rule | fix(battle): agent-machines's scenes hold to five changes a second |
| 539e177e | 2026-11-30 | no | C25 | not testable: authored look | rule | fix(battle): the knockout's slam lands inside the card's white |
| 6e36a4bd | 2026-11-30 | no | C8 | W1 | rule | fix(battle): the scene gate holds every variant to the margin of 5 |
| e581f231 | 2026-11-29 | no | C21 | sound check | B95 | fix(sound): a phone plays the wall's music a piece at a time |
| 523151c7 | 2026-11-29 | no | C21 | sound check | B95 | fix(sound): variants level on full range and the phone together; SOUND.md records t… |
| 2e7481cd | 2026-11-29 | no | C21 | sound check | B95 | fix(sound): the judges' round one: tags at one height, the phone holds the hierarchy |
| 9b15ef14 | 2026-11-29 | no | C21 | sound check | B95 | fix(sound): the climaxes lead the battle, the hover sits 14 LU under a press |
| 86996deb | 2026-11-29 | no | C1 | W4 | hand | fix(sound): upstream the site's six sound.js patches |
| bb21c796 | 2026-11-29 | no | C10 | phone gate, H4 | rule | r4/ex: ground.js keeps the atlas copy; the layer alone is the G1 fix (the bitmap ha… |
| cd9d8d22 | 2026-11-29 | no | not testable: revert |  | rule | r4/ex: revert the lift's first-frame change (5fd6201e): measured worse |
| 55d94cde | 2026-11-27 | no | C20 | P5 | rule | fix(battle): rebuild the Katagami Sans battle subset from Katagami 1.5 |
| 3092feaf | 2026-11-27 | no | C8 | W1 | rule | fix(battle): battleflash draws only legal hands |
| 0bef8a18 | 2026-11-27 | no | C17 | budgets | rule | fix(battle): readyCard also decodes the full card's poster and window |
| 19e2a436 | 2026-11-27 | no | C22 | P5 | rule | fix(battle): the scans wait for a step's pictures before they photograph it |
| 674cf720 | 2026-11-27 | no | C11 | K4 | rule | fix(battle): a two-line reel name keeps its last line inside its box |
| 095d4a9d | 2026-11-27 | no | C22 | P5 | rule | fix(battle): the phone result fit reports its reel and measures a reel of one |
| 1f96145a | 2026-11-27 | no | C13 | browser walk | rule | fix(battle): the phone result's acts dock flush to the bottom edge |
| 6becfb17 | 2026-11-27 | no | C22 | P5 | hand | fix(battle): the credit's contrast reads its text lines, not the plate's box |
| 65529727 | 2026-11-27 | no | C12 | K4 | rule | fix(battle): the phone credit and tag hold their layout box through a scene |
| d2b6fa03 | 2026-11-27 | no | C22 | P5 | rule | fix(battle): the phone result fit measures the sheet a battle ends on |
| 22878368 | 2026-11-27 | no | C22 | P5 | rule | fix(battle): the looks test loads its cards first and seeks the pop-up's own clock |
| d6df5a44 | 2026-11-27 | no | C20 | P5 | rule | fix(battle): rebuild the Katagami Sans battle subset from Katagami 1.3 |
| 54a3aec3 | 2026-11-27 | no | C25 | not testable: authored look | rule | fix(battle): Powerlifting's judges' stand is in the knockout's opening cut |
| 93a97317 | 2026-11-27 | no | C25 | not testable: authored look | rule | fix(battle): Hard Reset's object goes out where it stands as the crash lands |
| 0fbe5dfe | 2026-11-27 | no | C8 | W1 | rule | fix(battle): adopt the round-4 closer's flash fixes for four more scenes |
| 4cd9f84b | 2026-11-27 | no | C25 | not testable: authored look | hand | fix(battle): Perfect Export's copy arrives sooner and lifts as the knock settles |
| bc149b08 | 2026-11-27 | no | C25 | not testable: authored look | rule | fix(battle): Live Pointers' crit stamp holds until the closing fade |
| 6e0f8743 | 2026-11-27 | no | C25 | not testable: authored look | rule | fix(battle): Agent API joins its clip as the first print lands |
| feaa5dde | 2026-11-27 | no | C25 | not testable: authored look | rule | fix(battle): Compute Adapters' crit lands on the hit's shake alone |
| e4e6a9df | 2026-11-26 | no | C8 | W1 | rule | fix(battle): adopt the round-4 closer's flash fixes for thirteen scenes |
| 5c7fb47c | 2026-11-26 | no | C22 | P5 | rule | fix(battle): sheet-all and before-after drive the r3 page on its eighteen |
| c2f90f25 | 2026-11-26 | no | C22 | P5 | rule | fix(battle): the r3 Broadcast page measures the eighteen r3 cards |
| 9bdf4e21 | 2026-11-26 | no | not testable: record |  | rule | docs(play): battle-026 resume note after fix 9 was reverted |
| c4ddb38f | 2026-11-26 | no | not testable: revert |  | rule | revert(play): board prints keep full posters |
| e7db8870 | 2026-11-26 | no | not testable: record |  | rule | docs(play): battle-026 resume note after fix 9 |
| 3d37ec78 | 2026-11-26 | no | not testable: record |  | rule | docs(play): battle-026 resume note after fix 8 |
| a9bb4a6b | 2026-11-26 | no | C22 | P5 | rule | fix(play): weigh the Arena actor tag where it is drawn, on whole pixels |
| 8cd57126 | 2026-11-26 | no | not testable: record |  | rule | docs(play): battle-026 resume note after fix 5 and fix 7 |
| d10de4a4 | 2026-11-26 | no | C8 | W1 | rule | fix(play): hold an Auto turn at 1.85 s with the opening hold kept |
| 46c1ab0e | 2026-11-26 | no | not testable: record |  | rule | docs(play): battle-026 resume note after fix 6 (pace fix staged, not committed) |
| 300e838d | 2026-11-26 | no | C22 | P5 | rule | fix(play): legibility reads a fallen defender's box in the current camera |
| 475257fa | 2026-11-26 | no | C12 | K4 | rule | fix(play): step the Mat actor tag off a reticle or plate in the frame it moves |
| 741166bd | 2026-11-13 | no | C10 | phone gate, H4 | rule | fix(play): draw a shader ground only in frames that show its world |
| 53faff5c | 2026-11-13 | no | C12 | K4 | rule | fix(play): keep a default scene's actor tag off the figures it would darken |
| ca3b1837 | 2026-11-13 | no | C21 | sound check | B93 | fix(sound): start a switch's fly whoosh when its scene moves |
| 30e11703 | 2026-11-13 | no | C22 | P5 | rule | fix(play): measure S1 without the opening hold |
| 0d785e82 | 2026-11-13 | no | C25 | not testable: authored look | hand | fix(cot): ease One Spec's short deal out of the card |
| f28393ef | 2026-11-12 | no | C16 | P4 | hand | play(strings): a page's card text in round 6's move panel and tooltips (cardText) |
| 67842bc9 | 2026-11-12 | yes | C13 | browser walk | B57 | fix(play): the Switch panel's bench key stays inside the panel at 320 px |
| 635217ad | 2026-11-12 | no | not testable: record |  | hand | park r3/battle: battle-r4b's uncommitted scene work (retired 11-08, never merge) |
| 2b7d14fb | 2026-11-12 | no | C20 | P5 | rule | fix(battle): rebuild the Katagami Sans battle subset from its current source |
| 1478fdf4 | 2026-11-12 | no | C16 | P4 | hand | feat(stage): field all 26 fighters in the Arena figure manifest |
| afcfe4fb | 2026-11-12 | no | C7 | W1 | rule | feat(play): stamp battle links with their rules version and keep a frozen v1 engine |
| 06d7e270 | 2026-11-12 | yes | not testable: record |  | rule | r6(judge): engineer sitting 5 at 11b8d126, 91. M-1 fixed (hidden 135 s live and cle… |
| 7db429a0 | 2026-11-12 | yes | not testable: gate run |  | rule | r6(fix3-I gate): the final gate run after all five fix-3 lanes (gates-fix3.md, last… |
| ceee76bd | 2026-11-12 | yes | C12 | K4 | rule | r6(fix3-I gate): the Mat fits lanes together: a cut keeps its reticle's own hold (t… |
| 7e870bd2 | 2026-11-11 | yes | C1 | W4 | B5 | r6(fix3-I gate): M5 counts the site's three landed .catch(bootFailed) lines; the de… |
| 6cdaae42 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-A): Kevin Wiki's desktop caret flies at 1.45 and a second, smaller pair of… |
| dc7c5a29 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix3-A): a redraw keeps its loops' phase (a relook on a switch moved Jarhead's a… |
| 5866a2db | 2026-11-11 | yes | C22 | P5 | rule | r6(fix3-A): aura-probe's read samples wait for the board's idle jobs and start agai… |
| 94cf2675 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix3-A): an aura lays its pieces again when another figure stands or leaves (Loc… |
| 1061ba7c | 2026-11-11 | yes | C10 | phone gate, H4 | B44 B58 | r4/ex: poster and tone records restamped for ground.js (no pixel changed) |
| cfcd7f06 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H2/H4 after their critic, third step: a phone batch push that cannot ke… |
| 54c2cc5c | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix3-H): H1 after its critic, third step: a wide rival under 75 px costs 300 in… |
| 43af7c88 | 2026-11-11 | yes | C10 | phone gate, H4 | rule | r4/ex: release blockers: held canvases always zeroed; lens tray pinned under 1056 |
| 46bf653e | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): the Mat's tag that leaves at its title ends its own 120 ms entrance (Au… |
| 4045ddb1 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): the Mat's own tag leaves in a short transform's title frame too (S3's n… |
| cdec6aaf | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-A): a phone swing is centred on its clearest full-size moment; a piece that… |
| b5a6f0eb | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix3-H gate): G1 phone rows after the H1 rewrite (108 rows, the rival's opening… |
| 1bcdf0e5 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H5: each tremble beat of a full take-over's last shot squashes and stre… |
| f2f15c11 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix3-M): after the critic: a wrapped plate flows its level after the name and st… |
| 14ba2409 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): a titled transform's tag reads until its title shows and leaves in the… |
| 88a86725 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H4 after its critic: a carried figure of the side that does not act nex… |
| 6a09cfbf | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-A): a phone piece held still stands at its clearest moment among those draw… |
| 26d7b03b | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): a titled transform's tag comes in at once (its 133 ms pre-roll is its o… |
| c6245f53 | 2026-11-11 | yes | not testable: gate run |  | hand | r6(fix3-I gate): fix pass 3b after the critic: I5 by pixels (KO and struck cards sh… |
| b09c9755 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H2 after its critic, second step: the plate's drop is read from where t… |
| 57d148ce | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): a tag that leaves ends its own entrance (a delayed 120 ms entrance held… |
| 2baa4f71 | 2026-11-11 | yes | C22 | P5 | rule | r6(fix3-A): Kevin Wiki's graph node orbits low, off its body, so it reads; aura-pro… |
| 2db86dd3 | 2026-11-11 | yes | C8 | W1 | hand | r6(fix3-I): I12 a scene's cut crossfades on both sides (the layer going out falls o… |
| 9eb00551 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H2 after its critic: a phone's batch framing holds for the whole of dat… |
| fcf6471d | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): H1 after its critic: the phone fix-up is one search (the rival's floor… |
| 35e619c5 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): the tag keeps 6 px clear of a leader's line (a frame's lag left a 78 px… |
| 6980a26b | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): a titled transform's tag leaves at its scene's start (S3 counted 1-6 fr… |
| 0d1a32b8 | 2026-11-11 | yes | C9 | browser walk | rule | r6(fix3-I): I8 a command's key task writes only the pressed state (busy dim, panel… |
| c65b0347 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): after the critic: a hit's number keeps its 600 ms read into a transform… |
| 4cc329b0 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix3-A): a phone piece that still meets one tries holds a little higher or lower… |
| d4638b84 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix3-I): I5 a form print hides the card's own subject (.pop.art, its cast and gl… |
| 60989973 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix3-M): M1 a buff wider than the disc's column steps the tower right by transla… |
| 9552061e | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix3-M): M1 the window is measured from layout offsets, not through the mat's ti… |
| 6415de47 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-A): a phone's pieces never stack (swings over at most 0.45 of a loop, the n… |
| b496480e | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix3-I gate): gates-fix3.md, lane I's items with their runs and loads: I2 8/8 de… |
| 1e1ca11c | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix3-H): G1 log after the phone fix-up (180 rows, 123 failing: 0 wide rivals und… |
| 583c851f | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): the phone batch framing holds while the HUD is gone (busy with data-sce… |
| 8587aa0d | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix3-M): M2 a full build or upgrade constructs its tower in the Mat card's windo… |
| 9c995a7a | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): the title keeps under the tower's drawn base (its plinth reaches under… |
| 633e19bb | 2026-11-11 | yes | C13 | browser walk | B62 | r6(fix3-R): the plate's HP count keeps three figures' room, so its '/ max' never sl… |
| f3208e21 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): the drawn box takes body matter only (a floor ring is no height), the d… |
| b2399d10 | 2026-11-11 | yes | C13 | browser walk | B62 | r6(fix3-R): the knockout path shifts nothing in the console or the plate: an even r… |
| 183a2348 | 2026-11-11 | yes | C9 | browser walk | rule | r6(fix3-I): I2 the deal goes live only once layout.dealt() (H7) says both figures s… |
| b1ba71b3 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix3-H): phone batch framing (foot line 0.70-0.74 while busy, the painting's top… |
| a8204f27 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): a carried body's tag stays centred on it (over, under or inside its top… |
| dffdc2c2 | 2026-11-11 | yes | C7 | W1 | rule | r6(fix3-I): I3 a missed attack the board carries alone keeps the 300 ms post window… |
| 977dccfd | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix3-M): M1 the Mat card's window is its tower's at every width: the still centr… |
| 8e9a4c36 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix3-A): data-solid on the auras' opaque matter (solids()); Princeton TD's piece… |
| 9458e479 | 2026-11-11 | yes | C8 | W1 | rule | r6(fix3-I): balance-forms gates R7 on the mean of --seeds (default 20261030,1,2,3;… |
| c1ab95e3 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix3-R): one read at a time in an upgrade (a full transform's tag never comes in… |
| 528afaaf | 2026-11-11 | yes | not testable: decision or open |  | hand | r6(fix3-I): ROUND6 rulings 13-15 (barrier settle and data-solid, R7 on the four-see… |
| 24bbcebb | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-I gate): S2 Mat rows (5/s at 1440 and 390 on seed 30, 5 and 6/s on PTD, all… |
| 1064bd6c | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-I gate): ROUND6 ruling 12 (the item post window and S3's knocked-out defend… |
| 9e32efa2 | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-I gate): the gate table after all five fix-2 lanes (gates-fix2c): R1-R8, P1… |
| 75176599 | 2026-11-11 | yes | C8 | W1 | hand | r6(fix2-I gate): an item the board carries alone keeps a 300 ms post window (plan.j… |
| a13a9258 | 2026-11-11 | yes | C22 | P5 | rule | r6(fix2-A): aura-probe's reduced toggle waits on a synchronous predicate (an async… |
| 9d968b09 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix2-A): after the critic: a phone's pieces read on every moment (whole, off the… |
| e6192c00 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the chip fits at every width (from 720 to 1365 it cut 'Nassau Cannon',… |
| e0a67623 | 2026-11-11 | yes | not testable: gate run |  | hand | r6(fix2-I): after the critic, the record: MODES test 52 keeps I1's long-task gate a… |
| 88380cdb | 2026-11-11 | yes | C8 | W1 | rule | r6(fix2-I): R7 over four seeds (critic of I2): the shipped knobs pass every band on… |
| 6a24f270 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the transform title keeps 12 px from every card (a camera push carried… |
| 1c3a5f91 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): after the critic: each tower stands on its own lit stage (a wash of its… |
| d2d34d26 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-I): after the critic: a board-only shot between two scenes plays with the H… |
| d142911f | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-I): after the critic: every scene crop keeps its form's glow: crops are the… |
| 8f03347d | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): the move tip reads the Arena's figures as drawn and takes a spot beside… |
| 7bd476fa | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): after the critic: the phone call-out row avoids the actor tag (Arena or… |
| ce9c1755 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-A): a phone's second piece floors at 34 px (from 29): Katagami's counters r… |
| e7d3a90e | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-H): G1 after the critic: 119 of 180 fail (118 before; 4 Princeton TD phone… |
| b2f2d16c | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-I gate): S2 Mat 390 on the Princeton TD team (6/s, the vendored mailroom sh… |
| 820aecd6 | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-I gate): the gate table after fix pass 2 (I8): R1-R8, P1, P2, P4, S1, F1, M… |
| c12a2b5b | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): the last resort's near-flat growth (exp 0.1, the atelier on a wide scre… |
| 794043e0 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): the key light's solve grades each pixel once and bisects the brightness… |
| d8ab10a8 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the tag fades where it stands (was snapping onto the rival plate as it… |
| b8e11bf4 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): the transform push keeps the new tower whole first, then the rival shar… |
| 03b2d09c | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-A): bday.land's pieces ring its head; a phone's first piece holds the 40 px… |
| 0feb7997 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): a full transform scene's push reads the rival to the window's edge (the… |
| 7a1f209b | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): each level steps 1.10 over the one below on the drawn height, box and w… |
| 0e55a042 | 2026-11-11 | yes | C22 | P5 | rule | r6(fix2-A): drop the placement debug counters; aura-probe's STALL loads an address… |
| 07f5b37d | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): after the critic: the key light guards its blacks and highlights and ke… |
| bec553b9 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): the multiplier call-out is placed in the frame it is called (reduced, i… |
| 8507a104 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the window shift-free: a form card's damage disc stands left of the tow… |
| a1a46e2a | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-A): auras on the phone: a phone's one copy passes behind at 0.4 (the middle… |
| 208be9a3 | 2026-11-11 | yes | C17 | budgets | hand | r6(fix2-I): late card signatures on a loaded page (I7, code in dc4daa23's shared/ba… |
| dc4daa23 | 2026-11-11 | yes | not testable: record |  | rule | r6(fix2-I): REQUESTS, ROUND6 and MODES tell the truth (I6): REQUESTS :93 (the PHONE… |
| 4f49138a | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): a numeral's tags are kept inside the window from the frame it lands (me… |
| 5538b34b | 2026-11-11 | yes | C7 | W1 | rule | r6(fix2-I): an address that cannot play says why as the log's first entry, in the l… |
| ca54f8d6 | 2026-11-11 | yes | C8 | W1 | rule | r6(fix2-I): no HUD blink between two scenes of one batch (I4): a finished shot hand… |
| ee57a322 | 2026-11-11 | yes | C12 | K4 | hand | r6(fix2-A): auras: PTD's barrier a hex shell at 0.35 (scaffold off), pieces off fac… |
| 7f84e1d6 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): the phone whip judges where the camera lands (the painting's edge held… |
| 9243b62a | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): the lifted tab takes its short line ("T1, Rival first") beside the riva… |
| 748cf5c2 | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix2-H): G1 after fix pass 2: 118 of 180 fail with the new phone rows (foot line… |
| 86c29584 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r6(fix2-H): the stage and heroes after the second judging: a phone's rival hand sit… |
| 172131b9 | 2026-11-11 | yes | C17 | budgets | rule | r6(fix2-I): the form crops run in Princeton TD's one worker (I1): ptd-worker.js dra… |
| ccc42b90 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): the lifted tab clears both plates (short form beside the rival plate at… |
| 81137391 | 2026-11-11 | yes | C8 | W1 | rule | r6(fix2-I): the CPU never throws away a knockout in hand to build or upgrade (I2):… |
| 4b4af134 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the Mat card changes into the new tower: its window dissolves the old a… |
| 9879f6d2 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix2-R): reads, HUD and Tower UI: a cut's tag and reticle timed from its contact… |
| 76eab703 | 2026-11-11 | yes | C13 | browser walk | rule | r6(fix2-M): the Mat tag moves by translation only (--sh) and reads plates and leade… |
| 54ded855 | 2026-11-11 | yes | C7 | W1 | B30 | r6(fix2-I): FORMS_VERSION hashes only the rule-bearing fields (I3): an accent, labe… |
| 8c77bd35 | 2026-11-11 | yes | C25 | not testable: authored look | rule | r4/ex/og: refilm home and all 26 share loops on 21a676a7 (ex.12 fix round, swapped… |
| 88a6fd76 | 2026-11-11 | yes | not testable: gate run |  | rule | r6(fix1-I gate): the gate table after fix pass 1 (R1-R8, P1, P2, P4, A1, S1, F1, M1… |
| 723b10a6 | 2026-11-11 | yes | not testable: revert |  | rule | r6(fix1-I gate): back out the reduced cut reticle's 1600 ms (S3 reduced unchanged w… |
| 5374c347 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix1-I gate): the Mat's tag lets the card through where it stands on it (light 0… |
| 529010a0 | 2026-11-11 | yes | C12 | K4 | rule | r6(fix1-I gate): lanes R and C meet on the Mat: the Mat's tag honours a full shot's… |
| e0d2f865 | 2026-11-10 | yes | C22 | P5 | rule | r6(fix1-I): i-play.mjs takes OUT_DIR, HASH and TAG (the gate pass's hand battles la… |
| 0b7ee61f | 2026-11-10 | yes | C23 | R | B100 | r4/ex: Kevin's REQUESTS 587 answers: rows swap, siblings retired, signature test |
| 632bf23c | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): a turned figure's drawn box keeps its own size, its centre carried by t… |
| 3fc7598f | 2026-11-10 | yes | C25 | not testable: authored look | rule | r4/ex: ex.11 fix round: letter cells, hub-mark page, settled warm swap |
| 5c5de4c4 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-I): a knockout's wash is 0.12 (a phone's contact frame stepped 0.151 with t… |
| 2d044cf6 | 2026-11-10 | yes | not testable: decision or open |  | hand | r6(fix1-I): ROUND6 ruling 10 after the critic (sprite-drawn forms, formCut, every K… |
| 3c066dd6 | 2026-11-10 | yes | C8 | W1 | rule | r6(fix1-I): critic pass: every knockout blow's flash is the 0.15 wash plus the targ… |
| 9febf1b3 | 2026-11-10 | yes | C22 | P5 | rule | r6(fix1-A): aura-probe --transform scans S2 over every construction's burst (impact… |
| 9ef882f5 | 2026-11-10 | yes | C22 | P5 | rule | r6(fix1-A): three pieces read on every fielded card at 1440 (screenshot test): four… |
| f10ff7ad | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): S3 clear judges the impact too |
| 7e46b4dc | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): the tag's last spots are the open board's corners, and a follow with no… |
| e28cdf8f | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): the tag keeps off the reticle's corners (its legs at weight 4, its box… |
| d4c26482 | 2026-11-10 | yes | not testable: record |  | rule | r6(fix1-A): requests to ex: the Agent Machines fx.svg working copy does not parse;… |
| 2948abff | 2026-11-10 | yes | C12 | K4 | hand | r6(fix1-A): the construction gathers by position (pieces keep their size, the ring… |
| b80041d8 | 2026-11-10 | yes | C13 | browser walk | rule | r6(fix1-C): critic pass: the turn tab stands over a phone's open sheet (a sheet sto… |
| 07ca0174 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): the duel after the critic: a wide screen searches its painting row at 3… |
| 74903d59 | 2026-11-10 | yes | C22 | P5 | rule | r6(fix1-I): i5-frames polls on frames (the frozen clock holds timers) and steps int… |
| d312dab1 | 2026-11-10 | yes | C22 | P5 | rule | r6(fix1-I): probes: i4-diag counts the Mat's flyer and shoots the board after thaw;… |
| 1ef8b427 | 2026-11-10 | yes | C7 | W1 | rule | r6(fix1-I): a 4A/4B transform is headlined by its branch move (I2); FORMS_VERSION i… |
| 0744bcad | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): your hero's rest key reads its own picture: a subject whose graded mean… |
| f965b1ad | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): the contact shade and lift at the drawn scale (mpp x form scale); the g… |
| 70fb8c0f | 2026-11-10 | yes | C8 | W1 | rule | r6(fix1-I): a finishing scene adds its target's silhouette flash unless one already… |
| 5fcb3454 | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): a chip's edge shift rounds away from the edge (8 px, never 7) |
| 05b0b010 | 2026-11-10 | yes | C12 | K4 | hand | r6(fix1-A): a phone's busy hold spares an aura in its own beat (the act, a gather,… |
| b4f0e333 | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): the call-out leaves at the next pre-roll even mid-fade; the board retic… |
| 1f88c03e | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): arena-hero probe skips the forms walk where no tower stands |
| f3aa7043 | 2026-11-10 | yes | C13 | browser walk | rule | r6(fix1-C): a phone's call-out takes its own row under the number and its chips (th… |
| 035ee7bb | 2026-11-10 | yes | C8 | W1 | rule | r6(fix1-I): the console keys follow the shown view while busy (I3); the finishing b… |
| 55b51824 | 2026-11-10 | yes | C9 | browser walk | B43 | r6(fix1-I): freeze, step and thaw finish every shot: the recorder holds exactly wha… |
| e3462ddc | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-A): a phone's floor drawings lie whole in one unclipped host and its matter… |
| 8e2e16b7 | 2026-11-10 | yes | C13 | browser walk | rule | r6(fix1-C): HP numeral printed twice (reads at any HP); turn tab weighs the chosen… |
| 6487898b | 2026-11-10 | yes | C16 | P4 | hand | r6(fix1-C): strings for the turn tab's priority, a tower tip's key-1 headline and b… |
| ef8295e9 | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): reads leave over 120 ms; a Kit item or switch clears the last shot's re… |
| cf6027ca | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): a wide screen searches the painting row at 40% and 34% (the duel low in… |
| d1f683a1 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r4/ex: ex.10 fix round: hub-mark and glyph bands, foil lip, 20-row bake |
| c6202764 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): the scene's score stands inside the Arena's part-open top bar (no half-… |
| c3142c94 | 2026-11-10 | yes | C12 | K4 | hand | r6(fix1-A): pieces float round every fielded card (Princeton TD's star, accent spar… |
| 24f151b5 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-H): Princeton TD a hero at every form (compressed growth, form floor, rival… |
| 2f18e60f | 2026-11-10 | yes | not testable: record |  | rule | r6(fix1-A): BATTLE-REQUESTS: the pieces the Arena draws until the ex cards do, and… |
| fdffbbcc | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-R): board reads: the actor tag clears every read and stays on the open boar… |
| 584515e1 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(fix1-I): a tower's move scene shows the tower that fired (its form still, croppe… |
| 8fcd11db | 2026-11-10 | yes | C12 | K4 | rule | r6(fix1-A): a card whose merge leaves under three pieces wears its fx window's own… |
| 2b59b4f0 | 2026-11-10 | yes | C25 | not testable: authored look | rule | r4/ex: ex.9 fix round: rung ladder, warm lens, containment, rings and effects |
| fb158b8c | 2026-11-10 | yes | C16 | P4 | rule | r6(L5): the Tower's rule line and tooltips read the rules (a tower fires at its att… |
| 6b97ab96 | 2026-11-10 | yes | C8 | W1 | rule | r6(L1): rules tests for towers that fire (R3 shot and barrier per transform, the sp… |
| 3738f6bb | 2026-11-10 | yes | C25 | not testable: authored look | rule | r6(L4): heroes over 1.5 m trainers (2.1 m hero floor, forms to 1.15x), duel compose… |
| 234d1415 | 2026-11-10 | yes | C8 | W1 | rule | r6(L1): rules tests R1-R6 and the two Princeton TD fixtures (scripted, then Auto; 2… |
| e72f5a17 | 2026-11-10 | yes | not testable: record |  | rule | r4/play/REQUESTS.md: the site's requests for battle screen-reader and reduced-motio… |
| 2452924b | 2026-11-10 | yes | C25 | not testable: authored look | rule | r4/ex: round ex.9 fixes (front effects for Agent Pets, Kevin Wiki and Podium; Sandb… |
| 9e6e0cbe | 2026-11-10 | yes | not testable: record |  | rule | r4/ex/REQUESTS.md: the site's requests for the wall's keyboard and screen-reader fi… |
| de54fad5 | 2026-11-09 | yes | C25 | not testable: authored look | rule | r4/ex: round ex.8 fixes (chase legible, bake alpha and phones, small rung, ring cyc… |
| 8afcfbba | 2026-11-09 | yes | not testable: record |  | rule | r4/ex/NOTES.md: the ex.7 fix round's two strict checks |
| ca17613b | 2026-11-09 | yes | not testable: record |  | rule | r4/ex: the chase struck dark at rest (E10), Jarhead's ring detail; NOTES for the ex… |
| 3977abcd | 2026-11-09 | yes | C25 | not testable: authored look | rule | r4/ex/styles/breakout: one stud place on all 26, under the subject; a dense lane |
| 2d8d89d1 | 2026-11-08 | yes | C25 | not testable: authored look | rule | r4/play: engineer 20 (89) fixes: stingers lead their fade, late builds fade at the… |
| 62c65d4d | 2026-11-08 | yes | C25 | not testable: authored look | rule | r4/play: engineer 19 (85) fixes: short scenes timed by the carried stage pace, skip… |
| c41ea253 | 2026-11-08 | yes | C22 | P5 | rule | r4/ex/tools/ringlib.py: sheet() makes its output folder, so variety.py selftest run… |
| 0eac3c50 | 2026-11-07 | yes | C25 | not testable: authored look | rule | r4/ex/styles/breakout: the judges' round 5 fixes, re-baked on a2fbdac5 |
| 2da8b56d | 2026-11-07 | yes | C25 | not testable: authored look | rule | r4/ex/styles/breakout: the rest of the round 4 fixes |
| a2fbdac5 | 2026-11-07 | yes | not testable: decision or open |  | hand | r4/ex: Kevin's 11-07 answers: breakouts allowed, judged centring, Elo ex3 and Agent… |
| a8c14a53 | 2026-11-07 | yes | C25 | not testable: authored look | rule | r4/ex/styles/breakout: the judges' round 4 fixes |
| 1d5e5a12 | 2026-11-05 | yes | C25 | not testable: authored look | rule | r4/ex Breakout style, round 4: the judges' round 3 fixes |
| 198014ad | 2026-11-05 | yes | C25 | not testable: authored look | rule | r4/ex Breakout style, round 3: the judges' round 2 fixes |
| 855d8693 | 2026-11-05 | yes | C25 | not testable: authored look | rule | r4/ex Breakout style, round 2: the judges' fixes |
| 7aa9c000 | 2026-11-04 | no | not testable: snapshot |  | rule | Snapshot of the design rounds, 2026-11-04 night: check fixes before the push |
| 2a835b76 | 2026-11-03 | no | not testable: snapshot |  | rule | Snapshot of the design rounds, 2026-11-04 morning |
| 01339dd9 | 2026-11-08 | yes | C8 | W1 | B34 | r4/play: finisher: the phone rail fits the speaker key down to 360 px; card-check c… |
| 3bc364c1 | 2026-11-12 | yes | C9 | browser walk | B38 | r6(ship): runTurn ignores a second press while a turn is under way (engineer sittin… |
| 11b8d126 | 2026-11-12 | yes | C9 | browser walk | B41 | r6(ship): engineer-4 M-1 and LM-1. The deal watchdog counts visible time only and a… |
| 628a81ca | 2026-11-29 | no | C17 | budgets | B79 | r4/ex: a storyboard's panels take the subject's own cut, so its picture loads once |
| 3c2f91fc | 2026-11-28 | no | C17 | budgets | B79 | r4/ex: a picture that has loaded once counts as arrived while gallery.js swaps in i… |
| 5b56f0b0 | 2026-11-30 | no | C18 | phone gate | B84 | r4/ex: WebKit's face layers for a fine pointer only (desktop Safari); a touch scree… |
| 21a676a7 | 2026-11-11 | yes | C22 | P5 | B97 | r4/ex: wall-floor pairs neighbours in printed order (C26 on the swapped rows) |

## Rounds REQUESTS and NOTES items

| Item | Also | Class | Test | By | What |
| --- | --- | --- | --- | --- | --- |
| r3/battle/NOTES.md:10 |  | not testable: record |  | rule | docs or record |
| r3/battle/NOTES.md:18 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/NOTES.md:28 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/NOTES.md:35 |  | C8 | W1 | rule | battle rules and CPU |
| r3/battle/NOTES.md:50 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/NOTES.md:80 |  | not testable: record |  | hand | crew summary |
| r3/battle/NOTES.md:98 |  | not testable: record |  | hand | crew summary |
| r3/battle/NOTES.md:102 |  | not testable: record |  | hand | crew summary |
| r3/battle/NOTES.md:105 |  | C3 | P1 | hand | text-gate slips: internal names in shipped copy |
| r3/battle/NOTES.md:109 |  | C13 | browser walk | hand | layout shifts closed by the finisher |
| r3/battle/NOTES.md:116 |  | not testable: record |  | hand | fix-round summary |
| r3/battle/NOTES.md:151 |  | not testable: record |  | hand | fix-round summary |
| r3/battle/NOTES.md:204 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/NOTES.md:227 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/NOTES.md:233 |  | C8 | W1 | hand | footage light steps printed down (flash) |
| r3/battle/NOTES.md:239 |  | C8 | W1 | hand | a band's sweep read as flashes |
| r3/battle/NOTES.md:242 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/NOTES.md:283 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:287 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:391 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:414 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:423 |  | not testable: heading |  | hand | heading |
| r3/battle/NOTES.md:461 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:479 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:492 |  | not testable: heading |  | hand | heading |
| r3/battle/NOTES.md:564 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:597 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:601 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/NOTES.md:614 |  | not testable: record |  | rule | docs or record |
| r3/battle/NOTES.md:628 |  | not testable: record |  | rule | docs or record |
| r3/battle/NOTES.md:633 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r3/battle/NOTES.md:642 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r3/battle/NOTES.md:653 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/NOTES.md:656 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/NOTES.md:663 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/NOTES.md:664 |  | C25 | not testable: authored look | hand | landing spots of a scene |
| r3/battle/NOTES.md:668 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/NOTES.md:714 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r3/battle/NOTES.md:719 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r3/battle/REQUESTS.md:27 |  | C9 | browser walk | hand | an undo acted on a call-out it no longer held |
| r3/battle/REQUESTS.md:32 |  | C25 | not testable: authored look | hand | knockout look every frame |
| r3/battle/REQUESTS.md:33 |  | C16 | P4 | hand | a stale entry in the move spec |
| r3/battle/REQUESTS.md:34 |  | C13 | browser walk | hand | a number clamped to the card's edge |
| r3/battle/REQUESTS.md:35 |  | C8 | W1 | hand | a dark step between a scene and the arena |
| r3/battle/REQUESTS.md:36 |  | C25 | not testable: authored look | hand | crit split on the first hit only |
| r3/battle/REQUESTS.md:37 |  | C25 | not testable: authored look | hand | landing grammar |
| r3/battle/REQUESTS.md:38 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/REQUESTS.md:39 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/REQUESTS.md:40 |  | C25 | not testable: authored look | hand | scene ground from the card's world |
| r3/battle/REQUESTS.md:41 |  | C25 | not testable: authored look | hand | entrance beat timing |
| r3/battle/REQUESTS.md:42 |  | C20 | P5 | hand | a name that failed the strict build |
| r3/battle/REQUESTS.md:43 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:44 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:45 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:46 |  | C12 | K4 | rule | ink and occlusion |
| r3/battle/REQUESTS.md:47 |  | C8 | W1 | hand | a number that changed every frame |
| r3/battle/REQUESTS.md:48 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:51 |  | C8 | W1 | hand | footage brightness against flashes |
| r3/battle/REQUESTS.md:52 |  | C14 | A5, P2 | hand | stale derived thumbnails |
| r3/battle/REQUESTS.md:53 |  | not a defect: refactor |  | hand | duplicate helpers into the kit |
| r3/battle/REQUESTS.md:54 |  | not a defect: refactor |  | hand | duplicate helpers into the kit |
| r3/battle/REQUESTS.md:55 |  | not a defect: refactor |  | hand | duplicate helpers into the kit |
| r3/battle/REQUESTS.md:56 |  | C20 | P5 | hand | strict type errors stopped the build |
| r3/battle/REQUESTS.md:57 |  | C25 | not testable: authored look | hand | knockout timing in the core |
| r3/battle/REQUESTS.md:58 |  | C14 | A5, P2 | hand | stale derived share film |
| r3/battle/REQUESTS.md:59 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:60 |  | C22 | P5 | hand | a screenshot step without a timeout |
| r3/battle/REQUESTS.md:62 |  | C25 | not testable: authored look | hand | per-hit shake |
| r3/battle/REQUESTS.md:63 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:64 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/REQUESTS.md:65 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:66 |  | C8 | W1 | rule | at most five screen changes a second |
| r3/battle/REQUESTS.md:67 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/REQUESTS.md:69 |  | C22 | P5 | hand | the flash scan read undecoded video |
| r3/battle/REQUESTS.md:70 |  | C22 | P5 | hand | the flash scan read undecoded video |
| r3/battle/REQUESTS.md:71 |  | C22 | P5 | hand | the gate list never scanned entrances |
| r3/battle/REQUESTS.md:72 |  | C8 | W1 | hand | one target flash predicate |
| r3/battle/REQUESTS.md:73 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/REQUESTS.md:74 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/REQUESTS.md:75 |  | C25 | not testable: authored look | hand | tempo of a scene |
| r3/battle/REQUESTS.md:76 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/REQUESTS.md:77 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/REQUESTS.md:78 |  | C22 | P5 | hand | test cases keyed on the core only |
| r3/battle/REQUESTS.md:112 |  | C22 | P5 | hand | fixed waits under load |
| r3/battle/REQUESTS.md:129 |  | C8 | W1 | hand | screen changes a second |
| r3/battle/before/REQUESTS-r2.md:48 |  | C16 | P4 | hand | the trait label from the record |
| r3/battle/broadcast/NOTES.md:42 |  | C25 | not testable: authored look | rule | authored look |
| r3/battle/broadcast/NOTES.md:54 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/broadcast/NOTES.md:56 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/broadcast/NOTES.md:108 |  | not testable: heading |  | rule | fix-round heading |
| r3/battle/broadcast/NOTES.md:139 |  | not testable: gate run |  | rule | check-run record |
| r3/battle/broadcast/NOTES.md:215 |  | not testable: gate run |  | rule | check-run record |
| r3/cards/BATTLE-REQUESTS.md:8 | 6 more | C16 | P4 | hand | a receipt's line range |
| r3/cards/BATTLE-REQUESTS.md:31 | 6 more | C25 | not testable: authored look | hand | view transition of the arena cards |
| r3/cards/BATTLE-REQUESTS.md:32 | 6 more | C16 | P4 | hand | trait sentences card vs engine |
| r3/cards/NOTES.md:9 | 2 more | C13 | browser walk | hand | no-script, no-GPU and live paint agree |
| r3/cards/NOTES.md:18 | 2 more | C19 | P6 | hand | a class collision hid the Machine view's comments |
| r3/cards/NOTES.md:54 | 2 more | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r3/cards/NOTES.md:59 | 2 more | C12 | K4 | hand | scrolling text under fixed controls |
| r3/cards/NOTES.md:88 | 2 more | C12 | K4 | rule | ink and occlusion |
| r3/cards/NOTES.md:123 | 2 more | not testable: record |  | rule | docs or record |
| r3/cards/REQUESTS.md:15 | 6 more | not testable: decision or open |  | hand | lossless or lossy posters |
| r3/cards/REQUESTS.md:21 | 6 more | C12 | K4 | hand | band edge measured per surface |
| r3/cards/REQUESTS.md:24 | 6 more | C19 | P6 | rule | accessibility |
| r3/cards/REQUESTS.md:48 | 6 more | not testable: record |  | hand | docs |
| r3/cards/REQUESTS.md:55 | 6 more | C22 | P5 | hand | a check timed from the wrong event |
| r3/cards/REQUESTS.md:67 | 6 more | not a defect: refactor |  | hand | dead mask variable |
| r3/cards/REQUESTS.md:71 | 6 more | C16 | P4 | hand | battle cards and trait sentences from the card record |
| r3/cards/REQUESTS.md:79 | 6 more | C12 | K4 | rule | ink and occlusion |
| r3/cards/REQUESTS.md:93 | 2 more | C25 | not testable: authored look | hand | light peak behind the subject |
| r3/cards/REQUESTS.md:94 | 2 more | C3 | P1 | hand | shipped queries named third parties |
| r3/cards/REQUESTS.md:95 | 2 more | C25 | not testable: authored look | rule | authored look |
| r3/cards/REQUESTS.md:97 | 2 more | C22 | P5 | hand | the add preflight runs the media check |
| r3/cards/REQUESTS.md:100 | 2 more | not a defect: refactor |  | hand | a dead reveal element |
| r3/cards/REQUESTS.md:109 | 2 more | not testable: record |  | hand | engineer items carried elsewhere |
| r3/cards/REQUESTS.md:115 | 2 more | C25 | not testable: authored look | rule | authored look |
| r3/dir-illustration/REQUESTS.md:11 |  | not testable: decision or open |  | hand | lossless or lossy posters |
| r4/ex-emblem/NOTES.md:9 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex-emblem/NOTES.md:41 |  | C19 | P6 | hand | a type floor keeps 5:1 contrast under every line |
| r4/ex-scene/NOTES.md:9 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex-scene/NOTES.md:11 |  | not testable: gate run |  | rule | check-run record |
| r4/ex-scene/NOTES.md:144 |  | C13 | browser walk | hand | poster to live swap differed by 7-12% of pixels |
| r4/ex/BATTLE-REQUESTS.md:40 | 1 more | C16 | P4 | hand | the card call needs the face record |
| r4/ex/BATTLE-REQUESTS.md:41 | 1 more | C18 | phone gate | hand | a card's back promoted only while it turns |
| r4/ex/BATTLE-REQUESTS.md:50 |  | C16 | P4 | hand | a note repeated ten times in a record |
| r4/ex/BATTLE-REQUESTS.md:54 |  | C25 | not testable: authored look | hand | pieces the Arena needs from a card |
| r4/ex/BATTLE-REQUESTS.md:55 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/BATTLE-REQUESTS.md:56 |  | C20 | P5 | hand | an effect file that no longer parsed |
| r4/ex/BATTLE-REQUESTS.md:57 |  | C25 | not testable: authored look | hand | hairline arcs at piece size |
| r4/ex/NOTES.md:172 | 1 more | not testable: record |  | hand | frame description |
| r4/ex/NOTES.md:187 | 1 more | C13 | browser walk | hand | nothing round a card clips |
| r4/ex/NOTES.md:232 | 1 more | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:283 | 1 more | C18 | phone gate | hand | a per-frame custom property repainted the card |
| r4/ex/NOTES.md:292 | 1 more | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:296 | 1 more | not testable: heading |  | hand | heading |
| r4/ex/NOTES.md:317 | 1 more | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:349 | 1 more | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:356 | 1 more | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:363 | 1 more | C25 | not testable: authored look | hand | logo layer drawn alone (art tool) |
| r4/ex/NOTES.md:367 |  | C13 | browser walk | hand | a posed file sat on a box 2% off |
| r4/ex/NOTES.md:386 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:398 |  | C11 | K4 | rule | text fit |
| r4/ex/NOTES.md:404 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:462 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:544 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:555 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:556 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:557 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:558 |  | C25 | not testable: authored look | hand | card art |
| r4/ex/NOTES.md:559 |  | C3 | P1 | hand | a guest's name masked in a card picture |
| r4/ex/NOTES.md:560 |  | C11 | K4 | rule | text fit |
| r4/ex/NOTES.md:562 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:566 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:574 |  | C13 | browser walk | hand | an edge limit |
| r4/ex/NOTES.md:578 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:593 |  | C25 | not testable: authored look | hand | an etch washed the energy out |
| r4/ex/NOTES.md:601 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:616 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:618 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:623 |  | C16 | P4 | hand | one keyline decision for the rest and lens cuts |
| r4/ex/NOTES.md:625 |  | C22 | P5 | hand | specs split the roster as the build does |
| r4/ex/NOTES.md:626 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/NOTES.md:631 |  | not testable: record |  | rule | docs or record |
| r4/ex/NOTES.md:632 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:636 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:638 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:656 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:660 |  | C3 | P1 | rule | content rules |
| r4/ex/NOTES.md:662 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/NOTES.md:668 |  | C25 | not testable: authored look | hand | card art |
| r4/ex/NOTES.md:676 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:677 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:681 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:682 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:683 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:687 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:691 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:693 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:699 |  | not testable: record |  | hand | list of output sheets |
| r4/ex/NOTES.md:705 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:738 |  | not testable: decision or open |  | hand | not applied, not in the brief |
| r4/ex/NOTES.md:743 |  | not testable: decision or open |  | hand | not run |
| r4/ex/NOTES.md:756 |  | C15 | A2, P3 | rule | routes and negotiation |
| r4/ex/NOTES.md:775 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:798 |  | C25 | not testable: authored look | hand | keylines kept in new pictures |
| r4/ex/NOTES.md:808 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:846 |  | not testable: decision or open |  | hand | Kevin's picks installed |
| r4/ex/NOTES.md:851 |  | C16 | P4 | hand | a receipt named a gated reference |
| r4/ex/NOTES.md:870 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:891 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/NOTES.md:921 |  | not testable: record |  | hand | install record |
| r4/ex/NOTES.md:924 |  | C3 | P1 | hand | words the scans reject reworded |
| r4/ex/NOTES.md:946 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:954 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/NOTES.md:964 | 1 more | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:968 | 1 more | not testable: record |  | hand | install record |
| r4/ex/NOTES.md:970 | 1 more | not testable: record |  | hand | install record |
| r4/ex/NOTES.md:982 | 1 more | not testable: decision or open |  | hand | open measurement |
| r4/ex/NOTES.md:983 | 1 more | not testable: decision or open |  | hand | open measurement |
| r4/ex/NOTES.md:1001 | 1 more | not testable: decision or open |  | hand | open measurement |
| r4/ex/NOTES.md:1013 | 1 more | not testable: decision or open |  | hand | open, another lane's |
| r4/ex/NOTES.md:1014 | 1 more | not testable: record |  | hand | install record |
| r4/ex/NOTES.md:1015 | 1 more | C12 | K4 | hand | pictures shrink to keep out of the text |
| r4/ex/NOTES.md:1057 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:1087 |  | not testable: record |  | hand | centring by judgement |
| r4/ex/NOTES.md:1109 |  | not testable: gate run |  | hand | re-check record |
| r4/ex/NOTES.md:1123 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1149 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:1169 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1176 |  | C22 | P5 | hand | a check blind to clips inside the card |
| r4/ex/NOTES.md:1179 |  | not testable: record |  | rule | docs or record |
| r4/ex/NOTES.md:1183 |  | not testable: record |  | hand | lanes' summary |
| r4/ex/NOTES.md:1184 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:1193 |  | not testable: decision or open |  | hand | open engineer items |
| r4/ex/NOTES.md:1218 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1223 |  | C16 | P4 | hand | a receipt that said what it prints |
| r4/ex/NOTES.md:1238 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:1242 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1284 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1292 |  | C22 | P5 | hand | one command adds a card |
| r4/ex/NOTES.md:1293 |  | not testable: record |  | rule | docs or record |
| r4/ex/NOTES.md:1298 |  | not testable: record |  | hand | lanes' summary |
| r4/ex/NOTES.md:1337 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:1353 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:1369 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:1370 |  | not testable: gate run |  | rule | check-run record |
| r4/ex/NOTES.md:1375 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1385 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:1386 |  | C17 | budgets | hand | a lens decodes its frame on hover or focus |
| r4/ex/NOTES.md:1387 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:1388 |  | C18 | phone gate | hand | containment as a relayout boundary |
| r4/ex/NOTES.md:1391 |  | C22 | P5 | hand | the bake check compares every atlas with its hash |
| r4/ex/NOTES.md:1395 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1399 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/NOTES.md:1400 |  | C25 | not testable: authored look | hand | chase motif ends |
| r4/ex/NOTES.md:1401 |  | C9 | browser walk | hand | a lens opened mid-decode swaps when it lands |
| r4/ex/NOTES.md:1409 |  | C22 | P5 | hand | the bake check is never vacuous |
| r4/ex/NOTES.md:1441 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/ex/NOTES.md:1454 |  | not testable: decision or open |  | hand | Kevin's picks change the test |
| r4/ex/NOTES.md:1462 |  | C13 | browser walk | hand | the lens tray scrolled away under 1056 px |
| r4/ex/NOTES.md:1467 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/NOTES.md:1470 |  | C22 | P5 | hand | a logo test the mark could pass alone |
| r4/ex/NOTES.md:1485 |  | not testable: gate run |  | hand | frame A/B record |
| r4/ex/NOTES.md:1486 |  | C10 | phone gate, H4 | rule | bounded pools |
| r4/ex/REQUESTS.md:155 | 1 more | C11 | K4 | hand | trait rules set four lines |
| r4/ex/REQUESTS.md:162 | 1 more | C22 | P5 | hand | a test that a ground is its plate's shader |
| r4/ex/REQUESTS.md:163 | 1 more | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:202 | 1 more | C22 | P5 | hand | the franchise scan read scratch folders |
| r4/ex/REQUESTS.md:207 | 1 more | C22 | P5 | hand | a test that no longer applied |
| r4/ex/REQUESTS.md:222 | 1 more | C25 | not testable: authored look | hand | tilt variables |
| r4/ex/REQUESTS.md:223 | 1 more | C18 | phone gate | rule | layers and GPU memory on WebKit |
| r4/ex/REQUESTS.md:225 | 1 more | C16 | P4 | hand | every printed number is the battle's (multiplier tokens) |
| r4/ex/REQUESTS.md:227 | 1 more | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:228 | 1 more | C12 | K4 | hand | keep-outs rerun |
| r4/ex/REQUESTS.md:231 | 1 more | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:233 | 1 more | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:235 | 1 more | C16 | P4 | hand | Play held for a card the battle lacks |
| r4/ex/REQUESTS.md:244 | 1 more | C12 | K4 | hand | keep-out pixels at their mechanism |
| r4/ex/REQUESTS.md:261 | 1 more | C3 | P1 | hand | the previous site's mark in a shipped crop |
| r4/ex/REQUESTS.md:262 | 1 more | C25 | not testable: authored look | hand | window size |
| r4/ex/REQUESTS.md:263 | 1 more | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:264 | 1 more | C25 | not testable: authored look | hand | zone map |
| r4/ex/REQUESTS.md:265 | 1 more | C11 | K4 | hand | trait rules short enough to print whole |
| r4/ex/REQUESTS.md:266 | 1 more | C11 | K4 | hand | name fit written per card |
| r4/ex/REQUESTS.md:268 | 1 more | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:272 | 1 more | C16 | P4 | hand | battle roster printed other numbers than the cards |
| r4/ex/REQUESTS.md:278 | 1 more | C18 | phone gate | hand | tilt layerize cost |
| r4/ex/REQUESTS.md:283 | 1 more | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/REQUESTS.md:311 | 1 more | C16 | P4 | hand | Kevin's order as one record |
| r4/ex/REQUESTS.md:313 | 1 more | C18 | phone gate | hand | a waiting copy rasterized the wall's subject |
| r4/ex/REQUESTS.md:315 | 1 more | C14 | A5, P2 | hand | derived grounds and posters stale after art |
| r4/ex/REQUESTS.md:316 | 1 more | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:321 | 1 more | C19 | P6 | rule | accessibility |
| r4/ex/REQUESTS.md:323 | 1 more | C16 | P4 | hand | Play handed teams with other numbers than printed |
| r4/ex/REQUESTS.md:328 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:330 |  | not testable: record |  | hand | doc correction |
| r4/ex/REQUESTS.md:331 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:339 |  | C25 | not testable: authored look | hand | art band axis |
| r4/ex/REQUESTS.md:344 |  | not testable: decision or open |  | hand | left by instruction |
| r4/ex/REQUESTS.md:348 |  | not testable: decision or open |  | hand | Kevin's direction |
| r4/ex/REQUESTS.md:360 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:372 |  | C17 | budgets | hand | subject cut ladders |
| r4/ex/REQUESTS.md:373 |  | C17 | budgets | hand | subject srcset |
| r4/ex/REQUESTS.md:374 |  | C17 | budgets | hand | the ladder cut for the drawn size |
| r4/ex/REQUESTS.md:377 |  | C18 | phone gate | hand | radius on the card's parts for the tilt |
| r4/ex/REQUESTS.md:378 |  | C18 | phone gate | hand | an SVG filter relaid out on every repaint |
| r4/ex/REQUESTS.md:379 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:380 |  | C22 | P5 | hand | one command adding a card left the check red |
| r4/ex/REQUESTS.md:381 |  | C12 | K4 | hand | a hovered card's stacking group |
| r4/ex/REQUESTS.md:382 |  | C17 | budgets | hand | the ladder cut for the drawn size |
| r4/ex/REQUESTS.md:383 |  | C14 | A5, P2 | hand | stale share films |
| r4/ex/REQUESTS.md:384 |  | not testable: decision or open |  | hand | needs consent |
| r4/ex/REQUESTS.md:385 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:386 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:387 |  | C14 | A5, P2 | hand | stale derived posters |
| r4/ex/REQUESTS.md:388 |  | C6 | A4, P5 | hand | the lens's side state on flip |
| r4/ex/REQUESTS.md:389 |  | C17 | budgets | rule | what is fetched, and when |
| r4/ex/REQUESTS.md:390 |  | C11 | K4 | hand | name fit from the face title |
| r4/ex/REQUESTS.md:391 |  | C22 | P5 | hand | a ring count in E14b |
| r4/ex/REQUESTS.md:392 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:394 |  | C12 | K4 | hand | keep-out limits |
| r4/ex/REQUESTS.md:395 |  | C17 | budgets | hand | subject srcset |
| r4/ex/REQUESTS.md:396 |  | C18 | phone gate | hand | radius on the card's parts for the tilt |
| r4/ex/REQUESTS.md:397 |  | C18 | phone gate | hand | frost as a raster |
| r4/ex/REQUESTS.md:398 |  | C22 | P5 | hand | a test reading icons as sources |
| r4/ex/REQUESTS.md:399 |  | C17 | budgets | hand | cut ladder |
| r4/ex/REQUESTS.md:400 |  | C20 | P5 | hand | every logo parses as XML |
| r4/ex/REQUESTS.md:401 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:402 |  | C22 | P5 | hand | a test for a waiting card's twin |
| r4/ex/REQUESTS.md:403 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:404 |  | C14 | A5, P2 | hand | stale share films |
| r4/ex/REQUESTS.md:405 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/REQUESTS.md:406 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:407 |  | C6 | A4, P5 | hand | the lens's side state on flip |
| r4/ex/REQUESTS.md:408 |  | not testable: decision or open |  | hand | left unwired |
| r4/ex/REQUESTS.md:409 |  | C11 | K4 | hand | name fit from the face title |
| r4/ex/REQUESTS.md:410 |  | C22 | P5 | hand | a ring count in E14b |
| r4/ex/REQUESTS.md:411 |  | C10 | phone gate, H4 | rule | bounded pools |
| r4/ex/REQUESTS.md:412 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:419 |  | C25 | not testable: authored look | hand | tilt grey |
| r4/ex/REQUESTS.md:425 |  | C25 | not testable: authored look | hand | effect emitters |
| r4/ex/REQUESTS.md:427 |  | C25 | not testable: authored look | hand | chase foil |
| r4/ex/REQUESTS.md:429 |  | C16 | P4 | hand | the face record pins its source |
| r4/ex/REQUESTS.md:432 |  | C12 | K4 | hand | what slip edges |
| r4/ex/REQUESTS.md:433 |  | C16 | P4 | hand | move names that are numbers |
| r4/ex/REQUESTS.md:447 |  | C25 | not testable: authored look | hand | gloss level |
| r4/ex/REQUESTS.md:450 |  | C25 | not testable: authored look | hand | face rendered at zoom 2 |
| r4/ex/REQUESTS.md:451 |  | C3 | P1 | rule | content rules |
| r4/ex/REQUESTS.md:452 |  | C3 | P1 | rule | content rules |
| r4/ex/REQUESTS.md:453 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:454 |  | C22 | P5 | hand | the add preflight names a missing research entry |
| r4/ex/REQUESTS.md:478 |  | not testable: decision or open |  | hand | held lines |
| r4/ex/REQUESTS.md:493 |  | C14 | A5, P2 | hand | cuts graded against a keep-out file by hash |
| r4/ex/REQUESTS.md:513 |  | not testable: gate run |  | hand | strict check record |
| r4/ex/REQUESTS.md:516 |  | not testable: record |  | hand | install record |
| r4/ex/REQUESTS.md:518 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/REQUESTS.md:519 |  | not testable: record |  | hand | install record |
| r4/ex/REQUESTS.md:535 |  | C25 | not testable: authored look | hand | flow of the grounds |
| r4/ex/REQUESTS.md:552 |  | not testable: record |  | hand | information |
| r4/ex/REQUESTS.md:553 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:554 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:555 |  | C22 | P5 | hand | the specs' allowlist indexes shipped frames |
| r4/ex/REQUESTS.md:556 |  | C16 | P4 | hand | a logo layer named at a doubled path |
| r4/ex/REQUESTS.md:557 |  | C12 | K4 | rule | ink and occlusion |
| r4/ex/REQUESTS.md:558 |  | C16 | P4 | hand | effect kinds match the drawn effects |
| r4/ex/REQUESTS.md:559 |  | not testable: decision or open |  | hand | another lane's |
| r4/ex/REQUESTS.md:560 |  | C12 | K4 | hand | subject map information |
| r4/ex/REQUESTS.md:561 |  | C25 | not testable: authored look | hand | alternates at the picked size |
| r4/ex/REQUESTS.md:562 |  | C22 | P5 | hand | the allowlist did not read the host's ignore file |
| r4/ex/REQUESTS.md:563 |  | C12 | K4 | hand | effects read against the subject |
| r4/ex/REQUESTS.md:564 |  | C22 | P5 | rule | checks that cannot pass vacuously |
| r4/ex/REQUESTS.md:565 |  | C9 | browser walk | hand | a pack's last landing split across frames |
| r4/ex/REQUESTS.md:566 |  | not testable: decision or open |  | hand | product decision |
| r4/ex/REQUESTS.md:567 |  | not testable: record |  | hand | API notes |
| r4/ex/REQUESTS.md:568 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/REQUESTS.md:577 |  | not testable: gate run |  | hand | strict check record |
| r4/ex/REQUESTS.md:578 |  | C25 | not testable: authored look | hand | ground window |
| r4/ex/REQUESTS.md:580 |  | C22 | P5 | hand | the stair-step gate in test-art |
| r4/ex/REQUESTS.md:581 |  | C22 | P5 | hand | ignored paths agree with the host |
| r4/ex/REQUESTS.md:583 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:585 |  | C22 | P5 | hand | the add tool crashed on a new id |
| r4/ex/REQUESTS.md:587 |  | not testable: decision or open |  | hand | decisions for Kevin |
| r4/ex/REQUESTS.md:591 |  | C15 | A2, P3 | rule | routes and negotiation |
| r4/ex/REQUESTS.md:592 |  | C10 | phone gate, H4 | rule | bounded pools |
| r4/ex/REQUESTS.md:593 |  | C16 | P4 | hand | plan labels named old pictures |
| r4/ex/REQUESTS.md:594 |  | C16 | P4 | hand | a receipt that said what it prints |
| r4/ex/REQUESTS.md:596 |  | not testable: decision or open |  | rule | open, deferred or owner item |
| r4/ex/REQUESTS.md:597 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:598 |  | C16 | P4 | hand | effect records match what prints |
| r4/ex/REQUESTS.md:599 |  | C22 | P5 | hand | a placement test tightened |
| r4/ex/REQUESTS.md:600 |  | not testable: gate run |  | hand | measured information |
| r4/ex/REQUESTS.md:601 |  | C10 | phone gate, H4 | rule | bounded pools |
| r4/ex/REQUESTS.md:602 |  | C13 | browser walk | rule | nothing leaves the screen, nothing shifts |
| r4/ex/REQUESTS.md:605 |  | C25 | not testable: authored look | rule | authored look |
| r4/ex/REQUESTS.md:606 |  | C17 | budgets | hand | no rule for far cards yet |
| r4/ex/REQUESTS.md:611 |  | C25 | not testable: authored look | hand | pack fan |
| r4/ex/REQUESTS.md:614 |  | C17 | budgets | hand | far cards marked by the release |
| r4/ex/REQUESTS.md:617 |  | C25 | not testable: authored look | hand | row profiles |
| r4/ex/REQUESTS.md:618 |  | C25 | not testable: authored look | hand | text band sweep |
| r4/ex/REQUESTS.md:619 |  | C10 | phone gate, H4 | rule | bounded pools |
| r4/ex/REQUESTS.md:624 |  | not testable: record |  | hand | docs |
| r4/ex/REQUESTS.md:625 |  | C22 | P5 | hand | one command adds a card |
| r4/ex/REQUESTS.md:627 |  | not testable: decision or open |  | hand | left for the next round |
| r4/ex/REQUESTS.md:633 |  | C25 | not testable: authored look | hand | naming bands |
| r4/ex/REQUESTS.md:634 |  | C25 | not testable: authored look | hand | band art |
| r4/ex/REQUESTS.md:635 |  | not testable: record |  | hand | information |
| r4/ex/REQUESTS.md:636 |  | C14 | A5, P2 | hand | bake again after a border change |
| r4/ex/REQUESTS.md:650 |  | not testable: decision or open |  | hand | question to Kevin |
| r4/ex/REQUESTS.md:651 |  | not testable: decision or open |  | hand | question to Kevin |
| r4/play/REQUESTS.md:54 |  | C7 | W1 | hand | own-key mode lookup and a kept failure reason |
| r4/play/REQUESTS.md:82 |  | C25 | not testable: authored look | rule | authored look |
| r4/play/REQUESTS.md:94 |  | C17 | budgets | rule | what is fetched, and when |
| r4/play/REQUESTS.md:96 |  | C1 | W4 | rule | anchored patches |
| r4/play/REQUESTS.md:103 |  | not testable: record |  | hand | record |
| r4/play/REQUESTS.md:106 |  | C9 | browser walk | rule | re-entrancy or a late event |
| r4/play/REQUESTS.md:114 |  | not testable: gate run |  | hand | judge sitting |
| r4/play/REQUESTS.md:121 |  | C9 | browser walk | rule | re-entrancy or a late event |
| r4/play/REQUESTS.md:141 |  | C1 | W4 | rule | anchored patches |
| r4/play/REQUESTS.md:157 |  | not testable: heading |  | rule | fix-round heading |
| r4/play/REQUESTS.md:158 |  | not testable: decision or open |  | hand | open for the next round |
| r4/play/REQUESTS.md:167 |  | not testable: decision or open |  | hand | open for the next round |
| r4/play/REQUESTS.md:174 |  | not testable: decision or open |  | hand | open for the next round |
| r4/play/REQUESTS.md:181 |  | not testable: decision or open |  | hand | open for the next round |
| r4/stage/figures/REQUESTS.md:2 |  | C12 | K4 | rule | ink and occlusion |
| r4/studio/NOTES.md:5 |  | not testable: record |  | rule | docs or record |
| r4/studio/NOTES.md:10 |  | C1 | W4 | hand | seal edits as the whole difference from base |
| r4/studio/NOTES.md:21 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/studio/NOTES.md:41 |  | not testable: gate run |  | rule | check-run record |
| r4/studio/NOTES.md:47 |  | not testable: gate run |  | rule | check-run record |
| r4/studio/NOTES.md:75 |  | not testable: revert |  | hand | trials reverted |
| r4/studio/NOTES.md:98 |  | not testable: decision or open |  | hand | open measurement |
| r4/studio/NOTES.md:105 |  | not testable: decision or open |  | hand | still stand-ins |
| r4/studio/NOTES.md:116 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/studio/NOTES.md:166 |  | not testable: revert |  | hand | trials reverted |
| r4/studio/NOTES.md:201 |  | not testable: record |  | rule | judges' scores; the fixes they ordered have their own rows |
| r4/studio/REQUESTS.md:9 |  | C1 | W4 | hand | seal edits as the whole difference from base |
| r4/studio/REQUESTS.md:15 |  | C25 | not testable: authored look | hand | rings redrawn |
| r4/studio/REQUESTS.md:20 |  | C25 | not testable: authored look | hand | window light |
| r4/studio/REQUESTS.md:36 |  | C12 | K4 | rule | ink and occlusion |
| r4/studio/REQUESTS.md:37 |  | C13 | browser walk | rule | nothing leaves the screen, nothing shifts |
| r4/studio/REQUESTS.md:59 |  | not testable: decision or open |  | hand | open measurement |
| r4/studio/REQUESTS.md:66 |  | C16 | P4 | hand | a sprite kept a deleted seal |
| r4/studio/REQUESTS.md:69 |  | C16 | P4 | hand | records change with the box |
| r4/studio/REQUESTS.md:83 |  | C25 | not testable: authored look | hand | window light |
| r4/studio/REQUESTS.md:84 |  | C12 | K4 | hand | effects over moved pictures |
| r4/studio/REQUESTS.md:90 |  | C25 | not testable: authored look | rule | authored look |
| r4/studio/REQUESTS.md:91 |  | C25 | not testable: authored look | hand | front effect drafts |
| r4/studio/REQUESTS.md:114 |  | C1 | W4 | hand | seal and name hunks clean against the source |
| r4/studio/REQUESTS.md:129 |  | C22 | P5 | hand | the ring read with the cost ladder on |
| r4/studio/REQUESTS.md:137 |  | C25 | not testable: authored look | rule | authored look |

## Kevin-Wiki notes

| Note | Class | Test | What |
| --- | --- | --- | --- |
| 20261105T050415Z | C3 | P1 | GPS-tagged pictures still served by the retired site's deployment (other codebase; this repo's guard is scrip… |
| 20261107T113910Z | C16 | P4 | card faces linked repositories that 404 for visitors |
| 20261109T180018Z | C2 | W4, P7 | a plain sync pulled unreviewed round work |
| 20261110T023522Z | not testable: decision or open |  | release scope decision |
| 20261110T085400Z | not testable: record |  | release record |
| 20261113T040718Z | C10 | phone gate, H4 | the phone canvas race (B44) shipped |
| 20261201T035536Z | not testable: other codebase |  | another project's fix |
