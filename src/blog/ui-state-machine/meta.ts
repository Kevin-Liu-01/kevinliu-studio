import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The combination of settings I forgot',
  search: 'UI state machines: a combination of settings I forgot',
  description: 'A bug in my design tool came from two settings I’d thought about separately and never together. Why a list can be easier than switches.',
  written: '2026-12',
  topics: ['state machines', 'UI state', 'software bugs', 'React'],
  cards: ['glyphfield'],
  ground: '#1fc776', ink: '#02260f', accent: '#ff5a3c',
  art: 'A wide-eyed padlock bursts with switches and keys, its three dials stuck on pause, an empty frame and play',
  toy: 'A big Save button in pieces, saying Saving and Saved at once, over three switches. Set to one state, only one switch can be on and the button stays whole.',
};
