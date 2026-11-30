"""Place the 58 tools on the Tools map. Run once after editing site/skills.json; the build refuses stale output.

    python3 -m venv venv && venv/bin/pip install fastembed scikit-learn
    venv/bin/python scripts/embed_tools.py
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from fastembed import TextEmbedding
from sklearn.manifold import TSNE

ROOT = Path(__file__).resolve().parent.parent
MODEL = 'BAAI/bge-small-en-v1.5'
NEAR = 5


def text(entry):
    return entry['name'] + '. ' + entry['meaning']


entries = [e for g in json.loads((ROOT/'site/skills.json').read_text()) for e in g['entries']]
vectors = np.array(list(TextEmbedding(MODEL).embed([text(e) for e in entries])))
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
similarity = vectors @ vectors.T
np.fill_diagonal(similarity, -1)

xy = TSNE(n_components=2, perplexity=8, init='pca', random_state=0, metric='cosine').fit_transform(vectors)
xy = (xy - xy.min(0)) / (xy.max(0) - xy.min(0)) * 92 + 4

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

tools = {e['slug']: {'x': round(float(x), 2), 'y': round(float(y), 2), 'side': side[i],
                     'near': [entries[k]['slug'] for k in np.argsort(-similarity[i])[:NEAR]],
                     'text_sha': hashlib.sha1(text(e).encode()).hexdigest()}
         for i, (e, (x, y)) in enumerate(zip(entries, xy))}
out = {'model': MODEL, 'projection': 't-SNE', 'tools': tools}
(ROOT/'site/tool-map.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'Wrote {len(tools)} tools to site/tool-map.json')
