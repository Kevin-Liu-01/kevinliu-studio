import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The sandbox is the product',
  search: 'AI agent sandbox: what to keep outside the box',
  description: 'Kill the box an AI agent works in and see what comes back. What to keep outside a sandbox: the log, the files, your approvals and the keys.',
  written: '2026-09',
  topics: ['AI agents', 'sandboxes', 'snapshots', 'infrastructure', 'agent security'],
  cards: ['sandbox-arena', 'agent-machines'],
  ground: '#e8b887', ink: '#3a2208', accent: '#ff5a36',
  toy: 'A worker in a cardboard box with three things: files, history and your OK. Whatever is inside when the box is killed is gone for the next worker.',
};
