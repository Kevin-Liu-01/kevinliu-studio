[Princeton Tower Defense](/cards/princeton-td) is a browser game I made with a tilted view. The game has to keep converting between a spot in its world and a spot on your screen. I had written that conversion in several places: one for drawing, one for working out what you'd clicked on, others for the paths and the hazards.

They were all almost correct. Each one looked fine when I tested it, and they disagreed a little where they met.

With that kind of bug I want to adjust one side until it matches the other. It works, and then something else changes and it's off again. On [day 20 of building the game](https://x.com/kevskgs/status/2039787155510428047) I stopped adjusting and moved everything to one set of numbers that all the parts read from. The parts agreed after that.

There's a much smaller version of this in the lines between the keys below. Drag the magnifying glass over one and you'll see that it's really two lines. Each key draws its own border, so wherever two keys touch, the line gets drawn twice.

<!-- toy -->

You can adjust one side here as well, by taking the left border off every key that has a neighbor on its left. Then the screen gets narrow, a key moves to the start of a row, and it's missing a side.

The one-set-of-numbers version is a trick I enjoy every time. You remove all the borders, leave a gap of one pixel between the keys, and color whatever is behind them. None of the keys draws the line any more. It's the background showing through, and it's one pixel wide however the keys are arranged. That's the **Gap** setting.

**Outline** is odder. Both keys still draw the line, in exactly the same place, so you only see one. I'd have called that the same mistake I made in the game, and it works, as long as the color is solid. If the line is see-through, the overlap comes out darker.
