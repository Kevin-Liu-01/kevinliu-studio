import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'MCP and skills, after one visit to Anthropic',
  search: 'Is MCP dead? How skills and MCP work together',
  description: 'My timeline said skills had replaced MCP. Then I visited Anthropic and saw engineers using both. Notes from one visit.',
  written: '2026-12',
  topics: ['MCP', 'agent skills', 'AI agents', 'Anthropic'],
  cards: [],
  ground: '#7cc8ff', ink: '#06203a', accent: '#ffe14a',
  art: 'Mourners at a gravestone reading MCP, while a cheerful pump in the coffin below still feeds pipes to the tools above',
  toy: 'A task standing on a stack of four thick layers: agent, skill, tools and protocol. Pull one out and the stack drops, and the task on top fails the way it really would without that layer.',
};
