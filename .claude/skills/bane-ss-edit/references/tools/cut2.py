# Tight cut: no silence longer than 0.1 s. Speech regions between silences (>=0.10 s at -48 dB), padded 0.04 s each side,
# frame aligned at 30 fps. Retakes are dropped by SOURCE time (second take is kept).
import json, os, re, subprocess
root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FPS = 30
DUR = 89.266
DROP = [(0, 1.0), (6.9, 7.15), (10.85, 14.5), (16.25, 16.9), (24.74, 27.5), (37.1, 37.9), (38.6, 40.35), (43.05, 43.4), (47.6, 47.85), (54.4, 55.1), (64.15, 65.45), (69.2, 70.4), (74.3, 74.7), (88.0, 89.3)]   # noise bursts, false starts ("Zatim," before "Zatim ostani", "i", "ChatGPT će..."), trailing "i...", tail noise
PRE, POST, THR, MIN = 0.04, 0.04, "-48dB", 0.10
wav = os.path.join(root, "transcript", "audio.wav")
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", f"silencedetect=noise={THR}:d={MIN}", "-f", "null", "-"], capture_output=True, text=True)
ev = [(m.group(1), float(m.group(2))) for m in re.finditer(r"silence_(start|end): ([\d.]+)", r.stderr)]
regions = []; cur = 0.0; open_ = True
for k, t in ev:
    if k == "start":
        if t - cur > 0.03: regions.append([cur, t])
    else:
        cur = t
if DUR - cur > 0.05: regions.append([cur, DUR])
def dropped(a, b): return any(a >= x and b <= y for x, y in DROP)
# clip regions against the drop ranges
cl = []
for a, b in regions:
    segs = [[a, b]]
    for x, y in DROP:
        nxt = []
        for s0, s1 in segs:
            if s1 <= x or s0 >= y: nxt.append([s0, s1]); continue
            if s0 < x: nxt.append([s0, x])
            if s1 > y: nxt.append([y, s1])
        segs = nxt
    cl += segs
keeps = []
for a, b in cl:
    a2 = max(0, a - PRE); b2 = min(DUR, b + POST)
    fa = round(a2 * FPS); fb = round(b2 * FPS)
    if keeps and fa <= keeps[-1][1]: fa = keeps[-1][1]
    if fb - fa >= 2: keeps.append([fa, fb])
rows = []; out = 0
for fa, fb in keeps:
    rows.append({"src_f_in": fa, "src_f_out": fb, "out_f_in": out, "out_f_out": out + fb - fa, "src_in": fa / FPS, "src_out": fb / FPS, "out_in": out / FPS, "out_out": (out + fb - fa) / FPS}); out += fb - fa
json.dump({"fps": FPS, "total_frames": out, "rows": rows}, open(os.path.join(root, "capture", "cut.json"), "w"), indent=1)
gaps = [rows[i + 1]["src_in"] - rows[i]["src_out"] for i in range(len(rows) - 1)]
print("pieces", len(rows), "total", round(out / FPS, 2), "s", out, "frames; removed pauses", len([g for g in gaps if g > 0.01]))
