// This site's own card art, put in without a sync (scripts/sync.mjs makes the same edits): the pictures drawn again
// (scripts/lib/own-art.mjs) and the marks moved inside the card's sides (scripts/lib/fx-fit.mjs). A card at rest shows
// its effect from an atlas (design/bake, the rounds' tools/bake-rims.mjs), not from its svg, so each changed effect is
// struck again here into the card's own atlas, and the plan, the bake's record and sync.lock.json name the new bytes.
//   node scripts/card-art.mjs      run it after a sync; scripts/card-art.test.mjs fails while it is owed
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { FITTED, fitMarks } from './lib/fx-fit.mjs';
import { OWN, OWN_EDGES, REDRAWN, ownArt } from './lib/own-art.mjs';

const W = 600, PAD = 2, ALPHA = 3; // the round's own strike: card px wide, clear px kept round the ink, faintest ink
const EX = 'public/ex/', MEDIA = `${EX}media.gen.js`, PLAN = `${EX}design/plan.gen.js`, RIMS = `${EX}design/bake/rims.json`, LOCK = 'sync.lock.json';
const hash = (/** @type {string} */ kind, /** @type {Buffer} */ b) => createHash(kind).update(b).digest('hex');

/** the effect of one svg as the wall clips it (66 units past the card), cut to its ink
 * @returns {Promise<{ webp: Buffer, box: number[] }>} box: left, top, right, bottom, in card px */
export async function strike(/** @type {Buffer} */ svg) {
  const { data, info } = await sharp(svg, { density: 72 * 2 }).resize(W * 1.2).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4 + 3;
    if (x < W * 0.034 || x + 1 > W * 1.166) data[i] = 0;
    if (data[i] <= ALPHA) continue;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1);
  }
  x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD); x1 = Math.min(info.width, x1 + PAD); y1 = Math.min(info.height, y1 + PAD);
  const webp = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).webp({ quality: 88, alphaQuality: 100, effort: 6 }).toBuffer();
  return { webp, box: [x0 - W * 0.1, y0, x1 - W * 0.1, y1] };
}

if (import.meta.main) {
  let plan = fs.readFileSync(PLAN, 'utf8');
  const rims = JSON.parse(fs.readFileSync(RIMS, 'utf8')), lock = JSON.parse(fs.readFileSync(LOCK, 'utf8'));
  const stage = Object.values(lock.stages).find((s) => s.list[RIMS]);
  const write = (/** @type {string} */ file, /** @type {Buffer} */ b) => {
    fs.writeFileSync(file, b);
    const was = stage.list[file];
    stage.bytes += b.length - (was?.bytes ?? 0);
    if (!was) stage.files += 1;
    stage.list[file] = { src: was?.src ?? 'scripts/card-art.mjs', sha256: hash('sha256', b), bytes: b.length };
  };
  for (const dest of Object.keys(OWN)) write(dest, ownArt(dest));
  let media = fs.readFileSync(MEDIA, 'utf8');
  for (const [was, now] of OWN_EDGES) if (!media.includes(now)) media = media.replace(was, now);
  write(MEDIA, Buffer.from(media));
  for (const dest of Object.keys(stage.list)) if (dest.endsWith('.svg')) {
    const svg = fs.readFileSync(dest, 'utf8'), fit = fitMarks(dest, svg);
    if (fit !== svg) write(dest, Buffer.from(fit));
  }
  for (const id of [...FITTED, ...REDRAWN]) {
    const c = rims.fx.cards[id], svg = fs.readFileSync(`${EX}design/fxcut/${id}.svg`);
    const v = hash('sha256', fs.readFileSync(`${EX}fx/${id}/fx.svg`)).slice(0, 8), [rel, was] = c.src.split('?v=');
    if (v !== was) {
      if (plan.split(`"v":"${was}"`).length !== 2) throw new Error(`${PLAN}: "v":"${was}" is not there once (${id})`);
      plan = plan.replace(`"v":"${was}"`, `"v":"${v}"`);
    }
    const { webp, box } = await strike(svg), file = `design/bake/fx-${id}.webp`;
    write(EX + file, webp);
    rims.fx.cards[id] = { src: `${rel}?v=${v}`, file: hash('sha1', svg).slice(0, 12), box, at: [0, 0], atlas: { src: `${file}?v=${hash('sha1', webp).slice(0, 12)}`, size: [box[2] - box[0], box[3] - box[1]] } };
    console.log(id, box.join(' '), `${webp.length} bytes`);
  }
  write(PLAN, Buffer.from(plan));
  write(RIMS, Buffer.from(JSON.stringify(rims, null, 1) + '\n'));
  fs.writeFileSync(LOCK, JSON.stringify(lock, null, 1) + '\n');
}
