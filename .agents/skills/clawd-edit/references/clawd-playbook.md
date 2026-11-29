# Clawd playbook

Source of truth is the repo's `ANIMATION_GUIDE.md` (read it in full before drawing; this file does not replace it). Repo: <https://github.com/JohnHeibel/ClaudeAnimationBase>, MIT, pinned here to commit `0ac8bf2`. The model sheets are `clawd-base/docs/emotions.jpg` and `views.jpg`; open both.

## What the kit gives you (1920x1080, y down)

| Need        | API                                                                                                                                                                                                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paint       | `paint(pts, {wash, fill, fillOp, ink, sw, curv})`, `inkLine(pts, sw, colour, 'ink'\|'inkfine'\|'dry', curv)`, `glow(x, y, r, colour, a)`, `ribbon(P, w0, w1)`                                                                                                                       |
| Shapes      | `rectPts`, `ellPts`, `rrPts`, `starPts`, `heartPts`, `through`                                                                                                                                                                                                                      |
| Time        | `seg(t,a,b)`, `kf(t, [[t0,v0],...], ease)`, `ease/easeIn/easeOut/backOut`, `spring`, `ring`, `arcPt`, `jump`, `take`, `stroll`, `shakeXY`, `pulse`, `beatN`                                                                                                                         |
| Clawd       | `clawd(x, y, u, opts)`; `emotions(lt, [[t,'name',{over}],...])` for acted changes, `feel(name, t)` for one mood; `view` front/q/side/qback/back; `hat`: hood, wizard, party, crown, ...; `emote`; `armL/armR(u, sw)` draw held props in arm space; `draw(u, sw)` body-local overlay |
| Camera      | `camBegin(cx, cy, zoom, rot)`/`camEnd()`, `toScreen(x, y, cam?)`                                                                                                                                                                                                                    |
| Transitions | `brushWipe(p, [c1,c2])`, `iris(cx, cy, r, colour)`, `irisShape`, `flash(k)`                                                                                                                                                                                                         |

A shot is `fn(t, lt, dur)` (video time, time in the shot, shot length). `shots([[startTime, fn], ...])` ends the file. Palette `PAL`: paper, ink, clay, clayDk, clayLt, night, indigo, rose, ochre, sap, teal, violet, cream, sky; `mixCol(a, b, k)`.

## Rules the guide sets (short)

Handmade (brush strokes, boiling lines, flat 2D, never projected 3D), alive (nothing still, faces act through `emotions()`, Clawd big), one piece (storyboard first, one world, transitions at every seam, ending rhymes with the opening). **No text.** Timing: write the _reads_ per shot, one at a time, fast actions and slow meanings, let the last read land. Use `boilSeed('key')` before every separate element; `clawd()` seeds itself and reseeds when done, so its pose never shifts what is drawn after it.

## Review loop (always, before showing anything)

Run from `clawd-base/`. Replace `$BR` with the Brave path.

```bash
BR="C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe"
node <PROJECT_DIR>/render.mjs --chrome="$BR" --fps=30 --sheet=0.5,1.5,2.5 --cols=3 --w=480 --out=out/check/a.jpg          # shape of a shot
node <PROJECT_DIR>/render.mjs --chrome="$BR" --fps=30 --strip=2.0:2.5 --cols=6 --w=320 --out=out/check/strip.jpg          # every frame of a move
node <PROJECT_DIR>/render.mjs --chrome="$BR" --fps=30 --sheet=2.3 --crop=760,420,500,400 --w=500 --out=out/check/face.jpg  # full-res detail
```

Open each image and look at it. Read it like the viewer: where is the eye, does the read have time, does something pop or snap, do hands touch props, is there a seam transition, any muddy glow. Contact sheets are cheap (0.1 to 1 s a frame).

## Render

```bash
node <PROJECT_DIR>/render.mjs --chrome="$BR" --fps=30 --frames --workers=4     # parallel + resumable JPEGs in out/frames
node <PROJECT_DIR>/render.mjs --fps=30 --encode --out=out/<name>.mp4           # encode (-pix_fmt yuv420p, crf 17)
```

`PROJECT.duration` in `src/config.js` must equal the cut's exact length (e.g. `30.0333` for 901 frames). Verify with `ffprobe`: 1920x1080, 30 fps, same frame count as the cut.

**Re-rendering only changed shots:** frames are resumable by file name. Move `out/frames` to `out/frames_v1`, copy the unchanged frames back, run `--frames` again (it renders just the missing ones), then `--encode`. Delete leftover `frames_v1` only when the user agrees.

## Patterns worth reusing (all in tv-example.js)

- **Room / set function with a light parameter `L` (0 night, 1 day)** and `mixL(L, dusk, day)`; the colour arc across the film is one number per shot.
- **Screen device pattern** (`tv(L, t, screenCol, content)`): draws the body, hands a content callback the screen rectangle, then shine and LED. Any "screen" demo (phone, laptop, TV, dashboard) is the same function with different content.
- **Property cards as painted objects**: tiles with simple glyphs, grey "junk" with fake text lines, flicked along an `arcPt` into a bin whose lid reacts with `exp(-|lt - hit|)`.
- **Signal travelling**: `wifi(x, y, r0, dir, k)` arcs by progress `k`; packets as dots on `arcPt`; arrival marked by a sparkle and a screen-on flash.
- **Hit feel**: `shakeXY` on camera, hop of the prop with `exp * |cos|`, `flash`, smear on the character, hat flying on an arc.
- **Before / after split**: two `half()` draws side by side (slow with a snail, fast with a rocket), Clawd in the middle looking left then right with `look = kf(...)`, ends with a `take`.
- **Brush sweep to clean**: a translucent band moving by `easeOut`, items it passes fly off with a short arc.
- **Rhyme the ending**: opening iris in on the TV, closing iris out on the TV.
- **Match the story to the topic**: for another topic replace room/TV/laptop with the relevant set (phone, desk, folder, browser window) built with the same `paint()` functions, keep the grammar.

## Mistakes already made once (do not repeat)

- Frame rate left at the kit default 24 while the cut is 30 fps: always pass `--fps=30`.
- Wrong `PROJECT.duration`, so the last frames were missing or extra.
- `inkLine` with only two points and a curvature produces nothing (speed lines invisible): use at least three points.
- Fills spilling outside the TV screen: build clipped polygons for hills and bands instead of oversized shapes.
- Clawd covering props or the laptop: stage the prop where Clawd's silhouette does not hide it; move the bin or laptop, not the story.
- Ribbons and props sitting off-frame in the 16:9 card: check the crop, not just the code.
- Tiny characters: the card shows the frame at half width, so keep `u` at 26 to 36.
- Shots timed to even lengths instead of to the speech: retime key events to the spoken words (the before/after and the Wi-Fi shots were retimed after the first review).
- Text of any kind in the scene.
- Shared random stream: a moving element without `boilSeed` makes everything drawn after it jitter.
