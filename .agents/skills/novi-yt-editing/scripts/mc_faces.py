"""Match-cut ending: three face frames, scaled and rotated so both eyes land on the same screen points.
usage: python mc_faces.py  -> ../remotion/public/matchcut/face_*.jpg"""
import math, os, subprocess
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, '..')
OUT = os.path.join(P, 'remotion', 'public', 'matchcut')
EYE_DIST, EYE_X, EYE_Y = 150.0, 960.0, 305.0
# (name, source, time in s or None, left eye, right eye) in 1920x1080 source px
FACES = [
    ('face_aiday', 'remotion/public/clips/10_tesla_aiday_closeup.mp4', 1.0, (881, 235.5), (968, 239)),
    ('face_seq26', 'remotion/public/clips/06_sequoia2026_closeup.mp4', 1.0, (855, 269), (940, 278.5)),
    ('face_seq24', 'assets/photos/karpathy_sequoia2024_frame_1080p.png', None, (1020, 267), (1128, 275)),
]
for name, src, t, l, r in FACES:
    path = os.path.join(P, src)
    if t is not None:
        tmp = os.path.join(HERE, 'mc_raw', name + '.src.png')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', tmp], check=True,
                       creationflags=0x08000000)
        path = tmp
    im = Image.open(path).convert('RGB')
    mx, my = (l[0] + r[0]) / 2, (l[1] + r[1]) / 2
    s = EYE_DIST / math.hypot(r[0] - l[0], r[1] - l[1])
    a = math.atan2(r[1] - l[1], r[0] - l[0])
    # PIL wants the inverse map: output px -> source px
    c, sn = math.cos(a) / s, math.sin(a) / s
    coef = (c, -sn, mx - c * EYE_X + sn * EYE_Y, sn, c, my - sn * EYE_X - c * EYE_Y)
    outside = [(x, y) for x in (0, 1920) for y in (0, 1080)
               if not (-1 <= coef[0] * x + coef[1] * y + coef[2] <= im.width + 1 and -1 <= coef[3] * x + coef[4] * y + coef[5] <= im.height + 1)]
    out = im.transform((1920, 1080), Image.AFFINE, coef, resample=Image.BICUBIC)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=45, threshold=2))
    out.save(os.path.join(OUT, name + '.jpg'), quality=94)
    print(name, 'scale', round(s, 2), 'tilt', round(math.degrees(a), 1), 'corners outside', outside)
