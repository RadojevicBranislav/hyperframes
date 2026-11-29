"""Match cut: picks the sources, computes the screen transform that locks the word, writes the table into
remotion/src/matchcut.tsx (between the DATA markers) and bakes the yellow marker patch of every source.
usage: python mc_gen.py"""
import json, os, re
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'remotion', 'public', 'matchcut')
TSX = os.path.join(HERE, '..', 'remotion', 'src', 'matchcut.tsx')
B = json.load(open(os.path.join(HERE, 'mc_raw', 'boxes.json')))

# the lock: ink of "Karpathy" always spans exactly this box (screen px)
WORD_W, CAP_H, CX, CY = 430, 76, 960, 540
MARK = (CX - WORD_W // 2 - 16, CY - CAP_H // 2 - 20, WORD_W + 32, CAP_H + 20 + 36)  # x, y, w, h
YELLOW, INK = np.array([255, 220, 0.]), np.array([16, 16, 18.])

# (id, frames) in playing order, then the faces
WORDS = [
    ('wikipedia', 4), ('x_anthropic', 3), ('techcrunch', 3), ('arxiv', 3), ('fortune', 3), ('hn_item', 3),
    ('karpathy_ai', 3), ('gigazine', 3), ('lex', 3), ('x_vibe', 3), ('cc_cz', 3), ('neowin', 3), ('cs231n', 3),
    ('thebridge', 3), ('dwarkesh', 3), ('wikipedia_de', 3), ('gh_blog', 4),
]
FACES = [('face_aiday', 4), ('face_seq26', 4), ('face_seq24', 4)]

rows, at = [], 0
for name, n in WORDS:
    b = B[name]
    sx = WORD_W / (b['x1'] - b['x0'])
    want = CAP_H / (b['base'] - b['cap'])
    sy = min(max(want, 0.9 * sx), 1.12 * sx)
    tx = CX - WORD_W / 2 - b['x0'] * sx
    ty = CY - (b['cap'] + b['base']) / 2 * sy
    iw, ih = Image.open(os.path.join(PUB, name + '.png')).size
    assert tx <= 0 and ty <= 0 and tx + iw * sx >= 1920 and ty + ih * sy >= 1080, (name, 'does not cover the frame', tx, ty, sx, sy)
    assert sx <= 1.3 and sy <= 1.3, (name, 'upscaled too much', sx, sy)
    # marker patch in screen space: the page's own glyphs redrawn as near-black ink on yellow (any text or page colour)
    im = Image.open(os.path.join(PUB, name + '.png')).convert('RGB')
    x, y, w, h = MARK
    crop = np.asarray(im.transform((w, h), Image.AFFINE, (1 / sx, 0, (x - tx) / sx, 0, 1 / sy, (y - ty) / sy), resample=Image.BICUBIC)).astype(float)
    q, counts = np.unique((crop // 8).reshape(-1, 3), axis=0, return_counts=True)
    bg = np.median(crop.reshape(-1, 3)[(np.abs(crop.reshape(-1, 3) - (q[counts.argmax()] * 8 + 4)) < 12).all(axis=1)], axis=0)
    dist = np.linalg.norm(crop - bg, axis=2)
    text = np.median(crop[dist >= np.percentile(dist, 93)], axis=0)  # the colour of the letters
    a = np.clip(((crop - bg) @ (text - bg)) / ((text - bg) @ (text - bg)), 0, 1)
    a = np.clip((a - 0.07) / 0.83, 0, 1)[..., None]
    Image.fromarray((YELLOW * (1 - a) + INK * a).round().astype(np.uint8)).save(os.path.join(PUB, name + '.mark.png'))
    rows.append(f'  {{ id: "{name}", from: {at}, dur: {n}, sx: {sx:.5f}, sy: {sy:.5f}, tx: {tx:.2f}, ty: {ty:.2f}, w: {iw}, h: {ih} }},')
    print(f'{at:3d} {name:14s} {n}f sx={sx:.3f} sy={sy:.3f} {b["url"]}')
    at += n
faces = []
for name, n in FACES:
    faces.append(f'  {{ id: "{name}", from: {at}, dur: {n} }},')
    print(f'{at:3d} {name} {n}f')
    at += n
assert at == 65, at
data = ('// DATA (written by tools/mc_gen.py)\n'
        f'const MARK = {{ left: {MARK[0]}, top: {MARK[1]}, width: {MARK[2]}, height: {MARK[3]} }};\n'
        'const WORDS = [\n' + '\n'.join(rows) + '\n];\n'
        'const FACES = [\n' + '\n'.join(faces) + '\n];\n'
        '// END DATA')
s = open(TSX, encoding='utf8').read()
s = re.sub(r'// DATA \(written.*?// END DATA', lambda _: data, s, flags=re.S)
open(TSX, 'w', encoding='utf8', newline='\n').write(s)
