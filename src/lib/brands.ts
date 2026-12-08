// The marks /about prints beside its paragraph and elsewhere links, by the link's host (Kevin, 2026-11-18: SVG only,
// from thesvg.org where it has one). The files in src/assets/about/ name their source and licence; each is inlined
// into the page, so it paints with the text and ships no file of its own.
import fs from 'node:fs';
import path from 'node:path';
import { inkOnly, isDarkInk } from './ink.mjs';

const svg = (name: string) => fs.readFileSync(path.join(process.cwd(), 'src/assets/about', `${name}.svg`), 'utf8')
  .replace(/<!--[\s\S]*?-->\s*/g, '')
  .replace(/\s(?:role|aria-label)="[^"]*"/g, '')
  .replace(/<svg\b/, '<svg aria-hidden="true" focusable="false"')
  .trim();
// a mark drawn in dark ink alone takes the text's colour (its dark fills become currentColor), so it reads on both themes
const themed = (s: string) => (inkOnly(s) ? s.replace(/\b(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (m, a, v) => (isDarkInk(v) ? `${a}="currentColor"` : m)) : s);
const BRANDS: Record<string, string> = {
  'generaltranslation.com': themed(svg('gt')),
  'www.princeton.edu': themed(svg('princeton')),
  'github.com': themed(svg('github')),
  'www.linkedin.com': themed(svg('linkedin')),
};
export const brandOf = (href: string): string | null => {
  try { return BRANDS[new URL(href).host] ?? null; } catch { return null; }
};
