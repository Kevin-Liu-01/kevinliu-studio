# Deploy and the domain swap

Kevin approved the first deploy and the swap on 2026-11-05, and both ran that day:

- GitHub `Kevin-Liu-01/kevinliu-studio` (private); Vercel project `kevinliu-studio` (prj_F68SqUnxzK9bpIQyMMHooFLFY2QV) in
  kl01s-projects, deploying `main` to production.
- Swap step 1's rollback target: `kevin-portfolio-iv0ewmkqn-kl01s-projects.vercel.app` (dpl_vwKrHwfeEe7BtdgXdmGUhcJD6HCd).
- Moving `www.kevinliu.studio` (`POST /v1/projects/kevin-portfolio/domains/www.kevinliu.studio/move`) also moved every
  domain that redirects to it: `kevinliu.studio`, `kevinliu.biz`, `www.kevinliu.biz`, `kevin-liu.tech` and
  `www.kevin-liu.tech`, each still redirecting to www.
- PortfolioMon-Showdown `main` 8822911 merges `claude/own-domain` and rewords its copy; portfoliomon.kevinliu.studio
  now claims its own canonical, sitemap and `llms.txt`.
- Not run: swap step 5 (Kevin's) and step 6.

## Build

- `pnpm build` writes `dist/` and runs `scripts/verify-build.mjs`, which fails the build on a page without one h1, a
  title, a description of 50 to 170 characters, a production canonical (the 404 page is noindex instead), an existing
  share image and loop, parsing JSON-LD or a Markdown twin; on any broken local reference or a link that `<base>`
  would misroute; on location metadata in any image, video or audio file; and on banned names or routes.
- `pnpm check` runs `astro sync`, then `astro-check` (the `.astro` files and `src/`, on `tsconfig.json`'s strictest
  preset), `tsc -p tsconfig.json --noEmit` (`src/`) and `tsc -p tsconfig.scripts.json` (the build scripts and `.mjs`
  modules as checked JavaScript at strict). The project's TypeScript is 7.1.2; `astro check` refuses TypeScript 7, so
  `@astrojs/check`'s own command runs instead, on its own TypeScript 6.0.3 (`.pnpmfile.cjs` makes that its dependency
  in place of its peer). Remove the hook when `@astrojs/check` accepts TypeScript 7. `pnpm build` runs it
  second, after the lint, so Vercel type-checks every deploy.
- `.github/workflows/check.yml` runs `pnpm build` on every pull request and every push to `main`. The
  build is the one gate, so Vercel and CI enforce the same contract: `package.json` `build` lists its steps (the lint
  (`oxlint`, correctness rules, `.oxlintrc.json`), the tests, the lock, the translation source, Astro, the minifier, the release guard and the Release script). It needs no secret
  and deploys nothing.
- `node scripts/smoke.mjs <base-url>` checks a deployed copy: every route answers 200 with a canonical, Markdown
  negotiation works, the text files, share files and redirects answer, and a miss is a 404. Set
  `VERCEL_AUTOMATION_BYPASS_SECRET` to test a protected preview.
- Before a release, on macOS, `PLAYWRIGHT_CORE=<playwright-core with WebKit> pnpm phone-gate <base-url>` on a local serve
  of the build or its preview (never production): the phone's layers (`scripts/memory/layers.mjs`) and the WebContent
  process's memory (`scripts/memory/footprint.mjs`), WebKit as iPhone 15 Pro (docs/performance.md, Memory). It is not
  part of `pnpm build`. A protected preview needs `VERCEL_AUTOMATION_BYPASS_SECRET` (its cookie reaches the service
  worker's own fetches); the OIDC token below sets no cookie, so with it alone, reach the preview through a local proxy
  that adds `x-vercel-trusted-oidc-idp-token` to every request (12-08: `~/k7-rescue/phone-mem-1204/fix/tools/proxy.mjs`).
- `vercel.json` uses one `routes` list, because Vercel runs `rewrites` only after a static file misses, which would
  make `Accept: text/markdown` negotiation unreachable. In order: redirects (trailing slash, `.html`, `/index` and `<page>/index`, the old
  site's `/en` and `/en/<path>` to `/<path>` (`scripts/routes.test.mjs` walks every page's spellings through
  `scripts/lib/route-emulator.mjs`), and its resume and `projects.md` to portfoliomon.kevinliu.studio), headers (no other site may frame a page; the negotiated pages send `Vary: Accept`; each `.md` twin carries
  `Link: <its page>; rel="canonical"`), the Markdown negotiation (`/`, `/cards`, `/about`, the battle and each card: the
  twin is served when `text/markdown` comes before any `text/html` in `Accept` and is not `q=0`;
  `scripts/negotiation.test.mjs` checks the rule without a deployment, and that every language and page list in
  `vercel.json` matches `src/i18n/locales.mjs` and `src/pages`),
  the filesystem, clean URLs (`/x` serves `x.html`), then the 404 page.
