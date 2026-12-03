# 0001: `pnpm build` is the one gate

2026-11-28. Accepted.

## Context

Vercel runs `pnpm build`. CI ran nine steps, five of which `pnpm build` did not: the tests, the negotiation check, the
translation-source check, the phone-memory marker check and the Release script check. So a production deploy could
ship with a failing test or a `vercel.json` whose languages no longer matched `src/i18n/locales.mjs`; CI only reported
it afterwards. Two of CI's steps (the lock check, the phone marker) repeated what the build already did. `scripts/`
(2,200 lines, the sync and the release guard) had no lint at all.

## Decision

`package.json` `build` runs every offline check, in order: `oxlint` (correctness rules, `.oxlintrc.json`), `pnpm check`
(the type checks, added 2026-11-29: `astro check` at Astro's strictest preset and the scripts as checked JavaScript),
`pnpm test`, the lock check, the translation-source check, Astro, the minifier, the release guard and the Release
script check. CI runs `pnpm build`, nothing else.

`scripts/check-negotiation.mjs` became `scripts/negotiation.test.mjs` under `node:test`, and gained the route contract:
every language alternation in `vercel.json` equals `OTHER`, and every page alternation equals the pages `src/pages`
holds. `scripts/run-agent-docs.ts` (unreferenced, needed `tsx`, which is not a dependency) was deleted.

## Consequences

- A new check goes in the build or in `pnpm test`, never only in CI.
- The build is about 2 s longer (lint 0.2 s, tests 0.9 s, translation source 0.1 s).
- Adding a language or a page without updating `vercel.json` fails the build.

## Amendment 2026-12-03: the gates run side by side

Accepted. Every gate above still runs in every `pnpm build`, and the build still fails when any of them fails; only
their order changed. `package.json` `build` is `node scripts/build.mjs`, which starts lint, the type checks, the tests,
the lock check and the translation-source check beside `astro build`, since the checks read the source and Astro writes
`dist/`. Order is kept only where one step reads what another writes:

- `astro check --noSync` starts once `astro build` has written `.astro/` (its `[types] Generated` line), so the type
  check never reads a type file Astro is rewriting. `pnpm check` itself is unchanged for use on its own.
- The minifier, lastmod, the release guard and the Release script check follow Astro in turn, and lastmod, which
  rewrites the checked-in `lastmod.json`, waits for every gate to pass, as it did when the gates ran first.

Each step's output prints whole when it ends, under a line with its name, time and result. A content-change build went
from 23.0 to 40.3 s (median 24.0 s, five runs) to 15.4 to 23.5 s (median 19.5 s) at a load of 49 to 61. A planted type
error in `src/`, one in a script, a failing test and a lint error each still fail the build.

The rule in Consequences holds: a new check is a step in `scripts/build.mjs` or a test in `pnpm test`, never only in CI.

## Amendment 2026-12-03: a local no-op build is skipped

Accepted. Locally, `pnpm build` exits at once when every input it reads (`scripts/lib/inputs.mjs`) and `dist/` are what
the last green build left; that build ran every gate on exactly these inputs. Under `CI` or `VERCEL`, or with
`--force`, every build runs in full, so the gate a deploy passes is unchanged.
