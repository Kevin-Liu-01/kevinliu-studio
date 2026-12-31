Pick up a block. The grid lights up and shows you where that block may go, and the others move out of its way. Let go, and it lands there.

I used to think a grid was the faint blue overlay you turn on when the page already looks mostly right. That is the least interesting version. A grid is a set of places you choose before the things arrive.

Now press **None** and drop the blocks anywhere. Every spot is allowed, so you have to think about every spot.

## Lined up is only the start

Two things can share an edge and still have nothing to do with each other. A good grid does more than line things up. It answers the same questions the same way every time: where a caption starts, how a picture grows, which numbers sit side by side, and what happens on a small screen.

## Pick the grid that fits the content

Each kind answers its own question.

- **Columns.** What should be read side by side? Good for text, notes and pictures together.
- **Modules.** Columns that also have rows. Good for a shop, a gallery, or anything people compare.
- **Axis.** Everything lines up on a slanted line. Good for content with a direction, like a route or a change over time.
- **Radial.** Everything turns around one center. I use it rarely, and only when the content has a center.
- **Hierarchy.** What matters most gets the most room, and the edges come after. Good for a news page or a dashboard.

The mistake is choosing by looks. Twelve equal cards can be a grid and still say nothing. If you can swap any two of them and nothing changes, you may only be decorating.

## Show the rule, then break into color

This way of teaching comes from [a 15 second reel by Lorem Ipsum](https://www.instagram.com/reel/DctysVMyrCC/). I went through all 448 frames of it. Every time, it names the grid, draws its lines, and only then puts a poster inside. You see the rule first, and then you see what the rule lets you do.

## The Swiss used it to move faster

The posters people think of come from Switzerland after the war. Poster House in New York has [a fine exhibition about them](https://swissgrid.posterhouse.org/), and it is careful to say that grids are far older than that.

What I like is how much work the grid does in them:

- A 1960 poster against noise turns its whole grid by 50 degrees. It feels loud before you read it.
- Armin Hofmann's 1964 poster for the Basel city theater keeps a box for the schedule, so it could be updated through the year.
- Karl Gerstner called his grids "programmes". A program makes many answers from one set of rules.

None of the posters in that show use Helvetica, by the way. The rules did the work.

## On a phone, change the grid

Twelve columns should almost never become twelve tiny columns. A page can use twelve on a desktop, six on a tablet and one on a phone. The number can change. What I keep, in this order:

1. Lines of text that are easy to read.
2. A picture next to the words about it.
3. Numbers you compare, side by side.
4. A clear order to read in.
5. Edges that line up because it looks nice.

CSS Grid helps, because the order in the code can stay the same while the layout changes. The toy does this too. It has six columns on a wide screen and four on a phone.

Keep the measurements in one place:

```css
.page {
  --columns: 6;
  --gutter: 16px;
  display: grid;
  grid-template-columns: repeat(var(--columns), 1fr);
  gap: var(--gutter);
}
```

If you draw an overlay to check your work, let it read the same two numbers. Then it cannot lie to you.

## How I judge one

- Can I say why these two edges meet?
- Can I change the gap without fixing six other things?
- Can the picture grow and keep its caption?
- Does it still read in order on a phone, and with a keyboard?

If the answer is yes, the grid is working. It gives you a lot of moves, and all of them are good.

## Sources

- [The grid reel](https://www.instagram.com/reel/DctysVMyrCC/), Lorem Ipsum
- [The Swiss Grid](https://swissgrid.posterhouse.org/), Poster House
- [Details that make interfaces feel better](https://jakub.kr/writing/details-that-make-interfaces-feel-better), Jakub Krehel
