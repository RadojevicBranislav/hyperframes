---
name: bane-3-nivoa-edit
description: Edit Bane's vertical talking-head video in the three-rating format — LOŠE / DOBRO / SUPER columns above the speaker, a tool logo revealed under each rating as it is spoken, and a yellow topic card on the torso. Use when the speaker rates three tools per category ("tri nivoa", "3 nivoa", "loše dobro super"). For two-option comparisons use bane-2-nivoa; for split-screen demos use bane-ss-edit.
---

# Bane 3 nivoa edit

Build a Remotion composition where the source footage and audio play uninterrupted while, for each category, three rating cards and their tool logos appear above the speaker. A yellow card on the torso names the current topic. The reference video is the visual model; the user's latest instructions decide the exact words, ranking, tools, layout and whether to export.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Setup

- Work in `video-projects/<slug>/` (Remotion app inside, `remotion studio --no-open` as the dev script). Keep a short `EDIT.md` there with the source specs, the category table, colors and decisions, and save check frames to `review/`. Match the existing projects in `video-projects/` before inventing a new layout.
- Load `remotion:remotion-best-practices` (and `remotion:remotion-studio` for preview) before writing Remotion code. Follow the repo's `CLAUDE.md` / `AGENTS.md`.
- Pin `remotion`, `@remotion/cli` and `@remotion/media` to the same exact version.

## 1. Prepare

1. Probe the source and reference with `ffprobe`: resolution, duration, fps, audio. Look at several frames for free space above the head, face position and where the graphics sit in the reference.
2. Transcribe the source **with local Whisper before editing** (or `npx hyperframes transcribe`). Whisper mishears Serbian speech and tool names, so listen to doubtful spots and check against the user's script.
3. Build a category time map from the **actual spoken order**: start, end, topic, and three tools in LOŠE / DOBRO / SUPER order. If the written script and the recording disagree on order, follow the recording. If only the topic wording differs, write a short readable card. If the script names a category that is never spoken, leave it out and say so.
4. List every logo you need and check the folder the user named (default `G:\My Drive\content ikonice`), then local assets. **Before editing, ask only for logos that are missing** or unusable. Never substitute another product's logo without agreement. Keep transparency and aspect ratio; show wide images (like the Flow banner) in a frame with `objectFit: 'contain'`.

## 2. Layout and animation

- For 1080 × 1920, start from column centers **x = 290, 540, 790** (the compact layout from the current example; a wider variant used 212 / 540 / 868). Ratings on the first row, logos directly under their ratings, tool names under the logos. Adjust to the footage but keep equal column spacing and make sure the longest names do not collide.
- Starting geometry: rating cards at y ≈ 148, about 176 × 68; logos at y ≈ 235 in a box about 134 × 118; tool name below. Topic card yellow with large black text at about y ≈ 1210. These are starting points only: face, mouth, hands and the important part of the frame must stay visible.
- Rating palette: red for **LOŠE**, yellow for **DOBRO**, green for **SUPER**. If the user asks for "OKEJ", "LOŠ / DOBAR" or other text, change only the label (and colors only if they supply them). Tool names need strong contrast. The topic is short, ideally a question, like "AI slike?".
- Ratings stay up for the whole category. Reveal logos one at a time on the matching spoken rating or gesture with a short pop. Do not show all three early. On a category change, clear the previous logos and topic. Do not add captions, music, cuts or zooms unless the user asks or the reference clearly has them.
- When adding a standalone logo card, follow the repo convention: white rounded square, black uppercase name centered on top, original-color logo below, clear of the face.
- Place the source video and audio once across the whole composition. Put each category in its own `Sequence`. Drive animation from `useCurrentFrame()` and `useVideoConfig()` so preview and export match frame for frame. Keep assets in `public/` and load them with `staticFile()`.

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

## 3. Preview and finish

- Start Remotion Studio as soon as the project runs and show it to the user (add it to `.claude/launch.json` and open it in the preview pane, or give the local URL). Record the URL in `EDIT.md`.
- Check one frame per category with all three logos, every category transition and the longest names. Pay special attention to column spacing and face clearance. Run typecheck, `bunx oxlint` and `bunx oxfmt` on changed files. Still frames are fine for layout checks.
- **Do not render MP4 until the user has seen the preview and explicitly asks for an export.** Show corrections in Studio first. After an approved export, verify duration, resolution, fps, the audio stream and representative frames, then hand over the file by its full path.
