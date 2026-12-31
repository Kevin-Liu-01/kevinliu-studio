import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'My old website had the AI look too',
  search: 'Why AI-generated websites look alike, including mine',
  description: 'I went through my own site with a list of thirty signs that a page was made by AI. It did badly, and I had approved all of it.',
  written: '2026-12',
  topics: ['AI-generated websites', 'web design', 'landing pages', 'writing'],
  cards: ['claude-of-tanks'],
  ground: '#6d3bf5', ink: '#ffffff', accent: '#d6ff3f',
  art: 'A chunky green toy tank smashes through rows of identical cards, one stuck on its gun, and crushes a hollow glossy orb',
  toy: 'A landing page made of seven AI defaults, under a slop meter at 100 percent. Fixing them one by one removes the filler and leaves a full picture of the game Claude of Tanks with its name and one button.',
};
