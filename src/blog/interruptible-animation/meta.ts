import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'An animation that undid what you did',
  search: 'Interruptible animation: a half-second bug I missed',
  description: 'In my design tool, anything you did during a half-second glide was undone. I missed it because I always watched the glide finish.',
  written: '2026-12',
  topics: ['interruptible animation', 'CSS transitions', 'interaction design', 'Glyphfield'],
  cards: ['glyphfield'],
  ground: '#ff8fd0', ink: '#3a0624', accent: '#dcff4a',
  art: 'A giant glove yanks a startled artboard back along a roller-coaster track, and the shapes drawn on it fly on ahead',
  toy: 'Three giant switches flipped by one button. When it is pressed again mid-flight, the keyframes switch jumps to the far end, and the transition and reverse switches turn around from where they are.',
};
