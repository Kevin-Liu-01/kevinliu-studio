import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Someone broke white',
  search: 'The LinkedIn logo that glows: how it got past white',
  description: 'One logo on LinkedIn was brighter than white, and everything around it went gray. White is an agreement, and so are five stars.',
  written: '2026-12',
  topics: ['HDR images', 'loudness war', 'attention', 'LinkedIn logos'],
  cards: [],
  ground: '#0b0b0f', ink: '#ffffff', accent: '#ffe04a',
  toy: 'The same logo twice on a white page. The second one is brighter than the page until a 9,194-byte color profile is pulled out of its file.',
};
