#!/usr/bin/env python3
"""tuck.py <in.png> <out.png> [--u0 U] [--foot V] (12-10 finish; the redline lane's tuck.py, its box made a parameter).

The render (u U..1-U from v 0.086, its width / (1 - 2U) px per card width; U -0.066 by default, the Panorama box) passes
behind the top bar's lower edge (alpha ramps 0 -> 1 over v 0.1418..0.1465) and behind the text panel's top edge at the
window's foot (alpha ramps 1 -> 0 over v FOOT-0.0055..FOOT; FOOT 0.702, the text panel's top edge on the face at 333
css px), so the ring's near rim passes behind the panel in one clean line and keepout-cut.py has no notch to cut round
the trait plate."""
import sys
import numpy as np
from PIL import Image
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
foot, u0 = opt('--foot', 0.702), opt('--u0', -0.066)
args = [a for a in args if not a.replace('.', '').replace('-', '').isdigit()]
im = Image.open(args[0]).convert('RGBA'); a = np.asarray(im).copy()
PPW = a.shape[1] / (1 - 2 * u0); y = (np.arange(a.shape[0]) + 0.5) / PPW + 0.086
k = np.clip((y - 0.1418) / (0.1465 - 0.1418), 0, 1) * np.clip((foot - y) / 0.0055, 0, 1)
before = int((a[..., 3] > 8).sum())
a[..., 3] = (a[..., 3] * k[:, None]).round().astype(np.uint8)
Image.fromarray(a, 'RGBA').save(args[1])
print('tuck', args[1], 'alpha px removed above the bar and below the foot', before - int((a[..., 3] > 8).sum()))
