import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Agents beyond scaffolding',
  search: 'How an AI agent loop works: plan, act, look, decide',
  description: 'Walk an AI agent round its loop, break a tool and see why saves matter. Tool calls, checkpoints, permissions and recovery in plain words.',
  written: '2026-09',
  topics: ['AI agents', 'agent loop', 'tool use', 'checkpoints', 'Claude Code'],
  cards: ['claude-of-tanks'],
  ground: '#1f3bff', ink: '#ffffff', accent: '#ffd400',
  toy: 'Four big keys in a ring, Plan, Call a tool, Look and Decide, round a dial that reads 3 of 5. A broken tool sends an agent with no saves back to zero.',
};
