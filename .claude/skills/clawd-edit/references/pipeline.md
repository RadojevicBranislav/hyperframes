# Pipeline: from raw video to Studio preview

Run everything from the project folder (`video-projects/{name}/`). Layout used by the worked example:

```
source/raw.mp4          original, never touched
transcript/             raw.wav, intervals.json, micro.txt, sil50.txt, clips/, clipjson/, cuts.json, captions.json, events.json, filter.txt
tools/                  cut.py, events.py, audio.py (from assets/tools)
edit/                   cut.mp4, cut_effects.mp4, speaker-final.mp4, music-eq.wav
clawd-base/             the cloned kit (own git repo, own node_modules)
remotion/               src/{index.ts,root.tsx,video.tsx,events.json,captions.json}, public/{media,audio,sfx,fonts}
EDIT.md  STORYBOARD.md  EDIT-cuts.md
```

## 1. Transcribe and find the takes

- Whisper on Windows needs `PYTHONUTF8=1` and `python -X utf8`, otherwise Serbian letters crash the console.
- Whisper timestamps drift and invent ghost text inside long silences. Do not trust them for boundaries. Instead:
  1. `ffmpeg ... -af silencedetect=noise=-50dB:d=0.3` on the extracted wav gives the phrase intervals (`intervals.json`).
  2. `silencedetect=noise=-42dB:d=0.09` gives micro-pauses (`micro.txt`) inside a phrase.
  3. Transcribe **each interval as its own clip** (`clips/`, `clipjson/`) so every phrase has one text.
- Listen/read the clips and list them. Mark false starts, repeated sentences and revisions. Rule from the user: when a sentence is repeated the first take is usually the bad one, the last is the good one. Also remove stutters, repeated words and revised wording.
- Uncertain readings (names, products, Serbian words Whisper garbles) are listed in `EDIT.md` as open questions. Never silently invent text.

## 2. Tight cut: `tools/cut.py`

Edit the constants at the top: `KEEP` (clip indexes), `DROPPED` (with reasons), `END_OVERRIDE` (when a clip ends with a word that is repeated next), `TEXT` (caption text per clip), `PRE/POST/END_HOLD`. It:

- shortens inner pauses (keeps 0.05 s each side), merges neighbours whose gap is small, snaps every piece to 30 fps frames;
- writes `EDIT-cuts.md`, `transcript/filter.txt`, `captions.json` (words spread across each clip by letter weight), `events.json` (`duration`, `frames`, `joins`);
- with the `render` argument runs ffmpeg `trim/atrim/concat` to `edit/cut.mp4` (H.264, `-g 15 -bf 0` so Studio scrubbing is smooth).

`python -X utf8 -I tools/cut.py render`. Check duration and frame count afterwards; **the frame count is the contract** for the animation render and the Remotion composition.

Choppiness ("seckanje") of a tight cut comes from the joins. Mask them with an alternating punch-in (see composition) instead of leaving the same framing across every join.

## 3. Speaker effects (optional)

Use the `effects` skill on the cut (a face-tracked `slow-push`, spotlight, etc.) for full-frame speaker moments only. Write `edit/cut_effects.json`, check a still, render to `edit/cut_effects.mp4`. Effect text options must be set from this video, never the defaults.

## 4. Animation, events, audio

- Animation: see [clawd-playbook.md](clawd-playbook.md). Output `clawd-base/out/{name}.mp4`; copy to `remotion/public/media/clawd-{name}.mp4`.
- `tools/events.py` writes `remotion/src/events.json`: `frames`, `duration`, `joins`, `split_keys` (times where the layout goes split to full and back, e.g. `[0, 19.4, 19.7, 21.0, 21.3, 400]` with values `[1,1,0,0,1,1]`), and the SFX list `[time, name, volume]`. Place SFX on the spoken word or the on-screen event (click when a prop lands, whoosh on wipes, deep on a hit). Use sounds from Bane's library `D:\sorted\sorted\sfx`, copied into `remotion/public/sfx/`.
- `tools/audio.py`: speaker gets `acompressor` plus `loudnorm` (about -16 LUFS, TP -1.5), written to `edit/speaker-final.mp4` and copied to `remotion/public/media/speaker.mp4`. The music bed is carved (highpass 35 Hz, cuts at 1.2 and 3 kHz), faded 0.6 s in and 1.8 s out and set about 14 dB under the speech into `remotion/public/audio/music-bed.wav`. Edit `MUSIC` at the top. Ask whether to keep music if the user did not mention it.
- Fonts: Montserrat ExtraBold in `remotion/public/fonts/` (copy from an earlier project's public folder).

## 5. Remotion composition

Templates: [assets/remotion/](../assets/remotion/). Needs `remotion`, `@remotion/cli`, `@remotion/media` all at the same version (4.0.534 in the example), React 19. The project can reuse another project's `node_modules` via a Windows junction instead of a new install.

Layout constants in `video.tsx` (1080x1920):

- `CARD = {x: 54, y: 150, w: 972}`, height `w * 9/16` (555), rounded 30, royal-blue 4 px ring plus shadow. The animation `<Video>` (1920x1080) is scaled by `CARD.w / 1920` inside it.
- `SPK = {x: 54, y: 870, w: 972, h: 1050}` is the speaker card; during full-frame moments it expands to the whole 1080x1920 frame. **The speaker `<Video>` is always mounted** and only its wrapper box and transform change (`splitAmount(t)` from `split_keys`). Unmounting and remounting at a layout change stutters.
- Speaker framing in split: translate up (about -600) so the eyes sit in the top third of the card; `scale` slightly above 1 (example 1.12) to make the face bigger. Check the face on several frames.
- Joins: `PUNCH = 1.06` alternates on every second join, anchored on the face point so the zoom does not drift.
- Captions: one word at a time from `captions.json`, Montserrat 800, black ink between card and speaker in split, yellow `#FFD400` with a 14 px black stroke at y 1250 in full-frame. Font size drops for long words (84/98/114).
- Use `Video` from `@remotion/media` (exact frame on export). Do not fall back to `OffthreadVideo`.

Launch config for Studio (project `.claude/launch.json`), then `preview_start`:

```json
{
  "name": "ss-<name>-studio",
  "runtimeExecutable": "node",
  "runtimeArgs": [
    "video-projects/<name>/remotion/node_modules/@remotion/cli/remotion-cli.js",
    "studio",
    "video-projects/<name>/remotion/src/index.ts",
    "--public-dir",
    "video-projects/<name>/remotion/public",
    "--no-open",
    "--port",
    "3012"
  ],
  "port": 3012
}
```

`--public-dir` is required, otherwise `staticFile()` assets are not found.

Stills for QA (run from the `remotion` folder): `node <REMOTION_PROJECT>/node_modules/@remotion/cli/remotion-cli.js still src/index.ts <CompId> out.png --frame=N --public-dir=public`.

## 6. Export (only when asked)

Render to a new named file, then verify with `ffprobe` (1080x1920, 30 fps, frame count, AAC stream), extract frames from each section type, and compare the speaker frame order against `edit/cut.mp4`. A declared 30 fps does not prove smoothness. Never overwrite a file that failed until the replacement passes.

## Windows gotchas seen in this workflow

- `rm` with a glob can be blocked by the safety check: move to a new folder or delete by explicit name.
- Long heredocs fail in the shell: write files with the Write tool, merge with a short Python script.
- Python for pipeline tools: `python -X utf8 -I tools/x.py` (UTF-8 and isolated mode).
- Leftover browser or OBS processes lock profiles; only kill processes whose command line contains your own profile path.
