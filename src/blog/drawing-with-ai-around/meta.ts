import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Imagination cannot be outsourced',
  search: 'Why I still draw when AI can make the picture',
  description: 'Color in one of my college comics by hand, or let the button solve it. What AI helps with, what two studies found, and why I keep drawing.',
  written: '2026-09',
  topics: ['drawing', 'AI and creativity', 'comics', 'art practice', 'taste'],
  cards: [],
  ground: '#ffe9b0', ink: '#2a1c05', accent: '#e5322d',
  toy: 'Five of Kevin’s comic drawings about college life. The big one is pale until you go over it with a brush and bring back its colors. One button finishes it for you.',
};
