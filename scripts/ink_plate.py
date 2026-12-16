"""Turn a public-domain engraving into a one-ink alpha mask (WebP).

The page prints the mask in any ink with CSS `mask-image`, so one file works
in both themes. Ink = how far each pixel is from the paper colour.

    python scripts/ink_plate.py SRC OUT --width 1600 [--crop l,t,r,b] [--lo 40 --hi 200]
"""
import argparse

import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--width", type=int, default=1400)
ap.add_argument("--crop", help="l,t,r,b in source pixels")
ap.add_argument("--lo", type=float, default=30, help="distance from paper that starts to print")
ap.add_argument("--hi", type=float, default=190, help="distance from paper that prints solid")
args = ap.parse_args()

im = Image.open(args.src).convert("RGB")
if args.crop:
    im = im.crop(tuple(int(v) for v in args.crop.split(",")))
im.thumbnail((args.width, args.width * 4), Image.LANCZOS)
rgb = np.asarray(im).astype(np.float32)
# Paper = the brightest common colour: the 97th percentile of each channel.
paper = np.percentile(rgb.reshape(-1, 3), 97, axis=0)
dist = np.sqrt(((rgb - paper) ** 2).sum(-1))
alpha = np.clip((dist - args.lo) / (args.hi - args.lo), 0, 1) ** 0.9
out = np.zeros((*alpha.shape, 4), np.uint8)
out[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(out, "RGBA").save(args.out, "WEBP", quality=80, alpha_quality=55, method=6)
print(args.out, im.size)
