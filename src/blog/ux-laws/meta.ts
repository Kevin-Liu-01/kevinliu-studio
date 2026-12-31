import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The doubt falls off first',
  search: 'Fitts’s law, Miller’s seven and the doubt that fell off',
  description: 'Someone sent me twenty UX laws. One was on the list twice. What gets lost when an idea is passed along is the part where the author wasn’t sure.',
  written: '2026-12',
  topics: ['UX laws', 'Fitts’s law', 'Miller’s law', 'research'],
  cards: [],
  ground: '#b8f0e0', ink: '#07302a', accent: '#ff6a3d',
  toy: 'Eight circles that get smaller and farther apart. Tap them in order, and they fly into a chart of your own times with the line of Fitts’s law through them.',
};
