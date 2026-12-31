import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Skills sit on protocols',
  search: 'MCP vs skills: what is the difference for AI agents?',
  description: 'MCP lets an AI agent reach a tool. A skill tells it when to use the tool and what done means. Pull a layer out and see what breaks.',
  written: '2026-09',
  topics: ['MCP', 'agent skills', 'AI agents', 'Model Context Protocol', 'AI coding agents'],
  cards: [],
  ground: '#7cc8ff', ink: '#06203a', accent: '#ffe14a',
  toy: 'A task standing on a stack of four thick layers: agent, skill, tools and protocol. Pull one out and the stack drops, and the task on top fails the way it really would without that layer.',
};
