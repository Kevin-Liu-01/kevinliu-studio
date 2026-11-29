// Checked reads for the build. The site's tsconfig is strictest (noUncheckedIndexedAccess), so an index or a key that
// may be missing reads as `T | undefined`. Where the code knows the value is there (an index inside its own loop, a card
// id taken from the same roster), these say so once and stop the build with what was missing if it ever is not,
// instead of a page printing "undefined".

/** xs[i], which must exist */
export function nth<T>(xs: ArrayLike<T>, i: number, what = 'item'): T {
  const x = xs[i];
  if (x === undefined) throw new RangeError(`${what} ${i} is missing (length ${xs.length})`);
  return x;
}

/** r[k], which must exist */
export function entry<T>(r: Readonly<Record<string, T>>, k: string, what = 'key'): T {
  const x = r[k];
  if (x === undefined) throw new RangeError(`${what} "${k}" is missing`);
  return x;
}
