// Aurematica, Kevin's photographs, at /photography (Kevin, 2026-12-24: "in the style of a museum magazine", "actually
// work as a photographer's contact", moved here from aurematica.vercel.app). 93 photographs in six rooms. The files are
// public/photography/<frame>-{900,1600}.avif and -2560.webp, the number their long edge (scripts/photo-encode.mjs); a frame is the
// camera's own number, and no file, caption or alt names a person. Every one was taken on a Canon EOS Rebel T2i (EXIF of
// the camera files, read for Aurematica 2026-08-25).
import { nth, entry } from './checked.ts';

export const GALLERY = 'Aurematica';
export const CAMERA = 'Canon EOS Rebel T2i';
export const PLACE = 'Princeton';
export const YEAR = 2026;

// a caption is the place (ui.json photography.where); the alt is the English sentence of what the picture shows, and in
// the other languages who and where
export type Who = 'one' | 'two' | 'three' | 'four' | 'six' | 'family' | 'guest';
export type Where = 'wall' | 'cloister' | 'window' | 'arch' | 'nassau' | 'tigers' | 'moore' | 'fountain' | 'lawn' | 'tower' | 'courtyard';
export interface Photo { frame: string; tall: boolean; who: Who; where: Where; alt: string }
export type RoomId = 'portraits' | 'campus' | 'graduation' | 'families' | 'friends' | 'candids';

