import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'A sign I misread at Startup School',
  search: 'Why I write down my first wrong answer',
  description: 'For about a second I saw a sign walk out of a room by itself. I’ve been trying to keep first answers like that, even when they’re wrong.',
  written: '2026-12',
  topics: ['first impressions', 'design ideas', 'creativity', 'product design'],
  cards: [],
  ground: '#ffb000', ink: '#1f1300', accent: '#f0321e',
  art: 'A big sign reading "Please do not tap this sign" strides off on four sneakered legs as a gloved finger taps after it',
  toy: 'A big white sign on a post that says Please do not tap this sign. Tapped, it grows four legs and walks off the page. Behind it are two people carrying it.',
};
