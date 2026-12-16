"""Print SVG <rect>s for the machine's low-resolution reading of part of a plate.

Each cell is the plate mask averaged over that cell, quantised to five ink levels (classes px0..px4),
so the blocks really are the engraving at a coarser resolution. A few cells are the machine's own
colours (pxm mint, pxy yellow). The patch has a ragged staircase edge; output is deterministic.

    python scripts/pixel_patch.py site/assets/plates/switchboard.webp 640,288,896,448 16 > templates/pixels-switchboard.html
"""
import random
import sys

import numpy as np
from PIL import Image

src, box, cell = sys.argv[1], [int(v) for v in sys.argv[2].split(",")], int(sys.argv[3])
alpha = np.asarray(Image.open(src).split()[3], np.float32) / 255
x0, y0, x1, y1 = box
rng = random.Random(1893)
cols, rows = (x1 - x0) // cell, (y1 - y0) // cell
out = []
for r in range(rows):
    # ragged left and right edges, wider in the middle rows
    mid = 1 - abs(r - rows / 2) / (rows / 2)
    left = rng.randint(0, 3) + int((1 - mid) * 4)
    right = cols - rng.randint(0, 2) - int((1 - mid) * 2)
    for c in range(left, right):
        x, y = x0 + c * cell, y0 + r * cell
        level = min(4, int(alpha[y:y + cell, x:x + cell].mean() ** 2 * 5))
        roll = rng.random()
        cls = "pxm" if roll < 0.05 else "pxy" if roll < 0.1 else f"px{level}"
        out.append(f'<rect class="{cls}" x="{x}" y="{y}" width="{cell}" height="{cell}"/>')
assert out, "empty patch"
print(f'<g class="mk-pixels">{"".join(out)}</g>')