// frame, L (3:2) or P (2:3), who, where, alt
const LIST: [string, 'L' | 'P', Who, Where, string][] = [
  ['5599', 'L', 'one', 'wall', 'A graduate in a class jacket and kente stole reclines on a ledge before an orange wall of black lettering'],
  ['5648', 'P', 'family', 'tower', 'A graduate and family on the path below a Gothic clock tower'],
  ['5661', 'P', 'family', 'arch', 'A graduate stands with three family members in a deep stone arch'],
  ['5689', 'L', 'family', 'arch', 'A graduate and three family members under a wide stone archway'],
  ['5700', 'L', 'guest', 'arch', 'A man in a navy suit smiles under a stone archway, the campus bright behind him'],
  ['5703', 'P', 'one', 'moore', 'A graduate sits inside the opening of a tall green bronze sculpture'],
  ['5711', 'L', 'family', 'moore', 'A family of four fits together inside the opening of a green bronze sculpture'],
  ['5712', 'P', 'family', 'moore', 'A family of four leans together inside a green bronze sculpture, seen close'],
  ['5735', 'L', 'family', 'tigers', 'A family sits in two pairs on the steps of Nassau Hall between its bronze tigers'],
  ['5741', 'P', 'family', 'tigers', 'A graduate and a man in a blue sweater stand below a bronze tiger'],
  ['5783', 'L', 'family', 'courtyard', 'A graduate and three family members in the courtyard of an ivied brownstone hall'],
  ['5817', 'P', 'family', 'lawn', 'Four family members stand close on a lawn under tall trees'],
  ['5818', 'L', 'family', 'lawn', 'A graduate and family smile together on a green lawn'],
  ['5847', 'P', 'family', 'fountain', 'A graduate and three family members in front of a bronze fountain'],
  ['5850', 'L', 'family', 'fountain', 'Four family members in a row beside a wide fountain pool'],
  ['5852', 'L', 'family', 'fountain', 'A couple in coral and blue stand together beside a fountain'],
  ['5856', 'L', 'guest', 'fountain', 'A man in a pink polo shirt stands at the edge of a fountain pool'],
  ['5862', 'L', 'one', 'cloister', 'A graduate in a class jacket stands in the middle of a dark vaulted cloister'],
  ['5863', 'P', 'one', 'cloister', 'A graduate in a class jacket smiles under the ribs of a stone vault'],
  ['5865', 'P', 'one', 'window', 'A graduate leans out of a carved Gothic window'],
  ['5882', 'L', 'two', 'cloister', 'Two graduates in class jackets lean together in a long cloister'],
  ['5884', 'L', 'two', 'window', 'Two graduates look out of the middle of three stone windows'],
  ['5885', 'P', 'two', 'window', 'Two graduates in class jackets fill a narrow stone window'],
  ['5886', 'P', 'two', 'window', 'Two graduates in class jackets smile at the camera, a lit window behind them'],
  ['5888', 'P', 'two', 'window', 'Two graduates in class jackets laugh at each other'],
  ['5890', 'P', 'one', 'arch', 'A graduate in a white shirt, gown over one shoulder, looks away from a stone archway'],
  ['5895', 'L', 'two', 'cloister', 'Two graduates in a suit and a white dress stand in a long cloister'],
  ['5896', 'L', 'two', 'cloister', 'Close portrait of two graduates in a suit and a white dress'],
  ['5899', 'P', 'two', 'cloister', 'Two graduates seen from behind, a tiger embroidered on each class jacket'],
  ['5901', 'P', 'two', 'cloister', 'Two graduates look back over their shoulders to show the tigers on their jackets'],
  ['5903', 'L', 'two', 'cloister', 'Two graduates turn to show the tigers on their jackets in a long cloister'],
  ['5905', 'P', 'one', 'cloister', 'A graduate in a red, gold and green stole stands in the cloister'],
  ['5906', 'P', 'one', 'cloister', 'A graduate in a red, gold and green stole, seen from below in the dark cloister'],
  ['5910', 'P', 'one', 'cloister', 'A graduate in a kente stole smiles in the dark cloister'],
  ['5911', 'P', 'one', 'cloister', 'Close portrait of a graduate in a kente stole, laughing'],
  ['5913', 'P', 'one', 'cloister', 'A graduate in gown and stole lifts a cap under the stone vault'],
  ['5914', 'P', 'one', 'arch', 'A graduate in a kente stole leans on a rail beside pale carved stone'],
  ['5916', 'P', 'one', 'arch', 'Full-length portrait of a graduate leaning at a stone doorway'],
  ['5918', 'P', 'two', 'cloister', 'Two graduates in stoles throw their caps up in the cloister'],
  ['5921', 'P', 'two', 'window', 'Two graduates lean in from either side of a stone window'],
  ['5922', 'P', 'two', 'window', 'Two graduates laugh as they lean into a stone window'],
  ['5923', 'P', 'one', 'window', 'A graduate in white sits on a window ledge with a diploma cover'],
  ['5927', 'P', 'one', 'window', 'A graduate sits small and in profile inside a great Gothic window'],
  ['5929', 'P', 'one', 'window', 'A graduate holds up a diploma cover between two stone columns'],
  ['5932', 'P', 'one', 'window', 'A graduate leans on a column of a tall Gothic window, seen from the garden'],
  ['5935', 'P', 'one', 'cloister', 'Full-length portrait of a graduate holding a diploma cover in the cloister'],
  ['5941', 'L', 'one', 'cloister', 'Close portrait of a graduate in white, smiling at the camera'],
  ['5942', 'L', 'one', 'cloister', 'A graduate in white tilts toward the camera, the cloister behind'],
  ['5943', 'P', 'one', 'cloister', 'A graduate in white smiles under the dark vault of the cloister'],
  ['5945', 'P', 'one', 'cloister', 'A graduate draws a class jacket closed and laughs in the cloister'],
  ['5947', 'P', 'one', 'cloister', 'A graduate looks back over the tiger embroidered on a class jacket'],
  ['5948', 'P', 'one', 'window', 'A graduate in a class jacket stands with arms out in a Gothic window'],
  ['5950', 'L', 'one', 'window', 'A graduate stands in the middle of three Gothic windows'],
  ['5951', 'L', 'one', 'window', 'A graduate leans out of the middle of three Gothic windows'],
  ['5956', 'P', 'one', 'window', 'A graduate leans on a pale stone column with a diploma cover'],
  ['5958', 'P', 'one', 'window', 'A graduate in a class jacket holds a diploma cover beside a stone column'],
  ['5960', 'P', 'one', 'window', 'A graduate in a class jacket smiles against a dark stone wall'],
  ['5961', 'P', 'one', 'window', 'Close portrait of a graduate in a class jacket against dark stone'],
  ['5963', 'P', 'one', 'window', 'A graduate stands with arms out between two Gothic columns'],
  ['5971', 'P', 'one', 'cloister', 'A graduate in white holds a diploma cover in the cloister'],
  ['5976', 'P', 'one', 'cloister', 'A graduate turns to show the tiger embroidered on a class jacket'],
  ['5994', 'P', 'one', 'window', 'A graduate in a class jacket sits on a stone window ledge with a diploma cover'],
  ['5999', 'P', 'one', 'window', 'A graduate in white sits in a stone window and holds a diploma cover'],
  ['6000', 'P', 'one', 'window', 'A graduate in a stone window rests a diploma cover on one knee'],
  ['6001', 'P', 'one', 'window', 'A graduate in a stone window laughs and shows a diploma cover'],
  ['6005', 'P', 'one', 'cloister', 'Full-length portrait of a graduate, one heel lifted, in the cloister'],
  ['6006', 'P', 'one', 'cloister', 'A graduate kicks up a heel and swings a class jacket in the cloister'],
  ['6007', 'P', 'one', 'cloister', 'A graduate balances on one heel and laughs in the cloister'],
  ['6008', 'P', 'one', 'window', 'A graduate in a white dress stands with arms out in a Gothic window'],
  ['6017', 'P', 'one', 'window', 'A graduate holds a diploma cover in a tall Gothic window'],
  ['6019', 'P', 'one', 'window', 'A graduate in white shows a diploma cover, framed by a stone window'],
  ['6021', 'P', 'one', 'window', 'A graduate reads from an open diploma cover'],
  ['6029', 'L', 'four', 'window', 'Four graduates in white pose across three Gothic windows'],
  ['6038', 'P', 'four', 'window', 'Four graduates in white sit in a great Gothic window, two and two'],
  ['6044', 'P', 'four', 'cloister', 'Four graduates in white walk arm in arm through the cloister'],
  ['6045', 'P', 'four', 'cloister', 'Four graduates in white stand in a line in the cloister'],
  ['6053', 'P', 'four', 'cloister', 'Four graduates in class jackets lift their caps in the cloister'],
  ['6062', 'P', 'six', 'tigers', 'Six graduates in caps and gowns gather around a bronze tiger'],
  ['6068', 'L', 'six', 'tigers', 'Six graduates in caps and gowns climb around a bronze tiger at the steps of Nassau Hall'],
  ['6073', 'P', 'one', 'tigers', 'A graduate sits beside a bronze tiger and lifts a cap'],
  ['6076', 'P', 'one', 'tigers', 'A graduate in an open gown waves a cap beside a bronze tiger'],
  ['6091', 'P', 'two', 'tigers', 'Two graduates in gowns stand before the door of Nassau Hall'],
  ['6094', 'P', 'two', 'nassau', 'Two graduates walk down the path from Nassau Hall'],
  ['6095', 'P', 'two', 'nassau', 'Two graduates walk toward the camera, Nassau Hall behind them'],
  ['6096', 'P', 'two', 'nassau', 'Two graduates raise their hands in front of Nassau Hall'],
  ['6097', 'P', 'two', 'nassau', 'Two graduates throw their arms wide and laugh in front of Nassau Hall'],
  ['6102', 'P', 'two', 'nassau', 'A graduate carries another down the path from Nassau Hall, both laughing'],
  ['6103', 'P', 'six', 'nassau', 'Six graduates in class jackets stand in a row before Nassau Hall'],
  ['6105', 'L', 'six', 'nassau', 'Six graduates in class jackets across the path to Nassau Hall'],
  ['6113', 'L', 'six', 'nassau', 'Six graduates in class jackets at dusk in front of Nassau Hall'],
  ['6120', 'P', 'six', 'nassau', 'Six graduates in white and cream stand before Nassau Hall'],
  ['6124', 'P', 'two', 'nassau', 'Two graduates pose together at dusk, one heel lifted'],
  ['6125', 'P', 'three', 'lawn', 'Two graduates lift a third between them at dusk'],
];
const byFrame: Record<string, Photo> = Object.fromEntries(LIST.map(([frame, o, who, where, alt]) => [frame, { frame, tall: o === 'P', who, where, alt }]));

