// Keep each card's slices together. The source atlas packs them vertically
// with padding between strips. Cropping once per project lets native image
// loading request just the frames around the restored viewport.
import fs from 'node:fs';
import sharp from 'sharp';
import { contentHash } from './assets';
import { entry, nth } from './checked';
import { printedFrame } from './cards';
import { swap } from './patch';

type Strike = { key: string; slices: [number, number, number][] };
const atlas: { src: string; w: number; cards: Record<string, Strike> } =
  JSON.parse(fs.readFileSync('public/ex/design/bake/rims.json', 'utf8'));
const source = 'public/ex/' + atlas.src.split('?')[0];
const pixels = sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// The entire wall shares one small, cacheable image in its critical CSS.
// It uses the original offsets until each individual strip set is ready.
let preview: Promise<string> | undefined;
export function wallPreview() {
  return preview ??= sharp(source).resize(120).avif({ quality: 23 }).toBuffer().then(bytes =>
    `:root[data-arrive] .card.dz .rim[data-bake]:not([data-sharp])>.bk{` +
    `background-image:url(data:image/avif;base64,${bytes.toString('base64')});` +
    `background-position-y:calc(var(--ay) + var(--origin))}`);
}

async function cut(id: string) {
  const { data, info } = await pixels;
  const { slices, key } = entry(atlas.cards, id);
  const top = nth(slices, 0)[2];
  const height = Math.max(...slices.map(([a, b, y]) => y + b - a)) - top;
  const { width, channels } = info;
  if (width !== atlas.w || top + height > info.height) throw Error('Invalid frame bounds for ' + id);
  const stride = width * channels;
  const sheet = sharp(data.subarray(top * stride, (top + height) * stride), { raw: { width, height, channels } });
  const [full, first] = await Promise.all([
    sheet.clone().webp({ quality: 91, smartSubsample: true }).toBuffer(),
    sheet.resize(90).webp({ quality: 28, alphaQuality: 18 }).toBuffer(),
  ]);
  return { key, full, src: '/frames/' + id + '.webp?v=' + contentHash(full), first: first.toString('base64'), slices, top };
}

const cuts = new Map<string, ReturnType<typeof cut>>();
export function rimFor(id: string) {
  const result = cuts.get(id) ?? cut(id);
  cuts.set(id, result);
  return result;
}

export async function framed(html: string, id: string, wall = false) {
  if (printedFrame(id)) return html;
  const { key, src, first, slices, top } = await rimFor(id);
  let i = 0;
  const local = swap(html, /--ay:[-\d.]+cqw/g, () => {
    const y = nth(slices, i++)[2] - top;
    return '--ay:' + (-100 * y / atlas.w).toFixed(6) + 'cqw';
  }, id + ' frame slices', slices.length);
  // A single lazy image triggers the whole upgrade, including its tilt mask.
  // Without scripting the strips use the full sheet directly.
  const anchor = `data-bake="${atlas.w}" data-rk="${key}">`;
  const seed = wall ? `--origin:${(-100 * top / atlas.w).toFixed(6)}cqw` : `--first:url(data:image/webp;base64,${first})`;
  const style = `--bk:url(${src});${seed}`;
  return swap(local, anchor, `${anchor.slice(0, -1)} style="${style}"><img class="rim-source" width="1" height="1" src="${src}" alt="" draggable="false">`, id + ' frame');
}
