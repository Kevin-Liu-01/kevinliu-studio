// Kevin's launch films, newest first (Kevin, 2026-12-15: "only do the high quality launches ive done", on this site
// rather than PortfolioMon). Each is a 720p-class H.264 web encode with a JPEG poster in public/launches/<id>.{mp4,jpg},
// metadata stripped; the masters stay off the repository. `card` names the project's card where it has one, so the
// film links to it. `film` names the film's own title in ui.json launches.films when it is not the project's name.
// General Translation's films are Kevin's work for his employer, shown here at his request (rules.mjs allows the page).
import { byId } from './cards';
import { entry } from './checked.ts';

export interface Launch {
  id: string;
  project: string;
  card?: string;
  film?: 'hello' | 'globe' | 'trailer' | 'seriesA' | 'videoTranslation' | 'atlas' | 'docs' | 'openSource' | 'everyLanguage'
    | 'blogFigures' | 'builtWithClaude' | 'productFilms' | 'shopifyHydrogen' | 'designingDocs';
  /** the launch post's date, else the blog post's, else the master file's (the five of 12-20 say which) */
  date: string;
  width: number;
  height: number;
  /** seconds */
  duration: number;
  /** the public post that carried the film */
  post?: string;
}

const X = 'https://x.com/kevskgs/status/';
const GT = 'General Translation';

export const LAUNCHES: Launch[] = [
  // the LinkedIn cut, 0:53, of the 12-18 post (X carried a 0:21 cut, so no post link); dated by that post
  { id: 'gt-blog-figures', project: GT, film: 'blogFigures', date: '2026-12-18', width: 1080, height: 1350, duration: 54 },
  { id: 'byeonhwa-launch', project: 'Byeonhwa', date: '2026-12-16', width: 1280, height: 768, duration: 72, post: `${X}2133292302059921757` },
  { id: 'redline-launch', project: 'redline', card: 'redline', date: '2026-12-15', width: 1280, height: 720, duration: 32, post: `${X}2132928869590335814` },
  // General Translation's design work made with Claude (~/gt/claude-reel, 12-08, never posted); dated by its file
  { id: 'gt-built-with-claude', project: GT, film: 'builtWithClaude', date: '2026-12-08', width: 1280, height: 720, duration: 19 },
  // transcreate-film v12, its end card's title; prototemplate.com/transcreate plays a later 1:04 cut. Dated by its file
  { id: 'gt-product-films', project: GT, film: 'productFilms', date: '2026-12-01', width: 1280, height: 720, duration: 74 },
  // the Shopify Hydrogen integration's film; no blog post is live, so dated by its file
  { id: 'gt-shopify-hydrogen', project: GT, film: 'shopifyHydrogen', date: '2026-11-18', width: 1280, height: 720, duration: 24 },
  { id: 'katagami-launch', project: 'Katagami', card: 'katagami', date: '2026-11-16', width: 1080, height: 1080, duration: 47, post: `${X}2122405696742609245` },
  { id: 'katagami-hello', project: 'Katagami', card: 'katagami', film: 'hello', date: '2026-11-16', width: 1080, height: 1080, duration: 38, post: `${X}2122405696742609245` },
  { id: 'katagami-globe', project: 'Katagami', card: 'katagami', film: 'globe', date: '2026-11-16', width: 1080, height: 1080, duration: 40, post: `${X}2122405696742609245` },
  // the C cut, the one General Translation shipped (send/5-video-linkedin/launch-c.mp4, Kevin 12-15)
  { id: 'gt-series-a', project: GT, film: 'seriesA', date: '2026-11-10', width: 1280, height: 720, duration: 26 },
  { id: 'gt-video-translation', project: GT, film: 'videoTranslation', date: '2026-11-10', width: 1280, height: 720, duration: 19, post: `${X}2120209082045108371` },
  { id: 'glyphfield-launch', project: 'Glyphfield', card: 'glyphfield', date: '2026-10-26', width: 1280, height: 720, duration: 56, post: `${X}2114793028141662304` },
  { id: 'gt-atlas', project: GT, card: 'atlas', film: 'atlas', date: '2026-10-24', width: 1280, height: 856, duration: 47, post: `${X}2113812539566080296` },
  { id: 'claude-of-tanks-trailer', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'trailer', date: '2026-10-23', width: 1280, height: 720, duration: 70, post: `${X}2113665940244357475` },
  { id: 'local-search-launch', project: 'Local Search', card: 'local-search', date: '2026-10-14', width: 1280, height: 720, duration: 12, post: `${X}2110466508598260182` },
  { id: 'jarhead-launch', project: 'Jarhead', card: 'jarhead', date: '2026-10-09', width: 1280, height: 720, duration: 275, post: `${X}2108625981011628291` },
  // the blog post's film, dated by the post (generaltranslation.com/blog/designing-docs-for-humans)
  { id: 'gt-designing-docs', project: GT, film: 'designingDocs', date: '2026-09-17', width: 1280, height: 720, duration: 56 },
  { id: 'gt-docs', project: GT, film: 'docs', date: '2026-09-15', width: 1280, height: 720, duration: 98 },
  { id: 'cotfly-launch', project: 'CoTFly', card: 'cotfly', date: '2026-09-12', width: 1280, height: 738, duration: 95, post: `${X}2098854433035837758` },
  { id: 'agent-machines-launch', project: 'Agent Machines', card: 'agent-machines', date: '2026-09-09', width: 1280, height: 868, duration: 76, post: `${X}2097706595023282384` },
  { id: 'gt-open-source', project: GT, film: 'openSource', date: '2026-08-19', width: 1280, height: 720, duration: 8 },
  { id: 'gt-every-language', project: GT, film: 'everyLanguage', date: '2026-08-10', width: 1280, height: 800, duration: 43 },
];

// every card a film names is a card on the site (a renamed card fails the build here, not as a dead link)
for (const x of LAUNCHES) if (x.card) entry(byId, x.card, `launches.ts ${x.id} card`);

export const launchSrc = (x: Launch) => `/launches/${x.id}.mp4`;
export const launchPoster = (x: Launch) => `/launches/${x.id}.jpg`;
/** ISO 8601 duration for JSON-LD: PT4M35S */
export const isoDuration = (s: number) => `PT${Math.floor(s / 60) ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`;
/** m:ss as a player prints it */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
