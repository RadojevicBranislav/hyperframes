# Byte scene catalog (Living Screencast, 2D, Remotion)

All code is in `assets/remotion-template/src/` (`common.tsx`: `Mascot`, `Cursor`, `Wallpaper`, `hopTrack`, `track`, `fadeIn`; `scenes1.tsx`, `scenes2.tsx`: the scenes below). A scene is `({len, a}) => ...`, `len` = scene seconds, `a` = anchors in scene-local seconds (computed by `gen_data.py` from source-time words).

## Helpers

- `hopTrack(pts, t, hopT, arc)` -> `{x, y, sq, look}`: Byte sits on `pts[0]`, then hops to each next point, landing exactly at `pts[i].t` (squash `sq` after landing, `look` = facing). Use `{t:0, x:-150, y:...}` as an off-screen start. Per-point `arc` for hop height. In 1-D scenes (seesaw) `x` = offset along the plank.
- `track(keys, t)`: eased keyframes for camera / cursor.
- `Cursor`: oversized arrow, enters from off-screen, `push` scale on click.
- `Box` (scenes1): wallpaper + slow drift wrapper; `ByteAt`: draws Byte with feet at (x, y); `Logo k h`: real logo image, `dim` greys it until it is "lit".
- Light a thing when Byte lands: border `rgba(32,211,194, 0.15 + 0.85*k)`.

## Scenes (idea -> metaphor -> Byte move)

| Spoken idea                       | Scene                                                                         | Byte                                            |
| --------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------- |
| list of N platforms / items       | `Platforms`: row of tiles with logos, counter pops at the end                 | runs along the tile tops                        |
| "X is a balance of A and B"       | `Seesaw`: plank tilts with Byte's position, wobble after landing              | balances, hops side to side                     |
| "N years ago..."                  | `Years`: counter 0->N + grid of photo frames                                  | hops frame to frame                             |
| trust built over time             | `Tower`: blocks drop and stack, label "poverenje"                             | rides the tower up                              |
| growth                            | `Growth`: line draws point by point, label RAST                               | hops along the points                           |
| "A is the same as B" (50.000 = 0) | `Equal`: two cards and a big "="                                              | lands on "=", double hop                        |
| mirror / reality check            | `Mirror`: mirror frame, reflection mirrored in x                              | meets its reflection                            |
| hard climb to a reward            | `Mountain`: ledges up a slope, flag at the top                                | climbs ledge by ledge                           |
| short videos / feeds              | `Shorts`: three phones with scrolling feeds + logos                           | hops phone to phone                             |
| 1 becomes many                    | `Crosspost`: post card, cursor clicks "Objavi", copies fly out                | divides into three Bytes                        |
| two big words / title             | cards-library `TitleScene`                                                    | hops word to word, lands on a tag               |
| a long process                    | cards-library `ExperienceScene` (word boxes + slow bar)                       | hops over the words                             |
| collect things                    | cards-library `CollectScene` (cursor drags chips into a box)                  | hops on the box edge per drop                   |
| first step                        | cards-library `StepsScene` (staircase)                                        | climbs the first steps                          |
| 3 questions                       | cards-library `QuestionsScene` (3 cards with icons)                           | hops card to card                               |
| three steps in a workflow         | pipeline of nodes with connectors (Insert2 in kurs-uvod; see `cards-library`) | hops node to node, signal travels the connector |
| numbers on real profiles          | `insert-profiles-counters.tsx` (four profile windows, camera push, counters)  | hops card to card, count starts on landing      |

Avoid: a checklist more than once per video; Byte floating; cursor over text; the same locomotion in neighbouring scenes.

## Logos (real files, Downloads)

Copy into `public/media/logos/` with `ffmpeg -vf scale=400:-1`:

| Platform  | File in `C:\Users\Bane-PC\Downloads`                                  |
| --------- | --------------------------------------------------------------------- |
| Instagram | `Instagram_logo_2016.svg.png` (also `instagram.png`)                  |
| TikTok    | `TikTok_Logo.webp` (square black background: crop with border radius) |
| YouTube   | `Youtube_logo.png` (400x277, wide)                                    |
| Facebook  | `vecteezy_rectangle-facebook-icon-logo-symbol_*.png`                  |
| X         | `vecteezy_social-media-x-logo-black-and-white-png_*.png`              |
| Threads   | `vecteezy_illustration-of-threads-logo_*.png`                         |

