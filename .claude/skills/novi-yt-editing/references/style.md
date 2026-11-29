# Style

## Frame types

| Type                                                                                 | Use                                     | Speaker window |
| ------------------------------------------------------------------------------------ | --------------------------------------- | -------------- |
| Thumbnail opening (layers: bg, person, text)                                         | frames 0-36                             | hidden         |
| Match cut, name locked at centre, 3-4 frames per source, ends on 3 eye-aligned faces | frames 36-101                           | hidden         |
| Animation scene (dark keynote)                                                       | explanations, numbers, lists, metaphors | right          |
| Web card: real screenshot in a dark browser frame with the real URL                  | every quote or claim                    | right          |
| OBS take card: smooth scroll of the real site                                        | "here is the product"                   | right          |
| Clip card: public talk/interview, small source tag, slow push-in                     | when talking about the person           | right          |
| Full-screen photo with slow push-in + name tag                                       | introducing the person                  | hidden         |
| Speaker full frame, alternating 1.00 / 1.09 on jump cuts                             | opinion, bridges, CTA                   | -              |
| Chapter card "Lekcija N"                                                             | before each lesson                      | hidden         |

Shot ratio in the first episode: animations ~52 %, web 20 %, speaker 13 %, takes 7 %, clips 5 %. A new picture every 3-7 s; a long scene may run to ~14 s only if elements keep arriving on words.

## Numbers (1920x1080, 30 fps)

- Speaker window: x 1721, y 387, 182x305, radius 14. Free column for logos above it: x 1700-1910, y 40-360.
- Face centre `FX, FY` in `Video.tsx` must be **measured on this recording** (first episode 1010, 430).
- Web card: 1590 wide, 58 px URL bar, 836 body, left 70. Entry 0.80 -> 1.00 over frames 12-66.
- Marker: yellow `#FFDC00`, multiply, drawn left to right at about 1500 css px/s, starts on or up to ~1 s before the phrase.
- Hacker News screenshots at viewport 640 css px (900 is too small to read).
- Whip: 6 frames in, 5 out, horizontal blur; 14-16 per 4 minutes, on topic changes. Everything else hard cuts.

## Animation (Lemo-Opuscar `dark-keynote`)

Read `~/lemo-opuscar/styles/dark-keynote/STYLE.md`. Near-black stage, 48 px hairline grid, one accent `#FFDC00` on the single most important element, Inter / Inter Tight / JetBrains Mono, back-ease spawns, 2 % camera push. A different metaphor per scene. No captions inside scenes. Serbian on screen with correct diacritics. No mascot unless asked.

## Sound

Files peak-normalised to -3 dB (`scripts/prep_sfx.sh`), volumes: whip whoosh 0.17, card entry 0.09, marker 0.2, element click 0.085, chapter deep 0.2 + hit 0.075, logo pop 0.11, shutter on match cut 0.07, typing 0.1, riser 0.2, ding 0.09-0.1, CTA pop/click 0.13-0.15. One effect per 5-frame window (typing and riser excepted). Result: programme stays -14 LUFS, true peak about -1.5 dBFS, effects about -19 dBFS peak or lower.

## Closing CTA

Like / subscribe / comment pills along the bottom, each on its word (`cta.tsx`; its frames are per episode). The speaker stays visible.

## Review history (first episode)

1. Missing logos, too few effects, ending sounded unnatural, wanted match cut and the thumbnail sent.
2. Removed a duplicate ChatGPT tile and a Google tile; wanted the subject's photo instead of himself at the introduction.
