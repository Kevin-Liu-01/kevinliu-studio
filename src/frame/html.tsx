// HTML the rounds wrote (the battle page's head and body) as React elements, parsed with parse5, so it lands where it
// belongs without a wrapper: a <div> in <head> would be moved into the body by the HTML parser, and the round sheets
// select by parent. Scripts, styles and templates keep their inside as written.
import { createElement, type ReactNode } from 'react';
import { parseFragment, serialize, type DefaultTreeAdapterMap } from 'parse5';
import { propsOf } from './raw';

type Node = DefaultTreeAdapterMap['childNode'];
type Element = DefaultTreeAdapterMap['element'];
type Template = DefaultTreeAdapterMap['template'];

const RAW_INSIDE = new Set(['script', 'style']);
const quote = (v: string) => `"${v.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;

function convert(n: Node, key: number): ReactNode {
  if (n.nodeName === '#text') return 'value' in n ? n.value : null;
  if (n.nodeName === '#comment' || !('tagName' in n)) return null;
  const el = n as Element;
  const props: Record<string, unknown> = { key, ...propsOf(el.attrs.map((a) => `${a.name}=${quote(a.value)}`).join(' ')) };
  if (RAW_INSIDE.has(el.tagName)) {
    const text = el.childNodes.map((c) => ('value' in c ? c.value : '')).join('');
    return createElement(el.tagName, text ? { ...props, dangerouslySetInnerHTML: { __html: text } } : props);
  }
  if (el.tagName === 'template') return createElement('template', { ...props, dangerouslySetInnerHTML: { __html: serialize((el as Template).content) } });
  const kids = el.childNodes.map(convert).filter((c) => c !== null && c !== '');
  return createElement(el.tagName, props, ...(kids.length ? kids : []));
}

// the top level's whitespace between elements is dropped: in <head> it would be text where no text may be
export const toReact = (html: string): ReactNode[] =>
  parseFragment(html).childNodes.map(convert).filter((c) => c !== null && !(typeof c === 'string' && !c.trim()));