// The six collections, by what they are (Kevin, 2026-12-25: "much better and more humble"): a plain name, a count, no line
// about them. Each opens on one wide photograph beside its name, then hangs in rows. A row's pictures share one height and keep
// their own proportions, so nothing is cropped and every row ends on the same edge (photography.css .row)
const HUNG: Record<RoomId, string[][]> = {
  portraits: [['5941'], ['5599', '5911'], ['5999', '5890', '5945'], ['5863', '5700'], ['5994', '5947', '6000', '5960'], ['5942', '5961']],
  campus: [['5950'], ['5865', '6005', '5927'], ['5963', '5951', '6008'], ['5948', '5906', '5932', '5916'], ['5935', '5856', '5914']],
  graduation: [['5862'], ['5976', '5913', '6021'], ['5910', '5958', '6017', '5929'], ['5923', '6019', '5971'], ['5905', '5956', '6001']],
  families: [['5735'], ['5648', '5689', '5661'], ['5712', '5711', '5703'], ['5741', '5818', '5817'], ['5847', '5850'], ['5783', '5852']],
  friends: [['6029'], ['5885', '5888', '5886'], ['5882', '5884'], ['5901', '5903', '5899'], ['6091', '6094', '6096', '6124'], ['6105', '6062'], ['5895', '5896'], ['6045', '6113', '6120']],
  candids: [['6068'], ['5918', '6102', '6053'], ['6038', '6044', '5922', '5921'], ['6097', '6095', '6103'], ['6073', '6076', '5943'], ['6006', '6007', '6125']],
};

