// The blog's feed (RSS 2.0) with every post's words, for readers and for the engines that follow feeds.
import { POSTS, htmlOf } from '../blog/posts';
import { BLOG_LEAD } from '../lib/twins';
import { SITE, NAME } from '../lib/site';
import { esc } from '../lib/machine';
const day = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString();
export const GET = async () => {
  const items = await Promise.all(POSTS.map(async (p) => `<item><title>${esc(p.title)}</title><link>${SITE}${p.path}</link><guid isPermaLink="true">${SITE}${p.path}</guid><pubDate>${day(p.published)}</pubDate><description>${esc(p.description)}</description>${p.topics.map((t) => `<category>${esc(t)}</category>`).join('')}<content:encoded>${esc((await htmlOf(p.id)).join('\n').replace(/(href|src)="\//g, `$1="${SITE}/`))}</content:encoded></item>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>${esc(NAME)}'s blog</title><link>${SITE}/blog</link><description>${esc(BLOG_LEAD)}</description><language>en</language><atom:link href="${SITE}/blog.xml" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>
`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
