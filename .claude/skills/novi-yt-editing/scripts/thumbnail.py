# Build the thumbnail as three real layers (bg, person, text) with PIL, then flatten.
# usage: tools/venv/Scripts/python.exe -I tools/thumbnail.py cutout.png [out_dir]
# main: assets/photos/karpathy_sequoia2024_cutout.png (defaults)
# alt:  HEADW=440 HEADTOP=92, assets/photos/karpathy_dwarkesh2025_cutout_2160p.png, out_dir thumbnail/alt_dwarkesh
import os, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, ImageEnhance

P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(P, "remotion", "public", "fonts")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(P, "thumbnail")
LAYERS = os.path.join(OUT, "layers")
os.makedirs(LAYERS, exist_ok=True)
W, H = 1920, 1080
YELLOW = (255, 220, 0)

# Person framing in canvas pixels. The defaults push the hand mic of the source frame
# just below the bottom edge (head and shoulders only).
HEAD_TOP = int(os.environ.get("HEADTOP", "157"))  # y of the top of the hair
HEAD_CX = 500          # x of the head centre
PERSON_SCALE = float(os.environ.get("PSCALE", "0"))  # 0 = auto from HEAD_W
HEAD_W = float(os.environ.get("HEADW", "492"))       # target head width in px


def font(name, size, weight):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    f.set_variation_by_axes([weight])
    return f


# ---------------------------------------------------------------- background
CODE = r'''import numpy as np
class Value:
    def __init__(self, data, _children=(), _op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)
    def __add__(self, other):
        out = Value(self.data + other.data, (self, other), '+')
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out
class CausalSelfAttention(nn.Module):
    def forward(self, x):
        B, T, C = x.size()
        q, k, v = self.c_attn(x).split(self.n_embd, dim=2)
        att = (q @ k.transpose(-2, -1)) * (1.0 / math.sqrt(k.size(-1)))
        att = att.masked_fill(self.bias[:, :, :T, :T] == 0, float('-inf'))
        y = F.softmax(att, dim=-1) @ v
        return self.c_proj(y.transpose(1, 2).contiguous().view(B, T, C))
for step in range(max_iters):
    xb, yb = get_batch('train')
    logits, loss = model(xb, yb)
    optimizer.zero_grad(set_to_none=True)
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    optimizer.step()
    if step % eval_interval == 0:
        print(f"step {step}: loss {loss.item():.4f}")
def generate(self, idx, max_new_tokens, temperature=1.0, top_k=None):
    for _ in range(max_new_tokens):
        idx_cond = idx[:, -self.block_size:]
        logits = self(idx_cond)[0][:, -1, :] / temperature
        probs = F.softmax(logits, dim=-1)
        idx_next = torch.multinomial(probs, num_samples=1)
        idx = torch.cat((idx, idx_next), dim=1)
    return idx
'''.splitlines()


