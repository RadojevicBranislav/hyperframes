// OBS B-roll takes of the real sites (smooth scrolls), Brave fullscreen on the second monitor.
// usage: node takes.mjs [id ...]  -> ../capture/takes/<id>.<ext>   Read-only on every site.
import fs from "node:fs";
import OBSWebSocket from "obs-websocket-js";
import { attach, sleep } from "./br.mjs";

const CLEAN = `
header[role=banner], [data-testid=sidebarColumn], [data-testid=DMDrawer], [data-testid=BottomBar], #layers, [data-testid=chat-drawer-root],
[data-testid=inline_reply_offscreen], [data-testid=inlinePrompt], [data-testid=primaryColumn] aside, a[href$='/followers_you_follow'],
[class*=cookie], [class*=consent], [id*=cookie] { display:none !important; }
::-webkit-scrollbar{display:none}`;

const cfg = JSON.parse(
  fs.readFileSync(
    process.env.APPDATA + "/obs-studio/plugin_config/obs-websocket/config.json",
    "utf8",
  ),
);
const obs = new OBSWebSocket();
await obs.connect(
  `ws://127.0.0.1:${cfg.server_port ?? 4455}`,
  cfg.auth_required ? cfg.server_password : undefined,
);
console.log("video", JSON.stringify(await obs.call("GetVideoSettings")));
if ((await obs.call("GetRecordStatus")).outputActive) throw new Error("OBS is already recording");

const { browser, page, cdp } = await attach();
await cdp.send("Emulation.clearDeviceMetricsOverride");
const { windowId } = await cdp.send("Browser.getWindowForTarget");
await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "normal" } });
await cdp.send("Browser.setWindowBounds", {
  windowId,
  bounds: { left: 1960, top: 40, width: 1280, height: 720 },
});
await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "fullscreen" } });
await sleep(1500);
console.log(
  "inner",
  await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio, screenX]),
);

const SCENE = "yt-karpati-cap",
  INPUT = "yt-karpati-brave";
const before = (await obs.call("GetCurrentProgramScene")).currentProgramSceneName;
if (!(await obs.call("GetSceneList")).scenes.some((s) => s.sceneName === SCENE))
  await obs.call("CreateScene", { sceneName: SCENE });
await obs.call("SetCurrentProgramScene", { sceneName: SCENE });
if (!(await obs.call("GetInputList")).inputs.some((i) => i.inputName === INPUT))
  await obs.call("CreateInput", {
    sceneName: SCENE,
    inputName: INPUT,
    inputKind: "window_capture",
    inputSettings: {},
  });

