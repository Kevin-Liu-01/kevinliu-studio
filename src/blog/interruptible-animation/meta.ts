import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Click it at the worst moment',
  search: 'Interruptible animation, and people who can’t be',
  description: 'Anything can look good if you let it finish. Stop it in the middle and you find out if it knows where it is, or only knows the route.',
  written: '2026-12',
  topics: ['interruptible animation', 'CSS transitions', 'interaction design', 'planning'],
  cards: [],
  ground: '#ff8fd0', ink: '#3a0624', accent: '#dcff4a',
  toy: 'Three giant switches flipped by one button. When it is pressed again mid-flight, the keyframes switch jumps to the far end, and the transition and reverse switches turn around from where they are.',
};
