import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'What the purple is hiding',
  search: 'Why AI-generated websites look alike: what purple hides',
  description: 'A purple gradient marks the spot where somebody didn’t know what to say. How to read a page like an x-ray, and where to dig.',
  written: '2026-12',
  topics: ['AI-generated websites', 'web design', 'landing pages', 'writing'],
  cards: ['claude-of-tanks'],
  ground: '#6d3bf5', ink: '#ffffff', accent: '#d6ff3f',
  toy: 'A landing page made of seven AI defaults, under a slop meter at 100 percent. Each one you fix is replaced by the real product, until the page is a full picture of the game Claude of Tanks with its name and one button.',
};
