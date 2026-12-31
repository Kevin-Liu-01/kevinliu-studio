import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Being blocked is a signal',
  search: 'Project blocked? Find out why and write a better brief',
  description: 'Knock down the wall that is blocking your project and read the brief behind it. Five reasons work gets stuck, and what to ask for in each case.',
  written: '2026-09',
  topics: ['product discovery', 'project management', 'startups', 'jobs to be done', 'first principles'],
  cards: ['kevin-wiki'],
  ground: '#d6c2ff', ink: '#23104a', accent: '#ff7a3d',
  toy: 'A brick wall with the words Too much work across it and a wrecking ball. Drive the ball through and the bricks fall away from a short brief. There are five walls: work, cost, plan, glue and risk.',
};
