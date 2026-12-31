# Card art drawn for this site

`lootbox-simulator/scene.html` is the card's picture in three.js, drawn from Lootbox Simulator's own code. `render.cjs` shoots it (`v=1`, and `v=1&only=logo` for the mark alone), `tuck.py --foot 0.702` hides it behind the bar and the text, and `loop.cjs` shoots the loop. The rounds' `tools/art/pop-install.py`, `tools/design.mjs` and `media.py` at the cards pin then cut the files in `media/`; `tools/og.cjs` and `tools/frame-thumbs.mjs` shoot the share image and the frame swatches. `LB_SRC` is an export of Lootbox-Simulator `0c02be9` (`src`, `docs`).

After changing anything here run `node scripts/card-art.mjs`.

`moves/` holds move pictures rendered in a card's own scene, 720 by 528, named `<project>.<move>.webp`. Turboslide's come from the rounds' `r4/stage/art-1229/turboslide/scene` (scenes `mPointers`, `mExport`, `mTone`, `mRevision` and `mTable`, `--box 0,0.05,1,0.7833`). After changing one run `node scripts/arena/capture-moves.js turboslide`.
