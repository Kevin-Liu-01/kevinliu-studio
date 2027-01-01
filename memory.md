# memory.md

Append-only log of agent sessions in this repo. Newest last. Never rewrite earlier entries.

## 2026-11-05: the repo is created (merge run, Claude Code)

- **Type**: build
- **Asked**: Kevin, 2026-11-05: "a new dedicated repo that ill swap into kevinliu.studio ... with all better
  seo/geo/aeo, conntext, docs, and analytics integrations. a nnew codebase with new look and everything, in one repo".
- **Goals as stated back**: 26 ex-quality cards with real logos and real-feature moves; one battle engine with Mat
  and Arena; ElevenLabs sound only for the visitor's own actions; Claude of Tanks with the A-wedge hero tank.
- **Changed**: everything (new repo). Astro 7 static site; `scripts/sync.mjs` pulls r4/ex, r4/sound, r4/play with r3
  media; `src/lib/cards.ts` prints cards with the rounds' own markup.js at build; twins, llms files, JSON-LD,
  sitemap, robots; Vercel Analytics and Speed Insights behind DNT/GPC; `scripts/verify-build.mjs` release guard;
  docs/.
- **Decisions** (reversible): Astro over Next.js (no client framework needed); gallery music loop off; the battle's
  card swap and the eight new cards' registration wait for battle-r4b; essays not ported; bio line from the previous
  site's llms.txt.
- **Open**: PostHog (ask Kevin); battle card swap and 26-card battle; battle sound (battle-r4b); k4 art and variety
  runs still writing r4/ex (rerun `pnpm sync`); GitHub repo, Vercel project and the swap need Kevin's yes.

## 2026-11-05: review fixes, Kevin's answers (merge run, Claude Code)

- **Type**: fix + content
- **Asked**: Kevin, 2026-11-05: "1. just vercel 2. [his bio] 3. lets fix the email yeah to use kevinliu.studio.
  4. approved" (4 approves the first deploy and the swap).
- **Review**: five-lens adversarial review (wf_90550a5f-71b), each finding checked by a skeptic. Fixed every confirmed
  finding except the 320px Arena rail and the home wall's lack of `<a>` links to card pages (both low; open below).
- **Changed**: `src/pages/SKILL.md` moved to `src/SKILL.md` (Astro published it and the build failed); `vercel.json`
  rewritten as one `routes` list so `Accept: text/markdown` runs before the filesystem, plus redirects for the old
  site's `/en`, resume and `projects.md`; `scripts/sync.mjs` now plans, scans and only then writes, removes only files
  the last lock listed, fails on missing named files, drops two captures (Elo sign-in, Turboslide credit), paints out
  the General Translation line in two Elo captures, fixes the Prototemplate clip path, the probe's `<base>`, the
  reduced-motion pack reveal, battle tab titles and the phone h1; `scripts/location.mjs` checks WebP/PNG EXIF, XMP
  and video location atoms in both the sync and the guard; `/battle/arena.md`; 404 noindex; Person node on card and
  battle pages; per-card schema types; `sameAs` only for a card's own repo; skip link, focus after a mode switch,
  footer Machine button on phones, dock scroll padding; the card font inlined only on room pages.
- **Content**: `/about` is Kevin's bio word for word (`ABOUT` in `src/lib/site.ts`); `BIO` is a third-person line
  without the employer; email `hello@kevinliu.studio` (the domain has no MX record yet); analytics stay Vercel only.
- **Open**: Arena rail at 320px; wall cards as real links; agent-docs kit should learn Astro's routed `src/pages`;
  mail for kevinliu.studio.

## 2026-11-05: first deploy and the swap (merge run, Claude Code)

- **Type**: deploy
- **Ran**: private GitHub repo `Kevin-Liu-01/kevinliu-studio`; Vercel project `kevinliu-studio` in kl01s-projects;
  smoke test and browser check on `kevinliu-studio.vercel.app`; moved `www.kevinliu.studio` (and with it the apex,
  kevinliu.biz and kevin-liu.tech, which redirect to www) from `kevin-portfolio`; smoke test on www passes;
  PortfolioMon-Showdown `main` 8822911 (own-domain merge plus copy) deployed to portfoliomon.kevinliu.studio.
- **Rollback**: docs/deploy.md, target `kevin-portfolio-iv0ewmkqn`.
- **Open**: Kevin retires `kevin-portfolio-2-eight.vercel.app` (project `kevin-portfolio-2`, still 200 on 2026-11-05);
  Search Console and Bing sitemap submission; mail for kevinliu.studio; battle-r4b merge; Arena rail at 320px; wall
  cards as links; agent-docs kit and Astro `src/pages`.

## 2026-11-05: performance and pops (perf/no-pops, Claude Code)

- **Type**: perf + fix
- **Asked**: Kevin, 2026-11-05: "also make the website a lot more performant and better using guillermo rauches
  website improver" (the `ui-recording-timeline` skill, rauchg/skills 40f2a05, now in `~/.claude/skills`).
- **Measured**: previews `kevinliu-studio-ompzcprnp` (main 9c6dcba) and `kevinliu-studio-ayb2lpyyy` (52617e8; eaaa07e only adds
  the header spacers, smoke-tested at `kevinliu-studio-bdtg9om9u`), 3 runs
  per page at 1440 and 390; paint timelines of local runs. Load average 300 to 500 throughout: timings are inflated,
  order and counts are not. Table in `docs/performance.md`.
- **Pops removed**: the wall painting in six waves (posters, subjects and logos arriving after the cards; 131 eager
  images) now paints whole once its first screen decodes; the pale View Transition crossfade on every card-to-home
  return (`rituals.css` on card pages); the header's links jumping about 90 px between `/` and every other page;
  the sound icon flipping after the kit booted; a header-only shell before the wall on return to `/`.
- **INP**: the first card press spent 5.5 s inside the sound kit's first `AudioContext` (the browser waits on its
  audio service starting); a silent context at idle moves that off the press: pointerdown 5,680 ms to 48 ms at 1440.
  At 390 the remaining 600 to 800 ms is presentation delay at DPR 3 on this Mac's GPU, not script; check Speed
  Insights after shipping.
- **Bytes**: card pages 38.7 to 13.1 KB of HTML (gzip), home 63.9 to 38.4 KB; one 27.5 KB face instead of 45 KB plus
  41 KB inline; every named stylesheet and script immutable by content address.
- **Also**: Arena rail fits 320 px; wall cards link to their pages; battle keys transition only transform;
  `scripts/paint-capture.mjs` (agent-browser `record` stops when its encoder lags on a loaded Mac); smoke takes
  `VERCEL_OIDC_TOKEN`; `sync --check` names files.
- **Open**: battle round (r4/play, other session): the 627 KB `kit.js` bundle boots the board 2.7 s before the deal,
  a 1.9 s blank behind its font gate, the interface vanishing after each cutscene, Arena pads shown then removed, the
  move list sliding over the cards at 390; the lens's Escape drops its action bar a frame before the dissolve;
  `vendor/ex/fonts/katagami-sans-cards.woff2` is now unused (drop it at a sync only after the Portfolio
  redesign session reports the k6 `r4/ex` install done; no `pnpm sync` before then); not shipped: needs Kevin's yes to
  merge to `main`, which deploys production.
- **Shipped** (2026-11-06): Kevin said "Yes, ship it". `main` was pushed to 0d8fb9d at 10:02; production deployment
  `kevinliu-studio-35wc6c87l` is Ready on www.kevinliu.studio, www.kevinliu.biz and www.kevin-liu.tech, and
  `node scripts/smoke.mjs https://www.kevinliu.studio` passes (the face and `ui.css?v=` serve immutable). Next: read
  Speed Insights for real-device INP and LCP once traffic arrives.

## 2026-11-06: phones' memory (fix/mobile-memory, Claude Code)

- **Type**: fix (perf)
- **Asked**: Kevin, 2026-11-06: "and then deploying it! also it crashes on mobile a lot".
- **Base**: production `kevinliu-studio-35wc6c87l` serves exactly a build of `origin/main` 0d8fb9d (home HTML
  byte-identical, same 13 `?v=` addresses); `perf/no-pops` is the same code plus a memory.md note.
