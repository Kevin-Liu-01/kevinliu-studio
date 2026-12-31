import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Where a few UX laws came from',
  search: 'UX laws and where they come from: Miller, Fitts',
  description: 'Someone sent me twenty UX laws, with one of them on the list twice. I looked up where they came from, and tried one on my own hand.',
  written: '2026-12',
  topics: ['UX laws', 'Fitts’s law', 'Miller’s law', 'Parkinson’s law'],
  cards: [],
  ground: '#b8f0e0', ink: '#07302a', accent: '#ff6a3d',
  art: 'A giant angry 7, cracked in half, chases a stone tablet marked Miller 1956 past twin tablets 16 and 17, both by Postel',
  toy: 'Eight circles that get smaller and farther apart. Tap them in order, and they fly into a chart of your own times with the line of Fitts’s law through them.',
};
