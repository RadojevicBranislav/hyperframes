---
name: bane-2-nivoa
description: Edit Bane's vertical talking-head video with two comparison columns — a left and right label above the speaker, tool logos revealed in time with speech, and a yellow topic card on the torso. Use for the "2 nivoa" style when two options are compared per topic (e.g. izbegavaj / koristi, plaća se / besplatno). Same family as bane-3-nivoa-edit; the exact label text must come from the user.
---

# Bane 2 nivoa

Build a Remotion edit in the style of Bane's three-level video, but with **two columns**. The speaker and original audio run uninterrupted. For each topic the user's left and right labels sit above the speaker, the matching logos pop in with the speech, and a yellow card on the torso names the topic. The user's latest instructions override these defaults.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Required before editing

**Get the exact text of both labels before you start a specific video.** If the user has not stated them with their order, ask (use the question tool if available, otherwise ask in chat): "What is the exact text of the left label and the right label? Include the capitalization you want." Wait for the answer before placing graphics. Examples like "plaća se" and "besplatno / džabe" are not a final choice and must not be used as labels without confirmation. If both labels are already clear, use them without asking again.

## Setup

- Work in `video-projects/<slug>/` (Remotion app inside, `remotion studio --no-open` as the dev script). Keep `EDIT.md` with source specs, the topic table, label colors and decisions; save check frames to `review/`.
- Load `remotion:remotion-best-practices` (and `remotion:remotion-studio` for preview) before writing Remotion code. Pin `remotion`, `@remotion/cli` and `@remotion/media` to the same exact version.

## 1. Prepare

1. Probe the source and reference: duration, dimensions, free space above the head and where the speaker sits. Transcribe the source **with local Whisper before editing** (or `npx hyperframes transcribe`). Verify names and doubtful spots by listening; Whisper can mishear Serbian.
2. Write down the topic order from the recording, each topic's time range, and the two options in the user's left / right order. If the written plan and the speech differ, tie the graphics to the actual speech and clear up any real disagreement before editing.
3. Check the user's folder `G:\My Drive\content ikonice` for logos first, then local assets. Before editing, ask only for logos that are missing or unusable. Never substitute another product's logo. Keep aspect ratio and transparency. For Claude Code, Claude Design and other Claude variants use the regular Claude logo with the exact variant name below it.

## 2. Layout and animation

- For 1080 × 1920, start from logo centers **x = 270 left, x = 810 right**. Each label sits above its logo, the tool name below. Starting layout for an upright frame with room above the head: labels at about **y = 186**, logos at about **y = 314**, gap between labels about **36 px** (this is the layout after the user moved graphics down 5% of frame height and brought the labels closer). Adjust to the actual frame and gestures so names stay above the head and fingers without covering the face. Give longer labels enough width and check they do not overlap.
- Use large rounded labels, readable logos and names, and a yellow topic card with black text on the torso.
  - **"izbegavaj" / "koristi"**: red left, green right, with a larger label font than the three-level style.
  - **"plaća se" / "besplatan"**: dark blue left, light blue right; starting font about **53 / 50 px** at 1080 × 1920, adjusted to text length.
  - Exact text, order and any different colors from the current request always win. Do not keep an empty middle column from the three-level variant.
- Labels stay visible for their whole topic. Reveal logos one at a time on the spoken option or matching gesture with a short pop. On a topic change, remove the previous options and swap the topic card. Do not add captions, music, cuts or zooms automatically. If the user asks to cut part of the footage, check picture and sound continuity at every join and remove visible stutters.
- Place the source video and audio once across the whole composition. Put each topic in its own `Sequence`; drive animation from `useCurrentFrame()` and `useVideoConfig()`. Keep local assets in `public/` and load them with `staticFile()`.

## Safe zone (organic Instagram Reels / TikTok)

Applies to every text, title, hook, caption, pill, icon card and CTA graphic on a 1080 x 1920 canvas. This is for **organic** posts, not ads (ads reserve a larger bottom area).

- Keep all readable elements inside **x 120-960 and y 250-1500**. The margins are symmetric so centered text clears the action buttons on the right (about 120 px), the profile / header row on top (about 250 px) and the caption + navigation block at the bottom (about 420 px).
- Never let text spill: measure it after the fonts load (canvas `measureText`) and scale it down until it fits the 840 px width. If the result would be smaller than about 48 px, reflow to another line or shorten the wording and tell the user.
- Captions stay one word at a time, fitted to 840 px, with their center no lower than y 1380 (bottom edge under 1500). Hooks and pills start below y 250.
- Full-bleed footage, backgrounds and phone recordings may reach the edges. Only things the viewer must read obey the zone. A profile or link screenshot keeps the link / handle inside the zone; its top bar may sit up to about 170 px when the image cannot fit otherwise.
- The pixel figures are third-party estimates (Meta and TikTok publish no single pixel table), so verify visually: render stills with a dashed rectangle at x 120-960, y 250-1500, check hook, pills, captions and CTA, then remove the overlay before delivery.

## Go-to effects (`effects` skill)

For any animation on the speaker (a punch-in, slow push, spotlight, a word behind the head, glass widgets, a graph or counter, a checklist, iMessage pop-ups, a stamp), use the `effects` skill first: `~/.claude/skills/effects`, 45 face-tracked effects; its `SKILL.md` lists them with their options. Build an effect by hand only when none of the 45 fits.

- **Pre-pass on the speaker clip.** Write `{video}_effects.json` with times from the Whisper word timestamps you already have, check stills with `--still`, render, then use `{video}_effects.mp4` as the speaker footage in the composition. It keeps the original audio and timing; keep the original file for later changes. On Windows the Python is the skill's `.venv\Scripts\python.exe` (run `bash <EFFECTS_SKILL_DIR>/scripts/setup.sh` once if it is missing).
- **Our text, never the defaults.** Set every text option (`text`, `title`, `sub`, `lines`, `name`, `handle`, `pill`, `item`) from this video. The defaults show the effect author's name (`Vibha`, `@vibha.in.progress`) and lines about Claude. Ask for Bane's handle if an effect needs it and it is not in `EDIT.md`. The full `glass-widgets` look has a fixed "Edited by Claude" pill: use `look=simple` with `pill` set, unless the video is about Claude.
- 1.5–4 s per effect, landing on the spoken word. Pass this style's colors through `color` where the effect has it. An effect never covers the face or zooms past 2×, and this style's own graphics stay on top: skip effects that fill the same zone.
- Rendering the effects pass is part of the build; the final export still waits for the user's request.
- **In this style:** nothing is added by default. Propose 1–3 effects for specific moments in the plan and add them when the user agrees or asks. Camera effects fit best (`lean-in`, `slow-push`, `spotlight`, `moody`), because the columns own the space above the head and the topic card owns the torso. While they are visible, avoid effects above the head (`lineup`, `countdown-flip`, `the-bill`, `apple-toggles`, `led-sign`, `backdrop-word`) and under the chin (`checklist`, `liquid-glass-graph`, `messages`).

## 3. Preview and export

- Start Remotion Studio and show the user the preview (preview pane via `.claude/launch.json`, or the local URL). Check one frame per topic with both options, the longest labels and names, column spacing, raised fingers, and that nothing covers the face. Run typecheck, `bunx oxlint` and `bunx oxfmt` on changed files. Still frames are only for layout checks.
- **Do not export MP4 until the user has reviewed the preview and explicitly asks for an export.** Show changes in Studio first. After an approved export, verify duration, resolution, fps, audio and representative frames before handing over the file by its full path.
