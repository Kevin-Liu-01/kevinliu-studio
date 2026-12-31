import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'I’ve never heard a normal wagyu story',
  search: 'Why the wagyu stories I hear are all strange',
  description: 'I posted a joke about wagyu and then spent a while working out why it might be true. It has to do with how much chicken I’ve eaten.',
  written: '2026-12',
  topics: ['wagyu', 'selection bias', 'availability heuristic', 'storytelling'],
  cards: [],
  ground: '#5c0f2a', ink: '#ffe9df', accent: '#ff6f7d',
  art: 'A steak in a top hat, glasses and a false moustache on a dinner plate, while another steak runs for the table’s edge',
  toy: 'A table of 100 dinner plates, four of them strange: one in a disguise, one eaten by a dog, one with a very long bill and one running away. Told to a friend, only the strange ones are left.',
};
