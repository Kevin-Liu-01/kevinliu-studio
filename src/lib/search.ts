// What a page is called in a search result: its name and what it is, in the words someone who has never heard of it would
// type. English pages only (a translated page keeps "name | Kevin Liu"); the blog's titles are in each post's meta.ts,
// and the home's is Kevin's own line (site.ts HOME_TITLE). Every claim is the card's own (its line on the card page).
import { byCard, fighters } from './cards';
import { NAME } from './site';

const PAGES: Record<string, string> = {
  '/cards': `${NAME}'s ${fighters.length} projects: games, fonts, shaders and AI agents`,
  '/about': `About ${NAME}, design engineer in San Francisco`,
  '/launches': `Launch films and product videos by ${NAME}`,
  '/battle': `Card battle game with ${NAME}'s projects`,
  '/battle/classic': `Classic pixel card battle game, by ${NAME}`,
};
const CARDS: Record<string, string> = byCard({
  'agent-machines': 'Agent Machines: run AI agents on cloud machines',
  'agent-pets': 'Agent Pets: pixel pets for your coding agent',
  ariadne: 'Ariadne: an AI party host that texts your guests',
  ashsong: 'Ashsong: an adventure with a giant otter',
  atlas: 'Atlas: a magazine with live covers',
  aurematica: 'Aurematica: Princeton graduation photos',
  'bday-land': 'bday.land: a birthday card that becomes a 3D island',
  'claude-of-tanks': 'Claude of Tanks: free online tank game in the browser',
  cotfly: 'CoTFly: a simulated fruit fly in 3D',
  'dedalus-terminal': '050525: a retro birthday terminal',
  elo: 'Elo: blind voting to rank ideas as a team',
  emberfold: 'Emberfold: a 3D action game in the browser',
  entropic: 'Entropic: a parody AI lab',
  fieldwork: 'Fieldwork: visual HTML and CSS editor for live sites',
  glyphfield: 'Glyphfield: free brand design studio in the browser',
  hackprinceton: 'HackPrinceton: the hackathon\'s websites',
  jarhead: 'Jarhead: voice assistant that controls your Mac',
  katagami: 'Katagami: free font family in five styles',
  'kevin-wiki': 'Kevin Wiki: a personal wiki AI agents write',
  'local-search': 'Local Search: web search CLI for AI agents',
  loop: 'Loop: keeps AI agent skill files up to date',
  'lootbox-simulator': 'Lootbox Simulator: free loot box opening game',
  mailroom: 'Mailroom: sort Gmail with rules and AI',
  ommc: 'OMMC: online math contest for teams',
  podium: 'Podium: hackathon judging tool',
  powerlifting: 'Princeton Powerlifting club website',
  'princeton-td': 'Princeton TD: browser tower defense game',
  prototemplate: 'Prototemplate: 27 live website designs',
  redline: 'redline: code review that shows whole files',
  relay: 'Relay: a mock team chat for testing AI agents',
  'sandbox-arena': 'Sandbox Arena: cloud code sandbox benchmark',
  sevenfold: 'Sevenfold: AI workspace for research papers',
  shirushi: 'Shirushi: make a name seal (hanko) online',
  'sigil-ui': 'Sigil UI: 350+ components from one markdown file',
  turboslide: 'Turboslide: slides editor for people and AI agents',
}, 'search.ts CARDS');
const missing = fighters.filter((f) => !CARDS[f.id]);
if (missing.length) throw new Error(`search.ts: no search title for ${missing.map((f) => f.id).join(', ')}`);

/** An English page's whole <title>, or undefined; signed where the signature still fits a result (62 characters). */
export function searchTitle(path: string) {
  const t = PAGES[path] ?? CARDS[path.replace(/^\/cards\//, '')];
  return t && !t.includes(NAME) && t.length + NAME.length + 3 <= 62 ? `${t} | ${NAME}` : t;
}
