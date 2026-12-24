// The small still of each film that a reel's list shows on /launches: public/launches/<id>.jpg at 240 x 135, webp.
//   node scripts/film-stills.mjs     run it after adding or changing a poster
import fs from 'node:fs';
import sharp from 'sharp';

const DIR = 'public/launches/';
for (const f of fs.readdirSync(DIR)) if (f.endsWith('.jpg')) {
  await sharp(DIR + f).resize(240, 135, { fit: 'cover' }).webp({ quality: 72 }).toFile(DIR + f.replace('.jpg', '.s.webp'));
}
