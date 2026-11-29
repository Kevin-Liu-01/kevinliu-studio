// Markup the rounds print as one HTML string with a single root element (the dock's <nav>, the lens's <div
// class="inspect">) rendered as that element itself, not inside a wrapper: the round sheets select by parent and
// sibling (`.human > :not(.inspect)`), so an extra <div> would change what they match. The root's attributes become
// React props and its inside stays the round's own HTML.
import { createElement } from 'react';

const ATTR = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
const RENAME: Record<string, string> = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', colspan: 'colSpan', rowspan: 'rowSpan', crossorigin: 'crossOrigin', hreflang: 'hrefLang', viewbox: 'viewBox' };
const BOOLEAN = new Set(['hidden', 'disabled', 'inert', 'open', 'checked', 'selected', 'multiple', 'required', 'autofocus']);
const unescape = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// "a:b;--c:d" as React's style object: custom properties keep their names, the rest are camel-cased
export function styleObject(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim(), v = decl.slice(i + 1).trim();
    if (!k) continue;
    out[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  }
  return out;
}

export function propsOf(attrs: string): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const m of attrs.matchAll(ATTR)) {
    const name = m[1]!.toLowerCase();
    const raw = m[2] ?? m[3] ?? m[4];
    const value = raw === undefined ? '' : unescape(raw);
    if (name === 'style') props.style = styleObject(value);
    else if (BOOLEAN.has(name)) props[name] = true;
    else props[RENAME[name] ?? name] = value;
  }
  return props;
}

// split "<tag attrs>inner</tag>" into its parts; throws if the string is not exactly one element
export function splitRoot(html: string) {
  const s = html.trim();
  const open = /^<([a-zA-Z][\w-]*)((?:\s+[^>]*?)?)\s*>/.exec(s);
  if (!open) throw new Error(`raw: no root element in ${s.slice(0, 60)}`);
  const tag = open[1]!;
  const close = `</${tag}>`;
  if (!s.endsWith(close)) throw new Error(`raw: ${tag} is not the only root (it does not close at the end)`);
  return { tag, attrs: open[2] ?? '', inner: s.slice(open[0].length, s.length - close.length) };
}

export function Raw({ html }: { html: string }) {
  const { tag, attrs, inner } = splitRoot(html);
  return createElement(tag, { ...propsOf(attrs), dangerouslySetInnerHTML: { __html: inner } });
}
