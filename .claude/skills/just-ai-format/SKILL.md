---
name: just-ai-format
description: Edit Bane's raw talking-head clip in the "just AI" reference look — deep forest green + cream + muted gold, high-contrast serif captions in green boxes with upcoming words muted, gold serif italics, serif words behind his head, "INSTRUKCIJA" receipt cards, full-screen green title cards with timecodes, a hook grid of his edits, black-and-white + hand-drawn red circle, disappearing-apps card, green CTA card and follow chip. Use when the user types /just-ai-format, asks for the "just ai format" / zeleni stil / stil iz reference AQOA7, or wants an edit to look like that reference reel.
---

# just-ai-format (Bane)

The look built for IMG_3834 (Nov 2026) by copying reference reel AQOA7 frame by frame: its colours, fonts and animations, with Bane's own words and footage. Reply in Serbian (latinica), short, never ask him to run commands.

The pipeline (transcript, cut, storyboard, effects layer, Remotion, no render without his OK) is the same as the **effects-editing** skill. Read `C:\Users\Bane-PC\.claude\skills\effects-editing\SKILL.md` and use its scripts (`transcribe.py`, `build_cut.py`, `captions.py`, `build_storyboard.py`). Its rules all apply: storyboard first; never render until he says so; never invent testimonials or numbers; his v3 edits are "his videos", SnapInsta reels are only "reels he likes"; all numbered steps go before the course / Skool / CTA. This skill replaces only the **look**: no yellow, no Helvetica.

Reference analysis and key frames: [references/reference-AQOA7.md](references/reference-AQOA7.md), [references/reference-frames.jpg](references/reference-frames.jpg).

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## Look
| Token | Value | Used for |
|---|---|---|
| GREEN | `#1B3A29` (deep `#163222`) | caption boxes, full-screen cards, receipts' shelf, CTA card, follow pill, end card, serif words behind the head |
| CREAM | `#EFE8DA` (paper `#F4EFE4`) | text on green, receipts, app card |
| GOLD | `#C9A867` on green, `#9C7A3C` on his light wall | italic payoff words |
| MUTED | `#7E9A86` | caption words not yet spoken |
| RED | `#D2546A` | hand-drawn circle + "amater" |
| Footage grade | `contrast(1.05) saturate(.86) sepia(.06)` + soft green-black vignette | whole clip |

