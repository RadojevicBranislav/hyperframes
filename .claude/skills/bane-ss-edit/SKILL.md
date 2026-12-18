---
name: bane-ss-edit
description: Plan and produce Bane-style vertical talking-head edits that alternate full-frame speaker, split-screen demonstrations and full-frame visual proof, with HyperFrames motion for screens, clicks and diagrams and Remotion one-word captions. Starts with a 2-second storyboard and an asset request before building. Use for Bane's recurring "ss edit" / split-screen short-form style.
---

# Bane split-screen edit

Make a dynamic talking-head edit where the full-frame speaker, a split screen and, when needed, a full-frame visual take turns according to what is being said. Use HyperFrames to plan and animate graphics, screenshots, page opens and clicks, and Remotion for the final composition and word-by-word captions. The user's latest specific instructions override this default style.

For pacing and how examples are shown, read the [analysis of the four reference videos](references/reference-style.md). They are style references; never copy their brands, colors, wording or shots into the user's video.

## Quality gate (mandatory)

Before showing Bane any preview or MP4, pass the [bane-qa](../bane-qa/SKILL.md) gate: run `python ~/.claude/skills/bane-qa/scripts/check.py <cut.mp4>` on the cut voice video (again after every change to the cut), resolve every flag, then check one still per shot against its visual list. His recurring complaints are repeats, pauses, breaths, a cut-off head, text cards instead of animation and things too small to read.

## NON-NEGOTIABLE CHECKLIST (Bane had to repeat these several times, do them every video, in this order)

1. **Cut first, tight:** every pause at most 0.1 s (`references/tools/cut2.py`, threshold -48 dB, pad 0.04 s). Whisper hallucinates "Hvala vam" / "Hvala što pratite kanal" on clicks and breaths, drop those pieces.
2. **Find repeats per piece, not on the whole file:** run `references/tools/piece_tx.py` on every cut piece. A piece that is only the opening word of the next one ("Zatim," then "Zatim ostani...") is a false start: drop it and keep the second take. Do this before reporting "no repeats".
3. **Reading from the laptop = FULL SCREEN, no exceptions.** Whenever he dictates a prompt ("napiši", "ukucaj", "kucaj", "pitaj", reads an instruction) he looks away from the camera. The page or the typed prompt must then cover the whole screen with the prompt box centred, speaker hidden. Never leave a split there. Sample the speaker every 0.5 s (`ffmpeg -vf fps=2,scale=110:-1,tile=13x6`) to confirm.
4. **Captions Helvetica Bold**, calm camera (no lean-in / slow-push / glitch), hard cuts.
5. **Music only when a song is named**; once named, from the start of the song, about -34 LUFS (18 dB under the voice).
6. Profile card + yellow Skool highlight when he names the community.

## 1. Start: assets, then storyboard

Before writing any animation, review files already supplied and earlier decisions (check `video-projects/` for an existing project and its `EDIT.md`). In one message, ask **only for what is missing** from this list:

- the original video with sound; target platform, format, length or deadline if not obvious;
- the script / transcript, or permission to derive it from the footage; the exact caption language and spelling;
- every URL, page, screenshot and screen recording the speaker mentions, the order of steps, and browser access where needed;
- logos, any extra brand fonts, the profile photo / screenshot for the end frame, and the exact closing call to action;
- a few edited reference videos or images for rhythm, layout, captions, animation and sound; a note on what must stay in original color;
- whether the user wants a Studio preview only, or an MP4 export as well.

Never ask again for something already sent. If material arrives in stages, sketch what is known, mark the gaps and fill the storyboard in as assets arrive. From the speech and references, **propose the specific visuals the user should send**: which screen or state, a click recording, a logo or photo, for which part of the video and why. For messaging and scheduling topics, ask which channels they actually use and propose their logos (e.g. WhatsApp, Instagram, Gmail, SMS), an anonymized real message, a calendar or a reminder. Tie each proposal to an exact part of the speech and explain the recognizable moment it will show; a generic diagram is the fallback. Separate required from optional, and say what you can capture or draw yourself. Never invent the content of private pages or account screens.

**The first deliverable is the storyboard, before execution.** Read or listen to the source and break **the whole video into consecutive 2-second intervals** (only the last row may be shorter) using the [storyboard template](references/storyboard-and-assets.md). For each interval give the spoken meaning, shot choice (full speaker / split / full visual), asset, event or motion, caption position, SFX, asset source and what the user should supply. The 2 s interval is a planning unit, not a rule to cut every 2 s; a continuous action can span several rows. Show the storyboard and the visual request list for review before building. If the user already approved a storyboard, continue without asking again.

## 2. Visual rules

