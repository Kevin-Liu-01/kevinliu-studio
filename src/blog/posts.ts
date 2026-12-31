// The blog's posts, newest first: one list that the index, the pages, the twins, the feed, the sitemap, the JSON-LD and
// the share images read. A post is a folder, src/blog/<id>/: post.md (the words), meta.ts (POST, below), Toy.astro (its
// toy, which stands in the words at the TOY mark) and its picture, art.webp, poster.webp and tile.webp (scripts/blog-art.mjs).
// docs/blog.md is the guide.
import { byCard } from '../lib/cards';
import { entry } from '../lib/checked.ts';

export interface Post {
  id: string; // the address, /blog/<id>, in the words people search for
  title: string; // the h1
  search: string; // the <title>: the subject in the words people search, under 60 characters
  description: string; // 50 to 160 characters, what a result shows under it
  written: string; // the month it was first written, YYYY-MM
  topics: string[]; // the subjects, as article:tag and keywords
  cards: string[]; // the cards it is about
  ground: string; // the post's color, under the toy in both themes
  ink: string; // the words on it: 4.5:1 or more against the ground
  accent: string; // the toy's one loud color
  art: string; // what the picture shows (its alt, the twin's line)
  toy: string; // what the toy shows, for a reader who cannot see it (the twin's line)
}

const MODULES = import.meta.glob<{ POST: Omit<Post, 'id'> }>('./*/meta.ts', { eager: true });
const TEXT = import.meta.glob<string>('./*/post.md', { eager: true, query: '?raw', import: 'default' });
const HTML = import.meta.glob<{ compiledContent: () => Promise<string> }>('./*/post.md', { eager: true });

// the day the blog opened; a post added later names its own day here
export const OPENED = '2026-12-30';
const PUBLISHED: Record<string, string> = {};

// the order of the index
const ORDER = [
  'the-sign-grew-legs', 'wagyu', 'forgotten-servers', 'ai-website-look', 'design-tool-interfaces', 'mcp-is-dead',
  'drawing-with-ai-around', 'ordered-dithering', 'web-typography', 'ai-agent-loop', 'hdr-logo-brighter-than-white', 'interruptible-animation',
  'ux-laws', 'ui-state-machine', 'ai-agent-sandbox', 'grid-systems', 'css-hairlines', 'blocked-projects',
];
const idOf = (p: string) => p.split('/')[1] ?? '';
const found = Object.keys(MODULES).map(idOf);
for (const id of found) if (!ORDER.includes(id)) throw new Error(`blog: ${id} is not in ORDER (src/blog/posts.ts)`);

export type Full = Post & { path: string; published: string; words: number; minutes: number; md: string; share: string };
const count = (md: string) => (md.replace(/```[\s\S]*?```/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/\]\([^)]*\)/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).length;

export const POSTS: Full[] = ORDER.filter((id) => found.includes(id)).map((id) => {
  const post = MODULES[`./${id}/meta.ts`]?.POST, md = TEXT[`./${id}/post.md`];
  if (!post || !md) throw new Error(`blog: ${id} needs meta.ts and post.md`);
  byCard(Object.fromEntries(post.cards.map((c) => [c, true])), `blog ${id} cards`);
  const words = count(md);
  return { ...post, id, md: md.trim(), path: `/blog/${id}`, published: PUBLISHED[id] ?? OPENED, words, minutes: Math.max(1, Math.round(words / 230)), share: `blog-${id}` };
});
export const postOf = (id: string) => { const p = POSTS.find((x) => x.id === id); if (!p) throw new Error(`blog: no post ${id}`); return p; };
export const postsAbout = (card: string) => POSTS.filter((p) => p.cards.includes(card));
const POSTERS = import.meta.glob<string>('./*/poster.webp', { eager: true, query: '?url', import: 'default' });
const ARTS = import.meta.glob<string>('./*/art.webp', { eager: true, query: '?url', import: 'default' });
/** Its picture's middle, 1200 x 800 on no ground: the tile's and the phone's. */
export const posterOf = (id: string) => entry(POSTERS, `./${id}/poster.webp`, 'blog poster');
const TILES = import.meta.glob<string>('./*/tile.webp', { eager: true, query: '?url', import: 'default' });
/** Its middle in both sizes, for a srcset. */
export const tileSet = (id: string) => `${entry(TILES, `./${id}/tile.webp`, 'blog tile')} 640w, ${posterOf(id)} 1200w`;
/** Its picture whole, 2400 x 1067 on no ground. */
export const artOf = (id: string) => entry(ARTS, `./${id}/art.webp`, 'blog art');
/** Where the toy stands in post.md. */
export const TOY = '<!-- toy -->';
/** The post's words as HTML, before its toy and after it. */
export const htmlOf = async (id: string) => {
  const html = await HTML[`./${id}/post.md`]?.compiledContent();
  if (!html) throw new Error(`blog: ${id}/post.md compiled to nothing`);
  // a wide table scrolls in its own box, never the page
  const [before = '', after, ...more] = html.replace(/<table>/g, '<div class="wide" tabindex="0" role="group"><table>').replace(/<\/table>/g, '</table></div>').split(TOY);
  if (after === undefined || more.length) throw new Error(`blog: ${id}/post.md marks its toy's place once, with ${TOY}`);
  return [before.trim(), after.trim()] as const;
};
/** The posts to read next: the ones that share the most subjects and cards, then the ones that follow it in the index. */
export const nextOf = (p: Post, n = 3) => {
  const near = (q: Post) => q.topics.filter((t) => p.topics.includes(t)).length * 2 + q.cards.filter((c) => p.cards.includes(c)).length;
  const at = POSTS.findIndex((q) => q.id === p.id), after = [...POSTS.slice(at + 1), ...POSTS.slice(0, at)];
  return after.map((q, i) => ({ q, s: near(q) * 100 - i })).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.q);
};
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const monthOf = (written: string) => MONTH.format(new Date(`${written}-01T00:00:00Z`));
