The ball at the top of this page is drawn with two colors. There's no gray in it anywhere. If you look closely, each dot is either fully dark or fully light, which means that almost every dot is the wrong shade for its spot.

It still looks round. I put dither effects in [Glyphfield](/cards/glyphfield), my design tool, mostly because I enjoy looking at them.

It works like this. Say a patch of the ball should be 37 percent dark. No single dot can be 37 percent dark, but about 37 dots in every hundred can be turned on, spread evenly across the patch. Each one is wrong, and the ones next to it are wrong in the other direction, and from a little way off you see the average.

If you switch to **Hard edge**, every spot picks whichever color is closer. That seems like the sensible thing to do, and each dot is now as close to right as it can be. But the ball is gone. What's left is a flat shape with a line through it.

I had assumed that if you made each small decision as well as you could, the whole thing would come out as well as it could. Here it's the other way around. The dots have to be a bit worse, in an organized way, for the picture to be any good.

The calendar does something similar. A year is about 365.2422 days, and you can't have part of a day, so most years are a little short and every fourth one is a little long. The old Roman version of this was slightly off, by about eleven minutes a year, and nothing was correcting for it. By 1582 it had drifted ten days from where the Church wanted it. The fix was to skip them, so in Rome [the day after Thursday, October 4 was Friday, October 15](https://en.wikipedia.org/wiki/Gregorian_calendar).

Both of these need some distance. The calendar only comes out right over centuries. If you pull **Dots** down as far as it goes, the ball falls apart, and numbers appear in the cells. Those are the order the dots turn on in as a patch gets darker. The order is worked out in advance, so that each new dot lands well away from the ones that are already on.
