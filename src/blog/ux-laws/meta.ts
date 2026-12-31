import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'UX laws are lenses',
  search: 'Fitts’s law test: tap the targets and see your own line',
  description: 'Tap eight targets and see your own times on the line of Fitts’s law. Which UX laws are real, where they break, and what to tell an AI instead.',
  written: '2026-09',
  topics: ['UX laws', 'Fitts’s law', 'interaction design', 'UX research', 'prompting'],
  cards: [],
  ground: '#b8f0e0', ink: '#07302a', accent: '#ff6a3d',
  toy: 'Eight circles that get smaller and farther apart. Tap them in order, and they fly into a chart of your own times with the line of Fitts’s law through them.',
};
