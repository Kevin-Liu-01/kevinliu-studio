import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Annoyance is a better guide',
  search: 'What to work on: annoyance beats curiosity',
  description: 'Curiosity gives you a field, and annoyance gives you an address. What 1,500 bookmarks I couldn’t search taught me about what to build.',
  written: '2026-12',
  topics: ['what to work on', 'startup ideas', 'first principles', 'side projects'],
  cards: ['kevin-wiki'],
  ground: '#d6c2ff', ink: '#23104a', accent: '#ff7a3d',
  toy: 'A brick wall with the words Too much work across it and a wrecking ball. Drive the ball through and the bricks fall away from a short brief. There are five walls: work, cost, plan, glue and risk.',
};