// smooth eased scroll to y (css px) over ms
const scrollTo = (y, ms) =>
  page.evaluate(
    ([y, ms]) =>
      new Promise((res) => {
        const el = document.scrollingElement,
          y0 = el.scrollTop,
          t0 = performance.now();
        const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        const step = (t) => {
          const k = Math.min(1, Math.max(0, (t - t0) / ms));
          el.scrollTop = y0 + (y - y0) * ease(k);
          if (k < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      }),
    [y, ms],
  );
const tour = (stops) => async () => {
  await sleep(1200);
  for (const [y, ms, h = 1200] of stops) {
    await scrollTo(y, ms);
    await sleep(h);
  }
};

const X = "https://x.com/karpathy";
const TAKES = {
  x_profile: {
    url: X,
    wait: 6000,
    run: tour([
      [420, 1600],
      [1100, 2200],
      [1900, 2200],
    ]),
  },
  x_hackertube: {
    url: X + "/status/2116957135661945283",
    wait: 6000,
    run: tour([
      [260, 1800, 1800],
      [700, 2600, 1600],
    ]),
  },
  x_asd: {
    url: X + "/status/2105819303471976479",
    wait: 6000,
    run: tour([
      [300, 2000, 1500],
      [800, 2600, 1500],
      [1300, 2400],
    ]),
  },
  x_landwater: {
    url: X + "/status/2105909609487872075",
    wait: 6000,
    run: tour([
      [380, 2200, 2500],
      [750, 2000, 2000],
    ]),
  },
  hackertube: {
    url: "https://hackertube.org/",
    wait: 7000,
    run: tour([
      [500, 2000],
      [1300, 2800],
      [2200, 2600],
      [0, 1400, 600],
    ]),
  },
  tristan: {
    url: "https://karpathy.ai/tristan-tube/",
    wait: 7000,
    run: tour([
      [600, 2200],
      [1500, 2600],
      [2600, 2600],
      [0, 1400, 600],
    ]),
  },
  hn_front: {
    url: "https://news.ycombinator.com/",
    wait: 2500,
    zoom: 1.5,
    run: tour([
      [350, 2000],
      [800, 2200],
    ]),
  },
  hn_story: {
    url: "https://news.ycombinator.com/item?id=50319510",
    wait: 3000,
    zoom: 1.4,
    run: tour([
      [450, 2200],
      [1400, 2800],
      [2600, 2800],
    ]),
  },
  hn_youtube: {
    url: "https://hn.algolia.com/?dateRange=all&page=0&prefix=false&query=%22great%20talk%22%20youtube.com&sort=byPopularity&type=comment",
    wait: 5000,
    run: tour([
      [500, 2200],
      [1300, 2800],
    ]),
  },
  blog: {
    url: "https://karpathy.bearblog.dev/hacker-tube/",
    wait: 3500,
    zoom: 1.35,
    run: tour([
      [350, 2000, 1600],
      [900, 2400],
      [1700, 2400],
    ]),
  },
  epoch: {
    url: "https://epoch.ai/benchmarks/eci",
    wait: 8000,
    run: tour([
      [380, 2000, 2200],
      [900, 2200],
    ]),
  },
  hackerbooks: {
    url: "https://hackerbooks.org/",
    wait: 6000,
    run: tour([
      [600, 2200],
      [1500, 2400],
    ]),
  },
  karpathy_ai: {
    url: "https://karpathy.ai/",
    wait: 3500,
    zoom: 1.35,
    run: tour([
      [400, 2000],
      [1100, 2600],
      [1900, 2400],
    ]),
  },
};

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TAKES);
for (const id of ids) {
  const t = TAKES[id];
  try {
    await page
      .goto(t.url, { waitUntil: "domcontentloaded", timeout: 45000 })
      .catch((e) => console.log(e.message.split("\n")[0]));
    await sleep(t.wait);
    const center = id.startsWith("x_")
      ? " main{align-items:center!important} main>div{width:auto!important;justify-content:center!important} [data-testid=primaryColumn]{zoom:1.75;margin:0 auto!important;width:600px!important;min-width:600px!important;max-width:600px!important}"
      : "";
    await page
      .addStyleTag({ content: CLEAN + center + (t.zoom ? ` body{zoom:${t.zoom}}` : "") })
      .catch(() => {});
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("div,aside,section")) {
        const s = (e.innerText || "").slice(0, 80);
        if (/^Help us make our website better/.test(s) && e.getBoundingClientRect().height < 600)
          e.style.display = "none";
        if (
          /^(We value your privacy|@\w+, you aren.t verified yet)/.test(s) &&
          e.getBoundingClientRect().height < 500
        )
          e.style.display = "none";
      }
      const mute = () => document.querySelectorAll("video,audio").forEach((v) => (v.muted = true));
      mute();
      new MutationObserver(mute).observe(document.body, { subtree: true, childList: true });
      document.scrollingElement.scrollTop = 0;
    });
    await sleep(700);
    const title = "BANE-CAPTURE " + id;
    // fixed title so OBS never loses the window; late popups (survey, upsell) are hidden as they appear
    await page.evaluate((t) => {
      setInterval(() => {
        if (document.title !== t) document.title = t;
        for (const e of document.querySelectorAll("div,aside,section")) {
          const s = (e.innerText || "").slice(0, 80);
          if (
            /^(Help us make our website better|We value your privacy|@\w+, you aren.t verified yet)/.test(
              s,
            ) &&
            e.getBoundingClientRect().height < 600
          )
            e.style.setProperty("display", "none", "important");
        }
        // X "you are not verified yet" upsell: climb from its button to the card and hide it
        const btn = [...document.querySelectorAll("a,button")].find(
          (e) => e.textContent.trim() === "Get Verified",
        );
        for (let e = btn; e && e !== document.body; e = e.parentElement) {
          if (/verified yet/.test(e.textContent)) {
            let card = e;
            while (card.parentElement && card.parentElement.getBoundingClientRect().height < 340)
              card = card.parentElement;
            card.style.setProperty("display", "none", "important");
            break;
          }
        }
      }, 100);
    }, title);
    await sleep(900);
    const items = (
      await obs.call("GetInputPropertiesListPropertyItems", {
        inputName: INPUT,
        propertyName: "window",
      })
    ).propertyItems;
    const braves = items.filter((i) => String(i.itemName).startsWith("[brave.exe]: "));
    const win = braves.find((i) => String(i.itemName).includes(title));
    if (!win) throw new Error("OBS cannot see the capture window: " + title);
    await obs.call("SetInputSettings", {
      inputName: INPUT,
      inputSettings: {
        window: win.itemValue,
        priority: 1,
        client_area: true,
        cursor: false,
        method: 2,
      },
    });
    const { sceneItemId } = await obs.call("GetSceneItemId", {
      sceneName: SCENE,
      sourceName: INPUT,
    });
    const v = await obs.call("GetVideoSettings");
    await obs.call("SetSceneItemTransform", {
      sceneName: SCENE,
      sceneItemId,
      sceneItemTransform: {
        positionX: 0,
        positionY: 0,
        boundsType: "OBS_BOUNDS_SCALE_INNER",
        boundsWidth: v.baseWidth,
        boundsHeight: v.baseHeight,
      },
    });
    await sleep(2500);
    let out = null;
    const stopped = new Promise((res) => {
      const h = (e) => {
        if (e.outputState === "OBS_WEBSOCKET_OUTPUT_STOPPED") {
          out = e.outputPath;
          obs.off("RecordStateChanged", h);
          res();
        }
      };
      obs.on("RecordStateChanged", h);
    });
    await obs.call("StartRecord");
    await sleep(600);
    try {
      await t.run();
    } finally {
      await obs.call("StopRecord");
      await stopped;
    }
    await sleep(800);
    const ext = out.slice(out.lastIndexOf("."));
    fs.copyFileSync(out, new URL(`../capture/takes/${id}${ext}`, import.meta.url));
    fs.unlinkSync(out);
    console.log("OK", id, ext);
  } catch (e) {
    console.log("FAIL", id, e.message.split("\n")[0]);
  }
}
await obs.call("SetCurrentProgramScene", { sceneName: before });
await obs.disconnect();
await browser.close();
