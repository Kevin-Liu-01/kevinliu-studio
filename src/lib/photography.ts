// Aurematica, Kevin's photographs, at /photography (Kevin, 2026-12-24: "in the style of a museum magazine", "actually
// work as a photographer's contact", moved here from aurematica.vercel.app). The files are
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
export type Who = 'one' | 'two' | 'three' | 'four' | 'five' | 'six' | 'pair' | 'family' | 'guest';
export type Where = 'wall' | 'cloister' | 'window' | 'arch' | 'nassau' | 'tigers' | 'moore' | 'fountain' | 'lawn' | 'tower' | 'courtyard' | 'gym' | 'library' | 'gate' | 'path' | 'steps' | 'doorway' | 'colonnade' | 'marble' | 'white';
// a photograph of a shoot has its people and its place; a work from the class has its title instead
export interface Photo { frame: string; tall: boolean; square: boolean; who: Who | null; where: Where | null; title: string | null; camera: string; alt: string }
export type RoomId = 'friends' | 'solo' | 'family' | 'more' | 'vis210';
export type Series = 'masks' | 'midterm';

// frame, L (3:2) or P (2:3), who, where, alt
const LIST: [string, 'L' | 'P', Who, Where, string][] = [
  ['5145', 'P', 'one', 'nassau', 'A graduate in a gown holds a cap up high under the trees in front of Nassau Hall'],
  ['5158', 'P', 'one', 'nassau', 'A graduate in a gown holds a cap with both hands before the steps of Nassau Hall'],
  ['5165', 'P', 'one', 'nassau', 'A graduate in a gown stretches a cap out to one side on the path to Nassau Hall'],
  ['5178', 'P', 'five', 'nassau', 'Five graduates in class jackets make shapes with their hands in front of Nassau Hall'],
  ['5185', 'P', 'five', 'tigers', 'Five graduates in class jackets climb on and around a bronze tiger'],
  ['5188', 'P', 'four', 'tigers', 'Two graduates sit on a bronze tiger and two lean on its base'],
  ['5194', 'P', 'five', 'doorway', 'Five graduates look out from between two tall gray doors, one above another'],
  ['5205', 'P', 'one', 'tigers', 'A graduate in a class jacket sits beside a bronze tiger, ivy behind them'],
  ['5209', 'P', 'five', 'nassau', 'Five graduates in class jackets stand in the tall doorway of Nassau Hall'],
  ['5211', 'L', 'five', 'nassau', 'Five graduates in class jackets stand at the top of the steps of Nassau Hall, a tiger on each side'],
  ['5218', 'L', 'pair', 'nassau', 'Two friends in class jackets give a thumbs up in front of Nassau Hall'],
  ['5220', 'L', 'pair', 'nassau', 'Two friends balance on their hands and heads on the path to Nassau Hall'],
  ['5231', 'P', 'five', 'gate', 'Five graduates in class jackets stand in a tall iron gate'],
  ['5242', 'P', 'three', 'path', 'Graduates walk away down a path, a tiger embroidered on one class jacket'],
  ['5247', 'P', 'one', 'window', 'Close portrait of a graduate in a class jacket, laughing in front of a stone wall'],
  ['5249', 'P', 'one', 'window', 'Close portrait of a graduate in a class jacket against a stone wall'],
  ['5250', 'L', 'five', 'window', 'Five graduates in class jackets lean out of three stone windows'],
  ['5255', 'L', 'one', 'window', 'A graduate in a class jacket and a white dress sits in a stone window'],
  ['5258', 'P', 'one', 'window', 'A graduate in a class jacket leans on the sill of a stone window'],
  ['5264', 'P', 'one', 'window', 'A graduate in a class jacket stands in a stone window, a hand on each column'],
  ['5272', 'P', 'one', 'steps', 'A graduate in a class jacket leans on the rail of a stone staircase'],
  ['5273', 'P', 'one', 'cloister', 'A graduate walks into a dark cloister, a tiger embroidered on the class jacket'],
  ['5278', 'P', 'one', 'cloister', 'A graduate in a class jacket smiles in a sunlit cloister'],
  ['5286', 'P', 'one', 'cloister', 'A graduate in a white shirt stands in profile, a class jacket over one shoulder'],
  ['5290', 'P', 'one', 'arch', 'Close portrait of a graduate in white before a dark stone arch'],
  ['5292', 'L', 'one', 'cloister', 'A graduate in a class jacket stands with hands folded in a long cloister'],
  ['5293', 'P', 'one', 'cloister', 'Close portrait of a graduate in a class jacket in the dark cloister'],
  ['5297', 'P', 'one', 'cloister', 'A graduate in a white shirt stands in the middle of a long cloister'],
  ['5299', 'P', 'one', 'cloister', 'Close portrait of a graduate in a white dress, smiling in the dark cloister'],
  ['5301', 'P', 'six', 'doorway', 'Six graduates in class jackets gather on the steps of an arched wooden door'],
  ['5305', 'L', 'six', 'arch', 'Six graduates in class jackets stand in a row under a wide stone arch'],
  ['5312', 'P', 'one', 'arch', 'A graduate stands in the shade of a stone arch with a class jacket over one shoulder'],
  ['5320', 'P', 'one', 'arch', 'A graduate looks back over the tiger on a class jacket, a stone hall behind them'],
  ['5326', 'P', 'one', 'arch', 'A graduate turns and smiles, a tiger across the back of the class jacket'],
  ['5338', 'L', 'one', 'nassau', 'Close portrait of a graduate in a class jacket, Nassau Hall soft behind them'],
  ['5364', 'L', 'two', 'arch', 'Two graduates walk through a dark red stone arch, a tiger on each class jacket'],
  ['5367', 'P', 'one', 'arch', 'A graduate in a class jacket looks back in front of a red stone arch'],
  ['5371', 'P', 'one', 'arch', 'A graduate throws a cap up in front of a red stone arch'],
  ['5375', 'P', 'one', 'arch', 'A graduate in a class jacket reaches up after a cap thrown before a red stone arch'],
  ['5377', 'P', 'two', 'arch', 'Two graduates in class jackets lean together before a red stone arch'],
  ['5379', 'L', 'two', 'arch', 'Two graduates in class jackets look at each other before a red stone arch'],
  ['5391', 'P', 'one', 'colonnade', 'A graduate in a class jacket leans on a white column with folded arms'],
  ['5394', 'P', 'one', 'colonnade', 'A graduate in a class jacket reaches out to the columns on both sides'],
  ['5399', 'P', 'one', 'colonnade', 'A graduate in a class jacket and a white dress stands between white columns'],
  ['5403', 'P', 'one', 'colonnade', 'A graduate leans on a white column, one hand in a pocket'],
  ['5434', 'P', 'one', 'gym', 'A graduate stands in profile at a squat rack, a tiger on the class jacket over one shoulder'],
  ['5441', 'P', 'one', 'gym', 'A graduate in a class jacket sits in front of a wall of dumbbells'],
  ['5445', 'P', 'one', 'gym', 'A graduate in a class jacket stands in a rack between coloured weight plates'],
  ['5450', 'P', 'one', 'gym', 'A graduate in a class jacket smiles and holds a red weight plate'],
  ['5451', 'L', 'one', 'gym', 'A graduate in a class jacket holds a red weight plate out in each hand'],
  ['5462', 'P', 'one', 'gym', 'A graduate in a class jacket stands with both hands on a lifting belt'],
  ['5480', 'P', 'one', 'gym', 'A graduate in a class jacket laughs while holding a loaded barbell'],
  ['5490', 'P', 'one', 'gym', 'A graduate in cap, gown and stole lifts off the ground on the bars of a rack'],
  ['5495', 'P', 'one', 'gym', 'A graduate in cap, gown and stole in the middle of a jump'],
  ['5497', 'P', 'one', 'gym', 'A graduate in cap, gown and stole holds a loaded barbell overhead'],
  ['5516', 'L', 'one', 'tigers', 'A graduate in a class jacket and glasses scratches a bronze tiger behind the ear'],
  ['5520', 'P', 'one', 'tigers', 'A graduate in a class jacket rests an arm on a bronze tiger'],
  ['5528', 'P', 'one', 'nassau', 'Close portrait of a graduate in a class jacket, smiling in front of Nassau Hall'],
  ['5531', 'L', 'one', 'nassau', 'A graduate in a class jacket opens both arms wide in front of Nassau Hall'],
  ['5535', 'P', 'one', 'nassau', 'A graduate in gown and stole throws a cap toward the 2026 sign on Nassau Hall'],
  ['5549', 'P', 'one', 'tigers', 'A graduate in cap, gown and stole leans on the base of a bronze tiger'],
  ['5554', 'P', 'one', 'tigers', 'A graduate in gown and stole lifts a cap beside a bronze tiger'],
  ['5565', 'P', 'one', 'path', 'A graduate in gown and stole lifts a cap on a path under tall trees'],
  ['5570', 'P', 'one', 'marble', 'A graduate in gown and stole leans on a marble column with a cap in one hand'],
  ['5578', 'P', 'one', 'marble', 'A graduate in gown and stole sits on marble steps, chin on one hand'],
  ['5582', 'P', 'one', 'arch', 'A graduate in cap, gown and stole stands before a red stone arch'],
  ['5591', 'L', 'one', 'library', 'A graduate in a class jacket reads a book in front of full shelves'],
  ['5594', 'P', 'one', 'white', 'Close portrait of a graduate in a kente stole, smiling'],
  ['5599', 'L', 'one', 'wall', 'A graduate in a class jacket and kente stole reclines on a ledge before an orange wall of black lettering'],
  ['5601', 'P', 'one', 'library', 'A graduate seen from behind at a library desk, a tiger on the class jacket'],
  ['5636', 'P', 'one', 'tower', 'A graduate in a class jacket stands below a Gothic clock tower and a blue sky'],
  ['5648', 'P', 'family', 'tower', 'A graduate and family on the path below a Gothic clock tower'],
  ['5654', 'P', 'one', 'arch', 'A graduate in a class jacket stops on wide steps below a stone arch'],
  ['5661', 'P', 'family', 'arch', 'A graduate stands with three family members in a deep stone arch'],
  ['5682', 'P', 'one', 'arch', 'A graduate seen from behind under a stone arch, a class jacket over one shoulder'],
  ['5689', 'L', 'family', 'arch', 'A graduate and three family members under a wide stone archway'],
  ['5700', 'L', 'guest', 'arch', 'A man in a navy suit smiles under a stone archway, the campus bright behind him'],
  ['5703', 'P', 'one', 'moore', 'A graduate sits inside the opening of a tall green bronze sculpture'],
  ['5711', 'L', 'family', 'moore', 'A family of four fits together inside the opening of a green bronze sculpture'],
  ['5712', 'P', 'family', 'moore', 'A family of four leans together inside a green bronze sculpture, seen close'],
  ['5720', 'P', 'one', 'tigers', 'A graduate in a class jacket sits on the back of a bronze tiger'],
  ['5727', 'L', 'one', 'nassau', 'A graduate in a class jacket stands on the steps of Nassau Hall between its tigers'],
  ['5735', 'L', 'family', 'tigers', 'A family sits in two pairs on the steps of Nassau Hall between its bronze tigers'],
  ['5741', 'P', 'family', 'tigers', 'A graduate and a man in a blue sweater stand below a bronze tiger'],
  ['5763', 'L', 'one', 'marble', 'A graduate in a class jacket stands between two marble columns'],
  ['5766', 'P', 'one', 'marble', 'A graduate in a navy suit rests one hand on a marble column'],
  ['5772', 'P', 'one', 'marble', 'A graduate in a navy suit walks down marble steps'],
  ['5778', 'P', 'one', 'moore', 'A graduate in a navy suit leans on a dark sculpture below a stone tower'],
  ['5783', 'L', 'family', 'courtyard', 'A graduate and three family members in the courtyard of an ivied brownstone hall'],
  ['5801', 'P', 'one', 'arch', 'A graduate in a class jacket kicks one leg out under a tall open arch'],
  ['5803', 'P', 'one', 'arch', 'A graduate in a class jacket comes down the steps of a tall open arch'],
  ['5807', 'P', 'one', 'path', 'A graduate seen from behind with hands on hips, a tiger on the class jacket'],
  ['5817', 'P', 'family', 'lawn', 'Four family members stand close on a lawn under tall trees'],
  ['5818', 'L', 'family', 'lawn', 'A graduate and family smile together on a green lawn'],
  ['5824', 'P', 'one', 'lawn', 'Close portrait of a graduate in a navy suit, a green lawn behind them'],
  ['5828', 'L', 'one', 'lawn', 'A graduate in a navy suit leans on the trunk of an old tree'],
  ['5832', 'P', 'one', 'colonnade', 'A graduate in a navy suit looks aside in a white colonnade'],
  ['5841', 'P', 'one', 'fountain', 'A graduate looks toward a bronze fountain, a class jacket over one shoulder'],
  ['5844', 'P', 'one', 'fountain', 'A graduate by a bronze fountain turns to show the tiger on a class jacket'],
  ['5847', 'P', 'family', 'fountain', 'A graduate and three family members in front of a bronze fountain'],
  ['5850', 'L', 'family', 'fountain', 'Four family members in a row beside a wide fountain pool'],
  ['5852', 'L', 'family', 'fountain', 'A couple in coral and blue stand together beside a fountain'],
  ['5856', 'L', 'guest', 'fountain', 'A man in a pink polo shirt stands at the edge of a fountain pool'],
  ['5862', 'L', 'one', 'cloister', 'A graduate in a class jacket stands in the middle of a dark vaulted cloister'],
  ['5863', 'P', 'one', 'cloister', 'A graduate in a class jacket smiles under the ribs of a stone vault'],
  ['5865', 'P', 'one', 'window', 'A graduate leans out of a carved Gothic window'],
  ['5866', 'P', 'one', 'window', 'A graduate in a class jacket leans on a stone window ledge and looks away, smiling'],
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
  ['5907', 'P', 'one', 'cloister', 'A graduate looks back over a gown carried on one shoulder in the cloister'],
  ['5910', 'P', 'one', 'cloister', 'A graduate in a kente stole smiles in the dark cloister'],
  ['5911', 'P', 'one', 'cloister', 'Close portrait of a graduate in a kente stole, laughing'],
  ['5913', 'P', 'one', 'cloister', 'A graduate in gown and stole lifts a cap under the stone vault'],
  ['5914', 'P', 'one', 'arch', 'A graduate in a kente stole leans on a rail beside pale carved stone'],
  ['5916', 'P', 'one', 'arch', 'Full-length portrait of a graduate leaning at a stone doorway'],
  ['5918', 'P', 'two', 'cloister', 'Two graduates in stoles throw their caps up in the cloister'],
  ['5921', 'P', 'two', 'window', 'Two graduates lean in from either side of a stone window'],
  ['5922', 'P', 'two', 'window', 'Two graduates laugh as they lean into a stone window'],
  ['5932', 'P', 'one', 'window', 'A graduate leans on a column of a tall Gothic window, seen from the garden'],
  ['5934', 'P', 'one', 'window', 'A graduate in white leans to one side between two stone columns'],
  ['5937', 'P', 'one', 'cloister', 'A graduate in a white dress and a class jacket stands in the dark cloister'],
  ['5939', 'P', 'one', 'cloister', 'A graduate smiles over the tiger embroidered on a class jacket in the cloister'],
  ['5941', 'L', 'one', 'cloister', 'Close portrait of a graduate in white, smiling at the camera'],
  ['5942', 'L', 'one', 'cloister', 'A graduate in white tilts toward the camera, the cloister behind'],
  ['5943', 'P', 'one', 'cloister', 'A graduate in white smiles under the dark vault of the cloister'],
  ['5945', 'P', 'one', 'cloister', 'A graduate draws a class jacket closed and laughs in the cloister'],
  ['5947', 'P', 'one', 'cloister', 'A graduate looks back over the tiger embroidered on a class jacket'],
  ['5948', 'P', 'one', 'window', 'A graduate in a class jacket stands with arms out in a Gothic window'],
  ['5950', 'L', 'one', 'window', 'A graduate stands in the middle of three Gothic windows'],
  ['5951', 'L', 'one', 'window', 'A graduate leans out of the middle of three Gothic windows'],
  ['5953', 'P', 'one', 'window', 'A graduate in a class jacket stands small in a great Gothic window'],
  ['5959', 'P', 'one', 'window', 'A graduate in a class jacket leans forward on the ledge of a stone window'],
  ['5960', 'P', 'one', 'window', 'A graduate in a class jacket smiles against a dark stone wall'],
  ['5961', 'P', 'one', 'window', 'Close portrait of a graduate in a class jacket against dark stone'],
  ['5963', 'P', 'one', 'window', 'A graduate stands with arms out between two Gothic columns'],
  ['5976', 'P', 'one', 'cloister', 'A graduate turns to show the tiger embroidered on a class jacket'],
  ['5980', 'P', 'one', 'cloister', 'A graduate looks at the camera, a tiger on the class jacket over one shoulder'],
  ['5986', 'L', 'one', 'window', 'A graduate in glasses and a class jacket stands in the middle of three Gothic windows'],
  ['5987', 'P', 'one', 'window', 'A graduate in a class jacket smiles from a stone window'],
  ['5988', 'P', 'one', 'window', 'A graduate in a class jacket stands below the tracery of a Gothic window'],
  ['6005', 'P', 'one', 'cloister', 'Full-length portrait of a graduate, one heel lifted, in the cloister'],
  ['6006', 'P', 'one', 'cloister', 'A graduate kicks up a heel and swings a class jacket in the cloister'],
  ['6007', 'P', 'one', 'cloister', 'A graduate balances on one heel and laughs in the cloister'],
  ['6008', 'P', 'one', 'window', 'A graduate in a white dress stands with arms out in a Gothic window'],
  ['6013', 'P', 'one', 'window', 'A graduate in a white dress leans back against a stone column'],
  ['6029', 'L', 'four', 'window', 'Four graduates in white pose across three Gothic windows'],
  ['6038', 'P', 'four', 'window', 'Four graduates in white sit in a great Gothic window, two and two'],
  ['6044', 'P', 'four', 'cloister', 'Four graduates in white walk arm in arm through the cloister'],
  ['6045', 'P', 'four', 'cloister', 'Four graduates in white stand in a line in the cloister'],
  ['6053', 'P', 'four', 'cloister', 'Four graduates in class jackets lift their caps in the cloister'],
  ['6062', 'P', 'six', 'tigers', 'Six graduates in caps and gowns gather around a bronze tiger'],
  ['6068', 'L', 'six', 'tigers', 'Six graduates in caps and gowns climb around a bronze tiger at the steps of Nassau Hall'],
  ['6071', 'P', 'one', 'tigers', 'A graduate in cap and gown sits beside a bronze tiger and smiles'],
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
// The class work (Kevin, 2026-12-29: "add my vis 210 work into a special section in aurematica"): the final project and the
// midterm of VIS 210, a photography class at Princeton, fall 2025. The file name, L, P or S (square), Kevin's own title,
// never translated, and the alt. The weekly assignments and the course's papers stay out
const WORKS: [string, 'L' | 'P' | 'S', string, string][] = [
  ['party-time', 'L', 'Party Time', 'Two people in paper bag masks, one with a red cup, face a third seen from behind, in blue light'],
  ['monster', 'L', 'Monster', 'A paper skull and a paper face in ski goggles bump fists over an energy drink'],
  ['fit-of-rage', 'P', 'Fit of Rage', 'Hands hold back a mask made of a résumé with red eyes, over another marked with a C minus'],
  ['pub', 'P', 'Pub', 'A mask printed with an invitation to a dance show hands over a flyer, in red light'],
  ['accident', 'S', 'Accident', 'A figure in a paper skull presses down a barbell on someone lying on a bench'],
  ['lets-shake-on-it', 'S', 'Let’s Shake on It', 'A mask of university crests shakes hands with a mask of a hundred-dollar bill, a flag between them'],
  ['rejected', 'S', 'Rejected', 'A résumé mask holds up a job application as another mask stamps it rejected'],
  ['looming-thoughts', 'P', 'Looming Thoughts', 'A figure in a wide smiling mask slumps in a leather chair, a skull in the dark window behind'],
  ['puppeteer', 'P', 'Puppeteer', 'A figure in a paper skull holds two others in masks like puppets, in violet light'],
  ['sell-your-soul', 'L', 'Sell Your Soul', 'A masked man in a suit presses every button in a steel elevator, a sheet with a code in one hand'],
  ['brawl', 'P', 'Brawl', 'Two masked figures fight on a striped staircase while a third watches from above'],
  ['redder-than-ever', 'L', 'Redder Than Ever', 'Two tall windows in a dark room: red flowers and a red car in one, a person in red in the other'],
  ['leap-of-faith', 'S', 'Leap of Faith', 'A person leaps along a glass case that holds the skeleton of a sabre-toothed cat'],
  ['for-sale', 'P', 'For Sale', 'A shopper reaches into a fridge behind glass hung with handwritten sale signs, all in yellow light'],
  ['starry-day', 'P', 'Starry Day', 'The sun through a woven shade makes a four-pointed star'],
  ['infinity-beam', 'L', 'Infinity Beam', 'Rows of round ceiling lamps repeat in dark glass'],
  ['northern-lights', 'L', 'Northern Lights', 'Bands of warm light over a dark street, doubled in a window'],
  ['reticle', 'L', 'Reticle', 'Yellow and green cells divided by red lines that cross at one bright point'],
  ['synth-tree', 'P', 'Synth Tree', 'A small tree at night under violet lines of light'],
  ['not-like-the-rest', 'L', 'Not Like the Rest', 'Two violet windows among the yellow ones of a building at night'],
  ['vignette', 'L', 'Vignette', 'Trails of car and street light drawn by a moving camera over a crossing at night'],
];
const work = (name: string) => `vis210-${name}`;
const byFrame: Record<string, Photo> = Object.fromEntries([
  ...LIST.map(([frame, o, who, where, alt]): Photo => ({ frame, tall: o === 'P', square: false, who, where, title: null, camera: CAMERA, alt })),
  // the camera is the one each file records
  ...WORKS.map(([name, o, title, alt]): Photo => ({ frame: work(name), tall: o === 'P', square: o === 'S', who: null, where: null, title, camera: name === 'starry-day' ? 'iPhone 15 Pro Max' : CAMERA, alt })),
].map((p) => [p.frame, p]));

// The collections are Kevin's own split (2026-12-26: his folder of the shoots "has all my photos and how they should be split"):
// one shoot each, in the order he took them, and inside a shoot one set for each person or group, in that folder's sets. A
// set is never mixed with another. The folder names people; nothing here does. Each collection opens on one wide photograph
// beside its name, then hangs in rows. A row's pictures share one height and keep their own proportions, so nothing is cropped
// and every row ends on the same edge (photography.css .row)
const HUNG: Record<RoomId, string[][][]> = {
  friends: [
    [['5211'], ['5188', '5250', '5194'], ['5209', '5178', '5185'], ['5305', '5301'], ['5231', '5364', '5242']],
    [['5379', '5377'], ['5145', '5205', '5326', '5371'], ['5299', '5255', '5399'], ['5403', '5338', '5375']],
    [['5158', '5165', '5367'], ['5290', '5320', '5391']],
    [['5258', '5273', '5249'], ['5278', '5286', '5312', '5394']],
    [['5247', '5272', '5297']],
    [['5264', '5292', '5293']],
    [['5218', '5220']],
  ],
  solo: [
    [['5599'], ['5434', '5451', '5441'], ['5445', '5450', '5462'], ['5480', '5490', '5495', '5497'], ['5516', '5520'], ['5528', '5531', '5535'], ['5549', '5565', '5554'], ['5582', '5570', '5578'], ['5594', '5591', '5601']],
  ],
  family: [
    [['5735'], ['5648', '5689', '5661'], ['5712', '5711', '5703'], ['5741', '5818', '5817'], ['5847', '5850'], ['5783', '5852']],
    [['5636', '5727', '5654'], ['5720', '5682', '5778'], ['5772', '5763', '5766'], ['5803', '5807', '5801'], ['5824', '5828'], ['5832', '5841', '5844']],
    [['5700', '5856']],
  ],
  more: [
    [['6068'], ['6053', '6029', '6062'], ['6044', '6045', '6038'], ['6105', '6103'], ['6113', '6120', '6125']],
    [['5885', '5888', '5886'], ['5882', '5884'], ['5901', '5903', '5899'], ['5921', '5918', '5922'], ['5895', '5896'], ['6091', '6094', '6096', '6095'], ['6097', '6102', '6124']],
    [['5862', '5863'], ['5865', '5906', '5963'], ['5905', '5961', '5960'], ['5907', '5866', '5959']],
    [['5911', '5913', '5910'], ['5890', '5914', '5916']],
    [['5941', '5943'], ['5939', '5934', '5937'], ['5932', '5942']],
    [['5950', '5945'], ['5948', '5951', '6008'], ['5947', '6013', '5953'], ['6005', '6006', '6007']],
    [['5986', '5976'], ['5987', '5988', '5980'], ['6071', '6073', '6076']],
  ],
  // the class: a set is a project, in SERIES' order
  vis210: [
    [['party-time'], ['monster', 'fit-of-rage', 'pub'], ['accident', 'lets-shake-on-it'], ['rejected', 'looming-thoughts', 'puppeteer'], ['sell-your-soul', 'brawl']],
    [['redder-than-ever'], ['leap-of-faith', 'for-sale', 'starry-day'], ['infinity-beam', 'northern-lights'], ['reticle', 'synth-tree'], ['not-like-the-rest', 'vignette']],
  ].map((rows) => rows.map((row) => row.map(work))),
};
export const SERIES: Partial<Record<RoomId, Series[]>> = { vis210: ['masks', 'midterm'] };

export interface Hung extends Photo { n: number; solo: boolean }
export interface Room { id: RoomId; no: number; sets: Hung[][][]; photos: Hung[] }
let count = 0;
export const ROOMS: Room[] = (Object.keys(HUNG) as RoomId[]).map((id, r) => {
  const sets = HUNG[id].map((rows) => {
    const flat = rows.flat().map((f) => entry(byFrame, f, 'photography.ts frame'));
    // on a phone a wide picture takes the width and tall ones stand in pairs; the last of an odd run stands alone
    const solo = new Set<Photo>();
    let run: Photo[] = [];
    for (const p of [...flat, null]) { if (p?.tall) { run.push(p); continue; } if (run.length % 2) solo.add(nth(run, run.length - 1, 'run')); run = []; }
    const photos = flat.map((p) => ({ ...p, n: ++count, solo: solo.has(p) }));
    let i = 0;
    return rows.map((row) => row.map(() => nth(photos, i++, 'hung')));
  });
  return { id, no: r + 1, sets, photos: sets.flat(2) };
});
const byFrameCount = LIST.length + WORKS.length;
export const PHOTOS: Hung[] = ROOMS.flatMap((r) => r.photos);
if (new Set(PHOTOS.map((p) => p.frame)).size !== byFrameCount || PHOTOS.length !== byFrameCount) throw new Error('photography.ts: a photograph hangs twice or not at all');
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
export const photoSize = (p: Photo, edge: number = 2560): [number, number] => { if (p.square) return [edge, edge]; const short = Math.round((edge * 1706) / 2560); return p.tall ? [short, edge] : [edge, short]; };
export const photoSet = (p: Photo) => EDGES.map((e) => `${photoSrc(p, e)} ${photoSize(p, e)[0]}w`).join(', ');
