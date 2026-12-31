import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The sign grew legs',
  search: 'Keep your first wrong answer: where good ideas come from',
  description: 'I saw a sign walk across a room, for about a second. That second is where a lot of ideas live, and most of us throw it away.',
  written: '2026-12',
  topics: ['design ideas', 'creativity', 'first impressions', 'product design'],
  cards: [],
  ground: '#ffb000', ink: '#1f1300', accent: '#f0321e',
  toy: 'A big white sign on a post that says Please do not tap this sign. Tapped, it grows four legs and walks off the page. Behind it are two people carrying it.',
};
