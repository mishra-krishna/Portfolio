"""Place the 58 tools on the Tools map. Run once after editing site/skills.json; the build refuses stale output.

    python3 -m venv venv && venv/bin/pip install fastembed openTSNE contourpy
    venv/bin/python scripts/embed_tools.py

Besides positions it records the t-SNE run (the map's intro replays it), the density contours and region labels.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from fastembed import TextEmbedding
import contourpy
from openTSNE import TSNE

ROOT = Path(__file__).resolve().parent.parent
MODEL = 'BAAI/bge-small-en-v1.5'
NEAR = 5


def text(entry):
    return entry['name'] + '. ' + entry['meaning']


groups = json.loads((ROOT/'site/skills.json').read_text())
entries = [e for g in groups for e in g['entries']]
group_of = [g['slug'] for g in groups for _ in g['entries']]
vectors = np.array(list(TextEmbedding(MODEL).embed([text(e) for e in entries])))
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
similarity = vectors @ vectors.T
np.fill_diagonal(similarity, -1)

# Record every 10th iteration: 250 with early exaggeration, then 750 more.
run = []


def record(iteration, error, embedding):
    run.append((float(error), np.array(embedding)))


tsne = TSNE(perplexity=8, metric='cosine', initialization='pca', random_state=0, neighbors='exact',
            negative_gradient_method='bh', early_exaggeration_iter=250, n_iter=750,
            callbacks=record, callbacks_every_iters=10)
raw = np.array(tsne.fit(vectors))
low, high = raw.min(0), raw.max(0)
xy = (raw - low) / (high - low) * 92 + 4

# Labels must not collide. Boxes are in % of a ~540px map with 11.5px type (≈1.2% per character).
# Each round picks the clearer side for every label, then nudges colliding dots apart, mostly vertically.
widths = [len(e['name']) * 1.2 + 1.5 for e in entries]
side = ['right'] * len(entries)


def box(i, s):
    x, y = xy[i]
    return (x - 1, x + 1 + widths[i], y - 1.8, y + 1.8) if s == 'right' else (x - 1 - widths[i], x + 1, y - 1.8, y + 1.8)


def overlap(a, b):
    return max(0, min(a[1], b[1]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[2], b[2]))


for _ in range(400):
    for i in range(len(xy)):
        cost = {s: sum(overlap(box(i, s), box(j, side[j])) for j in range(len(xy)) if j != i)
                   + (1e3 if box(i, s)[1] > 99.5 or box(i, s)[0] < .5 else 0) for s in ('right', 'left')}
        side[i] = min(cost, key=cost.get)
    clashes = 0
    for i in range(len(xy)):
        for j in range(i + 1, len(xy)):
            a, b = box(i, side[i]), box(j, side[j])
            if overlap(a, b):
                clashes += 1
                dy = (min(a[3], b[3]) - max(a[2], b[2])) / 2 + .1
                up, down = (i, j) if xy[i][1] <= xy[j][1] else (j, i)
                xy[up][1] -= dy
                xy[down][1] += dy
    xy = np.clip(xy, 3, 97)
    if not clashes:
        break
print('label clashes left:', clashes)

nearest = np.argsort(-similarity, axis=1)[:, :NEAR]
tools = {e['slug']: {'x': round(float(x), 2), 'y': round(float(y), 2), 'side': side[i],
                     'near': [entries[k]['slug'] for k in nearest[i]],
                     'sims': [round(float(similarity[i, k]), 2) for k in nearest[i]],
                     'text_sha': hashlib.sha1(text(e).encode()).hexdigest()}
         for i, (e, (x, y)) in enumerate(zip(entries, xy))}

# The replay: each recorded frame scaled so its middle 80% spans what it does in the final map; a few outliers clip.
lo, hi = np.percentile(xy, 10, 0), np.percentile(xy, 90, 0)
frames = []
for _, f in run[::2]:
    a, b = np.percentile(f, 10, 0), np.percentile(f, 90, 0)
    frames.append(np.clip((f - a) / (b - a) * (hi - lo) + lo, 2, 98))
frames.append(xy)  # the last frame is the placed map, labels relaxed
kl = [round(e, 3) for e, _ in run[::2]] + [round(run[-1][0], 3)]
iters = [10 * (k + 1) for k in range(0, len(run), 2)] + [10 * len(run)]

# Density of tools as contour lines, and each folder's name at the peak of its own density.
grid = np.linspace(0, 100, 121)
gx, gy = np.meshgrid(grid, grid)


def density(points, sigma):
    return sum(np.exp(-((gx - x) ** 2 + (gy - y) ** 2) / (2 * sigma ** 2)) for x, y in points)


field = density(xy, 7)
lines = contourpy.contour_generator(grid, grid, field)
contours = []
for level in (.3, .52, .76):
    for line in lines.lines(level * field.max()):
        points = [line[0]]
        for p in line[1:]:
            if np.hypot(*(p - points[-1])) > .6:
                points.append(p)
        if len(points) > 3:
            contours.append('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in points))
# Folder names sit where their own tools are densest, in a gap clear of every label.
labels = [box(i, side[i]) for i in range(len(xy))]
regions = []
for g in groups:
    peak = density([xy[i] for i in range(len(xy)) if group_of[i] == g['slug']], 9)
    peak /= peak.max()
    w = len(g['short']) * 1.9 / 2
    best, where = -1e9, None
    for yi, y in enumerate(grid):
        for xi, x in enumerate(grid):
            name = (x - w, x + w, y - 2.4, y + 2.4)
            if name[0] < 2 or name[1] > 98 or y < 4 or y > 96 or peak[yi, xi] < .3:
                continue
            clash = sum(overlap(name, b) for b in labels) + sum(overlap(name, r) for r in regions)
            score = peak[yi, xi] - .2 * clash
            if score > best:
                best, where = score, (x, y, name)
    labels.append(where[2])
    regions.append(where[2])
regions = [{'group': g['slug'], 'x': round((r[0] + r[1]) / 2, 1), 'y': round((r[2] + r[3]) / 2, 1)} for g, r in zip(groups, regions)]

assert len(run) == 100 and np.allclose(frames[-1], xy) and contours
assert all(t['sims'] == sorted(t['sims'], reverse=True) and 0 < t['sims'][-1] <= 1 for t in tools.values())
out = {'model': MODEL, 'projection': 't-SNE', 'tools': tools, 'contours': contours, 'regions': regions,
       'run': {'iters': iters, 'kl': kl, 'frames': [[round(float(v) * 10) for v in f.ravel()] for f in frames]}}
(ROOT/'site/tool-map.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'Wrote {len(tools)} tools to site/tool-map.json')
