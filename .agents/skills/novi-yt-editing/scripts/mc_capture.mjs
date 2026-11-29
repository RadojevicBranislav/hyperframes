// Match-cut material: finds the word "Karpathy" on PUBLIC pages and saves a crop centred on it,
// rendered so that the word is TARGET_W device px wide (no upscaling later). Private headless browser only.
// usage: HEADLESS=1 node mc_capture.mjs [id ...]  -> ../remotion/public/matchcut/<id>.png + mc_raw/<id>.json
import fs from "node:fs";
import { attach, sleep } from "./br.mjs";

if (!process.env.HEADLESS) {
  console.error("refusing to run without HEADLESS=1");
  process.exit(1);
}

const TARGET_W = 430,
  CROP_W = 2112,
  CROP_H = 1188;
const outImg = new URL("../remotion/public/matchcut/", import.meta.url);
const outRaw = new URL("./mc_raw/", import.meta.url);
fs.mkdirSync(outImg, { recursive: true });
fs.mkdirSync(outRaw, { recursive: true });

const X = (id, status) => ({
  id,
  url: `https://platform.twitter.com/embed/Tweet.html?id=${status}&theme=light&dnt=true`,
  vw: 560,
  wait: 6000,
  css: "body{background:#fff!important} article{border:0!important}",
});

const TARGETS = [
  X("x_anthropic", "2056753169888334312"),
  X("x_vibe", "1886192184808149383"),
  X("x_hackertube", "2116957135661945283"),
  { id: "wikipedia", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy", sel: "h1", vw: 1280 },
  {
    id: "wikipedia_body",
    url: "https://en.wikipedia.org/wiki/Andrej_Karpathy",
    sel: "#mw-content-text p",
    vw: 1100,
  },
  {
    id: "wikipedia_de",
    url: "https://de.wikipedia.org/wiki/Andrej_Karpathy",
    sel: "#mw-content-text p",
    vw: 1100,
  },
  {
    id: "techcrunch",
    url: "https://techcrunch.com/2026/05/19/openai-co-founder-andrej-karpathy-joins-anthropics-pre-training-team/",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "decoder",
    url: "https://the-decoder.com/andrej-karpathy-says-programming-is-unrecognizable-now-that-ai-agents-actually-work/",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "gigazine",
    url: "https://gigazine.net/news/20250620-andrej-karpathy-software-is-changing/",
    sel: "h1",
    vw: 1100,
    wait: 6000,
  },
  {
    id: "fortune",
    url: "https://fortune.com/2026/05/19/who-is-andrej-karpathy-vibe-coding-anthropic-openai-rubiks-cube/",
    sel: "h1",
    vw: 1200,
    wait: 7000,
  },
  {
    id: "axios",
    url: "https://www.axios.com/2026/05/19/anthropic-openai-karpathy-andrej-claude",
    sel: "h1",
    vw: 1100,
    wait: 7000,
  },
  {
    id: "inc",
    url: "https://www.inc.com/ben-sherry/why-openai-cofounder-andrej-karpathy-just-joined-its-fiercest-rival/91346675",
    sel: "h1",
    vw: 1200,
    wait: 7000,
  },
  {
    id: "techrepublic",
    url: "https://www.techrepublic.com/article/news-andrej-karpathy-joins-anthropic/",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "neowin",
    url: "https://www.neowin.net/news/openai-co-founder-andrej-karpathy-joins-anthropic/",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "neowin_amp",
    url: "https://www.neowin.net/amp/openai-co-founder-andrej-karpathy-joins-anthropic/",
    sel: "h1",
    vw: 900,
    wait: 6000,
  },
  {
    id: "daringfireball",
    url: "https://daringfireball.net/linked/2026/05/19/karpathy-anthropic",
    vw: 1000,
  },
  {
    id: "washtimes",
    url: "https://www.washingtontimes.com/news/2026/may/19/andrej-karpathy-leaves-openai-join-anthropics-ai-research-team/",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "analyticsindia",
    url: "https://analyticsindiamag.com/ai-news/andrej-karpathy-joins-anthropic",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  { id: "simonw", url: "https://simonwillison.net/tags/andrej-karpathy/", vw: 1100 },
  { id: "karpathy_ai", url: "https://karpathy.ai/", vw: 1100 },
  { id: "bearblog", url: "https://karpathy.bearblog.dev/hacker-tube/", vw: 900 },
  { id: "bearblog_home", url: "https://karpathy.bearblog.dev/blog/", vw: 900 },
  { id: "github", url: "https://github.com/karpathy", vw: 1280, wait: 5000 },
  { id: "github_nanogpt", url: "https://github.com/karpathy/nanoGPT", vw: 1280, wait: 5000 },
  { id: "arxiv", url: "https://arxiv.org/abs/1506.02078", sel: ".authors", vw: 1100 },
  { id: "arxiv_cap", url: "https://arxiv.org/abs/1412.2306", sel: ".authors", vw: 1100 },
  { id: "openai", url: "https://openai.com/index/introducing-openai/", vw: 1100, wait: 7000 },
  {
    id: "hn_search",
    url: "https://hn.algolia.com/?dateRange=all&page=0&prefix=false&query=Andrej%20Karpathy&sort=byPopularity&type=story",
    vw: 1100,
    wait: 6000,
  },
  { id: "hn_item", url: "https://news.ycombinator.com/item?id=44314423", vw: 800 },
  { id: "cs231n", url: "https://cs231n.stanford.edu/2016/", vw: 1100 },
  { id: "rnn_blog", url: "https://karpathy.github.io/2015/05/21/rnn-effectiveness/", vw: 1000 },
  { id: "gh_blog", url: "https://karpathy.github.io/", vw: 1000 },
  {
    id: "medium",
    url: "https://karpathy.medium.com/software-2-0-a64152b37c35",
    vw: 1100,
    wait: 7000,
  },
  {
    id: "dwarkesh",
    url: "https://www.dwarkesh.com/p/andrej-karpathy",
    sel: "h1",
    vw: 1200,
    wait: 7000,
  },
  { id: "lex", url: "https://lexfridman.com/andrej-karpathy/", sel: "h1", vw: 1200, wait: 6000 },
  { id: "eureka", url: "https://eurekalabs.ai/", vw: 1000 },
  {
    id: "bi_jp",
    url: "https://www.businessinsider.jp/article/2610-andrej-karpathy-ai-gap-widening-usage/",
    vw: 1100,
    wait: 7000,
  },
  {
    id: "thebridge",
    url: "https://thebridge.jp/2024/07/ex-openai-and-tesla-engineer-andrej-karpathy-announces-ai-native-school-eureka-labs",
    sel: "h1",
    vw: 1200,
    wait: 6000,
  },
  {
    id: "cc_cz",
    url: "https://cc.cz/slovak-spoluzalozil-openai-v-tesle-roky-vedl-vyvoj-autopilota-ted-vas-chce-umelou-inteligenci-ucit/",
    vw: 1200,
    wait: 6000,
  },
];

// Candidate occurrences of the word, as page-coordinate rects of exactly "Karpathy".
function find(sel) {
  const out = [];
  const roots = sel ? [...document.querySelectorAll(sel)] : [document.body];
  for (const root of roots) {
    const walk = (node) => {
      const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode()); ) {
        const el = n.parentElement;
        if (!el || el.closest("script,style,noscript")) continue;
        const re = /Karpathy|KARPATHY/g;
        for (let m; (m = re.exec(n.data)); ) {
          const r = document.createRange();
          r.setStart(n, m.index);
          r.setEnd(n, m.index + 8);
          const rs = [...r.getClientRects()].filter((b) => b.width > 8);
          if (rs.length !== 1) continue;
          const b = rs[0];
          const cs = getComputedStyle(el);
          if (
            cs.visibility === "hidden" ||
            !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
          )
            continue;
          if (b.left < 0 || b.right > innerWidth + 1 || b.top + scrollY < 0) continue;
          out.push({
            x: b.left + scrollX,
            y: b.top + scrollY,
            w: b.width,
            h: b.height,
            size: parseFloat(cs.fontSize),
            weight: cs.fontWeight,
            family: cs.fontFamily,
            text: n.data.trim().slice(0, 120),
          });
        }
      }
    };
    walk(root);
  }
  return out;
}