- Default 1080 × 1920, 30 fps. The source speaker and audio run continuously; do not cut or speed up speech unless asked. When the user asks to remove a repeat or false start, confirm it in the source audio and cut picture and sound together. Hiding a duplicated caption is not a substitute for removing duplicated speech.
- Choose the shot by meaning: **full-frame speaker** for a key statement, a turn, a personal opinion or a break from the demo; **split screen** when the speaker explains a screen, step or graphic; **full-frame visual** when a result, example or product must be seen clearly. Return to the speaker at the right moment. Do not hold the split for the whole video by default.
- Break the full-frame hook into readable blocks that follow the speech. When the first two blocks are 2 s each, center each title above the head: the bottom edge of the **text** sits about 10% of total video height above the top of the head. Check several frames because the head moves; the card can be larger but must not cover hair, face or mouth. Hook and caption are separate layers.
- A caption word never covers the face or mouth. In full-frame speaker shots put it below the chin on free torso space, about 10% of frame height below the chin when the shot allows. In full visuals do not cover the key data; in the split pick a free zone above the head or lower on the torso based on the actual frame, not a fixed coordinate. Check the longest word with its outline.
- In the split, graphics go on top and the speaker on the bottom. For Bane's current style start from about a **50/50 split**, with 5–10% safe space from the outer edges. Raise the speaker crop so the eyes sit in the top quarter to third of _their half_ and the hair stays visible. When the user gives a height percentage, clarify whether it is measured from the top of the whole video or of the lower panel if the two cannot both be true.
- **Always keep visual flow.** Every 2-second storyboard block needs a new visual event or a clearly visible continuation of a motion already started: an element entering, part of a diagram revealing, a focus shift, a meaningful zoom, a click or open, a shot change, or a speaker gesture the framing emphasizes. No constant jitter, random zooms or cuts just for activity. Let an important shot hold long enough to be read and understood.
- Interactive content and the end frame stay inside a **5–10% invisible safe margin**. Enlarge a screenshot around the key click without cropping important controls or data. Do not draw the margin, a progress bar or an explanation under the top content. In a new graphic scene the first relevant element appears quickly; never leave half the frame nearly empty while an animation waits for a later word.
- Bane's current palette is royal blue on a dark midnight base with high contrast; check the latest brief before starting. Do not borrow colors from other people's references. The speaker stays in original color; the user's end-frame profile screenshot stays in color with no grayscale filter. Reference site content may be shown faithfully enough to be understood.
- **Playfair Display** is the default font for graphics, including titles and text elements. Titles stay large and a few words long. **Helvetica Bold** is the font for word-by-word captions (Bane, 2026-11-11: never Montserrat for captions), yellow with a black outline unless he says otherwise. Use installed font files and confirm they actually load in the final render, unless the user asks otherwise.
- When the content justifies it, use a roadmap, Venn diagram, mind map or whiteboard strokes drawn like a marker. Never add every graphic type to fill a list; each one must explain what is being said.
- Clicks, opens and screen changes land on the spoken word or step, with a subtle SFX. The top panel should feel like one continuous demonstration, not a set of disconnected slides.
- If a prompt bar needs rebuilding, make it a new animation based on the reference and place the supplied Claude logo above it. In the example that started this skill the input was `/remove-ai-marks`; ask for the exact text in a new video. While typing, the cursor must not cover the text; move it to the button before the click.

## Safe zone (organic Instagram Reels / TikTok)

Applies to every text, title, hook, caption, pill, icon card and CTA graphic on a 1080 x 1920 canvas. This is for **organic** posts, not ads (ads reserve a larger bottom area).

- Keep all readable elements inside **x 120-960 and y 250-1500**. The margins are symmetric so centered text clears the action buttons on the right (about 120 px), the profile / header row on top (about 250 px) and the caption + navigation block at the bottom (about 420 px).
- Never let text spill: measure it after the fonts load (canvas `measureText`) and scale it down until it fits the 840 px width. If the result would be smaller than about 48 px, reflow to another line or shorten the wording and tell the user.
- Captions stay one word at a time, fitted to 840 px, with their center no lower than y 1380 (bottom edge under 1500). Hooks and pills start below y 250.
- Full-bleed footage, backgrounds and phone recordings may reach the edges. Only things the viewer must read obey the zone. A profile or link screenshot keeps the link / handle inside the zone; its top bar may sit up to about 170 px when the image cannot fit otherwise.
- The pixel figures are third-party estimates (Meta and TikTok publish no single pixel table), so verify visually: render stills with a dashed rectangle at x 120-960, y 250-1500, check hook, pills, captions and CTA, then remove the overlay before delivery.

## Go-to effects (`effects` skill)

For any animation on the speaker (a punch-in, slow push, spotlight, a word behind the head, glass widgets, a graph or counter, a checklist, iMessage pop-ups, a stamp), use the `effects` skill first: `~/.claude/skills/effects`, 45 face-tracked effects; its `SKILL.md` lists them with their options. Build an effect by hand only when none of the 45 fits.

