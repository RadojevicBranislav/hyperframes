# Cut a person out of a frame with rembg (BiRefNet portrait) and decontaminate edge colours.
# usage: venv python -I cutout.py out_dir in1.png [in2.png ...]
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ["U2NET_HOME"] = os.path.join(HERE, "models")
import numpy as np
from PIL import Image
from rembg import new_session, remove
from pymatting import estimate_foreground_ml
from scipy import ndimage

MODEL = "birefnet-portrait"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
session = new_session(MODEL)
for path in sys.argv[2:]:
    im = Image.open(path).convert("RGB")
    mask = np.asarray(remove(im, session=session, only_mask=True), dtype=np.float64) / 255.0
    mask = np.clip((mask - 0.04) / 0.92, 0, 1)
    # keep only the biggest connected blob (drops chair backs / stray props)
    lab, n = ndimage.label(mask > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(mask), lab, range(1, n + 1))
        keep = ndimage.binary_dilation(lab == (1 + int(np.argmax(sizes))), iterations=12)
        mask *= keep
    rgb = np.asarray(im, dtype=np.float64) / 255.0
    fg = estimate_foreground_ml(rgb, mask)
    rgba = np.dstack([np.clip(fg, 0, 1), mask])
    name = os.path.splitext(os.path.basename(path))[0] + "_cutout.png"
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(out, name))
    print("ok", name, flush=True)
