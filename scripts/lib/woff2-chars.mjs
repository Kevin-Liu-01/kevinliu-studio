// The characters a woff2 file holds, read from its cmap (formats 4 and 12) with nothing but zlib. The release guard asks
// it what PP Mori can print on /photography.
import fs from 'node:fs';
import zlib from 'node:zlib';

/** @param {string} file @returns {Set<string>} */
export function charsOf(file) {
  const b = fs.readFileSync(file);
  let at = 48;
  const base128 = () => { let v = 0; for (;;) { const c = b.readUInt8(at++); v = (v << 7) | (c & 127); if (!(c & 128)) return v >>> 0; } };
  // the directory: a known tag is a number (cmap is 0; glyf and loca are 10 and 11), 63 means four letters follow
  const tables = Array.from({ length: b.readUInt16BE(12) }, () => {
    const flags = b.readUInt8(at++), tag = flags & 63, version = flags >> 6;
    if (tag === 63) at += 4;
    const length = base128();
    const transformed = tag === 10 || tag === 11 ? version !== 3 : version !== 0;
    return { tag, length: transformed ? base128() : length };
  });
  const data = zlib.brotliDecompressSync(b.subarray(at, at + b.readUInt32BE(20)));
  const k = tables.findIndex((t) => t.tag === 0);
  const start = tables.slice(0, k).reduce((n, t) => n + t.length, 0);
  const cmap = data.subarray(start);
  /** @type {Set<string>} */
  const out = new Set();
  const add = (/** @type {number} */ from, /** @type {number} */ to) => { for (let x = from; x <= to; x++) if (x !== 0xffff) out.add(String.fromCodePoint(x)); };
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const s = cmap.subarray(cmap.readUInt32BE(8 + i * 8)), format = s.readUInt16BE(0);
    if (format === 4) { const n = s.readUInt16BE(6) / 2; for (let j = 0; j < n; j++) add(s.readUInt16BE(16 + n * 2 + j * 2), s.readUInt16BE(14 + j * 2)); }
    if (format === 12) for (let j = 0; j < s.readUInt32BE(12); j++) add(s.readUInt32BE(16 + j * 12), s.readUInt32BE(20 + j * 12));
  }
  return out;
}
