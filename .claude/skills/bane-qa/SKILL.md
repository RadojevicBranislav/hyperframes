---
name: bane-qa
description: Mandatory quality gate for every Bane video edit, short form and long form (bane-ss-edit, kodovi-edit, bane-2-nivoa, bane-3-nivoa-edit, ne-gpt-za-sve, clawd-edit, just-ai-format, podcast-clip-edit, effects-editing, novi-yt-editing, bane-longform). Catches repeated takes, pauses, breaths, uneven voice, frozen frames and a cut-off head with a script, and lists the visual rules Bane had to repeat. Run it before showing him any preview or MP4, and when he says "proveri", "ima ponavljanje", "seckanje" or /bane-qa.
---

# Bane QA gate

Bane should never have to report these again. Nothing is shown to him before this gate is passed.
His message in the current chat still overrides every rule here.

## Step 1: script, on the cut speaker video

```
python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4> --report qa.txt
```

Run it right after the cut (before graphics), and again after ANY later change to the cut.
Input is the cut voice video without music. It relaunches itself in `Documents\Editing\whisperx-env`.

| Flag | What to do |
|---|---|
| REPEAT, RETAKE? | Keep the later complete take, cut the other. Keep it only if it is clearly a deliberate list ("šta je ušlo, šta je odlučeno"). |
| PAUSE | Cut it. Bane: "0s super hard cut". Exception: the natural goodbye at the end. |
| BREATH | Listen or read the envelope, cut breaths, swallows and sighs. |
| LEVEL, LOUDNESS | `python ~/.claude/skills/bane-qa/scripts/level.py cut.mp4 cut_lev.mp4`, then use the leveled file. |
| FROZEN, GAP | Re-encode that part. A deliberate freeze is the only exception. |
| HEAD | Move the crop. His whole head stays visible in full, split screen and small window. |

Then **read the whole per-chunk transcript** at the bottom: a sentence said twice in different words is not caught by rules.
After you remove something, run the script again on the new cut. Do not report "clean" from a run made on an older cut.

## Step 2: eyes, one still per shot (contact sheets)

- **Animation, not cards.** Objects move and act out the sentence; a word or two of label. A box with text, a row of chips or a title card is a failed shot. Numbers of levels and skills are a badge over motion.
- **Big enough to read on a phone.** Screens and prompts he reads go full frame, 1:1 or larger. Zoom onto the thing being clicked, at the exact spot, checked frame by frame.
- **Nothing overlaps, nothing is cut off** (labels, prompt boxes, safe zone), nothing sits under the speaker window.
- **His head is never cut** and the small window follows the face.
- **Show what he says, when he says it**: the URL he mentions, a logo for every brand, no shot where nothing happens. No empty frames between tutorial steps.
- **No graphics in the first 3 s of long form** unless he asked for a thumbnail opening.
- **No shaking or drifting inserts** and no movement without a reason.
- **Ending**: nothing added that he did not ask for; he is on screen for the call to action.

## Step 3: settings and scope

- Studio always exposes `speakerZoom`, `speakerX`, `speakerY`, `sfxVolume`; offer mirror for front-camera footage.
- Check that the preview actually has sound.
- **Only what was asked**: no self-added #ad, hashtags, mentions, music, CTA or disclaimers. Sponsored work follows the brief word for word.
- Posts written as Bane are in first person.
- Several videos at once: finish and show them one by one.

## Step 4: report

Say what the script flagged, what you fixed, what you left and why, and what you did not watch or listen to.
If he reports stutter: run `check.py` on the file first. A clean file means preview lag, and a half-size check render settles it.

## When he corrects something new

Add it here (one line in the right step, or a new check in `check.py`), so it is caught for every style.
