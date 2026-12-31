import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Type holds up the web',
  search: 'font-display swap vs block, and how to stop layout shift',
  description: 'Deliver a late web font by hand and watch the page jump. How swap, block and a matched fallback with size-adjust behave, and how to set type.',
  written: '2026-09',
  topics: ['web typography', 'font-display', 'layout shift', 'web fonts', 'CSS'],
  cards: ['katagami'],
  ground: '#f2ece0', ink: '#17120a', accent: '#e02d10',
  toy: 'A headline in a plain font, a Pay button, a Read button and a finger over Read. When the real font arrives the page moves down and the finger is on Pay.',
};