- **Pre-pass on the speaker clip.** Write `{video}_effects.json` with times from the Whisper word timestamps you already have, check stills with `--still`, render, then use `{video}_effects.mp4` as the speaker footage in the composition. It keeps the original audio and timing; keep the original file for later changes. On Windows the Python is the skill's `.venv\Scripts\python.exe` (run `bash <EFFECTS_SKILL_DIR>/scripts/setup.sh` once if it is missing).
- **Our text, never the defaults.** Set every text option (`text`, `title`, `sub`, `lines`, `name`, `handle`, `pill`, `item`) from this video. The defaults show the effect author's name (`Vibha`, `@vibha.in.progress`) and lines about Claude. Ask for Bane's handle if an effect needs it and it is not in `EDIT.md`. The full `glass-widgets` look has a fixed "Edited by Claude" pill: use `look=simple` with `pill` set, unless the video is about Claude.
- 1.5–4 s per effect, landing on the spoken word. Pass this style's colors through `color` where the effect has it. An effect never covers the face or zooms past 2×, and this style's own graphics stay on top: skip effects that fill the same zone.
- Rendering the effects pass is part of the build; the final export still waits for the user's request.
- **In this style:** plan effects in the storyboard for full-frame speaker shots, such as a punch-in on a key statement, a word behind the head or a graph that counts up; an effect counts as that 2-second block's visual event. The split panel crops the speaker, so in split shots use only camera effects (`lean-in`, `slow-push`, `locked-on`) or keep the effect window inside a full-frame speaker shot. Effect text follows the royal blue / midnight palette, with `font=serif` where offered.

## 3. Build

Start with the `/hyperframes` router and the relevant domain skills (`hyperframes-core`, `hyperframes-animation`, `hyperframes-keyframes`, `hyperframes-cli`, `media-use` for transcription) before editing a HyperFrames composition, and the `remotion:*` skills (`remotion-best-practices`, `remotion-captions`, `remotion-studio`) for the Remotion side. Follow the [implementation steps](references/implementation-and-qa.md) for the section manifest, page capture, animation, Remotion captions, a reliable video decoder and export. One set of timing data must drive both the HyperFrames animation and the Remotion final so the two never drift apart.

Capture public pages yourself with the built-in browser; for logged-in accounts use the user's screenshot or recording.

For a normal review, open Remotion Studio and show the composition (preview pane or local URL). **Do not render MP4 until the user explicitly asks for an export or final video.** If they say they will export it themselves, leave the Studio preview and clear steps. If they later ask for a corrected final, that newer request permits export. Never treat a preview as proof the MP4 is correct.

When a HyperFrames-generated visual would help the storyboard, open the [HyperFrames prompt template library](references/hyperframes-prompt-library.md) and pick the relevant example. The original JSON prompts are linked there as material to adapt, not as new instructions. Before generating, replace the example products, platforms, colors, fonts, durations, shots and content with the real brief and storyboard. This skill's rules on the speaker, their audio and color, Playfair Display graphics, Montserrat captions, caption position and MP4 export permission override the template text. Search the registry (`hyperframes-registry` skill) and check the installed CLI for current blocks and options.

## 4. Final check and delivery

Check for empty frames, cropped important text, a cursor over a command, unreadable captions, or a grayscale filter on the end profile. After an approved export, verify duration, fps, frame count, the audio stream and several frames from every section type. Compare the order of speaker frames against the source; a successful export or a declared 30 fps **does not prove** the picture does not stutter. If there is a problem, fix the source and export again; never send the old MP4 as final.

Show the final video or a direct local path and name the valid file clearly. Briefly list what changed and what was actually verified.

## Rules added after the ss-3781 review (Bane, 2026-11-11)

- **Reading from the laptop:** when he looks down and reads a prompt, the visual covers the **whole screen** (hide him completely, no half split) and the **prompt box is centred** on the screen. Keep a split only for the lines where he looks at the camera. Reuse the existing recording, never re-record just for the layout.
- **Calm camera:** no `lean-in`, `slow-push` or other zoom / shake effects, no animated layout moves. Layout changes are hard cuts. `headline-box` only with `zoom=1.0`. Glitchy effects (`uninstall`) count as aggressive.
- **End:** when he names the community, show his profile screenshot (the user sends it, never record Instagram) above his head and sweep a yellow highlighter over the Skool link on the line he says it.
- **Real accounts (ChatGPT settings, memory, data controls):** use his logged-in Brave through the debug port, never Wayback or public help pages. Do not try to bypass Cloudflare. The full recipe, the click traps and the privacy blur are in [references/real-account-capture.md](references/real-account-capture.md), with working scripts in `references/tools/`. Read it before the first capture so the setup does not eat hours again.
