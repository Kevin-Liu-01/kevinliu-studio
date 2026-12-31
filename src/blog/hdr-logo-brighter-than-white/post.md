In August I was scrolling LinkedIn on my MacBook Pro when one company logo lit up like a lamp. The white cards around it went dim while it was on screen. They came back when it scrolled away.

I took a screenshot. It showed a plain white logo.

The toy has my own mark in it twice, and both copies hold the same pixels. Press **Pull out the profile** and the bright one goes back to normal. All you removed was 9,194 bytes from the front of the file.

## The bytes that do it

A JPEG can carry a color profile, a note that tells the screen how to read the numbers in the picture. This one is called "Rec2020 Gamut with PQ Transfer". Most of it is a big lookup table. The part that matters is 12 bytes long and holds four numbers: 9, 16, 0, 1.

The 16 is the trick. It says to read the picture with the PQ curve, the one HDR video uses.

- In a normal picture, the top value, 255, means the white of the page.
- In a PQ picture, 255 means 10,000 nits. That is an amount of light, and no laptop can make it.

So the screen gives all it has. Apple rates the MacBook Pro's best screens at 1,600 nits for the brightest parts of HDR. In the usual setup for mixing the two, page white sits at 203 nits. That leaves the logo with up to 7.9 times the light of the page around it.

## Why the page seemed to dim

The profile can only change its own picture. LinkedIn's cards were drawn the same as always.

I think my eyes did the rest. Something brighter than white came into view, so white started to look gray. I have not measured whether macOS also turns the page down. That takes a light meter.

If your screen has no HDR, the toy acts this out by dimming the page. If it does, the toy shows you the real file.

## Make one

Save an ordinary JPEG and put the profile right after its first two bytes. That is all my converter does:

```js
const name = new TextEncoder().encode('ICC_PROFILE\0');
const size = 2 + name.length + 2 + profile.length;
const block = new Uint8Array([
  0xff, 0xe2, size >> 8, size & 255, // the block and its length
  ...name, 1, 1, // part 1 of 1
  ...profile,
]);
const hdr = new Blob([jpeg.slice(0, 2), block, jpeg.slice(2)]);
```

`jpeg` and `profile` are both a `Uint8Array`. The block has room for a profile of about 65 KB, and this one is 9 KB.

## Use it on a flat logo only

The new curve changes every pixel. Dark grays get darker, and light ones shoot up. The last step, from 254 to 255, is a jump of 367 nits.

A black and white mark has almost no grays, so it survives. A photo or a gradient falls apart. Keep your text normal too.

## Why it often fails

The profile only works if nobody rewrites the file. I ran a tagged JPEG through eleven common steps:

- `jpegtran`, Pillow and `cwebp` drop the profile unless you ask them to keep it.
- `sips` and `ffmpeg` keep it.
- A canvas in Chromium changes the pixels and writes a normal profile instead.

Upload pipelines are built from steps like these, so each site is its own answer. Tom Nick reports that it survives as a LinkedIn company logo. I have not tested other sites myself.

To check a logo that glows, read the bytes at the front of its file. The pixels will look perfectly normal.

## Sources

- [Abuse HDR images for marketing](https://tn1ck.com/blog/abuse-hdr-images-for-marketing), Tom Nick
- [The ICC profile specification](https://www.color.org/specification/ICC.1-2022-05.pdf), International Color Consortium
- [H.273](https://www.itu.int/rec/T-REC-H.273), what 9, 16, 0 and 1 mean, ITU
- [HDR production practices](https://www.itu.int/pub/R-REP-BT.2408), where 203 nits comes from, ITU
- [MacBook Pro specs](https://www.apple.com/macbook-pro/specs/), Apple
- [lymui](https://github.com/shigedangao/lymui), which I read while building the first converter
