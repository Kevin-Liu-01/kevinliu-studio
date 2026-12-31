[Glyphfield](/cards/glyphfield), my design tool, has a big canvas with artboards on it. When you pick one, the view glides over to it, which takes about half a second. I was happy with that glide.

Then it turned out that if you zoomed or moved the canvas during that half second, your move showed up for a single frame and was undone. The glide had already worked out where it was going. On its next frame it put the view back on its path and carried on as if you hadn't touched anything.

I missed it, and I think that's because I waited for it. I knew what the glide was for, so I watched it finish. The browser tests didn't wait. One of them picked a new artboard and pressed Fit right away, and it kept ending up in the wrong place. The fix went in on December 9. Now any move you make stops the glide where it has got to, and you go on from there.

The three switches below are that mistake with nothing else around it. Press **Flip**, and press it again before they land. The first one jumps, because it's a list of positions that always starts from one end. The other two turn around from wherever they are. If you let them finish, you can't tell the three apart, and that's how I'd been testing mine.

<!-- toy -->

I like how much thought other people had already put into this. The middle switch is a plain CSS transition. If you turn it around early, it comes back in less time than it would take from the far end, and [someone wrote that into the standard](https://www.w3.org/TR/css-transitions-1/#reversing). I must have relied on that hundreds of times without knowing it was there.

So now I try to press things again while they're still moving. It feels a bit rude to do that to something you've just made. But I'm the only person who watches the glide to see how it looks. Someone who already knows where they're going has no reason to wait for it, even for half a second.
