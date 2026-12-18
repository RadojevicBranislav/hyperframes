---
name: clawd-edit
description: Make Bane's split-screen talking-head edit where the whole top panel is a hand-painted Clawd (Claude Code mascot) cartoon generated from the ClaudeAnimationBase repo (p5.js + p5.brush), synced to the speech, with a tight cut of the speaker, one-word Montserrat captions and music in Remotion. Use when the user asks for a "clawd edit", "Clawd animacija" or "ss sa Clawd animacijama", or wants the top half of an ss edit generated as an animated Clawd story instead of captured websites.
---

# Clawd split-screen edit

Same finished look as `bane-ss-edit` (light textured background, 16:9 card with a royal-blue border on top, black one-word caption between, big rounded speaker card at the bottom, full-frame yellow-outline speaker moments), but the top card is **not** website captures or HyperFrames graphics. It is a short film in which Clawd acts out what the speaker says, painted by the ClaudeAnimationBase kit: <https://github.com/JohnHeibel/ClaudeAnimationBase>.

Use `bane-ss-edit` for everything it already covers (asset requests, 2-second storyboard, caption rules, effects skill, SFX from `D:\sorted\sorted\sfx`, no MP4 until asked) and `clawd-edit` for how the top panel is produced. The user's latest instructions override this file. Reply in the user's language (Serbian) and show the plan before building.

Worked example that this skill was distilled from: `video-projects/ss-1101-2/` (30 s, "Claude Code hakuje tvoj televizor"). Its scene is saved as [assets/scenes/tv-example.js](assets/scenes/tv-example.js): a library of props (room, TV, laptop, Wi-Fi arcs, tiles, bin, birds, snail, rocket) and ten shots to copy _patterns_ from, never the story.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Workflow

1. **Source and cut first.** Transcribe with per-word or per-clip timestamps, drop false starts and repeated sentences (keep the last, complete take), tighten pauses, make a cut that lands on 30 fps frames. Template: [assets/tools/cut.py](assets/tools/cut.py). Details and gotchas in [references/pipeline.md](references/pipeline.md). The animation is timed to the _cut_ video, so do not start animating before the cut is final.
2. **Storyboard in Clawd terms** (`STORYBOARD.md`, then the usual 2 s table in `EDIT.md`): logline, world and palette, motif, Clawd's emotion arc, and one shot per spoken idea with its _event_ and its _reads_ (what the viewer must understand, with start and end). Map each shot to spoken words, not to a fixed length. Show it and wait for approval ("Da, kreni").
3. **Set up the kit** inside the project: `powershell -File ~/.claude/skills/clawd-edit/assets/setup-clawd.ps1 -Project video-projects/{name} -Duration <exact seconds> -Scene {name}`. It clones the repo (pinned commit), runs `npm install`, writes `src/config.js` and points `studio.html` at your scene. Read the repo's `ANIMATION_GUIDE.md` fully before drawing; the essentials and the rules this skill adds are in [references/clawd-playbook.md](references/clawd-playbook.md).
4. **Build one shot at a time**, in order, in `src/scenes/{name}.js`, ending with `shots([[t0, fn], ...])`. Check every shot with contact sheets, strips and crops (commands in the playbook) before moving on. Fix, look again.
5. **Render** the animation to `out/{name}.mp4`: 1920x1080, **30 fps** (the kit defaults to 24), exactly the cut's frame count. Use `--frames --workers=4` (parallel, resumable) then `--encode`. Pass Brave as the browser: `--chrome="C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"`.
6. **Compose in Remotion** from the templates in [assets/remotion/](assets/remotion/): speaker video always mounted and transformed between layouts, animation card, captions, music bed, SFX. Copy the animation into `remotion/public/media/`. Launch config and `events.json` details in the pipeline reference.
7. **Verify, then preview only.** Check stills at every shot and at the layout changes (see QA below), start Remotion Studio from `.claude/launch.json`, show it. **Do not export an MP4 until the user asks.** After they ask: new named file, `ffprobe` duration/fps/frames/audio, and compare frames to the source.

