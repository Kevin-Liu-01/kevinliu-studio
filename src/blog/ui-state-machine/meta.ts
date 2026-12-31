import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'UI by first principles',
  search: 'UI state machine: stop using isLoading and isError booleans',
  description: 'Break a Save button with three switches, then fail to break it with one state. How to list the states of a UI and the moves between them.',
  written: '2026-09',
  topics: ['state machines', 'UI state', 'React', 'design engineering', 'accessibility'],
  cards: [],
  ground: '#1fc776', ink: '#02260f', accent: '#ff5a3c',
  toy: 'A big Save button in pieces, saying Saving and Saved at once, over three switches. Set to one state, only one switch can be on and the button stays whole.',
};
