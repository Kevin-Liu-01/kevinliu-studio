In [Glyphfield](/cards/glyphfield), my design tool, you can pause an artboard, and the pause gets saved with your work. You can also have an artboard with nothing on it that moves.

I had thought about each of those, and never about both at once. If you paused an artboard with nothing moving on it, saved it and opened it again, it came back playing. It looked exactly the same, since there was nothing to play. But the design no longer matched what had been saved, so it told you that you had unsaved changes when you hadn't changed anything.

Each half of this was behaving sensibly. On opening, the code looked for a paused frame to show. With nothing moving there wasn't one, so it pressed play.

The Save button below is a smaller example. It's built from three switches: is it saving, is it saved, did it fail. I'd have built it that way without thinking twice. But three switches have eight combinations, and only four of those make sense. The other four include a button that is saving and already saved. You can find them all by flipping the switches.

<!-- toy -->

It gets worse quickly. Ten switches have 1,024 combinations. I find that hard to keep in mind, because when I add an option it feels like adding one thing.

The usual fix is to replace the switches with a list: ready, saving, saved, failed. The button is always exactly one of them. If you choose **1 state** in the toy you can't break it any more. [React's documentation](https://react.dev/learn/choosing-the-state-structure) recommends this, and explains it better than I have.

A list makes me write down names, and I think that's most of why it helps. If I'd had to write "paused, with nothing moving" I would have stopped and wondered what should happen.

I couldn't use a list for the artboard, though. Pausing and moving really are separate things, and naming every combination of an artboard's settings would take all year. There's a test now that saves a paused artboard with nothing moving on it, opens it again, and checks that it's still paused.
