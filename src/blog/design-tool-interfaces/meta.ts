import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'When dragging works better than describing',
  search: 'Prompts and handles: making what you can’t name',
  description: 'I liked a kind of drawing I couldn’t search for, so I made up a name. It made me notice when typing a description stops helping.',
  written: '2026-12',
  topics: ['direct manipulation', 'prompting', 'design tools', 'working geometry'],
  cards: [],
  ground: '#2b2b33', ink: '#f4f4f6', accent: '#8ea2ff',
  art: 'A blue cartoon head whose fat red mouth is being dragged far off its face by a white glove, over tags of style names',
  toy: 'A face with two big eyes and a mouth made of one fat curve. Pull the four points of the mouth and it smiles, sulks or smirks, while the lines of a drawing tool show around it.',
};
