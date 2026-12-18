---
name: bane-longform
description: Edit a 16:9 long-form talking-head video (1-30 min) of Bane in the "Byte" style - speaker footage cut hard on speech pauses (dead air removed, voice boosted to -14 LUFS), alternating with full-screen Living Screencast scenes where the pixel mascot Byte and a cursor act out the spoken idea (seesaw, tower, mountain, mirror, phones, cell division...), real platform logos from Downloads, sparse word-by-word captions only in the hook and the last sentences, hard cuts, final composition in Remotion. No paper cards, no pen. Use when the user types /bane-longform, says "long form", "YouTube video", "kurs", "Byte animacije", "living screencast", or hands over a long (16:9) talking-head recording to be edited this way.
---

# Bane long-form edit (16:9, Remotion, Byte + Living Screencast)

The user's latest instructions override this file. Reply in Serbian (ekavica). Never export an MP4 before the user asks; show the result in Remotion Studio (`launch.json` entry + `preview_start`, then `show_pane preview`).

History: v1 (2026-11-12) was a "paper board" style (white sheet + pen, see [style-spec.md](references/style-spec.md)). On 2026-11-16 Bane rejected the pen and the paper and asked for **everything to be Living Screencast**, then asked that it not be "a checklist everywhere" and that **Byte jumps around** so scenes are not monotonous. That is the current style. Paper cards / pen are **retired** (legacy files kept in `assets/` and `cards-library/` only).

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## The look in one paragraph

**Speaker**: one webcam, same framing, hard jump cuts on speech pauses, ~half of the cuts change scale by 8-10 %, slow push-in on pieces of 4 s+. **Scenes**: full-screen dark scene (purple wallpaper `Wallpaper`, teal accent `#20d3c2`, system sans `Segoe UI`), one idea per scene, drawn in 2D (React/SVG, no screenshots). The two actors are the **cursor** (the user) and **Byte** (original 9x8 teal pixel mascot = the software). Byte always stands on the top edge of a real element and every Byte action changes something on screen (a tile lights, a counter starts, a block lands). Scenes are hard-cut in and out, the speaker audio keeps playing. Captions only in the hook (first 1-2 sentences) and the last 1-2 sentences. About a third of the runtime is scenes. Audio -14 LUFS.

## Workflow

1. **First time in a conversation: ask** what the video is, purpose, language, scope, materials. After Bane has seen the process once and says "kreni" / "isti postupak", do not ask again: ingest, plan, build, preview. Still write `EDIT.md` (short) and state the doubtful words.
2. **Ingest** ([references/remotion-pipeline.md](references/remotion-pipeline.md)): copy source to `video-projects/{name}/media/source.mp4`, `ffprobe`, measure loudness (Bane's webcam clips are ~-53 LUFS, peak ~-33 dB: very quiet), boosted 16 kHz mono wav for Whisper, `silencedetect` (-32 dB, 0.3 s), Whisper `medium`, language `sr`, `PYTHONUTF8=1`, run in background (CPU, minutes). Whisper's Serbian is poor: rewrite the text by sense into clean ekavian and mark doubtful lines in the report. Word timings drift (+-0.5 s): use them for anchors only.
3. **Spot scenes**: one pass over the transcript, every **list, comparison, number, metaphor, process, contrast, step** becomes a scene. Pick a _different metaphor per scene_ ([references/byte-scenes.md](references/byte-scenes.md)): never two checklists in a row, never the same Byte move twice in a row. Aim ~1 scene per 25-40 s, 4-14 s each.
4. **Build** from `assets/remotion-template/` (copy `src/`, `scripts/`, `package.json`, `tsconfig.json`; link `node_modules` from another Remotion project with `ln -s`): `scripts/build_cut.py` (silence-compressed cut + audio chain), `scripts/gen_data.py` (scene/caption anchors in the cut timeline), write the scenes, wire them in `video.tsx`.
5. **Verify**: `node node_modules/typescript/bin/tsc --noEmit`, then `node <REMOTION_PROJECT>/node_modules/@remotion/cli/remotion-cli.js still src/index.ts <Comp> out.png --frame=N` for a frame inside every scene and every caption; read each image (text fit, Byte on an edge, cursor not over text, logos visible). Fix, look again.
6. **Preview only**: add a `launch.json` entry (port 3040+), `preview_start`, `show_pane preview`. Report a short table (scene, words, what Byte does), what is placeholder, which words/anchors are doubtful. Render only on request.

## Hard rules

- **Everything animated is Living Screencast + Byte.** No paper, no pen, no `effects` face-tracked effects, no other mascot unless asked.
- **Variety is a requirement**: each scene has its own layout and its own Byte locomotion (hop along tiles, balance on a seesaw, ride a rising tower, climb ledges, hop on a drawn line, look into a mirror, split into three...). Reuse `hopTrack` for paths.
- **Hard cuts only** between speaker and scenes. If two scenes are < 0.5 s apart in the cut, merge them (no speaker flash).
- Byte stands on edges, never floats; hide it (opacity 0) until its first hop starts; the cursor never covers text it should be reading; keep a text-free lane for Byte.
- **Real logos only from files** (Downloads, see [byte-scenes.md](references/byte-scenes.md)); never draw fake logos. If a logo is missing, say which one.
- Do not invent product UI, numbers, or claims. Numbers on screen must come from what was said or from Bane's own screenshots. Labelled schematic is fine ("illustrative, not a product UI") but say so in the report.
- Text minimum 36 px in scenes, 46/62 px caption lines, safe area x 100-1820.
- Captions: Helvetica bold (`public/fonts/Helvetica-Bold.ttf`), two-line phrase, word-by-word fade from 45 % grey, at y ~800 (on the torso, not the face). Hook + last sentences only.
- Determinism: no `Date.now`, no unseeded `Math.random`; everything is a function of the frame.

## Defaults

| Setting     | Value                                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| Canvas      | 1920x1080, 30 fps (source is 1280x720 @ 60: scaled up, a little soft - say so)                                             |
| Pauses      | silences >= 0.3 s shortened to ~0.2 s; lead/trail dead air removed                                                         |
| Audio chain | highpass 80 Hz, +36..38 dB, `afftdn=nr=20:nf=-30:tn=1`, `acompressor=-26 dB 3:1`, `loudnorm I=-14 TP=-1.5 LRA=7`           |
| Speaker     | scale pattern `[1,1,1.08,1.08,1,1.1,1.1,1,1.08,1,1,1.1]`, drift +0.08 on every other piece of 4 s+, face origin (855, 560) |
| Fade        | 6 frames in, 12 out                                                                                                        |
| Scene drift | scale 1.00 -> 1.035 over the scene (never < 1)                                                                             |
| Byte        | 9x8 sprite, `px` 9 (7-8 in tight layouts), hop 0.4-0.5 s, squash on landing                                                |

## Lessons

- Final composition is Remotion with one `data.json` made by `gen_data.py`; the speaker is ONE `<Video>` mount for the whole cut.
- The video may sit on the same machine as a `launch.json` Studio: the preview server is stopped by the app between turns - restart it with `preview_start` before showing.
- Previous runs: `longform-kurs-uvod` (75 s intro, 5 text scenes + 2 inserts), `longform-kurs-2` (240 s, 10 scenes + real logos), `longform-kurs-3`.
- Bane's materials live in `C:\Users\Bane-PC\Downloads`; when he says "you know where to look", search there by name (`logo`, platform names) and list what you used; say what is missing.
