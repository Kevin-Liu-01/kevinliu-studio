# Search, answers and share cards

Kevin, 2026-11-07: "massively improve my seo and geo and aeo and include more about myself in the llms.txt. also use
og:images in all my links. and make more links!"

## What every page carries

| Part | Where | What |
| --- | --- | --- |
| Title, description, canonical, robots | `src/components/Seo.astro` | A description is one sentence of 50 to 170 characters; the 404 is `noindex` without a canonical. Every page names its eight languages (hreflang); a blog post is in English only and names none. An English page's title says what the page is in the words people search (`src/lib/search.ts`; a post's is `search` in its `meta.ts`). |
| Share card | `Seo.astro`, `src/lib/share.ts` | `og:image` 1200 x 630 JPEG with `og:image:alt`, `twitter:card` `summary_large_image`. Home and the cards use the rounds' `public/og/<id>.jpg` (no share video since 2026-12-03); `/about`, `/cards`, `/battle`, `/battle/classic` and the 404 use `/share/<name>.jpg`, built at build time from the cards' own share images and Katagami Round (satori lays out, sharp rasters). |
| JSON-LD | `src/lib/schema.ts` | One `@graph` per page: `WebSite`, `Person` (Kevin, `@id` `/#kevin`, the same node everywhere, with `worksFor` General Translation since 2026-11-13), the page (`CollectionPage`, `ItemPage`, `ProfilePage`, `WebPage`), its `BreadcrumbList`, and what it is about: the `ItemList` of cards, a card's project (`SoftwareApplication`, `VideoGame`, `WebSite` or `CreativeWork`) with a `SoftwareSourceCode` node when its repository is public, or the battle's `VideoGame`. No ratings, reviews, offers or FAQ markup: the guard fails on them. |
| Blog | `src/blog/posts.ts`, `docs/blog.md` | `og:type` article with its day and tags, a `BlogPosting` in one `Blog` (headline, days, keywords, length, the cards it is about), a share image drawn from its toy, a Markdown twin, `/blog.xml` with every post's words, and a list in `llms.txt`. |
| Answer first | `answerOf()` in `src/lib/cards.ts`, `src/lib/twins.ts` | A card page and its twin open with "<Card> is <its line>". `/about` and its twin open with the bio; `/about` ends with a few questions that have real answers. |
| Markdown twin | `src/lib/twins.ts`, `vercel.json` | Every twin answers `text/markdown` with `Link: <page>; rel="canonical"`, so search engines fold it into its page. Markdown carries no meta tags, so a twin cannot have a share image of its own. |
| Sitemap | `astro.config.mjs`, `scripts/lastmod.mjs` | Every indexable page with `lastmod`: the day what the page prints (its text, JSON-LD and pictures) last changed, from `lastmod.json` (ADR 0003). |

## Links

- Card pages: live site, public source, the battle with that card leading (`teamFor()`), three related cards
  (`relatedOf()`, shared disciplines), previous and next.
- `/blog`: linked from every header. A post links the cards it is about and three posts near it; a card page links the posts about it.
- `/cards`: every card with its year, line, live site and public source.
- Footer: profiles, email, `/cards`, the page's twin and `llms.txt`; the Machine view's footer adds `llms-full.txt` and the sitemap.
- Repositories GitHub answers 404 for without a sign-in are listed in `src/lib/closed-repos.mjs` and never linked: not by the card pages, twins and JSON-LD (`repoOf` in `src/lib/cards.ts`), nor by the pinned commit on the wall's and the battle's card faces (`scripts/sync.mjs` rewrites each `markup.js` `NOLINK` from the same list).

## Facts about Kevin

`FACTS` and `ALSO_KNOWN_AS` in `src/lib/site.ts`, each line with its public source in a comment. They feed the list
at the top of `llms.txt` and `llms-full.txt` (above the first `##`, where the llms.txt convention puts free text; its
`##` sections are link lists, and the guard fails the build otherwise) and the questions on `/about`. Only public sources: this site, his previous
site, his GitHub profile and Kevin-Wiki pages `kb` does not mark private. Strike a line by deleting it: a line's `q` files it under one of the questions on `/about`, so its answer gets
shorter and no other answer moves; a question left with no line stops the build and says so
(`scripts/facts.test.mjs`, in `pnpm test`, checks both).

## Photography

`/photography` is the page for someone who wants to hire Kevin as a photographer. Its graph holds an `ImageGallery` of
the photographs (creator, credit, copyright) and the page is about him. The sitemap lists every photograph on that
page's entry (`astro.config.mjs`). Each photograph links to its full file and has its own address, `#photo-<frame>`.
`/aurematica` and `/photos` redirect there (308). The booking form sends nothing itself: it writes an email in the
visitor's own mail app, or copies the same words, so the site needs no server, key or stored message.

It is a project of its own at an address on this site: `src/layouts/Aurematica.astro` is its whole frame (its icon, its
face, `og:site_name` Aurematica), with no site header, footer, card sheet or Machine view. Its Markdown twin, languages,
JSON-LD and share image work as every page's do.

## IndexNow

Bing's index feeds ChatGPT search, Copilot and DuckDuckGo, and IndexNow tells it (and Yandex) which pages changed, so
they recrawl within hours instead of waiting for their own visit. The key is public by design:
`public/cb6a3653b4728bdc971aba0603513583.txt` serves it, and `scripts/smoke.mjs` checks that it answers.

After a production deploy, list what changed, then send it (an outside action: with Kevin's go):

    node scripts/indexnow.mjs --since <the previous release's date>
    node scripts/indexnow.mjs --since <the previous release's date> --send

It reads the live sitemap's `lastmod` dates, so it runs after the deploy it announces, and a send stops if the key file
is not live. `--all` lists every page (once, after the first deploy with the key). Google does not take IndexNow; for
Google, the sitemap in Search Console is the channel.

## Checking it

1. `pnpm build` (the guard checks share image size and alt, the graph, the twin and the sitemap's `lastmod`).
2. `node scripts/check-seo.mjs <url> --external` against a deployment or a local serve of `dist`.
3. Lighthouse SEO on `/`, `/about` and a card page: 100 on 2026-11-07.