const HIDE = `
#onetrust-banner-sdk,#onetrust-consent-sdk,.cookie-banner,.fc-consent-root,#didomi-host,#qc-cmp2-container,[id^=sp_message_container],
[class*=cookie-banner],[class*=CookieBanner],[id*=cookie-banner],.cky-consent-container,#CybotCookiebotDialog,.tp-modal,.tp-backdrop,
dialog,[class*=consent],[id*=consent],[class*=Consent],[class*=cmp-],[id*=cmp],[id*=usercentrics],[class*=borlabs],[id*=BorlabsCookie],ins.adsbygoogle,[id^=google_ads],[id^=div-gpt-ad],.ad-unit,iframe[id^=google_ads]{display:none!important}
html,body{overflow:visible!important} *{caret-color:transparent!important;animation:none!important;transition:none!important}
::-webkit-scrollbar{display:none}`;

const { browser, page, cdp } = await attach();
await page.emulateMedia({ colorScheme: "light" });
const ids = process.argv.slice(2);
for (const t of TARGETS.filter((t) => !ids.length || ids.includes(t.id))) {
  try {
    const vw = t.vw || 1100,
      vh = 800;
    const metrics = (dsf) =>
      cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vw,
        height: vh,
        deviceScaleFactor: dsf,
        mobile: false,
      });
    await metrics(2);
    const res = await page
      .goto(t.url, { waitUntil: "domcontentloaded", timeout: 40000 })
      .catch((e) => {
        console.log(t.id, e.message.split("\n")[0]);
        return null;
      });
    await sleep(t.wait || 3500);
    await page.addStyleTag({ content: HIDE + (t.css || "") }).catch(() => {});
    // remove floating layers (consent dialogs, sticky bars); they are hidden, never clicked
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("body *")) {
        const p = getComputedStyle(e).position;
        if (p === "fixed" || p === "sticky") e.style.setProperty("display", "none", "important");
      }
    });
    await sleep(600);
    let c = t.sel ? await page.evaluate(find, t.sel) : [];
    const scoped = c.length > 0;
    if (!c.length) c = await page.evaluate(find, null);
    if (!c.length) {
      console.log("MISS", t.id, res?.status(), (await page.title()).slice(0, 80));
      continue;
    }
    // biggest type first, then the highest on the page
    c.sort((a, b) => b.size - a.size || a.y - b.y);
    const w = c[t.nth || 0];
    const dsf = Math.min(10, TARGET_W / w.w);
    await metrics(dsf);
    await page.evaluate((y) => scrollTo(0, Math.max(0, y - 400)), w.y);
    await sleep(900);
    // the layout can move (lazy images, late ads): measure again and take the nearest occurrence
    const again = await page.evaluate(find, scoped ? t.sel : null);
    const v =
      again
        .filter((a) => a.text === w.text && Math.abs(a.size - w.size) < 0.5)
        .sort((a, b) => Math.abs(a.y - w.y) - Math.abs(b.y - w.y))[0] || w;
    const cw = CROP_W / dsf,
      ch = CROP_H / dsf;
    const clip = {
      x: v.x + v.w / 2 - cw / 2,
      y: v.y + v.h / 2 - ch / 2,
      width: cw,
      height: ch,
      scale: 1,
    };
    // consent layers that appear late: hidden, never clicked
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("body > *, html > :not(head):not(body)")) {
        const text = (e.innerText || "") + (e.shadowRoot?.textContent || "");
        const floating = getComputedStyle(e).position === "fixed";
        if (
          floating ||
          (!e.querySelector("h1") &&
            /TD\+ subscription|we value your privacy|this consent|your consent/i.test(text))
        )
          e.style.setProperty("display", "none", "important");
      }
    });
    await sleep(300);
    const bg = await page.evaluate(() => {
      for (const e of [document.body, document.documentElement]) {
        const c = getComputedStyle(e).backgroundColor;
        if (c !== "rgba(0, 0, 0, 0)") return c;
      }
      return "rgb(255, 255, 255)";
    });
    // CDP cannot clip left of / above the page: shoot the part that exists, the measuring step pads the rest
    const cx = Math.max(0, clip.x),
      cy = Math.max(0, clip.y);
    const pw = await page.evaluate(() =>
      Math.max(document.documentElement.scrollWidth, innerWidth),
    );
    const real = {
      x: cx,
      y: cy,
      width: Math.min(clip.x + cw, pw) - cx,
      height: clip.y + ch - cy,
      scale: 1,
    };
    const shot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: real,
    });
    fs.writeFileSync(new URL(t.id + ".raw.png", outRaw), Buffer.from(shot.data, "base64"));
    // second shot with the word painted green: its pixels give the exact position inside the picture
    await page.evaluate(
      ([sel, text, y]) => {
        let best = null;
        for (const root of sel ? document.querySelectorAll(sel) : [document.body]) {
          const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          for (let n; (n = tw.nextNode()); ) {
            if (n.data.trim().slice(0, 120) !== text) continue;
            for (const m of n.data.matchAll(/Karpathy|KARPATHY/g)) {
              const r = document.createRange();
              r.setStart(n, m.index);
              r.setEnd(n, m.index + 8);
              const d = Math.abs(r.getBoundingClientRect().top + scrollY - y);
              if (!best || d < best.d) best = { r, d };
            }
          }
        }
        if (!best) return;
        CSS.highlights.set("mc", new Highlight(best.r));
        const st = document.createElement("style");
        st.textContent = "::highlight(mc){background-color:#00ff00;color:#00ff00}";
        document.head.append(st);
      },
      [scoped ? t.sel : null, w.text, v.y],
    );
    await sleep(300);
    const mark = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: real,
    });
    fs.writeFileSync(new URL(t.id + ".mark.png", outRaw), Buffer.from(mark.data, "base64"));
    const word = { x: (v.x - clip.x) * dsf, y: (v.y - clip.y) * dsf, w: v.w * dsf, h: v.h * dsf };
    fs.writeFileSync(
      new URL(t.id + ".json", outRaw),
      JSON.stringify(
        {
          id: t.id,
          url: t.url,
          title: await page.title(),
          dsf,
          word,
          offset: [(cx - clip.x) * dsf, (cy - clip.y) * dsf],
          size: [CROP_W, CROP_H],
          bg,
          font: [w.size, w.weight, w.family],
          text: w.text,
        },
        null,
        1,
      ),
    );
    console.log("OK", t.id, "dsf", dsf.toFixed(2), "font", w.size, "|", w.text.slice(0, 70));
  } catch (e) {
    console.log("FAIL", t.id, e.message.split("\n")[0]);
  }
}
await browser.close();
