import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The four buttons nobody designed',
  search: 'UI state machines and the four buttons nobody designed',
  description: 'Three switches make eight buttons, and you designed four. Bugs live in the rooms nobody ever walked into, and so do some people.',
  written: '2026-12',
  topics: ['state machines', 'UI state', 'software bugs', 'rules'],
  cards: [],
  ground: '#1fc776', ink: '#02260f', accent: '#ff5a3c',
  toy: 'A big Save button in pieces, saying Saving and Saved at once, over three switches. Set to one state, only one switch can be on and the button stays whole.',
};
