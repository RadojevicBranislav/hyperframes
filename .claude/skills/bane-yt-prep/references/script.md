# Script (vodič za pričanje)

Reference: `video-projects/yt-produktivnost/SKRIPTA.md`. Format origin: `video-projects/karpathy-vodic-za-pricanje.md`.

## Structure (Hormozi)

1. **Hook (0:00-0:30)**: proof with a number Bane really has ("Ovaj video... (pauza) nisam montirao ja."), the before→after placeholder `[X sati]` → `[Y minuta]`, "most people do X", then the promise ("četiri nivoa ... na četvrtom AI radi, a ti ne"). Reuse the thumbnail visuals here on screen.
2. **Za koga je ovo + šta ćemo proći (0:30-1:00)**: who it's for, who it's not for, the list of levels.
3. **Nivoi 1..N**, each in the same order:
   1. **Pravilo** - one quotable sentence, bold.
   2. **Objašnjenje** in plain words.
   3. **Poređenje** - "većina ljudi ... a ti od danas ..." with simple math (2 h → 30 min, ×5 = 7,5 h nedeljno).
   4. **Tvoja priča / `[TVOJ PRIMER]`** + `[EKRAN]` cue.
   5. **Prelaz** - "i to nas vodi do sledećeg nivoa".
      The last level is the main part and the longest.
4. **Zamka** - Hormozi's inversion: "zamisli najgoru verziju sebe..." and the turn line.
5. **Recap + CTA** - comment prompt tied to the topic; a natural ending line that loops back to the hook.

## Format

- Header: platform, length, who the viewer is, language level, the per-level order.
- `## Pre snimanja`: video in one sentence, tone, rhythm (stop 1 s after numbers and rules), retake rule (stop, wait, repeat the whole sentence), record level by level, marker legend, what to measure first.
- Spoken lines: `> ` one sentence per line, blank line between. Markers: `[EKRAN]`, `(pauza)`, **bold** = stress, `[TVOJ PRIMER]`, `[X ...]` = value he must fill.
- Closing sections: `## Rečnik za usput` (term → how he explains it), `## Šta ne govoriš` (unsourced claims, overclaims, apps not shown), `## Proveri pre snimanja`, `## OBS lista snimanja` (table S1..Sn: what to record, where it's used), `## Odakle struktura` (credits).

## 5th-grade level (default)

- Talk as to an 11-year-old. Short sentences, one thought each, everyday words.
- Explain every tech word the first time in a simple image (skill = recept, agent = AI koji sam uradi više koraka na računaru, projekat = fascikla).
- No idioms that need context, no English unless it's the app's name, no long numbers.
- After rewriting, run `python -I scripts/split_sentences.py SKRIPTA.md` again: rewrites add sentences.
