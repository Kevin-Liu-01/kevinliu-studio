# The blog

`/blog` and `/blog/<id>`: Kevin's posts, each opening on a picture of its story, with a toy among the words. Kevin,
2026-12-30: "add my blog back! optimize everything for seo and metadata and keywords relevant to me. make it super awesome
in my 100x consumer style", with Sam Rose's advice for interactive posts. Later the same day: "i want the whole blog to be
rewritten to be more about niche thoughts and unique observances", like Paul Graham's essays. So a post is an essay, and a humble one ("The words").

## A post is a folder

`src/blog/<id>/`:

| File | What |
| --- | --- |
| `post.md` | The words, Markdown, starting with the first paragraph (the title is in `meta.ts`). `<!-- toy -->`, once, is where the toy stands: after the paragraph that sends the reader to it. |
| `meta.ts` | `POST`: title, search title, description, month, topics, cards, colors, and what the picture and the toy show. |
| `Toy.astro` | The toy: a `Frame` with a stage, its controls below it, its own CSS and script. |
| `art.webp`, `poster.webp`, `tile.webp` | The picture, whole (the opening, the share image) and its middle 3:2 in two sizes (tiles, phones), written by `node scripts/blog-art.mjs`. |

Its page is `src/pages/blog/<id>.astro`, four lines that hand the toy to `src/views/BlogPost.astro`, so a page ships only
its own toy. `src/blog/posts.ts` holds the order and the day each post was published. The index, the twins, the feed
(`/blog.xml`), the sitemap, the JSON-LD, the share images and the llms files all read that list.

## The picture

Kevin, 2026-12-30: "also need new graphics for all". Each post has one 3D scene that tells its story: one huge subject with
a joke in it, a crowd or a place behind it, things falling or running. Rules in the kit's `BRIEF.md`.

- The scenes and the kit are Blender 5.2 scripts in `~/k7-rescue/blog-art` (`kit.py`, `scenes/<id>.py`). They read the
  post's colors from its `meta.ts`. `blender -b --factory-startup -P kit.py -- <id>` renders `out/<id>.png`, 2400 x 1067
  on no ground; then `node scripts/blog-art.mjs ~/k7-rescue/blog-art/out <id>` writes its three files here.
- It has no ground of its own, so the page's color shows through and no edge is seen. It may run off the left, right and
  bottom. The top tenth stays empty: the title stands there, on the page, on a tile and on the share image.
- No company's mark, no person, no words but the ones the story needs.

## The toy

Sam Rose's rules (x.com/samwho/status/2138314134546440269), as this site keeps them:

- The reader is in charge. Nothing plays by itself, nothing is a slideshow, and the first frame already shows the idea.
- One idea, one obvious thing to grab or press. It should be fun to break, and the broken state should teach.
- Page elements first, moved with CSS or the Web Animations API (`move`, `flip` in `src/blog/kit.ts`). A canvas only for
  what elements cannot draw, painted on input through `canvas()`. No `requestAnimationFrame` loop. No library.
- The stage keeps its shape (`ratio`, `tall`), so nothing on the page moves. Controls sit below the picture. The toy
  stands on a band of the post's color, and the stage and its controls fit one window (`blog.css`), so the stage follows
  the window's height: size its text by the stage (`cqw`), never by the window (`vw`).
- A drag holds its pointer and takes the arrow keys (`drag()`); only the handle blocks scrolling (`.grab`).
- Anything endless runs only on screen (`onScreen`) and stands still when the reader asks for less motion (`calm()`).
- Color never carries a meaning alone. Results are printed with `say()`, which a screen reader hears too.
- Draw with `--pg` (ground), `--pi` (ink) and `--pa` (the loud color), flat, big and round. No boxes inside boxes, no
  small print, no shadows, no emoji.
- A `pointerdown` finishes the finite animations of the pressed element and its ancestors (`src/scripts/frame.js`), so a
  control must not sit inside the thing it moves.
- `ui.css` is on every page: do not reuse its class names (`play`, `press`, `well`, `keys`, `wall`, `card`, `seg`, `row`,
  `dock`, `deck`, `pack`) or `--r`, which is a registered length.

## The words

- Kevin, 2026-12-30, on the first set of essays: "need much better copy, writing, and titles, being humble". They had
  handed down verdicts about people in general, with a clever line closing most paragraphs.
- An essay is one thing Kevin saw, made or got wrong, and what it made him wonder. About 350 to 600 words, no headings.
  No how-to, no checklist, no code.
- Humble: say what happened and how large it was, name the mistake, credit the person who worked it out first, and leave
  the open question open. Claims are about this one case, never about "people", "everyone" or "you".
- The title says plainly what the post is about. No riddle, aphorism or joke in a title.
- A paragraph ends when its fact is told. No closing one-liner, and the last line of a post is a concrete detail.
- The toy is one of the post's examples. Name a control by its own label in bold where pressing it helps.
- Read all the posts back to back before adding one. A habit that is invisible in one post shows in eighteen: the same
  opening, the same doubt in the same place, the same way of ending.
- No invented facts about Kevin, his work or numbers. His own words live in his X posts and in Kevin-Wiki; link the post an
  essay grew from. A study is linked where it is mentioned, and one that does not replicate is left out.
- No taglines, em dashes, "not X but Y" turns or marketing words.
- Letters and signs the site's face holds: ASCII and `© · × é – ‘ ’ “ ” • … → −` (`scripts/blog.test.mjs` checks).
- "General Translation" is never named in a post.
- Kevin reads an essay before it is published.

## Being found

`title` is the h1. `search` is the `<title>`: the subject in words a person
types, under 60 characters. `description` is 50 to 160
characters. `topics` become `article:tag`, the feed's categories and the JSON-LD keywords. The address is the subject in
the words people search. A post names the cards it is about, and those card pages link back to it.

## English only

The posts have one edition. `englishOnly` in `src/i18n/locales.mjs` is the one rule: no hreflang, every language's header
links `/blog`, and the language menu on a post leads to that language's home.
