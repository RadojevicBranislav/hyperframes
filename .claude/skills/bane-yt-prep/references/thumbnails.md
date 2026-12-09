# Thumbnails (3 variants for split testing)

## Variants that worked as a set (first episode)

Each variant tests a different reason to click:

- **A - number / before-after**: "8 SATI" grey with a red marker strike → "47 MIN" huge yellow, small yellow tag "ISTI POSAO". Person large on the left. Pose: surprised.
- **B - result / AI works for me**: 3 tilted app windows with real logos showing finished work ("montaža.mp4 ✓", "inbox 47/47 ✓", "istraživanje 12 izvora ✓"), text "AI RADI." / "JA NE." (yellow). Person right. Pose: leaning back, hands behind head.
- **D - levels / where are you**: stairs 1-4, step 4 yellow, pin "TI SI OVDE ↓" on step 1, text "VEĆINA STANE / NA NIVOU 1". Person right, pointing at the stairs.

Max ~4 words of headline. Readable at phone size.

## Look

- 1920×1080 HTML, `assets/thumbnail/base.css`: dark radial bg with warm yellow glow (`--gx` moves it toward the person), faint 80 px grid, vignette.
- Montserrat Variable 900, uppercase, tight tracking; brand yellow `#FFDC00`; red marker `#ff2b2b` for strikes.
- Person cutout with white rim + yellow glow (`.person` filter).
- Logos: copy from `video-projects/yt-karpati/remotion/public` (claude.svg, chatgpt.png, gemini.png, google.png, youtube.png). Fonts from the same place.
- Style reference: `video-projects/yt-karpati/thumbnail/thumbnail_1280x720.png`.

## Setup

`thumbnail/src/` = `base.css` + `A.html` `B.html` `D.html` from `assets/thumbnail/` (examples from the first episode - rewrite text and layout per topic), plus `fonts/`, `logos/` and `person.png` (cutout) next to them. HTML refers to them by relative path.

## Person cutout

```bash
video-projects/yt-karpati/tools/venv/Scripts/python.exe -I video-projects/yt-karpati/tools/cutout.py in.png out.png
```

rembg BiRefNet-portrait. Until Bane sends real photos, use a frame from an older video (`ffmpeg -ss <t> -i base.mp4 -frames:v 1`) and say it's a placeholder. Ask for one photo per variant with the pose named.

## Render and check

```bash
scripts/render_thumb.sh video-projects/<tema>/thumbnail/src A B D
```

Headless Brave screenshot → `A.png` + `A_1280x720.png`. Open every PNG. Check: text never over the face, nothing cut at edges, readable at 320 px wide (make a side-by-side review sheet with a small copy). Fix by moving/scaling the person first, then text size.
