# Moving to Next.js: the plan

Status: not going ahead. Kevin chose to stay on Astro on 2026-12-21, after one page was tried on Next.js. The plan is kept for
the record. The site runs on Astro 7.4 and type checks on TypeScript 7.1.

## What moves

| Now | In Next.js |
| --- | --- |
| 28 files under `src/pages/`, 306 built pages | App Router routes with `generateStaticParams`, English at the root and seven languages under `[lang]` |
| 1,370 lines of `.astro` (6 views, 1 layout, the shared parts) | server components in `.tsx` |
| `src/lib/*.ts` (cards, twins, schema, timeline, battle) | kept as it is; it is plain TypeScript with no Astro in it |
| The `.md` twins, `llms*.txt`, `robots.txt`, `sw.js`, share images | route handlers, static |
| `src/duel/` (three.js, plain modules) | one client component that loads it after the page paints |
| Inline scripts and card markup set as HTML | the same strings through `dangerouslySetInnerHTML`; order and timing need checking one by one |
| `scripts/verify-build.mjs` and the tests that read `dist/` | pointed at the new output folder, then kept as the gate |

## What could go wrong

1. **Speed.** Astro sends a plain page at most 8 KB of script (`scripts/budgets.json`). Next.js sends its React runtime
   with every page. The budget has to be raised or the runtime kept off plain pages, and which of those is acceptable is
   Kevin's call after the first measurement.
2. **TypeScript 7.** `next build` checks types through the old compiler API, which TypeScript 7 does not have. It needs
   `experimental.useTypeScriptCli: true`, which runs the project's own `tsc`
   (https://nextjs.org/docs/app/api-reference/config/next-config-js/useTypeScriptCli).
3. **The first frame.** The home wall's hold, the theme and the Machine view are set by scripts that run while the page is
   being read. React must not redraw what they changed.
4. **Card pages into the stand.** The poster's flight is a browser transition between two documents. Next.js links swap the
   page in place, so those links stay plain `<a>` or the flight is rebuilt.
5. **Routes.** `vercel.json` answers Markdown requests, redirects and clean addresses. Every row needs the same answer.

## Order of work

1. One page (`/about`, one language) beside the Astro build. Measure it with `scripts/perf/` against the live one.
   **Stop here and decide**: this shows the real cost of React on a plain page before anything else moves.
2. The layout, header, footer, languages and the twins. `check-seo` and the twin tests pass on both builds.
3. Cards index, card pages, films, 404.
4. The home wall, then the two battle pages and the duel.
5. The guard, budgets, phone gate and smoke checks pass on the new build; the two builds' pages are compared by address,
   title, structured data and picture. Then Astro is removed, and Kevin decides when to deploy.

Done when every address answers as before, the guard passes, and no page is slower than it is now beyond what step 1 agreed.
