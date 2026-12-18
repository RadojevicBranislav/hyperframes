"""Cut a raw clip into the edit in one decode pass: keep ranges in order, minus internal pauses.

usage: python build_cut.py SRC keep.json OUT.mov [--gap 0.45] [--preview]
  keep.json: [[start, end, "text"], ...] in SOURCE seconds, in the FINAL order (reorders allowed).
  Every pause longer than --gap inside a range is removed (0.14s kept before, 0.10s after).
  Writes OUT (1080x1920 30fps, x264 crf 14, PCM audio; --preview = veryfast crf 18 AAC) and
  OUT.cut.json with the final source pieces and their edit-time offsets.
"""
import json, os, re, subprocess, sys

args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] != '--gap']
src, keep_path, out = args
gap = float(sys.argv[sys.argv.index('--gap') + 1]) if '--gap' in sys.argv else 0.45
preview = '--preview' in sys.argv
keep = json.load(open(keep_path, encoding='utf-8'))

# silences over the whole source audio (fast: audio only)
log = subprocess.run(['ffmpeg', '-v', 'info', '-i', src, '-vn', '-af', f'silencedetect=noise=-32dB:d={gap}', '-f', 'null', '-'],
                     capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', log)]
sil = list(zip(st, en))

pieces = []
for k in keep:
    a, b = float(k[0]), float(k[1]); cur = a
    for s, e in sil:
        cs, ce = s + 0.14, e - 0.10
        if ce - cs > 0.15 and cs > cur and ce < b:
            pieces.append((cur, cs)); cur = ce
    pieces.append((cur, b))
pieces = [(round(a, 3), round(b, 3)) for a, b in pieces if b - a > 0.1]

fc = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,'
             f'afade=t=in:d=0.015,afade=t=out:st={b - a - 0.025:.3f}:d=0.025[a{i}];' for i, (a, b) in enumerate(pieces))
fc += ''.join(f'[v{i}][a{i}]' for i in range(len(pieces))) + f'concat=n={len(pieces)}:v=1:a=1[vc][ao];[vc]scale=1080:1920,setsar=1,fps=30[vo]'
fpath = out + '.filter.txt'
open(fpath, 'w').write(fc)
venc = ['-c:v', 'libx264', '-preset', 'veryfast' if preview else 'medium', '-crf', '18' if preview else '14', '-pix_fmt', 'yuv420p']
aenc = ['-c:a', 'aac', '-b:a', '192k'] if preview else ['-c:a', 'pcm_s16le']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex_script', fpath, '-map', '[vo]', '-map', '[ao]', *venc, *aenc, out], check=True)

t = 0; table = []
for a, b in pieces:
    table.append({'src': [a, b], 'edit': [round(t, 3), round(t + b - a, 3)]}); t += b - a
json.dump({'keep': keep, 'pieces': table, 'duration': round(t, 3)}, open(os.path.splitext(out)[0] + '.cut.json', 'w'), indent=0)
print(f'{len(pieces)} pieces, {t:.2f}s -> {out}')
