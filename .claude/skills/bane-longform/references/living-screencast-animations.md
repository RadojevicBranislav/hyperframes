# Animations in a Bane long-form edit = Lemo-Opuscar "Living Screencast"

> **Update 2026-11-16:** this style now covers _every_ scene, not only inserts (no paper cards). The mascot is decided: **Byte** (original 9x8 teal pixel sprite, `assets/remotion-template/src/common.tsx`). Scenes are built directly as Remotion React components, not with the lemo-opuscar render tools; see [byte-scenes.md](byte-scenes.md) and [remotion-pipeline.md](remotion-pipeline.md). The older text below (insert-only, "paper cards stay the majority") is superseded.

**Bane's rule:** whenever the edit needs an animation (something moving, acting, demonstrating - not just a static fact on paper), it is built in the **Living Screencast** style of the Lemo-Opuscar library. Do not invent another animation language for the inserts, and do not use the `effects` skill's face-tracked effects here (those are for vertical Bane edits).

Source of truth: `~/lemo-opuscar/styles/living-screencast/STYLE.md` (read it in full before the first animation) and the `lemo-opuscar` skill (setup script, library `AGENTS.md`, `TECHNIQUE.md`, `DIRECTOR.md`). The `DEMO.md` source ("Clawd Moves In") is read only after the insert's treatment is written, via `sh <lemo-opuscar skill>/scripts/setup.sh demo living-screencast`, to copy _techniques_, never the story, props or timings.

## Paper card or animation insert?

| The sentence is...                                                                                                                                       | Use                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| a claim, number, list, comparison, quote, definition, example (information to read)                                                                      | **Paper card** (static sheet + pen) |
| software doing something, a workflow, a before/after of a tool, "type this and this happens", a process with steps that change state, a result appearing | **Living Screencast insert**        |
| an opinion, story, admission, transition                                                                                                                 | Speaker                             |

Density: paper cards stay the majority (the reference video is ~57 % paper). Inserts are the exception - roughly one per section, 6-25 s each, only where seeing the interface change explains it better than a sheet. If the user gives no software/process to show, there are no inserts.

## What the insert looks like (from STYLE.md, condensed)

- Looks like a **screen recording of the real product, but redrawn in 2D (HTML/CSS/SVG)**: every window, menu, button and line of text matches the real product; no screenshots, no lorem ipsum, no invented features. Ask the user for the product/tool and its real labels; check them against its docs.
- Window floats on wallpaper with soft shadow; one continuous take with a recording-software camera (push-in to cursor/caret, slow drift at rest, whip-pan with motion blur between panes, rack focus, pull-back to full window). Zoom is always >= 1, never shows beyond the monitor.
- **Two actors, never a hand**: the **cursor** is the user (smoothed, spring-eased, small push on click); the **mascot** is the software. The pen-and-hand of the paper cards does not appear inside an insert.
- **Mascot**: big-square-pixel low-res sprite living in the hi-res UI. It stands only on the top edges of real elements (position measured from the live DOM every frame), jumps with anticipation/squash, eyes carry the acting. **Every mascot action triggers a real UI state change.**
- Mascot choice: ask Bane. Default = an **original pixel character**, or the product's own mascot. Using Clawd/Claude Code assets means an unofficial fan-film situation; only if Bane explicitly wants it (see `clawd-edit`), and never put the LemoLab credit or the demo's end card in his video.
- Colour: the product's own light/dark theme; mascot in the product's mascot colour or one saturated hue no UI element uses.
- Overlays only: optional chapter pill, KeyCastr-style key HUD, frosted-glass caption pills (bottom, hold >= max(1.8 s, speech + 0.6 s)), optional "x4" time-lapse tag. Nothing else on the screen. **Do not caption inside an insert** if the long-form rules say captions are only for hook/outro; the speaker's voice is the narration.
- Native moves worth using when they fit: match-cut origin, diegetic title, moving floor, time-lapse with a tag, spotlight freeze (one promise), the film changes state (dark mode), cell division (parallel sessions), cursor and mascot as characters, karaoke-ball words.

## Adapting it to the long-form edit

| Living Screencast default                  | In the Bane long-form edit                                                                                                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 45-75 s film with its own VO, score, foley | **Short insert (6-25 s), video only.** The speaker's audio keeps playing; no new voice, no music bed unless Bane asks. Optional quiet UI foley (keyboard, clicks, pops), never on word onsets, mixed under the speech. |
| 30 fps, 1920x1080                          | Same canvas. Render the insert at the project fps (30 default).                                                                                                                                                        |
| Chapter pills 01-04                        | Only if the insert has several chapters. Normally none.                                                                                                                                                                |
| Cuts only under chapter transitions        | Inside the insert: one continuous take. Entering/leaving the insert: **hard cut** from/to the speaker, like every other cut in this edit.                                                                              |
| Title/end card of the demo                 | None.                                                                                                                                                                                                                  |
| Slogan with karaoke-ball end card          | Only if the sentence is a slogan/list of steps spoken word by word.                                                                                                                                                    |