- Caching: `_astro/` is immutable, and so is a `fonts/` file asked for with `?v=`; any `/ex/`, `/sound/` or `/battle/` stylesheet or script asked for
  with `?v=` (the content address `src/lib/assets.ts` writes) is immutable too; the `/ex/borders/` and `/ex/fx/` drawings asked for with `?v=` are immutable as well (`scripts/cache-rules.test.mjs`); media under those folders keeps a day
  with a week of stale-while-revalidate; pages revalidate.
- A protected preview: `VERCEL_OIDC_TOKEN="$(vercel project token kevinliu-studio --scope kl01s-projects)" node
  scripts/smoke.mjs <url>`; agent-browser takes the same token as the `x-vercel-trusted-oidc-idp-token` header.
- No environment variables. Web Analytics and Speed Insights need their toggles on in the Vercel project.

## First deploy

1. Create the private GitHub repository `Kevin-Liu-01/kevinliu-studio` and push `main`.
2. Create the Vercel project `kevinliu-studio` in kl01s-projects, connected to that repository. Turn on Web Analytics
   and Speed Insights.
3. Let the push deploy production. It gets only its `*.vercel.app` address, since no domain points at it yet. Run
   `node scripts/smoke.mjs <that address>` and look at `/`, a card, `/battle` and `/about` at 1440 and 390 wide.

## The swap

Today `kevinliu.studio`, `www.kevinliu.studio` and `portfoliomon.kevinliu.studio` all serve the Vercel project
`kevin-portfolio` (repo PortfolioMon-Showdown). DNS is Vercel DNS with a wildcard, so no DNS record changes.

1. Record `kevin-portfolio`'s current production deployment URL for the rollback.
2. Only after the first deploy's smoke test passes: move `www.kevinliu.studio` and `kevinliu.studio` to
   `kevinliu-studio` in one step each (a move, never remove-then-add, so neither name is ever unassigned).
   `www` is primary; the apex redirects to it with a 308. `portfoliomon.kevinliu.studio` stays on `kevin-portfolio`.
3. Run `node scripts/smoke.mjs https://www.kevinliu.studio`.
4. In `~/repos/PortfolioMon-Showdown`, fetch, merge `claude/own-domain` onto the current `origin/main`, reword the
   lines that still place PortfolioMon or the resume on www, and push. `kevin-portfolio` deploys it, which moves that
   site's canonical, sitemap, robots and `llms.txt` to portfoliomon.kevinliu.studio, so the two sites never claim the
   same address.
5. Retire `kevin-portfolio-2-eight.vercel.app` (project `kevin-portfolio-2`, the Personal Website). On 2026-11-04 it
   still served the GPS-tagged curation photos. Deleting a deployment or project cannot be undone, so Kevin does it.
6. In Google Search Console and Bing Webmaster Tools, submit `https://www.kevinliu.studio/sitemap-index.xml`.

