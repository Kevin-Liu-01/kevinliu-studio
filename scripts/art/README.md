# Card art drawn for this site

`lootbox-simulator/scene.html` is the card's picture in three.js, drawn from Lootbox Simulator's own code. `render.cjs` shoots it (`v=1`, and `v=1&only=logo` for the mark alone), `tuck.py --foot 0.702` hides it behind the bar and the text, and `loop.cjs` shoots the loop. The rounds' `tools/art/pop-install.py`, `tools/design.mjs` and `media.py` at the cards pin then cut the files in `media/`; `tools/og.cjs` and `tools/frame-thumbs.mjs` shoot the share image and the frame swatches. `LB_SRC` is an export of Lootbox-Simulator `0c02be9` (`src`, `docs`).

After changing anything here run `node scripts/card-art.mjs`.
