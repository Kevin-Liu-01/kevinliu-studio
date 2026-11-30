---
name: src-i18n-skill
description: Languages of kevinliu-studio: the locale list, English source strings, the GT-translated JSON per language, the faces each language needs, and L() for pages. Read before editing here.
---

# kevinliu-studio / src/i18n

## Purpose
<!-- agent-docs:fill:purpose -->
English at the root; es, fr, de, pt, ja, ko and zh under their codes (`docs/i18n.md`).

## Mental model & key files
<!-- agent-docs:fill:model -->
- `locales.mjs`: the languages, `split`, `lp`. `index.ts`: `L(code)` with `t()` and `p()`. `en/ui.json`: every interface string. `faces.ts`, `fonts.json`: the subsets each language prints.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- A new string goes in `en/ui.json`, then `pnpm i18n:translate` and `python3 scripts/i18n-fonts.py`. Move, trait and product names are never translated.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- Check the source: `node scripts/i18n-extract.mjs --check` (the build runs it).

## Gotchas
<!-- agent-docs:fill:gotchas -->
- `GT_API_KEY` lives only in the ignored `.env.local`; the build needs no key.