- **Found** (WebKit at iPhone 14): 189 MB of canvas on the wall (a 4096 shared WebGL canvas plus 52 card canvases kept
  off screen), about 190 MB of WebContent in filter buffers (the cracks' glow covers each card), the next pack rastered
  in 3D on the stage, all pictures decoded at idle, the battle's preloaded clips never released, and the wall and the
  battle kept alive in the back-forward cache.
- **Changed**: `scripts/phone-memory.mjs` (`PHONE` patches to ground.js, rituals.js, kit.js, applied by the sync after
  `TRANSFORMS` or on their own, with the lock updated; the guard fails a build without them); `index.astro` (lazy
  pictures on touch, `data-far` filters); `site.css`; `Release.astro` on the wall and battle; `scripts/memory/` (the
  soak harness); docs/performance.md Memory, docs/sync.md, AGENTS.md.
- **Measured**: docs/performance.md, Memory. iPhone 14 WebContent peak 739 → 471 MB, GPU peak 1,208 → 882 MB, canvas
  187 → 43 MB; settled wall GPU 820 → 540, WebContent 345 → 180 MB. No crash in any soak.
- **Open**: the Arena holds about 400 MB of WebContent and two WebGL contexts (r4/play board and kit); `pnpm check`
  fails on main already (astro check does not support TypeScript 7); not pushed or deployed: Kevin's call.
- **Checked** (2026-11-07, preview `kevinliu-studio-7lpwp37lc` and local dists of 4df1e39 and 0d8fb9d side by side):
  memory, layout, cards, battle and code review, each failure adversarially verified; nothing blocking. CLS 0 at 1440
  and 390; all card interactions and both battles pass with no new console errors; every lock hash and patch
  reproduces. Same-run 820 s soak: wall WebContent fix 307 → 864 vs before 538 → 1,272 MB, GPU peak 1,046 vs 2,012 MB;
  the low-memory warning released both, so "levels off" in docs/performance.md now reads "rises more slowly".
  Known, not blocking: on touch a fast jump shows a card's art up to about 1 s late (lazy pictures); on desktop a
  long jump can paint one or two frames without card filters (`data-far`). Not covered: real Safari's
  back-forward cache (Chromium's real cache path passes). Harness: Relay's playwright-core is now 1.63 (needs
  webkit-2359, not installed); use Prototemplate's 1.62.1, and soak.mjs counts other agents' WebKit processes.
- **Shipped** (2026-11-07): Kevin said "approved all". Rollback target `kevinliu-studio-35wc6c87l` (docs/deploy.md).

## 2026-11-07: search, answers and share cards (seo/aeo, Claude Code)

- **Type**: feature (SEO, AEO, GEO)
- **Asked**: Kevin, 2026-11-07 02:28: "massively improve my seo and geo and aeo and include more about myself in the
  llms.txt. also use og:images in all my links. and make more links!"
- **Changed**: `src/lib/schema.ts` (one JSON-LD `@graph` per page: WebSite, Person, the page, BreadcrumbList, the
  card's project with SoftwareSourceCode for public repos, the battle's VideoGame); `src/lib/share.ts` and
  `pages/share/[name].jpg.ts` (share images for /about, /cards, /battle, /battle/arena and the 404, built from the
  cards' own share images and Katagami Sans via satori and sharp; `src/share/*.ttf` instanced from the site face);
  `/cards` (a plain index; its old redirect to `/` is gone); card pages open with "<Card> is ...", link the battle
  with that card leading and three related cards, and link only repositories a visitor can open (`CLOSED` in
  `cards.ts`); `site.ts` `FACTS` and `ALSO_KNOWN_AS` with sources for llms.txt's About section; `/about` asks two
  questions its own words do not answer; footer links `/cards`, the page's twin and llms.txt; `.md` twins carry a
  canonical `Link` header; sitemap `lastmod` from git, left out where a shallow clone cannot date a page;
  `scripts/check-seo.mjs`; the guard checks share image size and alt and the graph. `docs/seo.md`.
- **Checked**: build and guard; `smoke.mjs` and `check-seo.mjs --external` against a local serve of dist that applies
  vercel.json's routes; Lighthouse SEO 100 on `/`, `/about`, `/cards/claude-of-tanks`, `/cards/atlas`, `/cards`;
  a card's battle link starts that team; an eight-agent adversarial review (wf_aacfd7cb-5f4), every confirmed finding
  fixed.
- **Open**: seven card repositories are private (Agent Pets, bday.land, Powerlifting, Elo, Kevin Wiki, Sandbox
  Arena, 050525) and the card face (r4/ex markup.js `NOLINK`) still links their commits, a 404 for visitors: fix in
  the rounds; Kevin to strike any `FACTS` line; Search Console and Bing submission; set `VERCEL_DEEP_CLONE` if every
  page should carry a `lastmod`.

## 2026-11-07: the Machine view aligned to the page (machine/aligned, Claude Code)

- **Type**: feature
- **Asked**: Kevin, 2026-11-07 02:28: "make a whole new custom machine view with aligned ui to actual ui areas like the
  human | machine button".
- **Designed**: three directions built and screenshotted, then scored by three independent judges (wf_1c1252f9-c2b):
  Source in place (the room written out) won 2 of 3 over Wireframe CRT and Response mapped; grafts from both.
- **Changed**: `src/lib/machine.ts` (records and twin blocks, from twins.ts, cards.ts and site.ts), `src/styles/
  machine.css`, `workType` in `src/lib/schema.ts` (the records and the JSON-LD read one type and category), the
  header, footer, home, card, about, cards and 404 pages; `Machine.astro` removed. docs/architecture.md, Machine view.
- **How**: each machine form is nested in the element it describes and built at build time, so it keeps the real grid
  at every width with nothing measured. Human mode hides the forms with `!important`, so its first paint is unchanged.
  Links keep their addresses; the switch shows the `Accept` each half asks for.
- **Checked** (WebKit, local serves, origin/main ae3cc56 against this branch; the merge also against seo/aeo 8a068df):
  the human view is pixel-identical at 1440, 730, 390 and 320 on home, a card, about and 404 (a card's own sparkles
  differ between runs at most); switching shifts nothing (CLS 0, input shifts included), no horizontal scroll; the
  header, seg, pockets, dock and footer keep their boxes on home at every width; keyboard switch, aria-pressed and the
  stored mode work; screen readers read each record as text. build, guard, check-seo pass; smoke differs only on
  Vercel's own headers and redirects, as origin/main does on the same server.
- **Memory** (iPhone 14, WebKit, same run, two rounds): Human mode equal (wall WebContent 215 to 224 against 217 to
  243 MB, pictures 85.7 MB both). Machine mode: pictures equal (48.5 MB) after two fixes (cards out of layout, the
  pack's fan paints no posters; before them 64.7 MB), canvas equal or lower, WebContent 64 and 68 against 52 and 56 MB
  on the wall and 23 against 18 on a card page: the old Machine view hid the whole page.
- **Open**: the battle pages have no Machine view (needs a key in r4/play's rail and engine state outside `?debug`);
  text blocks on card and about pages grow where their Markdown is longer, so blocks below them move; the footer's
  addresses take more rows on phones; on phones the way back to Human is the footer's button; the Machine view's
  12 MB of WebContent over the old one.

## 2026-11-07: the 11-07 release held at the ship checks (release/11-07, Claude Code)

- **Type**: release (not shipped)
- **Asked**: Kevin, 2026-11-07 02:28: "get all our work assembled and get it out tomorrow morning". Approval to push
  `main` was conditional on no ship check finding a blocking problem.
- **Assembled** on release/11-07 from origin/main ae3cc56: b4f6ac5 (the sync ships the round page's whole closure, so
  the wall prints every card in its family frame; the guard fails a card without data-fam), the seo/aeo merge 71ff418,
  card syncs e20dac4 (rounds a2fbdac5) and d08e221 (Breakout, rounds 30e69931), the machine/aligned merges 5062ab2 and
  d75be4a, e553832 (the lock's head is marked dirty only for shipped files). Battle and sound unchanged: battle-r4b
  stalled, so the 26-card battle goes to the next release.
- **Checks on d08e221** (wf_fb58adf9-a39): battle, review, SEO pass; Machine minor only. Blocking: iPhone 14 wall
  memory (GPU grew each visit and stayed held, lit frame SVGs), the lens's frame row ran off a phone and showed
  design-lane working names, and family K's rule struck through power text in WebKit.
- **Fixed** in the sync config: ae535dd (phones print unlit borders via data-unlit, phone-memory.mjs and the wall's
  boot; the frame row hidden; the K rule dropped), 8ea1bfb (the phone tray caps at the screen and its art row wraps).
- **Recheck on 8ea1bfb** (wf_858f2a41-0a3): GPU is given back again and every tray control is whole at 320 to 1440.
  Still blocking: (1) iPhone 14 wall WebContent stays about 250 MB over production and passes 600 MB by the 2nd visit
  (release 682 against 405 at the 3rd); the blank-frames diagnostic puts it on the unlit border and fxcut frame SVGs,
  the frames themselves. (2) In WebKit the five family B cards (Claude of Tanks, Glyphfield, Princeton TD,
  Prototemplate, Ariadne) clip the bottom of their power names on the wall (5.35 px overlap against production's 2.02);
  it came in with the card sync and is a rounds card.css matter.
- **Open**: production stays ae3cc56 (deployment kevinliu-studio-80cvqzld0). Kevin decides how phones print frames
  (desktop-only frames, frames baked to display-size WebP in the rounds, or accept the memory), and the rounds fix
  family B's names in Safari. Minor: phones still fetch 14 lit SVGs before the swap; card pages keep lit frames on
  phones; the phone tray sits 4 px from the edge, not 8. Previews: ogc2ob923 (d08e221), 3pfmvpkrz (8ea1bfb).
  Evidence under ~/k7-rescue/release-11-07/checks/.

## 2026-11-08 · fix · Private-repo commit links on the card faces, and a comma inside a Machine link

- **Changed**: `src/lib/closed-repos.mjs` (new), `src/lib/cards.ts`, `scripts/sync.mjs`, `public/ex/markup.js`,
  `public/battle/vendor/cards/markup.js`, `sync.lock.json`, `src/lib/machine.ts`, `docs/seo.md`.
- **Why**: the card faces' pinned-commit links pointed into 7 repositories GitHub answers 404 for without a sign-in
  (Agent Pets, bday.land, Princeton Powerlifting, Elo, Kevin Wiki, Sandbox Arena, 050525); the rounds' `NOLINK` named
  only loop, bday-land and kevin-wiki. Loop's repository and pinned commit are public now (200, checked 2026-11-08).
  The Machine view's address linker also took a following comma into the Atlas receipt's live URL, a 404.
- **Decisions**: one list, `CLOSED` in `src/lib/closed-repos.mjs`, read by `repoOf` and by a sync transform that
  rewrites each synced `markup.js` `NOLINK`. The two synced files were patched once by that same rewrite with their
  sync.lock.json records updated (the rounds had moved on, so a full `pnpm sync` would have pulled unrelated changes);
  `pnpm sync --check` does not list either markup.js. The linker now ends an address before trailing `.,;:!?`.
- **Checked**: `pnpm build`, verify-build (32 pages), smoke and `check-seo.mjs --external` (134 links) against a local
  serve of dist.
- **Open**: when a private repository goes public, remove it from `CLOSED` and run the sync.

## 2026-11-08: the 11-07 release promoted (release/11-07, Claude Code)

- **Type**: release
- **Decisions**: Kevin, 2026-11-08: "Desktop-only frames" (phones keep plain cards; fix family B names in Safari,
  recheck, promote if it passes). Kevin, 2026-11-08, on the Agent Pets art: "optimus prime and kratos stay, they are
  great"; it is not a release issue.
- **Since the hold**: 018faee prints each card plain with its framed print in an inert `<template class="framed">`;
  the inline FRAMED script swaps it in on a fine pointer with deviceMemory above 4 and drops it elsewhere (the
  data-unlit path is gone). 768a8b3 fixes the Safari text crowding at its cause: WebKit resolves cqw inside grid track
  sizes against half the card, so trait and move rows are `auto auto` and the foot's columns are percentages of the
  86.4 cqw foot (production's Safari foot overflowed 13 to 48 px and drew "×1.5" over the resist icons). 907a0c8 merges
  243f448 (no commit links into private repositories). The card syncs came from an export of rounds 30e69931 with
  `ROUNDS=`, because a plain `pnpm sync` pulled 102 post-cutoff rounds files; those went to Trash unreviewed.
- **Recheck3 on 907a0c8** (wf_de5811d0-356, preview nnslah504): memory, layout, cards and review pass with nothing
  blocking. iPhone 14 wall WebContent peaks below production (324 against 392 MB); phones print 26 plain cards with no
  frame SVG requests.
- **Rollback**: production deployment kevinliu-studio-80cvqzld0 (main ae3cc56), docs/deploy.md.
- **Open (next release)**: phones still load frames.gen.js, frames.js and printings.js (77 KB, unused there); desktop
  fetches the plain -fx.webp posters before the swap; the HTML carries every card twice (49 KB gzipped against 40);
  Glyphfield's "Motion Study" y loses about 1 px under its band in Chromium; family Y's last move panel touches the
  foot by 0.6 px; the guard's framed-twin check is page-wide, not per card; sync should pin a rounds commit; the
  card page's hidden .tohuman has aria-pressed=false. The 26-card battle and new sound still wait on battle-r4b.

## 2026-11-08: the Machine view as a terminal (machine/next, Claude Code)

- **Type**: fix + feature
- **Asked**: Kevin, 2026-11-08: "continue everything", then "nno the machine view should literally look like a terminal
  where everything is ascii ified".
- **Correction** to the 2026-11-07 entry: "switching shifts nothing (CLS 0, input shifts included)" was measured in
  WebKit, which reports no layout-shift entries, so it was never measured. The release check (wf_fb58adf9-a39) measured
  it in Chromium: 0.01 to 0.18 on desktop and 0.12 to 0.97 on phones on card, About and /cards pages, all of it
  input-flagged. `scripts/machine-check.mjs` now measures shifts only in Chromium (`ENGINE=chromium`, without WebGL)
  and prints "not measured" in WebKit.
- **Changed** (9bf3dea): a swapped region keeps its human layout, hidden, and lays its machine form over the same box;
  `fit()` in Base.astro uses the room below up to the next element and shrinks the text (10 px, 9 under 640) until it
  fits, siblings of one kind sharing the smallest size. An address stops before a comma (the Atlas 404, the same regex
  as seo's 243f448). A skip link to the other view on phones. The check script's stored-mode and fixed-dock mistakes.
- **Changed** (ac86230): the terminal. Katagami Mono subset (21.7 KB, from ~/repos/Katagami 0fae3a0, OFL), fetched at
  idle after a Human page loads and preloaded on a Machine load, `font-display: block`; frames in box-drawing
  characters (`.bx`); bracketed controls and inverse video; each card's art as text in its colour from
  `media/<id>/pop.webp` at build (`src/lib/ascii.ts`, sharp); headings, lead lines and the brand laid over their own
  boxes (`.hw`); a card page's lists as one framed panel each (`.sl`).
- **Checked** against the released build 4071fa6, local serves: Chromium layout shift 0 while switching on home, a card,
  About, /cards and 404 at 1440, 730, 390 and 320, no box moving, nothing overflowing or scrolling sideways; the human
  view pixel-identical in WebKit and Chromium on all 20 pairs; build, guard, check-seo pass. iPhone 14 memory, same
  run, two rounds: wall WebContent Human 244/244 against 247/218 MB, Machine 68/71 against 69/61; card page Human
  38/37 against 36/34, Machine 26/26 against 22/22; pictures and canvas equal. HTML: home 43.5 to 50.6 KB gzip.
- **Open**: the battle pages' Machine view (a switch in r4/play's rail; engine state is readable without `?debug`
  through `window.showdown` and the address); Kevin to look at the terminal; not merged into a release.

## 2026-11-09: the next release assembled and checked (release/next, Claude Code)

- **Type**: release (candidate, not pushed)
- **Asked**: the release session (from Kevin's 11-08 queue): battle round 5 with sound, the Machine view as a terminal
  (Kevin, 11-09, on the look: "Looks right"), the cleanups listed under "Open (next release)" above.
- **Assembled** on release/next from origin/main cc54526: aa2fa26 (machine/next, a fast-forward), 0a225f9 (battle round 5
  from rounds 42ff51c7, r4/play only; sync pins per stage; the guard pairs each card with its own template), 9308b05
  (card cleanups), 84ccb1c and 1eb1c0f (ship-check fixes). Synced from ~/k7-rescue/release-next/rounds-42ff51c7 (the
  11-07 export of 30e69931 with r4/play from git archive 42ff51c7); the lock records the checkout, head and pins.
- **Cleanups**: the framed template now holds only what the framed print adds and points at the rest (`<b data-same>`
  paths, rebuilt and compared at build; home 455 to 338 KB raw, about 2 KB less gzipped, 117 KB less HTML parsed on a
  phone); frames.gen.js and frames.js no longer load anywhere (the frame row is hidden on every device; printings.js
  stays, phones' art row uses it, so the 11-08 note's 77 KB was 70); desktop fetches no -fx.webp (data-plainfx; lazy
  alone did not stop Chromium); the guard's template check is per card; the sync pins a rounds commit per stage and a
  file the pin lacks ships only as the lock records it (`--admit-unpinned`).
- **Ship-check fixes**: the battle rail under 360 px (Leave ran 15 px off at 320); sound.js's unlock() before any gesture
  no longer fetches the kit (~240 files, 2.3 MB on /battle, a round bug the round's own page shares); FRAMED keeps the
  plain print if a path fails; fit()'s checkVisibility guard.
- **Checked** (Agent checks, every finding adversarially verified; evidence ~/k7-rescue/release-next/checks/, log
  STATUS.md there): memory, layout, cards, battle, review on 9308b05, then a recheck and a memory recheck on 1eb1c0f.
  Nothing blocking. Desktop framed and phone walls 0 px from production; CLS 0; the Machine switch moves nothing; all
  26 lenses whole at 320 to 1440; auto matches finish in Mat and Arena at 1440 and 390; iPhone 14 wall WebContent within
  1.5% of production, GPU spikes noise (5 pairs, p 0.62); battle WebContent -1% to +20% of production with no tap, about
  +100 to 150 MB once a tap loads the sound kit (under 600 MB), GPU at or below production. Not real: "the speed setting
  does nothing" (the harness timed with pace.js's patched performance.now; 2x is 1.9x faster in real time).
- **Preview**: kevinliu-studio-doha0b2ro (dpl_Hb8Nt8pWpz2puvDdkKLYh8rFvdzt), git archive of 1eb1c0f; smoke and
  check-seo pass. Rollback target: kevinliu-studio-ai52pppxd (cc54526).
- **Open**: pushing main needs Kevin's yes. Minor, not blocking: the battle defines 17 icon ids twice (identical
  copies); with ?auto=1 and no gesture the battle still fetches each scene's cues (34 files, 216 KB in 20 s); the
  rounds should take the sound.js and 320 px rail fixes upstream; the 26-card battle still waits on the kit rebuild.
- **Shipped** (2026-11-09): Kevin said "Yes, push main". main fast-forwarded cc54526 to f0feb6b; production deployment
  kevinliu-studio-r0tt2e1aa is Ready on www.kevinliu.studio, www.kevinliu.biz and www.kevin-liu.tech; smoke passes on
  www, and live / and /battle are byte-identical to the checked build of 1eb1c0f. Rollback target
  kevinliu-studio-ai52pppxd (cc54526).

## 2026-11-09: the site in eight languages with General Translation (feat/i18n, Claude Code)

- **Type**: feature (branch, not pushed or deployed)
- **Asked**: Kevin, 2026-11-09: "i also want my website to be internationalized with GT" and "you have api keys just use
  em with a new project using gt cli".
- **GT project**: a new project, **kevinliu.studio** (prj_i3sf0ks7nnj2gtm95aexc481), created with the gt CLI's API in
  Kevin's "Random Projects" organization (his "Kevin-GT" organization was at its plan's project limit). Its project key
  is only in the worktree's gitignored `.env.local`; no gt-cloud project or key was touched. The build needs no key, so
  Vercel has none and needs none.
- **Languages**: English at the root, unchanged; es, fr, de, pt (pt-BR), ja, ko and zh (zh-Hans) under their codes.
  `src/i18n/locales.mjs` is the list. docs/i18n.md is the procedure and the reasons.
- **Translated**: every page (home, /cards, 26 card pages, About, 404, battle Mat and Arena), metadata and JSON-LD,
  hreflang and og:locale alternates, the sitemap's xhtml alternates, html lang, header, footer, Machine view, every
  Markdown twin, llms.txt and llms-full.txt per language, the wall's lens sheet, dock, pack and runtime labels
  (`/<code>/gallery.js`), and the battle page's own frame.
- **English on purpose**: names (Kevin's, products, companies, cards, moves, traits), receipts and code, the card
  faces (fitted to Katagami's Latin advances at build), the game inside the battle (r4/play builds its HUD, tooltips,
  narration and cutscenes in English inside ~850 KB of round code: string tables belong in the rounds), credits.
- **Faces**: accented Latin 10 KB and Katagami CJK subsets (ja 260, ko 63, zh 237 KB) cut by `scripts/i18n-fonts.py`
  from ~/repos/Katagami b648dbb; unicode-range, preloaded, content-addressed. English pages declare none.
- **Checked**: `pnpm build` (256 pages, 248 sitemap URLs; the guard now checks every language, hreflang, html lang and
  that a translated page prints only characters its faces hold), check-seo on the local build (249 pages, 490 links),
  English twins and llms files byte-identical to the base build, English HTML differing only by the alternates and the
  language key. Browser (built-in, local serve): es, fr, de, ja at 1440, 390 and 320: CLS 0 on the wall, card pages,
  About and the Machine switch; no page wider than its screen; lens address, labels and status lines in the language;
  battle rail fits at 390 and 320 in every language. iPhone 14 probe (WebKit, pages mode): translated pages' WebContent
  within English's (wall 197 to 208 against 222 MB, card 34/33, About 20 to 22/19, battle 176/201), canvas, WebGL and
  pictures identical; CJK faces add 2 to 3 MB.
- **Found on the way**: the header at 640 to 680 px with touch-size keys was already a few px too wide in English; the
  language key therefore sits in the header from 800 px and in the footer below. `astro check` refuses TypeScript 7.
- **Open**: the battle's in-game text needs string tables in r4/play; a `pnpm sync` that changes card words needs
  `pnpm i18n:translate` and `python3 scripts/i18n-fonts.py` (the changed strings print in English until then).
## 2026-11-09: one set of content rules for the sync and the guard (improve/001-scan-rules-module-and-tests, Claude Code)

- **Type**: fix
- **Files**: scripts/rules.mjs, scripts/rules.test.mjs (new); scripts/sync.mjs, scripts/verify-build.mjs, package.json,
  docs/sync.md, scripts/SKILL.md, AGENTS.md, memory.md.
- **Why**: the sync's scan and the release guard each had their own copy of the rules and the copies had drifted; names
  written with entities, escapes, accents, hyphens, underscores, odd spaces or "dex" passed, and file names were never read.
- **Checked**: `pnpm test` 8 pass, 0 fail; `sync.mjs --check` against rounds-42ff51c7 prints `in sync`; `pnpm build` ends
  `verify-build: 32 pages, 31 sitemap URLs, 3099 files: all checks pass`; a probe file holding `General&nbsp;Translation`
  in a copy of dist fails with exit 1; no change under public, vendor or sync.lock.json.
- **Open**: plans 002 and 003 also edit scripts/sync.mjs.

## 2026-11-09: the sync stops when a patch never met its file (improve/002-sync-fails-on-unapplied-patches, Claude Code)

- **Type**: fix
- **Files**: scripts/sync.mjs, scripts/phone-memory.mjs, docs/sync.md, memory.md.
- **Why**: a renamed file dropped its TRANSFORMS, PHONE or BINARY patch silently (the two picture paint-outs are invisible to any text scan); the standalone phone-memory run could leave a file patched and the lock wrong; pageHead dropped tags it could not read.
- **Checked**: `sync.mjs --check` against rounds-42ff51c7 prints `in sync`; a temporary patch key for a missing file fails with exit 1 and the new message, then removed; `phone-memory.mjs` and `--check` exit 0 with no file changed.
- **Open**: none.

## 2026-11-09: every build checks the synced folders against the lock (improve/003-lock-integrity-check, Claude Code)

- **Type**: feature
- **Files**: scripts/lock-check.mjs, scripts/lock-check.test.mjs (new); scripts/sync.mjs, package.json, docs/sync.md, scripts/SKILL.md, memory.md.
- **Why**: nothing enforced "never edit the synced folders by hand" without the rounds folder; a hand edit, a stray file or a stopped sync's .tmp would build and deploy. The sync also removed any path the previous lock named, and wrote the lock in place.
- **Checked**: `node scripts/lock-check.mjs` passes on 3024 files and fails on a stray file in public/ex (removed after); `pnpm test` 10 pass, 0 fail; `sync.mjs --check` against rounds-42ff51c7 prints `in sync`; `pnpm build` runs lock-check first.
- **Open**: AGENTS.md's agent-docs auto block still prints the old build script until `agent-docs scaffold` is rerun.
## 2026-11-09: a cue before the context is unlocked fetches nothing (plan 005, Claude Code)

- **Type**: fix
- **Changed**: `scripts/sync.mjs` (two pairs on the sound.js entry), `public/sound/sound.js` and `sync.lock.json`
  (rewritten by the sync), `docs/sound.md`, `docs/sync.md`.
- **Why**: on /battle the player makes its context at load (resumeAtLoad), so cues played before any gesture (the deal,
  the leads' entrances) passed playCue's check, fetched and decoded files, and were dropped by the suspended context.
  playCue and stinger now return unless the context is unlocked.
- **Measured** (production build, local preview): /battle with no input, 25 s: 0 files under /sound/out/ (plan baseline:
  10); after one click on #app: 127. Home page, a real mouse down/up on the first card (two presses, 8 s): 69 files
  loaded on the unpatched sound.js and 69 on the patched one, 0 before the press.
- **Check note**: the plan's home-page check (`agent-browser click ".wall .card"`, then count resource-timing entries
  under /sound/out/) cannot tell fixed from broken: that click did not reach a card press, and the home page's many
  images fill the 250-entry resource-timing buffer, so late sound requests never appear in it. The check that works is a
  real mouse move/down/up at (196, 250) (`agent-browser mouse move|down|up`) and `Object.keys(Sound.stats().files).length`.
  The /battle counts are unaffected (127 after the click shows the buffer was not full there).
- **Open**: the rounds should take this upstream (the request in plan 005).
## 2026-11-09: Markdown negotiation and framing headers (improve/004-markdown-negotiation-and-headers, Claude)
- **Type**: fix
- **Changed**: vercel.json (Accept rule on the two negotiation routes: Markdown only when `text/markdown` precedes any `text/html` and is not `q=0`; dropped the `.md` Content-Type route so a missing `.md` is a plain 404; `Vary: Accept` moved to the six negotiated page routes; `Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'`), scripts/check-negotiation.mjs (new), scripts/smoke.mjs (new cases), src/lib/twins.ts (llms.txt sentence), docs/deploy.md.
- **Checked**: `node scripts/check-negotiation.mjs` prints `negotiation: 2 routes, 16 cases pass`; `pnpm build` ends `verify-build: 32 pages, 31 sitemap URLs, 3099 files: all checks pass`; dist/llms.txt and llms-full.txt carry the new sentence; no dist page has iframe/object/embed, and every `<base href>` is a same-origin path.
- **Open**: not deployed; the preview smoke (`node scripts/smoke.mjs <preview>`) has not run, so the Accept rule, the 404 type of a missing `.md`, `Vary` and the framing header are checked only by `scripts/check-negotiation.mjs`.
## 2026-11-09 · perf · No battle prerender and no opening cast ahead of a press on a phone (improve/010-wall-phone-no-prerender, Claude Code)

- **Changed**: `scripts/phone-memory.mjs` gains a `PHONE` entry for `public/ex/gallery.js` (no speculationrules prerender of
  the battle on a touch screen or `deviceMemory <= 4`) and two pairs for `public/ex/rituals.js` (the two idle `warm()`
  callers only `probe()` there; the press path, `pointerenter`/`focus` on `#play` and `entry()`, is untouched). Synced
  files `public/ex/gallery.js`, `public/ex/rituals.js` and `sync.lock.json` came from the sync, not by hand.
  `scripts/memory/soak.mjs` pages mode now also records `contentSumMB`. docs/sync.md and docs/performance.md updated.
- **Measured** (Pixel 7 profile, wall with teams in the address, median of 3, Mac at load average 340+): renderers sum
  179 to 171 MB, largest renderer 155 to 147 MB, GPU 535 to 430 MB, glLive 1 both. Desktop (fine pointer) still gets
  the `#prerender` rule (agent-browser: coarse false, rule true).
- **Open**: the rounds' room lane has the same change as a request (plans/010).
## 2026-11-09, fix: a battle link that cannot start says why and never leaves the page hidden (plan 008)
- **Files**: scripts/sync.mjs (six pairs on battle.js, one board.js entry), public/battle/shared/battle.js, public/battle/arena/board.js, sync.lock.json, src/components/BattlePage.astro (8 s backstop script), docs/battle.md, docs/sync.md.
- **Why**: a bad address (unknown card, old log) started the default hand with the alert erased in the same task; `#mode=constructor` / `#map=constructor` passed the own-key-less checks and left the page hidden; any boot-path rejection left a blank page.
- **Checked** (preview on port 43850, built dist): mode=constructor -> visible, entrance, no error, mode=mat in hash; Arena map=constructor -> visible, live, no error; team=nope,nope,nope -> visible, live, error ends "Playing the default hand.", default team in hash; ?fixture=9 -> visible, error starts "The battle could not start"; plain /battle -> visible, no error; simulated late error -> visible, "The battle could not start. Reload the page, or Leave." after 9 s. pnpm build: all checks pass.
- **Open**: the upstream request to the rounds' play lane (r4/play shared/battle.js and arena/board.js); the i18n branch needs keys for the three new sentences.

## 2026-11-09: Machine view keeps headings and the home link for screen readers (improve/007-machine-view-headings, Claude)
- **Type**: fix (accessibility), plan 007, cut from feat/i18n cac5d2b
- **Changed**: `src/styles/machine.css` (headings cleared with `color: transparent`, not `visibility: hidden`; skip-button rule uses `data-mode-go`), twin `<p class="mx">` after each heading `aria-hidden` in `src/views/{About,Cards,NotFound,Card}.astro`, brand link always labelled `frame.brand` in `Header.astro`, one-way view buttons in `Footer.astro` and `Base.astro` are `data-mode-go` without `aria-pressed` (the click script and its view picker accept both attributes), `docs/architecture.md` bullet.
- **Checked**: `pnpm build` 256 pages, 248 sitemap URLs, all checks pass, no untranslated strings. Twin-line greps on English and es pages: about 0/3, cards 0/1, 404 0/1, cards/atlas 0/5. Buttons on about (en and es): 4 `data-mode-go`, 0 with aria-pressed, 2 `data-mode-set`. Accessibility snapshot, Machine view: /about 3 headings (0 twin text), /es/about 3, /cards/atlas 5, home link named "Kevin Liu, every card", 0 `pressed` on the card page; /es/about screenshot shows the title once. machine-check (chromium, playwright-core from Prototemplate-wt-jaw-1103): layout shifts 0 and 0 differing pixels everywhere; 8 pairs report movedCount above 0 (home 390/320, about 390/320, card 1440/730/390/320), all identical in selector and count to a baseline run on cac5d2b, so they are pre-existing (header .seg buttons at 390/320; .card, .cp-facts li[4], .cp-moves li[4] on the card page). Baseline home-730 timed out on reload (load); 007's home-730 moved 0.
- **Open**: the footer's and the skip links' view buttons are now `data-mode-go`; on the home page they play the plain tap sound (gallery.js's mode sound is bound to `data-mode-set`); not checked with VoiceOver; the plan's strict movedCount gate fails on cac5d2b itself (pre-existing, to be looked at separately).
## 2026-11-09: A phone keeps the Pick Three team when it comes back to the wall (improve/006-phone-keeps-team-after-back, executor agent)

- **Type**: fix
- **Changed**: `src/components/Release.astro` (on a return from the back-forward cache the wall writes the dock's team into its address, then reloads as before; gallery.js restore() reads it), `scripts/check-release.mjs` (new, runs the built inline script under node:vm), `docs/performance.md` (Memory table row).
- **Checked**: `pnpm build` ends `verify-build: 32 pages, 31 sitemap URLs, 3099 files: all checks pass`; `node scripts/check-release.mjs` prints `release: 5 cases pass` on dist/index.html, dist/battle.html and dist/battle/arena.html. The check fails (2 cases, exit 1) against the old script. Browser check ran (playwright-core Chromium, iPhone 14 context, matchMedia coarse true, pageshow persisted sent by hand; agent-browser not used because its device mode gives no coarse pointer): after Gallery.toggle of katagami and mailroom the hash was empty; after the event the page reloaded to `/#you=katagami,mailroom&rival=&seed=N` with __table.you = katagami, mailroom.
- **Open**: not checked on a real iPhone or in a real back-forward cache; a lens left open (`/cards/<id>` in the address) still returns to that card's page.
## 2026-11-09: the battle gives back shader worlds and warm-up bytes on a phone (improve/009-battle-phone-memory, Claude Code)

- **Type**: perf
- **Changed**: `scripts/phone-memory.mjs` (two `PHONE` entries), `public/battle/shared/runtime.js` and
  `public/battle/shared/battle.js` (by the sync), `sync.lock.json`, `docs/performance.md`, `docs/sync.md`.
- **Rationale**: a visit kept one WebGL2 context per card with a world and every warmed clip's Blob, and the cards' live
  prints ran behind the result and the Log. A touch screen or small-memory device now keeps two worlds, the warm-up keeps no
  bytes, the prints pause at the result and under the Log.
- **Measured**: 150 s Auto battle, Chromium with the iPhone 14 descriptor (coarse pointer true): stage canvases 3 → 2.
  WebKit soak (pages only): glLive 2 → 2; contentMB and gpuMB moved with machine load. Pause check: true under the Log,
  false after.
- **Open**: the upstream request to the play lane (r4/play/REQUESTS.md): cap kept grounds, `fetchOnce` resolves to true,
  `groundG.paused` at the result and Log; the reviewer appends it.


## 2026-11-09 — the eight-language release candidate (ship check)
- **Type**: release (release/next, not pushed)
- **Asked**: Kevin, 2026-11-09: "Ship-check it" (the i18n branch); "Next release" for the ten P1 audit fixes, asked
  again directly after other sessions relayed "yes" — so this release is i18n only; improve/p1-on-next a1ff84c (and
  feat/i18n 4025230 on top of it) is the next release's base.
- **Candidate**: c6245d9 + feat/i18n (cac5d2b) + 01f51d4 + 0d3af36 + b1bf077 (the i18n session's layout fixes,
  cherry-picked from f2ff841, tree equal to its 2ba20de on 0d3af36) + the mid-width header spacing.
- **Found and fixed**: on Vercel /es etc. served es/index.md (a language home's twin sits in a folder named like the
  page; vercel.json routes /<code> to /<code>.html ahead of the filesystem step); es and pt froze the tab after the
  first Open Pack (the shim's "Rival: {list}" rule matched its own output: nodes now remember what the shim wrote);
  battle pages lost their favicon; ja/ko twin links swallowed the next words (<url>); edited English sources shipped
  old translations (the build now stops when en/{ui,content}.json differ from gt-lock.json's versionId); the footer
  language list ran off phones; CJK overflowed 640 to 875 px; battle console labels overflowed at 320; French é fell
  back on battle pages; iOS taps outside did not close the list; nowrap nav words then overflowed translated headers
  at 640 to 700 and 800 px (translated headers tighten gap and key padding from 640 to 879 px).
- **Checked**: build guard, preview smoke.mjs and check-seo.mjs, iPhone 14 memory (translated pages within English
  production's numbers; each page fetches only its own face), layout in Chromium and WebKit (English unchanged except
  the language key; every language clean from 600 to 1100 px and at 390 and 320), the wall's pack flow in six languages
  (no hang, 20/20 pings), card framing 26/26, translated battles to their result, sound gate 10 files before a tap.
  Evidence: ~/k7-rescue/release-next/checks/i18n-*, final-widths.
- **Shipped** (2026-11-09): Kevin said "Yes, push main". main fast-forwarded c6245d9 to d3fc558; production deployment
  `kevinliu-studio-bpspo4ajg` (dpl_oa7hzrbwF1xYPd1HUtb4EZRDtLZs) Ready on www.kevinliu.studio, .biz and kevin-liu.tech;
  smoke.mjs passes on www; live /, /es, /ja, /ja/about, /de/battle, /fr/cards/katagami and /battle byte-identical to
  the checked build. Rollback: `kevinliu-studio-5o2libd3l` (c6245d9), docs/deploy.md. This record is committed on
  release/next and not pushed (a push would redeploy the same site); it ships with the next release.

## 2026-11-10: Striking a fact no longer puts the wrong answer under a question on /about (improve/p2-checks, plan 011)

- **Type**: fix
- **Changed**: `src/lib/site.ts` (`FACT_LIST` with a `q` per fact, `factsFor`, the one `QA`), `src/lib/twins.ts` (reads `QA`),
  `src/i18n/source.mjs` (reads `QA`), `scripts/facts.test.mjs` (new), `docs/seo.md`, `src/lib/SKILL.md`.
- **Rationale**: the two answers were picked from `FACTS` by position (`FACTS[3]`, `FACTS[4]`, `FACTS.slice(5)`), in two files, so
  deleting an early line moved every later answer. Each fact now names its question; a question left empty stops the build.
- **Checked**: every built page, twin and text file (523) is byte-identical to before; `node scripts/i18n-extract.mjs --check`
  passes, `content.json` unchanged; `pnpm test` 13 tests, 0 fail (10 before); a positional mutant fails the strike test.
- **Open**: none.

## 2026-11-10: The two site faces are named by content address; a year only where the address holds the content (improve/p2-checks, plan 012)

- **Type**: perf
- **Changed**: `src/layouts/Base.astro` (both faces through `versioned()`, the Mono `@font-face` rule moved into the inline style, `data-mono` on `<html>` for the head script's preload), `src/styles/machine.css` (Mono rule removed), `vercel.json` (`/fonts/` immutable only with `?v=`; `/ex/borders` and `/ex/fx` drawings a year with `?v=`, a day without), `scripts/cache-rules.test.mjs` (new), `scripts/verify-build.mjs` (face without `?v=` fails; a `?v=` on a face or border/fx drawing must be the file's sha-256), `scripts/smoke.mjs`, `docs/performance.md`, `docs/deploy.md`.
- **Rationale**: a subset rebuilt under a plain address would sit in returning visitors' caches for a year; a year is now earned only by an address that holds its content.
- **Checked**: `pnpm build` ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`; all four sampled pages name `katagami-mono-site.woff2?v=9fade4c28f` and `katagami-sans-site.woff2?v=8254e26517`; no `fonts/` in `dist/_astro/*.css`; `pnpm test` 15 tests, 0 fail (the new test fails 2 of 2 on the old `vercel.json`); a corrupted `fx.svg?v=` token made the guard name `is not the file's sha-256`, and the guard passed again once the file was restored; `node scripts/check-negotiation.mjs` exit 0.
- **Open**: not deployed: the smoke check of the cache headers (`node scripts/smoke.mjs <preview>`) has not run, so Vercel's handling of the `missing` condition is unproven on a deployment; the plain picture addresses (`posters/`, `media/`) still keep a day and are not hashed; `design/` drawings carry a `?v=` that is not their own hash (a rounds matter); returning visitors fetch each face once more after this ships.

## 2026-11-10: llms.txt sections are link lists, lastmod counts what a page prints, the docs say what the code does (improve/p2-checks, plan 024)

- **Type**: fix
- **Changed**: `src/lib/twins.ts` (`intro`: facts above the first `##`, Contact as links), `scripts/verify-build.mjs` (llms.txt shape check in all eight languages), `astro.config.mjs` (`SOURCES`: battle roster and `site.ts` counted for the home page, card pages and `/about`), `docs/architecture.md`, `docs/seo.md`, `docs/battle.md`, `docs/performance.md`, `docs/sync.md`, `src/lib/SKILL.md`, `AGENTS.md` (line 11), `memory.md`.
- **Checked**: the new guard check reported 120 problem(s) (60 listed) on the old `dist/`; `pnpm test` 15 tests, 0 fail; `pnpm build` ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`; `dist/llms.txt` and `dist/es/llms.txt` keep 46 list lines, 4 `##` sections, all 9 facts above the first `##`; `lastmod-check.mjs` reports 7 pages match.
- **Open**: the loader is documented, not isolated; `AGENTS.md:88` (a machine-written block) and the front matter of `src/lib/SKILL.md` still say 'sandboxes' until agent-docs is rerun; Kevin may prefer the `## About` heading back in `llms.txt` (a one-line revert in `intro`, which the guard's check would then refuse).

## 2026-11-10: `pnpm check` type-checks `src/` again; toolchain pins made exact (improve/020-typecheck-and-pins, Claude Code)

- **Type**: chore, plan 020, cut from feat/i18n 4025230
- **Changed**: `package.json` (engines `24.x`, `check` is `astro check` alone, `@astrojs/mdx` removed, `@astrojs/check` 0.9.12 and `typescript` 5.9.3 exact), `pnpm-lock.yaml` (by `pnpm install`), `pnpm-workspace.yaml` (`engineStrict: true`, mdx release-age exclusion removed), `.npmrc` deleted, `tsconfig.json` (new, Astro base preset, `src/` only), `src/components/Header.astro` (`aria-pressed={i === 0 ? 'true' : 'false'}`, same two values as `String(!i)`), `docs/deploy.md`, `AGENTS.md`.
- **Why**: `astro check` could not run on TypeScript 7 (no compiler API) and there was no tsconfig; `node >=24` and `^` ranges let the toolchain move without a commit; `@astrojs/mdx` was used nowhere.
- **Checked**: `pnpm check` ends `Result (61 files): - 0 errors - 0 warnings - 5 hints` (before the fix: 1 error at Header.astro:31:81, the one the plan names). `pnpm build` 256 pages, all checks pass; built HTML, Markdown and text files compared with the pre-change build.
- **Open**: five hints left as they are (cards.ts:87, About.astro x2, Home.astro x2); AGENTS.md's agent-docs auto block still prints the old check script until the scaffold is rerun.


## 2026-11-10: a GitHub workflow runs the checks on every pull request and push to main (improve/021-ci-workflow, executor agent)

- **Type**: feature, plan 021, cut from cce834f (improve/020) with improve/011 merged in
- **Changed**: `.github/workflows/check.yml` (new), `docs/deploy.md` (one bullet under Build), `memory.md`.
- **Why**: no check ran before a build on the host. The workflow uses the pinned Node (`.nvmrc`, 24) and pnpm 11.15.1 (`packageManager`), no secret, no deploy.
- **Steps**: install, `pnpm test`, `pnpm check`, `check-facts.mjs`, `check-negotiation.mjs`, `lock-check.mjs`, `pnpm build`, then `check-release.mjs dist/index.html` (needs the built page).
- **Checked**: each command by hand in the worktree (test 10 of 10, check 0 errors, facts, negotiation 4 routes 16 cases, lock-check 3024 files, build 256 pages all checks pass, check-release 7 cases on dist/index.html and dist/de.html); the YAML parses with the expected keys and steps.
- **Open**: not pushed, so the workflow first runs on GitHub when Kevin pushes this branch; Actions minutes on a private repository count against the monthly allowance; check-facts, check-negotiation and check-release run as workflow steps, not from `pnpm test` (no test file in this plan's scope).

## 2026-11-10: the workflow calls the checks this branch has (improve/p2-checks, plan 021 follow-up)

- **Type**: fix
- **Changed**: `.github/workflows/check.yml`, `docs/deploy.md`, `memory.md`.
- **Why**: the workflow ran `scripts/check-facts.mjs`, which exists only on another branch; here plan 011's check is `scripts/facts.test.mjs`, run by `pnpm test`, so that step would have failed on GitHub.
- **Checked**: `pnpm test` 15 pass, 0 fail; `pnpm check` 0 errors; `check-negotiation.mjs` 4 routes 16 cases; `lock-check.mjs` 3024 files; `phone-memory.mjs --check` and `i18n-extract.mjs --check` exit 0; `check-release.mjs dist/index.html` 7 cases pass; the YAML parses with the expected keys and nine run steps.
- **Open**: not pushed, so the workflow has never run on GitHub; the action majors (checkout v7, setup-node v7, pnpm/action-setup v6) were read from GitHub's releases API and are untested until the first run.

## 2026-11-10: one JPEG reader, share-tag check and HTTP helper for the guard and the deployed checks (improve/p2-checks, plan 025)

- **Type**: refactor
- **Changed**: `scripts/lib/checks.mjs`, `scripts/lib/http.mjs`, `scripts/lib/checks.test.mjs` (new); `scripts/verify-build.mjs`, `scripts/check-seo.mjs`, `scripts/smoke.mjs`, `scripts/SKILL.md`, `memory.md`.
- **Why**: three copies of the same checks had drifted: only one script knew both preview tokens, the SEO check read `sitemap-0.xml` not the index and followed redirects with the token attached, and the smoke check matched redirect targets by suffix.
- **Checked**: `pnpm test` 19 pass, 0 fail (15 before); `pnpm build` 256 pages, 248 sitemap URLs, all checks pass; the smoke check on production prints the same output before and after; a seeded `twitter:card` fault in `dist/about.html` is caught by the guard, then restored.
- **Open**: the SEO check against a local serve is the reviewer's step; not run against a protected preview.

## 2026-11-10: the franchise name split inside the word is caught (improve/p2-checks, plan 031)

- **Type**: fix
- **Changed**: `scripts/rules.mjs` (one pattern), `scripts/rules.test.mjs` (one test appended), `memory.md`.
- **Why**: the shared content rules let a space, hyphen or underscore sit inside two of the three banned names but not the third, so that name written with a split in the middle passed both the sync and the release guard, in text and in paths.
- **Checked**: the new test failed alone before the fix (19 pass, 1 fail); after it `pnpm test` 20 pass, 0 fail; the sync check prints `in sync`; `pnpm build` 256 pages, all checks pass.
- **Open**: not pushed.
## 2026-11-10: the wall's posters take their half on a 1x screen (improve/013-restore-poster-ladder, executor agent)

- **Type**: perf
- **Changed**: `scripts/sync.mjs` (`posters/posters.json` joins the build-only list), `vendor/ex/posters/posters.json` and `sync.lock.json` (by the sync), `src/lib/cards.ts` (env.posters, `ladder` option, `data-plainfxset` held and restored by FRAMED), `src/views/Card.astro` (`ladder: false`), `scripts/verify-build.mjs` (guard also reads `data-plainfxset`), `docs/performance.md`.
- **Why**: the build never gave markup.js `posters.json`, so no poster printed a `srcset` and a 1x desktop fetched all 26 whole posters and fx posters although the 52 halves were deployed.
- **Checked**: `pnpm build` 256 pages, 248 sitemap URLs, 3565 files, all checks pass. dist/index.html and dist/de.html: 26 poster srcsets, 26 `data-plainfxset`, no fx `<img>` with `src` or `srcset`. Card pages (en, de): no `srcset="posters/` and no `data-plainfxset` attribute. Browser, 1280 wide 1x: visible wall posters `@0.5x.avif`, nat 250 = drawn 250; card page poster has no srcset and loads `katagami.webp`.
- **Paint capture**: before 50 frames over 14.75 s -> /private/tmp/013-before; after 153 frames over 13.39 s -> /private/tmp/013-after (different machine load; a reviewer reads the frames).
- **Open**: card pages still choose every card picture by the wall's width (the subject picture draws about 1.8 times larger than its file); wants its own decision. A phone (plain print stays, FRAMED restores the fx srcset) was not checked in a browser.

## 2026-11-10: card pages link a card style's sheet only when they print in it; card.css leaves its inline frost tile (improve/015-render-blocking-css-diet, Claude Code)

- **Type**: perf
- **Changed**: Part A: `src/layouts/Base.astro` (new `cardStyle` prop), `src/views/Card.astro` (names its card's style;
  the plan's `src/pages/cards/[id].astro` is now a wrapper). Part B: `src/components/BattlePage.astro` (sets `--frost` to
  `/ex/icons/frost.webp`), `scripts/sync.mjs` (`frost(t)` pair in the `card.css` entry), `public/ex/card.css` and
  `sync.lock.json` (by the sync), `docs/sync.md`.
- **Rationale**: 25 of 26 card pages (and their language copies) waited on `breakout.css` for one Breakout card, and
  every page carried a 30 KB base64 frost tile in `card.css` that only the battle ever painted.
- **Measured**: `breakout.css` linked on 1 of 26 English card pages (princeton-td) and on the home page; same one card
  in each of the 7 other languages. `card.css` gzip -9: 55045 -> 29561 bytes. Browser: both battle pages and `/de/battle`
  compute `--frost-tile` as `url("/ex/icons/frost.webp")` and fetch it; card pages keep `image-set(...)`.
- **Open**: the operator's look at the battle's slips (trait and move slips, both modes, still show their fine noise).

## 2026-11-10: the wall works for keyboard and screen-reader users (improve/016-wall-keyboard-and-screen-reader, Claude Code)

- **Type**: fix
- **Changed**: `scripts/sync.mjs` (four pairs in the gallery.js entry, one in markup.js), `public/ex/gallery.js` and `public/ex/markup.js` (by the sync), `sync.lock.json`, `docs/sync.md`.
- **Rationale**: (1) a bare P anywhere on the page left for the battle (WCAG 2.1.4); it now plays only from the dock. (2) A pack's "Rival: ..." was replaced by "Pack: ..." before a screen reader spoke it; messages inside one 30 ms window now go out as one line. (3) The rival's wells were aria-hidden copies under a role-less labelled div; the side is now a group and each filled well is an img named by its card. (4) The lens's arrow keys step past the wall's scroll, so Escape focused an off-screen card; the card now scrolls into view first.
- **Measured**: say() simulation prints "Rival: A. Pack: B"; built dist/index.html has the rival group once (dist/de.html too, labelled Gegner); browser: wells img:bday.land / img:Princeton Powerlifting / img:Elo, P from the page stays on /, P from #play reaches /battle#team=katagami,mailroom,agent-pets.
- **Open**: the same changes are requested upstream (plans/016); the lens's focus check needs a person.

## 2026-11-10: the wall saves only the visitor's choices and keeps its history straight (improve/017-wall-saved-state-and-history, Claude Code)

- **Type**: fix
- **Changed**: `scripts/sync.mjs` (six new pairs and four edited pairs in the gallery.js entry), `public/ex/gallery.js` (by the sync), `sync.lock.json`, `src/views/Home.astro` (the plan's `src/pages/index.astro` moved here with the i18n work; every language's home uses it), `src/styles/site.css`, `docs/sync.md`.
- **Rationale**: (1) reduced motion was saved as `ill-pause = '1'` on every load; only the Pause key saves now. (2) A lens that Forward reopened closed with replaceState and left two identical entries; it steps back now. (3) Forward opened an invisible, inert lens in the Machine view; it opens nothing there. (4) The tab kept the home title at a card's address; it reads "<card> | Kevin Liu" while the lens holds the address. (5) Without scripts the wall was 26 dead buttons with the page links hidden from keyboards; the links are real links until gallery.js has booted, then a small script takes them out of the tab order.
- **Checked**: build ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`; 26 `sr golink` links in dist/index.html and dist/de.html, none of the old form; browser (agent-browser, /): booted true, 26 links hidden; lens at /cards/turboslide titled "Turboslide | Kevin Liu"; Escape back to / and "Kevin Liu"; Forward reopens, Escape returns to /, second Forward reopens. Same on /de (address /de/cards/turboslide).
- **Open**: the same four changes are requested upstream (plans/017); a visitor who already has `ill-pause = '1'` saved from reduced motion stays paused until they press Pause.


## 2026-11-10: a touch screen fetches two cards' pictures with the page, not fourteen (improve/014-phone-first-screen-pictures, executor agent)

- **Type**: perf
- **Changed**: `src/views/Home.astro` (the plan names `src/pages/index.astro`; the home markup now lives here), `docs/performance.md` (one table row's text).
- **Rationale**: a phone's wall is one column, about a card and a half, yet 14 cards printed eager pictures. Cards 3 to 14 now print lazy; `TOUCH_FIRST = 2` stays eager everywhere, and a script right after `FRAMED` (`EAGER`) makes cards 3 to 14 eager again on a fine pointer while the page is still parsing.
- **Measured**: Playwright Chromium, local serve, grounds paused, 8 s cold load of `/`. Desktop 1440x900, first three pairs (noisy, one build at a time): frames before 8, 16, 18 and after 36, 17, 13. Settling run, two baselines served together on 43142 and this branch on 43141, 5 interleaved pairs: frames before 21, 25, 10, 13, 25 (median 21) and after 21, 27, 19, 18, 15 (median 19); desktop `lazy14` 0 in every after run. Phone (devices['iPhone 14'], `(pointer: coarse)` true) frames before 5, 6 and after 6, 6; phone images before 83 / 3789 KB, after 59 / 2890 KB. Built wall lazy map: pockets 1 and 2 are 0/n, 3 to 26 are n/n (English `dist/index.html` and `dist/fr.html`). Captures: `/private/tmp/claude-501/s/{b1440,b1440b,b1440c,a1440,a1440b,a1440c,b390,b390b,a390}` (scratch, lost on reboot).
- **Open**: numbers are from a local serve; check Speed Insights LCP on phones after it ships. Frame counts swing with machine load (the first desktop pair, 8 to 36, was the only one above before + 2).

## 2026-11-10: lane B merges plans 013, 015, 016, 017 and 014 and reviews them together (improve/p2-wall, Claude Code)

- **Type**: merge and review
- **Changed**: five plan branches and one fix branch merged with `--no-ff`; no code written here beyond merge resolution. `memory.md` kept every entry; `sync.lock.json` took the lane's side and was rewritten by a full sync from `rounds-42ff51c7` after 015, 016 and 017; `src/views/Home.astro` and `docs/performance.md` keep both 017's and 014's edits (014's `EAGER` script directly after `FRAMED`, 017's link script after it).
- **Gates** after every merge: sync `in sync`, `pnpm test` 10 of 10, `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`. The 016 fix merge and the 014 merge share one gate run.
- **Found**: 016 joined the pack's two status lines into one, and the language shim translated the joined line as if it were one (`/es`: "Rival: Loop, Mailroom, bday.land. Pack: CoTFly, Relay y Kevin Wiki"). Sent back; fixed by `improve/016-shim-split` (17419cd, `said()` translates each line); a real pack press under reduced motion now reads right on `/`, `/es` and `/ja`.
- **Checked on the merged build** (Playwright, full Chromium with the GPU, `/`, `/es`, part on `/ja`): P plays only from the dock; the rival side is a group whose wells name their cards; lens open, Escape, Forward twice, arrow steps and titles; Machine view opens no lens on Forward; Pause is not saved under reduced motion and is saved on a press; scripts-off card links focusable and visible; phone Back and Forward through a lens; the poster ladder (26 halves at 1440 and 1x, whole posters on a phone and on card pages); `breakout.css` on 8 of 208 card pages; the battle's frost tile fetched from its file.
- **First paint**: captures with `scripts/paint-capture.mjs` at 4025230, before 014 and at the tip are in `~/k7-rescue/improve-audit/lane-b/cap/`. Phone wall with the page: 85 pictures and 3,922 KB before, 61 and 3,024 KB after. Six interleaved desktop pairs against a build without 014 show no steady difference in what is missing when the hold lets go; this Mac ran at a load above 100 throughout.
- **Open**: with scripts off each card shows an empty picture box (the plain print's front-effects `<img>` has no `src` until `FRAMED` runs; so at 4025230 too). On the Arena the frost tile is asked for about 150 ms before the page shows, and the first card about 1.3 s later; a `<link rel="preload" as="image">` beside the battle's `--frost` line would take the timing out of it. Chromium's lazy loading still fetches about 34 posters on a phone that has not scrolled.
## 2026-11-10: the battle announces every outcome, the Mat's reduced-motion rule is whole, one h1, a guarded replay (improve/018-battle-screen-reader-and-reduced-motion, executor agent)

- **Type**: fix (accessibility), plan 018, cut from 4025230 (feat/i18n)
- **Changed**: `scripts/sync.mjs` (five pairs on the battle.js entry after plan 008's; the mat.css and arena.css entries rename `.result h1 {` to `.result h2 {`, and the Mat's reduced-motion rule is restored), `public/battle/shared/battle.js`, `public/battle/mat/mat.css`, `public/battle/arena/arena.css` and `sync.lock.json` (by the sync), `docs/sync.md`.
- **Checked**: sync --check `in sync` before and after; step 1 anchor counts 1,1,1,1,1,1,2,2; step 5 counts ok, 2, 0, 0/0, 2/2, 1, 0; phone-memory --check passes; `pnpm test` 10 of 10; `pnpm build` ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`.
- **Open**: the browser gate (plan step 6: one h1 while playing, non-empty live region, h2 at the result, Mat rail transition 0s under reduced motion) was not run by the executor; the plan hands it to the lane reviewer. The upstream request to the play lane and the single-key shortcut decision (WCAG 2.1.4) remain.

## 2026-11-10: The sound player keeps the choice after Back, the battle's key answers, waits keep real time, a failed manifest retries (improve/019-sound-player-robustness, executor agent)

- **Type**: fix
- **Changed**: `scripts/sync.mjs` (four groups of anchored pairs on the `public/sound/sound.js` entry, after plan 005's), `public/sound/sound.js` and `sync.lock.json` (by the sync), `docs/sound.md`, `docs/sync.md`.
- **Rationale**: pageshow reads the saved choice after a back-forward restore; the battle's speaker key plays `bt.ui.toggle` and skips the gallery group; the player's timers use `battlePace.realTimeout`; a failed manifest clears its cached promise and re-arms the gestures.
- **Checked**: sync check `in sync`; marker counts ok, 1, 1, 1, 4; `pnpm build` 256 pages, 248 sitemap URLs, 3565 files, all checks pass. Browser (preview, agent-browser): (a) true then false on / and on /es; (b) true offline, then true after the second press online; (c) pressed "true", toggled true, files 128.
- **Open**: the upstream request to the sound lane (four lines in the plan); the reviewer appends it.

## 2026-11-10: a new hand lets the last hand's card kits go (improve/022-sound-memory-on-phones, executor agent)

- **Type**: perf, plan 022, stacked on 7245c52
- **Changed**: `scripts/sync.mjs` (two pairs on the sound.js entry: `unload(group)` and its export; two on the battle.js entry: a new hand unloads the card kits it does not hold), `public/sound/sound.js` and `public/battle/shared/battle.js` (by the sync), `sync.lock.json`, `docs/performance.md`, `docs/sync.md`.
- **Rationale**: nothing but a faded theme was ever released, so each New Rival hand added its three new rival cards' decoded kits (about 2.2 MB a card) for the rest of the visit.
- **Measured**: Chromium, iPhone 14 descriptor (coarse pointer true), three Auto hands, New Rival after each; `Sound.stats().pcm`. One-shots at hand 1, 2, 3 loaded: 26.2, 32.5, 39.3 MB before; 26.2, 27.1, 27.6 MB after. `d` 13.1 MB before, 1.4 MB after; hand 3 total 67.7 to 56.1 MB loaded, 41.1 to 29.4 MB at the result. An unloaded group loads again (`card:katagami` 27.6, 26.1, 27.6).
- **Checked**: sync check `in sync`; marker counts 1, 1, 1, 1; phone-memory check six lines; `pnpm test` pass 10, fail 0; `pnpm build` 256 pages, 248 sitemap URLs, 3565 files, all checks pass.
- **Open**: the upstream request to the sound lane (add and export `unload(group)` in `r4/sound/sound.js`, after `evict` and in the `Sound` object) and to the play lane (`r4/play/shared/battle.js` `start()` unloads the previous hand's card groups the new hand does not hold, before loading the new hand's; log `r4/play/REQUESTS.md`); the theme question for Kevin: themes are decoded whole on every iPhone (28.5 MB while a hand plays) because `navigator.deviceMemory` is absent in Safari, and streaming them on a coarse pointer would lose loop points, lap changes and the Final Turns layer there; not checked on a real iPhone.

## 2026-11-10: on a deal the Arena's pads start hidden instead of fading out at the reveal (improve/p2-battle, executor agent)

- **Type**: fix, plan 023, stacked on 4e42cd5
- **Changed**: `scripts/sync.mjs` (one pair on the `board.js` entry: pads created with `data-on="false"` when `ctx.dealing`), `public/battle/arena/board.js` (by the sync), `sync.lock.json`, `docs/performance.md` ("The battle's pops and their causes"), `docs/sync.md`.
- **Rationale**: on a deal the Arena created its pads visible, laid the board out, and only then marked them hidden, so they faded out in front of the visitor and came back with the first cards. Creating them hidden always was tried and rejected: a Mat-to-Arena switch then faded the pads in over 0.2 s.
- **Before**: the Arena's first frame showed both pads on an empty floor, gone in the next frames, back with the first card.
- **After**: no pad before its side's first card; a Mat-to-Arena switch still shows both pads in its first Arena frame; both pads and both flags are there once the first cards have arrived.
- **Checked**: anchor count 1 and 1; sync ended `1 written, 0 removed`; marker counts 1 (new pair) and 1 (plan 008's pair); sync check `in sync`; phone-memory check six lines; `pnpm test` pass 10, fail 0; `pnpm build` 256 pages, 248 sitemap URLs, 3565 files, all checks pass.
- **Open**: four upstream requests to the play lane (pads and flags created hidden on a deal; hide the interface per batch, not per shot; per-card kit and `data-boot` scope; the font gate), as in the plan's "Upstream request" section; a reload in the middle of a hand was not reached in a browser.
## 2026-11-10: the 26-card battle routes, measured (spike, asked by improve plan 026, Claude Code)

- **Type**: spike
- **Changed**: nothing that ships. The result document is `plans/results/026-battle-26-cards.md` on `improve/audit`.
- **Recommendation**: field all 26 cards by rebuilding only `engine.js` first, because the 572 uncommitted battle-r4b
  entries touch nothing under `engine/` or `runtime/`, while every open flash failure and the 27 to 48 hour check
  estimate sit on the scene path; the eight then play default scenes until a scene route follows.
- **Measured**: a committed-scene export plus the dry run's three engine files validates 104/104, 26/26, 26/26, 0 problems;
  none of the eight has a shader world, so fielding them adds no WebGL context under plan 009's two-world cap.
- **Open**: 6 questions for Kevin (battle-r4b's work, machine time, default scenes, the 12 move names, who builds, the
  four trait hooks).
## 2026-11-10: a card page plays its card's own sound on the visitor's press (improve plan 028, Claude Code)

- **Type**: feature
- **Asked**: improve plan 028.
- **Changed**: `src/components/Header.astro` (the sound key shows on `/cards/<id>`, one spacer stays for the pause key's room), `src/views/Card.astro` (one inline script: nothing is fetched until a trusted press of the card or of the key; then the player by content address, `manifest.gallery.json` and the card's `sig:<id>` group), `docs/sound.md` (one paragraph under "Where it is wired"), `memory.md`.
- **Checked**: `pnpm build` ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass`; `pnpm test` pass 10, fail 0. Built pages: `id="sound"` once and one spacer on the three card pages checked, none and two spacers on about, cards, 404 and es/about, once on index. `data-player="/sound/sound.js?v=` once on three card pages; no `boot.gallery.js` on the card page; no sound `<link>`; the script parses, one `import(`, no `fetch(`. Note: `grep -c 'sound.js'` prints 1 on about, cards and 404 because the header's existing script comment names sound.js; no player is loaded there.
- **Open**: the reviewer's browser checks (no sound file before a gesture, the header's positions, the paint recording); the first press can be silent on a cold load; a keyboard cannot press the card (it is not a control).
## 2026-11-10: the 26-card battle routes, corrected (spike, improve plan 026, Claude Code)

- **Type**: spike (correction of the entry "the 26-card battle routes, measured")
- **Changed**: nothing that ships. The result document `plans/results/026-battle-26-cards.md` on `improve/audit` is rewritten in place (Revision 1).
- **What the first entry got wrong**: it said to rebuild only `engine.js`. The battle page's engine is inside `kit.js`
  (`window.showdown`; `vendor/battle/mat/index.html` loads `media.js` and `kit.js`, never `engine.js`). `engine.js` is
  build-only on the site (the roster for `cards.ts`), so an engine-only rebuild would open Battle buttons for teams the page
  refuses. Every route needs a rebuilt kit, with `engine.js` rebuilt in the same step.
- **Recommendation**: Route C redefined: a kit rebuilt from the committed tree with the 26-card engine, the eight on default
  scenes until their own scenes pass the page flash scan; its first gate is the page flash scan over the 18 fielded cards.
- **Measured**: of the 186 files the shipped kit was built from (`r4/play/vendor/SOURCES.md`), 116 differ in the committed
  tree (93 of 133 scenes, 7 of 10 broadcast/src, 7 of 8 engine, 5 of 16 runtime, 4 of 19 other). Last page flash readings:
  next-a (committed = working tree, 2026-11-04) sandbox-arena 86 of 104 variants over the limit, sigil-ui 85 of 99,
  dedalus-terminal 67 of 109, ariadne 252 margin rows in an older run; next-b committed scenes have no reading, the fixed
  working-tree copies 40 open rows. Kit builds in scratch from copies of `.work/mat/build.mjs` and `.work/study/bundle.mjs`
  (entry files re-pointed to the export): (a) eight unregistered 730,959 bytes, `"ommc"` 1, `"katagami"` 14, phone-patch
  anchor 1, `FIGHTERS.length` 26; (b) eight registered 811,308 bytes, `"ommc"` 13, anchor 1, validator 104/104, 26/26, 26/26,
  0 problems. Both `media.js` hold 18 cards. Arena: the eight are in `r4/stage` under `roster.next` and need adding to
  `roster.fields` before `build.mjs` puts them in the Arena manifest.
- **Open**: 7 questions for Kevin (battle-r4b's scene work, default scenes, machine time for the 18-card re-check, the 12 move names,
  the four hooks, who builds and when the pin moves, saved replays). Built kits are in `~/k7-rescue/improve-audit/lane-d/kit-026/a/` and `b/`.
- **Run by the reviewer** (kit (a) swapped into a copy of the build, Playwright Chromium, Auto): a Mat battle between six staged
  cards plays to its result with no page error (404s: the eight's gallery grounds and move thumbnails); in the Arena a staged
  lead has no figure and the battle never leaves its entrance (150 s), while fielded cards play; the same teams and seed give
  a different battle than today's kit (Defeat in 9 turns, Victory in 12), so saved replays change with any kit rebuild.
## 2026-11-10: Claude of Tanks' October footage in the battle's moves, tested in a scratch export (spike, asked by improve plan 030, Claude Code)

- **Type**: spike
- **Changed**: nothing that ships. The result document is `plans/results/030-claude-of-tanks-footage.md` on `improve/audit`.
- **Verdicts**: Sabot Round, One Spec and 14 v 14 GO now (data only: the manifest entry plus the nine files); Killcam GO with the kit (its scene holds a point in the clip's own pixels, `ENTRY` at `claude-of-tanks.killcam.ts:22`, and scene files change only when `kit.js` is rebuilt).
- **Measured**: the data build needs git-ignored media, so a committed-only export fails (357 ignored entries in `r1/study-roster18` and `r2/plates`); with those cloned in, the footage changes exactly one card (`data/media.js: claude-of-tanks`), the splice leaves the other 17 cards equal and the three sync anchors match once each; the new clips are 1600 x 900 and 9,373,541 bytes in all.
- **Run by the reviewer** (the new clips and the entry's `moves` put into a copy of the build, today's kit, Playwright Chromium, the four moves by key on the Mat): all four new clips play with no page error or failed request; Killcam's ring draws at the old clip's point, so it waits for the kit as the scene check says.
- **Open**: 3 questions for Kevin (three clips now or all four with the kit, drop the old `*-clean.mp4` files, the optional trait clip).
## 2026-11-10: the logo decision sheet (improve plan 027, Part 1, Claude Code)

- **Type**: decision sheet
- **Asked**: improve plan 027.
- **Changed**: nothing that ships. The sheet is outside every repository, at `/Users/kevinliu/k7-rescue/improve-audit/logo-decisions/index.html` (it holds Kevin's portrait mark, so it is never copied into a repository or published). The questions are in `plans/results/027-logo-decisions.md` on `improve/audit`.
- **Questions**: Kevin Wiki's logo (portrait, emblem or a new crop), 050525's logo (cursor, title or favicon wing), Podium trophy's origin, Claude of Tanks' archived shield, the Atlas monogram under the 11-01 ruling, Sevenfold's address, and the logo-contrast fix (E15).
- **Checked**: candidates read from rounds `20496336` with `git show HEAD:` only (8 files, byte counts match the plan); the sheet has 32 `<img` lines, no `<script`, no `http` in any `src` or `href`.
- **Open**: Kevin's answers, then Part 2 (the request block and the E15 re-measure) once the cards' session has committed.
- **Looked at by the reviewer**: the sheet rendered locally from `file://` with no request off the disk; all eight candidates show at 20 and 44 px and enlarged.

## 2026-11-10: ship check of the audit release candidate 259ae60 (release/next, Claude Code)

- **Type**: release check
- **Candidate**: be85bbf + improve/p2-on-i18n a95d4f5 (audit plans 011 to 028, 030, 031; merge 08324f0) + the AGENTS.md command
  block refreshed by agent-docs (259ae60). The scaffold also proposed four new SKILL.md files; none were added (a
  `src/pages/SKILL.md` would publish as a page). Plan 029 stays out until `pnpm i18n:translate` runs.
- **Gates**: sync in sync; `pnpm test` 20/20; `pnpm check` 0 errors; negotiation 16 cases; phone-memory; i18n-extract;
  build `256 pages, 248 sitemap URLs, 3565 files`; check-release 7 cases.
- **Preview** `kevinliu-studio-gdb07hq62`: Vercel took Node 24 from `engines` (the project setting says 26.x; the build cache
  was skipped once) and installed from the frozen lockfile; smoke and check-seo (249 pages, 490 links) pass; `?v=`
  addresses get a year and the same file without it max-age=0; fx SVGs a day without `?v=` and a year with it, so `has`
  and `missing` work; eight files byte-identical to the local build. GitHub action tags checkout v7, setup-node v7 and
  pnpm/action-setup v6 exist; the workflow first runs on push.
- **Browser checks against production** (~/k7-rescue/release-next/checks/p2-*):
  - Function: 9 of 9 pass, including plan 018's gate (one h1, h2 at the result, 28 live writes, reduced-motion rail 0s), and 016 (P only from the dock; rival group; both status halves translated; no hang on /es and /pt).
  - Layout: 6 of 6 pass in Chromium and WebKit. Mat slips are 0-pixel different; card headers have no overflow at 320 to 1440 in four languages.
  - Memory: 5 of 5 pass on the iPhone 14 profile:
    - Home loads 61 pictures and 3.0 MB, against 85 and 3.9 MB.
    - Battle sound kits after three hands: 26.2/27.1/27.6 MB, against 26.2/32.5/39.3 MB.
    - Arena and the five-minute soak are within noise.
- **Open**: plan 019's back-forward restore could only be simulated (headless browsers never restore from that cache); no
  real phone, Safari or screen reader; negotiated Markdown has no canonical Link header (also on production).
- **Shipped** (2026-11-10): Kevin said "Yes, push main". main fast-forwarded d3fc558 to 8888233; production deployment
  `kevinliu-studio-qus6l73l6` (dpl_4c6GLm19ffiyGVkmPJDUYezUHDLd) Ready on www.kevinliu.studio, .biz and kevin-liu.tech, built on
  Node 24 with the guard passing; smoke.mjs passes on www; nine live pages and files byte-identical to the checked build;
  /es/no-such-page 404. Rollback: `kevinliu-studio-bpspo4ajg` (d3fc558), docs/deploy.md. The first GitHub Actions run of
  check.yml did not start: the account is locked for a billing issue (the same annotation on turboslide), not a workflow
  error. This record is committed on release/next and not pushed.

## 2026-11-10: the battle's own words in every language (feat/i18n, Claude Code)

- **Type**: feature (branch, not pushed). Kevin: "CONTINUE EVERYTRHING" after choosing the strings-only backport.
- **Rounds**: a session in the rounds repo gave round 5's battle one table of its words, branch
  `play/strings-on-42ff51c7` (481a02cd: shared/strings.js, 271 keys plus 56 trainer lines; 0a919baa: the HUD reads
  `card.<id>.move.<name>.feature` and `card.<id>.trait.rule` before the card's English). No round 6. English is
  byte-identical to 42ff51c7 in both modes (its check). Keep that branch: the battle pin names its commit.
- **Site**: battle pin 42ff51c7 -> 0a919baa (synced from an export: the 11-09 export of 30e69931 + 42ff51c7 with the
  branch's changed files laid over it; no file deleted). `src/i18n/en/battle.json` (325 keys) is extracted from the
  synced table, translated by GT; `/<code>/battle-strings.js` sets `BATTLE_STRINGS` before the modules, with the card
  features (now in content.json) and trait rules. `scripts/i18n-polish.mjs` writes decimal commas and
  `pnpm i18n:translate` saves the result to GT.
- **Checked**: lock-check, build (256 pages) and the guard pass. Headless Chromium auto-matches to the result: es Mat
  at 1440, ja Arena and de Mat on iPhone 14: translated turn tab, move panel descriptions, log, result keys and trainer
  quotes, Leave to `/<code>#you=...`, tab title in the language, page width = viewport, no page errors.
- **Open**: still English by design: card faces, move and trait names, the tooltip's move rule line (it carries
  in-battle accuracy edits). GT wrote HP as both "PV" and "PS" in Spanish. The rounds worktree
  `~/Documents/ChatGPT/portfolio-design-rounds/2026-10-30-strings` can go once its branch is kept elsewhere.

## 2026-11-11: ship check of the translated battle release, candidate 6f7fac9 (release/next, Claude Code)

- **Type**: release check
- **Candidate**: fb2d27d (shipped audit release + its record) + merge of feat/i18n c21d5f2 (8d93bfb) + the i18n session's
  layout fixes 34e0bf8, 4320309, 318e2b0 and 6f7fac9 (fast-forwards).
  - Battle pin 0a919baa, re-synced from `~/k7-rescue/release-next/rounds-0a919baa`: rounds-42ff51c7 with the 12 files of `git diff 42ff51c7 0a919baa` laid over it. c21d5f2 reads in sync against it.
  - Plan 018's h2 patch now anchors on the `txt('result.*')` line.
  - vercel.json adds battle-strings.js to the `?v=` year rule.
- **Gates**: sync in sync; `pnpm test` 20/20; `pnpm check` 0 errors; negotiation 16; i18n-extract (battle.json matches the
  synced table); build `256 pages, 248 sitemap URLs, 3573 files`; check-release 7.
- **Preview** `kevinliu-studio-b676ywgpv` (Kevin: "Yes, deploy a preview"):
  - The Vercel guard passes; smoke and check-seo (249 pages, 490 links) pass.
  - `/<code>/battle-strings.js?v=` gets a year, immutable; the plain address gets max-age=0.
  - Five pages are byte-identical to the local build.
- **Browser checks** (~/k7-rescue/release-next/checks/bs-*):
  - Function on 8d93bfb, 4 of 4:
    - English battle text and results are identical to production.
    - All seven languages play to the result, translated, with no placeholders or raw keys.
    - The audit battle fixes (018, 019, 023) hold; the /es dock battle plays in Spanish.
  - Memory on 8d93bfb:
    - The plan 022 kits are unchanged (26.2/27.1/27.6 MB); the Arena is within noise.
    - Every battle page's heap is +0.2 to 0.3 MB from the new 19 KB shared/strings.js.
    - /<code>/battle-strings.js is about 15 KB gzipped.
  - Layout failed on 8d93bfb, 4320309 and 318e2b0: the move tooltip at 320; the result summary, turn tab and plates at 1280; the ja/ko bench label; then the trait-name ellipsis and the de result key at 320.
  - Layout passes 6 of 6 on 6f7fac9 in Chromium and WebKit, in all seven languages at 320, SE, 390, 1100, 1280 and 1440. English is 0px against production.
- **Open**: at 1280 the Mat's turn tab shows the round's short labels (the pace stays in its tooltip) up to 1439 px on
  translated pages; the move tooltip's rule line and card/move/trait names stay English by design; Spanish HP reads
  both "PV" and "PS".
- **Shipped** (2026-11-11): Kevin said "Yes, push main". main fast-forwarded 8888233 to c08f0fe; production deployment
  `kevinliu-studio-810jiizk6` (dpl_HNgtUJ3tg5yxPCKA4PpX1tznUhoe) Ready on www.kevinliu.studio, .biz and kevin-liu.tech, guard
  passing on Vercel; smoke.mjs passes on www; nine live pages and files byte-identical to the checked build
  (dist-release-6f7fac9); /ja/battle-strings.js?v= serves a year, immutable; /es/no-such-page 404. Rollback:
  `kevinliu-studio-qus6l73l6` (8888233), docs/deploy.md. This record is committed on release/next and not pushed.

## 2026-11-12 — i18n on round 6 (feat/i18n on release/next 6ca803d)

- **Type**: translation + layout fixes for translated battle pages.
- **Rebase**: the two held i18n commits now sit on 6ca803d (the release's own pin move to f28393ef); sync files and
  public/battle are release/next's, byte-identical to the earlier pin move.
- **Changed**: `src/i18n/source.mjs` and `scripts/i18n-extract.mjs` (battle.json takes engine trait rules, moves
  the cards lack by name, and forms.js tower moves: 488 keys); `src/i18n/*/battle.json`, `gt-lock.json`, fonts;
  `src/components/BattlePage.astro` (plate fixes below); `docs/i18n.md`.
- **Fixes found by probing against an English baseline** (same probe and team at /battle):
  - The trait name lost a sub-pixel to the flex shrink and ellipsized ("Waves Are D…") on 20 of 64 desktop plates:
    its shrink weight is now 0.001.
  - The phone turn tab ran off-screen (fr every phone width, de/es/pt 320, ko rival 320): the `.pace` labels and
    fr/es/ko "your move" were shortened by hand and saved to GT with save-local.
  - The rival's strip at 320 cut its last Seen chip (translated plates keep 64 px for the HP; English instead shrinks
    the HP bar to 14 px): only whole chips show now, the rest wrap to a hidden line.
- **Round 6's own (same in English, left to the rounds)**: at 320 the Switch panel is 150 px tall, so its second bench
  row sits under the move console; the tower's `×0.67` chip spills its move key by 10 px at 1440; clamped tower
  move descriptions on the keys (full text in the tooltip).
- **Checks**: extract --check, sync --check, build + guard pass; probes (tower, desk, moves a/b) in Chromium and WebKit
  on all seven languages: 0 English card descriptions in 672 tooltips per engine, desk clean, tooltips clean.

## 2026-11-13: ship check of the cards refit and round 6 battle, candidate 0757628 (release/next, Claude Code)

- **Type**: release check
- **Candidate**: shipped c08f0fe + its record 95ddae5, then:
  - cards pin 30e69931 → c2b17715 (the ex refit through ex.12, Kevin's wall order, the canvas race and lens tray fixes, the darker logo keylines, og refilmed); design/bake/ no longer ships;
  - battle pin 0a919baa → f28393ef (round 6 3bc364c1, the bench-key fix 67842bc9, the card-text hook port);
  - the i18n session's round 6 translations (488 battle keys, translated-plate CSS);
  - two phone-memory patches (ptd-figure.js liveAllowed and runtime.js drawForm: a touch screen takes Princeton TD's stills, so no worker or sprite).
- **Dropped site patches**: the phone tray wrap and ground.js's phone memory (now in r4/ex); 13 battle pairs round 6 landed, plus plan 008's two companions (keptError and bootFailed are upstream); both board.js pairs.
- **Added sync rules**: arena/ptd-ink.json, r4/ex grounds/matter.js.
- **Gates**: sync in sync; `pnpm test` 20/20; `pnpm check` 0 errors; negotiation 16; phone-memory; i18n-extract; build `256 pages, 248 sitemap URLs, 3733 files`; check-release 7.
- **Preview** `kevinliu-studio-n1hco9eyl`: Vercel guard passes; smoke and check-seo (249 pages, 490 links) pass; 14 files byte-identical to dist-release-0757628; battle-strings `?v=` a year; ptd files and the new CoT clips 200.
- **Browser checks against production** (~/k7-rescue/release-next/checks/ex-*, r6-*):
  - Cards:
    - Phone canvas 0 of 32 loads over 64 MB (production 11 of 32).
    - The lens tray stays pinned.
    - Wall order matches; DOM, tab order and twins keep Kevin's order.
    - Keylines on all 52 tiles, no name covered.
    - og 54 files OK.
  - Battle function 7/7:
    - every battle reaches the result with 0 errors or 404s;
    - the Princeton TD worker only when held;
    - CoT One Spec and 14 v 14 clips play;
    - the site's fixes hold (pcm 26.2/27.1/27.6 MB).
  - Battle layout passes at ≥375 and in translations.
  - Battle memory: a phone Arena with Princeton TD is 492 vs 455 MB renderer, after the two phone patches (it was 624).
- **Open**:
  - Round 6 at 320 px:
    - Switch/Kit panels 110–150 px tall, with rows under the console;
    - tower chips 14–29 px past their tiles;
    - a tower chip spills 6 px at 1440.
  - Desktop with Princeton TD is about +440 MB process total (the live sprite).
  - Desktop 1x is about +40–50 MB from the fxcut masks.
  - The pack's status is split (plan 016's 30 ms join no longer covers rituals.js's timing).
  - ptd-figure.js (13 KB) is still imported on phones.
  - Plan 029 waits for pnpm i18n:translate.
  - Killcam and Sabot Round keep their old clips.
- **Shipped** (2026-11-13): Kevin said "Yes, push main". main fast-forwarded c08f0fe to ab60dfb; production deployment
  `kevinliu-studio-19km5t6d2` (dpl_HvFKWDdDqUniAovzcmMNh8ve2fPs) Ready on www.kevinliu.studio, .biz and kevin-liu.tech, guard
  passing on Vercel; smoke.mjs passes on www; 14 live pages and files byte-identical to the checked build
  (dist-release-0757628, same site as ab60dfb); battle-strings `?v=` a year; the new CoT clips 200; /es/no-such-page 404.
  Rollback: `kevinliu-studio-810jiizk6` (c08f0fe), docs/deploy.md. This record is committed on release/next, not pushed.

## 2026-11-13: speed and usability audit, with the SEO audit's site items (perf/speed-usability, Claude Code)

- **Asked**: Kevin, "do a speed and usability audit", with Speed Insights (mobile p75: FCP 6.73 s, LCP 15.63 s, TTFB 1.49 s, INP 48 ms, CLS 0) and an SEO and answer-engine audit (2026-11-12).
- **Found**: TTFB is network and redirects, not the server (static CDN files, HIT 70 ms, MISS 190 to 290 ms, `Vary: Accept` does not split the cache). The home's first paint waited on 1.5 MB of pack and deck background posters and on 3.4 s of main-thread style and layout for all 26 cards (throttled phone, real GPU; Lighthouse's SwiftShader numbers set aside). The battle's reveal waits on its board's desktop-size pictures (r4/play).
- **Changed**: `src/views/Home.astro`, `src/styles/site.css` (pockets start `data-far`; far cards take `content-visibility: auto` at their exact box; tile backgrounds wait); `src/views/Card.astro` (poster priority); `src/lib/battle.ts`, `src/components/BattlePage.astro` (modulepreloads; the h1 and rules section); `src/lib/site.ts`, `src/lib/twins.ts`, `src/views/About.astro`, `scripts/rules.mjs`, `scripts/rules.test.mjs` (home title and description, `worksFor` on every page, age 20); `src/lib/cards.ts` (poster alt); `vercel.json`, `scripts/smoke.mjs`, `src/pages/robots.txt.ts`; `scripts/sync.mjs` transforms on fighters.js (links), hud.css, battle.js, gallery.js, with `sync.lock.json` (synced from a pin export in `~/k7-rescue/speed-audit/rounds-export`); `src/components/Lang.astro`; docs.
- **Measured** (throttled phone, base ab60dfb vs branch, median of 3): home FCP/LCP 3.78 → 2.99 s, /es 3.84 → 3.02 s, bytes 2.56 → 1.31 MB, load 14.9 → 7.9 s, CLS 0; Arena 12.8 → 11.7 s; Mat 14.9 → 14.2 s (noise).
- **Gates**: build 256 pages pass; test 20/20; check 0 errors; negotiation, lock-check, phone-memory, check-release, sync --check pass; check-seo 249 pages, 498 links pass; Auto battles reach the result on Mat (1440, 320) and Arena (390).
- **Open**: `pnpm i18n:translate` (Kevin's key) before release: CI's `i18n-extract --check` fails until then and translated About pages print the age paragraph in English. Kevin to pick the canonical role (title says design engineer; `jobTitle`, BIO and facts say infra-product engineer). r4/play requests listed in the report. Not deployed.

## 2026-11-13 — i18n for the next release (feat/i18n on release/next 3224f65)

- **Type**: translation (Kevin's "Yes, translate" for this release, relayed by the release session).
- **Changed**: `src/i18n/source.mjs` (`homeParts`: the home title, lead and description from `src/lib/site.ts` as
  `{name}`/`{projects}` templates), `src/lib/twins.ts` (`homeTitleIn`, `homeLeadIn`, `homeDescriptionIn`; the twins
  open on the lead), `src/views/Home.astro`, every `content.json`, `gt-lock.json`, fonts, `docs/i18n.md`.
- **Decisions**: translated descriptions keep Seo's 160-character sentence fit, so Latin languages and ko print the lead
  alone; fr "ingénieur design" by hand (GT's "ingénieur en conception" names a mechanical engineer), saved to GT.
- **Checks**: extract --check, gt-lock and the build pass with no [i18n] warning; homes, /about and /battle in 8
  languages at 320, 390, 1280 and 1440, human and Machine views (twin opened), Chromium and WebKit: no overflow, header
  in one row, twin wraps. The battle's flags at those widths all appear in English too (mark x rail keys by 1 px at
  320/390, console tray overlap, clamped move text), except the translated strip's intended name truncation.

## 2026-11-14: ship check of the speed and usability release, candidate e82fc5d (release/next, Claude Code)

- **Type**: release check (Kevin: "Ship-check it")
- **Candidate**: shipped ab60dfb + its record, then:
  - perf/speed-usability a40e98d (merged at 402ec90);
  - Kevin's "Design engineer everywhere" (3224f65; the same strings as the speed session's 72aedc3);
  - the i18n session's GT run 6a2107c under Kevin's "Yes, translate" (the home title, lead and description as templates, design engineer, age 20, fr "ingénieur design");
  - the speed session's late-subject fix e611e03 (merged at e82fc5d).
- **Gates**: sync in sync; `pnpm test` 20/20; `pnpm check` 0 errors; negotiation 16; phone-memory; i18n-extract both; build `256 pages, 248 sitemap URLs, 3733 files`; check-release 7.
- **Preview** `kevinliu-studio-9kzsrml24`:
  - The Vercel guard passes; smoke passes and check-seo passes (249 pages, 498 links).
  - 14 files are byte-identical to the local build.
  - /sitemap.xml returns 308 to /sitemap-index.xml; robots.txt serves as text/plain.
  - The en, es and ja home titles are the new ones.
- **Browser checks against production** (~/k7-rescue/release-next/checks/su-*):
  - Usability passes:
    - at 320 the Switch and Kit sheets show every row and the chips sit inside their tiles;
    - the speed key keeps focus; the move ring holds;
    - the pack status is one line in 20 of 20 runs (production 7 of 20);
    - the language key's name; poster alt text; layout at 4 widths; SEO.
  - Speed passes items 2–5:
    - phone FCP 3.32 → 2.88 s, load 19.3 → 13.3 s, bytes at load 3.29 → 2.24 MB;
    - memory equal or lower; Save-Data skips the poster warm-up; the soak plateaus.
- **Open**:
  - On a throttled phone scrolled 3 s after load, Princeton TD's subject arrives 1.1–1.6 s after its card (production 0; none at a 20 s start). Judged non-blocking.
  - The Tower sheet still scrolls at 320 (also on production).
  - The 1440 Tesla Zapper chip spills 6 px (also on production).
  - Arena tower tiles visible without scrolling at 320 drop 5 → 3.

## 2026-11-18: /about's project order and logos (feat/about-logos, Claude Code)

- **Type**: feature. Kevin: "in my about section add logos to the left of underlined text and make the order: (from top) Claude of Tanks, Katagami, Glyphfield, Jarhead, Turboslide, Agent Machines, then everything else".
- **Changed**: `src/lib/site.ts` (`ABOUT_FIRST`, `ABOUT_NO_LOGO`), `src/lib/twins.ts` (`aboutProjects`, read by `aboutMd`), `src/lib/cards.ts` (`logoOf`: the card's media.gen.js logo and its deep), `src/views/About.astro`, `src/styles/site.css` (`.projects`, `.plogo`).
- **Decisions**:
  - Only /about and its twins (all eight languages, llms-full.txt's About) take the new order; the wall, /cards, /cards.md, llms.txt and the battle keep the roster's order.
  - The logo is the card's own file in a light metal tile ringed by the card's deep at 55% toward black (card.css `.logo`, Kevin 11-11), the mark one cap height tall, the tile centred on the caps and hung in a fixed column, so every name starts at the same x. The underline is on the name only.
  - Kevin Wiki and Atlas print no logo (11-11). The paragraph links (General Translation, Princeton University) and X, GitHub and LinkedIn get none: the repo has no checked-in mark for them, and General Translation may appear only on the Atlas card. The home page has no About section.
- **Checks**: build and guard pass (256 pages); `pnpm test` 20/20; `pnpm check` 0 errors; i18n-extract --check; negotiation 16; check-seo 249 pages, 498 links. /about at 1440, 730 and 390, light and dark: CLS 0, all 24 logos load, one title x per width, no overflow. Screens in `~/k7-rescue/about-logos/`.
- **Open**: `pnpm sync:check` fails on `public/battle/shared/{hud,strings}.js` against the battle pin f28393ef; the comparison reads the rounds checkout, and this branch changes no synced file. Not pushed or deployed.
- **Shipped** (2026-11-18): Kevin said "Push and merge". main fast-forwarded 3ba6ce1 to 04d370f; production deployment
  `kevinliu-studio-26q2uftwm` Ready; smoke.mjs passes on www; live /about and /es/about print the new order and 24 logos,
  /about.md lists the six first. Rollback: `kevinliu-studio-nd8hh3j7l` (3ba6ce1), docs/deploy.md. This record is
  committed on feat/about-logos, not pushed.
- **Follow-up** (2026-11-18): Kevin, "remove the borders around logos". The tiles keep the card's light metal (a dark-ground mark its own ground) with no keyline ring, highlight or metal edge; `logoOf` no longer carries the card's deep. Build and guard pass; /about at 1440 and 390 in both themes: CLS 0, one title x. Committed on feat/about-logos, not pushed.
- **Follow-up** (2026-11-18): Kevin, "add logos by general translation, princeton, and replace x with x logo as text (𝕏), then logo by github and linkedin. use ONLY svgs for all and use thesvg.org for anything".
  - Marks, each an SVG in `src/assets/about/` with its source and licence, inlined by `src/lib/brands.ts` through `src/components/BrandLink.astro` on the same light tile:
    - Princeton, GitHub and LinkedIn are thesvg.org's `default` files (CC0, CC0, MIT).
    - thesvg.org has no General Translation mark (none in its 7,941-icon registry), so it is the GT monogram from `~/repos/Prototemplate/motion/kit/brand/gt-mark.svg`. Inlined, it ships no file of its own and appears only on the /about pages `gtAllowed` already admits (docs/content.md).
  - X prints as 𝕏 in a `span.sym` in the system's symbol face (Apple Symbols on this Mac; no Katagami face holds U+1D54F), named "X" for screen readers. `verify-build.mjs` leaves `span.sym` out of the translated pages' face check, as it does the language list. The twins keep "X".
  - A mark and its name's first word are one unbreakable run (`.nw`), so a mark never ends a line alone (Spanish at 390 did).
  - Project logos are unchanged: Jarhead, OMMC and Podium are still the cards' webp files.
  - Checks: build and guard pass; `pnpm check` 0 errors; test 20/20; i18n-extract --check; check-seo 249 pages, 498 links. /about, /es/about and /ja/about at 1440, 730, 390 and 320, light and dark: CLS 0, no mark parted from its word, one title x, no overflow. Not pushed.
- **Follow-up** (2026-11-18): Kevin, "wait gt has a new logo now". `src/assets/about/gt.svg` is now the refined globe (`refined-1112`; its path's sha256 matches `public/brand/gt-globe-logo.json`), copied unedited from Prototemplate origin/main `public/marks/production/gt-mark.svg`, the one-color master; the doubled-line monogram is GT's previous logo (BRAND.md section 4). `brands.ts` drops each file's role and aria-label, since the mark is decorative. Build and guard pass; CLS 0 in both themes. Not pushed.
- **Follow-up** (2026-11-18): Kevin, "push all our logo updates, but dont let them be on the weird white square".
  - Every /about mark now sits straight on the page, with no tile.
  - A mark drawn in dark ink alone (`src/lib/ink.mjs`) follows the text's colour on the dark theme, so it reads in both themes. That covers Elo, Glyphfield, Katagami, Mailroom, Turboslide, GitHub and GT: an inverted image for a card file, currentColor for an inlined brand mark.
  - Sigil UI and Sevenfold (`ABOUT_INK_FIGURE`) draw inline with their pure black as currentColor, since their black is figure, not ground. Powerlifting's black is its ground, so it stays as printed.
  - Marks on their own dark ground (Local Search, Ariadne, 050525) keep that ground.
  - `ink` is `.mjs` because `scripts/i18n-extract.mjs` runs `cards.ts` in Node.
  - Checks: build and guard pass; check 0 errors; test 20/20; i18n-extract --check; negotiation 16. /about and /es/about at 1440, 730, 390 and 320, light and dark: CLS 0, 28 marks, none split, none blank, no tile, one title x, no overflow.
- **Shipped** (2026-11-18): Kevin, "also push all our logo updates". Rebased on main f3987f1 (the animated signature; memory.md and docs/deploy.md conflicts were appends, both kept); main fast-forwarded f3987f1 to 1ede34f; production deployment `kevinliu-studio-d9zprutnh` Ready; smoke.mjs passes on www. Live /about and /es/about: 28 marks, 5 ink, 𝕏, the globe, no tile; dark 1440 CLS 0. Rollback: `kevinliu-studio-1szylydqm` (f3987f1), docs/deploy.md. This record is committed on feat/about-logos, not pushed.
- **Follow-up** (2026-11-18): Kevin, "use the correct new logo for claude of tanks, the claude soldier on a tank". /about now draws Claude of Tanks' commander mark from `~/claude-of-tanks` origin/main 407b1714 (`public/brand/mark-paper.svg` on the light theme, `mark.svg` on the dark), unedited and inlined from `src/assets/about/claude-of-tanks-{light,dark}.svg` (`ABOUT_LOGO_PAIR`, `markPair`). The tank is wide, so its mark takes the column less 0.3em (`.plogo.wide`). The card still prints the v3 shield from the rounds. Build and guard pass; /about at 1440, 390 and 320, light and dark: CLS 0, the right mark per theme, one title x. Not pushed.
- **Shipped** (2026-11-18): Kevin, "yeah" to pushing the Claude of Tanks mark. Rebased on main c6e5b71 (the signature loop; docs/deploy.md conflict kept both); main fast-forwarded c6e5b71 to 2502d1b; production deployment `kevinliu-studio-d91k0tbsq` Ready; smoke.mjs passes on www; live /about has the commander mark pair. Rollback: `kevinliu-studio-ksfvk7o7x` (c6e5b71). This record is committed on feat/about-logos, not pushed.

## 2026-11-18: the kl signature writes itself (feat/animated-favicon, Claude Code)

- **Type**: feature
- **Asked**: Kevin wanted an animated favicon like www.arlan.me has, "a cool animation", of his own mark (no orbiting dot). Mid-task he added: "the lines drawing themselves in the actual draw order, and should be hoverable in the actual website".
- **Changed**:
  - `src/lib/pen.ts` derives the pen line from the mark's one outline. Its points run in writing order out to the end of the l's tail and back along the other edge. A ray cast across the stroke at each step gives its middle and width, with a median of seven so the k's junction reads true.
  - `src/components/Signature.astro`, mounted in `Base.astro`:
    - The tab icon writes for 1.8 s, holds for 3.2 s, lifts in writing order and writes again.
    - The header's `svg.kl` draws itself in 900 ms on mouse hover or keyboard focus.
    - The static `favicon.svg`, `.ico` and touch icon links are unchanged.
- **Decisions**:
  - SVG frames, not arlan's canvas PNG. In real Chrome a sizeless PNG link never beats `favicon.svg` or the `.ico` with `sizes="32x32"`; this was tested in a headed browser, where the PNG loop ran and the tab kept the static icon. An appended SVG link ties with `favicon.svg` and wins as the later one. The frames are vector, so they stay crisp at any DPR, and they reuse `favicon.svg`'s light and dark style.
  - No faint ghost under the ink, per Kevin's draw-order note.
  - A hidden tab gets the whole mark inline (no fetch), because a `/favicon.svg` href left the tab partly written for about 0.6 s.
- **Verified** (local `astro preview`; this Mac's load average was 15 to 60):
  - `pnpm build` passes the guard; `pnpm check` gives 0 errors; `pnpm test` passes 20 of 20.
  - CLS is 0 on `/` at 1440, 730 and 390, and on `/about` and `/cards/turboslide`, hover included.
  - The tick cost at most 0.3 ms, about 8 ms of script in 10 s. The pen line is computed once in about 2 ms at idle. The module is 2.2 KB gzip.
  - With a real tab switch (agent-browser, headed), `visibilitychange` stopped the frames and the loop restarted on return.
  - Reduced motion leaves only the static links; Pause holds the icon still and resumes it.
  - WebKit and Firefox (Playwright) load with no errors. The header draw works in Chromium and WebKit on `<base href="/ex/">` card pages.
- **Shipped** (2026-11-18): Kevin said "just deploy it fully with the animated logo too". The commit was rebased onto `main` 04d370f (the About logos) and pushed as 313ddbd after the CI gates passed locally. Production deployment `kevinliu-studio-nvrnrfopd` (dpl_EFkFunyd4MNKAv6M2Dpj9Zzh37Ct) is Ready on www.kevinliu.studio. `node scripts/smoke.mjs https://www.kevinliu.studio` passes. On www, the icon link's frames change and the header hover draws with no console errors. The rollback target is in `docs/deploy.md`.

## 2026-11-18: the signature loops without a blank start (feat/signature-loop, Claude Code)

- **Type**: fix
- **Asked**: Kevin: "when we hover over the icon it shouldnt disappear then come back. it should perfectly loop and start from a part of the loop where it undraws itself. same with favicon, undraw the redraw".
- **Changed** (`src/components/Signature.astro`, `src/lib/pen.ts`):
  - On hover or focus the header mark starts whole. It undraws in writing order for 0.7 s and redraws for 0.9 s, and repeats with no pause. On leave it finishes the pass it is in, so it always settles whole.
  - Each mask run's dash moves one way, from offset 0 to -3 with dasharray `1 2` on pathLength 1, so every pass ends where the next begins.
  - The tab icon starts whole, undraws for 1.2 s, redraws for 1.8 s and holds for 3 s. The 0.3 s blank rest is gone.
  - Runs shorter than 4 units merge into the next run, which takes the wider width. On a 0.15-unit run at the k's loop tip, WebKit drew a round-cap dot, and the merge also cuts the mask from 57 paths to 37. Runs waiting to redraw sit at offset -1.02 to -1.98, clear of both dash ends.
  - Cumulative run fractions are clamped to 1, because summed floats broke the keyframe order.
- **Verified** (local preview):
  - The hover loop was frame-checked at 15 fixed times in Chromium and WebKit with no dots. After leave it settled whole, with no animations left running.
  - The tab icon order is whole, then undraw, then redraw, then hold, and the next undraw starts at 6.0 s.
  - The CI gates pass. Each tick costs at most 0.3 ms, about 8 ms in 10 s. CLS is 0 with hover included.
- **Shipped** (2026-11-18): Kevin said "Yes, deploy it". The commit was rebased onto `main` 1ede34f (the About logos) and pushed as ed26467 after the CI gates passed. Production deployment `kevinliu-studio-nvvjx8fz6` (dpl_4biVJGikZzFh9BSnDoYh3NP85KJn) is serving www. The smoke test passes. On www, the hover loop and tab icon order were frame-checked in Chromium and WebKit with no errors. The rollback target is in `docs/deploy.md`.


## 2026-11-18: Claude of Tanks' card shows the commander mark (feat/about-logos, Claude Code)

- **Type**: content
- **Asked**: Kevin: "make sure our claude of tanks card also uses the right logo", after "use the correct new logo for claude of tanks, the claude soldier on a tank". This replaces his 11-11 "Keep the v3 shield" for the card.
- **Changed**:
  - Rounds commit cfc4c9fc (`r4/ex`): `media/claude-of-tanks/logo.svg` is claude-of-tanks@250ce46a92 `public/brand/favicon-mark.svg` byte for byte. The receipts in `art/pop/claude-of-tanks.json` and its two alt printings now name it. `og/claude-of-tanks` and `og/home` (the triptych it leads) were re-filmed with `tools/og.cjs`; both loops are seamless.
  - Here: `PIN.cards` moved from c2b17715 to cfc4c9fc. Since c2b17715, `r4/ex` changed only in docs plus this commit. `ROUNDS=<export> pnpm sync` wrote five files: the logo and the four share files.
- **Verified** (local preview): `pnpm build` and its guard pass. `/cards/claude-of-tanks` shows the commander tile in both themes at 1440, 730 and 390 px, the image loads, and CLS is 0.
- **Open**: not pushed or deployed.

## 2026-11-26: the check workflow can run (ci/actions-run, Claude Code)

- **Type**: ci
- **Asked**: Kevin: make `.github/workflows/check.yml` actually run and get one green run. Vercel deploys are unaffected.
- **Cause**: every run from 2026-11-10 to 11-18 ended in `startup_failure` with the annotation "The job was not started because recent account payments have failed or your spending limit needs to be increased". The workflow file was not the problem. The account's Actions budget is $0 with "Usage blocked" (settings/billing/budgets). That blocks paid minutes, which only a private repository uses. The repo was private then and is public now, and public repositories on standard runners are free. Turboslide had the same annotation and started passing once it was public. main has had no push since 11-18, so no run has happened since the change.
- **Changed**: `check.yml` gains `workflow_dispatch`, so a run can be started by hand. A `startup_failure` run cannot be re-run, and before this only a push could start one.
- **Verified**: every step of the workflow, run in order on Node 24.22.1 and pnpm 11.15.1, passes in a clean clone of the branch: install, 20 tests, astro check, negotiation, lock check, phone patches, i18n extract, build and guard, release script. None of them reads the rounds folder or an env var.
- **Open**: if the repo goes private again, the $0 Actions budget blocks every run again.

## 2026-11-26: the site gets faster without changing what it shows (perf/fast-site, Claude Code)

- **Type**: performance
- **Asked**: Kevin, "make our app much more performant and fix everything get all work done related to this", keeping the 26 cards, the battle in both modes, the sound and the Claude of Tanks hero exactly as they are.
- **Measured** (docs/performance.md, 2026-11-26 round): production at 1440, 730, 390 and on the throttled phone. Speed Insights field data needs the paid Plus add-on to query, so it is all lab. The costs, largest first: the battle's phone reveal (9.9 s on the Mat, 11.2 s in the Arena; card pictures at full size and a serial Arena boot), the round code shipped with its comments (the wall's render-blocking CSS 57 KB on the wire), and the wall's first second after load on a desktop (r4/ex grounds, upstream).
- **Changed**:
  - `scripts/sync.mjs` patches `kit.js` so a board card prints with `sizes`; markup.js then takes the smallest subject cut at least as wide as the card's device pixels. Bounds measured through Auto battles at six viewports.
  - `scripts/minify-dist.mjs` (in `pnpm build`, tested) minifies every round script and stylesheet in `dist/`, names kept. `esbuild` 0.28.2 is a pinned dev dependency with its install script off.
  - `scripts/budgets.json` and `scripts/budgets.mjs`: the guard fails a page over its kind's byte budget. Main fails it on 272 page checks.
  - The header's links and the card pager prefetch only after the page has loaded (`data-prefetch-later`, `Header.astro`).
  - IndexNow (a71af75 from perf/speed-usability) is on the branch; the GT fact commits are not (they need a translation run).
- **Verified**: build and guard pass; `pnpm test` 28 of 28; `pnpm check` 0 errors; every check in `.github/workflows/check.yml` run by hand passes. Every main route at 1440 and 390 loads with no error; four Auto battles reach their result; the wall's interactions behave the same; page and board screenshots match the previous build (board at most 0.008% of pixels by more than 16 levels).
- **Open**: on the throttled phone the wall's LCP reads 4.35 -> 4.75 s while its FCP improves 2.78 -> 2.24 s. DevTools throttling splits bandwidth evenly across requests, and the page's low-priority requests now start sooner beside the high-priority first poster; a Vercel preview is the test. Not pushed or deployed.
- **Preview** (2026-11-26, Kevin: "Yes, push and preview"): pushed perf/fast-site b4b86da; preview `kevinliu-studio-ghzgiomin`. Smoke and check-seo pass. Against production on the throttled phone through one shaped 1.6 Mbps link (`shape-proxy.mjs`): wall LCP 2.98 -> 2.89 s, card page 3.17 -> 1.56 s, Mat reveal 15.78 -> 11.59 s, Arena 11.64 -> 10.62 s. The wall's DevTools LCP regression (4.34 -> 4.90 s there too) is DevTools' even share per request, not the page. Main moved to a91bcdf (CI and memory only), so the branch needs a merge, not a fast-forward. Not deployed to production.
- **Shipped** (2026-11-27, Kevin: "Yes, ship it"): main fast-forwarded a91bcdf -> 72fb0f7; production `kevinliu-studio-5gjhed2mw` (dpl_2qPJrMXSvEd8tCNh1k8esbgKekLc) serves www. Smoke and `check-seo.mjs --external` (249 pages, 569 links) pass on www; the home page and both battle modes load on the throttled phone with no page error and CLS 0. Rollback target in docs/deploy.md. Still open: the IndexNow send (`--since 2026-11-18`), the GT translation run for f5268b6, b18883c and plan 029, and Speed Insights Plus (paid). Drop the site's `kit.js` sync patch in the sync that takes battle-026's kit (01caf5ea carries the board sizes).

## 2026-11-28: felt problems measured, one build gate, single sources (arch/entropy, Claude Code)

- **Type**: perf, refactor, tooling
- **Asked**: Kevin: "the website interactions and loading and other stuff is still very bad", then the architecture
  /goal (reduce entropy round by round). battle-026 owns the battle and card files until its sync.
- **Measured**: every route and interaction, throttled phone and 1440, local HTTP/2 of production's code
  (docs/performance.md, 2026-11-28). The battle's reveal (9.7 to 11.3 s on the phone, a 3 to 7 s kit.js frame) is the
  worst by far and went to battle-026; then the wall's cold load (2.7 s, the second card pops 1.5 to 2 s later) and
  the return to the wall.
- **Changed**: 0142f25 the build runs lint (oxlint), tests, lock, translation source, Astro, minify, guard and the
  Release check, so Vercel and CI enforce one contract; vercel.json's languages and pages are tested against
  locales.mjs and src/pages. edfc3c2 English reads L('en') like every language. b468ec3 one content hash, host, abs,
  CODES, SITE and language split. c7a1409 locale typography in LOCALES; scripts/architecture.test.mjs. a88f95f
  hover prerender of the next pages on desktops; analytics waits for a prerender to open. 4ce47b3 docs.
- **Checked**: every refactor commit's dist is byte-identical to main's (3,737 files) apart from sitemap lastmod;
  `pnpm build` passes; mutation tests show the route contract, the src/pages .md guard and the architecture test fail
  on a planted regression.
- **Open**: docs/entropy.md task pool and "Waiting on Kevin"; ADR 0002 (rounds as a package) after battle-026's sync;
  the prerender's gain needs a real browser on a preview. Never measure production in bulk: it trips Vercel's
  Security Checkpoint for the whole network.

## 2026-11-28 (later): review fixes and rounds 3-4 (arch/entropy, Claude Code)

- **Changed**: one twin endpoint over TWINS; one twin lookup; saved-choice keys and the sound rule in src/lib/state.mjs;
  card id lists and the fighters.js record checked at build; pages read twins' named parts (fixes the ja and ko card
  pages' missing pinned line in the Machine view); views patch round HTML only through src/lib/patch.ts swap. Review
  fixes: prerender on press, not hover (a hover prerender opened pages with a stale view); a back-forward restore
  re-reads the Human or Machine view.
- **Checked**: dist byte-identical per refactor apart from the intended changes; sound key matches main in 8 cases;
  bfcache restore takes the new view; architecture.test.mjs holds 8 rules.
- **Open**: docs/entropy.md task pool (after-sync items, Kevin's calls). serve2.mjs caches compressed bodies: restart
  it after every rebuild.

## 2026-11-28 round 5: Kevin's calls (arch/entropy)

- **Type**: perf + refactor + SEO. Kevin approved all seven pending calls (relayed by Portfolio redesign).
- **Changed**: `src/styles/site.css` (1x frost on `pointer: coarse`), `src/views/Home.astro` (sound boot at idle after
  load or the first press; the key saves the choice before the player), `src/views/Card.astro` + `Seo.astro` (one
  description cutter; architecture rule 9), `scripts/lastmod.mjs` + `lastmod.json` (ADR 0003; git dating removed from
  `astro.config.mjs`), `docs/sound.md`, `docs/seo.md`, `docs/entropy.md`.
- **Numbers** (throttled phone, median of 3): frost 89.2 to 22.7 KB, FCP unchanged; sound files moved from 0.7-4.7 s to
  7.5-8.7 s, FCP unchanged; P5 and L1 leave every page byte-identical; lastmod re-dates 52 pages against production
  instead of 232.
- **Rule**: commit `lastmod.json` with any change that moves a page's output (the build prints the count).
- **Open**: C1 (one card cost) after the battle sync; N1 (stat names) needs a translation run; merge/deploy needs
  Kevin's yes in this session; H1 English home description is 169 characters.

## 2026-11-28: release, the arena share image, and where the lag lives now (arch/entropy, Claude Code)

- **Type**: release + fix + measurement
- **Asked**: Kevin, 2026-11-28 in this session: "YES DO IT" (merge and deploy arch/entropy, then the translation), then
  "let's do everything else. the current site on kevinliu.studio is still super laggy tho".
- **Released**: main fast-forwarded ba959ef → 1382d4b, production `kevinliu-studio-8seob1qsj`
  (dpl_AnR1JYW4mMzt7BdJx9xNkQ5D7yRv); rollback target `kevinliu-studio-gbr18t7ue` (docs/deploy.md). Light check green.
- **Translation not run**: the GT project key (.env.local of the deleted 11-09 feat/i18n worktree) is on no disk here.
  arch/i18n-run waits on Kevin's key or his yes to make a new one.
- **Fixed** (5eca53b): /share/arena.jpg's ground is baked once (src/share/arena-ground.jpg), since sharp's blur printed
  different bytes on Vercel than on a Mac and re-dated the 8 arena pages every deploy. A Mac build prints the same
  image (0 pages changed). Check the next deploy's sitemap: the arena pages should keep their date.
- **Measured lag** (Kevin's Chrome on the live site; local copy at 2x and as the throttled phone, raw in
  ~/k7-rescue/arch-2026-11-28/raw/r6-felt-*.jsonl):
  - Mac, warm: hover and scroll hold 120 fps (worst frame 27 ms). Cold home: first paint 0.6 s; Escape out of a card
    shows the wall at 372 ms; first interactions after a new deploy can hitch (one 304 ms scroll frame, gallery.js).
  - Phone vs round 0: home first paint 2.7 → 2.2 s but the poster LCP is 4.5 s; /battle first paint 11.3 → 8.1 s;
    Escape → wall 391 ms; Mat ↔ Arena 250 ms (battle.js swap); back to / 0.9 s.
  - Falsified: flipping the 182 lazy pictures to eager is under 1 ms (the 117 ms idle task is the AudioContext
    pre-warm, 114 ms once per browser session). ground.js `ensure` (150 ms) is a fresh-browser GPU start; a canvas
    resize in Kevin's Chrome is 0.4 ms.
- **Open**: the remaining costs are in synced wall and battle code (gallery.js/rituals.js Escape, battle.js swap, the
  battle kit's phone boot), owned by battle-026 and "Cut the battle kit's phone boot cost" until the sync.

## 2026-11-28: the iPhone and Safari lag is the grounds' canvas copies (arch/entropy, Claude Code)

- **Type**: perf fix
- **Asked**: Kevin: the site lags on "iphone and mac".
- **Cause**: ground.js draws every card into one WebGL canvas and copies each out with drawImage; WebKit reads each copy
  back from the GPU. Playwright WebKit on this Mac, home wall at rest: 540 ms of copying a second, 18 fps idle and 11
  scrolling at iPhone size, 2 fps at 1440 x 900; Chromium 1 ms and 60 fps. Bisect: only switching the canvases off or
  pausing restores 60 fps (filters help partly; backdrop, blend, mask, shadows, animations, content-visibility do not).
- **Changed** (bba8c2d): Base.astro's boot starts a WebKit visitor (AppleWebKit without Chrome/) paused unless
  ill-pause is saved: 62 to 63 fps idle, 42 to 46 scrolling. Chrome and Android unchanged; a saved '0' keeps motion.
- **Open**: G1, the real fix in ground.js (no readback), after the battle-026 sync, then drop the WebKit default.
  Kevin's Mac Chrome was already smooth when warm; if he uses Safari there, this is the same fix. Not deployed.

## 2026-11-28: the site's Katagami faces from 1.8 (claude/fonts-katagami-1-8-128438, Claude Code)

- **Type**: fonts
- **Asked**: Kevin, 2026-11-28: "update it to katagami 1.8" (relayed by the Katagami coordinator).
- **Changed**: `python3 scripts/i18n-fonts.py <Katagami v1.8 extract>` cut katagami-sans-ext and katagami-cjk-ja, -ko
  and -zh again from Katagami 1.8 (2cfb37f). Same characters, so `src/i18n/fonts.json` is unchanged; the files differ
  only in their version (1.700 to 1.800) and GSUB/GPOS byte packing (ttx-identical). `public/fonts/OFL.txt` now credits
  IBM Plex and Frex Sans for the CJK faces, as Katagami 1.8's does (it still named Noto Sans CJK). docs/i18n.md sizes.
- **Unchanged, checked**: 1.8 changes only Serif's g; the site uses neither Text nor Serif. katagami-sans-site and
  katagami-mono-site (1.700), and the synced katagami-sans-cards, -battle and katagami-mono (0.200), match 1.8's
  outlines and advances at every weight (no resync needed; markup.js ADV holds). `src/share/katagami-sans-500/800.ttf`
  match a saved fresh instance exactly; their 10-glyph gap to an unsaved instance is its unrounded composite offsets
  (the dots of i j : ; · … and the quotes), not a Katagami change, so they stay.
- **Checked**: pnpm check, test (46), build (guard, budgets, release) and i18n-extract --check pass; dist differs from
  main only in the five font files and their `?v=` references. Crops of ja/ko/zh About, ja /cards, the English home and
  /cards/turboslide at 1280 x 800 @2x are pixel-identical before and after; CLS 0 on all (3 runs each).
- **Open**: not pushed. Kevin's yes is needed to push and deploy. i18n/gt-facts-029 should re-run i18n-fonts.py on
  top of this commit (point it at Katagami v1.8).

## 2026-11-29 01:45 types: strictest TypeScript, checked scripts, one gate
- **Asked** (Kevin): "make sure we're using next js and typescript with best practices"; on "why did we use astro?"
  (docs/architecture.md, Why Astro) he chose "Tighten TypeScript" over a Next.js migration.
- **What**: tsconfig.json base -> strictest (103 errors -> 0; 5 at strict). src/lib/checked.ts nth/entry is the one
  checked read for an index or key the code knows is there (stops the build naming what was missing); src/i18n/faces.ts
  types fonts.json. A card's pinned commit must carry its date (cards.ts). tsconfig.scripts.json type-checks
  scripts/ and src .mjs as JavaScript at strict, noImplicitAny off (479 -> 0 at that level; 268 of 479 were untyped
  parameters); scripts/lib/why.mjs for catch variables. machine-check.mjs and memory/soak.mjs are left out (browser
  bodies on test globals). @types/node 24.19.2 added. `pnpm check` runs both; `pnpm build` runs `pnpm check`; CI runs
  only `pnpm build`.
- **Checked**: the full build passes; all 3,737 built files are byte-identical to production's except the signature's
  script (pen.ts runs in the browser); the signature draws the same in Chromium and WebKit (37 runs, no errors).
- **Open**: deploy needs Kevin's yes. Next step if wanted: scripts to .ts (Node 24 strips types), which would retire
  noImplicitAny off.
- **Deployed** 2026-11-29 with Kevin's yes in this session: main 73dab9b, 4q8zi6jss (rollback nrxjas9he, a31890b).
  Vercel's build log shows `pnpm check` at 0 errors; live: 200, the signature draws in Chromium and WebKit with no
  errors, sitemap dates unchanged.

## 2026-11-29 02:05 release prepared: the card loading states
- **What**: cards PIN 445a6c09 -> 5fe8f63a (rounds g1-on-loading: ex/card-loading 628a81ca plus the same layered()
  ground.js as production; posters.json and tone.json identical to 445a6c09's). site-glue.patch applied cleanly on
  main 73dab9b (sync allow-list adds posters/previews.json, cards.ts env.previews, Home and Card inline M.ARRIVE). Sync
  wrote card.css, design/card.js, gallery.js, markup.js and previews.json; no anchors moved.
- **Checked**: pnpm build (type checks, 216 pages re-date). Preview, production's build vs this one, interleaved
  (tools/wall3-film.sh with card-loading's film.mjs, phone profile): art-missing frames 76-79 -> 0 (`/`), 37 -> 0 (`/ja`),
  26 -> 0 (card), 66 -> 0 (lens), 85 -> 0 (pack); CLS 0; LCP phone `/` 2,520 -> 2,588 ms (3 runs), 1440 median 2,288 vs
  2,298 (4 runs). Chromium ground.js 8 -> 6 ms/s at rest, 15 -> 13 lens; WebKit fps unchanged (iPhone 60/55, 1440
  60/37-39). Every card reaches data-in in WebKit and Chromium with no errors. Wall HTML /ja 59.8 of 62 KB.
- **Open**: deploy needs Kevin's yes.
- **Moved** to pin 6ff5a40a (rounds p2-close: 5fe8f63a plus rituals.js, the lens close spring 360 -> 110 ms, drain
  0.36 -> 0.1 s); the sync wrote rituals.js only. felt.mjs phone, prod build vs this, 2 rounds of 2: Escape -> wall
  393-395 -> 133-138 ms (INP 32-40 -> 48-56); card press -> lens and pack press unchanged; CLS 0.
## 2026-11-29 02:05 i18n: N1 on Kevin-GT, prepared
- **Decision**: Kevin, through the coordinator, "we're just using my new key now" (Kevin-GT), replacing "Original
  project"; to be confirmed with him in this session with the deploy yes.
- **What**: branch i18n/n1-kevin-gt on main 73dab9b: gt.config.json on prj_jwj8jzjw210c1cazcy3p3r6e, the English stats
  line, the 7 lines composed from battle.json's stat names, gt-lock.json. Kevin-GT now lists all 7 site locales (fr and
  ko added); `gt upload` says all 21 translation files are already there unchanged.
- **Cost**: `gt translate` sends a changed file whole in every language (55,676 tokens for one line, over the free
  tier). Small changes: compose from existing translations, then save-local and upload. Larger runs need credit billing.
- **Checked**: pnpm build (type checks); 208 card pages re-date.
## 2026-11-29 00:58 release: G1, Safari and iPhone animate the wall again
- **What**: synced r4/ex at 89ccbf21 (rounds branch g1-release, from the card wall speed session): ground.js gives each
  print canvas its own compositing layer and hands frames over as bitmaps. Removed Base.astro's WebKit pause default
  (a saved ill-pause choice still stands). Cards PIN cfc4c9fc -> 89ccbf21; sync wrote ground.js and posters.json only.
  Synced from a git-archive export at the pins (~/k7-rescue/arch-2026-11-28/tools/export-pins.sh), since the rounds'
  working tree is past the battle pin.
- **Cause (G1)**: WebKit painted each card's print canvas into the card's layer, so each print repainted the whole card;
  the drawImage time was the wait on that repaint, not a readback.
- **Checked**: pnpm check and build (lastmod 0 changed, verify-build, 7 release cases). Local preview, fresh visitors,
  interleaved with production's paused wall, Playwright WebKit, median of 3 under load ~40: iPhone 60/39 paused ->
  60/50 animating (idle/scroll fps); 1440x900 60/34 paused -> 54/33 animating; Chromium 60/60; saved Pause holds;
  0 ms copies. Live on www after deploy: WebKit iPhone 59/53, WebKit 1440 60/33, Chromium 60/58; ground.js bytes match.
- **Deployed** with Kevin's yes in this session: main f01dd61, n4bx0tr74; rollback r4t6eilc0 (main 350b88e).
- **Open**: E6 (card face layers for 1440 scrolling) with r4/ex. arch/entropy is behind main now; branch new work
  from main.
## 2026-11-29 01:35 release: the layer-only G1
- **What**: cards PIN 89ccbf21 -> 445a6c09 (rounds g1-release-2): ground.js keeps the atlas copy and gives each print
  canvas its own compositing layer; the bitmap hand-off is gone. Deployed with Kevin's yes in this session: main a31890b,
  nrxjas9he; rollback n4bx0tr74 (f01dd61).
- **Why**: the hand-off cost Chrome 15x ground.js's main-thread time for no frame. Local preview, alternating, median of
  3 (tools/gcpu.mjs, CDP sampling, iPhone size): at rest 87 -> 5 ms/s, lens 282 -> 12; WebKit fps unchanged (iPhone
  60/54, 1440 60/36). Live: Chrome 6 and 9 ms/s; WebKit 58 idle at both sizes; ground.js bytes match the build.
- **Open**: the card loading states (628a81ca) need one pin that also has layered(); N1 waits on the i3sf key.
## 2026-11-29 02:25 release: the card loading states, the quick close and N1
- **Deployed** with Kevin's "Deploy both" in this session (which also confirms Kevin-GT): main 982d957, 40igdzhtl;
  rollback 4q8zi6jss (73dab9b). The N1 commits were stacked on release/card-loading (conflicts only in memory.md,
  docs/entropy.md and lastmod.json, rebuilt).
- **Live**: rituals.js, markup.js, gallery.js, ground.js byte-identical to the build; 26 previews on `/`; the es stats
  line prints Salud, Alcance, Resistencia, Ritmo; every card reaches data-in in WebKit and Chromium with no errors;
  Chromium ground.js 6 ms/s at rest, 13 with the lens.
- **Open**: none of this session's releases. arch/entropy, i18n/n1-original and i18n/run-kevin-gt are superseded.

## 2026-11-29 02:35 copy: the home description trimmed (H1)
- **Asked**: Kevin, through the coordinator, "yes trim it" (169 characters, over the 160 a result shows).
- **What**: English 169 -> 155: the lead word for word plus "He open sources Claude of Tanks, Jarhead and Glyphfield."
  (no label, no colon, three projects). HOME_PROJECTS in site.ts; each language joins it with Intl.ListFormat. The 7
  translations of the sentence are by hand, saved to Kevin-GT (save-local, upload; free). The Latin languages' leads
  alone are 109 to 121 characters, so Seo's cutter keeps the lead there, as before; ja, ko and zh print whole.
- **Also**: folded the release records stranded on release/g1, release/g1-layer, types/strict and
  release/card-loading (docs/deploy.md rollback entries, memory.md) into this branch.

## 2026-11-29 03:12 release prepared: the sound pass (stacked on H1)
- **What**: sound PIN 30e69931 -> 523151c7 (rounds sound/pass-1129, on battle-026; the battle stage stays f28393ef:
  sound.js guards battlePace and bt.ui.toggle). The six public/sound/sound.js TRANSFORMS are gone (upstream now,
  unload(group) exported); the battle.js S.unload hand-off and the boot.gallery.js music removal stay. Sync wrote 48
  files (17 sig.<id>.ko card tags in webm and m4a, new variants of bt.callout, bt.hit.light, bt.bars.shut, ui.press,
  both manifests, boot.gallery.js 5,920 -> 7,342 B after the transform).
- **Checked**: pnpm build (type checks, 0 pages re-date); wall JS 104.8 -> 105.5 KB of 116. tools/soundcheck.mjs,
  Chromium, the H1 build vs this one, twice: the wall's first press starts a sound in 17-20 ms either way and later
  presses at once; the battle's first sound 286-294 vs 288 ms after the first click; 241 -> 248 sound files on the
  battle; no errors. Not measured: input-to-sound latency in WebKit or on a throttled phone.
- **Compatible with the battle pin f28393ef** (the coordinator asked): no cue removed from either manifest; every literal
  cue id the shipped page code plays resolves as before (the same 10 unresolved, templated or optional). battle-026's
  sound.js change moves scene-anchored cues by a held opening (`S0 = compiled.hold - start`); production's
  public/battle/vendor/broadcast/kit.js has no withOpening, so compiled.hold is undefined, S0 is 0 and timing is
  unchanged until the battle-026 sync. The knockout tags come from sound.js's own cuesOf on 'ko' scenes
  (`if (C['sig.<id>.ko'])`), so they play in production's battle.


## 2026-11-29 10:06 deployed: the home description and the sound pass
- **Asked**: Kevin, in this session, "yes deploy both".
- **Done**: pnpm build on 24493ea (0 pages re-date, all checks pass), main fast-forwarded 982d957 -> 24493ea, production
  deployment kevinliu-studio-2x93cv085 (dpl_27P7SQUyCRwVCqwbuxzp11EhsnJH) Ready. Rollback target 40igdzhtl (docs/deploy.md).
- **Checked live**: the English description is the 155-character line; ja, ko and zh print whole, es the lead only, as
  built; sound/sound.js is byte-identical to the build; sampled battle, card and knockout sound files return 200.
- **Not checked live**: a battle played through in WebKit or on a throttled phone.

## 2026-11-29 10:50 release: the wall's room theme from the first press
- **Asked**: Kevin's ruling (coordinator session, 11-29) "restore the wall music after first tap"; the sound session
  pinned it upstream at r4/sound f802a40c; Kevin in this session: "Yes, deploy the wall music."
- **What**: sound PIN 523151c7 -> f802a40c. Deleted the boot.gallery.js transform and the mus.gallery ship exclusion in
  scripts/sync.mjs; docs/sound.md and docs/sync.md say the theme plays. Sync wrote 7 files plus mus.gallery-1/-2 (webm,
  m4a, 3.3 MB together, fetched only on the first press with sound on). The theme plays at -19.5 dB.
- **Checked** (pnpm build, then ~/k7-rescue/arch-2026-11-28/tools/wallmusic.mjs on the build, Chromium 1440): load,
  scroll, hover and Down, Down, Tab leave it silent and fetch nothing; a card press starts it; the speaker key off stops
  it and on brings it back; with sound off a press does not start it and the speaker key then does; the battle's
  hand-off call music(null, 600 ms) stops it and a later press does not restart it; no errors. The real Play entry was
  not driven (picking three cards headless failed); rituals.js, which makes that call, is unchanged.
- **Deployed** 2026-11-29 ~10:55 ET: main 24493ea -> 8b08906, kevinliu-studio-d1h5ckqbk Ready; live boot.gallery.js and
  manifest.gallery.json byte-identical to the build, theme files 200, wallmusic.mjs on production gives the same results
  as on the build. Rollback target 2x93cv085 (docs/deploy.md); this record is on sound/wall-music, not main.

## 2026-11-29 11:20 release prepared: the re-made phone tap
- **Asked**: the sound session, after Kevin's yes in the coordinator session ("phone tap sound yes let's do it").
- **What**: sound PIN f802a40c -> d294a734. Re-pin only: ui.tap-1/-2 re-made, ui.tap-3 added (webm, m4a), the gallery
  manifest and boot.gallery.js (7,434 -> 8,480 B) list three. The ship list reads the manifest, so tap-3 ships unasked.
- **Checked**: pnpm build (0 pages re-date, all checks pass); tools/tapcheck.mjs on the build, Chromium 390x844 touch:
  tapping an ordinary dock button plays ui.tap, the three tap files load, no errors. Not checked: a real phone.
- **Deployed** 2026-11-29 with Kevin's "deploy it now" in this session: main 8b08906 -> c4da5f3, kevinliu-studio-9cns3u0vr
  Ready; live boot, gallery manifest and tap files byte-identical to the build; tapcheck.mjs on production plays ui.tap,
  loads the three files, no errors. Rollback target d1h5ckqbk (docs/deploy.md); this record is on sound/phone-tap.

## 2026-11-29 15:15 release prepared: the wall's music in pieces on a phone
- **Asked**: the coordinator and the sound session, for Kevin's phone crash (iPhone 15 Pro, iOS 27, Google app).
- **What**: sound PIN d294a734 -> e581f231. On a coarse pointer sound.js plays mus.gallery in 8 s pieces, two decoded at
  a time, instead of a whole decoded lap; desktop unchanged. soundFiles() in scripts/sync.mjs now ships a cue's
  `pieces.list` files too (38: mus.gallery.phone-00..18, webm and m4a).
- **Checked** (pnpm build; tools/piececheck.mjs on the build): WebKit iPhone 15 Pro, a tap starts mus.gallery, 4 pieces
  scheduled, 0 late, music PCM 5.9 MB, only phone pieces fetched; Chromium 1440 decodes lap 1 as before (29 MB). The
  wall-music and phone-tap checks give the same results as their releases; no errors. Not checked: a real iPhone, iOS 27,
  and whether this is what crashed Kevin's phone (no crash report yet; the simulator does not reproduce it).

## 2026-11-30 01:30 branch fix/phone-wall: the phone wall stopgap on production's Astro main (not pushed)
- **Asked**: the coordinator, after Kevin's phone crashed on www and on the next/rebuild preview.
- **What**: the same bytes as next/rebuild 330f757 + its gate fix: phone-memory.mjs (no wall surface on a touch screen,
  the 2x face only for a fine pointer), site.css (no wall filter or arrival fade on a touch screen), the gates
  scripts/phone-wall.test.mjs and `pnpm phone-gate`. Cards pin unchanged (6ff5a40a).
- **Checked**: pnpm build passes; phone-gate: 17 layers, none in a wall card, peak 55.2 MB (production's wall: up to
  194 layers, 895 MB). docs/performance.md, "The phone wall's layers".
- **Open**: Kevin's phone on a preview, then his yes for production.


## 2026-11-30 02:05 the phone wall fix in production
- **Asked**: Kevin, "no crash on either, yes deploy the phone fix" (iPhone 15 Pro, iOS 27, Google app, both previews).
- **What**: the coordinator fast-forwarded main to f9125e7; deployment dpl_3PiZTZRoadDwdT9btyjUT21CgVfm serves www.
- **Checked**: on www once: smoke passes, `pnpm phone-gate` passes (17 layers, none in a wall card, peak 55.2 MB), and
  ex/gallery.js is byte-identical to the build measured. Rollback: promote 12c777v4d.
- **Open**: the gate's bypass-header commit reaches main with the next main change; the lifted card's live print.

## 2026-11-30 02:40 the lifted card's live print, measured across the whole wall (not pushed)
- **Asked**: the coordinator: the lift fix ships alone, before E6; prove it across many cards.
- **What**: 9fa844a (pool of one live print on a touch lift; the tilt's layers off on a touch screen) and `pnpm phone-gate`'s
  many-card case (every third card down the wall, scrolled to, lifted and dropped; and a hand-off between two cards).
- **Checked**: production f9125e7 grows about 25 layers a dropped card (72 -> 266 after nine cards; each card's ~24 MB
  backed again on screen); 9fa844a returns to 17 layers and 11.0-11.1 MB after every drop, held 70-85 MB, hand-off clean.
- **Open**: Kevin's phone on the preview; E6 waits on branch e6/desktop-safari for its own pin and preview.

## 2026-11-30 03:15 branch e6/safari: desktop Safari's face layers on the lift fix (not pushed)
- **Asked**: the coordinator: E6 as its own pin and preview after the lift fix shipped.
- **What**: 35008c0 on main f811435: cards pin 5b56f0b0 (FACE_LAYERS needs WebKit and a fine pointer; card.css's rule
  under @media (pointer: fine)).
- **Checked**: `pnpm phone-gate` identical to production (nine-card case included); marks 26/26 desktop WebKit, 0 on an
  iPhone or in Chromium; WebKit 1440 scroll 39 -> 55 (5 runs, load 25-27), iPhone 58 -> 57, Chromium 60/60; desktop
  WebKit page shots equal, Chromium within its noise.
- **Open**: Kevin's yes for its preview, then for production.

## 2026-12-01 05:05 release prep (local, not pushed): the cards' bigger type and their borders on every screen

- **Type**: release prep, branch release/cards-redesign-1201 from d50769e, worktree .claude/worktrees/cards-redesign-1201.
- **Decisions**: Kevin, 2026-12-01: "go with A, bigger type, add borders ... yes deploy cards". This replaces the
  2026-11-08 "Desktop-only frames": every screen prints the framed card.
- **What**: cards PIN 1e53fbb1 -> 196b7557 (rounds cards/redesign-a: direction A's plates, the bigger type, the flat rim
  bake on a touch screen, a poster's head bands inside the site's auto head rows), synced from a git-archive export at the pins. src/lib/cards.ts prints the framed card on every
  screen with the rim bake (env.bake, design/bake/rims.json); the plain print, its template, the delta and the FRAMED
  script are gone (Home.astro, Card.astro, verify-build.mjs). scripts/sync.mjs ships design/bake/ (2.3 MB, a phone's
  wall fetches rims.webp, 486 KB, and fx.webp, 135 KB).
- **Checked**: pnpm build (verify-build 256 pages, release 7 cases). Every text run fits on all 26 cards at 215, 244, 333
  and 560 px on the built wall (the round's fit probe; the site's auto head rows first put Glyphfield's and
  Prototemplate's last row 10.8 px into the footer at 560, fixed in the rounds at 196b7557). pnpm phone-gate on a local
  preview, WebKit iPhone 15 Pro: PASS four times; 17 layers, 0 on wall cards, peak 55.2 MB backing, held 74.9 to 84.6 MB, 135 unlayered masks on wall
  cards. Production's build (cards-1201) under the same run: PASS, 17 layers, peak 55.2 MB, 94 masks.
- **Open**: Kevin's yes is needed before the push and the deploy.

## 2026-12-01 15:50 release prep (local, not pushed): reading 2 with every description at 4.8 and the art refitted

- **Type**: release prep, branch release/cards-redesign-1201, worktree .claude/worktrees/cards-redesign-1201.
- **Decisions**: Kevin, 2026-12-01: "go with 2, shrink the art a little" and "these are good".
- **What**: cards PIN 196b7557 -> 37329238 (rounds cards/redesign-final: reading 2's grounds, every description at 4.8
  units on all 26 cards, the text panel raised and each printing refitted under it), synced from a git-archive export at
  the pins (~/k7-rescue/card-round/2026-12-01/rollout/site/export-37329238). The phone-memory anchors still apply.
- **Checked**: pnpm build (lint 0, astro check 0/0/0, 51 tests, lock-check 3283, verify-build 256 pages, release 7 cases,
  budgets under: wall html 52.9/62 KB, css 32.7/35, js 105.7/116). Fit probe on the built wall: 0 faults at 244, 333 and
  560, body 4.8 on all 26 (was 4.25 to 4.8). pnpm phone-gate on a local preview, WebKit iPhone 15 Pro: PASS three times;
  17 layers, 0 on wall cards, peak 55.2 MB, held 74.8 to 84.2 MB. Sheets: ~/k7-rescue/card-round/2026-12-01/rollout/site/.
- **Open**: Kevin's yes is needed before the push and the deploy.

## 2026-12-01 18:20 release prep (local, not pushed): the verifiers' fixes on reading 2

- **Type**: release prep, branch release/cards-redesign-1201, worktree .claude/worktrees/cards-redesign-1201.
- **What**: cards PIN 37329238 -> a82ea354 (rounds cards/redesign-final): the trait name's descenders stay on its tab
  (they had fallen white on the paper, 1.1 to 1.3:1, on ten cards), the Schematic footer's second rule moves clear of
  "×0.67" (Podium, Agent Machines, Mailroom), and 050525's case keeps its lower bezel under the raised panel. Synced from
  a git-archive export at the pins (~/k7-rescue/card-round/2026-12-01/rollout/site/export-a82ea354): 4 files written.
- **Checked**: pnpm build (lint 0, astro check 0, 51 tests, lock-check 3283, verify-build 256 pages, release 7 cases;
  wall html 52.9/62 KB, css 32.8/35, js 105.7/116). pnpm phone-gate on a local preview, WebKit iPhone 15 Pro: PASS three
  times; 17 layers, 0 on wall cards, peak 55.2 MB, held 74.8 to 84.2 MB. Sheets:
  ~/k7-rescue/card-round/2026-12-01/rollout/site/fix2/.
- **Open**: Kevin's yes is needed before the push and the deploy.

## 2026-12-01 23:40 release prep (local, not pushed): every tail on paper, crisp edges, Sevenfold whole

- **Type**: release prep, branch release/cards-redesign-1201, worktree .claude/worktrees/cards-redesign-1201.
- **What**: cards PIN a82ea354 -> a0419c74 (rounds cards/redesign-final, fix3): every description's g, y and p end at
  least 1 css px over the first pixel that is not its own paper (the die lines and the footer's strip), with the panel
  lifted per family by what the panel's own spacing could not give (eight-line cards keep 4.9cqw; nine lines 5.5 to
  6.65; Turboslide 10.5) and 33 printings re-placed at 0.96 to 1.00 of a82ea354 (Claude of Tanks unchanged); no fade
  toward a picture's file edge (crisp, as production); Sevenfold's flying papers whole under the header; the round page
  under its 64 KB gzip budget. The pin also carries 4564e022, another session's commit on the same rounds branch: names
  and health numbers print solid white at every cost, no chrome type (Kevin: the metal text on Jarhead and Claude of
  Tanks is bad). Synced from a git-archive export at the pins
  (~/k7-rescue/card-round/2026-12-01/rollout/site/export-a0419c74).
- **Checked**: pnpm build (lint 0, astro check 0, 51 tests, lock-check 3283, verify-build 256 pages, release 7 cases;
  wall html 53.0/62 KB, css 32.8/35, js 105.7/116). pnpm phone-gate on a local preview, WebKit iPhone 15 Pro: PASS three
  times; 17 layers, 0 on wall cards, peak 55.2 MB, held 74.9 to 84.2 MB. Phone wall descender probe 0 runs under 1 css
  px. Sheets: ~/k7-rescue/card-round/2026-12-01/rollout/fix3/site/.
- **Open**: Kevin's yes is needed before the push and the deploy.

## 2026-12-02 06:50 release prep (local, not pushed): the trait tab's air, Jarhead lower, Claude of Tanks' track

- **Type**: release prep, branch release/cards-redesign-1201, worktree .claude/worktrees/cards-redesign-1201.
- **Decisions**: Kevin, 12-02: "move the whole jarhead art in the hero a lil downwards theres just a bunch of empty
  space at bottom of the header".
- **What**: cards PIN 252691ee -> 1a7f7237 (rounds cards/redesign-final, the trait-tab and art-nudge lines folded):
  the trait's tab stands 0.4cqw proud of its slip so every first line clears it by 1 css px; Jarhead's art moves down
  in a screen run on to 0.646, the capture clear of its Save, and no Jarhead frame draws the screen notch, so the sync
  removed borders/jarhead/frames/studio-studio2-before/over.svg and design/lit/jarhead@studio-studio2-before-over.svg
  (nothing names them now); Claude of Tanks' front tank keeps its whole near track. Synced from a git-archive export
  at the pins (~/k7-rescue/card-round/2026-12-02/fold/site/export-1a7f7237, the two lock-matching untracked frame
  files copied in): 48 written, 2 removed, no --admit-unpinned. Commit 3b6edf9.
- **Checked**: pnpm build (lint 0, astro check 0, 51 tests, lock-check 3281, verify-build 256 pages, release 7 cases;
  wall html 53.0/62 KB, css 33.0/35, js 105.7/116). pnpm phone-gate on a local preview, WebKit iPhone 15 Pro: PASS three
  times; 17 layers, 0 on wall cards, peak 55.2 MB, held 74.9 to 84.2 MB. Logs and phone shots:
  ~/k7-rescue/card-round/2026-12-02/fold/site/.
- **Open**: Kevin's yes is needed before the push and the deploy.

## 2026-12-03 hundredx H1: a property-test harness in `pnpm test` (local, not pushed)

- **Type**: test harness, branch perf/hundredx-1203 (plan item H1 of ~/k7-rescue/hundredx-1203/plan.md).
- **What**: `scripts/lib/prop.mjs` (no dependency): sfc32, generators (int, bool, pick, oneOf, map, array, string,
  record), `forAll(name, gen, prop, { runs, seed })` and `property()`; the default seed is a hash of the test name,
  `PROP_RUNS` (200) and `PROP_SEED` override; shrinking works on the recorded draws (shortlex, at most 500 steps), and a
  failure prints the case seed, the shrunk case, the original and a replay command. `lib/prop.test.mjs` pins the
  generator and shrinking and runs the planted failure in `lib/prop.fixture.mjs` in its own process. The first real
  property, in `lib/checks.test.mjs`: the preview bypass header reaches the base origin however it is spelled, and no
  other origin.
- **Checked**: lint 0, `tsc -p tsconfig.scripts.json` 0, 57 tests; `pnpm test` 1.1 to 1.3 s at PROP_RUNS=200 (load
  about 54); two runs with one PROP_SEED print the same; the example property holds at PROP_RUNS=10000 for five seeds;
  mutation controls (shrinking off, wrong seed printed, hostname-only or prefix origin check in `get`) all fail.

## 2026-12-03 hundredx P: property tests on free ground, each with a mutation control (local, not pushed)

- **Type**: tests and two small fixes, branch perf/hundredx-p (plan items P1-P7 of ~/k7-rescue/hundredx-1203/plan.md).
- **What**: one `scripts/<class>.prop.test.mjs` per bug class: rules (C3), cache (C14, C2, C3), locales (C15, I2),
  records (C16), pen, inline, minify, checkers (C24, C6, C20, C22), site-graph (P6), pins (Y1). `lib/mutant.mjs`
  imports a copy of a module with one planted change (often the reverted fix) and `refuted()` must see each property
  fail on it; `PROP_CONTROLS=1` prints the shrunk controls. `scripts/controls.mjs` plants 26 changes in a clone of
  dist and verify-build fails all 26 (run it after changing verify-build; about a minute).
- **Fixed**: BOOT (Base.astro) skipped the reduced-motion pause when storage throws (4 of 512 cases); no llms.txt named
  the Arena's twin (twins.ts, existing strings); lock-check now fails when sync.lock.json's pins or head differ from
  sync.mjs PIN. verify-build runs `lib/site-graph.mjs`: self-canonical, img alt, unique ids, reciprocal hreflang, the
  sitemap and every llms.txt equal to the page set. lock-check exports `lockProblems`; pen.ts exports `passOffsets`.
- **Limits found, not fixed**: rules.mjs misses semicolon-less entities (`&#233` renders é) but rules.mjs is the battle
  rebuild's file; esbuild drops an unreferenced function-expression name (no shipped script has one; a test pins it).
- **Checked**: 112 tests, `pnpm test` 1.4 to 1.6 s wall at load 22-28 (2,000 runs a property: 6.5 s); same output for
  one PROP_SEED twice; `pnpm build` rc 0, lastmod 0 changed, dist differs from H1's only by the BOOT fix, the
  Signature chunk name and the 8 llms.txt.

## 2026-12-03 hundredx S1: the build's gates run side by side (local, not pushed)

- **Type**: build speed, branch perf/hundredx-s (plan item S1 of ~/k7-rescue/hundredx-1203/plan.md).
- **What**: `pnpm build` is `node scripts/build.mjs`: lint, `astro check --noSync` (started on `astro build`'s
  `[types] Generated` line), `tsc -p tsconfig.scripts.json`, the tests, lock-check and the i18n check run beside
  `astro build`; minify, lastmod (after every gate), verify-build and check-release follow. ADR 0001 gains an amendment
  that keeps every gate.
- **Checked**: content-change builds (one new CSS rule), alternating, load 49 to 61: old chain 23.0 to 40.3 s (median
  24.0), new 15.4 to 23.5 s (median 19.5). Planted type error in src, type error in a script, failing test, lint error:
  each fails the build (rc 1). Clean build 21.6 s, dist byte-identical to H1's (3,831 files).

## 2026-12-03 hundredx S2: the release guard remembers its scans by content (local, not pushed)

- **Type**: build speed, branch perf/hundredx-s (plan item S2).
- **What**: `scripts/lib/memo.mjs`: verify-build's content scan (per site path and sha-256 of the bytes) and brotli
  sizes (per sha-256) are remembered in `node_modules/.cache/verify-build` under a fingerprint of `rules.mjs` /
  `budgets.mjs` and every module they import; a missing memo means a full scan (CI, Vercel). verify-build also looks
  dist paths up in its walk (case-sensitive, as Vercel) and builds each language's face set once.
- **Checked**: verify-build on an unchanged dist 3.8 to 4.6 s -> 1.05 to 1.46 s (load 36 to 55); inside content-change
  builds 1.1 to 1.3 s with 241 of 3,831 files rescanned (load 17). Planted franchise names in a synced css and js file,
  General Translation in markup.js and a broken reference in a page all fail it with a warm memo. The `public/` copy in
  `astro build` is 1.4 to 2.8 s (birth-time window 1.58 s in a real build), under the 3 s line, so no clone step.

## 2026-12-03 hundredx S3: a local no-op build is skipped (local, not pushed)

- **Type**: build speed, branch perf/hundredx-s (plan item S3).
- **What**: `scripts/build.mjs` keys the build's inputs (`scripts/lib/inputs.mjs`: git's blob id of every file it
  sees, tracked or untracked-not-ignored, the installed `node_modules/.pnpm/lock.yaml`, root `.env*`, Node, `PROP_*`,
  `PUBLIC_*`, `ASTRO_*`, `NODE_ENV`, `NODE_OPTIONS`) and dist/ (path, size, mtime) after a green build; the same key and
  dist next time prints "nothing changed" and exits 0. Never under `CI` or `VERCEL` or `--force`; a stamp is written only
  when the inputs held still during the build (lastmod.json aside) and is removed when a build starts.
- **Checked**: a second unchanged `pnpm build` 0.35 to 0.45 s (full 8 to 13.6 s, load 17 to 28), dist hash identical;
  `CI=1` and `VERCEL=1` and `--force` build in full; an edited source, and a touched dist file, build in full.

## 2026-12-03 hundredx S4: the wall's hold finds its first screen with an observer (local, not pushed)

- **Type**: wall speed, branch perf/hundredx-s (plan item S4).
- **What**: `src/views/Home.astro` HOLD: the pockets on screen come from an IntersectionObserver's first callback, not
  getBoundingClientRect over every pocket in the middle of the parse; the touch poster warm queue takes the observer's
  widths. Only the 8 wall pages' inline script changes in dist.
- **Checked**: Chromium 4x, Metal GPU, phone network, 6 interleaved cold runs each, twice: LCP 4,564 -> 4,322 and
  4,314 ms (-5.5%), FCP 2,274 to 2,302 -> 2,146 to 2,168 ms; TBT unchanged (340.5 -> 341, 284.5 -> 281.5): the removed
  layout fell before FCP. Phone gate PASS (17 layers, peak 55.2 MB, held 74.9 to 84.2 MB).
- **Open**: the plan's TBT <= 60 ms is not met. Long tasks after FCP, by profile: the idle AudioContext warm-up 151 to
  162 ms (removing it in a scratch copy: TBT 141 to 156; S5, Kevin's decision), gallery.js measure/rectOf 134 to 179 ms,
  rituals.js warmLens 89 to 101 ms, ground.js boot 53 to 64 ms (synced round code; a fix is a sync TRANSFORM).

## 2026-12-03 hundredx H2 and H3: the bug ledger and the perf harness (local, not pushed)

- **Type**: docs and tooling, branch perf/hundredx-h (plan items H2 and H3 of ~/k7-rescue/hundredx-1203/plan.md).
- **H2**: `docs/bugs.md` classifies 1,024 bug records, 0 unclassified: 147 site commits on every branch, the bug map's
  101 ids, 339 rounds commits on r3 and r4, 430 rounds REQUESTS/NOTES items and 7 Kevin-Wiki notes, each with its
  property class (C1-C25) and test, or the reason none can hold it. `node scripts/bugs-ledger.mjs` lists any fix
  commit without a row (111 of 111 at 16fb6ca); run it after a merge. The generator reads private sources and stays in
  ~/k7-rescue/hundredx-1203/build/H2/.
- **H3**: `scripts/perf/` (serve, load, interact, compare; docs/performance.md, The perf harness). It refuses a
  software WebGL renderer (exit 3; `PERF_GPU=off` is the control). Two passes on the iPhone profile and slow 4G agreed
  within 8.1% on FCP, LCP and playable; INP p75 on the iPhone profile: Open Pack 136 ms, lift 64, lens 64, battle
  move 104; desktop 88, 40, 64, 56.
- **Checked**: lint 0, tsc 0, 57 tests, pnpm build green with dist byte-identical to the base build.
- **Open**: preview checks are the coordinator's; H4 takes the first baselines with this harness.

## 2026-12-03 hundredx integration and H4: the four tracks merged, baselines measured (local, not pushed)

- **Type**: merge and measurements, branch perf/hundredx-1203 (plan item H4 of ~/k7-rescue/hundredx-1203/plan.md).
- **Merged**: tracks A, P, S and H with `git merge --no-ff` in that order. Conflicts kept both sides: the imports in
  verify-build.mjs (A5's codeRefs, P6's site graph) and its scan section (A5's year-kept code check, then S2's
  remembered scans and brotli sizes), plus memory.md and scripts/SKILL.md. One break across tracks: P5's node:vm page had
  no `self`, which A4's sound expression reads; the sandbox now sets it (0ba586c). The ledger gained rows for the
  three commits after H2's refresh (114 of 114).
- **Gates at the merged head**: `pnpm install --frozen-lockfile` 1 s; `pnpm build --force` 11 steps green in 10.1 s
  (lastmod 0 changed, verify-build 3,831 files); `pnpm test` 149 of 149 in 1.4 s; `pnpm phone-gate` PASS (17 layers,
  55.2 MB peak); `scripts/smoke.mjs` through the route emulator passes, and fails naming the atlas when one is hidden.
- **H4**: docs/performance.md, "2026-12-03 round", before (0a5d975) and after on one harness: walls (en, ja, zh), the Mat
  and Arena, the 24 other card pages, desktop 1440, INP per interaction on both profiles, and battle memory on WebKit.
  The wall's phone LCP is 4,552 → 4,308 ms, its TBT is still 125 to 272 ms (S4's 60 ms needs S5 and a sync transform),
  and desktop wall TBT fell from 1,439 ms over nine runs to 16. Cards and battle are unchanged, so those rows are
  baselines.
- **Open**: Speed Insights p75 waits on Kevin's Vercel authorization. Preview checks for A1 and A2 are the coordinator's.

## 2026-12-03 hundredx verification fixes: the wall's hold, reasoned controls, PROP_RUNS, the atlas cache (local, not pushed)

- **Type**: fixes and measurements, branch perf/hundredx-1203, after an independent re-check of every pass rule.
- **Fixed**: the wall's 1 s hold cap is a plain timer again, so a wall whose observer never calls back still shows
  (bf43950, `scripts/hold.prop.test.mjs`). Each verify-build control now names the problem it plants and holds only when
  verify-build names it, and verify-build shows up to 3 lines of every kind past its first 60 (83cd2b9). PROP_RUNS
  raises a property's run count and never lowers it (66c4f96). smoke.mjs requires a day's max-age on the atlases
  (35a3568). Ledger rows for all four (19292af).
- **Checked**: pnpm build 11 steps green, lastmod 0 changed, dist changed only in the 8 wall pages' hold script;
  153 tests; controls 26 of 26 with reasons (24 of 26 with the content scan off, as it should be); smoke through the
  route emulator passes whole, names the hidden atlas, and names all nine atlases under `max-age=0`; phone gate PASS
  (17 layers, 55.2 MB).
- **S4**: wall TBT on the iPhone profile is 335 → 319 ms (median of 5 each). That misses the 60 ms target, so S4
  stays half open. LCP is −5.1%. Removing the idle AudioContext warm-up (S5, Kevin's decision) takes about 155 ms
  off (351 → 195). The rest is the synced gallery.js, rituals.js and ground.js, which belong to the card rebuild.
  Numbers are in docs/performance.md, "What verification found".
- **Open**: Speed Insights p75 (needs Kevin's Vercel authorization), and the A1 and A2 preview checks.

## 2026-11-10: a card page's Moves list shows each move as the battle plays it (improve plan 029, Claude Code)

- **Type**: feature
- **Asked**: improve plan 029.
- **Changed**: `src/lib/cards.ts` (`battleRoster.moves`, the engine's move ids by lower-cased move name per fielded card; new `previewOf`, which returns the poster and loop of `/battle/previews/<card>.<engine move id>` only where the battle fields a move of the same name, and throws if a named file is missing), `src/views/Card.astro` (each previewed move's tile gets a button with its 480 x 270 lazy poster, `data-clip` and `aria-label`; one inline script plays one `<video>` at a time on mouse hover or a press and drops its source on stop, leave, scroll off, view switch and page hide), `src/i18n/en/ui.json` (new key `card.playPreview`, "Play the battle preview of {move}"), `src/styles/site.css` (tile grid, 176px preview column, stacked under 560px), `src/styles/machine.css` (one rule hiding the poster in Machine mode, box kept), `scripts/previews.test.mjs` (three tests), `docs/battle.md` (one sentence).
- **Checked**: `pnpm test` pass 13, fail 0. Under a scratch `gt-lock.json` (restored afterwards), `pnpm build` ends `verify-build: 256 pages, 248 sitemap URLs, 3565 files: all checks pass` with seven `ui.card.playPreview is not translated` warnings. Built pages: `class="mv"` katagami 4, claude-of-tanks 3, local-search 2, ommc 0; 60 across `dist/cards/*.html` and 60 across `dist/es/cards/*.html`; claude-of-tanks addresses are `sabot-round`, `killcam`, `one-spec` and no `column-fire`; ja katagami prints the English label 4 times; no `<video>` in the HTML; no `previews/` on index, cards or about. With the real lock restored `pnpm build` exits 1 on `i18n: src/i18n/en/ui.json changed after its translations were made (gt-lock.json)`. Logs: `~/k7-rescue/improve-audit/lane-d/029-build-scratch-lock.log` and `029-build-real-lock.log`.
- **Open**: BLOCKED on translation: `src/i18n/en/ui.json` gained `card.playPreview`, "Play the battle preview of {move}", and the build stops until `pnpm i18n:translate` runs (Kevin's key). The 12 renamed moves and the 8 unfielded cards print no preview until plan 026's roster rebuild.
- **Checked by the reviewer** (rebuilt under the scratch lock, Playwright Chromium, real pointer input; `scripts/previews.test.mjs` fails when the code pairs by position or skips the missing-file check): `/cards/katagami` at 1280 has four 176 x 99 previews, the Moves list is 646.3 px tall in both views, no `.webm` is requested at load (the four ~10 KB posters are, being within the lazy-load distance), layout shift 0; hover plays one `<video>` and leaving removes it; a press holds it (`aria-pressed` true) and hovering another does nothing meanwhile; focus alone plays nothing and Enter plays; scrolling it off screen removes it; in the Machine view nothing under `/battle/previews/` is requested; with reduced motion hover plays nothing and a press does; iPhone 14 descriptor (coarse pointer): tiles stack at 313 x 176, a tap plays and a second tap stops, same height in both views, layout shift 0. Paint recordings at 1440 x 900 and 390 x 844 show no new pop. With a mouse, pressing a held preview releases it but it keeps playing while the pointer stays on the move (hover).
## 2026-12-03 hundredx round 2: share videos, dead vendor copies, sound warm-up, service worker (local, not pushed)

- **Type**: deletions and speed, branch perf/hundredx-r2 from main fdbe84c, one commit per item. Logs and numbers in
  ~/k7-rescue/hundredx-1203/build/r2-main.md.
- **O1, the share videos** (Kevin, 12-03: drop them): the cards stage syncs only `og/*.jpg`, so `pnpm sync` (from an
  export at the pins) removed the 27 `public/og/*.mp4` (29.6 MB; the plan's 36 MB was the whole og folder). Seo.astro
  prints no `og:video`, verify-build fails a page that does and still checks every `og:image`, smoke no longer asks for
  `/og/home.mp4`. dist: 216 pages lose their four og:video tags and nothing else; lastmod dates those 216 pages (its
  fingerprint keeps head meta, ADR 0003).
- **B1 and B2, dead vendor copies**: the cards stage no longer ships `vendor/ex/{copy/overrides.json,
  roster/battle-roster.json, icons/icons.js, fonts/OFL.txt}` (nothing reads them) or the vendor copies of
  `face.gen.js`, `icons/icons.svg` and `icons/card-symbols.svg`; `src/lib/cards.ts` reads the byte-identical
  `public/ex` copies. dist byte-identical, 5,500 tracked lines gone (4,312 + 1,188). The served `OFL.txt` files and
  rules.mjs's allow-list strings stay.
- **S5, the sound warm-up** (Kevin, 12-03: move it to the first press): Home.astro's hold script no longer makes and
  closes a silent AudioContext at idle; the kit's own context at the first press is the only one. Wall TBT on the
  iPhone profile fell 147 ms (408 → 261, median of 5) and 91 ms (345 → 254) in a reversed-order set, so the plan's
  ≥ 150 ms is missed; WebKit's first press to first sound went 148 → 169 ms (+21, inside +50). interact.mjs reports that
  latency (`audio`, `ctxNew`). SOUND_WANTED, sound.js and the mute default are untouched; state.test passes.
- **S6, the service worker** (Kevin, 12-03: add one): `src/lib/sw.mjs` → `/sw.js` (src/pages/sw.js.ts), registered at
  idle from Base.astro. Pages SWR, page prefetches kept, open pages cached at activation, `?v=`/`_astro` cache first,
  the battle and everything else through the worker's fetch to the network (WebKit skips its HTTP cache for a request a
  worker leaves alone: the first version re-fetched 3.4 to 5.5 MB of pictures on a second visit). Caches per deploy id
  (`DEPLOY_ID` / `VERCEL_DEPLOYMENT_ID` / commit); `SW=off` builds the kill switch (docs/deploy.md, Rollback). WebKit
  repeat wall LCP 520 → 388 ms (rule ≤ 150: NOT met; the wall's own scripts and decode), in-site card navigation 220 →
  112 ms (met); deploy n2 visible on the second navigation; kill switch clears registration and caches; phone gate
  PASS. New tools: `scripts/perf/repeat.mjs`, `serve.mjs --cache`; `scripts/sw.prop.test.mjs`. Never pushed.

## 2026-12-03 hundredx round 2 under verification: the worker's repairs measured (local, not pushed)

- **Type**: verification record, branch perf/hundredx-r2 at bb6e4d0 plus this docs commit. Raw rows in
  ~/k7-rescue/hundredx-1203/build/r2c-work/out/ (r2d.tsv, p1-p4 run logs) and build/r2-main.md.
- **Changed files**: docs/performance.md ("Round 2 under verification"; the cache-name sentence now says build hash,
  not deploy id), docs/bugs.md (rows for dfb4ffe, beda4ab, cdd4f5f, b5c652c, bb6e4d0; totals 162 site rows).
- **Measured on bb6e4d0**: deploy rehearsal, kill switch and rollback to fdbe84c all clean by the second navigation;
  in-site card navigation 276 → 104 ms (rule met); repeat wall LCP not reachable by any worker (no-network floor 300
  to 460 ms on main and head alike: the wall's own render, K2/K3); head vs beda4ab repeat LCP equal within noise (15
  pairs); battle "extra bytes" were WebKit Resource Timing duplicates (server log: 3,152 vs 3,160 KB); S5 TBT −156 ms
  (met in 4 of 6 sets today); phone gate PASS 56.4 MB; pnpm test 174/174.
- **Decisions**: battle-page requests for content-addressed `?v=`//_astro/ files stay cache-first (a hash-checked file
  cannot skew); the 10-minute stale window stays (skew safety over repeat-visit speed past ten minutes).
- **Open**: video Range requests on a controlled WebKit page and offline reads from the cache are unmeasured;
  bugs-ledger lists 9136cde (another branch's phone-memory commit) without a row.

## 2026-12-04 card release 1204: Kevin's card order and the deck's Portfoliomon Showdown card (branch release/cards-1204)

- **Type**: release, PIN.cards e13456ad → baf08482 (rounds cards/release-1204: cards/order-1203 9af6f060 merged with
  cards/previous-card-1203 94e94679). PIN.sound and PIN.battle unchanged.
- **Changed files**: scripts/sync.mjs (pin; CARD_MEDIA takes `ground(@0.5x)?.webp` and `card.html`, drops `face@2x`,
  which the rounds no longer have), the synced public/ex and public/og, sync.lock.json, src/i18n (content.json in the
  new order with no string changed; ui.json drops `home.previousSite`, spells Portfoliomon Showdown in `twin.*` in all
  eight languages; manual.json records both English hashes), src/lib/relabel.mjs (the deck's `Previous site` rule
  goes: its label is the name, untranslated), src/views/Home.astro (the deck's Machine record is titled
  `M.PREVIOUS_NAME`), vercel.json (`/ex/*.html` is not redirected to a clean URL), scripts/lib/pages.mjs (one rule
  for which dist files are pages, read by minify-dist, verify-build, budgets and the site graph), routes.test.mjs.
- **Decision**: the rounds ship an HTML fragment (`ex/media/previous-site/card.html`, the deck's turned face, which
  gallery.js fetches); it is a file, not a page, so the page checks skip `/ex/` and the `.html` redirect skips it too
  (one hop saved on the turn's fetch).
- **Open**: none site-side; the 050525 address already comes from the synced fighters.js.

## 2026-12-04 wiki-gate release: Kevin Wiki's card art from the gated public graph only (branch release/wiki-gate-1204)

- **Type**: release, PIN.cards baf08482 → 37cfebfa (rounds cards/wiki-gate-1204). PIN.sound and PIN.battle unchanged.
- **Why**: Kevin Wiki's card media came from a 10-30 signed-out capture of the wiki graph that holds pages private under
  today's privacy policy (graph shape counts as a leak). The rounds redrew it from the battle bake's gated graph (wiki
  a6e8c9107, 1,304 public pages, 7,794 public links) under a new wiki gate in their check.
- **Changed files**: scripts/sync.mjs (pin), docs/sync.md, the synced public/ex (Kevin Wiki's media, emblem, logo,
  effect, fxcut, breakout bursts, rims.json, card.js, plan, programs, and the new design/bake/fx-kevin-wiki.webp, picked
  up by pageFiles' design/bake rule), public/og/kevin-wiki.jpg, vendor/ex/posters, sync.lock.json, lastmod.json.
  CARD_MEDIA unchanged; i18n extract unchanged.
- **Open**: battle-side files still carry 10-30 graph material (public/battle/r3/media/kevin-wiki/kw-graph*.webp and the
  battle's scene graph at f28393ef); the battle lane's 9f85a50f fixes the scene. fighters.js and engine.js still print
  the 10-30 counts (1,333 and 7,848): counts only, roster lane.

## 2026-12-08 phone memory: pictures never go through the service worker (branch fix/phone-mem-1204)

- **Type**: fix + release gate. Rebased on main 5f7cfb2. Preview kevinliu-studio-dat8tpemg (90b01ec).
- **Why**: battle-026's phone lens found 1de31a7 at about twice fdbe84c's phone memory. Bisect: 2c7690d (S6's service
  worker). WebKit shares no picture a worker answered through its memory cache, so each card that lays one out fetches
  and decodes its own copy (graphics VM 234 MB against 91). 3e080e3 (12-04) removed the worker's clients.claim(), which
  fixed the first visit; 12-08 found the phone's usual path (wall, card page, wall in one tab) still at 395 to 447 MB
  with 224 to 238 repeated pictures, so the worker now leaves every image request alone.
- **Changed files**: src/lib/sw.mjs (no claim; destination image returns early), scripts/sw.worker.prop.test.mjs,
  scripts/memory/footprint.mjs (first, return and back legs; repeats and WebContent footprint budgets),
  scripts/memory/gate.mjs (`pnpm phone-gate` runs layers.mjs then footprint.mjs; `phone-layers`, `phone-footprint`
  alone), package.json, AGENTS.md, docs/performance.md ("The worker's claim"), docs/deploy.md, docs/architecture.md.
- **Measured**: preview first 192 MB settled / 93 graphics / 147 after the warning, return 179 / 93 / 143, back 270 /
  158 / 150, one repeat a leg; layers.mjs 14 layers, 51.9 MB. Takeover from 1de31a7's worker: one controllerchange,
  no reload loop, new caches only, 193 to 195 MB.
- **Open**: the arena leg and the repeat-visit transfer on 90b01ec, and the back leg on fdbe84c, 1de31a7 and 3e080e3
  with the final footprint.mjs, are queued (chain12, chain13; logs ~/k7-rescue/phone-mem-1204/fix/logs/c10). Kevin's
  phone is in the Google app, whose WKWebView may not run service workers at all; not checked on the device.

## 2026-12-10 cards release-1210a: four new card pictures (branch release/cards-1210a)

- **Type**: release, PIN.cards fa40b774 → 1b374cf6 (rounds cards/release-1210a). PIN.sound e581f231 and PIN.battle
  223218dd (battle-026, already on main 74889f0) unchanged.
- **Why**: Kevin 12-08 and 12-10 asked for bigger, more dynamic card art. Four art lanes passed verification and ship
  together: Turboslide's Tunnel, bday.land's big toss, Princeton Powerlifting's Crossfire and Kevin Wiki's flyover. The
  other 22 cards are unchanged (rounds EX.md 11.1 and NOTES "The 12-10 release").
- **Changed files**: scripts/sync.mjs (pin and its comment), the synced public/ex (the four cards' media, fx SVGs,
  fxcut, grounds, posters, plan and programs, and the three new design/bake/fx-{turboslide,bday-land,powerlifting}.webp
  atlases, picked up by pageFiles' design/bake rule), public/og (the four share jpgs), vendor/ex/posters,
  sync.lock.json, lastmod.json. Synced from a git-archive export at the pins: 74 written, 0 removed, no
  --admit-unpinned. CARD_MEDIA unchanged; i18n extract unchanged (no en/*.json diff).
- **Open**: production waits for Kevin's OK on the sheets. Kevin Wiki's record still names its 11-06 pick (k7) and
  Turboslide keeps the printing label round2-final: his to confirm or rename (rounds side).

## 2026-12-10 site chrome speed (branch perf/speed-1210)

- **Type**: performance, from release/cards-1210a 4db3743. Pins unchanged.
- **Why**: Kevin 12-10: "make every single operation, frontend interaction/transition/animation, battle operation, etc
  100x faster. make it happen. no excuses". Target per op: max(16.7 ms, before/100).
- **Changed files**: src/styles/site.css (no chrome transitions, no cross-document View Transition, no data-hold),
  src/views/Home.astro (no 1000 ms hold; rows near before the first frame), src/lib/cards.ts (ARRIVE without its fade),
  src/components/Signature.astro (leave cancels the loop), src/layouts/Base.astro (batched fit, prerenderingchange),
  src/components/Header.astro, src/lib/device.mjs (prerender on hover), src/views/Card.astro (warm cues, ready move
  clips), scripts/sync.mjs (sound.js warm decode, boot.gallery warm list) with the synced public/sound and
  sync.lock.json, scripts/hold.prop.test.mjs deleted, phone-wall and inline.prop tests, docs/performance.md,
  docs/entropy.md, docs/sound.md, docs/sync.md, docs/bugs.md, docs/speed-2026-12-10.md.
- **Decisions**: one mechanism, no flag or slow mode. Ambient motion untouched. The AudioContext still waits for a
  gesture (12-03).
- **Measured**: press, switch, keys, hovers, brand-mark leave (1261 to 14), card art (401 to 0), card first-press sound
  (94 to 5) pass; page loads and navigations, battle loads, wall Machine switch, card sound-on, phone next-frame keys and
  move preview first frame miss (docs/speed-2026-12-10.md). Build, sync check and CLS 0 at three widths pass.
- **Open**: hover prerender is unproven (headless Chromium: PrerenderingDisabled); check in real Chrome and Safari. The
  wall's Machine switch recalc. Logs: ~/k7-rescue/speed-1210/site.

## 2026-12-11 site chrome speed, fix 1 after review (branch perf/speed-1210)

- **Type**: fix after review 1 of the 12-10 speed pass.
- **Changed files**: src/layouts/Base.astro (fit steps half a pixel in lockstep, BOOT as released, data-rituals),
  src/styles/site.css (one no-transition rule for every page but the wall's inside; the data-hold rule back),
  src/views/Home.astro and scripts/hold.prop.test.mjs (the hold back), src/views/Card.astro (sound and move clips as
  released), src/lib/device.mjs and src/components/Header.astro (prerender from the press, as released),
  scripts/sync.mjs, public/sound, sync.lock.json (no warm cues), scripts/fit.prop.test.mjs (new), docs.
- **Why**: review 1 measured a 1 px fit regression in the Machine header at 390, wall pops without the hold, a 5x
  slower first press on card pages from the idle sound boot, audio fetched with sound off, clip downloads on phones,
  and an unverifiable hover prerender that booted the battle.
- **Decisions**: keep the wall's rituals.css step-start transitions (they are a compositor technique, not time); the
  wall's own timed controls wait for a zero duration token in r4/ex (cards lane).
- **Measured**: release and branch on one static server, back to back (docs/speed-2026-12-10.md); logs in
  ~/k7-rescue/speed-1210/site/fix1.
- **Open**: wall Human/Machine switch (gallery.js restyle), page loads and navigations, card-page first sound.
- **Follow-up (c2a1406)**: the phone gate's layers check failed on the first fix: the ARRIVE swap (data-in="" at once)
  let the wall's arriving pictures run rituals.css's step-start opacity transition, which holds layers on a phone. The
  swap is gone and site.css takes the transition off `.card[data-in="fade"]` everywhere; layers pass as released.

## 2026-12-11 site speed, fix 2 after review 2 (branch perf/speed-1210, de8345e..4c8a5b0)

- **Type**: fix after review 2 of the 12-10 speed pass; the wall's own operations came into scope.
- **Changed files**: scripts/lib/still.mjs and still.test.mjs (new: every cards sheet loses its transitions and
  `@view-transition` at sync), scripts/sync.mjs (motion.js timelines finish in their first frame and springs stand at
  their target; rituals.js loses its fade-in Web Animations, the lens world's own dt clock, the reduced-motion lens
  crossfade and the lamp's sweep; gallery.js loses the deck's sampled turn and the team change's per-card stagger;
  markup.js ARRIVE loses its 400 ms fade state), the synced public/ex files, src/styles/site.css (the fix-1 override
  rules and `data-rituals` gone), src/layouts/Base.astro (fit() on resize once a frame passes with no resize, not for a
  touch screen's toolbar; the width it keeps read at load), src/views/Card.astro (the sound player made after the
  press's frame), scripts/phone-wall.test.mjs, scripts/fit.prop.test.mjs, docs/sync.md, docs/speed-2026-12-10.md.
- **Decisions**: one mechanism at sync (no site-side override, flag or slow mode); ambient `Motion.add` tickers keep
  their speed; the anchored patches are deleted once the rounds' speed lane (`cards/speed-1210`) carries the same cuts.
- **Measured** (docs/speed-2026-12-10.md, logs in ~/k7-rescue/speed-1210/site/fix2d and fix2e): wall hover, tilt,
  flips, arrow walk, deck, pause settle in 10 to 14 ms (release 300 to 806); lens open 54 ms (489), close in its first
  frame (146); deal 54 (1371), pack 96 (1945). Card-page first paint had slipped 20 to 50 ms behind the release from a
  parse-time innerWidth read; fixed in 4c8a5b0, loads now match the release interleaved.
- **Open**: page loads and navigations; the wall's Human/Machine switch (52 / 89 ms, a 5,403-element restyle in the
  rounds' sheets); Event Timing on the wall sits at 24 ms while ambient grounds run; the first pointer press of a
  header control (48 to 80 ms on both builds, outside handlers, style and layout); long frames over 50 wall switches
  rise with the time taken out (the release with transitions stripped matches head); the battle (battle-026).

## 2026-12-10 fonts: every Katagami face from 2.0 (branch fonts/katagami-2-0, not pushed)

- **Type**: fonts. Asked by Kevin: re-cut the site and battle faces from Katagami 2.0 (~/repos/Katagami v2.0-3,
  a06c3979) with the same subsets, axes and features, and check for shifts and clipped text.
- **Changed**: katagami-sans-site and katagami-mono-site cut to their own codepoints, features and name IDs (the 1.7
  recipe, 5880c82); `scripts/i18n-fonts.py ~/repos/Katagami` for sans-ext and the CJK faces; src/share/katagami-sans-500
  and -800 instanced from the new site face (src/lib/share.ts). The battle's three faces come through the sync: rounds
  42082168 (branch play/katagami-2-0-on-223218dd, on battle pin 223218dd) holds them, cut by r3/battle tools/fonts.mjs
  (--check: 7005 runs, 0 differ), r3/fonts/build-subset.py --check (5235 runs, 0 mismatches) and, for mono, the 0.2
  file's own codepoints and features; PIN.battle moved to it and `ROUNDS=<export> pnpm sync` wrote 3 files.
- **What changes on screen**: from 1.9, Sans draws the serif I (903 units at Regular, was 550), the tailed l (564, was
  496) and the spurred G; $ is 18 units wider. cv08, cv05 and cv10 set the plain forms; no subset keeps them. Kerning,
  vertical metrics and every other advance are unchanged; Mono moves only ©, ¼ and ¾ at 500 to 700. markup.js ADV and
  ADV5 (cards stage) still hold the plain I, l and G.
- **Checked**: 40 pages (wall, every card, about, battle, es, fr, de, ja, ko, zh) at 1440 x 900 and iPhone 15 Pro,
  before and after: CLS 0 everywhere, no text newly clipped, every card title on one line and clear of its health
  number (closest 0.084W). Six paragraphs gain a line: OMMC (desktop and phone), Jarhead and Prototemplate (phone),
  French Glyphfield's description and its "Typographie, Interface" row. The battle at two seeds in Mat and Arena: one
  log line wraps "(24%)"; nothing clipped or off screen. `pnpm build --force`: 12 steps pass, verify-build 256 pages.
- **Also**: main's src/i18n/fonts.json was stale since 74889f0 (battle strings translated without re-running
  i18n-fonts.py), so zh set 早 with no Katagami face; the re-run adds it and drops 36 CJK characters no page prints.
- **Deploy**: Kevin's yes on 2026-12-10; fast-forwarded onto main over production kevinliu-studio-opwiytgfj
  (dpl_AjetUE3rSjyygp1r9iBeWkbYmvZR, main 74889f0), the rollback target (docs/deploy.md).
- **Open**: battle-026's next PIN.battle must carry 42082168, or the sync brings the
  old battle faces back. public/ex/fonts/katagami-sans-cards.woff2 (cards stage, loaded by no page) stays 0.2.

## 2026-12-12 cards release pass 2: 31 cards (branch release/cards-1211, not pushed)

- **Type**: release, PIN.cards fa40b774 → 924d28d84 (rounds cards/release-1211). PIN.sound e581f231 and PIN.battle
  42082168 unchanged. Kevin approved every piece (12-08 to 12-11, "ship now"); production still waits for his OK.
- **What ships**: five new cards (redline, Shirushi, Aurematica, Lootbox Simulator, HackPrinceton), the re-ranked 31-card
  stats, eleven new primaries (Sevenfold papers, OMMC road, Agent Machines aisle, Podium fountain, Sandbox Arena's four
  cars, Loop, Local Search eruption, CoTFly G10b, Princeton TD Five fronts with music notes, Atlas, 050525 C head-on) and
  29 alternates. Synced from a git-archive export at the pins: 580 written, 142 removed, no --admit-unpinned.
- **Site changes**: the new cards' words translated by hand into 7 languages (src/i18n/manual.json records the English);
  the description says 31 cards; CJK and ext subsets re-cut (啰 is not in the zh face, so zh says 冗长). Page-count
  tests and PAGES_MIN follow 31 cards (288 pages, 296 html files). The wall's js budget 116 → 130 KB: de 108.0 → 118.2 KB
  (fighters.js +5.9, the translated gallery words +3.9).
- **Checked**: pnpm build 12 steps, verify-build 296 pages; `sync --check` in sync; smoke and check-seo on a local serve
  pass except what only vercel.json routing answers (redirects, Accept, headers, 404; the route tests cover those);
  phone-gate PASS (layers peak 57.4 MB; footprint scroll peak 208, back 281 MB); Chromium 1440 and WebKit iPhone 15 Pro:
  the wall (31 cards, no broken picture), /cards (31 links), three card pages and one battle to its result with 0 page
  errors, 0 console errors and 0 failed requests.
- **Open**: the battle still fields its 26 cards on pin 42082168 (the new five are not in it); src/lib/alts.ts on
  alts-1210k describes the old pictures and is not merged; scripts/minify.prop.test.mjs's 200 ms vm timeout flakes
  under host load.

## 2026-12-12 sync and battle route made ready for battle 613e63644 (branch release/cards-1211, not pushed)

- **Type**: prep, no pin moved (PIN.battle stays 42082168). Lane "sync" of the power-sync round.
- **Sync**: the battle rule ships every frozen engine `vendor/engine-v<n>.js` (613's shared/engines.js imports
  engine-v2.js for v=2 replay links). The rules live in scripts/lib/battle-files.mjs. New check: a shipped script whose
  literal relative import names a file no rule ships is a sync problem (scripts/lib/imports.mjs); 0 at today's lock.
- **Battle page**: src/lib/battle.ts is now a pure `splitBattlePage`. From 613 the head carries 13 modulepreloads
  (battle.js is pointed at the body's `?v=` address, the rest made absolute) and an inline preload script whose mode
  test is fixed for /battle/arena (both head scripts now); its chunk and code maps are read and every target checked
  against public/battle at build. `modulePreloads` adds only what the page does not name (613: none). At today's pin
  the head, body and preloads are byte-identical to before.
- **Checked**: scripts/battle-page.test.mjs and scripts/lib/imports.test.mjs run 613's files from git objects
  (scripts/lib/rounds-at.mjs, skip without the rounds) with mutation controls; pnpm test 193 pass (14 new); pnpm build --force
  12 steps pass.
- **Open, blocks the 613 pin**: TRANSFORMS' battle.js `live()` anchor is gone at 613 (8eee9649b batches the Instant
  path's lines itself with `let liveLines = null`); the site's microtask batch must be re-anchored on 613's form in the
  pin commit. Every other battle TRANSFORMS and PHONE anchor matches 613.

## 2026-12-15: redesign A on the 12-15 card release (design/redesign-a-1211)
- **Merge**: release/cards-1211 (8b60f21: Katagami 2.0 faces, card release pass 2, battle route readiness) merged into
  design/redesign-a-1211; the cards pin moves to the rounds' cards/redesign-a-1211 at e203c3e18 (redesign A merged with
  cards/release-1215 at 8c7185616, derived files regenerated); sound e581f231 and battle 42082168 as the release pins them.
- **Sync**: card.css's trait, move and foot grid patches are dropped; the rounds' card.css carries `1em auto` and
  `auto auto 1fr` itself since 76d90bdef. The export ships only git-ignored frame SVGs, so 26 stale untracked fxcut
  leftovers (cotfly.svg and old @ cuts no card prints) left public/ex.
- **i18n**: the release rebalanced 31 move powers; content.json changed only in those numbers, which each locale took in
  place by hand (manual.json content hash). The eleven redesign interface strings stay English until pnpm i18n:translate.
- **Checked**: pnpm build 12 steps pass.

## 2026-12-15: redesign A goes flat and light (cards pinned at 2239f5a4a)

- **Why**: Kevin, 12-15: no skeuomorphism; the consumer feel of a mobile card-collection app's screens (white panels on a
  pale ground, pills, slate ink) in place of the clay lit from the top left.
- **Tokens first**: the rounds' vendor/neu-tokens.css (synced to vendor/ex) keeps its names and changes its values:
  `--ground` is the page, `--clay` a white panel, `--raise-*` a hairline and one soft shadow, `--sink-*` a tint (an inset
  spread fill), slate inks in both themes. Every page, the wall and the battle's vendored sheets follow without edits.
- **Site**: the frame stands on `--ground`, its places and its settings track are pills (the current place filled with
  ink), the footer's keys and the pager are pills, and the card page's colour fades to `--ground`.
- **Sync guard**: a franchise name in any synced file stops the sync ("franchise name"); keep the reference out of comments.
- **Not changed**: card faces and frames (the release's), the battle (pinned 42082168), the pack's knurled crimp.

## 2026-12-15 cards release 12-15: the 15 lane cards (branch release/cards-1215)

- **Type**: release, PIN.cards 924d28d84 → 83887dacc (rounds cards/release-1215; 83887dacc adds only NOTES over
  8f2836bd7). PIN.sound e581f231 and PIN.battle 42082168 unchanged. Kevin: "sync the cards and push both previews"
  (12-15). Branch cut from release/cards-1211 with origin/main cf57d46 merged in (sync.lock.json and lastmod.json kept
  the release side; the sync and build rewrote them). Production still waits for Kevin's OK.
- **What ships**: the 15 lane cards Kevin picked 12-14 and 12-15 (73 printings on 31 cards), synced from a git-archive
  export at the pins: 568 written, 27 removed, no --admit-unpinned. Kevin ships the E18 logos of Prototemplate, Sandbox
  Arena and OMMC and Lootbox's forge smoke as named.
- **Sync**: the three card.css patches for WebKit's halved cq grid tracks are gone; the rounds fixed it in 76d90bdef
  and their tools/test.mjs fails any cq, vw, vh or rem track.
- **Words**: only 31 moves' damage numbers changed in en/content.json. Claude carried each number into the same move in
  the 7 languages (inside the first sentence, each number found exactly once); manual.json records the new English hash.
- **Checked**: pnpm build 12 steps, verify-build 296 pages; `sync --check` in sync; lock-check; phone-gate PASS on a
  local serve (layers peak 57.4 MB, wall cards 0 layers; footprint first 202-207, back 301-318 MB, was 281); browser
  wall 31 cards with families, 0 broken pictures, 0 failed requests; local-search and claude-of-tanks pages; German pages
  carry the new numbers.
- **Open**: the battle still fields its 26 cards on pin 42082168. The in-app browser pane could not register the
  service worker on the local serve; check it on the preview.

## 2026-12-15 /launches: Kevin's launch films on the main site (branch feat/launches-1215)

- **Type**: feature. Kevin (12-15): "launches should be in the main portfolio not portfolio mon", and "the correct gt
  video is the C version we properly shipped". The PortfolioMon branch claude/launch-videos stays unmerged.
- **What ships**: `/launches` in all 8 languages, with its Markdown twin, llms lines, share image, JSON-LD
  (CollectionPage plus an ItemList of 15 VideoObjects, in the site graph) and Accept routes. `src/lib/launches.ts`
  holds the 15 films newest first, each validated against its card where it has one. `public/launches/` holds 15 web
  encodes and posters, 102 MB, metadata stripped (no GPS). The Series A film is the C cut
  (`~/gt/funding-graphics/send/5-video-linkedin/launch-c.mp4`, sha a51d0c56), re-encoded at 1280x720. Each player
  is `preload="none"` with its poster, and one film plays at a time.
- **Nav**: the third header key says Films (Vídeos, Films, Filme, Vídeos, 映像, 영상, 影片); the page heading says Launch
  films. General Translation is allowed on /launches and its twin (rules.mjs GT_ALLOWED, PAGE; docs/content.md).
- **Header fix (also a production bug)**: production's header ran past its rail at 640 to 860 px (57 px in English)
  and in es, fr, de near 420. Scanned every width from 300 to 1100 in all 8 languages and both views: the view switch
  now joins the header from 880 px (footer and skip key below, machine.css, machine-check.mjs), the name gives way below
  520 in every language, and below 430 the nav keys tighten and step their words down. Every language fits from 320
  px in both views (es, fr, de still overflow below 317, as production does).
- **Counts**: 37 pages per language, 296 pages, 304 html files (routes.test, locales.prop.test, checks PAGES_MIN,
  smoke adds /launches and /ja/launches).
- **Checked**: pnpm build 12 steps, verify-build 304 pages; browser at 393 (en, es, ja) and desktop: no mp4 fetched
  before play, playing one film pauses another, no console errors beyond the pane's known service-worker one.

## 2026-12-16 cards release 12-16: Sandbox Arena and Claude of Tanks (branch release/cards-1216)

- **Type**: release, PIN.cards 83887dacc → 89ce4a305 (rounds cards/release-1216). PIN.sound e581f231 and PIN.battle
  42082168 are unchanged. Kevin (12-16, relayed by the Portfolio redesign session): "bundle them into a release preview".
  The branch is cut from origin/main 5e6d222 and has no upstream.
- **What ships**: Sandbox Arena's whole-scene bend with provider liveries, and its Alts 1 to 8 (bend-wide, broadside,
  overhead, grid, photo finish and hero are new). Claude of Tanks' v14 is the primary again; sabot, the grey tank
  a-firing and platoon are its alternates. That makes 79 printings on 31 cards.
- **Sync**: from a git-archive export at the pins: 117 files written, 9 removed (v14's old alternate copy). No move
  text changed, so the 7 languages need no edits. `sync --check` is in sync.
- **Checked**: pnpm build passes 12 steps.
  - The phone gate passes on a local serve: no layers on wall cards, peak 57.4 MB.
  - Footprint first 192-205 and back 247-297 MB (12-15: 301-318).
- **Known**: Redline ships without move pictures, an open item for the next card release. The rounds' E18 logos and E19
  are as in 12-15.

## 2026-12-17 launch films: redline and Byeonhwa (feat/launches-1217)
- **Why**: Kevin asked to add the redline video to /launches and gave the X posts for redline (12-15) and Byeonhwa (12-16).
- **Changed**: `src/lib/launches.ts` (two entries, newest first; redline links its card), `public/launches/{redline,byeonhwa}-launch.{mp4,jpg}`
  (720p H.264, CRF 27 and 30, metadata stripped; redline's poster is the app frame at 25 s), the description in all 8
  `ui.json` files and the `ui` hash in `src/i18n/manual.json` (translated by Claude).
- **Decision**: `scripts/location.mjs` skips an MP4's `mdat` box. The whole-file scan matched a chance `\xa9xyz` inside
  Byeonhwa's compressed frames; a 20 MB film does that about once in two hundred. Tests in `scripts/rules.test.mjs`.
- **Checked**: build 12/12; at 393 px 17 films, no overflow, no mp4 request before play, redline plays at 1280x720.

## 2026-12-17 cards release 12-17: every queued card lane (branch release/cards-1217)

- **Type**: release, PIN.cards 89ce4a305 → 29163df74 (rounds cards/release-1217). PIN.sound e581f231 and PIN.battle
  42082168 are unchanged. Kevin (12-17): "Build it now", then "push and deploy when rready".
  The branch is cut from origin/main 52b82b6 and merges origin/main 53c5b17 (the launch films).
- **What ships**: fifteen card lanes merged in the rounds: new primaries for Glyphfield (tile storm), Jarhead, Sandbox
  Arena, Prototemplate, Powerlifting, Princeton TD (Line), Sigil UI and Ariadne, plus their alternates and the Mailroom,
  Claude of Tanks, Relay, Elo, OMMC, bday and Katagami alternates. 129 printings on 31 cards (31 primaries, 98 alternates).
- **Sync**: from a git-archive export at the pins: 574 files written, 13 removed. Roster and fighters unchanged, so no
  move text changed and the 7 languages need no edits. `sync --check` is in sync.
- **Checked**: pnpm build passes 12 steps. The phone gate passes on a local serve: no layers on wall cards, peak
  57.4 MB; footprint first 201-205, back 285-301 MB.
- **Known**: Redline still ships without move pictures. The rounds' E18 logos (prototemplate, sandbox-arena, ommc) and
  E19 are as in 12-16. Relay Head To Head stays held for Kevin.

## 2026-12-17 cards release 12-17b: Glyphfield's vortex is the primary again (branch release/cards-1217b)

- **Type**: release, PIN.cards 29163df74 → cb8ec1663 (rounds cards/release-1217b, one Glyphfield lane commit on the
  12-17 release). Sound and battle pins unchanged. Kevin (12-17): "make glyphfields primary be alt 1", then "just ship it
  when ready, no need to ask". Cut from origin/main 66bb92e.
- **What ships**: Glyphfield's vortex is the primary and the tile storm (h9) its Alt art 1; layers, dash, breakthrough and
  warp keep their order. 129 printings on 31 cards.
- **Sync**: 27 files written, 6 removed (the vortex's alternate copy); no move text changed. `sync --check` is in sync.
- **Checked**: rounds gates as 12-17 (check.mjs 11 of 13, the same E18 three and E19); pnpm build 12 steps; phone gate
  PASS on a local serve, wall peak 57.4 MB, back 301-314 MB.

## 2026-12-18 — cards: star counts re-read (local check branch stars/1218, not pushed)

- **Why**: Kevin, 12-18: "also update star counts". Rounds lane `cards/r18-stars` 68bf5fb3a re-reads every card's GitHub
  stars (dated 2026-12-18) and re-ranks Reach; Katagami goes to cost 3 and Atlas to cost 1 (their posters, pack and
  share images re-render).
- **Sync**: PIN cards 68bf5fb3a; 14 files written, 0 removed; `sync --check` in sync.
- **Checked**: pnpm build 12 steps; phone gate PASS on a local serve, wall peak 57.4 MB, back 276-288 MB.
- **Open**: the battle's engine (battle pin 42082168) keeps its own 26-card stats and costs, so team costs on the wall
  follow the engine, not the card faces. This branch is for verification; Redesign A merges the rounds lane itself.

## 2026-12-18 — TypeScript 7.1 (redesign A round 5d, local)

- **Why**: Kevin, 12-18: "our personal website should be in typescript 7.1".
- **Changed**: `typescript` 7.1.2 exact. `astro check` refuses a project on TypeScript 7 (astro 7.4.7 reads the root's
  version first), so `pnpm check` and the build run `@astrojs/check`'s own `astro-check`, which loads the TypeScript
  beside it: `.pnpmfile.cjs` gives `@astrojs/check` typescript 6.0.3 as a dependency in place of its peer, and the
  `@volar` peers under it follow (an override or packageExtensions cannot: pnpm resolves a name that is also a peer as
  the peer). A new build step, `tsc src` (`tsc -p tsconfig.json --noEmit`, 48 files), checks `src/` on 7.1.2.
  TypeScript 7 found five spots in the scripts that 5.9 let through (`let x = null` with no declared type, a
  `typeof fetch` that named its own parameter, a CDP session read after a null start); each is typed, no behaviour
  changes.
- **Checked**: a planted error in `src/components/Lang.astro` and one in `src/lib/site.ts` fail `astro-check` (3
  errors), and `tsc src` fails on the `.ts` one; both removed. `pnpm check`, `pnpm test` (214 pass), lint, `pnpm build`
  13 steps.
- **Open**: `@astrojs/ts-content-mapper` (experimental) is Astro's path to checking `.astro` on TypeScript 7.1 itself;
  move to it, and drop the hook, once it is stable or `@astrojs/check` takes TypeScript 7.

## 2026-12-20 launch films: five General Translation films (feat/launches-1220)
- **Why**: Kevin picked five more films for /launches from a numbered list ("01 03 04 07 08"), relayed by the Portfolio
  redesign session.
- **Changed**: `src/lib/launches.ts` (five entries, newest first, five new `film` keys), `public/launches/gt-{blog-figures,
  built-with-claude,product-films,shopify-hydrogen,designing-docs}.{mp4,jpg}` (720p-class H.264 CRF 27, Built with Claude's poster the two marks at 12.3 s, the blog figures
  reel kept portrait at 1080x1350, metadata stripped, encoded by `~/k7-rescue/launch-videos/encode-1220.zsh`), the five
  titles in all 8 `ui.json` files and the `ui` hash in `src/i18n/manual.json` (translated by Claude; Designing docs for
  humans takes the blog post's own titles in es, fr, ja and zh-CN).
- **Decision**: dates come from the post where one carried the film (blog figures, 12-18), else the blog post (Designing
  docs for humans, 09-17), else the master's file date (Built with Claude 12-08, product films 12-01, Shopify Hydrogen
  11-18; no Hydrogen post is live). No `post` links: X carried a different 0:21 cut of the blog figures reel, and the
  other four have no post that carried them. Built with Claude and the product films show other companies' public launch
  films translated by General Translation, the same footage prototemplate.com/transcreate plays; no customer data,
  dashboards or mail.

## 2026-12-20 card frames: the lens's frame row back, logos on the name line, the team sleeve at 0.016 (feat/frames-1220)

- **Why**: Kevin 12-20: "i noticed the card borders changed. we had varieties for the border and frame art, see why it
  changed and if we can give the option to customize this too" and "in card description sections, use the logo to left
  of the card name".
- **Changed**: cards and battle pinned to rounds e05724e63 (cards/frames-1220 on cards/one-engine 847dfa930). The sync's
  `frs.hidden = true` patch on gallery.js is gone: the row now shows each frame's name from
  `public/ex/design/frame-names.gen.js` (4 KB, loaded with the wall's scripts) and fetches `design/frames.gen.js` and
  `frames.js` on its first hover, focus or press (gallery.js loadFrames), so no page loads their 70 KB up front.
  `src/views/Card.astro` and `src/styles/cardpage.css` put the card's logo inside its h1 at 0.84em, as the lens's record
  now does (rounds ui.css).
- **Decision**: no primary frame changed since 11-04; the frame choice had been hidden on the site since 11-07, and round
  6 (12-19) widened a team card's sleeve from 0.016 to 0.022 of the card, which read as a heavier border. The sleeve is
  0.016 again and the seal stays. A chosen frame lasts the visit, as an art printing does; the dock's wells show a poster
  and logo, never the card, and the battle prints the primary (its faces come from r4/play).

## 2026-12-20 Play from a short team and the pack's opening (feat/fixes-1220)

- **Why**: Kevin 12-20: "fix how we don't enter the game empty (no cards picked yet), and the opening a pack animation is
  gutted. fix these and any other regressions".
- **Found**: a fresh visit adopts the page's default team and plays (Chromium 1440 and 393), and a direct /battle picks
  its own team, both before and after the redesign. With fewer than three cards (after Remove, or on 12-17 production
  from the first visit) Play was a dead "Pick N" on desktop and phone, and the empty team survived a reload. The 12-10
  redesign had cut the pack's opening down to three posters over the wall and the art's 0.24 s arrival fade.
- **Changed**: cards pinned to rounds fd5b148d1 (cards/fixes-1220 on e05724e63). Play is live with any team: a short team
  is dealt the rest through the pack, the cards land in the dock, then the battle opens with that team (an input lands
  the opening at once, Esc stays, reduced motion holds the dock 350 ms). Every deal opens its pack on 12-17 production's
  cadence again (the tear, the flaps, the turns cheapest first, the costliest card's world in the dimmed room and its
  foil, the flight home, the rival turning in), over a team already committed at the press. The arrival fade is back.
- **Decision**: the battle entry ritual stays cut (rounds verify C20 holds Play to navigating on the press), and the
  opening takes no input of its own, so the 12-10 "every answer on the next paint" contract still holds.

## 2026-12-20 The lens's frame press, frame swatches, four move rows and live stars (feat/fixes-1220)

- **Why**: Kevin 12-20: "make clicking the card also change frame, make the previews better instead of just buttons, and
  make all correct moves actually represented". Card building's sweep found Jarhead's lens at 84 stars beside its card
  page's 93.
- **Changed**: cards pinned to rounds 6da947e6d.
  - A press on the lens card steps to its next frame.
  - The frame row is picture swatches (public/ex/design/frame-thumbs, 142 files).
  - The record prints every battle move as a row: the battle's still (design/move-thumbs, 104 files), name, power and
    numbers in the battle's own tooltip words.
  - sync ships both picture folders. sheetIn translates the rows from battle.json (numbers) and content.json (features),
    and stops the build if a row's English is not the battle's.
  - The translated walls ship each record with its move receipts as markers that the shim fills from fighters.js, which
    keeps their js under the 130 KB budget (127.7 KB).
- **Found**: src/scripts/stars.js matched the lens's reach figure by its old shape, so it had never rewritten the lens
  since the record gained its star mark. The pattern is now src/lib/stars.mjs LENS_FIG, and scripts/stars.test.mjs
  holds it to the pinned markup.js. The site's Machine view hides every .mx in the Human view, so the rows use
  mv-prefixed classes. scripts/lens-record.test.mjs guards against that collision.
- **Open**: New Pack, Swap In, Card Page, Motion, Theme, More and the frame names have no ui.json keys in any language.
  Filling them needs `pnpm i18n:translate`, which waits for Kevin.

## 2026-12-21 Regressions on fixes-1220: translations, the battle's glyph-key tips, phone step keys, inks (feat/fixes-1220)

- **Why**: Portfolio redesign's regression list for fixes-1220: the room's new words printed English in every language,
  icon-only keys lacked tooltips, the lens's phone step keys stood on the card, and inks looked changed.
- **Changed**: cards pinned to rounds e95ad5db1, which merges Card building's cards/jarhead-esc-1220 (Jarhead's whole
  esc keycap; its media and og images re-derived).
  - Every language's ui.json gained by hand the eleven keys it lacked (Theme, More, Motion, New Pack, Card Page, Undo,
    {n} left, Swap In, the swap row's ink, the toast's joined and left lines) and `frameName`, the 95 frame names, which
    en/ui.json now holds too. The Kevin-GT free monthly limit is spent, so src/i18n/manual.json records the new English
    ui hash. galleryShim renames design/frame-names.gen.js in place before gallery.js reads it, and the rounds'
    frameList now always reads names from that file. scripts/frame-names.test.mjs holds every frame name to a key and
    every language to every key of frame, home and frameName.
  - The battle's rail keys carry their word as data-tip (BattlePage.astro iconize), shown only where the key is a glyph
    alone (battle-flat.css); the sound key's tip shows at every width. The lens's Close carries a translated tip.
  - On a phone the lens's step keys stand under the card at the screen's edges, and on a short phone in the top row.
  - Leave from the battle lands the wall at the scroll Play left (rounds e95ad5db1, sessionStorage kl:wally), as Back
    already did. The address's #you= drops once the wall adopts the team, on purpose (gallery.js restore: kl:team holds
    it, so a later change and a reload keep the change).
- **Found**: the ink change is Kevin's 12-18 star re-read (rounds 68bf5fb3a: Katagami 2 to 3, Atlas 2 to 1), not the
  logo's `ink` flag; rounds 847dfa930 already holds the new values. tools/test.mjs now pins all 31.
- **Open**: the dock's Pack and Play and the header's brand mark are glyphs alone on a phone with no tooltip: the site's
  tooltips are for a mouse (site.css), and a phone shows none.

## 2026-12-21 battle interface, cards index and card faces (branch battle/arena-redesign, not pushed)

- **Decided**: Kevin asked for a better interface, a faint picture of each move behind its button, better cards and more
  speed, and for Next.js. Next.js is planned on its own (`docs/next.md`), not mixed into this branch: its first step is one
  measured page, then a decision.
- **Duel**: records, what beats what, a team picker, results per card and keys (`docs/duel.md`). The 104 move stills in
  `src/duel/previews/` come from `scripts/duel/previews.mjs`; take them again when a move or a stadium changes.
- **Sync is blocked on this Mac**: the rounds folder is missing, so `pnpm sync` cannot run. Card repairs made without it
  are in `src/styles/faces.css`; move them into the rounds when the folder is back.
- **Styles**: `site.css` holds only what every page uses; the wall (`home.css`), faces and mini posters have their own sheets
  (`docs/performance.md`, Styles by page).

## 2026-12-21 one switch for three battles (branch battle/arena-redesign, not pushed)

- **Decided** (Kevin): stay on Astro (`docs/next.md`). The 3D battle is the main one at `/battle`, its card table is second, and
  main's pixel battle is third at `/battle/classic`; `/battle/arena` redirects there. The header turns into the battle's rail,
  as on main.
- **Both battles read one address**, so a battle carries over between them. Change its form in both (`src/duel/main.js` `save`,
  `src/battle/engine.js` `address`), or the switch loses the battle.
- **Small screens are their own design** (`docs/duel.md`, Small screens): do not shrink the wide page back into them.
- **Not checked**: `pnpm phone-gate` needs Playwright's WebKit, which this Mac does not have, and no real phone has opened it.

## 2026-12-22 The wall opens with an empty dock (dock-empty-1222)

- **Why**: Kevin: "when we enter cards are filled in the bottom bar when they shouldnt be". This reverses redesign A's
  printed default team (12-11).
- **Changed**: Home.astro prints an empty dock and no meta[name=team], so gallery.js has nothing to adopt; cards.ts loses
  defaultTeam. Picks, a pack, Play (which deals the missing cards) and the battle's way back still fill it.
  - gallery.js had saved the default to sessionStorage kl:team, so a head script drops that exact team (seed 30).
  - scripts/sync.mjs patches ui.css: an empty dock on a phone stands at the filled one's left edge (it was 8 px off), both
    ends have one padding and every well one corner (Kevin, 12-22), and the dock is as wide as its contents.
  - Titles stay on one line (card.css patch): the name fit reads Katagami Sans' advances but the face prints Katagami
    Round, so Claude of Tanks, Local Search and Princeton TD broke in two. Their battle prints were rendered again.
- **Decision**: never print a default team on the wall again. scripts/home-dock.test.mjs holds it.
- **Open**: the rounds' ADV table (markup.js) should be measured again on Katagami Round.

## 2026-12-22 The ink count fits on the narrowest phones (dock-320-1222)

- **Changed**: under 380 px the dock's wells are 32 px wide and the rival's stack steps by 6 px (sync.mjs, ui.css patch).
  At 320 the row had left the count no width, so it printed over the wells. Pack and Play keep their 44 px.

## 2026-12-22 Turning through switches and melee attacks

- Each model shares one travel sheet between the two sides, the Arena and the Mat. Run
  `node scripts/arena/bake.js --travel` after changing a rig or its travel projections.
- Rows follow the direction of the feet projected onto the floor. Keep height changes from jumps and wingbeats
  out of that calculation. Columns share a stride across headings. The final row must match the eight idle
  views pixel for pixel so the combat and reserve poses join cleanly.

## 2026-12-22 Trainer tracking and the two hands

- Run `node scripts/arena/people.js --gaze` after changing a trainer's original poses or eye marks. The two
  trainers in a match load their own directional sheets on demand. Keep the feet and the releasing hand fixed.
  In `gaze.js`, use floor positions for shoulder turns and include flight height for the direction of the eyes.
  Follow both legs of a switch on the same clock as the fighters.
- The rival's KL backs belong inside the Mat's projected tray. Deal them in the same local coordinates as
  the deck and reserves. Only the player's move cards lift into an upright hand in screen coordinates.

## 2026-12-22 Playing move cards on the Mat

- Keep the button in the fan for targeting and keyboard focus. Transfer its actual move face to a temporary
  tray from the visible pickup pose before clearing aim. The tray shares the cloth projection during a hit.
- A submitted card lasts through the player's action even when the rival goes first. Release the card after
  the last impact and recovery. Skip, resize, reduced motion and mode changes must restore the original slot.

## 2026-12-23 Rival reveals, Kit and navigation

- On the Mat the rival takes the KL sleeve from the move's real slot. Use the event's fighter and PP for the
  face, restore the same sleeve on interruption and keep the player's committed card clear of the reveal.
- Kit effects share one calculation for the item list and individual targets. Keep the item illustrations
  with the Kit and battle log. The fighter's project card stays on the target row.
- Home and Battle share BattleNav. Keep the native endpoints and scroll restoration, and leave the morph
  native when keyframes are unavailable. Size the command slots on first paint. Trainer sheet coordinates
  are percentages of the image, eight columns by four rows, so animating them keeps the layout still.

## 2026-12-23 Trainer views and the results loop

- Run `node scripts/arena/people.js` after changing pivots or silhouettes. The normal and tracking sheets share
  `homeBearing` and the same pose renderer. The tracking frame at each home angle must match the normal pose
  pixel for pixel on both sides. Keep the throw and foot positions registered to the original atlas.
- On results, keep the winning trainer and fighter on the final cheer between hops. The trainer's shadow and
  base stay planted. Stop outgoing CSS loops at both result boundaries, including replay and rematch, because
  WebKit can otherwise retain the old stance or a hidden reserve portrait.

## 2026-12-23 Complete battle roster

- New battles use showdown-v4. Keep the v3 broadcast kit available to stamped links. Build the current roster
  with `scripts/lib/field-engine.mjs` so the gallery, card pages, rival draws, offline art and battle agree.
  Reconcile the five additions when the upstream pin changes. Never extend the synced files by hand.
- Regenerate a changed rig with `node scripts/arena/bake.js --sprites-only <id>` to keep both sides, reserve
  strips, travel, contacts and launch points aligned. The same ID filter works for `capture-moves.js`.
  Keep projectile shapes in `marks.js` so the hand and gallery preview the effects used on the field.

## 2026-12-23 One engine for all three battles

- The 3D battle loads showdown-v4 through `loadBattle` too, so a battle under way still moves between the three. All 31
  fighters have a model and four moves of their own. A new one stands as its card (`models/standee.js`) and plays its
  discipline's attacks until its two `cast/` files are added; then retake its stills (`scripts/duel/previews.mjs`).

## 2026-12-23 Move-specific sprite animation

- All 31 projects and the seven tower forms use the move ID on the current model to select a 16-frame
  sequence. Keep joint motion in `scripts/arena/gestures.js` and use `sheetMoves` for the order. The first
  eight rows still hold shared reactions, celebration and the fallback attack.
- Rebuild the projected firing and contact marks with every gesture change. Run the Arena tests to check
  the decoded frames in all eight views, including the outline margin and the loaded and extended joints.

## 2026-12-23 One header, abilities and the scrollbar

- Every page shares `Header.astro` and `src/styles/frame.css`, the battle included. Kevin found the morphing battle
  navbar goofy and laggy. Keep the header still across a page change and move only the page under it.
- Thirty cards have one ability each in `scripts/lib/abilities.mjs`. Princeton TD keeps its towers in the same
  button. Kevin wants a special ability centred in the row above the moves with its own lit background.
- The 3D battle follows both: it prints the same header, whose switch holds the three battles, and shows the ability as a
  lit plate over the moves. An ability with no function in `src/duel/moves/cast/` plays its discipline's attack.
- Abilities stay on showdown-v4 because recorded battles replay to the same state. If a change alters an old
  record, freeze the rules under a new version first.
- An ability name never shrinks or truncates. On a phone the extra line hides first and the art gets narrower.

## 2026-12-23 Moves play in the lens, no commit hashes

- A move row in the wall's lens plays its battle animation: in its own picture under the mouse, and large when the row
  is open. Card pages and the lens share `src/scripts/move-stage.js`. Kevin asked for the animations there.
- Kevin does not want commit hashes linked everywhere. The lens and card pages print none in their references or foot
  (`src/lib/receipt.mjs`, a transform in `scripts/sync.mjs`). Markdown twins and the printed card face keep them.
- The lens's stat icons are 44 px, 36 px on a phone and 28 px under 360 px. Kevin found 18 px too small.
- The rounds folder is past the pins. A sync needs an export of the three pins (docs/sync.md), without the untracked
  `design/fxcut/cotfly.svg`.

## 2026-12-24 Wall order, printed art and combos

- A drag onto a gallery card exchanges their positions. A phone hold picks up a card after 300 ms. A normal swipe still scrolls. The dock still accepts drops for team selection. Shift with an arrow swaps positions and Shift+Home resets the wall. The visitor's order lives in `kl:wall`. Keep project numbers, the roster and battle seeds independent of that order.
- Kevin wants the art fixed to the card. Tilt the whole print, keep its sleeve behind the protruding art and leave the check seal visible. Touch packs share the Mat's WebP prints and use the packet clock for skips.
- Each hit has its own sprite release and recovery. Keep the loaded joint still until the final projectile of that hit has cleared it. Melee contact, ranged arrivals, damage numbers and HP changes use the same hit times.

## 2026-12-24 No default UI, films in reels, whole marks

- Kevin wants no browser default UI anywhere ("NO DEFAULT UI!"). Pickers, sliders, film keys and tooltips are the site's own: `journal.js` `turnPicker`, `src/styles/slider.css`, `src/scripts/films.js`, `src/scripts/tip.js`. `scripts/house-ui.test.mjs` fails a native one.
- /launches is titled Films and groups them in reels (`REELS` in `src/lib/launches.ts`). Cut B leads the Series A reel: Kevin first named C, then on 12-24 said "series a cut b is actually the main series a video". Kevin asked for the films on prototemplate.com/motion; its knowledge base films stay there. Translation films ship their credits file because their picture licences ask for it.
- A dock slot keeps its plus until the arriving card has landed in it (`src/scripts/wells.js`).
- An effect mark that crosses the card's side clip is moved inside it whole (`scripts/lib/fx-fit.mjs`). Lootbox Simulator's picture is drawn in this repo (`scripts/art/`). Run `node scripts/card-art.mjs` after every sync, then `scripts/arena/prints.js` for the cards it names.

## 2026-12-24 Live wall reordering

- Dragging a card now inserts it at the numbered slot. The cards in between slide over one position in order. Shift with an arrow uses the same insertion rule. Keep the preview temporary until release so Escape and drops into the team dock leave the wall order alone.

## 2026-12-24 First interaction audio

- On supported browsers the player prepares a suspended context with no sink, then connects the default output asynchronously. Keep that same context for the first press. Muted visits skip preparation. The wall, card and battle keep the gesture requirement for playback. The short press cue expires after 250 ms.

## 2026-12-24 Reorder sounds

- Play a short shuffle when the cards make room and a soft snap only when the wall order changes. Reuse the gallery player and keep the team dock's feedback separate.

## 2026-12-24 Touch reordering

- Keep touch feedback in time with the shuffle and snap, even with audio muted. Skip it when motion is paused or reduced. A drop bump confirms a change of order only.

## 2026-12-24 Aurematica moves to /photography

- Kevin asked for his photo gallery here as a working photographer's contact, and stopped a new look for it: "keep the
  old look that looked like a museum magazine, especially the hero", "elevate and build off of". So /photography alone
  keeps Aurematica's own style: warm paper, ink, hairline rules, PP Mori, square corners. The opening plate, the etching
  and the golden spiral come from the old site (`src/lib/etching.ts`).
- PP Mori is a proprietary face, copied from the old site. Its notice there allows portfolios and proofs and asks for a
  web license before commercial use. Kevin decides whether to license it.
- The booking form writes an email in the visitor's own app. Kevin approved no form service, price list or calendar.
- 2026-12-25: "this /photography forces a navbar in. this should be its own project still". It has its own frame
  (`src/layouts/Aurematica.astro`), and the site's header names no place for it: its card is the way in, as for every
  project. Do not give it Base.astro or add it to the header.
- 2026-12-25: shown both first frames side by side he picked the old site's ("i like left more, the camera is the only thing
  better than right"): the thin top line, a black plate at 22% with no photograph until the scroll, the wordmark at 14.2vw,
  "Enter the work". From the new one only the place and camera line stays. Then: "change index / 06 in top right to Book a shoot", a plain
  link in the top line, not a black button; then "just Book".
- 2026-12-25: of the first booking form, "make this page look much better". It is a spread one screen tall now: a photograph
  that changes with the kind of shoot chosen (`LOOK` in `src/lib/photography.ts`), and the form ruled beside it. Only a picture
  whose own alt says a couple stands for Couple.
- 2026-12-25: he had the first frame's sentence removed, and asked for "collection titles and captions much better and more
  humble than this claude speak" ("A figure, and the stone that holds it."). Name the thing and stop: no poetic line, no
  museum word (room, hung), no caption that says what the picture shows.
- 2026-12-26: "grad photos 2026 has all my photos and how they should be split". The folder splits by shoot, then by person,
  so the collections are the four shoots and each person or group is one set, never mixed. The page had 1 photograph of the
  solo shoot and none of the first; 86 were added from them. The themes (Portraits, On Campus, Candids) are gone.
- 2026-12-26: "Swap the 12". No photograph shows a thesis cover: it prints its author's name, readable at full size.
- 2026-12-29: "add my vis 210 work into a special section in aurematica". One black room after the shoots, in either theme:
  Masks and the midterm, each with its name beside its first picture. A work has a title, not a place, and no Book key.
- `public/photography` holds frames named by number, or a class work by its title, never by person. The Aurematica card still records the old
  site at aurematica.vercel.app, which redirects to /photography (308, `vercel.json` in Kevin-Liu-01/Aurematica).

## 2026-12-24 Header and cursors

- Keep the icon sprite before the shared header on every route. The settings and mode switch line up across pages. Let the browser reserve the scrollbar space so overlay scrollbars take no extra width.
- Use native CSS cursors for the arrow, pointer, open hand and closed hand. Touch and forced colours keep the browser defaults.

## 2026-12-25 Localized cards and Aurematica

- Aurematica links directly to the visitor's language of `/photography` in the gallery, index, card pages and twins.
  The synced project still carries its old address. Use `projectIn` for navigation and `liveIn` for canonical URLs.
- 2026-12-30: Ariadne's site no longer resolves, so its card links the source alone (`OFFLINE` in `src/lib/twins.ts`). The
  rounds folder was not on this Mac that day, so no sync could run; the change is in the site's own layer.
- Print card descriptions, trait rules and project summaries in the page language. Keep names and receipts stable.
  The lens reuses the wall print. Battle reads translated descriptions by project and move name, including signature abilities.

## 2026-12-25 Move and trait labels

- Localize move and trait names too, including signature abilities, tower moves and the battle log.
  Keep project names as printed. `src/i18n/card-names.json` maps each engine name to its display labels.
  The battle engine, artwork, receipts and replay records continue to use the original names and IDs.

## 2026-12-30 The blog

- Kevin: "add my blog back! optimize everything for seo and metadata and keywords relevant to me. make it super awesome in my
  100x consumer style", with Sam Rose's advice for interactive posts. Each post opens on a toy on its own color, edge to
  edge, and the words follow. Posts are in English only. `docs/blog.md` holds the rules.
- The post about the General Translation brand is held back: that company is named only on the Atlas card, and the post
  needs its sign-off. Drawings of characters someone else owns stay out of the art post.
- Kevin: "i want the whole blog to be rewritten to be more about niche thoughts and unique observances and high quality creative
  content like paul grahams essays". Every post is an essay with one observation; how-to posts are out. He reads an essay
  before it is published.
- Kevin, on that first set: "need much better copy, writing, and titles, being humble". Every essay starts from something he
  saw, made or got wrong, with a plain title and no verdicts or closing one-liners (`docs/blog.md`, "The words").
- Kevin: "also need new graphics for all". Each post now opens on a 3D scene of its story, one cast of toy characters across
  all 18, edge to edge under the title; the toy moved into the words, after the paragraph that sends the reader to it.
  The scenes are Blender scripts in `~/k7-rescue/blog-art` (`docs/blog.md`, "The picture"). The index has the pictures and no toy.

## 2026-12-30: the 3D battle goes live beside Mat and Classic

- Kevin: "get the new thing to complement mat and arena up", with every card. All 35 fighters have a model, four moves and
  their stills. A new card needs the same before it ships: `scripts/duel-cast.test.mjs` fails until it has them.
- **The title is the loading screen.** `Duel.astro` prints it, the field is built behind it, and nothing is drawn until the
  shaders are ready (`docs/duel.md`, Speed). Do not put an empty stage or a progress bar back in front of it.

## 2026-12-31: eight arenas, the flat mat, and fighters off their stands

- Kevin: "switch the mat back to mat before and make the live mat a special arena". Mat in the header is the flat play mat
  (`/battle/classic#mode=mat`). The 3D card table is one of the eight arenas, and each arena has an environment of its own.
- Kevin, on the 3D models: "not be attached to flat grounds", "properly hold weapons". A fighter is a character, standing or in
  the air, never on a slab, and what it carries sits in its grip.
- Kevin: "don't litter passive npcs in fighting zoned" and "vehicles go way too fast". Only the two trainers stand inside the
  walls. Crowds stay in the stands, and traffic keeps a real pace.
- Kevin, on the commands: "does not move and layout shift from selecting things" and "don't make that bottom right panel too
  large". The panel has one small size, and everything opens inside it (`docs/duel.md`, The HUD).

## 2026-12-31: the crowd is pixel art, and the opening is sharp

- Kevin: "make the sepctators into digital art style too and give them animations". Read as pixel art, like the trainers. People in a
  battle's scene are drawn that way from now on, never as 3D figures.
- Kevin: "make the intro flash much better". Light never hides a fighter: hard edges, over in a tenth of a second.

## 2026-12-31: a 3D printing on every card

- The December home redesign (`site/arena-home`) is not merged: the gallery has since gained its own order, timeline and art. The
  one part carried over is its full-art foil card, as the last key in each card's row of art (`docs/architecture.md`, The 3D
  printing). The art a card opens with is unchanged, and the home page has no opening stage.
- A new card needs its figure and foil: `scripts/full.test.mjs` fails until it has them.
- The card page is within 1 KB of every budget. The printing's stylesheet is fetched after load for that reason.
