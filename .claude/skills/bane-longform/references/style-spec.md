# Style spec - "paper board" long-form (measured)

Source: 26:06 video, 640x360, 25 fps. Every 2nd frame (19,570) was processed programmatically (cuts, shot type, face size, caption pixels); ~250 frames were looked at by eye. Audio was measured, not listened to.

## Timing

- 260 cuts at 12.5 fps resolution (240 at full frame rate with scene threshold 0.25). Mean shot 6.5 s, median 4.8 s, min 0.84 s, max 41.8 s.
- Shot length histogram (240-cut run): 1-2 s: 15 - 2-3 s: 29 - 3-5 s: 84 - 5-8 s: 55 - 8-12 s: 33 - 12-20 s: 15 - >20 s: 8.
- Cuts per 3 min: 34, 31, 33, 33, 25, 25, 22, 18, 19 (hook dense, ending calmer).
- Cut kinds: speaker->paper 90, paper->speaker 90, speaker->speaker 71, paper->paper 9. All hard cuts (verified frame by frame around 7 cuts).
- Paper share of runtime ~57 %. Paper segments mean ~10 s (1.5-42 s); speaker segments mean ~7.6 s.

## Speaker shot

- Single camera, warm room, bokeh practical lights, shallow depth of field. Face width ~20 % of the frame (median 65 px of 320; 78 % of frames within 60-70 px).
- Jump cuts at the same framing are the norm. Only 27 of 61 measured speaker->speaker cuts change face scale by >8 % (13 in, 14 out; median ratio 0.97).
- Slow push-in inside a shot: of 135 speaker shots >= 4 s, 44 push in (median +10 %), 16 pull out, 75 static.
- Natural movement kept (leaning, looking aside, looking down at a phone). Pen held as a prop.

## Paper shot

- Top-down sheet on black, orange lamp glow top-left (constant marker), sheet slightly off-centre between cards.
- Content: 1-3 short lines (sans, key words bold) + one illustration/screenshot/table/chart/button. Examples seen: banknote with figure, barbed wire, three phones, comparison table (Business model / Scalability / Risk / Reward), BUY NOW button, course screenshot, headline card, laptop, icons, "DIGITAL PRODUCTS 2.0" big title with underline.
- A hand with a pen follows or points at the text; hands enter/leave from the frame edges. Picture itself is static.
- Title card (~1:00): "Laziest Way To Make Money With AI ($373/day+)" + handwritten byline, held ~4 s between speaker shots.

## Captions

- Only 8 bursts, ~14 s total: 1.0, 6.3, 15.0, 18.4, 24.2 s (hook) and ~26:00 (outro, 3.8 s); two tiny blips mid-video (0.2-0.3 s).
- White bold Inter-like sans, no box, no stroke visible. Word-by-word: new word fades in from grey. Phrase stacks in 2-3 lines, each line larger and lower than the previous (small -> medium -> large). One accent word in red at the end of the hook.
- Placement: centred, over the torso just under the face (about 50-70 % of frame height).

## Structure seen

Hook (speaker + captions, 0-25 s) -> promise on paper cards -> title card (~1:00) -> problem (3-8 s alternation) -> framework (3 criteria) -> comparison table -> examples/proof cards -> steps -> personal close -> "digital products 2.0" -> CTA card -> speaker last line with captions.

## Audio

-13.9 LUFS integrated, LRA 2.3 LU, no silence >= 0.4 s below -45 dB. Music/SFX not confirmed.

## Not verified

- Music, SFX, whooshes (not listened to).
- Mid-video thin/grey captions (white-pixel threshold only).
- Exact fonts (Inter-like captions, Manrope-like paper text are visual guesses).
