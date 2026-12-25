---
name: kevinliu-studio-scripts-lib
description: Shared helpers for kevinliu-studio's scripts: shared checks, build fingerprint and memo, route emulator, site graph, property tests. Read before editing one.
---

# scripts/lib/

- `checks.mjs` holds every check that both `verify-build.mjs` (on dist) and `check-seo.mjs`/`smoke.mjs` (over HTTP)
  make. A rule both sides need goes here once, so the two cannot drift.
- `inputs.mjs` and `memo.mjs` decide what a local build may skip. Anything new a build reads from outside git goes in
  `inputs()`; a memo key names the file's sha-256 and a fingerprint of the code that computes the result.
- `route-emulator.mjs` runs `vercel.json`'s `routes` without a deployment; `pages.mjs` says which dist files are pages
  (not the `/ex/` fragments); `site-graph.mjs` checks the built site as a whole.
- `prop.mjs` is the seeded property-test helper (`PROP_RUNS`, `PROP_SEED`); `mutant.mjs` plants one change in a copy of
  a module so a property test shows it can fail.
- `imports.mjs` reads a shipped script's relative imports; the sync stops on one that names a file no rule ships.
  `battle-files.mjs` holds the battle stage's code rules, shared by `sync.mjs` and the tests. `rounds-at.mjs` reads the
  rounds' files at a commit from git objects (no export), so a test can check a later pin before it moves and skips
  where the rounds are not at hand.
- `woff2-chars.mjs` reads the characters a woff2 holds; the guard asks it what PP Mori prints on `/photography`.
- Each module with logic has a `*.test.mjs` beside it; `pnpm test` runs them.