export interface Hung extends Photo { n: number; solo: boolean }
export interface Room { id: RoomId; no: number; rows: Hung[][]; photos: Hung[] }
let count = 0;
export const ROOMS: Room[] = (Object.keys(HUNG) as RoomId[]).map((id, r) => {
  const flat = HUNG[id].flat().map((f) => entry(byFrame, f, 'photography.ts frame'));
  // on a phone a wide picture takes the width and tall ones stand in pairs; the last of an odd run stands alone
  const solo = new Set<Photo>();
  let run: Photo[] = [];
  for (const p of [...flat, null]) { if (p?.tall) { run.push(p); continue; } if (run.length % 2) solo.add(nth(run, run.length - 1, 'run')); run = []; }
  const photos = flat.map((p) => ({ ...p, n: ++count, solo: solo.has(p) }));
  let i = 0;
  return { id, no: r + 1, photos, rows: HUNG[id].map((row) => row.map(() => nth(photos, i++, 'hung'))) };
});
export const PHOTOS: Hung[] = ROOMS.flatMap((r) => r.photos);
if (new Set(PHOTOS.map((p) => p.frame)).size !== LIST.length || PHOTOS.length !== LIST.length) throw new Error('photography.ts: a photograph hangs twice or not at all');
const hungBy: Record<string, Hung> = Object.fromEntries(PHOTOS.map((p) => [p.frame, p]));

// the share image's four: one wide, one tall, one small tall, one square, a golden rectangle cut by its own squares; the
// first is the page's opening photograph, under the etching (lib/etching.ts)
export const OPENING: Hung[] = ['5599', '5947', '5865', '5888'].map((f) => entry(hungBy, f, 'photography.ts OPENING'));

// what a kind of shoot looks like, beside the booking form: the photograph changes with the visitor's choice. The couple is
// the one its own alt calls a couple; no two graduates are called one
export const KINDS = ['graduation', 'portrait', 'couple', 'family', 'group', 'other'] as const;
const LOOKS: Record<(typeof KINDS)[number], string> = { graduation: '6073', portrait: '5961', couple: '5852', family: '5661', group: '6053', other: '5703' };
export const LOOK = KINDS.map((kind) => ({ kind, photo: entry(hungBy, LOOKS[kind], 'photography.ts LOOKS') }));

export const EDGES = [900, 1600, 2560] as const;
export const photoSrc = (p: Photo, edge: (typeof EDGES)[number] = 2560) => `/photography/${p.frame}-${edge}.${edge === 2560 ? 'webp' : 'avif'}`;
/** width and height of the file whose long edge is `edge` (the masters are 2560 x 1706) */
export const photoSize = (p: Photo, edge: number = 2560): [number, number] => { const short = Math.round((edge * 1706) / 2560); return p.tall ? [short, edge] : [edge, short]; };
export const photoSet = (p: Photo) => EDGES.map((e) => `${photoSrc(p, e)} ${photoSize(p, e)[0]}w`).join(', ');
