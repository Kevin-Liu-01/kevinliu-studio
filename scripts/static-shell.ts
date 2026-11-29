// The pages as plain static documents: Next renders every page as server components, then its export adds the client
// runtime (React DOM and the router, about 174 KB gzip) and an inline copy of the page as RSC data (it doubled the
// wall's HTML). No page here has a client component: every interaction is a plain module (src/client, the rounds'
// scripts), and React's hydration undid what the rounds' parse-time scripts do to the wall (React error 418). So each
// page drops Next's runtime scripts, their preloads and the RSC data, and the RSC payload files go too. Next's CSS
// stays. Parsed and written with parse5 (a real HTML parser), never by text patterns.
//
// The guard: every page must carry Next's runtime in the shape this step knows (at least one runtime chunk and the
// RSC data); a Next upgrade that changes it fails the build here instead of shipping half a runtime.
import fs from 'node:fs';
import path from 'node:path';
import { parse, serialize, type DefaultTreeAdapterMap } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];
type Parent = DefaultTreeAdapterMap['parentNode'];

const CHUNK = /^\/_next\/static\/chunks\/[^?#]+\.js$/;
const attr = (el: Element, name: string) => el.attrs.find((a) => a.name === name)?.value;
const isElement = (n: Node): n is Element => 'tagName' in n;
const textOf = (el: Element) => el.childNodes.map((c) => ('value' in c && c.nodeName === '#text' ? c.value : '')).join('');

export type Kind = 'chunk' | 'preload' | 'data' | 'loader' | 'outlet';
// what one element of Next's runtime is, or null for anything else
export function runtimeKind(el: Element): Kind | null {
  if (el.tagName === 'script') {
    const src = attr(el, 'src');
    if (src !== undefined) return CHUNK.test(src) ? 'chunk' : null;
    const text = textOf(el).trimStart();
    if (text.startsWith('(self.__next_f=self.__next_f||[])') || text.startsWith('self.__next_f.push(')) return 'data';
    if (text.startsWith('(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push(')) return 'loader';
    return null;
  }
  // the outlet Next streams late metadata into: an empty hidden div holding only its Suspense markers
  if (el.tagName === 'div' && el.attrs.length === 1 && el.attrs[0]!.name === 'hidden' && el.childNodes.every((c) => c.nodeName === '#comment')) return 'outlet';
  if (el.tagName === 'link') {
    const rel = attr(el, 'rel'), href = attr(el, 'href') ?? '';
    if ((rel === 'preload' && attr(el, 'as') === 'script') || rel === 'modulepreload') return CHUNK.test(href) ? 'preload' : null;
  }
  return null;
}

// how many elements of Next's runtime a document still holds (the check after the strip)
function countRuntime(parent: Parent): number {
  let n = 0;
  for (const c of parent.childNodes) {
    if (!isElement(c)) continue;
    if (runtimeKind(c)) n++;
    n += countRuntime(c.tagName === 'template' ? c.content : c);
  }
  return n;
}

export interface Stripped { html: string; removed: Record<Kind, number> }

export function strip(html: string, where = 'page'): Stripped {
  const doc = parse(html);
  const removed: Record<Kind, number> = { chunk: 0, preload: 0, data: 0, loader: 0, outlet: 0 };
  const walk = (parent: Parent) => {
    parent.childNodes = parent.childNodes.filter((n) => {
      if (!isElement(n)) return true;
      const kind = runtimeKind(n);
      if (kind) { removed[kind]++; return false; }
      if (n.tagName === 'template') walk(n.content);
      walk(n);
      return true;
    });
  };
  walk(doc);
  if (removed.chunk < 1 || removed.data < 1) throw new Error(`static-shell: ${where} has no Next runtime in the shape this step knows (chunks ${removed.chunk}, RSC data ${removed.data}); a Next upgrade changed its output, so read it again before shipping`);
  const out = serialize(doc);
  if (countRuntime(parse(out)) > 0) throw new Error(`static-shell: ${where} still holds Next's runtime after the strip`);
  return { html: out, removed };
}

const walkFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]));

export function run(dist: string) {
  const files = walkFiles(dist);
  const pages = files.filter((f) => f.endsWith('.html'));
  const html = new Set(pages.map((f) => f.slice(0, -'.html'.length)));
  let total = 0;
  for (const f of pages) {
    const { html: out, removed } = strip(fs.readFileSync(f, 'utf8'), path.relative(dist, f));
    fs.writeFileSync(f, out);
    total += Object.values(removed).reduce((a, b) => a + b, 0);
  }
  // the RSC payloads: a page's own <page>.txt beside its .html, and the __next.* segment files; llms.txt and the
  // IndexNow key have no page beside them and stay
  const payloads = files.filter((f) => f.endsWith('.txt') && (path.basename(f).startsWith('__next.') || html.has(f.slice(0, -'.txt'.length))));
  for (const f of payloads) fs.rmSync(f);
  // the English pages' own payload files kept their language's name when flatten moved the tree (en.txt beside index.html)
  fs.rmSync(path.join(dist, 'en.txt'), { force: true });
  // Next's client chunks no page names any more
  const chunks = path.join(dist, '_next/static/chunks');
  let gone = 0;
  if (fs.existsSync(chunks)) for (const f of walkFiles(chunks)) if (f.endsWith('.js')) { fs.rmSync(f); gone++; }
  console.log(`static-shell: ${pages.length} pages, ${total} runtime elements and ${payloads.length} RSC payloads removed, ${gone} client chunks deleted`);
}

if (import.meta.url === `file://${process.argv[1]}`) run(process.argv[2] ?? 'dist');
