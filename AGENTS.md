# kevinliu.studio: agent index

Kevin Liu's site. 35 of his projects as collectible cards, a battle (a 3D arena, its mat, and Classic), and their sound. Astro 7, static.
Read `memory.md` before acting. Append to it only decisions that outlive the session.

## Where things are

| Path | What | Edit? |
| --- | --- | --- |
| `src/pages/` | home (the wall), `/cards` (the index), `/cards/<id>`, `/battle`, `/battle/classic`, `/about`, `/launches`, `/404`, the `.md` twins, `llms*.txt`, `robots.txt`, `sw.js`, `/share/<name>.jpg` | yes |
| `src/blog/`, `src/components/blog/`, `src/views/Blog*.astro` | the blog: a folder a post, each opening on a toy (`docs/blog.md`; English only) | yes |
| `src/lib/cards.ts` | loads the round card code at build through a CommonJS shim (not isolation); `card()`, `fighters`, `whatOf()`, `factLines()`, the battle roster | yes |
| `src/lib/twins.ts` | the Markdown twin of every page; `.md` endpoints, `llms*.txt` and the Machine view print from it | yes |
| `src/lib/site.ts` | name, bio, the public facts about Kevin with their sources, links, the previous site | yes |
| `src/lib/search.ts` | each English page's `<title>`, in the words people search | yes |
| `src/lib/schema.ts`, `src/lib/share.ts` | the JSON-LD graph of every page; the share images built at build time (`docs/seo.md`) | yes |
| `src/lib/battle.ts`, `src/components/BattlePage.astro` | the battle page split into head and body, with its paths pointed here | yes |
| `src/layouts/Base.astro`, `src/components/` | the frame, SEO head, header, footer, Machine view, analytics | yes |
| `src/lib/machine.ts`, `src/styles/machine.css` | the Machine view: each region's machine form, nested in the element it describes (`docs/architecture.md`, Machine view) | yes |
| `vercel.json` | one `routes` list: redirects, headers, Markdown negotiation, files, clean URLs, 404 | yes |
| `src/styles/frame.css` | the header, menus, page changes and scrollbar on every page, the battle included | yes |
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
  `scripts/phone-memory.mjs`; measure before and after on the phone profiles. Before a release `pnpm phone-gate` passes
  on a served build: the layers (`scripts/memory/layers.mjs`) and the WebContent process's footprint (`footprint.mjs`).
- Speed is measured with `scripts/perf/` (`docs/performance.md`, The perf harness): cold loads and INP per press on the
  iPhone and desktop profiles, on the GPU (it refuses SwiftShader), two passes agreeing before any comparison.
- Every page keeps one h1, a canonical, a share image and loop, JSON-LD and a Markdown twin. `pnpm build` fails
  otherwise.
- Languages (docs/i18n.md): English at the root, unchanged; es, fr, de, pt, ja, ko and zh under their codes. A new
  interface string goes in `src/i18n/en/ui.json`, then `pnpm i18n:translate` and `python3 scripts/i18n-fonts.py`.
  After `pnpm sync` changes card words, rerun both steps. Keep product names, receipts and engine keys unchanged.
  Translate move and trait labels in `src/i18n/card-names.json`. Use `cardIn` for the localized print.
  `GT_API_KEY` lives only in the gitignored `.env.local`. The build needs no key and Vercel has none.
- Ask Kevin before creating the GitHub repo, pushing, deploying, touching Vercel domains or DNS, adding a paid service
  or entering a credential. The swap runbook is `docs/deploy.md`.
- Commit as `66856750+Kevin-Liu-01@users.noreply.github.com`, by explicit path, at each milestone.
- No `.md` file under `src/pages/`: Astro publishes it as a page. The routes skill is `src/SKILL.md`. `agent-docs
  scaffold` re-creates `src/pages/SKILL.md` because the kit does not know this; delete it, and `pnpm build` fails until
  you do.

## Commands

- `pnpm sync` and `pnpm sync --check`
- `pnpm i18n:translate` (extract, then GT), `python3 scripts/i18n-fonts.py`, `node scripts/i18n-extract.mjs --check`
- `pnpm test` (`scripts/**/*.test.mjs`; seeded properties on `scripts/lib/prop.mjs`, `PROP_RUNS=10000` for a long run, a failure prints its `PROP_SEED` replay)
- `pnpm check` (`astro-check` at the strictest preset for `.astro` and `src/`, on TypeScript 6 through `.pnpmfile.cjs`; `tsc` 7.1 for `src/` and `tsconfig.scripts.json`; `pnpm build` runs all three beside `astro build`, `scripts/build.mjs`). Read an index or key the code knows is there with `nth`/`entry` (`src/lib/checked.ts`), never `!`
- `pnpm dev`, `pnpm build` (runs the guard; skipped locally when nothing changed since the last green build, `--force` builds anyway), `pnpm preview`
- `node scripts/smoke.mjs <base-url>` and `node scripts/check-seo.mjs <base-url> --external` against a deployment
- `node scripts/blog-art.mjs <folder> [id]` after a blog picture is rendered (docs/blog.md, The picture)
- `node scripts/icons.mjs` after the kl mark changes

## Agent-docs (auto-maintained)

> Machine-derived facts maintained by `agent-docs`; do not hand-edit inside the markers.

<!-- agent-docs:auto:dirmap start -->
| Directory | Skill | Purpose |
|---|---|---|
| `scripts/` | [`scripts/SKILL.md`](scripts/SKILL.md) | Procedure for scripts/ in kevinliu-studio: the round sync, the release guard, the smoke check, the paint capture and the icon builder. Read before editing a script. |
| `scripts/lib/` | [`scripts/lib/SKILL.md`](scripts/lib/SKILL.md) | Shared helpers for kevinliu-studio's scripts: shared checks, build fingerprint and memo, route emulator, site graph, property tests. Read before editing one. |
| `scripts/memory/` | [`scripts/memory/SKILL.md`](scripts/memory/SKILL.md) | Phone memory gates and soaks for kevinliu-studio (pnpm phone-gate). Read before changing a gate or claiming a memory fix. |
| `scripts/perf/` | [`scripts/perf/SKILL.md`](scripts/perf/SKILL.md) | The perf harness for kevinliu-studio: cold loads, repeat visits and INP on phone and desktop profiles. Read before measuring speed. |
| `src/` | [`src/SKILL.md`](src/SKILL.md) | Pages, components, layouts and styles of kevinliu-studio. Home prints the 26-card wall, cards/[id] one card page each, battle and battle/classic wrap the round battle page, plus about, launches (Kevin's launch films from public/launches), 404, the .md twins, llms files and robots. Read before editing here. |
| `src/i18n/` | [`src/i18n/SKILL.md`](src/i18n/SKILL.md) | Languages for kevinliu-studio: English sources, translated locales, the locale table and font subsets. Read before adding a string, language or face. |
| `src/lib/` | [`src/lib/SKILL.md`](src/lib/SKILL.md) | Build-time data for kevinliu-studio. cards.ts loads the rounds' card code in CommonJS sandboxes, twins.ts writes every Markdown twin and llms file, site.ts holds Kevin's facts, battle.ts splits the battle page. Read before editing here. |
<!-- agent-docs:auto:dirmap end -->
