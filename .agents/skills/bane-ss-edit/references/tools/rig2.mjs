// Attach to the user's real, logged-in Brave (started normally with a debug port). Reuses it if already running.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const BRAVE = "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe";
const PORT = 9333;
export async function attachBrave(url, { scale = 1.8, w = 1080, h = 936 } = {}) {
  let browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => null);
  if (!browser) {
    const tw = Math.ceil(w / scale),
      th = Math.ceil(h / scale);
    spawn(
      BRAVE,
      [
        `--remote-debugging-port=${PORT}`,
        "--remote-allow-origins=*",
        `--app=${url}`,
        `--window-size=${tw},${th + 40}`,
        "--window-position=0,0",
        `--force-device-scale-factor=${scale}`,
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-features=CalculateNativeWinOcclusion",
      ],
      { detached: true, stdio: "ignore" },
    ).unref();
    for (let i = 0; i < 30 && !browser; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => null);
    }
    if (!browser) throw new Error("cannot attach to Brave");
  }
  const ctx = browser.contexts()[0];
  let page = ctx.pages().find((p) => p.url().startsWith(url.slice(0, 20))) ?? ctx.pages()[0];
  await page.waitForLoadState("domcontentloaded").catch(() => {});
  const tw = Math.ceil(w / scale),
    th = Math.ceil(h / scale);
  const cdp = await ctx.newCDPSession(page);
  const { windowId } = await cdp.send("Browser.getWindowForTarget");
  for (let i = 0; i < 5; i++) {
    const inner = await page.evaluate(() => [innerWidth, innerHeight]);
    if (inner[0] === tw && inner[1] === th) break;
    const { bounds } = await cdp.send("Browser.getWindowForTarget");
    await cdp.send("Browser.setWindowBounds", {
      windowId,
      bounds: {
        windowState: "normal",
        left: 0,
        top: 0,
        width: bounds.width + (tw - inner[0]),
        height: bounds.height + (th - inner[1]),
      },
    });
    await page.waitForTimeout(400);
  }
  return { browser, ctx, page, cdp, scale, tw, th, close: () => browser.close() };
}
