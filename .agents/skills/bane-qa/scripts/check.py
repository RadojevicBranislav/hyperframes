"""Automatic gate for Bane edits. Run it on the CUT speaker video (voice only, no music) before showing anything.

  python check.py <cut.mp4> [--lang sr] [--gap 0.25] [--model large-v3] [--report qa.txt]

Exit code 1 = something to resolve. Every line is either fixed or explained to Bane; it is never ignored.
"""
import argparse, difflib, json, os, re, subprocess, sys
import numpy as np

NW = 0x08000000 if os.name == "nt" else 0
SR = 16000
HOP = 320  # 20 ms
ENV = os.path.expanduser(r"~\Documents\Editing\whisperx-env")
VENV = os.path.join(ENV, "Scripts", "python.exe")
if os.name == "nt" and os.path.exists(VENV) and os.path.normcase(sys.executable) != os.path.normcase(VENV):
    # torch/lib holds the CUDA DLLs; without it Whisper silently runs on the CPU, many times slower
    env = dict(os.environ, PYTHONUTF8="1", PATH=os.path.join(ENV, "Lib", "site-packages", "torch", "lib") + os.pathsep + os.environ["PATH"])
    r = subprocess.run([VENV, __file__, *sys.argv[1:]], creationflags=NW, env=env, capture_output=True)
    sys.stdout.buffer.write(r.stdout)
    sys.stderr.buffer.write(r.stderr)
    sys.exit(r.returncode)

ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("--lang", default="sr")
ap.add_argument("--gap", type=float, default=0.25, help="longest pause allowed, seconds")
ap.add_argument("--model", default="large-v3")
ap.add_argument("--report")
A = ap.parse_args()


def run(cmd):
    return subprocess.run(cmd, capture_output=True, creationflags=NW)


