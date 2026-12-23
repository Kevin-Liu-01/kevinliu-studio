---
name: src-lib-skill
description: Build-time data for kevinliu-studio. cards.ts loads the rounds' card code in CommonJS sandboxes, twins.ts writes every Markdown twin and llms file, site.ts holds Kevin's facts, battle.ts splits the battle page. Read before editing here.
---

# kevinliu-studio / src/lib

## Purpose
<!-- agent-docs:fill:purpose -->
The data every page and agent file reads, computed once at build.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `cards.ts`: runs `public/ex/{fighters,markup,art,media.gen,face.gen}.js` in `vm` contexts with a
  CommonJS shim, because this repo is ESM and the round files are classic scripts with CommonJS exports. Mirrors r4/ex
  `build.mjs`'s `env`, so `card(f)` prints exactly what the rounds print.
  The `vm` contexts are a module shim, not isolation: round code runs with the build's rights (docs/sync.md, Pins).
- `twins.ts`: `homeMd`, `cardsMd`, `cardMd`, `battleMd`, `aboutMd`, `llmsTxt`, `llmsFullTxt`, `qaOf`, and `TWINS` (path to twin).
- `site.ts`: `SITE`, `BIO`, `FACT_LIST` (public, sourced; `q` files a fact under a question on /about), `FACTS`, `factsFor`, `QA`, `ALSO_KNOWN_AS`, `SOCIAL`, `EMAIL`, `PREVIOUS`, the `person` JSON-LD node.
- `schema.ts`: `graph()`, `page()`, `work()`, `cardList`: one JSON-LD `@graph` per page (`docs/seo.md`).
- `share.ts`: the share images for pages the rounds draw none for, rendered by `pages/share/[name].jpg.ts`.
- `name.ts`: /about's name and record. The name is `name.gen.mjs`'s outlines (Katagami Sans 900) masking each word's
  strip of the cards' posters in `public/share/about-*.avif`, one column a card by first commit; the record is the
  counts and each card's run on `timeline.ts`'s ruler. Both generated files are checked in: run
  `python3 scripts/about-name.py` when the face or the name changes, and `node scripts/about-name.mjs` when a card is
  added or a poster changes (the build stops while `about-name.json`'s order and the cards disagree).
- `battle.ts`: reads `vendor/battle/mat/index.html`, swaps its round-relative paths, splits head and body
  (`splitBattlePage`, pure, so `scripts/battle-page.test.mjs` runs it on a later battle pin's page). From battle
  613e63644 the head preloads its own code: battle.js at the body's content address, the rest at plain addresses; the
  inline preload script stays relative under `<base>`, and its chunk and code maps are read and checked against
  `public/battle` at build. `modulePreloads` adds only the graph the page does not name.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- One source per fact. A page never reads round files directly.
- `battle.ts` swaps must each match exactly once; a changed source fails the build loudly.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- New page: add its twin to `TWINS` (`src/pages/[...twin].md.ts` serves it in every language), then a line in `llmsTxt`.
- New card field on pages: read it from `fighters` here, never from HTML.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- `FACE[id].hue` holds the card's colours (`energy`, `deep`, `panel`, `glint`, `ink`).
- `battleRoster` reads the same 31-card engine as the battle through `scripts/lib/field-engine.mjs`. The synced engine alone holds the previous roster.
