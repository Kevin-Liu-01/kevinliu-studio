import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Done is a forecast',
  search: 'When an AI agent says it’s done, and other forecasts',
  description: '“Done” and “don’t worry” sound like promises and are really predictions. What to say instead, from two doctors and an AI agent.',
  written: '2026-12',
  topics: ['AI agents', 'trust', 'reassurance', 'checkpoints'],
  cards: [],
  ground: '#1f3bff', ink: '#ffffff', accent: '#ffd400',
  toy: 'Four big keys in a ring, Plan, Call a tool, Look and Decide, round a dial that reads 3 of 5. A broken tool sends an agent with no saves back to zero.',
};
