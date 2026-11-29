import json, os, subprocess, whisper, sys
root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
rows = json.load(open(os.path.join(root, "capture", "cut.json")))["rows"]
m = whisper.load_model("large-v3")
lo, hi = int(sys.argv[1]), int(sys.argv[2])
for i, r in enumerate(rows):
    if i < lo or i > hi: continue
    f = os.path.join(root, "transcript", f"p{i:02d}.wav")
    # 0.25 s of context each side, so very short pieces are not hallucinated from silence
    a = max(0, r["src_in"] - 0.0); d = r["src_out"] - r["src_in"]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(a), "-t", str(d), "-i", os.path.join(root, "transcript", "audio.wav"), "-af", "apad=pad_dur=0.4", f], check=True)
    t = m.transcribe(f, language="sr", condition_on_previous_text=False, temperature=0, initial_prompt="Zatim ostani u razgovoru i napiši.")["text"].strip()
    print(i, "%.2f-%.2f" % (r["src_in"], r["src_out"]), repr(t), flush=True)