After every production release, with Kevin's go: `node scripts/indexnow.mjs --since <the previous release's date> --send` (docs/seo.md, IndexNow).

## Rollback

The service worker (from 2026-12-03, `src/lib/sw.mjs`) and a rollback:

- Promoting a deployment that has the worker (built from S6 or later): its `/sw.js` carries its own build id (the
  hash of its pages), so a returning visitor's browser installs it at the next navigation, it takes over the pages the old worker
  controls at once (skipWaiting; it never claims a page it did not load) and deletes the newer deployment's caches. That first navigation may show the page
  the visitor already had (from the last ten minutes); the second shows the promoted one.
- Promoting a deployment from before the worker (fdbe84c or older): its `/sw.js` is a 404, which leaves a worker
  registered. The worker still fetches every page it serves again behind it, and a page that does not carry its
  register script makes it delete the site's caches and unregister, so a visitor is back on plain HTTP from their
  second navigation. Nothing else is needed.
- To take the worker away while keeping the current code, build with `SW=off` (a Vercel environment variable, then
  redeploy): `/sw.js` becomes the kill switch, which deletes the site's caches and unregisters at the visitor's next
  navigation, and every page unregisters any worker it finds. Removing `SW=off` later ships the worker again.

`node scripts/smoke.mjs <url>` checks that `/sw.js` answers with a stamped worker or the kill switch and is not cached
for long; `verify-build` fails a build whose worker is unstamped, stamped for other pages, or whose pages lack the
register script.

The launch films (`feat/launches-1215`, /launches and the header fit, fast-forwarded onto `main` 2026-12-15 as 5394f0c
and this record) replaced production deployment `kevinliu-studio-ycalhk379-kl01s-projects.vercel.app`
(dpl_HocZz7U7TvJ6yAzXmJ5CFh3k9WFB, main fe4c6b0). To undo it, promote that deployment again (Instant Rollback, or
`vercel promote <url> --scope kl01s-projects`), then revert fe4c6b0..main on `main`.

The card release 12-15 (`release/cards-1215`, the cards pinned at rounds 83887dacc, fast-forwarded onto `main`
2026-12-15 as 12c94ae and this record) replaced production deployment
`kevinliu-studio-cyezg9v5c-kl01s-projects.vercel.app` (dpl_739zY4nEGRCi62an2xrBbiwSboew, main cf57d46). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert
cf57d46..main on `main`.

The search-metadata pass across Kevin's sites (`seo/studio-origin-20261215`, fast-forwarded onto `main` 2026-12-15 as
deployment `kevinliu-studio-8wc2wdcot`, dpl_2ooRHTDcywzyCYn5aaEavMmMXShZ, main fb87414) replaced production deployment
`kevinliu-studio-mp4qymfy2-kl01s-projects.vercel.app` (dpl_DH1K5sN7q9KQXw9k9TcWUJ7bG6ya, main 1e5dab6). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert fb87414
on `main`.

Katagami 2.0 for every face (`fonts/katagami-2-0`, fast-forwarded onto `main` 2026-12-10 as 4916bb3 and this record;
the battle's faces from rounds 42082168) replaced production deployment `kevinliu-studio-opwiytgfj-kl01s-projects.vercel.app`
(dpl_AjetUE3rSjyygp1r9iBeWkbYmvZR, main 74889f0). To undo it, promote that deployment again, then revert 74889f0..main's
two commits on `main`.

The re-made phone tap (r4/sound d294a734) (`sound/phone-tap`, fast-forwarded onto `main` 2026-11-29 as deployment
`kevinliu-studio-9cns3u0vr`, dpl_HbSG5pSuM4wnCjPdp6Hp67Q3pK7s, main c4da5f3) replaced production deployment
`kevinliu-studio-d1h5ckqbk-kl01s-projects.vercel.app` (dpl_EyZW1wioB4yeqXTXCmvVwbPdtz53, main 8b08906). To undo it,
promote that deployment again, then revert 8b08906..c4da5f3 on `main`.

The wall's room theme from the first press (r4/sound f802a40c) (`sound/wall-music`, fast-forwarded onto `main`
2026-11-29 as deployment `kevinliu-studio-d1h5ckqbk`, dpl_EyZW1wioB4yeqXTXCmvVwbPdtz53, main 8b08906) replaced production
deployment `kevinliu-studio-2x93cv085-kl01s-projects.vercel.app` (dpl_27P7SQUyCRwVCqwbuxzp11EhsnJH, main 24493ea). To
undo it, promote that deployment again, then revert 24493ea..8b08906 on `main`.

The trimmed home description (H1) and the 11-29 sound pass (r4/sound 523151c7) (`sound/pass-1129`, fast-forwarded
onto `main` 2026-11-29 as deployment `kevinliu-studio-2x93cv085`, dpl_27P7SQUyCRwVCqwbuxzp11EhsnJH, main 24493ea) replaced production
deployment `kevinliu-studio-40igdzhtl-kl01s-projects.vercel.app` (dpl_EhixG4NiC3vL5HzwQtjTf2n5RZKy, main 982d957). To
undo it, promote that deployment again, then revert 982d957..24493ea on `main`.

The card loading states, the quick lens close (r4/ex 6ff5a40a) and the twins' stats line in Kevin-GT (N1)
(`release/card-loading`, fast-forwarded onto `main` 2026-11-29 as deployment `kevinliu-studio-40igdzhtl`,
dpl_EhixG4NiC3vL5HzwQtjTf2n5RZKy, main 982d957) replaced production deployment
`kevinliu-studio-4q8zi6jss-kl01s-projects.vercel.app` (dpl_DizECkV848H7hnnqGEx4JRdMaFDE, main 73dab9b). To undo it,
promote that deployment again, then revert 73dab9b..982d957 on `main`.

Strictest TypeScript and the scripts' type check (`types/strict`, fast-forwarded onto `main` 2026-11-29 as deployment
`kevinliu-studio-4q8zi6jss`, dpl_DizECkV848H7hnnqGEx4JRdMaFDE, main 73dab9b; the first Vercel build to run `pnpm
check`, 0 errors) replaced production deployment `kevinliu-studio-nrxjas9he-kl01s-projects.vercel.app`
(dpl_GQbCRxYMAYRbzn45C1Lq6KqP7cNh, main a31890b). To undo it, promote that deployment again, then revert
a31890b..73dab9b on `main`.

The layer-only G1 (ground.js from r4/ex 445a6c09: each print canvas its own layer, no bitmap hand-off; `release/g1-layer`,
fast-forwarded onto `main` 2026-11-29 as deployment `kevinliu-studio-nrxjas9he`, dpl_GQbCRxYMAYRbzn45C1Lq6KqP7cNh, main
a31890b) replaced production deployment `kevinliu-studio-n4bx0tr74-kl01s-projects.vercel.app`
(dpl_7b9SSpvX8bpLXQxuRt8QQcGik9iu, main f01dd61). To undo it, promote that deployment again, then revert f01dd61..a31890b
on `main`.

The G1 release (ground.js on its own layers from r4/ex 89ccbf21, and the WebKit pause default removed; `release/g1`,
fast-forwarded onto `main` 2026-11-29 as deployment `kevinliu-studio-n4bx0tr74`, dpl_7b9SSpvX8bpLXQxuRt8QQcGik9iu,
main f01dd61) replaced production deployment `kevinliu-studio-r4t6eilc0-kl01s-projects.vercel.app`
(dpl_BExpw9o2mRPJ5gJP3S4TSgtWwoFE, main 350b88e, Kevin's Katagami 1.8 fonts). To undo it, promote that deployment
again, then revert 350b88e..f01dd61 on `main`.

The WebKit pause default and the arena share image (`arch/entropy`, fast-forwarded onto `main` 2026-11-28 as deployment
`kevinliu-studio-pftl3sr5q`, dpl_DpF5QMDHXkAYfYD2TsQ9pUPoNYz4, main 494f9ed) replaced production deployment
`kevinliu-studio-8seob1qsj-kl01s-projects.vercel.app` (dpl_AnR1JYW4mMzt7BdJx9xNkQ5D7yRv, main 1382d4b). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert
1382d4b..494f9ed on `main`.

The architecture rounds (`arch/entropy`, fast-forwarded onto `main` 2026-11-28 as deployment `kevinliu-studio-8seob1qsj`,
dpl_AnR1JYW4mMzt7BdJx9xNkQ5D7yRv, main 1382d4b) replaced production deployment
`kevinliu-studio-gbr18t7ue-kl01s-projects.vercel.app` (dpl_AQgTXEKtGNL3R8sWVpQNJNoDpPcP, main ba959ef). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert
ba959ef..1382d4b on `main`.

The speed pass (`perf/fast-site`, fast-forwarded onto `main` 2026-11-27 as deployment `kevinliu-studio-5gjhed2mw`,
dpl_2qPJrMXSvEd8tCNh1k8esbgKekLc, main 72fb0f7) replaced production deployment
`kevinliu-studio-me8zccov4-kl01s-projects.vercel.app` (dpl_HmHsh3eHfpaNdT54zBA66bNscSny, main a91bcdf). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert
a91bcdf..72fb0f7 on `main`.

The Claude of Tanks commander mark on /about (`feat/about-logos`, pushed to `main` 2026-11-18 as deployment
`kevinliu-studio-d91k0tbsq`, main 2502d1b) replaced production deployment
`kevinliu-studio-ksfvk7o7x-kl01s-projects.vercel.app` (main c6e5b71). To undo it, promote that deployment again
(Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert 2502d1b on `main`.

The signature loop (`feat/signature-loop`, pushed to `main` 2026-11-18) replaced production deployment
`kevinliu-studio-d9zprutnh-kl01s-projects.vercel.app` (dpl_3Ugda845AHGWg9QaGtMYpHTDUKuR, main 1ede34f). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert the
loop commit on `main`.

The About logo follow-ups (`feat/about-logos`, pushed to `main` 2026-11-18 as deployment `kevinliu-studio-d9zprutnh`,
main 1ede34f: no tiles, the link marks, 𝕏, GT's globe) replaced production deployment
`kevinliu-studio-1szylydqm-kl01s-projects.vercel.app` (main f3987f1). To undo them, promote that deployment again
(Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert 3be4233..1ede34f on `main`.

The animated signature (`feat/animated-favicon`, pushed to `main` 2026-11-18) replaced production deployment
`kevinliu-studio-26q2uftwm-kl01s-projects.vercel.app` (dpl_3TrueVi9Q2qtT88egR3hAC7hqPrX, main 04d370f). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert the
signature commit on `main`.

The About order and logos (`feat/about-logos`, pushed to main 2026-11-18 as deployment `kevinliu-studio-26q2uftwm`,
main 04d370f) replaced production deployment `kevinliu-studio-nd8hh3j7l-kl01s-projects.vercel.app` (main 3ba6ce1). To
undo it, promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then
revert `main` to 3ba6ce1 with a revert commit.

The cards refit and round 6 battle release (`release/next`, promoted 2026-11-13 as deployment
`kevinliu-studio-19km5t6d2`, dpl_HvFKWDdDqUniAovzcmMNh8ve2fPs, main ab60dfb) replaced production deployment
`kevinliu-studio-810jiizk6-kl01s-projects.vercel.app` (dpl_HNgtUJ3tg5yxPCKA4PpX1tznUhoe, main c08f0fe). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert `main`
to c08f0fe with a revert commit.

The translated battle release (`release/next`, promoted 2026-11-11 as deployment `kevinliu-studio-810jiizk6`,
dpl_HNgtUJ3tg5yxPCKA4PpX1tznUhoe, main c08f0fe) replaced production deployment
`kevinliu-studio-qus6l73l6-kl01s-projects.vercel.app` (dpl_4c6GLm19ffiyGVkmPJDUYezUHDLd, main 8888233). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert `main`
to 8888233 with a revert commit.

The audit release (`release/next`, promoted 2026-11-10 as deployment `kevinliu-studio-qus6l73l6`,
dpl_4c6GLm19ffiyGVkmPJDUYezUHDLd, main 8888233) replaced production deployment
`kevinliu-studio-bpspo4ajg-kl01s-projects.vercel.app` (dpl_oa7hzrbwF1xYPd1HUtb4EZRDtLZs, main d3fc558). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert `main`
to d3fc558 with a revert commit.

The eight-language release (`release/next`, promoted 2026-11-09 as deployment `kevinliu-studio-bpspo4ajg`,
dpl_oa7hzrbwF1xYPd1HUtb4EZRDtLZs, main d3fc558) replaced production deployment
`kevinliu-studio-5o2libd3l-kl01s-projects.vercel.app` (dpl_8iyQxnrH6giLx9yrqesqEvjTNV9r, main c6245d9). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then revert `main`
to c6245d9 with a revert commit.

The 11-09 release (`release/next`, promoted 2026-11-09 as deployment `kevinliu-studio-r0tt2e1aa`, main f0feb6b)
replaced production deployment `kevinliu-studio-ai52pppxd-kl01s-projects.vercel.app`
(dpl_HNVucen2Zk6VD8HucYweuTpietdB, main cc54526). To undo it, promote that deployment again (Instant Rollback, or
`vercel promote <url> --scope kl01s-projects`), then revert `main` to cc54526 with a revert commit.

The 11-07 release (`release/11-07`, promoted 2026-11-08) replaced production deployment
`kevinliu-studio-80cvqzld0-kl01s-projects.vercel.app` (dpl_6WT67u9PqnCA8vfu3EzucqQCvTtg, main ae3cc56). To undo it,
promote that deployment again (Instant Rollback, or `vercel promote <url> --scope kl01s-projects`), then reset `main`
to ae3cc56 with a revert commit.

The phone-memory release (`fix/mobile-memory`, 2026-11-07) replaced production deployment
`kevinliu-studio-35wc6c87l-kl01s-projects.vercel.app` (main 0d8fb9d). To undo it, promote that deployment again
(Instant Rollback in the `kevinliu-studio` project, or `vercel promote <url> --scope kl01s-projects`), then revert
the merge on `main`.

Before the domain swap:

1. Move `www.kevinliu.studio` and `kevinliu.studio` back to `kevin-portfolio`.
2. If swap step 4 has run, also roll `kevin-portfolio` back (Instant Rollback) to the deployment recorded in swap
   step 1. Otherwise www would serve pages whose canonical and sitemap point at portfoliomon.
