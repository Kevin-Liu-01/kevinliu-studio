---
name: scripts-memory-skill
description: Phone memory measurement for kevinliu-studio: soak.mjs loads pages on phone profiles and records phys_footprint, summarize.py prints the runs. Read before editing here.
---

# kevinliu-studio / scripts/memory

## Purpose
<!-- agent-docs:fill:purpose -->
Measuring what a phone tab costs (`docs/performance.md`, Memory), before and after a change.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `soak.mjs` (pages or soak mode), `probe.js` (the in-page probe), `summarize.py`.
- `layers.mjs` (`pnpm phone-gate <base-url>`): the phone wall's layer gate from WebKit's Inspector LayerTree; no wall
  card may hold a composited layer. Its static half is `scripts/phone-wall.test.mjs`, run by every build.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- Run WebKit profiles one at a time; numbers are phys_footprint from macOS `footprint`. Local builds or previews only, never production.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- Measure a change: serve `dist/`, run `soak.mjs <base> <label> pages` before and after, compare with `summarize.py`.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- Output goes to `scripts/memory/out/` (ignored).
- The simulator counts IOSurfaces (layer backing) as 0 bytes; read layer memory from the LayerTree instead.
