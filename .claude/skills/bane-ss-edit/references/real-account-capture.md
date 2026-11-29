# Capturing Bane's real logged-in ChatGPT (ss-3781 recipe)

Goal: the top panel is the real UI (settings, Memory summary, Data controls, typing a prompt) without losing hours to browser setup.

## Setup that works (about 2 minutes)

1. Start OBS yourself (`C:\Program Files\obs-studio\bin\64bit\obs64.exe`). Playwright MCP is unusable (it wants Chrome at a path that does not exist), so use Node scripts with `playwright-core` (`references/tools/`, copy `node_modules` from an earlier project, e.g. `ss-3788/tools`).
2. His Brave must be **closed** (ask first; it holds the cookie DB, and a copy cannot read it). Then launch his normal profile with `brave.exe --remote-debugging-port=9333 --app=https://chatgpt.com/ --window-size=600,560 --force-device-scale-factor=1.8` and `chromium.connectOverCDP` (`rig2.mjs`). A Playwright-launched browser gets the Cloudflare "verify you are human" loop. Never bypass it. Edge refuses debugging on its default profile and is not logged in.
3. OBS captures the Brave window (`[brave.exe]: <title>`, set `WIN_MATCH=ChatGPT` when the page title changes, e.g. "Settings"). `process-take.py <take> <seconds>` finds the flash and crops the 51 px title bar. Window 600x520 CSS px at 1.8 = 1080x936.
4. At the end: delete the raw takes in `C:\Users\Bane-PC\Videos`, close the debug Brave and start it normally (`--restore-last-session`; tabs may not come back, tell him).

## Traps

- At this width ChatGPT is the mobile layout. An invisible duplicate "Show sidebar" button sits over y<36: click (26,41).
- The Chat / Work toggle remembers Work and the profile menu differs; reset with `page.getByText("Chat",{exact:true}).locator("visible=true").first().click()`.
- Blind fixed-coordinate clicks land on private chats. Record at the page's own pace, verify each step (wait for text such as "Log out", "Back to app", "Enable memory"), log marks to JSON and retime the segments to the speech in Remotion (`CLIPS` segments `[srcA, srcB, outA, outB]` in data.ts). Fire clicks without awaiting inside the recorded script: the page lags 1-2 s.
- `locator.click` times out on the sidebar toggle (hidden duplicate); use `page.mouse.click` at the visible one.
- Never press Enter, toggle a setting or delete a memory. For typed prompts type the text and clear it afterwards (Ctrl+A, Backspace), but only when the composer was empty.

## Privacy layer (inject in `prep()` before recording)

- Black plate over the sidebar chat/project list (inside `#browser-sidebar-popover`, hidden when the settings drawer is open).
- Blur every leaf text in the dialog that starts with "Memory summary".
- Hide the composer draft (`.ProseMirror` text transparent) and the home suggestion.
- His name ("Branislav Radojevic / Plus") shows in the profile menu; ask whether to blur it.

## Layouts

- Split: capture in the 810x702 card (scale 0.75).
- Full screen (he reads from the laptop): same capture at 1080 wide, `top = 960 - PROMPT_CENTER` (prompt box centre at y 800 of the capture), black fill, speaker opacity 0, caption at y 1250. Same recording continues, only the layout changes at a hard cut.
