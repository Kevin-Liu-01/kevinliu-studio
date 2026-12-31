import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The grid is a field',
  search: 'Grid systems in design: column, modular and axial grids',
  description: 'Drag the blocks of a poster and watch each grid choose where they land. When to use columns, modules or an axis, and what changes on a phone.',
  written: '2026-09',
  topics: ['grid systems', 'layout', 'Swiss design', 'graphic design', 'CSS Grid'],
  cards: [],
  ground: '#d92a20', ink: '#ffffff', accent: '#1a0504',
  toy: 'A poster in red, white and black cut into six big blocks: a circle, a word, lines of text, a quarter circle, a letter and an arch. They jump between columns, modules, a slanted axis and no grid at all.',
};
