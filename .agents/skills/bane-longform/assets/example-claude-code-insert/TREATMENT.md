# Treatment: test insert for bane-longform (12 s, video only, 1920x1080, 30 fps)

Purpose: prove the "animations = Living Screencast" rule on a real, checkable product (Claude Code in a terminal). The speaker's voice would play over it; this insert has no VO, no music.

Idea in one line: Byte (an original teal pixel character) lives in the terminal and acts out "say it, it reads, it proposes the edit, you approve".

## Three candidate structures

1. **One take, one task** (chosen). Empty prompt -> typed request -> reads two files -> proposes an edit -> user approves. Camera: push-in to the caret, whip to the results, push-in to the diff, pull back.
2. **Bug hunt.** Mascot chases an error line through logs; needs invented log content, longer than 12 s.
3. **Before/after race.** Two windows, old way vs Claude Code; split screen too busy for 12 s and for 1080p reading size.

## Choice

Structure 1. Every beat hangs on a real UI state change; the keystroke HUD is the user (a terminal has no mouse cursor), Byte is the software.

## Shots (insert time)

| t         | UI state                                                    | Byte                                                                             | Camera                           |
| --------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------- |
| 0.0-1.2   | empty prompt box, welcome banner                            | drops from the title bar, lands on the top edge of the prompt box (squash, dust) | full window, slight drift        |
| 1.2-4.7   | prompt typed, HUD shows last keys                           | rides the caret along the box top edge                                           | push-in to caret                 |
| 4.8-5.6   | Enter: message moves to the transcript                      | hop, arms up                                                                     | whip to transcript (motion blur) |
| 5.6-8.0   | reply, `Read(...)` x2 with results                          | jumps row to row, eyes follow lines                                              | slow drift                       |
| 8.0-9.6   | `Update(...)` with diff (green/red lines)                   | stands on diff header, reads                                                     | push-in to diff                  |
| 9.6-10.8  | permission box: "Do you want to make this edit ...?"; Enter | stands on the box top edge, eyes on "1. Yes"; cheers on Enter, pixel check mark  | locked                           |
| 10.8-12.0 | "Updated ... with N additions"                              | waves                                                                            | pull back to full window         |

## Rules kept from STYLE.md

Real UI labels only (see Facts), redrawn in HTML; no screenshots; no hand; mascot stands only on top edges of real elements, position measured from the live DOM, stepped to half-pixels; text-free lane for the mascot (left gutter + a gap above the prompt); zoom >= 1; motion blur only on the whip; overlays only: key HUD.

## Facts to double-check with the user (product copy I wrote from memory)

- Prompt box: `> ` prompt, rounded border; tool lines `● Read(path)` with `⎿  Read N lines`; edit lines `● Update(path)` with a diff; permission box text "Do you want to make this edit to <file>?" with "1. Yes", "2. Yes, allow all edits during this session (shift+tab)", "3. No, and tell Claude what to do differently (esc)"; result `⎿  Updated <file> with N additions`.
- File names and code in the diff are made up (the app under test is fictional).
