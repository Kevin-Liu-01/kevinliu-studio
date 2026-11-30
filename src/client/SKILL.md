---
name: src-client-skill
description: The site's own browser modules in kevinliu-studio (prefetch, analytics, the signature favicon), bundled by scripts/client.mjs into public/js. Read before editing here.
---

# kevinliu-studio / src/client

## Purpose
<!-- agent-docs:fill:purpose -->
Small plain TypeScript modules, the only site-authored scripts besides the inline ones; no framework.

## Mental model & key files
<!-- agent-docs:fill:model -->
- `prefetch.ts`: `<link rel=prefetch>` for in-view links at idle after load.
- `analytics.ts`: Vercel Web Analytics and Speed Insights, production host only, off under DNT or GPC.
- `signature.ts`: the favicon's pen loop (`src/lib/pen.ts`).

## Patterns to follow / invariants
<!-- agent-docs:fill:patterns -->
- Each starts at idle after load; first paint never waits on one. Loaded by content address (`versioned('/js/x.js')`).

## Common tasks → first action
<!-- agent-docs:fill:tasks -->
- A new module: add `x.ts` here, `scripts/client.mjs` picks it up, reference it from `Frame.tsx`.

## Gotchas
<!-- agent-docs:fill:gotchas -->
- `public/js/` is generated and ignored; run `node scripts/client.mjs` (dev and build do) before serving.
