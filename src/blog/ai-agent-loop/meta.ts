import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Asking an agent what it looked at',
  search: 'AI agents say they’re done. What did they look at?',
  description: 'I published a post that named the wrong fonts, and an agent and I had both called it finished. How that changed what I ask agents.',
  written: '2026-12',
  topics: ['AI agents', 'agent loop', 'verification', 'checkpoints'],
  cards: [],
  ground: '#1f3bff', ink: '#ffffff', accent: '#ffd400',
  art: 'A proud toy robot slams a giant DONE stamp while the web page beside it crumbles and a big magnifier lies unused',
  toy: 'Four big keys in a ring, Plan, Call a tool, Look and Decide, round a dial that reads 3 of 5. A broken tool sends an agent with no saves back to zero.',
};
