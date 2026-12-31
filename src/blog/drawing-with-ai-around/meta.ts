import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'You have never seen a bicycle',
  search: 'Why draw by hand when AI can make the picture',
  description: 'Try to draw a bicycle from memory. The pen stops at the chain. What you lose when a machine makes the picture is the moment you found out.',
  written: '2026-12',
  topics: ['drawing', 'AI and creativity', 'comics', 'attention'],
  cards: [],
  ground: '#ffe9b0', ink: '#2a1c05', accent: '#e5322d',
  toy: 'Five of Kevin’s comic drawings about college life. The big one is pale until you go over it with a brush and bring back its colors. One button finishes it for you.',
};
