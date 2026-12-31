import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'There is no word for that face',
  search: 'Prompts vs handles: you can’t ask for it by name',
  description: 'Words only reach places that have names, and most of the good ones don’t. Why asking gets everyone the same thing, and what a handle is for.',
  written: '2026-12',
  topics: ['direct manipulation', 'prompting', 'design tools', 'language'],
  cards: [],
  ground: '#2b2b33', ink: '#f4f4f6', accent: '#8ea2ff',
  toy: 'A face with two big eyes and a mouth made of one fat curve. Pull the four points of the mouth and it smiles, sulks or smirks, while the lines of a drawing tool show around it.',
};
