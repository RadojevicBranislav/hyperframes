---
name: bane-yt-prep
description: Prep Bane's 16:9 YouTube video before he records it - research the topic on YouTube (yt-dlp transcripts and thumbnails of the competition), design three thumbnail variants for YouTube split testing, and write a "vodič za pričanje" script in Hormozi's structure (proof hook, who it is for, numbered levels with rule / explanation / most-people-vs-you / his own example), at a 5th-grade reading level, one sentence per line. Use when the user types /bane-yt-prep, says "prep za YT video", "hoću da snimim video o ...", "smisli thumbnail i skriptu", or gives a video idea/title to develop. Editing the recorded footage afterwards is novi-yt-editing.
---

# Bane YT prep (ideja → thumbnaili → skripta)

First episode: "Kako da postaneš bezobrazno produktivan (uz AI)" (2026-11-29), reference project `video-projects/yt-produktivnost/` (`SKRIPTA.md`, `thumbnail/`). Format template: `video-projects/karpathy-vodic-za-pricanje.md`.

Reply in Serbian (latinica, ekavica). His latest instruction overrides this file. Work in `video-projects/<tema>/`.

## Read before working

- [references/research.md](references/research.md) - how to read the competition and find the angle.
- [references/thumbnails.md](references/thumbnails.md) - three split-test variants, the look, the render.
- [references/script.md](references/script.md) - Hormozi structure, vodič format, 5th-grade rules, the closing sections.

## Workflow

Bane likes parallel work: start the script while thumbnails render.

1. **Research** (`scripts/yt_research.sh "<query>" <dir>` lists results; with ids it pulls subs + thumbnails and cleans them). 6-8 videos: biggest views, plus anything that owns the idea. Make a contact sheet of their thumbnails and look at it. Report in a few lines: what everyone does, what is already taken, what only Bane can prove.
2. **Concepts**: propose 3-4 thumbnail concepts + one title. When he says "razradi" build **three** (YouTube Test & Compare allows 3). Same title for all three so the test only measures the thumbnail.
3. **Thumbnails**: HTML/CSS from `assets/thumbnail/` → `scripts/render_thumb.sh thumbnail/src A B D`. Look at each PNG at full size and at phone size (~320 px wide) before sending. Face must never be covered by text.
4. **Script**: `SKRIPTA.md` in the vodič format (references/script.md). Every sentence on its own `> ` line with a blank line between (`scripts/split_sentences.py SKRIPTA.md` does it). Default reading level: 5th grade.
5. **Report**: send the thumbnails with SendUserFile, link `SKRIPTA.md`, and list what he must supply:
   - real photos per variant (pose stated for each), placeholder is a frame from an older video;
   - every invented number marked `[X]` until he measures it;
   - every claim without a source (e.g. "95%") with a safe replacement.

## Hard rules

- **No invented numbers or stats** in the script or on a thumbnail. Use `[X sati]` placeholders and "većina ljudi" until he gives a source or a measurement.
- Every thumbnail promise must be paid off in the video; the script says where (hook, level N, end).
- Proof = Bane's own work (his skills, his edits, his screen). Each level gets a `[TVOJ PRIMER]` + `[EKRAN]` cue and an OBS shot in the table.
- `/remove-ai-marks` needs its HTTP service (127.0.0.1:8765, Docker); if it is down, say so, do a read-only scan for invisible characters, and do not clean locally.
