import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The sign grew legs',
  search: 'How to get design ideas from things you see every day',
  description: 'Tap a sign and it walks away. How I turn a funny thing I saw, two people carrying a sign, into an idea for a product, and how I test it.',
  written: '2026-01',
  topics: ['design ideas', 'playful design', 'interaction design', 'pareidolia', 'product design'],
  cards: [],
  ground: '#ffb000', ink: '#1f1300', accent: '#f0321e',
  toy: 'A big white sign on a post that says Please do not tap this sign. Tapped, it grows four legs and walks off the page. Behind it are two people carrying it.',
};
