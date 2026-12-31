import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Drawing the same line twice',
  search: 'Double borders in CSS, and how to draw the line once',
  description: 'A tower defense game that did the same math in several places, and CSS boxes that each draw their own border. The fix was much the same.',
  written: '2026-12',
  topics: ['CSS borders', 'CSS Grid', 'isometric games', 'shared state'],
  cards: ['princeton-td'],
  ground: '#dfe6ee', ink: '#0d1b2a', accent: '#ff5a36',
  art: 'Two angry pencils draw the same orange line side by side on a tower defense board, and a magnifying glass shows that it is double',
  toy: 'Twelve big keys divided by thin lines, under a magnifying glass you can drag. With a border on every key the lines between them are doubled. With a gap or a shared outline each line is 1 pixel.',
};
