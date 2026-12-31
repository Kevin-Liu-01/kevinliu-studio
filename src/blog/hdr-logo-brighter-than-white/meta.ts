import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The logo was brighter than white',
  search: 'Why do some logos look brighter than white on a screen?',
  description: 'Two logos with the same pixels, and one glows. A 9,194-byte HDR color profile inside the JPEG does it. How it works and how to make one.',
  written: '2026-08',
  topics: ['HDR images', 'color profiles', 'JPEG', 'LinkedIn logos', 'web design'],
  cards: [],
  ground: '#0b0b0f', ink: '#ffffff', accent: '#ffe04a',
  toy: 'The same logo twice on a white page. The second one is brighter than the page until a 9,194-byte color profile is pulled out of its file.',
};
