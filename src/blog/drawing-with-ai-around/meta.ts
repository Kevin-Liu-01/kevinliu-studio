import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Why I still draw by hand',
  search: 'Why I still draw by hand when AI can make pictures',
  description: 'I drew a small comic about college over a winter break. A model could do it in seconds, so I tried to work out why I still want to.',
  written: '2026-12',
  topics: ['drawing', 'AI and creativity', 'comics', 'LateMealLife'],
  cards: [],
  ground: '#ffe9b0', ink: '#2a1c05', accent: '#e5322d',
  art: 'An ink bicycle rises off a sketchbook with its chain around both wheels, as a pencil that wrote CHAIN? looks on',
  toy: 'Five of Kevin’s comic drawings about college life. The big one is pale until you go over it with a brush and bring back its colors. One button finishes it for you.',
};
