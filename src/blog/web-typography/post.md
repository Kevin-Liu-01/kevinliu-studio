You were about to press Read. Then the font showed up, the headline took another line, and your finger landed on Pay.

Press **Deliver the font** with each of the three settings. Only one of them leaves the page where it was.

## Fonts are always late

The words of a page arrive first. The font is a separate file, so it comes after. The browser has to do something in between, and `font-display` is how you tell it what.

- **Swap** shows the words at once in a font the device already has, then changes them over.
- **Block** hides the words for a moment and waits. The space it holds was measured with the other font, so the page can still jump.
- **Matched** is swap with a stand-in that has been resized to take the same room.

The jump happens because every font has its own widths. The same words in a wider font need another line, and everything below moves down.

## Match the stand-in

You can fix the size of the stand-in in CSS. This is the one this site uses for its bold text. It takes Arial Bold, which Macs and Windows PCs have, and stretches its measurements to fit Katagami:

```css
@font-face {
  font-family: "Katagami Round Fallback";
  src: local("Arial Bold");
  size-adjust: 102%;
  ascent-override: 95%;
  descent-override: 23.6%;
  line-gap-override: 0%;
}
```

`size-adjust` scales the letters. The other three set how tall a line is. The stand-in will never look the same, and it doesn't need to. It needs to break lines in the same places.

To check yours, turn off your web fonts and load the page. Note where the big lines break and how tall things are. Turn the fonts back on and compare.

## Give each font one job

I start with jobs, before sizes. One face for short, loud text. One for reading. One stand-in for when neither has arrived. If a font has no job, I take it out.

Size is only one way to make something matter. Weight, space, line length and position all work too. If every level changes all of them, nothing stands out and the next page is hard to build. Pick a few differences and repeat them.

A good test is to take away the color and the pictures. You should still know what to read first.

## Line length, line height, letter space

These three move together.

- Long lines need more space between them, because your eye travels further to find the next one. I aim for 65 to 70 letters in a line.
- Big headlines can sit tighter, since the lines are short.
- Small text needs more air, or the letters start to look alike.

So there is no perfect line height. There is one that fits this size at this width. Change the width and you have to look again.

## Let people change it

Some readers need more space between letters and lines, and they set it themselves. The [accessibility rules](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) ask that your page survives it: line height at 1.5 times the text size, space after a paragraph at 2 times, letters at 0.12 and words at 0.16.

You don't have to design with those numbers. Your page has to hold up when someone else does. The usual things that break:

- a box with a fixed height, which cuts off the last line
- a button that can't wrap its label
- a caption placed on top of a picture by hand

The fix is nearly always to let the box grow.

## Try it with ugly words

A headline you wrote for the mockup always fits. I test with the longest title I can imagine, on a narrow phone, in the stand-in font, with the wide spacing on. If that page is dull and readable, the type is doing its job.

## Sources

- [CSS Fonts Level 4](https://www.w3.org/TR/css-fonts-4/) and [Level 5](https://www.w3.org/TR/css-fonts-5/), W3C
- [Text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), W3C
- [Print size, typeface and line width with vision loss](https://pubmed.ncbi.nlm.nih.gov/17040418/), a study where all three changed reading speed
- [My first note on this](https://x.com/kevskgs/status/2081266135681610186)
