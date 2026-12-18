---
name: effects-editing
description: Edit Bane's raw vertical talking-head clip (iPhone .MOV / ProRes) into a finished short with the 45-effect `effects` skill — Whisper transcript, cutting retakes and pauses, a visual storyboard of real effect stills every 1.5s shown for approval first, then a Remotion project with Helvetica word-by-word captions, brand yellow #FFDF00, profile end card and a music bed, opened in Remotion Studio without rendering. Use when the user types /effects-editing, asks for an "effects edit", or hands over a raw talking-head clip and wants the effects skill plus a storyboard before editing.
---

# Effects editing (Bane)

The full pipeline used on IMG_3834 (Nov 2026): raw 3:29 ProRes → 1:13 edit with 22 effects. Reply to Bane in Serbian (latinica), short and concrete. He is not technical; never ask him to run commands.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Non-negotiable rules
1. **Storyboard first, then edit.** Show the storyboard (artifact) and wait for his approval before building the Remotion edit.
2. **Never run the final render until he says so.** Open the project in Remotion Studio and stop. Baking the effects layer (`base_fx.mp4`) is allowed and needed, since Remotion cannot run the Python effects — say clearly that it is only a layer, not the final render.
3. **Never invent testimonials, stats or numbers** that would appear as real (iMessage "utisci", graph values, view counts). If an effect needs them, mark them as `placeholder` in the storyboard and in the closing message, and ask him for the real ones or to drop them.
4. **His own videos vs. reference reels.** "Claude je montirao ovaj video" → use his finished edits from `C:\Users\Bane-PC\Documents\hyperframes-test\out\*v3.mp4`. `Downloads\SnapInsta.to_*.mp4` are other creators' reels he likes: use them only where he talks about reference reels / a look he likes, never as his own work.
5. **Story order:** hook → promise ("tri razloga") → who I am → all numbered steps (#1, #2, #3 and their payoff) → only then the course / Skool / CTA. If he recorded the CTA in the middle, move the later step before it.
6. Editing style follows the reference reel analysed in [references/reference-AQOA7.md](references/reference-AQOA7.md): phrase captions in a yellow box with dimmed upcoming words, big single-word cards on emphasis, hard punch-ins on sentence starts, a full-screen yellow card with him in a circle, follow chip at the end. The Remotion template already does all of this; only the time lists change per video.
7. Brand: yellow **#FFDF00** for backgrounds, cards, highlights; captions **Helvetica Bold** (`%LOCALAPPDATA%\Microsoft\Windows\Fonts\Helvetica-Bold.ttf`); his profile photo is in `C:\Users\Bane-PC\Documents\Editing\IMG_3834\assets\profile.jpg` (150×150) unless he sends a new one.

## Tools on this machine
- ffmpeg 8 (no NVENC on this laptop: use `libx264`).
- Whisper: `C:\Users\Bane-PC\Documents\Editing\whisperx-env\Scripts\python.exe` with faster-whisper, model `large-v3` cached, RTX 3050 6GB. Run through `scripts/transcribe.py` (it handles the cuBLAS PATH and the `av` bug).
- Effects skill: `C:\Users\Bane-PC\.claude\skills\effects` (`.venv\Scripts\python.exe scripts\fx.py`). Always `PYTHONUTF8=1` (plan JSON with č/ć/š breaks otherwise) and Windows paths `C:/...` in `images` (Git Bash `/c/...` paths silently fall back to the clip's own frames).
- Remotion project: `C:\Users\Bane-PC\Documents\Editing\remotion-project` (Remotion 4, zod available). Studio launch config: `C:\Users\Bane-PC\Documents\Editing\.claude\launch.json` → `preview_start` name `remotion-studio` (port 3000).

`S` below = this skill folder `C:\Users\Bane-PC\.claude\skills\effects-editing`. Work folder = `C:\Users\Bane-PC\Documents\Editing\<CLIP_NAME>`.

## Step 1 — Probe
`ffprobe` the clip. iPhone MOVs are 1920×1080 with `rotation=90` → vertical 1080×1920 after autorotate (ffmpeg applies it). 5–6 GB ProRes is normal; decode is slow (~4 min per full pass), so cut once from source and work on h264 proxies.

## Step 2 — Transcript (two passes)
```
ffmpeg -i SRC -vn -ac 1 -ar 16000 audio16k.wav
python S/scripts/transcribe.py audio16k.wav transcript.json            # VAD on: clean sentences
python S/scripts/transcribe.py audio16k.wav transcript_raw.json --raw  # VAD off + filler prompt
```
The VAD pass hides **retakes inside one segment** ("Drugo, daj Claudeu uputstvo. Drugo, daj Claudeu uputstvo za izgled…"). The raw pass exposes them. Fix the usual mishearings: `u ZI/ZEI` → `uz AI`, `Zopus` → `Opus`, `Sonet` → `Sonnet`, `izabiri` → `izaberi`, `upustvo` → `uputstvo`, `school/skup` → `Skool`, `cijel/cijelo` → `ceo/celo`, `brand` → `brend`, `videe` → `videi`.

## Step 3 — Cut
Write `keep.json`: a list of `[start, end, "text"]` source ranges in final order. Rules:
- For every retake keep the **last complete** take (he restarts until it's right); drop false starts ("Tamo ćeš izgledati…").
- Drop a final line if it is near-silent (check `silencedetect`).
- Pad 0.12s before / 0.15s after speech.

```
python S/scripts/build_cut.py SRC keep.json edit/base.mov
```
It removes every internal pause > 0.45s (keeps 0.14s/0.10s breath), micro-fades each joint, and writes `base.mov` 1080×1920 30fps (x264 crf 14, PCM audio) plus `base.cut.json`. Then **re-transcribe `base.mov`** (raw mode) to confirm no word was clipped and no duplicate remains; that transcript is the timing source for effects and captions (`scripts/captions.py` makes `captions.json` with the fixes above and merges `5` + `.5` into `5.5`).

## Step 4 — Effects plan
Write `edit/effects.json` for the effects skill, one effect per idea, 1.5–4s each, ~every 3–5s, with breathing room. Proven mapping from IMG_3834 (times anchored on word timestamps):

| Moment in speech | Effect | Notes |
|---|---|---|
| "Claude je montirao ovaj video ×4" | `carousel-spin`, `images` = folder of stills from his v3 edits | extract 720×1280 stills at 35% of each video |
| "tri glavna razloga" | `todo` title "3 razloga", items = the 3 steps, `ticks` 99 | `lineup` tiles are too small, avoid |
| "montiraš uz AI" | `backdrop-word` AI, `color` #FFDF00 + `lean-in` on "tebe" | |
| "ja sam Bane" | `backdrop-word` BANE `scale` 0.78 + Remotion profile chip | `pastel-word` is lavender, off-brand |
| "nemam iskustva" | `reject-stamp` "0 ISKUSTVA" `y` 0.66 `angle` 8 | default y lands off-frame |
| reflective line | `slow-push` zoom 1.25 | |
| "Prvo, pravi model" | `headline-box` "#1\|PRAVI MODEL" | |
| model names | `apple-toggles` rows = models, `color` #FFDF00 | **ticks are seconds from effect start**, not video time |
| "Drugo, …brend" | `split-headline` "#2\|…\|…", `hl`, `pill` "RAZLOG 2/3", `color` #FFDF00 | |
| "rilova čiji ti se izgled sviđa" | `phone-fan` with SnapInsta stills | |
| "slike, boje i stil" | `swipe` grade pop | |
| "I treće, plan kadar po kadar" | `timeline` "#3 PLAN" sub "kadar po kadar" `color` #FFDF00 | background stays red, bars go yellow |
| "šta želiš da promeni" | `checklist` title Claude | |
| "brže / bolji" | `liquid-glass-graph` | numbers = placeholder unless he gives real ones |
| "kurs" | `glitter-spotlight` KURS | |
| "ne moraš da znaš montažu" | `uninstall` "Montaža" | |
| funny word ("baka") | `lean-in` zoom 1.45 | |
| "poslali utiske" | `messages` | text = placeholder until he sends real feedback |
| "sledeće nedelje" | `led-sign` USKORO `color` #FFDF00 | keep text short (long lines clip) |
| "uđi na Skool" | `headline-box` "UĐI NA\|SKOOL" | |
| "uputstvo za brend" | `the-bill` BRAND GUIDE\|Boje\|Fontovi\|Stil kadra\|Primeri rilova | |

`todo` ticks are absolute video seconds; `apple-toggles` ticks are relative. Check stills before anything long: `fx.py --plan effects.json base.mov chk.png --still t1,t2,... --width 720`, tile them with ffmpeg `hstack`, look, fix (text off-frame, overlaps face, images not loading).

## Step 5 — Storyboard (show, then wait)
1. Stills every 1.5s on the edit timeline: `fx.py --plan … --still 0,1.5,3,…  --width 720` (one decode pass, ~4–5 min for 72s).
2. Write `storyboard.json` (beats + effect descriptions, see `templates/storyboard.example.json`) and run
   `python S/scripts/build_storyboard.py WORKDIR storyboard.json storyboard.html` (uses `templates/storyboard_template.html`, embeds JPGs, ~1 MB).
3. Run Artifact `quickstart` (intent other) once, then publish `storyboard.html` (icon `film`).
Page contents: status "Čeka odobrenje", stats (raw → edit length, #effects, #frames, #retakes cut), to-scale timeline (beats lane + numbered effect blocks), beat-grouped grid of 9:16 stills with timecode, active-effect chips and the words said in that 1.5s, effect table, "Šta je isečeno", "Treba mi od tebe" (assets + placeholders flagged), proposal for captions/SFX/music, cleaned transcript. Then stop and ask.

## Step 6 — Effects layer + Remotion
After approval / his notes:
1. Re-cut if he reorders (from source, Step 3) and retime `effects.json` (shift each block by its new offset).
2. Bake: `fx.py --plan effects.json base.mov C:/…/edit/base_fx.mp4` in the background (~12–15 min for 72s at 1080p).
3. Normalise voice and copy into Remotion (his phone audio sits around -28 dB):
   `ffmpeg -i base_fx.mp4 -i base.mov -map 0:v -map 1:a -c:v copy -af "highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 256k -movflags +faststart remotion-project/public/<id>/base_fx.mp4`
4. Copy `Helvetica-Bold.ttf`, `profile.jpg`, the music mp3 into `public/<id>/`; `captions.json` into `src/<id>/`.
5. Copy `templates/remotion/BaneEdit.tsx` to `src/<id>/`, set `ASSET_DIR`, `VIDEO_SEC` and the time lists: `CAPTION_Y` (one entry per effect that occupies the caption spot, plus ≈0.75 during punch-ins), `BIG_WORDS` (2–4 emphasis words in clean moments), `PUNCH` (sentence starts with no baked effect on screen, scale 1.18–1.3), `CARD` (one full-screen yellow card ~0.8s at a section change), `FOLLOW` (last ~3s), and the profile chip time; register it in `Root.tsx` (see `templates/remotion/Root.snippet.tsx`). `npx tsc --noEmit` must pass.
6. `preview_start` `remotion-studio`, open `/<CompositionId>`, resize the tab to ~1400×950, and spot-check frames: seek exactly with `window.remotion_setFrame(frame, '<CompositionId>')` via the JS tool, **wait 2s** (OffthreadVideo lags), zoom on the canvas. Captions must sit on the chest, never the mouth/chin; default y 0.66, carousel/phone-fan ≈0.585–0.6, under-chin cards/graph 0.93, messages 0.88, split-headline 0.9. Reset the viewport afterwards.
7. Stop. Tell him what's in Studio, which props he can change in the right panel (musicVolume, musicStartSec, captionSize, defaultCaptionY), what is still placeholder, and that nothing is rendered.

Music: default bed volume 0.14 (an instrumental at about -17 dB mean sits ~-34 dB under a -15 LUFS voice), fade in 12 frames, lift ×3 on the end card, fade out the last 24 frames.

## Step 7 — Render (only on his word)
`npx remotion render <CompositionId> out/<name>.mp4` from the Remotion project, in the background. Then send him the file.
