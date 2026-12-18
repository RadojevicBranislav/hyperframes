---
name: bane-editing-effects
description: Bane's effect-spotting layer for vertical talking-head edits. After the transcript exists (and retakes are removed), read it line by line, recognise the moments that deserve an animation (a tool named as unused, a quoted command, a look change, a scene change, "my best videos", a number, a plan, an admission, a CTA) and insert the matching effect automatically - logo pop with red-marker strike, typed prompt chip, grade driven by the words, hologram carousel of Bane's videos, PLAN card, profile end card, or one of the 45 `effects` skill effects. Use when the user types /bane-editing-effects, asks to "dodaj animacije / efekte gde ima prilike", or hands over a talking-head clip for a full Bane edit.
---

# Bane editing effects

Goal: after the transcript is ready, **you** decide where animations go. Do not ask Bane for each one; insert them, then report a short list (time, word, effect) so he can veto or swap.

Catalog with every trigger, parameters and the reference implementation: [references/effects-catalog.md](references/effects-catalog.md). Read it before spotting.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Order of work

1. **Transcript first.** Cut silences, then transcribe the _cut_ (Whisper medium, `--language sr`, `--condition_on_previous_text False`, 6-7 s windows if anything sounds odd). Correct Serbian spelling by hand. **Look for retakes**: the same opening ("Zatim se cela scena…") said 2-3 times with 1+ s gaps is a false start; keep only the last complete take, then re-cut. Check word timings; Whisper's per-word times inside fast or elongated words are unreliable, use the energy envelope (50 ms RMS) to place onsets.
2. **Spot opportunities** (table below). One pass over the whole transcript, mark: time of the trigger word, effect, why.
3. **Apply density rules**, drop weak ones.
4. **Build.** `effects` skill first for speaker animations (pre-pass, face-tracked, our own texts, never its defaults like "Vibha"). Everything that is graphics on top (logos, chips, cards, holograms, strikes, end card) is native Remotion, using the patterns in the reference implementation `video-projects/ss-1105/remotion/src/{data.ts,video.tsx}`.
5. **Report**: a compact table of what was inserted, plus words you were unsure about. Never render MP4 before he asks; show it in Remotion Studio.

## Spotting table (transcript cue → effect)

| Cue in speech                                                                          | Insert                                                                                                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A tool/app named as _not used_ ("nisam koristio niti X")                               | Logo from `G:\My Drive\content ikonice` pops on the word, red marker X draws ~0.45 s later; alt: `uninstall` or `tier-list` (C tier)                               |
| A tool named as the one he uses / the answer                                           | Logo pop centred, glow; `tier-list` S tier; `backdrop-word` with the name                                                                                          |
| A command or instruction he types/says to the AI ("napišem…", "kažem mu…", "napravi…") | Claude Code style prompt chip typed in time with the words (+ typing SFX); `the-bill` or `messages` as alternates                                                  |
| A visual change he describes (film, tamnije, toplije, crno-belo, veliki natpisi)       | **Real** change on the footage at that word (CSS grade keyframes, letterbox, caption size) so the video proves the claim; `apple-toggles` or `moody` as alternates |
| "Scena / video se promeni", before-after, transformation                               | White flash + scale kick on the word, grade switch; `swipe`, `rabbit-hole`, `dot-reveal`                                                                           |
| His own content ("moji najbolji videi", profil, reelovi)                               | Hologram carousel of his videos above the head (4 example videos from Downloads); `place-in-grid`, `profile-wall`, `noise`                                         |
| Plan, steps, list, "prvo/drugo", "znaš šta da očekuješ"                                | PLAN card (2x2 checklist, Claude logo flies into header); `checklist`, `todo`, `lineup`                                                                            |
| A number, stat, price, "0 sekundi", "100%"                                             | Counter card (`liquid-glass-graph`), or big number as the caption                                                                                                  |
| Admission or personal opinion ("nemam znanja", "ne znam", "iskreno")                   | **Stillness.** `slow-push` or `pause-point`; no graphic; at most one emphasised caption word                                                                       |
| Key brand/word spoken (Claude, ChatGPT)                                                | `backdrop-word`, `match-cut`, logo pop                                                                                                                             |
| Many people / the market / the competition                                             | Row of competitor logos that scale away when he turns to "moj je drugačiji"                                                                                        |
| "Pratite", "link", "kurs", comment keyword, Skool                                      | End card: his dark profile screenshot, link underlined in yellow marker, Instagram badge pop; `tap` or `comment-box`                                               |
| Rejection / warning / "nikad"                                                          | `reject-stamp`, shake                                                                                                                                              |
| Impact beat (reveal, punchline)                                                        | Deep hit + whoosh, camera shake, film burn flash                                                                                                                   |

## Density and safety rules

- Rhythm: a visual event at least every ~2 s, but **never two graphic groups in the top zone at once**. Hold a graphic long enough to read it (>=1.5 s, chips >=1 s after typing ends).
- Max 2 uses of the same effect per video unless it is a series (logo pops, chips). Mix kinds.
- Zones on 1080x1920: text and cards inside x 120-960, y 250-1500 (organic Reels/TikTok). Top graphics y 230-560 above the head; captions one word, below the chin (~y 1290). Measure the head in several frames, nothing covers hair, face or mouth. In the end card the speaker is pushed down 200 px and the dark top panel carries the profile card.
- Effects land on the **onset of the spoken word** (anticipate by ~0.05 s). SFX on every hit, always under the voice.
- Style defaults: yellow #FFDC00 hook boxes, Helvetica Bold lowercase captions (white, black outline), Claude orange #D97757 for prompt chips, red marker #E5252A for strikes, yellow marker for underlines, cyan glass for holograms (clean, no scanlines or "old TV" effects).
- Hologram carousel: 6 panels (4 videos, 2 repeats from a different second), ring radius ~270, panels 168x288, one eased spin of ~420 deg, back faces visible at 50%.
- Sources: logos `G:\My Drive\content ikonice`; SFX `D:\sorted\sorted\sfx` (if D: is not mounted, fall back to the project's click/whoosh/deep/typing files and say so); Bane's example videos (SsHuman v1, SsTv, chatgpt-slaze 100%, original v1) in Downloads; his profile screenshot (@orca.ai.bane, www.skool.com/orca-ai-studio-2442), supplied by him. Do **not** record Instagram with Playwright/OBS unless he asks.
- Voice is usually quiet: loudnorm to -16 LUFS before mixing, music (BIA / Not Like Us) at ~0.13.

## Technical notes

- Remotion: run the CLI through Node (`node <REMOTION_PROJECT>/node_modules/@remotion/cli/remotion-cli.js ...`); the `.exe` shims in the shared node_modules are broken. Write JSON/package files without a BOM (PowerShell `Set-Content -Encoding utf8` adds one). Preview with `studio --port 3105`.
- Put all timing in one `data.ts` so edits shift with one helper when a retake is removed (see `S()` in the reference).
- Check stills at every trigger and with `DEBUG_SAFE` before reporting.