Fonts (copy into `public/<id>/`):
- `PlayfairDisplay-Regular.ttf`, `Montserrat-ExtraBold.ttf`, `Montserrat-Bold.ttf` from `%LOCALAPPDATA%\Microsoft\Windows\Fonts\`
- `InstrumentSerif-Italic.ttf`, `SpaceMono-Bold.ttf`, `PermanentMarker-Regular.ttf` from `C:\Users\Bane-PC\.claude\skills\effects\fonts\`
Roles: Playfair = captions, titles, names. Instrument Serif Italic = gold payoff words. Montserrat ExtraBold/Bold = big words, CTA, buttons. Space Mono = receipts and timecodes. Permanent Marker = only the red scribble.

Bane's wall is light, so anything over the footage uses **green** text (and dark gold italics). Cream text is only used on green surfaces.

## Effects layer (effects skill, baked)
Use `templates/effects.example.json` as the base. Rules learned:
- Words behind the head: `backdrop-word` with `"font": "didone"` (upright Playfair) and `"color": "#1B3A29"`, `scale` 0.78–0.8 for 5–6 letters. `"serif"` is italic and doesn't match.
- Recolour: `apple-toggles` and `liquid-glass-graph` get `"color": "#2F6B48"`; `swipe` uses `grade: moody`.
- **Don't bake** anything yellow or loud: no `headline-box`, `split-headline`, `timeline`, `led-sign`, `reject-stamp`, `uninstall`, `the-bill`, `carousel-spin`. Their moments are built in Remotion instead (table below).
- Keep: `todo` (cream card), `lean-in`, `slow-push`, `phone-fan`, `checklist`, `glitter-spotlight` (gold fits), `messages` (cream).
Bake to `base_fx_ref.mp4`, then copy it to `public/<id>/` with the voice normalised (loudnorm I=-15), same as effects-editing.

## Remotion elements (`templates/remotion/JustAiEdit.tsx`)
Copy to `src/<id>/`, put `captions.json` next to it, set `ASSET_DIR`, `VIDEO_SEC`, `THUMBS` and the timing blocks, register like effects-editing's `Root.snippet.tsx` with `component={JustAiEdit}`, `schema={justAiSchema}` and `defaultProps` `{ musicVolume: 0.14, musicStartSec: 0, captionSize: 52, defaultCaptionY: 0.66 }`.

| Moment | Element | Timing block |
|---|---|---|
| first line ("Claude je montirao…") | baked serif word behind head (0–1s) | effects json |
| "ovaj video ×N" | **HookCard**: full-screen green, "OVAJ VIDEO." rises out of a mask, gold italic second line, 5×3 grid of numbered slots filling with his edits every 4 frames (hard cut in and out) | `HOOK` |
| right after | **HookPayoff**: "Claude" (Playfair, green) over "je montirao." (gold italic), two lines centred | `HOOK.to`–end of the line |
| "ja sam Bane" | baked `BANE` behind head + green **ProfileChip** (avatar, Playfair name, gold italic role) | 11.0–12.9 |
| self-deprecating line | **CircleMe**: footage goes B&W, red circle draws around the head (SVG dash), "amater" in marker | `BW` (move the SVG path if his head sits elsewhere) |
| each numbered step | **Receipt**: cream receipt slides out from under a green shelf, mono header INSTRUKCIJA 0N / timecode / ZA CLAUDE, text types in, footer UKUPNO 1 REČENICA | `RECEIPTS` |
| emphasis word | **BigWord**: green box with ruler ticks (gold centre tick), word rises from a mask; gold italic for a payoff ("vreme."), Montserrat for a plain word ("jednostavno"). Font size auto-shrinks with word length, so nothing overflows the box | `BIG_WORDS` |
| sentence starts in clean moments | hard punch-in 1.18–1.3× (origin 50% 33%), captions drop to ≈0.75 | `PUNCH`, `CAPTION_Y` |
| a section change ("Spremam kratak kurs") | **ScriptCard**: green card, double frame + diamond corners, gold mono timecode, spoken words typed in Playfair, last word gold italic, him in a circle (muted second video) | `SCRIPT_CARD` |
| "ne moraš da znaš montažu… AI" | **AppsCard**: cream card at the top, 3 app tiles pop away on the words, then "samo AI." in green italic | `APPS` |
| a time jump ("sledeće nedelje") | **LaterCard**: full-screen green, gold mono timecode, two Playfair lines rising, gold rule drawing | `LATER` |
| CTA | **CtaCard**: green card at the top, "Uđi na" (Montserrat Bold cream) + “Skool” (gold italic), small line under it | `CTA` |
| last ~3s | **FollowChip**: cream italic tag, avatar, green pill "+ Zaprati" → "✓ Zapraćeno" | `FOLLOW` |
| after the video | **EndCard**: green, framed with diamond corners, avatar with cream ring, "BANE", gold italic line, rule, follow pill | — |

Captions: phrase chunks (max 3 words, break on punctuation or a pause > 0.3s), Playfair in a green box with radius 3, spoken words cream, upcoming words muted. They are hidden during HookCard, ScriptCard and LaterCard (the card is the caption there) and during BigWords.

Layout rules that bit us:
- Any absolutely positioned text row needs `left: 0, right: 0` (or a fixed width). Otherwise it shrinks from its static position and clips at the right edge. A two-part title that is too wide goes on two lines.
- Long big words: keep the auto-shrink (`820 / (0.74 × letters)` for Montserrat, `820 / (0.48 × letters)` for the italic).
- Check every element in Studio with `window.remotion_setFrame(frame, '<id>')`, wait 2s, zoom on the canvas. Especially check text inside boxes and the red circle position.
