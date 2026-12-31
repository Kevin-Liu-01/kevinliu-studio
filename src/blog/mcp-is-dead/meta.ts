import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Thirty people in a park',
  search: 'Is MCP dead? Thirty people in a park said so',
  description: 'When people say a technology is dead, they often mean that knowing about it stopped being an advantage. How to tell a death from plumbing.',
  written: '2026-12',
  topics: ['MCP', 'agent skills', 'AI agents', 'technology trends'],
  cards: [],
  ground: '#7cc8ff', ink: '#06203a', accent: '#ffe14a',
  toy: 'A task standing on a stack of four thick layers: agent, skill, tools and protocol. Pull one out and the stack drops, and the task on top fails the way it really would without that layer.',
};