def background():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

    def glow(cx, cy, rx, ry):
        return np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))

    base = np.zeros((H, W, 3), np.float32) + np.array([4, 20, 13], np.float32)
    base += glow(480, 430, 640, 560)[..., None] * np.array([12, 84, 46], np.float32)
    base += glow(1400, 520, 900, 600)[..., None] * np.array([5, 40, 24], np.float32)
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

    rnd = random.Random(7)

    def code_layer(size, alpha, colors, blur, x_step, y_off):
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        f = font("JetBrainsMono-Variable.ttf", size, 500)
        lh = int(size * 1.62)
        for ci, x0 in enumerate(range(24 if size < 30 else -120, W, x_step)):
            col = Image.new("RGBA", (x_step - 36, H), (0, 0, 0, 0))
            cd = ImageDraw.Draw(col)
            i = rnd.randrange(len(CODE))
            y = -rnd.randrange(lh) + y_off
            while y < H:
                line = CODE[i % len(CODE)]
                a = int(alpha * rnd.uniform(0.45, 1.0))
                if rnd.random() < 0.06:
                    a = min(255, int(alpha * 1.8))
                cd.text((0, y), line, font=f, fill=rnd.choice(colors) + (a,))
                i += 1
                y += lh
            # fade the right end of every column so long lines dissolve instead of being chopped
            ramp = np.clip((col.width - np.arange(col.width)) / 150.0, 0, 1)
            ca = np.asarray(col.getchannel("A"), np.float32) * ramp[None, :]
            col.putalpha(Image.fromarray(ca.astype(np.uint8)))
            lay.alpha_composite(col, (max(x0, 0), 0), (max(-x0, 0), 0))
        return lay.filter(ImageFilter.GaussianBlur(blur)) if blur else lay

    greens = [(72, 214, 128), (72, 214, 128), (120, 240, 170), (46, 160, 100)]
    img.alpha_composite(code_layer(34, 34, greens, 3.2, 760, 9))
    img.alpha_composite(code_layer(21, 62, greens, 0, 540, 0))

    # vignette + a calmer zone behind the headline so it stays readable
    arr = np.asarray(img.convert("RGB"), np.float32)
    r = ((xx - W / 2) / (W * 0.70)) ** 2 + ((yy - H / 2) / (H * 0.74)) ** 2
    vig = 1.0 - np.clip(r - 0.25, 0, 1) * 0.72
    calm = glow(1360, 540, 640, 400)[..., None]
    soft = np.asarray(img.convert("RGB").filter(ImageFilter.GaussianBlur(5)), np.float32)
    arr = arr * (1 - calm * 0.55) + soft * 0.80 * calm * 0.55
    arr = arr * vig[..., None]
    noise = np.random.default_rng(3).normal(0, 1.1, (H, W, 1))
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8), "RGB")


# ---------------------------------------------------------------- person
def person(path):
    cut = Image.open(path).convert("RGBA")
    a = np.asarray(cut)[..., 3]
    rows = np.where((a > 128).sum(1) > 6)[0]
    top = rows[0]
    # head width: median width of the rows just below the hairline
    widths, centres = [], []
    bbox_w = np.where((a > 128).any(0))[0]
    span = int((bbox_w[-1] - bbox_w[0]) * 0.28)
    for y in range(top + span // 4, top + span, 4):
        xs = np.where(a[y] > 128)[0]
        widths.append(xs[-1] - xs[0])
        centres.append((xs[-1] + xs[0]) / 2)
    head_w, head_cx = float(np.percentile(widths, 80)), float(np.median(centres))
    s = PERSON_SCALE or HEAD_W / head_w
    print(f"head_w {head_w:.0f}px in source, scale {s:.3f}")
    big = cut.resize((round(cut.width * s), round(cut.height * s)), Image.LANCZOS)
    alpha = big.getchannel("A")
    rgb = big.convert("RGB")
    rgb = ImageEnhance.Brightness(rgb).enhance(float(os.environ.get("BRIGHT", "1.12")))
    rgb = ImageEnhance.Contrast(rgb).enhance(1.07)
    rgb = ImageEnhance.Color(rgb).enhance(1.04)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=2.0, percent=55, threshold=2))
    big = rgb.convert("RGBA")
    big.putalpha(alpha)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ox, oy = round(HEAD_CX - head_cx * s), round(HEAD_TOP - top * s)
    canvas.paste(big, (ox, oy))
    assert oy + big.height >= H - 1, f"cutout ends at y={oy + big.height}, above canvas bottom"

    arr = np.asarray(canvas, np.float32) / 255.0
    al = arr[..., 3]
    alim = Image.fromarray((al * 255).astype(np.uint8))

    def shifted(dx, dy, blur):
        m = Image.new("L", (W, H), 0)
        m.paste(alim, (dx, dy))
        # extend the bottom so the lower canvas edge never lights up
        if dy < 0:
            m.paste(alim.crop((0, H + dy - 1, W, H + dy)).resize((W, -dy)), (0, H + dy))
        return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255.0

    # inner rim: pixels of the person that are exposed towards the light direction
    right = al * np.clip(1 - shifted(-20, 7, 7), 0, 1)
    left = al * np.clip(1 - shifted(16, 7, 7), 0, 1)
    rim = np.clip(right * 0.80 + left * 0.45, 0, 1)[..., None]
    green = np.array([70, 255, 150], np.float32) / 255.0
    col = arr[..., :3]
    col = 1 - (1 - col) * (1 - green * rim * 0.72)          # screen blend
    # soft outer halo, part of the person layer so it animates together with him
    halo = np.asarray(alim.filter(ImageFilter.GaussianBlur(24)), np.float32) / 255.0
    halo = np.clip(halo * (1 - al) * 0.42, 0, 1)
    out_a = al + halo * (1 - al)
    out_c = (col * al[..., None] + green * (halo * (1 - al))[..., None]) / np.maximum(out_a, 1e-4)[..., None]
    out = np.dstack([out_c, out_a])
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


