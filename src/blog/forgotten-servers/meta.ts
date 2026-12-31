import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'What happens if you forget it',
  search: 'Forgotten localhost servers, old meetings and friendships',
  description: 'Seven forgotten servers were running on my laptop. Some things keep going when you forget them, and some stop. They look identical on a Thursday.',
  written: '2026-12',
  topics: ['localhost', 'AI coding agents', 'meetings', 'friendship'],
  cards: [],
  ground: '#c6f24e', ink: '#13240a', accent: '#ff4b2b',
  toy: 'Nine processes on a laptop, each with its port, program and age. Seven are forgotten dev servers. Stopping every node process also stops the page that is open.',
};
