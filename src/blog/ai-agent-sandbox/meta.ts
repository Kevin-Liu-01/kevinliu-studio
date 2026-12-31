import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'What I lost when my Mac ran out of memory',
  search: 'AI agent sandboxes: what is left when one closes',
  description: 'I lost every agent session I had open, twice in one day. It made me think about what I’d been keeping only in the conversation.',
  written: '2026-12',
  topics: ['AI agents', 'sandboxes', 'agent memory', 'agent sessions'],
  cards: ['sandbox-arena', 'agent-machines'],
  ground: '#e8b887', ink: '#3a2208', accent: '#ff5a36',
  art: 'A laptop spills speech bubbles as its memory gauge swings past 128 to 237 GB, and a robot in a box holds up a note',
  toy: 'A worker in a cardboard box with three things: files, history and your OK. Whatever is inside when the box is killed is gone for the next worker.',
};
