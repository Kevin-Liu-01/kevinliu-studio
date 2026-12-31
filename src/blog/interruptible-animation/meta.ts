import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Click it at the worst moment',
  search: 'Why CSS animations jump when interrupted, and how to fix it',
  description: 'Mash one button and watch three switches. Keyframes jump, a transition turns around, reverse() plays it backward. When to use each one.',
  written: '2026-09',
  topics: ['CSS animation', 'CSS transitions', 'Web Animations API', 'GSAP', 'interaction design'],
  cards: [],
  ground: '#ff8fd0', ink: '#3a0624', accent: '#dcff4a',
  toy: 'Three giant switches flipped by one button. When it is pressed again mid-flight, the keyframes switch jumps to the far end, and the transition and reverse switches turn around from where they are.',
};
