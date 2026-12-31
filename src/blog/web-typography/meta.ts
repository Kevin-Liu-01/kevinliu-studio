import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Nobody thanks a font',
  search: 'Web fonts, layout shift and the room a person takes up',
  description: 'You only notice a font when it’s late. What a stand-in font and a substitute teacher both have to get right, and what people leave behind.',
  written: '2026-12',
  topics: ['web fonts', 'layout shift', 'typography', 'teams'],
  cards: ['katagami'],
  ground: '#f2ece0', ink: '#17120a', accent: '#e02d10',
  toy: 'A headline in a plain font, a Pay button, a Read button and a finger over Read. When the real font arrives the page moves down and the finger is on Pay.',
};
