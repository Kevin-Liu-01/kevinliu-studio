import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The Roman numerals that ran into each other',
  search: 'Letter widths, web fonts and layout shift',
  description: 'I gave my typeface a wider capital I and forgot the characters built from it. The same mistake makes a web page jump when its font loads.',
  written: '2026-12',
  topics: ['web fonts', 'layout shift', 'type design', 'Katagami'],
  cards: ['katagami'],
  ground: '#f2ece0', ink: '#17120a', accent: '#e02d10',
  art: 'Roman numerals with faces run into each other, two of them squeezed over brackets marked 1100 and 1361',
  toy: 'A headline in a plain font, a Pay button, a Read button and a finger over Read. When the real font arrives the page moves down and the finger is on Pay.',
};
