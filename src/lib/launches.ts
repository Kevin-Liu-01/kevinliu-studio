// Kevin's films (2026-12-15: "only do the high quality launches ive done", on this site rather than PortfolioMon), in
// reels (2026-12-24: "many can be grouped together"): a reel plays its films on one screen, its first film leading; the
// films of the reel without a project stand alone. The films added 12-24 are the ones prototemplate.com/motion plays,
// dated by the day they went up there; its knowledge base films stay there. Each film is a 720p-class H.264 web encode
// with a JPEG poster in public/launches/<id>.{mp4,jpg}, metadata stripped, and the small still a reel's list shows
// (<id>.s.webp, scripts/film-stills.mjs); the masters stay off the repository. `card` names the project's card where it
// has one, so the film links to it. `film` names the film's own title in ui.json launches.films when it is not the
// project's name. General Translation's films are Kevin's work for his employer, shown here at his request (rules.mjs
// allows the page).
import { byId } from './cards';
import { entry } from './checked.ts';

export interface Launch {
  id: string;
  project: string;
  card?: string;
  film?: 'hello' | 'globe' | 'trailer' | 'seriesA' | 'videoTranslation' | 'atlas' | 'docs' | 'openSource' | 'everyLanguage'
    | 'helloWorld' | 'blogFigures' | 'builtWithClaude' | 'productFilms' | 'shopifyHydrogen' | 'designingDocs'
    | 'seriesAC' | 'seriesAA' | 'seriesAShort' | 'rewritingDocs' | 'fumaNama' | 'releaseBoard' | 'slash' | 'howItWorks'
    | 'modes' | 'whiteout' | 'night-scouts' | 'ridge' | 'street' | 'dust' | 'first-light' | 'cedar' | 'city' | 'laptop' | 'storm' | 'kite' | 'magazine' | 'scroll'
    | 'euclid' | 'journeyWest' | 'modernHebrew' | 'nishiAmane' | 'tyndale' | 'hunayn';
  /** the launch post's date, else the blog post's, else the master file's (the five of 12-20 say which) */
  date: string;
  width: number;
  height: number;
  /** seconds */
  duration: number;
  /** the public post that carried the film */
  post?: string;
  /** public/launches/<id>.txt: the film's picture, voice and music credits, which its licences ask to travel with it */
  credits?: true;
}
export interface Reel {
  project?: string;
  card?: string;
  /** the reel's own name, a key under ui.json launches; without one it is the project's */
  title?: 'films.seriesA' | 'series.product' | 'series.blog' | 'series.translation';
  films: Launch[];
}

const X = 'https://x.com/kevskgs/status/';
const GT = 'General Translation';

