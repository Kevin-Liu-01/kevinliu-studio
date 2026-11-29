// A caught value as text: its message when it is an Error (every throw in these scripts and the libraries they call),
// else the value itself. A catch variable is `unknown` under strict type checking (tsconfig.scripts.json).
/** @param {unknown} e */
export const why = (e) => (e instanceof Error ? e.message : String(e));
/** @param {unknown} e the error's code, or the code of its cause (fetch puts a socket's ECONNRESET there), else its message */
export const codeOf = (e) => {
  const c = e instanceof Error ? /** @type {{ code?: unknown }} */ (e.cause ?? {}).code : undefined;
  return String(c ?? why(e));
};
