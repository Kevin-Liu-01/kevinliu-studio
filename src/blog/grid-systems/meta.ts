import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Drawing the grid before the poster',
  search: 'Grid systems: why to draw the grid before the poster',
  description: 'I used to arrange things by eye and switch the grid on to check. A fifteen-second reel, watched frame by frame, showed me the other order.',
  written: '2026-12',
  topics: ['grid systems', 'Swiss design', 'layout', 'Lego'],
  cards: [],
  ground: '#d92a20', ink: '#ffffff', accent: '#1a0504',
  art: 'A tilted white tray with a black grid holds poster blocks, and a black circle with eyes clings to its edge, missing its spot',
  toy: 'A poster in red, white and black cut into six big blocks: a circle, a word, lines of text, a quarter circle, a letter and an arch. They jump between columns, modules, a slanted axis and no grid at all.',
};
