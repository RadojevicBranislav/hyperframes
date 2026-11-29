// shared helper: attach to Bane's Brave (debug port), or HEADLESS=1 for a private invisible browser (public pages only).
// Read-only: navigate, scroll, screenshot. Never clicks account controls.
import { chromium } from "playwright-core";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function attach() {
  const headless = Boolean(process.env.HEADLESS);
  const browser = headless
    ? await chromium.launch({
        executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",
        headless: true,
      })
    : await chromium.connectOverCDP("http://127.0.0.1:9333");
  const ctx = headless ? await browser.newContext() : browser.contexts()[0];
  const page = headless
    ? await ctx.newPage()
    : (ctx.pages().find((p) => !p.url().startsWith("chrome")) ?? ctx.pages()[0]);
  const cdp = await ctx.newCDPSession(page);
  return { browser, ctx, page, cdp };
}
