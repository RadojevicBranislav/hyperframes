---
name: kodovi-edit
description: Edit Bane's vertical talking-head tutorials that introduce numbered AI commands ("kodovi") and show supplied phone-screen input → result demos, with a yellow hook, numbered command pills, word-by-word yellow captions, quiet music, restrained SFX and a profile CTA ending. Use when the user asks for a kodovi edit or to match the teste / 3k v1 / nivea command-demo style.
---

# Kodovi edit

Turn a spoken tutorial into a clear sequence of numbered commands and their on-screen results. The user's latest instructions and chosen editor override these defaults. Use the reference for pacing and layout, then adapt to the actual speech and assets; never copy timestamps.

## Setup

- Work in `video-projects/<slug>/`. Earlier edits in this style (`teste-3k-edit`, `nivea-kodovi-edit`) are Remotion apps with `src/captions.json` and an `analysis/` folder for contact sheets and helper scripts; reuse that layout. Keep a short `EDIT.md` with source specs, the command table and decisions.
- For Remotion, load `remotion:remotion-best-practices`, `remotion:remotion-captions` and `remotion:remotion-studio`, and pin `remotion`, `@remotion/cli` and `@remotion/media` to the same exact version. For HyperFrames, start with `/hyperframes`.

## 1. Prepare

1. Inspect the source footage, reference video, phone recordings, profile image and audio with `ffprobe` and a few frames. Identify each command's spoken introduction, input demo, result demo and return to the speaker. Use the number of commands actually present.
2. Transcribe with local Whisper (or `npx hyperframes transcribe`) and correct command names and Serbian diacritics by listening. Build word-level timestamps from the real delivery.
3. Keep the talking-head voice and footage continuous unless the user requests cuts. Put demos, titles, captions, music and effects on separate editable layers.
4. Before building, ask only for what is missing: a phone recording for a command, the profile screenshot, the music track, or the exact command wording.

## 2. Visual sequence

- **Hook:** short and bold, yellow `#FFDC00` with a dark outline and enough contrast against the footage, inside the vertical safe area.
- **Command titles:** at each spoken command, show a concise numbered title. The reference uses a black rounded pill with white uppercase text. Time its entrance to the spoken phrase and leave time to read it.
- **Demos:** after the introduction, show the supplied phone recording: first the input or prompt, then the completed output. Use the meaningful part of each clip; skip loading, ghosted or unreadable frames. A phone demo may fill the frame when the user permits it to cover the speaker's face; otherwise keep face clearance.
- **Rhythm:** return to the speaker between commands so the next introduction is clear. Do not force equal durations on demos with different amounts of content.
- **Ending:** the supplied profile screenshot above the speaker's head, aspect ratio preserved and account details readable. Place it around the actual head position and gestures.
- **Logos:** a standalone icon or logo uses the repo convention: white rounded square card, black uppercase name centered on top, colored icon centered below, original aspect ratio, clear of the face. A user's design for the current video wins.

## 3. Captions and sound

- Default to one spoken word at a time, bold uppercase yellow `#FFDC00` with a dark outline, near the lower center. Correct the transcript by hand, avoid overlapping word intervals, and make every word visible for at least one output frame. Move captions when a phone recording has important controls or text underneath.
- Keep speech intelligible. Mix supplied music quietly under the voice, check the loudest passages and fade the ends when needed.
- Add restrained, consistent clicks or pops at title and demo entrances, not on every caption word. Check SFX against the voice at normal volume.

## 4. Smoothness

- Probe each phone recording's nominal and average frame rates. Screen captures can be variable frame rate even when they report 60 or 120 fps.
- Trim to the useful interval at native speed. Prepare placed clips at the composition's constant frame rate (normally 30 fps) with exact timeline frame counts and a compatible codec such as H.264 / yuv420p. Do not speed a clip up and force it back to 30 fps if that repeats frames or judders. Keep the original media for later changes.
- Give video sequences enough premount time for seeking and decoding. Review the last frame before and the first frame after every speaker / demo and input / result boundary, then play every transition at full speed with sound. Look for held frames, flash frames, caption gaps and audio clicks.

## Go-to effects (`effects` skill)

For any animation on the speaker (a punch-in, slow push, spotlight, a word behind the head, glass widgets, a graph or counter, a checklist, iMessage pop-ups, a stamp), use the `effects` skill first: `~/.claude/skills/effects`, 45 face-tracked effects; its `SKILL.md` lists them with their options. Build an effect by hand only when none of the 45 fits.

- **Pre-pass on the speaker clip.** Write `video_name_effects.json` with times from the Whisper word timestamps you already have, check stills with `--still`, render, then use `video_name_effects.mp4` as the speaker footage in the composition. It keeps the original audio and timing; keep the original file for later changes. On Windows the Python is the skill's `.venv\Scripts\python.exe` (run `bash scripts/setup.sh` once if it is missing).
- **Our text, never the defaults.** Set every text option (`text`, `title`, `sub`, `lines`, `name`, `handle`, `pill`, `item`) from this video. The defaults show the effect author's name (`Vibha`, `@vibha.in.progress`) and lines about Claude. Ask for Bane's handle if an effect needs it and it is not in `EDIT.md`. The full `glass-widgets` look has a fixed "Edited by Claude" pill: use `look=simple` with `pill` set, unless the video is about Claude.
- 1.5–4 s per effect, landing on the spoken word. Pass this style's colors through `color` where the effect has it. An effect never covers the face or zooms past 2×, and this style's own graphics stay on top: skip effects that fill the same zone.
- Rendering the effects pass is part of the build; the final export still waits for the user's request.
- **In this style:** use effects on the speaker between demos, e.g. `lean-in` on a command name, `checklist` or `apple-toggles` listing the commands, `messages` for chat-style results. Keep them clear of the numbered command pill and the captions. Propose them in the plan and add them when the user agrees or asks.

## 5. Preview and delivery

- Run the editor's checks (typecheck, `bunx oxlint`, `bunx oxfmt` for Remotion; `npx hyperframes lint` and `npx hyperframes check` for HyperFrames). Open the preview (Remotion Studio in the preview pane or its local URL) and review the hook, every demo and the ending.
- Leave an editable project and the preview. **Render or export only when the user asks.** After an export, verify duration, fps, frame count, audio and sample frames, then hand over the file by its full path.