Also present in Downloads: Claude, ChatGPT, Google (Drive, Docs, Sheets, Gmail, Calendar), Canva, Notion, Grok, Snapchat... (search `logo` and the tool name). The six above are already in `assets/remotion-template/logos/`. If a needed logo is not found, tell Bane exactly which one.

## Bane's own profile numbers (from his screenshots, 2026-11-16)

Instagram `orca.ai.bane` 109K followers, 374 posts, 42 following; TikTok `aiautomationorca` 43.6K followers, 364.5K likes; Facebook (Branislav Radojevic) 10K followers; YouTube 1,535 subscribers (+137 in 28 days); Skool `skool.com/orca-ai-studio-2442`, "ORCA AI Studio". Use only when he says them in the video, and re-check against fresh screenshots.

## Scenes added with kurs-3 (marketing funnel intro), `src/scenes3.tsx`

| Spoken idea                                                   | Scene                                                                                                | Byte                                           |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| funnel stages (TOF/MOF/BOF), attention flowing in             | `Funnel` (v1 intro, v2 recap with sources), falling dots                                             | lands on each tier's top edge, back to the top |
| kinds of content (educational, fun, + a third that is coming) | `Kinds`: cards with cap / smiley icons, dashed "?" third card                                        | hops card to card                              |
| items of one category                                         | `Personal`: big title + six chips that light as each word is said                                    | hops chip to chip                              |
| "do not sell anything"                                        | `NoSell`: PRODAJA tag, cursor click draws a red prohibition sign                                     | stands on the tag                              |
| "36 months"                                                   | `Months`: counter 0 -> 36 with a 36-segment bar                                                      | hops along the bar by sixes                    |
| giving value for free                                         | `Give`: content chips fly from "moj sadrzaj" to people, BESPLATNO stamp, heart                       | stands on the source card                      |
| respect / audience                                            | `Respect`: stage plank, crowd of avatars with rising hearts                                          | stands on the stage                            |
| a community / product card                                    | `Skool1`: banner image (`logos/skool_banner.png`, cropped from Downloads `skool.png`), BESPLATAN tag | hops on the card                               |
| "N courses" + materials                                       | `Skool2`: 6 numbered tiles with a live counter + material chips                                      | hops tile to tile, then chips                  |
| paid tier                                                     | `Premium`: lock opens on a click, gold PREMIUM                                                       | stands on the card                             |
| closing "what comes next"                                     | `Pipeline`: logo title + three nodes with connectors                                                 | lands on the logo, then node to node           |

Project wiring example: `src/video-kurs3.tsx`, `scripts/gen_data_kurs3.py`. Lessons: when a hop would start before the scene starts (anchor < hop time) clamp the anchor (`Math.max(a.x, 0.7)`); a text label near a hop path gets overlapped - keep the hop lane clear; strokes drawn with dash offset show a dot at offset 0 - hide them until progress > 0.

## Scenes added with kurs-4 (Instagram content types), `src/scenes4.tsx`

| Spoken idea                                | Scene                                                                 | Byte                    |
| ------------------------------------------ | --------------------------------------------------------------------- | ----------------------- |
| N kinds of something (5 content types)     | `Five`: 5 icon tiles (Reels, carousel, single, story, live) + big "5" | runs along the tiles    |
| video = most trust                         | `ReelsTrust`: phone with play, hearts rising                          | stands on the phone     |
| fastest growth / millions of views         | `Views`: speedometer, needle + counter to 1.000.000+                  | on top of the dial      |
| X -> Y overnight (7.000 -> 20.000)         | `Viral`: two counter cards, night sky + moon, counter ramps           | hops left card to right |
| swipe post + music helps reach             | `Carousel`: sliding stack, note pops, card jumps into a Reels phone   | on the front card       |
| follower threshold ("only with 10-15K")    | `Gate`: bar + red wall, card runs into the wall and bounces           | on the wall             |
| photos with no business use                | `Photo`: polaroid frames + crossed-out briefcase                      | hops frame to frame     |
| story = bridge TOF -> MOF (webinar)        | `Story`: gradient ring + TOF/MOF cards + arrow                        | ring, TOF, MOF          |
| sending people to one part of the audience | `Forward`: Skool banner + webinar chips stream dots into a box        | hops source to box      |
| wait until 20.000                          | `Wait20`: live dot, counter to 20.000, bar                            | hops along the bar      |
| live = real-time conversation              | `LiveRoom`: window with LIVE badge, chat bubbles                      | on the window           |

