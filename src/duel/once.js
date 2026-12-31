// A picture drawn once: when the graphics chip has it, its canvas is given back. Safari keeps a canvas nobody holds for as long as it
// likes, and eight battles of them took a phone's tab past its budget (docs/performance.md, Memory). A context that is lost and comes
// back has nothing to draw them from again, so the page takes the battle up again from its address (gfx.js).
/** @template T @param {T} t a CanvasTexture that is not drawn on again @returns {T} */
export const once = (t) => {
  const x = /** @type {any} */ (t); x.onUpdate = () => { x.onUpdate = null; const c = x.image; if (c?.getContext) c.width = c.height = 0; };
  return t;
};
