// High-resolution proof screenshots + text rectangles (for underlines), from Bane's Brave. Read-only.
// usage: node shots.mjs [id ...]   -> ../capture/shots/<id>.png + <id>.json
import fs from "node:fs";
import { attach, sleep } from "./br.mjs";
import { TARGETS } from "./targets.mjs";

const out = new URL("../capture/shots/", import.meta.url);
const { browser, page, cdp } = await attach();

// Hides everything personal on X (nav with account switcher, right column, DM drawer) and cookie bars.
export const CLEAN = `
header[role=banner], [data-testid=sidebarColumn], [data-testid=DMDrawer], [data-testid=BottomBar], #layers, [data-testid=chat-drawer-root],
[data-testid=inline_reply_offscreen], [aria-label="Timeline: Conversation"] [data-testid=tweetTextarea_0], .cookie-banner, #onetrust-banner-sdk, #onetrust-consent-sdk { visibility:hidden !important; }
::-webkit-scrollbar{display:none}`;

function findRects({ phrases, root }) {
  const base = document.querySelector(root || "body") || document.body;
  const walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
  let full = "";
  const map = [];
  const norm = (c) =>
    c
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s/g, " ")
      .toLowerCase();
  for (let n; (n = walker.nextNode()); ) {
    if (!n.parentElement || !n.parentElement.getClientRects().length) continue;
    for (let i = 0; i < n.data.length; i++) {
      const c = norm(n.data[i]);
      if (c === " " && full.endsWith(" ")) continue;
      full += c;
      map.push([n, i]);
    }
  }
  const res = {};
  for (const p of phrases) {
    const q = norm(p).replace(/ +/g, " ");
    const at = full.indexOf(q);
    if (at < 0) {
      res[p] = null;
      continue;
    }
    const r = document.createRange();
    r.setStart(...map[at]);
    const [en, eo] = map[at + q.length - 1];
    r.setEnd(en, eo + 1);
    const lines = [];
    for (const b of r.getClientRects()) {
      if (b.width < 2) continue;
      const y = b.top + scrollY,
        x = b.left + scrollX;
      const l = lines.find((l) => Math.abs(l[1] - y) < b.height * 0.6);
      if (l) {
        const x2 = Math.max(l[0] + l[2], x + b.width);
        l[0] = Math.min(l[0], x);
        l[2] = x2 - l[0];
      } else lines.push([x, y, b.width, b.height]);
    }
    res[p] = lines;
  }
  return res;
}

const ids = process.argv.slice(2);
for (const t of TARGETS.filter((t) => !ids.length || ids.includes(t.id))) {
  try {
    const vw = t.vw || 1280,
      vh = t.vh || 800;
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: vw,
      height: vh,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await page
      .goto(t.url, { waitUntil: "domcontentloaded", timeout: 45000 })
      .catch((e) => console.log(e.message.split("\n")[0]));
    await sleep(t.wait || 4500);
    await page.addStyleTag({ content: CLEAN + (t.css || "") }).catch(() => {});
    await sleep(500);
    await page.evaluate(() => scrollTo(0, 0));
    await sleep(300);
    // hide cookie dialogs and the "you are not verified" upsell (never clicked)
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("div,aside,section")) {
        const t = (e.innerText || "").slice(0, 80);
        if (
          /^(We value your privacy|@\w+, you aren't verified yet)/.test(t) &&
          e.getBoundingClientRect().height < 500
        )
          e.style.display = "none";
      }
    });
    // clip: a column element (e.g. the X timeline) or the whole viewport width, down to maxH css px
    const col = await page.evaluate(
      ([sel, maxH, first]) => {
        const e = sel && document.querySelector(sel);
        const r = e ? e.getBoundingClientRect() : { left: 0, width: innerWidth };
        const arts = [...document.querySelectorAll("article")];
        const n = (t) =>
          t
            .replace(/[‘’]/g, "'")
            .replace(/\s+/g, " ")
            .toLowerCase();
        const end =
          sel && sel.includes("primaryColumn")
            ? arts.find((a) => first && n(a.innerText).includes(n(first))) || arts[0]
            : null;
        const h = end
          ? Math.min(maxH, Math.ceil(end.getBoundingClientRect().bottom + scrollY + 24))
          : Math.min(maxH, Math.max(innerHeight, document.documentElement.scrollHeight));
        return { x: Math.round(r.left), y: 0, width: Math.round(r.width), height: h };
      },
      [t.clip, t.maxH || 1800, t.phrases?.[0]],
    );
    const rects = await page.evaluate(findRects, { phrases: t.phrases || [], root: t.root });
    const shot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { ...col, scale: 1 },
    });
    fs.writeFileSync(new URL(t.id + ".png", out), Buffer.from(shot.data, "base64"));
    const rel = Object.fromEntries(
      Object.entries(rects).map(([k, v]) => [
        k,
        v &&
          v.map(([x, y, w, h]) => [
            Math.round(x - col.x),
            Math.round(y - col.y),
            Math.round(w),
            Math.round(h),
          ]),
      ]),
    );
    fs.writeFileSync(
      new URL(t.id + ".json", out),
      JSON.stringify(
        {
          id: t.id,
          url: t.url,
          cssWidth: col.width,
          cssHeight: col.height,
          pixelRatio: 2,
          rects: rel,
          note: "rects are in css px relative to the png (multiply by pixelRatio)",
        },
        null,
        1,
      ),
    );
    console.log(
      "OK",
      t.id,
      col.width + "x" + col.height,
      "missing:",
      Object.keys(rel)
        .filter((k) => !rel[k])
        .join(" | ") || "-",
    );
  } catch (e) {
    console.log("FAIL", t.id, e.message.split("\n")[0]);
  }
}
await cdp.send("Emulation.clearDeviceMetricsOverride");
await browser.close();
