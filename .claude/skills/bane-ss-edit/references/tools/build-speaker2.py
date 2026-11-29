import json, os, subprocess
root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
cut = json.load(open(os.path.join(root, "capture", "cut.json")))
rows = cut["rows"]; FPS = 30
vf = ""; af = ""; cat = ""
for n, r in enumerate(rows):
    vf += f"[0:v]trim=start_frame={r['src_f_in']}:end_frame={r['src_f_out']},setpts=PTS-STARTPTS[v{n}];"
    d = (r['src_f_out'] - r['src_f_in']) / FPS
    af += f"[0:a]atrim=start={r['src_in']}:end={r['src_out']},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={d-0.008:.3f}:d=0.008[a{n}];"
    cat += f"[v{n}][a{n}]"
fc = vf + af + cat + f"concat=n={len(rows)}:v=1:a=1[v][a]"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(root, "capture", "src-h264.mp4"), "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", os.path.join(root, "capture", "speaker.mp4")], check=True)
print(cut["total_frames"], cut["total_frames"] / FPS)