`gen_data.py` clamps anchors to >= 0.9 s so no hop starts before the scene does (the scene start is clamped by the silence mapping).

## Scenes added with kurs-5 (how to make content: hook / body / CTA), `src/scenes5.tsx`

| Spoken idea                       | Scene                                                                                      | Byte                        |
| --------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------- |
| "three main things"               | `Three`: HOOK / BODY / CTA(optional) cards                                                 | lands on HOOK               |
| first 3 seconds + 3 kinds of hook | `Hook`: ring counting 0.0 -> 3.0 s + chips (visual, text, spoken)                          | on the ring, then chips     |
| stop the scroll, stay longer      | `Scroll`: phone feed that brakes, STOP stamp, two watch-time bars                          | on the phone, then the bars |
| value delivered to the viewer     | `Body`: BODY card with "vas sos" / "najbolja vrednost" chips, "znanje" flowing to a viewer | on the card                 |
| comment keyword / link / follow   | `Cta`: typed "Claude" + Posalji click, link chip, follow button                            | card, link, follow          |
| pushy commands feel bad           | `Skeptic`: four command chips + red line "naredjivanje"                                    | along the chips             |
| help vs. sell                     | `Help`: savet (check) vs prodaja (crossed)                                                 | hops to the crossed card    |
| the selfish part                  | `Selfish`: "JA" circle with a prohibition sign                                             | on the circle               |
| at least a year                   | `Year`: 12 month tiles light up                                                            | along the top row           |
| community example                 | `Community`: Skool page with zoom + chips                                                  | page top, then the card     |
| free first, packages later        | `Free`: BESPLATNO card then three paket cards                                              | hops to packages            |
| authority from examples           | `Authority`: shield grows as "moj primer / klijenti / poznanik" chips fly in               | on the shield               |
| turn it into value                | `Convert`: free courses / challenge / talking                                              | tile to tile                |

Dedup list for this video (REMOVE in `build_cut.py`): a restart ("on ce ostati proslijedno"), "taj glavni,", "sa kojima mozete da,", the first "paketove", a garbled stretch near "na, recimo,".

## Scenes added with kurs-6 (10 excuses), `src/scenes6.tsx`

Each scene carries a small "IZGOVOR n" tag top-left (`Tag`) - handy for list videos.

| Spoken idea              | Scene                                                                     | Byte                     |
| ------------------------ | ------------------------------------------------------------------------- | ------------------------ |
| "10 excuses, all lies"   | `Ten`: giant 10 + ten pills that get a LAZ stamp one by one               | on the 10, then the grid |
| no time (6h screen time) | `NoTime`: red ring "6h+", other-people's-content bar vs yours             | ring top, bars           |
| no good camera           | `NoCamera`: blurred laptop vs phone with a check                          | laptop, phone            |
| don't know what to film  | `WhatToRecord`: 7 idea chips                                              | along the chips          |
| what will people think   | `Think`: bubble + 12 avatars each thinking "ja"                           | on the bubble            |
| I dislike my looks/voice | `Ugly`: two thumbs-down cards, then a 100.000 counter                     | cards, counter           |
| saturated market         | `Saturated`: 21 identical tiles, one turns teal and rises                 | on the rising tile       |
| can't edit -> AI         | `EditAi`: timeline, cursor clicks the AI button, clips snap in, playhead  | timeline, button         |
| perfection is a mirage   | `Perfect`: START pad vs a star that runs away                             | pad                      |
| plans are alive          | `LivePlan`: cards reshuffle, a rigid slab cracks                          | on a card                |
| 99% only plan            | `Leap`: a crowd of "plan" bubbles at a cliff, Byte jumps the gap          | the leap                 |
| "I'll start on Monday"   | `Monday`: crossed-out calendar, then a streak grid lights                 | calendar, streak         |
| start now                | `StartNow`: endless plan sheets vs a START button (cursor click) -> KRENI | on the button            |

Source-format lesson (iPhone MOV): HEVC 10-bit HLG with a rotation tag. ffmpeg autorotates; tonemap after concat with `zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p` (see `scripts/build_cut_hdr_mov.py`); the clip's audio is already -27 LUFS so no +36 dB boost, just `loudnorm`. Tonemapping 6 minutes takes a few minutes: run it in the background. Pass the source path directly to ffmpeg (do not copy 600 MB).