raw = run(["ffmpeg", "-nostdin", "-v", "error", "-i", A.video, "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
if not len(audio):
    sys.exit("no audio in " + A.video)

frames = audio[: len(audio) // HOP * HOP].reshape(-1, HOP)
db = 20 * np.log10(np.sqrt((frames**2).mean(1)) + 1e-9)
speech = float(np.median(db[db > -40])) if (db > -40).any() else -20.0
out = []


def stamp(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


def flag(kind, t, text):
    out.append((t, kind, f"{kind:9} {stamp(t)}  {text}"))


def runs(mask):
    edges = np.flatnonzero(np.diff(np.r_[0, mask.astype(np.int8), 0])).reshape(-1, 2)
    return [(int(a), int(b)) for a, b in edges]


# 1. pauses (dead air)
for a, b in runs(db < speech - 22):
    d = (b - a) * 0.02
    if d > A.gap and a > 0 and b < len(db) - 1:
        flag("PAUSE", a * 0.02, f"{d:.2f} s of silence")


# 2. breaths: quieter than speech, no pitch, long enough not to be a consonant
def voiced(i):
    x = audio[i * HOP : i * HOP + 640]
    if len(x) < 640:
        return False
    x = x - x.mean()
    c = np.correlate(x, x, "full")[len(x) - 1 :]
    return c[0] > 0 and c[40:220].max() / c[0] > 0.35  # 73-400 Hz


breathy = (db > speech - 22) & (db < speech - 9)
breathy &= np.array([bool(q) and not voiced(i) for i, q in enumerate(breathy)])
for a, b in runs(breathy):
    if (b - a) * 0.02 >= 0.18:
        flag("BREATH", a * 0.02, f"{(b - a) * 0.02:.2f} s of unvoiced low sound, listen (breath / swallow / noise)")

# 3. chunks at pauses; each is transcribed ALONE, because one long transcription silently drops repeats
chunks = []
for a, b in runs(db > speech - 18):
    gap = (a - chunks[-1][1]) * 0.02 if chunks else 9
    # never split inside a word (tiny gap); otherwise split at pauses, or once a chunk is long
    if chunks and (gap < 0.1 or (gap < 0.18 and (b - chunks[-1][0]) * 0.02 < 8)) and (b - chunks[-1][0]) * 0.02 < 14:
        chunks[-1][1] = b
    else:
        chunks.append([a, b])
span = [(a * 0.02, b * 0.02) for a, b in chunks]
# padding stops halfway to the neighbour, so one word is not heard by two chunks
chunks = [
    (max(0.0, s - min(0.08, (s - span[i - 1][1]) / 2 if i else 0.08)), e + min(0.08, (span[i + 1][0] - e) / 2 if i + 1 < len(span) else 0.08))
    for i, (s, e) in enumerate(span)
    if e - s > 0.15
]

# 4. level evenness
levels = [(s, float(np.median(v))) for s, e in chunks if e - s > 0.8 for v in [db[int(s * 50) : int(e * 50)]] for v in [v[v > speech - 22]] if len(v) > 5]
if levels:
    mid = float(np.median([v for _, v in levels]))
    for s, v in levels:
        if abs(v - mid) > 2.5:
            flag("LEVEL", s, f"{v - mid:+.1f} dB against the rest of the voice (fix with level.py)")
r = run(["ffmpeg", "-nostdin", "-hide_banner", "-i", A.video, "-map", "0:a:0", "-af", "ebur128", "-f", "null", "-"]).stderr.decode("utf-8", "ignore")
lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
if lufs and not -15.5 <= float(lufs[-1]) <= -13:
    flag("LOUDNESS", 0, f"{lufs[-1]} LUFS, target -14")

# 5. repeats and false starts
try:
    from faster_whisper import WhisperModel

    try:
        model = WhisperModel(A.model, device="cuda", compute_type="int8_float16")
        list(model.transcribe(audio[:SR], language=A.lang)[0])
    except Exception as e:
        print(f"WARNING: no GPU for Whisper ({e}); using the small CPU model, repeats may be missed", file=sys.stderr)
        model = WhisperModel("small", device="cpu", compute_type="int8")
    texts = []
    for s, e in chunks:
        x = audio[int(s * SR) : int(e * SR)]
        pad = np.zeros(4800, np.float32)
        x = np.concatenate([pad, x / max(1e-3, float(np.abs(x).max())) * 0.9, pad])
        seg, _ = model.transcribe(x, language=A.lang, beam_size=5, condition_on_previous_text=False)
        words = re.findall(r"\w+", " ".join(x.text for x in seg).lower())
        texts.append((s, words))
    flat = [(w, s, i) for i, (s, ws) in enumerate(texts) for w in ws]
    seen = set()
    for n in (4, 3, 2, 1):
        for i in range(len(flat) - n):
            g = [w for w, _, _ in flat[i : i + n]]
            for j in range(i + n, min(i + n + (1 if n == 1 else 12), len(flat) - n + 1)):
                if [w for w, _, _ in flat[j : j + n]] == g and flat[j][1] - flat[i][1] < 15 and not any(abs(i - k) < 4 for k in seen):
                    if n == 1 and len(g[0]) < 2:
                        continue
                    seen.add(i)
                    flag("REPEAT", flat[i][1], f"'{' '.join(g)}' said again at {stamp(flat[j][1])}")
    for (s1, a), (s2, b) in zip(texts, texts[1:]):
        if a and b and (difflib.SequenceMatcher(None, " ".join(a), " ".join(b)).ratio() > 0.6 or (len(a) >= 2 and a[:2] == b[:2])):
            flag("RETAKE?", s1, f"'{' '.join(a)}' -> '{' '.join(b)}'")
    transcript = "\n".join(f"{stamp(s)}  {' '.join(w)}" for s, w in texts)
except ImportError:
    flag("REPEAT", 0, "NOT CHECKED: faster-whisper is not installed in this Python")
    transcript = ""

# 6. video: frozen frames and timestamp gaps
px = run(["ffmpeg", "-nostdin", "-v", "error", "-i", A.video, "-map", "0:v:0?", "-vf", "scale=96:54,format=gray", "-fps_mode", "passthrough", "-f", "rawvideo", "-"]).stdout
if px:
    fps_s = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", A.video]).stdout.decode().strip().strip(",")
    num, den = (fps_s.split("/") + ["1"])[:2]
    fps = float(num) / float(den)
    v = np.frombuffer(px, np.uint8).reshape(-1, 54, 96).astype(np.int16)
    still = np.abs(np.diff(v, axis=0)).mean((1, 2)) < 0.12
    for a, b in runs(still):
        if b - a >= 2:
            flag("FROZEN", a / fps, f"{b - a + 1} identical frames")
    pts = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time", "-of", "csv=p=0", A.video]).stdout.decode().split()
    t = np.sort([float(x.strip(",")) for x in pts if x.strip(",") != "N/A"])
    for i in np.flatnonzero(np.diff(t) > 1.5 / fps):
        flag("GAP", float(t[i]), f"{t[i + 1] - t[i]:.3f} s between two frames")

    # 7. framing: is the head touching the top or a side of the picture?
    try:
        import cv2

        cas = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
        big = run(["ffmpeg", "-nostdin", "-v", "error", "-i", A.video, "-vf", "fps=2,scale=480:-2,format=gray", "-f", "rawvideo", "-"]).stdout
        w, h = map(int, run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", A.video]).stdout.decode().strip().strip(",").split(",")[:2])
        hh = int(round(480 * h / w / 2) * 2)
        for i, im in enumerate(np.frombuffer(big, np.uint8).reshape(-1, hh, 480)):
            faces = cas.detectMultiScale(im, 1.15, 6, minSize=(60, 60))
            if len(faces):
                x, y, fw, fh = max(faces, key=lambda f: f[2])
                if y < 0.12 * fh or x < 2 or x + fw > 478:  # hair sits above the detected box
                    flag("HEAD", i / 2, "head touches the edge of the picture")
    except ImportError:
        pass

lines = [line for _, _, line in sorted(out)]
summary = f"{len(lines)} item(s) to resolve in {os.path.basename(A.video)} ({len(audio) / SR:.1f} s)"
report = "\n".join([summary, *lines, "", "TRANSCRIPT PER CHUNK (read it: meaning-level retakes are not caught by rules)", transcript])
if A.report:
    open(A.report, "w", encoding="utf-8").write(report)
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
print(report)
sys.exit(1 if lines else 0)
