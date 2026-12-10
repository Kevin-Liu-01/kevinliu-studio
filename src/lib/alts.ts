// What each card's art shows, in plain words: the alt text of the card's print (its poster, src/lib/cards.ts card()) and
// of its share image (/og/<id>.jpg). Kevin, 2026-12-10: "be sure to have awesome alts for all too". Each one names the
// hero subject and the product's own UI or mark it is built from, in one or two plain sentences under 200 characters,
// with no colon, semicolon or dash, and names left as the product writes them (scripts/alts.test.mjs). Written from
// each face at 333 css px; a card whose art is redrawn gets its alt rewritten with it, and src/i18n/source.mjs sends
// the change to translation (content.json cards.<id>.alt). Agent Pets' companions are never named (r4/ex EX.md 14).
export const ALTS: Record<string, string> = {
  'claude-of-tanks': 'The Claude of Tanks card shows a Merkava 4B tank firing its gun to the right, with an M1E3 Abrams and a T-90M rolling in behind it.',
  katagami: 'The Katagami card shows a giant lowercase a in Katagami Sans with its outline points in blue, ringed by letters from the other Katagami styles and its Korean and Chinese faces.',
  glyphfield: 'The Glyphfield card shows its holographic G and bolt as a solid object in Design Lab selection handles, at the mouth of a tunnel of its own shader tiles and artboards.',
  jarhead: 'The Jarhead card shows Jarhead, a dithered blue blob with two dot eyes, beside two smaller Jarheads, his Listening panel, his timers and a cursor clicking Save.',
  turboslide: "The Turboslide card shows the Northwind deck's title slide flying out of a corridor of its own slides, held in blue selection handles while other authors drag its halftone earth.",
  'sandbox-arena': "The Sandbox Arena card shows three race cars in gold, red and white crossing a checkered finish, each with a sandbox provider's mark on its number board.",
  loop: 'The Loop card shows its orange gear loop mark rolling toward the viewer down a road of skill versions, with diff cards and a daily run calendar flying past.',
  'agent-pets': 'The Agent Pets card shows a large pixel art tabby cat pouncing over a picket fence, with four pixel companions leaping out at its sides and hearts above.',
  'agent-machines': 'The Agent Machines card shows a black gear engine with the pixel ring mark at its core, wired to a fleet of dark cloud machine terminals flying out around it.',
  prototemplate: "The Prototemplate card shows its hash mark with a rainbow core standing over a black hole, the lab's dot fields and glyph rain spiraling into it.",
  mailroom: 'The Mailroom card shows the sorter tower sending magenta letters along a belt into crates for Work, Receipts, Promos, Social and Trash.',
  'local-search': 'The Local Search card shows the /LS box wired to four search engine tiles, Google, Bing, Brave and DuckDuckGo, beside a terminal running lsearch search.',
  'bday-land': 'The bday.land card shows a pink birthday friend in a party hat flying over the birthday island, with a three candle cake, photos and more drawn friends around it.',
  powerlifting: "The Princeton Powerlifting card shows the club's tiger roaring in front of two loaded barbells crossed in an X, with red, blue and yellow plates and chalk flying.",
  cotfly: 'The CoTFly card shows a red eyed fruit fly riding a Claude of Tanks tank, with more flies riding the tanks beside and behind it.',
  'princeton-td': 'The Princeton TD card shows a red dragon flying over the Nassau Hall map while the towers around the path strike it with blue chain lightning.',
  'kevin-wiki': 'The Kevin Wiki card shows its knowledge graph as a grey moon of a page with green links, a swarm of orange and teal page spheres rushing past and a page sheet at the left.',
  atlas: 'The Atlas card shows four magazine issues fanned like a hand of cards, the orange Fumadocs cover with its moon in front and a wireframe globe beside them.',
  'sigil-ui': 'The Sigil UI card shows its four quadrant mark split open by white light, with its real components, calendars, charts and buttons, bursting out around it.',
  ariadne: "The Ariadne card shows Ariadne's dark labyrinth disc at the heart of a white maze, its lilac thread winding out past gems to a phone showing a check in reply.",
  'dedalus-terminal': 'The 050525 card shows a CRT terminal with birthday commands on its screen, the digits 050525 flying out of the glass as glowing pixel blocks.',
  sevenfold: 'The Sevenfold card shows three panels, a fan of papers, an annotated PDF and ranked search results, with the four colored discs of its mark bursting out.',
  ommc: 'The OMMC card shows the red OMMC cube tumbling in front of a burst of white contest problem sheets, with small copies of the cube flying out with them.',
  elo: 'The Elo card shows a solid and a hollow white plate rising between two blind ballot cards, under a winner chip that reads Orbit 1046.',
  relay: 'The Relay card shows the plum Relay mark facing forward inside a ring of its own tiles, each one turning as it is handed on around the mark.',
  podium: 'The Podium card shows a gold trophy on a three step podium marked 1st, 2nd and 3rd, with judge routes arcing out to numbered team chips.',
};
