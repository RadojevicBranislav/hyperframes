# Pipeline

`assets/remotion-template/` and `scripts/` are the working code of the first episode. **Copy them, then replace the episode content** (scene texts, `timeline.py` shot list, `targets.mjs`, take list, `cut_list.py`, logo and match-cut data, CTA frames, face coordinates). `timeline.json`, `logos.json`, `matchcut.json` in the template are examples; episode media is not included.

## Layout

```
video-projects/<name>/
  media/            raw16k.wav, base.mp4
  edit/             source.txt (raw path), cuts.json, words.json, script_cut.md
  assets/           clips/ photos/ logos/
  capture/          shots/ (png + rects json), takes/ (OBS mp4)
  thumbnail/        png + layers/
  tools/            = scripts/ of this skill (+ node_modules)
  remotion/         = assets/remotion-template + public media
```

`remotion/node_modules`: junction to `C:\Users\Bane-PC\Documents\Editing\remotion-project\node_modules` (never npm install there). `tools/node_modules`: junction to `video-projects/ig-3982/tools/node_modules` (playwright-core, obs-websocket-js).

`remotion/public/` needs: `base.mp4` (copied by timeline.py), `thumbnail/`, `shots/`, `takes/` (re-encode to 30 fps, `-g 15`), `clips/`, `matchcut/`, `andrej.png`-style photo, plus the template's `fonts/ logos/ sfx/ sfx-icons/`.

## Commands (from the project folder)

| Step                      | Command                                                                                                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transcribe a range        | `python <PROJECT_DIR>/tools/tx_range.py media/raw16k.wav 800-823`                                                                                                                                           |
| Speech islands + envelope | `python <PROJECT_DIR>/tools/cut_islands.py`                                                                                                                                                                 |
| Cut                       | edit `tools/cut_list.py`, then `cut_build.py`, `cut_audio.py`, `cut_video.py`, `cut_words.py`, checks `cut_check.py`, `cut_edges.py`, `cut_verify.py`                                                       |
| Screenshots               | `node <PROJECT_DIR>/tools/shots.mjs [id]`; public pages: `HEADLESS=1 node <PROJECT_DIR>/shots.mjs`                                                                                                          |
| OBS takes                 | `node <PROJECT_DIR>/tools/takes.mjs [id]`, then `node <PROJECT_DIR>/tools/cleanup.mjs`                                                                                                                      |
| Match cut                 | `mc_capture.mjs` (HEADLESS=1) -> `mc_measure.py` -> `mc_faces.py` -> `mc_gen.py` -> `node <PROJECT_DIR>/mc_stills.mjs` from `remotion/`                                                                     |
| Thumbnail                 | `cutout.py` then `thumbnail.py` (venv with rembg; see file headers)                                                                                                                                         |
| Effects                   | `sh <PROJECT_DIR>/tools/prep_sfx.sh remotion/public/sfx`                                                                                                                                                    |
| Timeline                  | `python <PROJECT_DIR>/tools/timeline.py`                                                                                                                                                                    |
| Checks                    | in `remotion/`: `node node_modules/typescript/bin/tsc --noEmit`, `node <PROJECT_DIR>/stills.mjs [frames]`, `python <PROJECT_DIR>/../tools/sheet.py`, `node <PROJECT_DIR>/audio.mjs` (mix.wav and voice.wav) |
| Studio                    | `.claude/launch.json` entry: node `--import ./.../hide.mjs` `remotion-cli.js studio src/index.ts --public-dir ... --port <free>`; `preview_start`                                                           |

## Capture gotchas

- Brave must be started with `--remote-debugging-port=9333`: close his running Brave gracefully (`taskkill /IM brave.exe`, never `/F`, may need two tries), start on the second monitor with `--app=... --window-position=1920,0`, afterwards close and reopen with `--restore-last-session`. If the D: or second monitor is missing, say so.
- Read-only on every site; never click account controls. Hide X nav, side column, cookie dialogs, Epoch survey and the X "you aren't verified yet" card (it shows his handle).
- OBS loses the window when the title changes: `takes.mjs` pins `document.title`.
- Find source posts with X search in his Brave and the Hacker News Algolia API.
- Playwright MCP is unusable here; use own scripts with `playwright-core`.

## Cut and script gotchas

- Python helpers relaunch in `Documents\Editing\whisperx-env` with hidden windows and capture output; a child started with `CREATE_NO_WINDOW` without piping prints nothing.
- Whisper Serbian is poor: correct by sense, list doubtful words, never invent speech.
- `cut_build.py` gives the `cta` chapter wider pauses; keep that.
- After any re-cut, shot frames after the change move: update `timeline.py`, `logos.json`, `cta.tsx`, `matchcut.json`.

## Helpers

Give each subagent its own files (cut / assets / scenes / logos / match cut), tell it not to open windows, not to touch the others' files and to report mount lines. Verify their stills yourself before reporting.

## Environment

Skill's source projects: `video-projects/yt-karpati/`. SFX library `D:\sorted\sorted\sfx` (may be unmounted; copies are in the template). Lemo-Opuscar at `~/lemo-opuscar`.