## Procedure

1. Spot the insert moments (table above) in `EDIT.md`, with: start/end in the cut timeline, the spoken words, the product/tool, the exact UI labels, the mascot (default original), the one event the viewer must understand.
2. Show the insert's mini-treatment (shots, camera moves, the word each beat hangs on) and wait for approval, like every other plan step.
3. Invoke the `lemo-opuscar` skill: it clones/updates `~/lemo-opuscar` and installs core tools. Follow the library `AGENTS.md` with `STYLE.md` of `living-screencast` as the chosen style (the style is already decided; skip the style quiz and the question round except for the product facts you lack). Project folder `<project>/lemo/<insert-name>/`.
4. Build the timeline on the **spoken words** (get word timestamps of the cut with whisper; `W(id, word)` pattern from the demo's `film.js`). The insert's length = the exact seconds of the speech window.
5. Render the insert to `<project>/media/inserts/{name}.mp4` (video only, project fps, exact frame count).
6. In `index.html` place it as a `<video muted>` clip on a track above the speaker (`data-start`/`data-duration` = the window), hard cut in/out. The speaker `{video}` keeps carrying the audio underneath. Never nest it in a timed wrapper (see `hyperframes-core`).
7. Check with snapshots: first frame, the key event, last frame of each insert; cursor never teleports, mascot never covers text to be read or sits under a caption, text stays sharp at every zoom.
8. Never export the final MP4 until Bane asks; show in `npx hyperframes preview`.

## Don'ts (from STYLE.md §9, kept)

Invented features or renamed modes - a hand/arm/finger on screen - a mascot floating off its element - screenshots - blur on text that must be read - zooming out past the screen - motion blur on a transformed layer (blur an untransformed wrapper, whips only) - a keypress or pop landing on a product name.

## Worked example and lessons (built and rendered 2026-11-12)

`assets/example-claude-code-insert/` (`index.html` + `TREATMENT.md`): 12 s, 1920x1080, 30 fps, 360 frames, Claude Code in a terminal, original teal pixel mascot "Byte". Copy its _techniques_ (live-DOM anchors, jump segments, live scroll, camera keys), not its story. Rendered with the library tools from `~/lemo-opuscar`:

```bash
node <LEMO_OPUSCAR_DIR>/core/render/still.mjs "<insert-folder>" 1.2 5.1 9.7 --out "<insert-folder>/stills"
node <LEMO_OPUSCAR_DIR>/core/render/video.mjs "<insert-folder>" --fps 30 --workers 4 --out "<insert-folder>/out/insert.mp4"
```

Lessons from the build (each one was a real bug):

1. **Reserve a text-free lane for the mascot.** Put a 150 px empty gutter on the left of every text row and a gap above the prompt/permission box; the mascot stands in the gutter on the top edge of a row, or on the top edge of the box. Otherwise it covers the text it is "reading".
2. **Anchors come from layout, not from the camera.** Measure with the `offsetLeft/offsetTop` chain up to the world container (independent of camera transform), and move scrolling content with layout `top`, not `transform`, so anchors follow the scroll.
3. **Scroll from the content, not from keyframes.** Pre-measure each row's bottom once; `scroll(t)` keeps the newest visible row above the lane (smoothed over ~0.24 s). Hard-coded scroll left half-cut rows.
4. **Camera targets must include the mascot.** A push-in centred on the diff pushed the gutter (and the mascot) off-screen. Keep the actor's column inside the visible half-width (`960 / zoom`) at every key, and clamp the centre so the monitor edge never shows.
5. **Do not set `visibility` on a child of a hidden container.** A blinking caret with its own `visibility:visible` leaked through a hidden parent and drew a white block over the permission box. Use `opacity` for blink.
6. **Overlays stay minimal**: only the key HUD. The user in a terminal is the keyboard, so there is no mouse cursor; the HUD is the "user" actor.
7. **Motion blur only on whips**: stdDeviation from camera speed (>900 px/s), on the untransformed `#frame` wrapper through an SVG `feGaussianBlur`; slow moves stay sharp.
8. **Fonts**: the example uses system monospace (`Cascadia Mono`, Consolas). It renders identically on the same machine; if the machine changes, re-check text fit.
9. **Product text was written from memory** (prompt box, `Read(...)`, permission wording). Before a real video, confirm each label with the user or the product docs.
