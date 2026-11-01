# Implementation and QA

## 1. Prepare the source

Read the repo's `CLAUDE.md` / `AGENTS.md` and load the `/hyperframes` and `remotion:*` skills that fit the job. Find the source resolution, codec, fps, duration and audio. If the browser does not seek an HEVC / 10-bit recording reliably, make an H.264 / yuv420p preview copy at constant fps with the audio kept; keep the original. `ffprobe` must confirm the same frame count and fps for the original and the preview copy. Tie the composition duration to the real number of available frames so the last frame never asks for an image beyond the file.

Make a transcript with **per-word** timings (local Whisper, `npx hyperframes transcribe`, or the `media-use` skill). Listen and fix obvious errors by hand, especially product names, commands, URLs and proper names. Never invent spoken text. Show a word only during its spoken interval.

When the user reports a duplication, first find out whether the speech, the video frame, or only the text in a graphic / caption repeats. Isolate a short audio clip around the named words; an automatic transcript of the whole recording can skip a quiet false start, so a transcript without a duplicate is not proof there is none. Compare a local transcription of that clip with the sound and find the boundaries at pauses. If the extra part was spoken, remove the same time range from video and audio, ideally on frame boundaries; then shift every later time for scenes, captions, animation, SFX and the end frame. Check duration, frame count and a short audio clip after the cut. If only the text duplicates, fix that layer without cutting speech.

## 2. Assets and the shared manifest

Open the supplied URLs in the built-in browser and capture the relevant screen states. For the user's own account use their screenshot or recording. Crop the source so text stays readable in the planned split or full frame, with a 5–10% invisible safe margin. Aim a click zoom at the exact UI element, then return to a readable layout. Before a generic graphic, check whether a real channel logo, an anonymized message or a sample reminder can show the spoken situation more clearly.

Save a shared section manifest (`start`, `end`, asset, type, spoken cue) and an action manifest (`time`, position in the composition, action, SFX). Keep coordinates in one 1080 × 1920 reference system shared by HyperFrames and Remotion. Mark what is real footage and what is a reconstruction.

## 3. HyperFrames animation

HyperFrames handles screens, graphic sections, clicks, opens, marker strokes and the prompt bar when needed. Motion follows the speech: the first meaningful element enters soon after the section starts, then focus on the element, a short click / press and the open, then a calm shot for reading. The cursor is visible only when it helps; while typing it moves off the words, returns to the send button and gets a subtle SFX. Key positions and transitions must be seek-safe.

For every changed `.html` composition run `npx hyperframes lint` and `npx hyperframes check` before previewing. Fix errors; judge warnings against the real layout. Compare several timestamps against the approved storyboard.

## 4. Remotion composition

Remotion assembles the speech, layout changes, visuals, captions and sound. The talking-head video and audio stay in sync across full speaker, split and full visual, including any cuts the user asked for. The lower split panel covers about half the video, with graphics above on the user's current palette. The caption component uses `useCurrentFrame()` and finds the active word by time. Set hook and caption positions from the real position of head, face and key graphic content across several frames; never assume one fixed coordinate. Do not bake captions into the screenshot.

If a full-frame to split transition stutters, check whether the composition conditionally unmounts and remounts the video or graphic source at the boundary. Keep media that must play through both layouts mounted on the same timeline; change the mask, position or wrapper visibility for the layout. Confirm a hidden layer really stays decoded in the target environment. Compare adjacent frames before and after every transition type and watch Studio playback. Re-check an initial white frame right after load or seek once the media has loaded, to separate preview latency from a render bug.

For MP4 sources use `Video` from `@remotion/media`, on the same version as `remotion`. It requests the exact frame on export. The old `Video` from `remotion` sometimes returned a frame a few positions back in this setup, and `OffthreadVideo` failed here with `No frame found at position`. When using `@remotion/media`, avoid a silent fallback to `OffthreadVideo` once that path has already failed. For other source formats check support before choosing a decoder. When moving from an HTML video element to canvas, CSS `object-fit` may not apply: use the matching prop or an outer wrapper with `overflow: hidden` and explicit positioning to keep the chosen face crop.

The cursor must not cover a command or important text. Exclude the user's end-frame screenshot from any grayscale filter. Keep the speaker's original audio; click sounds stay quiet and short.

## 5. Export checks

When the user asked for an MP4, export to a **new named file**; do not overwrite a failed file until the new one passes. If the render fails, read the exact error, fix the cause and repeat only the needed step. Lower render concurrency can help with limited memory but is no substitute for a correct decoder. Run long renders in the background.

Check:

1. `ffprobe`: resolution, fps, video frame count, duration and the AAC / audio stream.
2. Real frames from the full speaker shot, split shot, full visual, the middle of a UI animation and the ending; check the prompt bar if present.
3. Speaker frame order against the source. A 30 fps MP4 is not enough on its own; a brief jump back to an earlier source frame looks like stutter. Compare the face crop on consecutive frames in full frame and split; for the split compare the same part of the source after scaling and cropping, because different geometry can falsely show a one-frame offset. Look specifically for repeated or held moving frames.
4. Audio against the source at the start, in several middle sections and at the end; check speech continuity, time offset and parts with clicks. AAC duration may differ slightly, but speech must not skip or stall.
5. The end profile in original color, and every caption word readable without colliding with the face or UI text.

For a quality export you can use H.264 / yuv420p, PNG intermediate frames and limited concurrency if memory requires; no setting replaces checking frame order. If the browser cannot start because of a sandbox, report the exact error and use the permitted way to run the authorized export. Only after the checks, mark the new file as final and show it to the user. Clearly label old failed exports as invalid.
