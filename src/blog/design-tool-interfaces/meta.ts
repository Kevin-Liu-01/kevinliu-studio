import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Working geometry',
  search: 'Design tool UI: handles, guides and direct manipulation',
  description: 'Pull the mouth of a face and watch the handles, comb and numbers appear only while you work. Why good design tools show their lines, and when.',
  written: '2026-09',
  topics: ['design tools', 'direct manipulation', 'Bezier curves', 'CAD', 'interface design'],
  cards: [],
  ground: '#2b2b33', ink: '#f4f4f6', accent: '#8ea2ff',
  toy: 'A face with two big eyes and a mouth made of one fat curve. Pull the four points of the mouth and it smiles, sulks or smirks, while the lines of a drawing tool show around it.',
};
