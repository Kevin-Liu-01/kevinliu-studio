# kevinliu.studio: agent index

Kevin Liu's site. 26 of his projects as collectible cards, a Mat and Arena battle, and their sound. Next.js 16 static export, TypeScript, no client runtime
(`docs/architecture.md`).
Read `memory.md` before acting and append to it after every meaningful change.

## Where things are

| Path | What | Edit? |
| --- | --- | --- |
| `src/app/` | the routes: one root layout per page group under `[lang]/(group)/` (home, `/cards`, `/cards/<id>`, `/battle`, `/battle/arena`, `/about`, `/404`), the `.md` twins, `llms*.txt`, `robots.txt`, `/share/<name>.jpg`, the sitemap | yes |
| `src/site/` | each page kind's body and metadata, taking a language code | yes |
| `src/lib/cards.ts` | loads the round card code at build through a CommonJS shim (not isolation); `card()`, `fighters`, `whatOf()`, `factLines()`, the battle roster | yes |
| `src/lib/twins.ts` | the Markdown twin of every page; `.md` endpoints, `llms*.txt` and the Machine view print from it | yes |
| `src/lib/site.ts` | name, bio, the public facts about Kevin with their sources, links, the previous site | yes |
| `src/lib/schema.ts`, `src/lib/share.ts` | the JSON-LD graph of every page; the share images built at build time (`docs/seo.md`) | yes |
| `src/lib/battle.ts`, `src/site/battle.tsx` | the battle page split into head and body, with its paths pointed here | yes |
| `src/frame/` | the frame (`Frame.tsx`), SEO head (`seo.ts`), header, footer, the inline pre-paint scripts | yes |
| `src/client/` | the site's own small browser modules (prefetch, analytics, signature), bundled by `scripts/client.mjs` | yes |
| `scripts/static-shell.ts`, `scripts/flatten.mjs` | after `next build`: remove Next's client runtime from every page (parse5, with a shape guard); move the English tree to the root | yes, carefully |
| `src/lib/machine.ts`, `src/styles/machine.css` | the Machine view: each region's machine form, nested in the element it describes (`docs/architecture.md`, Machine view) | yes |
| `vercel.json` | one `routes` list: redirects, headers, Markdown negotiation, files, clean URLs, 404 | yes |
| `src/styles/site.css` | the site's layer over the card room's `ui.css` | yes |
| `scripts/sync.mjs` | pulls round material by allow-list, patches, scans; writes only when every check passes | yes, carefully |
| `scripts/phone-memory.mjs` | the phone memory patches to round code, applied by the sync or on their own | yes, carefully |
| `scripts/verify-build.mjs` | the release guard after every build | yes |
| `public/ex`, `public/battle`, `public/sound`, `public/og`, `vendor/` | synced round material | **never by hand**: `pnpm sync` |
| `docs/` | architecture, sync, content, sound, battle, deploy, performance, seo | yes |

## Rules

- The design rounds (`~/Documents/ChatGPT/portfolio-design-rounds/2026-10-30`) are the source of the cards, battle and
  sound. Change them there, then `pnpm sync`. A fix to round code that this site needs goes in `TRANSFORMS` in
  `scripts/sync.mjs` as an anchored patch, never as an edit to a synced file. Never write in the rounds folder.
- Pages that print cards set `<base href="/ex/">`. Every link the site writes is absolute.
- Nothing from the franchise the cards are inspired by: no names, marks, fonts, energy icons or trainer sprites. No
  real people's names or photos. General Translation only on the Atlas card. Never request or link the OMMC portal's
  participant routes. The guard and the sync scan fail on these.
- Never ship the ElevenLabs key, takes or receipts. Sound plays only for the visitor's own actions and defaults off
  under reduced motion.
- Nothing pops: a page paints whole, keeps the header still, and names its assets by content address
  (`docs/performance.md`). Record a change that touches first paint with `scripts/paint-capture.mjs` before and after.
- A phone's tab stays under its memory budget (`docs/performance.md`, Memory): one WebGL context a page, canvases only
  on screen, nothing rastered ahead on a touch screen. Fixes to round code for it go in `PHONE` in
  `scripts/phone-memory.mjs`; measure before and after on the phone profiles.
- Every page keeps one h1, a canonical, a share image and loop, JSON-LD and a Markdown twin. `pnpm build` fails
  otherwise.
- Languages (docs/i18n.md): English at the root, unchanged; es, fr, de, pt, ja, ko and zh under their codes. A new
  interface string goes in `src/i18n/en/ui.json`, then `pnpm i18n:translate` and `python3 scripts/i18n-fonts.py`.
  After `pnpm sync` changes card words, run the same two; until then the changed strings print in English. Move,
  trait and product names, receipts and the card faces are never translated. `GT_API_KEY` lives only in the
  gitignored `.env.local`; the build needs no key and Vercel has none.
- Ask Kevin before creating the GitHub repo, pushing, deploying, touching Vercel domains or DNS, adding a paid service
  or entering a credential. The swap runbook is `docs/deploy.md`.
- Commit as `66856750+Kevin-Liu-01@users.noreply.github.com`, by explicit path, at each milestone.
- No client component (`'use client'`) and no page that needs Next's runtime: `scripts/static-shell.ts` removes it,
  and an interaction is a plain module (`src/client/`) or round script. The routes skill is `src/SKILL.md`.

## Commands

