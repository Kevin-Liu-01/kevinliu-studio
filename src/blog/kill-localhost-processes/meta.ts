import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Seven localhosts later',
  search: 'Find and kill forgotten localhost dev servers on a Mac',
  description: 'Seven dev servers were still running on my laptop. How to find what holds a port, stop only that process, and check that it stopped.',
  written: '2025-12',
  topics: ['localhost', 'dev servers', 'macOS', 'AI coding agents', 'developer tools'],
  cards: [],
  ground: '#c6f24e', ink: '#13240a', accent: '#ff4b2b',
  toy: 'Nine processes on a laptop, each with its port, program and age. Seven are forgotten dev servers. Stopping every node process also stops the page that is open.',
};
