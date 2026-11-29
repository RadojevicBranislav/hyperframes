> **LEGACY (HyperFrames paper-card build).** Retired on 2026-11-16: Bane rejected paper and pen. Current pipeline: [remotion-pipeline.md](remotion-pipeline.md) and [byte-scenes.md](byte-scenes.md).

# Build notes

## Project layout

```
index.html                     # root, copy of assets/index.example.html
compositions/paper-card.html   # copy from assets/compositions/
compositions/caption-burst.html
media/speaker.mp4              # the CUT video (final cut first)
media/art/*.png                # illustrations the user supplied
```

## Paper card variables (`data-variable-values`)

| id                | type   | meaning                                                                                                       |
| ----------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| `lines`           | string | Card text. `\n` separates lines, `**bold**` marks key words. Max 3 lines.                                     |
| `artSrc`          | string | Optional image path (relative to index.html); empty = no art.                                                 |
| `artLabel`        | string | Placeholder label shown if `artSrc` is empty and `showPlaceholder` is true, e.g. `[SLIKA: novcanica]`.        |
| `showPlaceholder` | string | `"1"` to draw a labelled placeholder box.                                                                     |
| `pen`             | string | `"1"` to show the placeholder pen tracing the lines, `"0"` to hide (use when a real hand clip is composited). |
| `drift`           | string | Slow camera scale added over the card, e.g. `"0.03"`.                                                         |

## Caption burst variables

| id       | type   | meaning                                                                                                  |
| -------- | ------ | -------------------------------------------------------------------------------------------------------- |
| `words`  | string | JSON array `[{"w":"And","t":0.0,"l":0}, ...]`. `t` = seconds from the burst start, `l` = line index 0-2. |
| `accent` | string | Optional word index (0-based) to colour red.                                                             |
| `hold`   | string | Seconds all words stay after the last one appears before the fade-out.                                   |

## Host slot example

```html
<div
  id="card-12"
  class="clip"
  data-composition-id="paper-card"
  data-composition-src="compositions/paper-card.html"
  data-start="62.4"
  data-duration="9.6"
  data-track-index="2"
  data-width="1920"
  data-height="1080"
  data-variable-values='{"lines":"Not because you were not smart enough.\n**But because the barriers were too high.**"}'
></div>
```

All paper-card hosts share `data-composition-id="paper-card"` only if the runtime supports multiple instances of one sub-composition id; if a check reports a timeline collision, give each host its own id and make a copy of the file with a matching inner id (see `hyperframes-core/references/sub-compositions.md`).

## Speaker track

- One `{video}` of the whole cut at track 0, `data-start="0"`, muted off (it carries the audio) unless you add a separate music bed.
- Wrap the video in a `<div class="speaker-wrap">` (not timed) and animate `scale` on the wrapper for the push-ins. The `{video}` must not have a timed ancestor.
- Paper cards cover the speaker (higher track, opaque black root). The speaker audio keeps playing underneath.

## Checks before showing

1. `npx hyperframes lint` and `check` clean.
2. `snapshot --at` at: first frame, each card midpoint, each caption burst midpoint.
3. Cards: text fully inside the sheet, bold words visible, pen not covering the last words at the card midpoint.
4. Captions: inside x 120-1800 and y 400-1000, no overlap with the face.
