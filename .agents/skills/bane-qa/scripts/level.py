"""Even out the voice from phrase to phrase. Video is copied untouched; the input is never overwritten.

  python level.py <cut.mp4> <leveled.mp4>
"""
import os, re, subprocess, sys, tempfile, wave
import numpy as np

NW = 0x08000000 if os.name == "nt" else 0
src, dst = sys.argv[1], sys.argv[2]
if os.path.abspath(src) == os.path.abspath(dst):
    sys.exit("give a different output file")


def ff(*a):
    return subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-y", *a], capture_output=True, check=True, creationflags=NW)


raw = ff("-i", src, "-map", "0:a:0", "-ac", "1", "-ar", "48000", "-f", "s16le", "-").stdout
a = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
H = 960
db = 20 * np.log10(np.sqrt((a[: len(a) // H * H].reshape(-1, H) ** 2).mean(1)) + 1e-9)
speech = np.median(db[db > -40])
chunks, mask = [], db > speech - 18
for i, j in np.flatnonzero(np.diff(np.r_[0, mask.astype(int), 0])).reshape(-1, 2):
    if chunks and (i - chunks[-1][1]) * 0.02 < 0.18 and (j - chunks[-1][0]) * 0.02 < 8:
        chunks[-1][1] = j
    else:
        chunks.append([i, j])
lv = []
for i, j in chunks:
    v = db[i:j][db[i:j] > speech - 22]
    lv.append(np.median(v) if len(v) > 5 and j - i > 15 else None)
mid = np.median([x for x in lv if x is not None])
g = np.zeros(len(a))
for (i, j), x in zip(chunks, lv):
    if x is not None and abs(x - mid) > 1.5:
        g[i * H : j * H] = np.clip((mid - x) * 0.8, -2, 4.5)
g = np.convolve(g, np.ones(2400) / 2400, "same")  # 50 ms ramps, no clicks
out = np.clip(a * 10 ** (g / 20), -1, 1)
with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, "g.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(48000)
        w.writeframes((out * 32767).astype(np.int16).tobytes())

    def lufs(p):
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ff("-i", p, "-map", "0:a:0", "-af", "ebur128", "-f", "null", "-").stderr.decode("utf-8", "ignore"))[-1])

    fix = -14 - lufs(wav)
    ff("-i", src, "-i", wav, "-map", "0:v?", "-map", "1:a", "-c:v", "copy", "-af", f"volume={fix:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", dst)
    print(f"leveled -> {dst}: {lufs(dst):.1f} LUFS")
