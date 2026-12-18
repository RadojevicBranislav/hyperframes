---
name: podcast-clip-edit
description: Edit Bane's podcast / sit-down conversation clip in the clean "podcast clip" reference look (reel AQN4X) — tight cut with no dead air, framing changes on the cuts (close-up variants then a long wide hold), one red two-line hook title for the first shot, small white lowercase phrase captions on the chest, voice only (no music, SFX, B-roll or animation). Use when the user asks for the "podcast" / "podkast" edit, the style of reference AQN4X, or hands over a podcast clip to edit "na isti način" as that reel.
---

# podcast-clip-edit (Bane)

Learned on 2026-11-13 from reference reel AQN4X (another creator's podcast clip), frame by frame. Full analysis, timings and measurements: [references/reference-AQN4X.md](references/reference-AQN4X.md). Key frames: [references/reference-frames.jpg](references/reference-frames.jpg), cuts: [reference-cuts-close.jpg](references/reference-cuts-close.jpg) / [reference-cuts-wide.jpg](references/reference-cuts-wide.jpg), title: [reference-title.png](references/reference-title.png), template overlaid on the reference: [template-vs-reference.jpg](references/template-vs-reference.jpg).

Reply in Serbian (latinica), short, never ask him to run commands. Bane's general rules still hold (memory `bane-brand-edit-prefs`): 1080×1920, safe zone x 60–930 / y 250–1490, show the plan first, open Remotion Studio, **never render the final without his OK**. This format deliberately **overrides** his yellow/Helvetica defaults: red title + white Inter captions, as in the reference.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## The style in one breath
Minimal. The sentence is the content. Tight cut → reframe on every cut → red hook title until the first big reframe → small white lowercase captions under the mouth → loud, compressed voice. Nothing else: no music, no SFX, no B-roll, no zooms that move, no transitions, no emojis, no CTA card. Ends on the punchline with ~0.5s tail.

## Pipeline
Tools and scripts come from the **effects-editing** skill (`C:\Users\Bane-PC\.claude\skills\effects-editing\scripts\`): `transcribe.py`, `build_cut.py`, `captions.py`.

1. **Probe** the clip (`ffprobe`): resolution, fps, length, how many cameras/angles (one file? several files from a multi-cam podcast?). Contact sheet every ~0.5s to see the framing.
2. **Transcribe** (`transcribe.py audio16k.wav transcript.json`, raw mode too if there are retakes). Serbian is the default; for another language call faster-whisper with that `language`.
3. **Pick the clip** (if he gave a long recording): one self-contained idea, 15–45s, that **starts mid-thought on a strong line** (no "so, uh, today…") and **ends on the punchline**. Propose the in/out points + the title in chat before cutting.
   **Horizontal source (16:9, e.g. two people on chairs, one camera)**: `build_cut.py` scales straight to 1080×1920, so first crop a 9:16 window on Bane (`crop=W:H:X:Y,scale=1080:1920:flags=lanczos`, crf 12, PCM audio → `srcB.mov`) and cut that. Show him 3–4 candidate windows side by side (full-height "široki", two "krupni", the other person) and let him pick; on klip-xml-1 he picked krupni B (456×810 at 345,95 of 1920×1080) and wanted the whole edit in it, so 1.0 = his pick and the variants are 1.06–1.12 punch-ins with small shifts. Check the last seconds: people drift in their chairs.
4. **Cut** with `build_cut.py SRC keep.json base.mov --gap 0.25` (tighter than his usual 0.45: the reference never leaves more than 0.30s of silence; breaths stay). Then `loudnorm I=-14:LRA=4:TP=-1` on the audio (reference: -14.2 LUFS, LRA 3.2) and write `base.mp4` 1080×1920 30fps. Re-transcribe `base.mov` → `captions.py` → `captions.json` (timings for captions and shots).
5. **Shots** (framing on hard cuts) — read the joints from `base.cut.json` and the sentence boundaries:
   - **Real multi-cam** (close + wide files): cut between them on word boundaries; the wide goes in `wide.mp4` (same timing), `src: "wide"` in `SHOTS`.
   - **One camera** (usual for Bane): the widest framing is `scale 1.0`; close-ups are punch-ins **1.12–1.35** with a small x/y shift, origin 50% 30%. A 1080p source shouldn't go past ~1.3 (softness); 4K can go further.
   - Rhythm from the reference: **first ~10s = a change every 1–4s**, alternating close variants (each differs by ≥5% scale or a visible shift, so the jump cut reads as a camera change); then **switch to the wide mid-sentence** and **hold it long** (8–12s) while he gestures; a final short punch-in on the punchline is allowed only if the clip is longer than ~25s.
   - Put a shot change on every jump cut (pause removal) so no jump is visible; never two changes within 0.8s.
   - Head stays in the top ~⅓, eyes around y 0.2–0.3; never crop the chin behind the caption.
6. **Title**: the clip's thesis as a short Title Case headline, 2 lines of ≤ 24 characters, key phrase in straight double quotes (`Šta "Vredan Sadržaj" Zapravo Znači`). Propose it in chat; he approves the wording. On from frame 0, hard off at the first big reframe cut (≈ 3–4s).
7. **Remotion**: copy `templates/remotion/PodcastClip.tsx` to `remotion-project/src/<id>/`, `captions.json` next to it, `base.mp4` (+ `wide.mp4`) and `Inter.ttf` (from `C:\Users\Bane-PC\.claude\skills\effects\fonts\Inter.ttf`) to `public/<id>/`. Set `ASSET_DIR`, `VIDEO_SEC`, `TITLE`, `SHOTS`, `QUOTES` (spans of reported speech, word times), `KEEP_CASE` (names/brands that keep capitals). Register with `templates/remotion/Root.snippet.tsx`. Open Studio, show him stills (`npx remotion still`) of: title, a close shot, the wide, a quote chunk.
8. Render only when he says so.

**Dynamic zooms** (not in the reference; add only when he asks, e.g. "dodaj dinamične zoomove ali ništa više od 20%"): fill `ZOOM_KEYS` (factors on top of the shot scale, eased in-out between keys): a key f 1.0 at every shot start, a slow push of +1–4%, a 0.55–0.6s step of +4–6% on key words (tool/format names, numbers, "dva Entera") and on a new sentence, a final push to the end, and a key just before every cut. **Inside a shot the zoom only moves IN** and only slowly (≤ ~0.5% per frame); never zoom in and back out on screen: the first version had 0.22s in / 0.3s out punches (2%+ per frame), and Bane said "kadar se trese, to ne sme da se dešava". The zoom resets only on a hard cut, and the framing on the two sides of every cut must differ by ≥ 5% (a 2% jump reads as a jolt, not a cut). The template clamps the total at `MAX_ZOOM` 1.2 and clamps the x/y shift so no black edge shows. Verify on a test render with OpenCV (ORB + `estimateAffinePartial2D` on the top 40% of the frame): 0 zoom-out frames inside shots, max per-frame zoom ≤ 0.6%, every cut ≥ 5%. The source itself is checked with `phaseCorrelate` (a tripod clip moves < 0.3 px/frame).

"Ukloni pauze, ponavljanja i nejasne delove" (his usual instruction) = cut the opening filler ("Recimo…"), unfinished sentences, stammered repeats ("taj, taj da kažeš") and anything Whisper can't make sense of, even when that moves the ending earlier; end on the last clean full sentence. Merge Whisper's split tokens (`Enter` + `-a` → `Entera`) in captions.json.

## Look (measured, already the template defaults)
| Element | Value |
|---|---|
| Title boxes | `#C52930`, each line its own box, radius 12, padding 6/20, white Inter 750 at 64px, line boxes overlap by 4px, block centred at x 500 / **y 0.613 H**, ≤ 880px wide |
| Captions | white Inter 500 at **72px**, letter-spacing -0.4, soft shadow `0 2px 6px rgba(0,0,0,.55)`, no box, one line centred at x 495 / **y 0.514 H** (just under the mouth), same height in close and wide |
| Caption text | lowercase except "I"/names, no punctuation, curly quotes around each chunk of reported speech, 1–4 words / ≤ 24 chars, break on punctuation or a pause > 0.25s, held until the next chunk (no blank frames), hard swap |
| Footage | `contrast(1.07) saturate(1.06)` + faint teal top/bottom wash (`grade: true`); turn off if his footage is already graded |
| Audio | voice only, -14 LUFS, compressed; no music bed, no SFX |

Serbian captions: same rules — lowercase (keep "Claude", "AI", "ChatGPT", names), no punctuation, and the reference's curly quotes `“…”` for reported speech (not `„…"`).

## Don'ts (what makes it stop looking like the reference)
- No word-by-word karaoke, no yellow keywords, no caption boxes, no big single-word cards.
- No animated zooms, shakes, whooshes, glitches, transitions, emojis, stickers, logos, progress bars, follow chips or end cards.
- Title never stays past the first big reframe, and there's only one.
- Don't open on a setup or end on a "thanks / follow" — start mid-thought, end on the punchline.
