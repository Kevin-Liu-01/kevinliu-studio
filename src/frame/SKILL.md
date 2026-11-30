---
name: src-frame-skill
description: The document every HTML page of kevinliu-studio renders: Frame.tsx, the SEO head (seo.ts), header, footer, the language key and the inline pre-paint scripts. Read before editing here.
---

# kevinliu-studio / src/frame

## Purpose
<!-- agent-docs:fill:purpose -->
One frame for every page, so no page ships without a canonical, hreflang, share card, the face, the boot scripts or the Machine switch.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `Frame.tsx`: `<html>` to `</html>`; a room page (`room`) sets `<base href="/ex/">` and the card sheets.
- `seo.ts`: `metadata()` (Next Metadata), `HeadLinks` (canonical, hreflang, og:url, twin, llms, author), `jsonLd`, `fit`.
- `inline.ts`: BOOT, MODE_SWITCH, SKIP, RELEASE and the rest, moved verbatim from the old frame.
- `raw.tsx`, `html.tsx`: the rounds' HTML strings as real elements, no wrapper.

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- Addresses print exactly as before: the site root keeps its trailing slash, relative links stay relative (`lastmod.json` dates depend on it).
- Nothing here may need React in the browser; `scripts/static-shell.ts` removes the runtime.

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- A new head tag on every page: add it in `Frame.tsx`, then `pnpm build` and diff a page against the previous `dist/`.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- `viewport.ts` is separate so battle pages, which skip the site CSS, do not import `Frame.tsx` and its sheets.