- `pnpm sync` and `pnpm sync --check`
- `pnpm i18n:translate` (extract, then GT), `python3 scripts/i18n-fonts.py`, `node scripts/i18n-extract.mjs --check`
- `pnpm test` (the content rules' tests, `scripts/*.test.mjs` and `*.test.ts`)
- `pnpm check` (`tsc --noEmit` at the strictest flags for `src/`, `tsc -p tsconfig.scripts.json` for the scripts; `pnpm build` runs it). Read an index or key the code knows is there with `nth`/`entry` (`src/lib/checked.ts`), never `!`
- `pnpm dev`, `pnpm build` (runs the guard), `pnpm preview` (serves `dist/` on 4321)
- `node scripts/smoke.mjs <base-url>` and `node scripts/check-seo.mjs <base-url> --external` against a deployment
- `node scripts/icons.mjs` after the kl mark changes

## Agent-docs (auto-maintained)

> Machine-derived facts maintained by `agent-docs`; do not hand-edit inside the markers.

<!-- agent-docs:auto:stack start -->
- **Name:** kevinliu-studio
- **Package manager:** pnpm
- **Languages:** typescript
- **Framework:** next
<!-- agent-docs:auto:stack end -->

<!-- agent-docs:auto:commands start -->
- Package scripts detected: 10. Use `package.json` as the exhaustive source.
- `pnpm run dev` - node scripts/client.mjs && next dev
- `pnpm run build` - pnpm lint && pnpm check && pnpm test && node scripts/lock-check.mjs && node scripts/i18n-extract.mjs --check && node scripts/client.mjs && next build && node scripts/flatten.mjs && node scripts/static-shell.ts dist && node scripts/minify-dist.mjs && node scripts/lastmod.mjs && node scripts/verify-build.mjs && node scripts/check-release.mjs dist/index.html
- `pnpm run test` - node --test "scripts/**/*.test.mjs" "scripts/**/*.test.ts"
- `pnpm run check` - tsc --noEmit -p tsconfig.json && tsc -p tsconfig.scripts.json
- `pnpm run lint` - oxlint --deny-warnings src scripts next.config.ts
- Keep this block compact. Put full command catalogs in a generated command index, not in AGENTS.md.
<!-- agent-docs:auto:commands end -->

<!-- agent-docs:auto:dirmap start -->
| Directory | Skill | Purpose |
|---|---|---|
| `scripts/` | [`scripts/SKILL.md`](scripts/SKILL.md) | Procedure for scripts/ in kevinliu-studio: the round sync, the release guard, the smoke check, the paint capture and the icon builder. Read before editing a script. |
| `scripts/lib/` | [`scripts/lib/SKILL.md`](scripts/lib/SKILL.md) | Shared helpers for the kevinliu-studio scripts: the checks the release guard and the deployed checks both make, the protected-preview request headers, and error text. Read before editing here. |
| `scripts/memory/` | [`scripts/memory/SKILL.md`](scripts/memory/SKILL.md) | Phone memory measurement for kevinliu-studio: soak.mjs loads pages on phone profiles and records phys_footprint, summarize.py prints the runs. Read before editing here. |
| `src/client/` | [`src/client/SKILL.md`](src/client/SKILL.md) | The site's own browser modules in kevinliu-studio (prefetch, analytics, the signature favicon), bundled by scripts/client.mjs into public/js. Read before editing here. |
| `src/frame/` | [`src/frame/SKILL.md`](src/frame/SKILL.md) | The document every HTML page of kevinliu-studio renders: Frame.tsx, the SEO head (seo.ts), header, footer, the language key and the inline pre-paint scripts. Read before editing here. |
| `src/i18n/` | [`src/i18n/SKILL.md`](src/i18n/SKILL.md) | Languages of kevinliu-studio: the locale list, English source strings, the GT-translated JSON per language, the faces each language needs, and L() for pages. Read before editing here. |
| `src/lib/` | [`src/lib/SKILL.md`](src/lib/SKILL.md) | Build-time data for kevinliu-studio. cards.ts loads the rounds' card code in CommonJS sandboxes, twins.ts writes every Markdown twin and llms file, site.ts holds Kevin's facts, battle.ts splits the battle page. Read before editing here. |
| `src/site/` | [`src/site/SKILL.md`](src/site/SKILL.md) | Each page kind of kevinliu-studio as data for its route: home (the wall), card, about, the cards index, 404 and battle, each taking a language code. Read before editing here. |
<!-- agent-docs:auto:dirmap end -->

<!-- agent-docs:auto:env start -->
- (none detected)
<!-- agent-docs:auto:env end -->

<!-- agent-docs:auto:repo-graph start -->
- Use Graphify for repo topology, path/explain/affected questions, PR risk, and unfamiliar codebase orientation.
- Use `rg` for exact strings; use Kevin-Wiki `qmd` for people, tools, decisions, and compiled wiki knowledge.
- Use `agent-browser` for browser/UI work; use Playwright only for committed regression tests.
- Runtime memories (Hermes/Hindsight/Honcho) are not project truth until written back to AGENTS.md, SKILL.md, or the wiki.
- Status: `cd ~/repos/Kevin-Wiki && npm run graphify:sidecar -- status --run outputs/graphify/kevinliu-studio`
- Build from this repo: `PROJECT_ROOT="$(pwd)" && cd ~/repos/Kevin-Wiki && npm run graphify:sidecar -- build "$PROJECT_ROOT" --run outputs/graphify/kevinliu-studio --no-viz`
- Query after build: `cd ~/repos/Kevin-Wiki && npm run graphify:sidecar -- query "what should I inspect first?" --run outputs/graphify/kevinliu-studio`
- Never run Graphify installers/hooks or commit generated `graphify-out/` artifacts.
<!-- agent-docs:auto:repo-graph end -->
