import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Half of what you know is in the room',
  search: 'AI agent sandboxes and the kitchen you know by heart',
  description: 'Cook in someone else’s kitchen and you find out how much of your cooking was in the drawers. AI agents work in a strange kitchen every time.',
  written: '2026-12',
  topics: ['AI agents', 'sandboxes', 'agent memory', 'new jobs'],
  cards: ['sandbox-arena', 'agent-machines'],
  ground: '#e8b887', ink: '#3a2208', accent: '#ff5a36',
  toy: 'A worker in a cardboard box with three things: files, history and your OK. Whatever is inside when the box is killed is gone for the next worker.',
};
