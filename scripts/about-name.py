#!/usr/bin/env python3
"""The name /about is set in (About.astro): "Kevin" and "Liu" in the site's face, Katagami Round at its heaviest, as
outlines. Written once into src/lib/name.gen.mjs, checked in, and run again only when the face or the name changes:

    python3 scripts/about-name.py

Each word is one path in thousandths of an em (WebKit draws nothing from a mask whose viewBox is under a unit tall), y
down, its origin at the top left of the box both words share: from the highest ink of either word to the baseline, so the two words stand on one baseline and keep one height on one line or two. The
page masks each word's strip of posters with its path, so the letters are drawn before any font loads and never move
when it does. Kerning is the face's own (GPOS pair adjustments)."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / 'public/fonts/katagami-round-site.woff2'
OUT = ROOT / 'src/lib/name.gen.mjs'
WORDS = ['Kevin', 'Liu']
WGHT = 900

font = instantiateVariableFont(TTFont(FONT), {'wght': WGHT})
upm = font['head'].unitsPerEm
cmap = font.getBestCmap()
gs = font.getGlyphSet()
hmtx = font['hmtx']


def pair_kern(a, b):
    """the x advance adjustment GPOS gives the pair (a, b), in font units"""
    if 'GPOS' not in font:
        return 0
    gpos = font['GPOS'].table
    for fi in gpos.FeatureList.FeatureRecord:
        if fi.FeatureTag != 'kern':
            continue
        for li in fi.Feature.LookupListIndex:
            lk = gpos.LookupList.Lookup[li]
            subs = lk.SubTable
            for st in subs:
                if lk.LookupType == 9:
                    st = st.ExtSubTable
                if getattr(st, 'LookupType', 2) != 2 or not hasattr(st, 'Format'):
                    continue
                if a not in st.Coverage.glyphs:
                    continue
                if st.Format == 1:
                    ps = st.PairSet[st.Coverage.glyphs.index(a)]
                    for pv in ps.PairValueRecord:
                        if pv.SecondGlyph == b:
                            return getattr(pv.Value1, 'XAdvance', 0) or 0
                elif st.Format == 2:
                    c1 = st.ClassDef1.classDefs.get(a, 0)
                    c2 = st.ClassDef2.classDefs.get(b, 0)
                    v = st.Class1Record[c1].Class2Record[c2].Value1
                    x = getattr(v, 'XAdvance', 0) or 0
                    if x:
                        return x
    return 0


class OutlinePen(SVGPathPen):
    """Relative quadratic curves keep the Round wordmark within the inline page budget."""
    def _qCurveToOne(self, control, end):
        # Round absolute endpoints first so the relative offsets never accumulate error.
        x, y = round(self._lastX), round(self._lastY)
        delta = [v for a, b in (control, end) for v in (round(a) - x, round(b) - y)]
        self._commands.append('q' + ' '.join(map(str, delta)).replace(' -', '-'))
        self._lastCommand = 'q'
        self._lastX, self._lastY = end


def word(text):
    """the word's outline in font units, y up, from x 0 at the pen's start, and its ink bounds"""
    pen = SVGPathPen(gs)
    bp = BoundsPen(gs)
    x = 0
    names = [cmap[ord(c)] for c in text]
    for i, g in enumerate(names):
        gs[g].draw(TransformPen(pen, (1, 0, 0, 1, x, 0)))
        gs[g].draw(TransformPen(bp, (1, 0, 0, 1, x, 0)))
        x += hmtx[g][0] + (pair_kern(g, names[i + 1]) if i + 1 < len(names) else 0)
    return pen, bp.bounds


raw = {w: word(w) for w in WORDS}
top = max(b[3] for _, b in raw.values())
bottom = min(b[1] for _, b in raw.values())
H = top - bottom
r = lambda v: round(v / upm, 4)
words = []
for w in WORDS:
    _, (x0, y0, x1, y1) = raw[w]
    # the outline again, in thousandths of an em, y down, with its left ink edge at x 0 and the shared top at y 0
    pen = OutlinePen(gs, ntos=lambda v: str(round(v)))
    x = 0
    names = [cmap[ord(c)] for c in w]
    for i, g in enumerate(names):
        gs[g].draw(TransformPen(pen, (1000 / upm, 0, 0, -1000 / upm, 1000 * (x - x0) / upm, 1000 * top / upm)))
        x += hmtx[g][0] + (pair_kern(g, names[i + 1]) if i + 1 < len(names) else 0)
    words.append({'text': w, 'w': r(x1 - x0), 'd': pen.getCommands()})

# the space between the words on one line: "Liu"'s left side bearing, a space and "n"'s right side bearing, as set
n, L = cmap[ord('n')], cmap[ord('L')]
gap = (hmtx[n][0] - raw['Kevin'][1][2] + sum(hmtx[cmap[ord(c)]][0] for c in 'Kevi') + hmtx[cmap[ord(' ')]][0] + raw['Liu'][1][0])
data = {'wght': WGHT, 'h': r(H), 'gap': r(gap), 'words': words}
OUT.write_text(
    '// Written by scripts/about-name.py: "Kevin" and "Liu" in Katagami Round ' + str(WGHT) + ' as outlines (d, in thousandths of an\n'
    "// em, y down), each from its left ink edge, both from the highest ink of either to the baseline. w, h and gap (the\n"
    '// space between the words on one line) are in em. Checked in; run the script again when the face or the name changes.\n'
    '/** @type {{ wght: number, h: number, gap: number, words: { text: string, w: number, d: string }[] }} */\n'
    'export default ' + json.dumps(data, indent=1) + ';\n'
)
print('name:', data['h'], data['gap'], [(x['text'], x['w'], len(x['d'])) for x in words])