## Hard rules for the Clawd panel

- **No text anywhere in the animation.** Reactions are painted marks (exclamation and question marks, hearts, music notes, ticks, zzz). Words come only from the Remotion captions. A sign or label that repeats the speech is a failed shot.
- **Frames are a pure function of time**: no `Math.random()`, no state between frames, closed-form motion (`kf`, `seg`, `arcPt`, `spring`). Give each separate element its own `boilSeed(key)`.
- Something happens in every shot, one read at a time, a transition at every seam (brush wipe, iris, match cut, camera carry), first and last shot rhyme.
- Retime on the spoken word: the shot's key event (zap, drop, tick, take) lands on the word the speaker says, with anticipation before and a hold after. When a layout switch to full-frame speaker is planned, the animation card is simply hidden; keep the shot list continuous underneath.
- Palette: soft, no pure black or white; use royal blue `#2F5BFF` as the accent that ties the panel to Bane's style. Clawd stays terracotta (`PAL.clay`) and big (`u` about 26 to 36 in 1920x1080, since the card is shown at roughly half width).
- Keep important content inside a safe margin: the card clips the frame edge, and text-sized details become small at 972 px wide.

## Safe zone (organic Instagram Reels / TikTok)

Applies to every text, title, hook, caption, pill, icon card and CTA graphic on a 1080 x 1920 canvas. This is for **organic** posts, not ads (ads reserve a larger bottom area).

- Keep all readable elements inside **x 120-960 and y 250-1500**. The margins are symmetric so centered text clears the action buttons on the right (about 120 px), the profile / header row on top (about 250 px) and the caption + navigation block at the bottom (about 420 px).
- Never let text spill: measure it after the fonts load (canvas `measureText`) and scale it down until it fits the 840 px width. If the result would be smaller than about 48 px, reflow to another line or shorten the wording and tell the user.
- Captions stay one word at a time, fitted to 840 px, with their center no lower than y 1380 (bottom edge under 1500). Hooks and pills start below y 250.
- Full-bleed footage, backgrounds and phone recordings may reach the edges. Only things the viewer must read obey the zone. A profile or link screenshot keeps the link / handle inside the zone; its top bar may sit up to about 170 px when the image cannot fit otherwise.
- The pixel figures are third-party estimates (Meta and TikTok publish no single pixel table), so verify visually: render stills with a dashed rectangle at x 120-960, y 250-1500, check hook, pills, captions and CTA, then remove the overlay before delivery.

## Quick QA before showing

- Contact sheet of all shots at 3 times each, strips for each transition, crops for faces and contacts. A shot that cannot be read from its sheet is not done.
- Remotion stills at: first frame, each shot's key event, each layout change, last frame. Caption never covers the face or the key prop; longest word fits.
- Count frames: the animation MP4 must have exactly the cut's frame count (for 30.0333 s, 901 frames) and the speaker in the composition must still be in order (alternating punch-in at joins is allowed; duplicated or held frames are not).
- State plainly what was verified (stills, server logs) and what was not (audio auditioned, full playback, MP4).

## Files in this skill

- [references/pipeline.md](references/pipeline.md): cut, events, audio, Remotion composition, launch config, QA, Windows gotchas.
- [references/clawd-playbook.md](references/clawd-playbook.md): the repo's rules in short, the review loop commands, prop and shot patterns, and the mistakes already made once.
- [assets/scenes/tv-example.js](assets/scenes/tv-example.js): complete 10-shot example scene (patterns only).
- [assets/remotion/](assets/remotion/): `video.tsx`, `root.tsx`, `index.ts`, `package.json`, `tsconfig.json` for the layout.
- [assets/tools/](assets/tools/): `cut.py`, `events.py`, `audio.py` templates (edit the constants at the top).
- [assets/setup-clawd.ps1](assets/setup-clawd.ps1): clone, install and configure the repo.