export const REELS: Reel[] = [
  { project: GT, title: 'films.seriesA', films: [
    // cut B is the main one (send/5-video-linkedin/launch-b.mp4; Kevin 12-24, after he had first named C), then the two
    // cuts beside it, the ten seconds X carried and the translation demo of the same week. The address gt-series-a is cut C's
    { id: 'gt-series-a-b', project: GT, film: 'seriesA', date: '2026-11-10', width: 1280, height: 720, duration: 19 },
    { id: 'gt-series-a', project: GT, film: 'seriesAC', date: '2026-11-10', width: 1280, height: 720, duration: 26 },
    { id: 'gt-series-a-a', project: GT, film: 'seriesAA', date: '2026-11-10', width: 1280, height: 720, duration: 21 },
    { id: 'gt-series-a-x', project: GT, film: 'seriesAShort', date: '2026-11-10', width: 1280, height: 720, duration: 10 },
    { id: 'gt-video-translation', project: GT, film: 'videoTranslation', date: '2026-11-10', width: 1280, height: 720, duration: 19, post: `${X}2120209082045108371` },
  ] },
  { project: 'Katagami', card: 'katagami', films: [
    { id: 'katagami-film', project: 'Katagami', card: 'katagami', film: 'scroll', date: '2026-12-29', width: 1280, height: 720, duration: 60 },
    { id: 'katagami-launch', project: 'Katagami', card: 'katagami', date: '2026-11-16', width: 1080, height: 1080, duration: 47, post: `${X}2122405696742609245` },
    { id: 'katagami-hello', project: 'Katagami', card: 'katagami', film: 'hello', date: '2026-11-16', width: 1080, height: 1080, duration: 38, post: `${X}2122405696742609245` },
    { id: 'katagami-globe', project: 'Katagami', card: 'katagami', film: 'globe', date: '2026-11-16', width: 1080, height: 1080, duration: 40, post: `${X}2122405696742609245` },
  ] },
  { project: 'Claude of Tanks', card: 'claude-of-tanks', films: [
    { id: 'claude-of-tanks-street', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'street', date: '2027-01-01', width: 1280, height: 720, duration: 88 },
    { id: 'claude-of-tanks-night-scouts', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'night-scouts', date: '2027-01-01', width: 1280, height: 720, duration: 73 },
    { id: 'claude-of-tanks-ridge', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'ridge', date: '2026-12-31', width: 1280, height: 720, duration: 89 },
    { id: 'claude-of-tanks-dust', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'dust', date: '2026-12-31', width: 1280, height: 720, duration: 64 },
    { id: 'claude-of-tanks-first-light', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'first-light', date: '2026-12-31', width: 1280, height: 720, duration: 73 },
    { id: 'claude-of-tanks-cedar', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'cedar', date: '2026-12-30', width: 1280, height: 720, duration: 95 },
    { id: 'claude-of-tanks-whiteout', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'whiteout', date: '2026-12-30', width: 1280, height: 720, duration: 83 },
    { id: 'claude-of-tanks-modes', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'modes', date: '2026-12-27', width: 1280, height: 720, duration: 60 },
    { id: 'claude-of-tanks-film', project: 'Claude of Tanks', card: 'claude-of-tanks', date: '2026-12-26', width: 1280, height: 720, duration: 60 },
    { id: 'claude-of-tanks-trailer', project: 'Claude of Tanks', card: 'claude-of-tanks', film: 'trailer', date: '2026-10-23', width: 1280, height: 720, duration: 70, post: `${X}2113665940244357475` },
  ] },
  { films: [
    // Kevin's own projects, newest first
    // ~/project-films, 60 fps; never posted, so dated by the day they went on the site
    { id: 'turboslide-film', project: 'Turboslide', card: 'turboslide', date: '2026-12-29', width: 1280, height: 720, duration: 48 },
    { id: 'local-search-storm', project: 'Local Search', card: 'local-search', film: 'storm', date: '2026-12-28', width: 1280, height: 720, duration: 43 },
    { id: 'glyphfield-film', project: 'Glyphfield', card: 'glyphfield', film: 'kite', date: '2026-12-28', width: 1280, height: 720, duration: 44 },
    { id: 'jarhead-film', project: 'Jarhead', card: 'jarhead', film: 'city', date: '2026-12-27', width: 1280, height: 720, duration: 56 },
    { id: 'agent-machines-film', project: 'Agent Machines', card: 'agent-machines', film: 'laptop', date: '2026-12-27', width: 1280, height: 720, duration: 48 },
    { id: 'sandbox-arena-film', project: 'Sandbox Arena', card: 'sandbox-arena', date: '2026-12-27', width: 1280, height: 720, duration: 48 },
    { id: 'shirushi-film', project: 'Shirushi', card: 'shirushi', date: '2026-12-26', width: 1280, height: 720, duration: 68 },
    { id: 'bday-land-film', project: 'bday.land', card: 'bday-land', date: '2026-12-26', width: 1280, height: 720, duration: 66 },
    { id: 'agent-pets-film', project: 'Agent Pets', card: 'agent-pets', date: '2026-12-26', width: 1280, height: 720, duration: 68 },
    { id: 'mailroom-film', project: 'Mailroom', card: 'mailroom', date: '2026-12-26', width: 1280, height: 720, duration: 65 },
    { id: 'byeonhwa-launch', project: 'Byeonhwa', date: '2026-12-16', width: 1280, height: 768, duration: 72, post: `${X}2133292302059921757` },
    { id: 'redline-launch', project: 'redline', card: 'redline', date: '2026-12-15', width: 1280, height: 720, duration: 32, post: `${X}2132928869590335814` },
    { id: 'glyphfield-launch', project: 'Glyphfield', card: 'glyphfield', date: '2026-10-26', width: 1280, height: 720, duration: 56, post: `${X}2114793028141662304` },
    { id: 'local-search-launch', project: 'Local Search', card: 'local-search', date: '2026-10-14', width: 1280, height: 720, duration: 12, post: `${X}2110466508598260182` },
    { id: 'jarhead-launch', project: 'Jarhead', card: 'jarhead', date: '2026-10-09', width: 1280, height: 720, duration: 275, post: `${X}2108625981011628291` },
    { id: 'cotfly-launch', project: 'CoTFly', card: 'cotfly', date: '2026-09-12', width: 1280, height: 738, duration: 95, post: `${X}2098854433035837758` },
    { id: 'agent-machines-launch', project: 'Agent Machines', card: 'agent-machines', date: '2026-09-09', width: 1280, height: 868, duration: 76, post: `${X}2097706595023282384` },
  ] },
  { project: GT, title: 'series.product', films: [
    // ~/gt/hello-world-film round 9, 60 fps like its master; never posted, so dated by the day it went on the site
    { id: 'gt-hello-world', project: GT, film: 'helloWorld', date: '2026-12-24', width: 1280, height: 720, duration: 56 },
    { id: 'gt-atlas-film', project: GT, card: 'atlas', film: 'magazine', date: '2026-12-29', width: 1280, height: 720, duration: 46 },
    // transcreate-film v12, its end card's title; prototemplate.com/transcreate plays a later 1:04 cut. Dated by its file
    { id: 'gt-product-films', project: GT, film: 'productFilms', date: '2026-12-01', width: 1280, height: 720, duration: 74 },
    { id: 'gt-atlas', project: GT, card: 'atlas', film: 'atlas', date: '2026-10-24', width: 1280, height: 856, duration: 47, post: `${X}2113812539566080296` },
    // the Shopify Hydrogen integration's film; no blog post is live, so dated by its file
    { id: 'gt-shopify-hydrogen', project: GT, film: 'shopifyHydrogen', date: '2026-11-18', width: 1280, height: 720, duration: 24 },
    { id: 'gt-release-board', project: GT, film: 'releaseBoard', date: '2026-10-16', width: 1280, height: 720, duration: 16 },
    { id: 'gt-slash', project: GT, film: 'slash', date: '2026-10-08', width: 1280, height: 720, duration: 36, credits: true },
    { id: 'gt-how-it-works', project: GT, film: 'howItWorks', date: '2026-10-07', width: 1280, height: 720, duration: 21 },
    { id: 'gt-docs', project: GT, film: 'docs', date: '2026-09-15', width: 1280, height: 720, duration: 98 },
    { id: 'gt-every-language', project: GT, film: 'everyLanguage', date: '2026-08-10', width: 1280, height: 800, duration: 43 },
    { id: 'gt-open-source', project: GT, film: 'openSource', date: '2026-08-19', width: 1280, height: 720, duration: 8 },
    // General Translation's design work made with Claude (~/gt/claude-reel, 12-08, never posted); dated by its file
    { id: 'gt-built-with-claude', project: GT, film: 'builtWithClaude', date: '2026-12-08', width: 1280, height: 720, duration: 19 },
  ] },
  { project: GT, title: 'series.blog', films: [
    // the blog post's film, dated by the post (generaltranslation.com/blog/designing-docs-for-humans)
    { id: 'gt-designing-docs', project: GT, film: 'designingDocs', date: '2026-09-17', width: 1280, height: 720, duration: 56 },
    { id: 'gt-rewriting-docs', project: GT, film: 'rewritingDocs', date: '2026-10-16', width: 1280, height: 720, duration: 25 },
    { id: 'gt-fuma-nama', project: GT, film: 'fumaNama', date: '2026-10-01', width: 1280, height: 720, duration: 61 },
    // the LinkedIn cut, 0:53, of the 12-18 post (X carried a 0:21 cut, so no post link); dated by that post
    { id: 'gt-blog-figures', project: GT, film: 'blogFigures', date: '2026-12-18', width: 1080, height: 1350, duration: 54 },
  ] },
  { project: GT, title: 'series.translation', films: [
    { id: 'gt-euclid', project: GT, film: 'euclid', date: '2026-10-05', width: 1280, height: 720, duration: 75, credits: true },
    { id: 'gt-journey-west', project: GT, film: 'journeyWest', date: '2026-10-05', width: 1280, height: 720, duration: 73, credits: true },
    { id: 'gt-modern-hebrew', project: GT, film: 'modernHebrew', date: '2026-10-05', width: 1280, height: 720, duration: 70, credits: true },
    { id: 'gt-nishi-amane', project: GT, film: 'nishiAmane', date: '2026-10-16', width: 1280, height: 720, duration: 98, credits: true },
    { id: 'gt-tyndale', project: GT, film: 'tyndale', date: '2026-10-16', width: 1280, height: 720, duration: 100, credits: true },
    { id: 'gt-hunayn', project: GT, film: 'hunayn', date: '2026-10-16', width: 1280, height: 720, duration: 102, credits: true },
  ] },
];

export const LAUNCHES: Launch[] = REELS.flatMap((r) => r.films);

// every card a film names is a card on the site (a renamed card fails the build here, not as a dead link)
for (const x of LAUNCHES) if (x.card) entry(byId, x.card, `launches.ts ${x.id} card`);

export const launchSrc = (x: Launch) => `/launches/${x.id}.mp4`;
export const launchCredits = (x: Launch) => `/launches/${x.id}.txt`;
export const launchStill = (x: Launch) => `/launches/${x.id}.s.webp`;
export const launchPoster = (x: Launch) => `/launches/${x.id}.jpg`;
/** ISO 8601 duration for JSON-LD: PT4M35S */
export const isoDuration = (s: number) => `PT${Math.floor(s / 60) ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`;
/** m:ss as a player prints it */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
