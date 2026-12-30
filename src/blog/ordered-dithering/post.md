That ball has two colors in it. Every shade you see is a crowd of dots, and your eye does the mixing.

Pull **Dots** all the way down and you can read the trick. Each cell holds a number. If the picture is darker than the number, the cell turns on. That is the whole algorithm.

## Two colors, seventeen shades

A screen that can only print ink or paper has no way to print 37 percent gray. Pick the nearest color for each spot and you get a hard edge, which is the first setting on the toy.

Dithering spends the error across neighbors instead. In a patch that should be 37 percent dark, about 37 of every 100 cells turn on. Step back and the patch looks gray.

The numbers come from a Bayer matrix. It lists every cell in a small tile in an order that keeps the dots as far apart as they can be, so a tone fills in evenly as it gets darker. A 4 by 4 tile has 16 numbers, which gives 17 levels, counting empty. An 8 by 8 tile gives 65, and a finer pattern.

```js
const threshold = (bayer[y % 4][x % 4] + 0.5) / 16;
const ink = tone < threshold;
```

Nothing is random. The same picture always makes the same dots.

## The same thing on a GPU

Each cell needs only its own position and tone, so every pixel can be worked out at once. That makes ordered dithering a natural fit for a fragment shader.

```glsl
ivec2 cell = ivec2(mod(gl_FragCoord.xy / size, 4.0));
float threshold = (bayer[cell.y * 4 + cell.x] + 0.5) / 16.0;
vec3 color = mix(paper, ink, step(tone, threshold));
```

Keep that `size`. `gl_FragCoord` counts device pixels, so without it your pattern is half the size on a sharp screen as on a dull one.

## When to pick something else

**Error diffusion**, such as Floyd-Steinberg, pushes each pixel's error onto the ones after it. It holds onto more detail and hides the grid. Each pixel has to wait for the last, though, and a small change can ripple across the whole picture, so it shimmers in motion. I use it for still images.

**Noise** hides the grid too. Use a fixed blue noise texture. Fresh random numbers every frame will crawl.

**Ordered** wins when the picture moves, when it has to be the same every time, or when you want people to see the pattern. I usually want them to see the pattern.

## What goes wrong

- **The middle looks too dark or too light.** Image values are stored on a curve, so half the number is a lot less than half the light. Convert to linear light first if you want a true tone. Skip it if you like how it looks, and know that you skipped it.
- **Small type falls apart.** Keep words as real text over the effect.
- **It drains a battery.** Draw when something changes. This toy repaints when you move the light and does nothing the rest of the time.
- **It flashes when the window resizes.** Setting a canvas's width clears it, so draw again in the same breath.

To check a new one, feed it flat 50 percent gray. Exactly half the cells in every tile should be on. If they are not, the matrix is wrong, and no pretty picture will tell you that.

## Sources

- [The OpenGL Shading Language specification](https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.4.60.html), Khronos
- [Non-text contrast](https://www.w3.org/WAI/WCAG21/understanding/non-text-contrast.html), W3C
- [Dithermark](https://dithermark.com), a good place to try every method on your own photo
