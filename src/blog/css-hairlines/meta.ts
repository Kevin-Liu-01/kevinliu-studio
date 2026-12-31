import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Who drew that line?',
  search: 'CSS grid lines without double borders: gap or outline',
  description: 'Borders between grid cells double up to 2 pixels. Look at them through a magnifying glass, then fix them with a 1 pixel gap or a shared outline.',
  written: '2026-08',
  topics: ['CSS', 'CSS Grid', 'borders', 'design systems', 'layout'],
  cards: ['prototemplate'],
  ground: '#dfe6ee', ink: '#0d1b2a', accent: '#ff5a36',
  toy: 'Twelve big keys divided by thin lines, under a magnifying glass you can drag. With a border on every key the lines between them are doubled. With a gap or a shared outline each line is 1 pixel.',
};
