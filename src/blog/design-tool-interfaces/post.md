Pull one of the dots. Lines come out, a comb grows along the mouth, and a number tells you how far you pulled. Let go and it all leaves. You are looking at a face again.

For a long time I liked this look and had no name for it. The handle on a curve in a drawing app. The blue box around the thing you clicked. The fine teeth that show how hard a curve bends in CAD, the software people design cars and parts with.

I tried searching. "Futuristic UI" was too much theater. "Technical design" gave me manuals. "HUD" meant more stuff on the screen, when what I liked was less: a few lines that show you what you are doing.

I call it **working geometry**. It is my own name for it, so you will not find it in a textbook.

## Show it while it helps

Try **Always** on the toy. Everything has a box, a grid and a number, and the face is hard to see. Try **Never**. The dots still work, but you have to guess where they are.

**While I pull** is the one I want. The dots stay, small and quiet. The rest comes when your hand needs it.

## Every line has a job

There are only a few kinds of line in a good tool, and each has its own weight.

- **The grid** gives you scale. You can almost not see it.
- **The building lines** show how the shape is made. Thin, often dashed.
- **The shape** is the thing you care about. Clear and strong.
- **The handles** show what you can move now. They get the one bright color.
- **The number** tells you a distance or an angle. Small, exact, and right beside what it measures.

You need to know which kind a line is before you draw it. When two lines have the same weight and different jobs, the picture turns to noise.

## A handle is a promise

A box around something says a lot without words. This is one thing. It ends here. You can move it. Corners mean you can make it bigger. A round dot off to the side means you can turn it.

So if the box shows up, it has to work. A bright box around something you cannot touch is a lie.

On the web, two small things make a handle feel real:

```js
handle.addEventListener('pointerdown', (e) => {
  handle.setPointerCapture(e.pointerId);
});
```

That line keeps the drag alive when your finger slides off the dot. It is called [pointer capture](https://www.w3.org/TR/pointerevents3/#pointer-capture). The other thing is the keyboard. Every dot on this toy can be reached with Tab and moved with the arrow keys.

## The costume

You have seen the fake version. Crosshairs over nothing. Random dots joined by lines. Tiny code type in the corners. It looks like engineering and tells you nothing.

My test is simple. Take the drawing away. If the page lost no information, it was decoration. Move it to a different section. If it fits there just as well, it was decoration too.

A crosshair with nothing under it is a costume. A line from a handle to its curve is an explanation.

## How to use less

- One bright color at a time.
- Put the tool next to the thing it changes.
- Let the lines go quiet when nobody needs them.
- Keep the words easy to read. A drawing can stop a reader for a moment, but it should not take over.

A site's menu can stay a plain list. It only has to say where you can go.

## Where to look for more

Search for the parts, because the mood has no name: `curvature comb`, `control polygon`, `direct manipulation`, `construction geometry`, `constraint based editor`.

Then open real tools. Drawing apps, type design apps, 3D modelers, map software. Their screens look the way they do because real shapes forced them to. I get more from that than from a mood board.

## Sources

- [A study of CAD shapes in motion](https://x.com/ayushsoni_io/status/2095100685583065573), Ayush Soni. I went through its 156 frames one at a time. It shows one shape, one action and one plain label, then moves on.
- [DialKit](https://github.com/joshpuckett/dialkit), Josh Puckett
- [Pointer capture](https://www.w3.org/TR/pointerevents3/#pointer-capture), W3C
