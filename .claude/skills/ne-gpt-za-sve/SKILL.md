---
name: ne-gpt-za-sve
description: Edit Bane's vertical talking-head videos in the nemooo / "ne GPT za sve" style — yellow category cards timed to speech above the head, a readable kinetic hook in white outlined text, consistent white brand icon cards with a click on each entrance, and a quiet music bed. Use for this recurring style or when the user asks to match its icon overlays.
---

# Ne GPT za sve (icon-card edit)

The user's latest instructions and chosen editor override these defaults. This style can be built in Remotion or HyperFrames; follow the matching framework skill for implementation and validation. The [approved card example](references/icon-card-example.png) shows the visual convention.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Setup

- Work in `video-projects/<slug>/`. The reference build is `video-projects/nemooo-remotion` (Remotion, 1080 × 1920, 30 fps, composition `NemoooEdit`, assets copied into `public/assets`, notes in `README.md`); start from its structure. Keep a short `EDIT.md` with source specs, the category table and decisions.
- For Remotion, load `remotion:remotion-best-practices` and `remotion:remotion-studio`; for HyperFrames, start with `/hyperframes`. Copy icons, footage, music and click sounds into the project so it never depends on CapCut, Downloads or Google Drive paths.

## 1. Prepare

1. Probe the footage and reference, transcribe with local Whisper (or `npx hyperframes transcribe`), and fix tool names and Serbian diacritics by listening.
2. Build a table of categories and tools from the actual speech, each with its spoken start time.
3. Look for logos in `G:\My Drive\content ikonice`, then local assets. Ask only for logos that are missing or unusable; never substitute another product's logo.

## 2. Picture and text

- If the speaker already prepared the cuts, keep the supplied footage and its voice continuous. Add graphics and audio on separate layers. Change cuts only when asked.
- **Category cards:** time each category and icon to the spoken phrase. Short yellow cards with bold black text. Anchor each card's **bottom edge** about 5% of video height above the top of the speaker's head, so one-line and two-line cards keep the same clearance. Check several frames because the head moves.
- **Icon cards:** every standalone brand icon or logo uses the same white rounded square card: black uppercase name centered on top, colored icon below, centered and uncropped. No loose logo or separate floating name beside it. This applies to the hook icon too unless the user asks otherwise.
- **Hook and emphasis:** bold white text with a dark outline. Animate a short hook word by word or line by line, then keep it readable. Keep all text clear of the face and mouth. If the hook names a tool, spell the tool name as text (e.g. "ChatGPT") and place its icon card beneath the complete phrase.
- Position cards around the actual framing and gestures, not pixel coordinates copied from another shot. Keep a safe margin around the frame edges.

## 3. Sound

- Keep speech intelligible. When a music track is supplied, mix it quietly under the voice and check it at the loudest part of the track. The nemooo build used about 0.018 linear gain (about −35 dB); treat that only as a starting point, because gain does not transfer unchanged between songs.
- Put one short, discreet click at the entrance of each icon card, including a hook icon, on the frame the icon appears. Keep the clicks at a consistent level; a percentage request changes the current SFX gain proportionally.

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
- **In this style:** the category cards own the space above the head, so prefer camera effects (`lean-in`, `slow-push`, `spotlight`) and effects that leave that zone free. Propose 1–3 in the plan and add them when the user agrees or asks. Effects add no sound; give an effect's entrance the usual click only when it shows a card or icon.

## 4. Preview and delivery

- Run the editor's checks (typecheck, `bunx oxlint`, `bunx oxfmt` for Remotion; `npx hyperframes lint` and `npx hyperframes check` for HyperFrames). Open the preview (Remotion Studio in the preview pane or its local URL).
- Review the hook, a short category, a wrapped two-line category and the ending. Verify icon appearance and click timing.
- Leave an editable project and preview when the user plans to export manually. **Export only when asked.** After an export, verify duration, fps, audio and sample frames, then hand over the file by its full path.
