import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Seven servers I didn’t know were running',
  search: 'Forgotten localhost servers started by AI agents',
  description: 'Coding agents left seven web servers running on my laptop. What I built afterwards, and why stopping things is easiest to plan at the start.',
  written: '2026-12',
  topics: ['localhost', 'AI coding agents', 'dev servers', 'Agent Broom'],
  cards: [],
  ground: '#c6f24e', ink: '#13240a', accent: '#ff4b2b',
  art: 'A sweating laptop grits its teeth under a teetering stack of seven servers, one falling, as small robots walk home',
  toy: 'Nine processes on a laptop, each with its port, program and age. Seven are forgotten dev servers. Stopping every node process also stops the page that is open.',
};