# ---------------------------------------------------------------- headline
def text_layer():
    right_edge_limit = W - 70
    left = 860
    width = right_edge_limit - left

    def fit(s, target, weight=900):
        lo, hi = 50, 600
        while lo < hi:
            mid = (lo + hi + 1) // 2
            bb = font("Montserrat-Variable.ttf", mid, weight).getbbox(s)
            if bb[2] - bb[0] <= target:
                lo = mid
            else:
                hi = mid - 1
        f = font("Montserrat-Variable.ttf", lo, weight)
        return f, f.getbbox(s)

    f2, b2 = fit("INŽENJER", width)
    f1, b1 = fit("#1 AI", int(width * 0.93))
    cap2 = f2.getbbox("N")
    cap1 = f1.getbbox("A")
    h1 = cap1[3] - cap1[1]
    h2 = cap2[3] - cap2[1]
    caron = cap2[1] - b2[1]           # how far the Ž accent rises above cap height
    gap = caron + 38
    bar_gap, bar_h = 46, 18
    total = h1 + gap + h2 + bar_gap + bar_h
    y1 = (H - total) // 2             # cap top of line 1
    y2 = y1 + h1 + gap                # cap top of line 2

    ink = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ink)
    d.text((left - b1[0], y1 - cap1[1]), "#1 AI", font=f1, fill=(255, 255, 255, 255))
    d.text((left - b2[0], y2 - cap2[1]), "INŽENJER", font=f2, fill=(255, 255, 255, 255))
    by = y2 + h2 + bar_gap
    d.rounded_rectangle([left + 4, by, left + 300, by + bar_h], radius=bar_h // 2, fill=YELLOW + (255,))

    alpha = ink.getchannel("A")

    def shadow(dx, dy, blur, op):
        m = Image.new("L", (W, H), 0)
        m.paste(alpha, (dx, dy))
        m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * op))
        s = Image.new("RGBA", (W, H), (0, 6, 3, 0))
        s.putalpha(m)
        return s

    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.alpha_composite(shadow(0, 22, 34, 0.75))
    out.alpha_composite(shadow(9, 11, 5, 0.70))
    out.alpha_composite(ink)
    print(f"text: line1 size {f1.size}, line2 size {f2.size}, bbox {alpha.getbbox()}")
    return out


bg = background()
pe = person(sys.argv[1])
tx = text_layer()
bg.save(os.path.join(LAYERS, "bg.png"))
pe.save(os.path.join(LAYERS, "person.png"))
tx.save(os.path.join(LAYERS, "text.png"))
flat = bg.convert("RGBA")
flat.alpha_composite(pe)
flat.alpha_composite(tx)
flat = flat.convert("RGB")
flat.save(os.path.join(OUT, "thumbnail_1920x1080.png"), optimize=True)
flat.resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, "thumbnail_1280x720.png"), optimize=True)
print("done", OUT)
