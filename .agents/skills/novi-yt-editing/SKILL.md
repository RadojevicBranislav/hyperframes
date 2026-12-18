---
name: novi-yt-editing
description: Edit Bane's 16:9 YouTube talking-head video in the "novi YT" style - thumbnail opening and match-cut intro, tight cut with bad takes removed, speaker as a small upright window on the right while real source screenshots (marker highlight), OBS site recordings, public clips of the subject and Lemo-Opuscar dark-keynote animations in Bane yellow prove every sentence, a logo on every brand mention, SFX under the voice and a natural closing CTA, built in Remotion. Use when the user types /novi-yt-editing, says "novi yt editing", "kao Karpati video", "kao video o Andreju", or hands over a long 16:9 recording about a person, tool or news story to be edited this way. For Byte mascot long-form lessons use bane-longform instead.
---

# Novi YT editing (16:9, Remotion)

First episode: the Karpati video (2026-11-28), reference project `video-projects/yt-karpati/`.
Reply in Serbian (ekavica). The user's latest instructions override this file. **Export an MP4 only when asked**; show the result in Remotion Studio.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Read before working

- [references/style.md](references/style.md) - the look, shot grammar and every rule Bane gave in review.
- [references/pipeline.md](references/pipeline.md) - folder layout, commands, gotchas.
- [references/layout-analysis.md](references/layout-analysis.md) - frame-level analysis of the source style (Nick Saraev video): layout numbers, motion, pacing.

## First message

Bane wants questions **before** the work starts ("sad je vreme"). Ask once, together, only what cannot be decided:

1. What to cut besides bad takes (read the transcript first and name the candidate section with timestamps).
2. Accent colour / style variant (default: dark-keynote + his yellow `#FFDC00`, no Byte mascot).
3. Proof sources: his logged-in Brave (read-only) + public clips (default), or without clips / without his account.
4. Thumbnail text (he may send a reference image).

Collect the brief files he mentions (`video-projects/<topic>-*.md`) and read them. When he says "kreni" or "isti postupak", do not ask again.

## Workflow (parallelize: he asks for it)

1. **Ingest** - project `video-projects/{name}/`, `ffprobe`, 16 kHz wav, faster-whisper large-v3 on GPU.
2. Start in parallel, with explicit file ownership per helper:
   - **Cut**: bad takes out (keep the later take), 1920x1080 base video, -14 LUFS, `words.json`, `script_cut.md`.
   - **Assets**: public clips of the subject, photos, thumbnail in layers, fonts, logos.
   - **Animations**: dark-keynote scenes with cue frames tied to spoken words.
   - **Capture** (main thread): hi-res screenshots with text rectangles + OBS takes.
3. **Assemble** - `timeline.py` binds every shot, highlight, logo and sound to words.
4. **Second wave helpers** - logos on every mention; match-cut intro.
5. **Verify** - typecheck, one still per shot, contact sheets looked at, audio-only render and level check, Studio loads without errors.
6. **Report** - preview link, doubtful words with timestamps, unverified claims, copyright risk, what was not watched or listened to.

## Hard rules

- **Animation over cards** (2026-12-18): as few text cards as possible. Objects move and act out each sentence (SVG motion, a short label); a skill or level number is a badge punching over the motion, not its own card. Example: `video-projects/yt-4255/remotion/src/scenes/d.tsx`, `e.tsx`.
- Open with an animated thumbnail frame, then a **match cut** on the subject's name.
- Every claim gets a visual proof: source screenshot, site recording, clip or animation. The speaker alone only for opinion, bridges and the ending.
- When the narration introduces a person ("zove se ..."), show **their photo full screen**, not the speaker.
- **A logo on every spoken brand mention**, but only the one thing meant: no second logo for the same mention (no ChatGPT tile next to OpenAI, no Google tile next to Gemini).
- **SFX are mandatory and stay under the voice.** Never `light-whoosh-241728.mp3`.
- **The ending stays natural**: never tighten the closing CTA; keep his pauses and give the goodbye about a second of tail. Never present words he did not say; check the raw audio when he doubts it.
- Only real logos and real sources; invented illustrations carry an "ilustracija" label; unconfirmed claims are reported to him.
- Expose `speakerZoom`, `speakerX`, `speakerY`, `sfxVolume` as Studio props.
- Send the thumbnail files in chat (not only a path).
- No console popups: use `hide.mjs` and `CREATE_NO_WINDOW`.
- After capturing in his Brave: reopen it normally with restored tabs (debug port closed), close OBS, restore the OBS scene, remove the temporary scene.
