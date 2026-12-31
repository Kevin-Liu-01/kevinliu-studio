# The blog

`/blog` and `/blog/<id>`: Kevin's posts, each opening on a toy the reader can break before reading a word. Kevin,
2026-12-30: "add my blog back! optimize everything for seo and metadata and keywords relevant to me. make it super awesome
in my 100x consumer style", with Sam Rose's advice for interactive posts. Later the same day: "i want the whole blog to be
rewritten to be more about niche thoughts and unique observances", like Paul Graham's essays. So a post is an essay.

## A post is a folder

`src/blog/<id>/`:

| File | What |
| --- | --- |
| `post.md` | The words, Markdown, starting with the first paragraph (the title is in `meta.ts`). |
| `meta.ts` | `POST`: title, search title, description, month, topics, cards, colors, and what the toy shows. |
| `Toy.astro` | The toy: a `Frame` with a stage, its controls below it, its own CSS and script. |
| `poster.webp` | The toy's picture on its ground, 960 x 640, shot by `node scripts/blog-posters.mjs <id>`. |

Its page is `src/pages/blog/<id>.astro`, four lines that hand the toy to `src/views/BlogPost.astro`, so a page ships only
its own toy. `src/blog/posts.ts` holds the order and the day each post was published. The index, the twins, the feed
(`/blog.xml`), the sitemap, the JSON-LD, the share images and the llms files all read that list.

## The toy

Sam Rose's rules (x.com/samwho/status/2138314134546440269), as this site keeps them:

- The reader is in charge. Nothing plays by itself, nothing is a slideshow, and the first frame already shows the idea.
- One idea, one obvious thing to grab or press. It should be fun to break, and the broken state should teach.
- Page elements first, moved with CSS or the Web Animations API (`move`, `flip` in `src/blog/kit.ts`). A canvas only for
  what elements cannot draw, painted on input through `canvas()`. No `requestAnimationFrame` loop. No library.
- The stage keeps its shape (`ratio`, `tall`), so nothing on the page moves. Controls sit below the picture. On a
  landscape window the title, the stage and the controls fill the first screen exactly (`blog.css`), so the stage follows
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

- An essay: one odd, true thing Kevin noticed, followed to somewhere the reader did not expect. No how-to, no checklist, no
  code. About 500 to 1,000 words and no headings.
- It starts from a real object or event, and it says where its own idea stops working.
- Plain words, first person, the way he would tell a friend. A joke is a true sentence said plainly.
- Each essay finds its own shape. Before adding one, read the others' openings and last lines, and do something else.
- The toy is one of the essay's examples. Name a control by its own label in bold where pressing it makes the point.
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
