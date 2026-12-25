---
name: kevinliu-studio-i18n
description: Languages for kevinliu-studio: English sources, translated locales, the locale table and font subsets. Read before adding a string, language or face.
---

# src/i18n/

- English is the source. `en/ui.json` is written by hand; `en/content.json` (bio, facts, card words) is written by
  `scripts/i18n-extract.mjs` from `source.mjs`. The other locale folders come from `pnpm i18n:translate`; never edit
  them by hand.
- After a new interface string or a `pnpm sync` that changes card words, run `pnpm i18n:translate`, then
  `python3 scripts/i18n-fonts.py`, which rewrites `fonts.json` (typed in `faces.ts`). Until then the changed strings
  print in English.
- `locales.mjs` is the language table (html lang, og:locale, switcher name, GT locale, CJK typography). `index.ts` reads
  the words at build.
- Translate move, trait, ability and tower labels in `card-names.json`, keyed by the original English name.
  Use `cardName` at display time and `cardIn` for localized card faces. Keep project names, receipts, combat keys
  and preview lookups unchanged. Rerun the font subset script when labels change.
- The site's signature abilities and short site captions live in `card-copy.json`. Include every translated
  locale and rerun the font subset script when those descriptions change.
