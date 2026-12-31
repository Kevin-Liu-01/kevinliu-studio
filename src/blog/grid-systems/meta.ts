import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Rules that pull',
  search: 'Grid systems, Lego and the rules that pull',
  description: 'Most rules are fences. A grid is a magnet: it gives you good places to land. That makes it more useful than a fence, and harder to notice.',
  written: '2026-12',
  topics: ['grid systems', 'Swiss design', 'creative constraints', 'Lego'],
  cards: [],
  ground: '#d92a20', ink: '#ffffff', accent: '#1a0504',
  toy: 'A poster in red, white and black cut into six big blocks: a circle, a word, lines of text, a quarter circle, a letter and an arch. They jump between columns, modules, a slanted axis and no grid at all.',
};
