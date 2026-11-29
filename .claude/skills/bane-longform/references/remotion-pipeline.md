# Remotion pipeline (proven on longform-kurs-uvod / -2)

```
video-projects/<name>/
  media/source.mp4          # copy of the raw clip
  work/                     # speech16k.wav, silence.txt, speech16k.json (Whisper), cut.json, cut_filter.txt
  remotion/                 # package.json, tsconfig.json, node_modules -> symlink, src/, public/{media,fonts}
  build_cut.py gen_data.py  # from assets/remotion-template/scripts
  review/                   # stills
  EDIT.md
```

## 1. Ingest (bash)

```bash
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of default=nw=1 media/source.mp4
ffmpeg -hide_banner -i media/source.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E " I:|Peak:"
ffmpeg -y -v error -i media/source.mp4 -vn -ac 1 -ar 16000 -af "highpass=f=80,volume=36dB,alimiter=limit=0.9" work/speech16k.wav
ffmpeg -hide_banner -i work/speech16k.wav -af "silencedetect=n=-32dB:d=0.3" -f null - 2>&1 | grep silence_ | sed 's/\[silencedetect[^]]*\] //' > work/silence.txt
PYTHONUTF8=1 python -m whisper work/speech16k.wav --model medium --language sr --word_timestamps True --output_format json --output_dir work   # run_in_background; CPU, ~1x real time or slower
```

Notes: on this machine Whisper runs on CPU (fp32); a 5-6 min clip takes several minutes, a foreground call times out at 10 min, so run it in the background and wait for the completion notice. Printing Serbian to the Windows console fails (cp1252): write transcripts to UTF-8 files and `Read` them (`PYTHONUTF8=1`).

## 2. Cut + audio

`scripts/build_cut.py`: reads `work/silence.txt`, keeps speech spans padded 0.10 s (gaps ~0.2 s), writes `work/cut.json` and `work/cut_filter.txt` (trim/concat with 10 ms audio fades, then the audio chain). Then:

```bash
ffmpeg -y -v error -i media/source.mp4 -filter_complex_script work/cut_filter.txt -map "[vc]" -map "[ao]" -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 remotion/public/media/cut.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1 remotion/public/media/cut.mp4   # = durationFrames
ffmpeg -hide_banner -i remotion/public/media/cut.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E " I:|Peak:"    # expect -14 LUFS, peak <= -1.5
```

## 3. Data

`scripts/gen_data.py`: edit the `SC` list (scene id, source start, source end, anchors in **source** seconds) and the `cap(...)` phrases; it maps source -> cut time with the same segment table (times inside a removed pause snap to the next kept start), makes anchors scene-local, merges scenes closer than 0.5 s, and writes `remotion/src/data.json` (`scenes`, `caps`, `segs`, `durationFrames`). Set `durationFrames` to the real frame count.

## 4. Studio / stills

```bash
node node_modules/typescript/bin/tsc --noEmit
node <REMOTION_PROJECT>/node_modules/@remotion/cli/remotion-cli.js still src/index.ts <CompId> ../review/s.png --frame=N --log=error
```

`npx tsc` is wrong here (resolves another package); use the node path above. `launch.json` entry:

```json
{"name":"<proj>-studio","runtimeExecutable":"node","runtimeArgs":["video-projects/<proj>/remotion/node_modules/@remotion/cli/remotion-cli.js","studio","video-projects/<proj>/remotion/src/index.ts","--public-dir","video-projects/<proj>/remotion/public","--no-open","--port","30xx"],"port":30xx}
```

Then `preview_start {name}` and `show_pane preview`. The server is stopped between turns; restart before showing again. Chromium in the app does not need a login. Hand-editing JSON from bash with heredocs: write TSX with the Write tool, not heredocs containing backticks/quotes.

## 5. Reporting

Table of scenes (words, what Byte does), the doubtful transcript lines, anchor accuracy (+-0.5 s), what is schematic, resolution note (720p upscaled), what was not verified (motion, sound).

## 2b. Remove repeats / false starts (REMOVE list)

Bane repeats himself a lot (restarts, doubled words, "X, ... X"). After reading the transcript, list the repeated/false-start spans in `build_cut.py` -> `REMOVE=[(start,end),...]` in source seconds. Rules: keep the **second** (cleaner) take; when a sentence is said twice with an aside in between, keep the shorter whole version; cut stutter words ("nećemo i nećemo", "recimo, ... recimo"). Edges snap to a silence centre only if one is within 0.25 s, else the Whisper word time is used (accuracy +-0.2 s, listen for clipped words). Everything else (pauses >= 0.3 s) is compressed as before. Scenes are defined in source time, so after a recut just re-run `gen_data.py`; an anchor that fell in a removed span snaps to the next kept moment, so re-point anchors to the kept take (e.g. the photo scene: use the second "lifestyle slike") and re-check the scene order and length. Re-render the cut, set `durationFrames` to the new frame count, re-measure loudness.
