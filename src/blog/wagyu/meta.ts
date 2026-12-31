import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Nobody has a normal wagyu story',
  search: 'Why nobody has a normal wagyu story',
  description: 'Every wagyu story is a strange one. So is everything else you only know from stories: Florida, startups, and countries you have never been to.',
  written: '2026-12',
  topics: ['wagyu', 'selection bias', 'storytelling', 'decision making'],
  cards: [],
  ground: '#5c0f2a', ink: '#ffe9df', accent: '#ff6f7d',
  toy: 'A table of 100 dinner plates, four of them strange: one in a disguise, one eaten by a dog, one with a very long bill and one running away. Told to a friend, only the strange ones are left.',
};
