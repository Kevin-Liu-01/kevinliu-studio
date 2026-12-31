Look through the glass. Two keys sit side by side, each key drew its own edge, and now there are two lines where you wanted one.

You see this bug all the time. A table looks heavy in the middle and light around the outside. Nobody chose that. Every box is right on its own, and the page is still wrong.

Switch to **Gap** or **Outline** and look again. My rule for this is short: every line has one owner.

## Why the line doubles

In CSS, each box paints its own border. Boxes know nothing about their neighbors. Put two 1 pixel borders next to each other and you get 2 pixels.

```css
.cell { border: 1px solid var(--line); }
```

The usual fix is to remove one side from some of the boxes. That works until the order changes, or the page gets narrow and four columns become two. Then the wrong boxes are missing a side.

## Let the ground draw the line

This is the way I use most. Paint the parent in the line color. Leave 1 pixel between the children. The line is the parent showing through.

```css
.grid {
  display: grid;
  gap: 1px;
  padding: 1px;
  background: var(--line);
}
.cell { background: var(--surface); }
```

The children draw no lines at all, so they cannot double one. Move them, sort them, change the number of columns, and every line is still 1 pixel.

You also get the corners for free. Round the children a little and the same color shows in each notch. The frame, the lines and the corners all come from one layer, so they always agree. Changing to dark mode means changing two colors.

It has one catch. If the last row is not full, the empty place shows the parent as a solid block. Put an empty cell there, or use the next way.

## Let two outlines share a place

An outline sits outside its box and takes up no room. Leave a 1 pixel gap, and the outlines of two neighbors land on the same pixel.

```css
.grid { display: grid; gap: 1px; padding: 1px; }
.cell { outline: 1px solid var(--line); }
```

An empty place stays empty here, which is nice for a last row that is not full. Use a solid color, though. Two see-through outlines on one spot add up, and your inside lines come out darker than the outside ones.

## Give the bug a name

"Make this feel cleaner" is hard to act on. When a line looks off, I say which of these four it is:

- **Doubled.** Two boxes drew the same edge.
- **Stacked.** A see-through line lies on top of another one and gets darker.
- **Missing.** Two pieces should meet and they do not.
- **Invisible.** The line is there, but too faint to do its job.

Each name points to its own fix. A person can find them by eye. A script can find them too, by reading where every box landed on the page and comparing the edges.

## Look at the picture, too

My tests got much better when each part of a project had clear rules. They still could not tell me that something looked wrong. That only shows up in the picture.

So the loop is: change it, open it, look, measure, then run the tests again. Looking finds the problem. Measuring turns "this looks off" into a number you can fix.

## Before you ship a grid

Ask these three things before you style anything:

1. Who draws the long lines on the outside?
2. Who draws the lines between the cells?
3. What sits on top?

If two parts of the page give the same answer, you have found your doubled line.

## Sources

- [CSS Grid Layout](https://www.w3.org/TR/css-grid/), W3C, for how gaps work
- [CSS Backgrounds and Borders](https://www.w3.org/TR/css-backgrounds-3/), W3C
- [My note on tests and looking at the picture](https://x.com/kevskgs/status/2094193515081400649)
