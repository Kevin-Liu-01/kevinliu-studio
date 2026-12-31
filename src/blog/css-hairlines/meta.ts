import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Who drew that line?',
  search: 'Double borders in CSS, and who drew that line',
  description: 'Two boxes each draw an edge and you get two lines. “We both did it” and “I thought you had it” are the same mistake. Ask what the floor is.',
  written: '2026-12',
  topics: ['CSS borders', 'CSS Grid', 'teamwork', 'ownership'],
  cards: [],
  ground: '#dfe6ee', ink: '#0d1b2a', accent: '#ff5a36',
  toy: 'Twelve big keys divided by thin lines, under a magnifying glass you can drag. With a border on every key the lines between them are doubled. With a gap or a shared outline each line is 1 pixel.',
};
