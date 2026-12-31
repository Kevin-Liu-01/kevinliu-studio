Hit **Flip** once and the three switches look the same. Now hit it again before they land. The top one jumps. The other two turn around from wherever they are.

That is the test I use most for motion: click at the worst moment. Anyone can make the last frame look right. The frames in the middle show whether the thing is still listening.

## Three ways to move one thing

All three switches take one second and speed up and slow down the same way. They differ in what they do with a second press.

**Keyframes start over.** A CSS `@keyframes` animation has a fixed first frame. Swap to the one that goes back, and the knob appears at the far end, then spends the whole second coming home. It does not know where it was.

**A transition starts from here.** Change the value and the browser reads where the knob is right now, then heads for the new place. It also shortens the trip. A quarter of the way out means a shorter way back. That is in the CSS spec, so you get it for free.

**Reverse plays the same move backward.** The Web Animations API has `reverse()`, and GSAP has one too. If the way out took 0.4 seconds so far, the way back takes 0.4 seconds, along the same path.

```css
/* starts over when you interrupt it */
.open   { animation: out 1s ease-in-out both; }
.closed { animation: back 1s ease-in-out both; }

/* turns around from where it is */
.knob      { transition: transform 1s ease-in-out; }
.open .knob { transform: translateX(100%); }
```

```js
// the same move, backward
const slide = knob.animate(
  { transform: ['none', 'translateX(100%)'] },
  { duration: 1000, easing: 'ease-in-out', fill: 'both' },
);
button.onclick = () => slide.reverse();
```

So give anything a person can press a transition or a reversible animation. Keyframes are fine for things nobody can interrupt, like a loading spinner.

## Give every move one owner

Motion breaks when two things are in charge of it. I learned that on my own site. I had built a small motion demo with one timeline, and beside it I kept a second table that said which part was playing. The two disagreed for 37% of the run. The stage had turned red while the label still named the part before.

If a step is named in two places, one of them is wrong. So I keep one clock. The label asks the clock what is playing. Nothing else writes to the stage while it runs.

The same demo asked React to render on every frame, about 200 times in one short play, to move a slider and change a word. Now React builds the stage once and the timeline writes to it directly. The count while it plays is zero.

## Who should own what

- **A pressed button:** the button's own pressed state.
- **A thing that moves to a new place in the layout:** the browser places it, and one short animation covers the gap from the old spot.
- **Several things in order:** one timeline.
- **Something tied to scrolling:** the scroll position.
- **Something you drag:** your finger, then the speed it had when you let go.

That is also why I leave scrolling alone. The wheel, the keyboard, find in page and the back button all count on normal scrolling. A scene can follow the scroll. When a library smooths the scroll itself, the whole page follows the scene. I don't like it, lol.

## Less motion still needs an ending

Some people ask their system for less motion. Give them the finished state at once. Never leave them on frame zero.

## Sources

- [CSS Transitions](https://www.w3.org/TR/css-transitions-1/), W3C, with the rule that shortens the way back
- [Animation.reverse()](https://developer.mozilla.org/en-US/docs/Web/API/Animation/reverse), MDN
- [GSAP Timeline](https://gsap.com/docs/v3/GSAP/Timeline/), GreenSock
- [Lenis](https://github.com/darkroomengineering/lenis), which lists the limits of smoothed scrolling
- [LILIUM](https://www.instagram.com/reels/Dcs-MiOpO2V/), the motion study by HS. Aji my demo was built from
