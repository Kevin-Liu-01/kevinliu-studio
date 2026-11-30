---
name: src-site-skill
description: Each page kind of kevinliu-studio as data for its route: home (the wall), card, about, the cards index, 404 and battle, each taking a language code. Read before editing here.
---

# kevinliu-studio / src/site

## Purpose
<!-- agent-docs:fill:purpose -->
The bodies, heads and metadata the routes in `src/app/` render through `src/frame/Frame.tsx`.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `home.tsx` `home(code)`: the wall, dock, lens and stage, printed by the rounds' `markup.js`.
- `card.tsx`, `prose.tsx` (about, cards, 404), `battle.tsx` (its own head and body), `sitemap.ts`, `params.ts`, `text.ts`.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- One h1 per page; a 50 to 170 character description; every link through its language (`l.p()`), absolute, because room pages set `<base href="/ex/">`.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- A page change: edit the body here, `pnpm build`, and compare the page with the previous `dist/` (text, JSON-LD, lastmod).

## Gotchas
<!-- agent-docs:fill:gotchas -->
- `battle.tsx` must not import `Frame.tsx`: the battle page carries none of the site CSS (byte budget).
