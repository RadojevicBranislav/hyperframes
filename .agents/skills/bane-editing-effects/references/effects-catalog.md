# Bane effects catalog

Reference implementation: `video-projects/ss-1105/remotion/src/video.tsx` (components) and `data.ts` (timings). Copy components from there rather than rewriting.

## A. Already built (native Remotion, ss-1105)

| Effect                       | Component                       | Trigger                 | Key parameters                                                                                                                                                   |
| ---------------------------- | ------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hook, two yellow boxes       | `YellowLines`                   | Opening claim           | #FFDC00, Montserrat 800, 71 px auto-fit to 840 px, y 274                                                                                                         |
| One-word captions            | `Caption`                       | Always                  | Helvetica Bold, lowercase, white + 12 px black stroke, y 1290 (1420 in end card), word grows 250 px + yellow on the emphasised word                              |
| Logo pop + red marker strike | `Nope` / `Strike`               | Tool named as unused    | 200 px tiles at x 250/540/830, y 300; pop on word onset, two red strokes (#E5252A, 11 px) drawn 0.45 s later; all fall out together                              |
| Logo row                     | `Row`                           | "Many people use tools" | 170 px tiles, 0.13 s stagger, scale away on the contrast word                                                                                                    |
| Claude logo → PLAN card      | `Plan`                          | "Plan / steps"          | Logo 200 px flies into header of 760x250 card, 2x2 items tick on the spoken steps, border turns green when done                                                  |
| Typed prompt chip            | `Chips`                         | Quoted command          | Dark #1A1816 bar, orange border, Clawd icon, `>` prompt, Consolas auto-fit, caret blink, typing SFX                                                              |
| Grade driven by words        | `GRADE` keyframes + `lerpGrade` | Look words              | CSS filter brightness/contrast/saturate/sepia/hue; film = contrast 1.2, sat 0.8, sepia 0.2 + letterbox 150 px; dark = brightness 0.6; warm = sepia 0.38, sat 1.4 |
| Scene change flash           | `Bars` + `Speaker` kick         | "Scena se promeni"      | White flash 0.75 -> 0 over 6 frames, scale 1.1 -> 1 over 9 frames, cool grade                                                                                    |
| Hologram carousel            | `HoloPanels`                    | "Moji najbolji videi"   | See SKILL.md; perspective 1700, ring centred at y 400, `rotateX(-9deg)`                                                                                          |
| Profile end card             | `EndCard`                       | CTA                     | Dark panel 0-800 px, speaker down 200 px, card 700 px wide, yellow marker underline on the link (draws over 14 frames), Instagram badge pop                      |
| Join punch                   | `Speaker`                       | Every second cut        | Scale 1.05 about (540, 900) on alternate joins hides jump cuts                                                                                                   |

## B. From the `effects` skill (45, face-tracked, pre-pass)

Pick by transcript cue (full table in `~/.claude/skills/effects/SKILL.md`):

- Before/after, transformation: `swipe`, `rabbit-hole`, `dot-reveal`, `moody` (grade: moody, bw, warm, cool, pop).
- Setting/toggles: `apple-toggles` (rows with `|`, `ticks` in seconds relative to the effect start).
- Ranking tools: `tier-list` (title, item, others).
- Quitting a tool: `uninstall`, `reject-stamp`.
- Film / editing talk: `timeline` (title, sub, tc), `led-sign`, `spotlight`, `cover-star`.
- Big word behind the head: `backdrop-word`, `match-cut`, `red-collage`, `pastel-word`.
- Own content: `place-in-grid`, `profile-wall`, `noise`, `orbit`, `carousel-spin`, `phone-fan`, `reel-frame`, `broll-split`.
- Lists / steps: `checklist`, `todo`, `lineup`, `the-bill`, `check-pills`.
- Numbers: `liquid-glass-graph`, `countdown-flip`, `headline-wall`.
- Messages / CTA: `messages`, `comment-box`, `tap`.
- Emphasis: `lean-in`, `slow-push`, `locked-on`, `pause-point`, `scribble`, `split-headline`, `headline-box`.

Rules from the `effects` skill and Bane's notes: 1.5-4 s per effect, landing on the spoken word; never cover the face; zoom <= 2x; every text option set from this video (the defaults show "Vibha", "@vibha.in.progress"); the `glass-widgets` full look has an "Edited by Claude" pill, use `look=simple` unless the video is about Claude. `ticks` are relative to the effect start; write plan JSON ASCII-escaped.

## C. Ideas to build natively when nothing above fits

- Red marker circle or underline on a caption word ("nemam", "ništa").
- Counter that stays at "0:00" with a ping on "ni sekundu"; "Edit 100%" progress bar that fills while he is silent.
- Whip or glitch transition at joins; zoom into a logo and back out to the speaker.
- Camera shake and film burn on impact words.
- Emoji sticker or arrow pointing at the prompt chip.
- Rack focus: background blurs while a card is up.
- Split screen with a real screen recording when he shows an actual change (his own recordings, e.g. `original v1`).
- Underline/circle on a link or number in a supplied screenshot.

## D. Typical mapping for "AI did the editing" videos

Hook claim -> yellow boxes. Tool named -> logo pop (+ strike if unused). Command quoted -> prompt chip. Look word -> real grade. Transformation -> flash/swipe. Own videos -> hologram. Plan -> PLAN card. Admission -> stillness. CTA -> profile card, underline, Instagram badge.
