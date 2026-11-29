"""Match-cut measuring: pad every raw crop to full size and find the exact ink box of "Karpathy".
usage: python mc_measure.py   -> ../remotion/public/matchcut/<id>.png
Ink boxes go to tools/mc_raw/boxes.json, which tools/mc_gen.py reads."""
import json, glob, os, re
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'mc_raw')
OUT = os.path.join(HERE, '..', 'remotion', 'public', 'matchcut')
boxes = {}
for jf in sorted(glob.glob(os.path.join(RAW, '*.json'))):
    if jf.endswith('boxes.json'):
        continue
    j = json.load(open(jf, encoding='utf8'))
    W, H = j['size']
    bg = tuple(int(float(v)) for v in re.findall(r'[\d.]+', j['bg'])[:3])
    shot = Image.open(jf[:-5] + '.raw.png').convert('RGB')
    canvas = Image.new('RGB', (W, H), bg)
    canvas.paste(shot, (round(j['offset'][0]), round(j['offset'][1])))
    a = np.asarray(canvas).astype(np.int16)
    w = j['word']
    x0, x1 = int(round(w['x'])), int(round(w['x'] + w['w']))
    y0, y1 = int(w['y'] - 0.04 * w['h']), int(w['y'] + 1.04 * w['h'])
    mark = Image.new('RGB', (W, H), (0, 0, 0))
    mark.paste(Image.open(jf[:-5] + '.mark.png').convert('RGB'), (round(j['offset'][0]), round(j['offset'][1])))
    m = np.asarray(mark).astype(np.int16)
    green = (m[:, :, 1] > 240) & (m[:, :, 0] < 20) & (m[:, :, 2] < 20)
    if green.sum() > 3000:  # exact position of the word in the picture
        gy, gx = np.where(green)
        x0, x1, y0, y1 = int(gx.min()), int(gx.max()) + 1, int(gy.min()), int(gy.max()) + 1
    else:
        print('  no highlight, using DOM rect:', j['id'])
    reg = a[y0:y1, x0:x1]
    # local background = most common colour inside the word rect
    q = (reg // 8).reshape(-1, 3)
    vals, counts = np.unique(q, axis=0, return_counts=True)
    local = vals[counts.argmax()] * 8 + 4
    ink = np.abs(reg - local).max(axis=2) > 90
    # drop rows that are solid lines (borders, underlines spanning the whole word)
    ink[ink.mean(axis=1) > 0.97] = False
    rows = np.where(ink.any(axis=1))[0]
    cols = np.where(ink.any(axis=0))[0]
    # runs of inked rows; keep the tallest (ignores slivers of neighbouring lines and underlines)
    runs = np.split(rows, np.where(np.diff(rows) > 3)[0] + 1)
    run = max(runs, key=len)
    sub = ink[run[0]:run[-1] + 1]
    bottoms = [np.where(sub[:, c])[0].max() for c in range(sub.shape[1]) if sub[:, c].any()]
    hist = np.bincount(bottoms)
    base = int(hist.argmax()) + int(run[0]) + 1
    cap = int(run[0])
    box = {'x0': x0 + int(cols[0]), 'x1': x0 + int(cols[-1]) + 1, 'cap': y0 + cap, 'base': y0 + base, 'bottom': y0 + int(run[-1]) + 1,
           'lum': int(local.mean()), 'url': j['url']}
    canvas.save(os.path.join(OUT, j['id'] + '.png'), optimize=True)
    boxes[j['id']] = box
    print(f"{j['id']:18s} w={box['x1']-box['x0']:4d} cap={box['base']-box['cap']:4d} desc={box['bottom']-box['base']:3d} ratio={(box['x1']-box['x0'])/(box['base']-box['cap']):.2f} lum={box['lum']}")
json.dump(boxes, open(os.path.join(RAW, 'boxes.json'), 'w'), indent=1)
