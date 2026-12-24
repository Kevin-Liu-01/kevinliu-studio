/** A receipt as a visitor reads it: the repository and the lines, without the commit each reference names (Kevin 12-23).
 * The Markdown twins keep the full receipt.
 * @param {unknown} s */
export const plain = (s) => String(s ?? '').replace(/@[0-9a-f]{7,40}\b/g, '');
