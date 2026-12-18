"""Serbian word-level transcript with faster-whisper large-v3 on the GPU.

usage (from Git Bash; the script re-launches itself in the whisperx env):
  python transcribe.py audio16k.wav out.json          # VAD on: clean sentences
  python transcribe.py audio16k.wav out.json --raw    # VAD off + filler prompt: exposes retakes

Input must be a 16 kHz mono WAV (ffmpeg -i SRC -vn -ac 1 -ar 16000 audio16k.wav).
Output: [{s, e, t, words:[{w, s, e}]}], and the segments are printed.
"""
import json, os, subprocess, sys

ENV = r'C:\Users\Bane-PC\Documents\Editing\whisperx-env'
PY = os.path.join(ENV, 'Scripts', 'python.exe')

if os.path.normcase(sys.executable) != os.path.normcase(PY):
    env = dict(os.environ, PYTHONUTF8='1')
    env['PATH'] = os.path.join(ENV, 'Lib', 'site-packages', 'torch', 'lib') + os.pathsep + env['PATH']  # cublas64_12.dll
    sys.exit(subprocess.call([PY, os.path.abspath(__file__), *sys.argv[1:]], env=env))

import wave
import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
raw = '--raw' in sys.argv
# The installed `av` breaks on file paths (metadata_errors kwarg), so pass samples directly.
wf = wave.open(src, 'rb')
audio = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
prompt = ('Ehm, hm, ovaj... Znači, ehm, Claude, AI, montaža. Umm, aaa.' if raw else
          'Ovo je video na srpskom jeziku, latinica. Govori se o veštačkoj inteligenciji, Claude, ChatGPT, AI alatima.')
m = WhisperModel('large-v3', device='cuda', compute_type='int8_float16')
segs, _ = m.transcribe(audio, language='sr', word_timestamps=True, vad_filter=not raw, beam_size=5, initial_prompt=prompt)
res = []
for s in segs:
    res.append({'s': round(s.start, 2), 'e': round(s.end, 2), 't': s.text.strip(),
                'words': [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for w in (s.words or [])]})
    print(f'{s.start:7.2f}-{s.end:7.2f}  {s.text.strip()}', flush=True)
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
