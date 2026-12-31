import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'A LinkedIn logo that was brighter than white',
  search: 'The LinkedIn logo that glows: HDR images explained',
  description: 'A logo started to glow on my laptop and the page around it went gray. What I found out about why, and the part I still can’t explain.',
  written: '2026-12',
  topics: ['HDR images', 'LinkedIn logos', 'ICC profiles', 'loudness war'],
  cards: [],
  ground: '#0b0b0f', ink: '#ffffff', accent: '#ffe04a',
  art: 'TODO the picture of this post, to be described',
  toy: 'The same logo twice on a white page. The second one is brighter than the page until a 9,194-byte color profile is pulled out of its file.',
};
