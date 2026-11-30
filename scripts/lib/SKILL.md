---
name: scripts-lib-skill
description: Shared helpers for the kevinliu-studio scripts: the checks the release guard and the deployed checks both make, the protected-preview request headers, and error text. Read before editing here.
---

# kevinliu-studio / scripts/lib

## Purpose
<!-- agent-docs:fill:purpose -->
One place for checks that the build guard and the HTTP checks must make the same way.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `checks.mjs` (with tests): page minimums, JPEG sizes and the shared page checks. `http.mjs`: one request with the preview bypass headers. `why.mjs`: a caught value as text.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- A check both `verify-build.mjs` and `smoke.mjs`/`check-seo.mjs` make lives here, with a test.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- Change a shared check: edit here, run `pnpm test`, then both the build and `smoke.mjs` against a preview.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- Bypass headers go only to the deployment's own origin; never print a token.
