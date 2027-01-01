---
name: kevinliu-studio-scripts
description: Procedure for scripts/ in kevinliu-studio: the round sync, the release guard, the smoke check, the paint capture and the icon builder. Read before editing a script.
---

# scripts/

- `sync.mjs`: add a file to the site by widening an allow-list rule, never by copying. A patch to round code must name
  text that occurs once; keep the anchors short and distinctive. After a change, `pnpm sync`, then `git diff --stat`
  on the synced folders to see that only what you meant moved.
- `phone-memory.mjs`: the patches that keep a phone's tab under its memory limit. Add one as an anchored pair in `PHONE`;
  restore the patched files from git and run `node scripts/phone-memory.mjs` to re-apply all of them without the rounds.
- `verify-build.mjs`: a new site-wide rule goes here so it fails the build, not in a checklist. The content scan and
  the brotli sizes are remembered by each file's sha-256 under a fingerprint of the code that makes them (`lib/memo.mjs`,
  `node_modules/.cache/verify-build`): a pure per-file check can use the same memo; a check that reads other files cannot.
- `build.mjs`: `pnpm build`. Every gate runs beside `astro build` and any failure fails it (ADR 0001, amendment
  2026-12-03). A new gate is a step in its `STEPS` list; give it `after` only when it reads what an earlier step writes. Locally
  it skips when nothing git sees, the installed packages, Node, the build's variables and dist/ changed since the last
  green build (`lib/inputs.mjs`, `node_modules/.cache/build/stamp.json`); never under `CI` or `VERCEL`, or with `--force`.
  A new input outside git (an ignored file the build reads) goes in `inputs()`.
- `lock-check.mjs`: runs first in `pnpm build`; the synced folders must hold exactly what `sync.lock.json` records. A new synced folder goes in its `SYNCED` list and in `sync.mjs` STAGES together.
- `rules.mjs`: the content rules, read by `sync.mjs` and `verify-build.mjs` alike. A new banned name or allowed path goes here, with a case in `rules.test.mjs` (`pnpm test`).
- `smoke.mjs`: runs against a deployment; add a route here when a page is added.
- `check-seo.mjs`: runs against a deployment or a local serve of dist; every sitemap page and the 404 for share tags, a
  200 1200 x 630 JPEG share image with alt, JSON-LD and its twin, and every link (`--external` for outside links,
  unsigned, so a private repository fails). Sites that refuse scripts (LinkedIn, X, princeton.edu, Devpost) print as
  notes.
- `machine-check.mjs`: compares two served builds: the human view pixel for pixel, every region's box in Human and
  Machine at 1440, 730, 390 and 320, the keyboard switch, the stored mode, machine forms that overflow, and screenshots
  of both modes. Layout shifts while switching need `ENGINE=chromium` (it runs without WebGL); WebKit reports none and
  the report says "not measured". Run both after a change to a page's markup or `src/styles/machine.css`.
- `full/figures.mjs` and `full/art.mjs`: the 3D printing's pictures (`src/full`), from the battle's models; `full.test.mjs`
  fails when a new card has none (`docs/architecture.md`, The 3D printing).
- `icons.mjs`: rewrites the touch, manifest and ico icons from `public/favicon.svg`.
- `about-name.py` and `about-name.mjs`: /about's name as outlines (`src/lib/name.gen.mjs`) and its strips of posters
  (`public/share/about-*.avif`, `about-name.json`), both checked in; `src/lib/name.ts` reads them.
- `paint-capture.mjs`: screencasts an agent-browser page to timestamped frames for the `ui-recording-timeline`
  skill; the procedure is in `docs/performance.md`.
- `smoke.mjs` takes `VERCEL_OIDC_TOKEN="$(vercel project token kevinliu-studio --scope kl01s-projects)"` for a
  protected preview.
- `lib/checks.mjs` (the JPEG reader, the share-tag check, the sitemap's least page count per language) and `lib/http.mjs` (preview bypass headers, one request without following redirects, redirects followed by hand) are shared by `verify-build.mjs`, `check-seo.mjs` and `smoke.mjs`; `lib/checks.test.mjs` tests both. `check-seo.mjs` takes `VERCEL_AUTOMATION_BYPASS_SECRET` too now.
- `lib/prop.mjs`: seeded property tests with no dependency (sfc32, generators, `forAll`/`property`, shrinking over the
  recorded draws). A property's default seed is a hash of its test name, so `pnpm test` is the same on every run;
  `PROP_RUNS` raises every test's run count and never lowers a test's own; `PROP_SEED` overrides every seed, and with
  it `PROP_RUNS` is exact. A failure prints its seed, the shrunk case and the one-line replay.
  Pin a found counterexample as a plain example test beside its property. `lib/prop.test.mjs` runs the planted failure
  in `lib/prop.fixture.mjs` to prove the report.
- `*.prop.test.mjs`: one file per bug class (docs/bugs.md). Every property has a mutation control: `lib/mutant.mjs`
  imports a copy of a module with one planted change (often the reverted fix) and `refuted()` must see the property
  fail on it, so no property passes vacuously; `PROP_CONTROLS=1 pnpm test` prints each control's shrunk case.
- `controls.mjs`: verify-build's negative controls. After a build, `node scripts/controls.mjs` plants one change at a
  time in a clone of dist (a missing h1, a moved font under its ?v=, a franchise name...) and verify-build must fail
  every one, naming the problem that control aims at (a failure for another reason does not count). Run it after changing verify-build.mjs; it takes about a minute, so it is not in `pnpm build`.
- `bugs-ledger.mjs`: checks that `docs/bugs.md` has a row for every fix commit on every branch (message says fix,
  revert or "no longer"). Not in the build; after a merge, classify each commit it lists (class and test, or the reason
  none can hold it) and add its row.
- `perf/`: the local speed harness (`serve.mjs`, `load.mjs`, `interact.mjs`, `compare.mjs`; `docs/performance.md`, The
  perf harness). Never in the build. Run it under the load gate with the server under `job run`, and keep its refusal of a
  software WebGL renderer: numbers from SwiftShader are not the site's.
