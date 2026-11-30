---
name: src-skill
description: Routes, frame, page bodies and styles of kevinliu-studio (Next.js App Router, static export). Home prints the 26-card wall, cards/[id] one card page each, battle and battle/arena wrap the round battle page, plus about, 404, the .md twins, llms files and robots. Read before editing here.
---

# kevinliu-studio / src

## Purpose
<!-- agent-docs:fill:purpose -->
Every public address lives in `app/`. Each HTML route has a `.md` twin and an entry in the sitemap. Every page is a
server component rendered at build; `scripts/static-shell.ts` removes Next's client runtime from the output.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `app/[lang]/(group)/layout.tsx` and `page.tsx`: one root layout per page group, over every language
  (`site/params.ts`, `dynamicParams = false`); `scripts/flatten.mjs` moves English (`/en/**`) to the root.
- `site/*.tsx` hold each page's body, head and metadata and take a language `code` (docs/i18n.md); `frame/Frame.tsx`
  is the document every HTML page renders.
- `site/home.tsx`: the wall, deck, pack, dock, lens and stage, printed by `markup.js`; loads the gallery scripts and the
  sound boot (and, translated, `/<code>/gallery.js` before gallery.js).
- `site/card.tsx`: the card at full size on its own colour, numbers, trait, moves and receipts, prev and next.
- `site/battle.tsx`: the battle page with the mode, its own head and body (no site CSS).
- `app/[lang]/[...twin]/route.ts`: every page's Markdown twin in every language, one handler over `TWINS`
  (`lib/twins.ts`); `llms*.txt`, `robots.txt`, `share/[name]` and the sitemaps are route handlers too.
- `frame/raw.tsx` and `frame/html.tsx` place the rounds' HTML strings as real elements (no wrapper), because the round
  sheets select by parent.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- One h1 per page, set in the content (the header's name is the h1 only on home).
- Every page passes `seo` with a 50 to 170 character description; `verify-build.mjs` enforces it.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- Add a route: a body in `site/` taking `code`, a page group under `app/[lang]/` (layout and page), `twinsOf` in `lib/twins.ts`, its words in `i18n/en/ui.json` (then `pnpm i18n:translate`), a
  share image (`og` or `share`), a `graph(page(...))`, the Accept routes and canonical `Link`s in `vercel.json` (root
  and language patterns), smoke route in `scripts/smoke.mjs`.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- Room pages use `<base href="/ex/">`: an `href="#x"` would leave the page. Write `/path#x`.
- Every link a page writes goes through its language: `l.p('/cards')`, `cardPath(f, code)`. A hard `/battle` sends a
  Spanish visitor to English.
