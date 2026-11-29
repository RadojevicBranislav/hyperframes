"""Contact sheets of the rendered match-cut stills. usage: python mc_sheet.py"""
import os
from PIL import Image, ImageDraw

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mc_stills')
W, H, COLS = 480, 270, 5
frames = [f for f in range(65) if os.path.exists(os.path.join(D, f'f{f:03d}.png'))]


def sheet(sel, name):
    out = Image.new('RGB', (W * COLS, H * ((len(sel) + COLS - 1) // COLS)), (255, 0, 255))
    for i, f in enumerate(sel):
        im = Image.open(os.path.join(D, f'f{f:03d}.png')).convert('RGB').resize((W, H))
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 34, 14], fill=(0, 0, 0))
        d.text((4, 2), f'{f:02d}', fill=(255, 255, 255))
        out.paste(im, ((i % COLS) * W + 0, (i // COLS) * H))
    out.save(os.path.join(D, name))


import re
s = open(os.path.join(D, '..', '..', 'remotion', 'src', 'matchcut.tsx'), encoding='utf8').read()
cuts = [int(x) for x in re.findall(r'from: (\d+), dur', s)]
sheet(cuts, 'sheet_cuts.png')
sheet(frames, 'sheet_all.png')
# lock check: average of the marker box over all word frames (a sharp, single-position block means no jitter)
