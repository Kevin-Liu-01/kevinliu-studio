import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'I couldn’t find anything in my bookmarks',
  search: 'What to work on: a wiki that began as an annoyance',
  description: 'I had about 1,500 bookmarks and couldn’t get anything back out of them. The wiki I built came from being annoyed for long enough.',
  written: '2026-12',
  topics: ['what to work on', 'side projects', 'personal wiki', 'first principles'],
  cards: ['kevin-wiki'],
  ground: '#d6c2ff', ink: '#23104a', accent: '#ff7a3d',
  art: 'A weary filing cabinet marked LATER spills bookmarks, and a buried searcher’s flashlight finds a startled orange one',
  toy: 'A brick wall with the words Too much work across it and a wrecking ball. Drive the ball through and the bricks fall away from a short brief. There are five walls: work, cost, plan, glue and risk.',
};
