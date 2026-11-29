// Shared capture rig: Brave (Playwright, app mode) + OBS (WebSocket).
import { chromium } from "playwright-core";
import OBSWebSocket from "obs-websocket-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const here = path.dirname(fileURLToPath(import.meta.url));
export const captureDir = path.resolve(here, "..", "capture");
export const W = 1080;
export const H = 608;
export const WIN_TITLE = "BANE-CAPTURE";
const BRAVE =
  process.env.BROWSER_EXE || "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe";

export async function openBrave(url, { dark = true, scale = 1.5, w = W, h = H } = {}) {
  const tw = Math.ceil(w / scale),
    th = Math.ceil(h / scale);
  const ctx = await chromium.launchPersistentContext(
    process.env.BRAVE_PROFILE || path.join(here, "brave-profile"),
    {
      executablePath: BRAVE,
      headless: false,
      viewport: null,
      colorScheme: dark ? "dark" : "light",
      args: [
        `--app=${url}`,
        `--window-size=${tw},${th + 40}`,
        "--window-position=0,0",
        "--disable-infobars",
        "--test-type",
        "--no-default-browser-check",
        "--no-first-run",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-features=CalculateNativeWinOcclusion",
        "--disable-background-timer-throttling",
        `--force-device-scale-factor=${scale}`,
      ],
      ignoreDefaultArgs: ["--enable-automation"],
    },
  );
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.waitForLoadState("domcontentloaded");
  // Resize the OS window until the client area is (at least) W x H physical pixels.
  const cdp = await ctx.newCDPSession(page);
  const { windowId } = await cdp.send("Browser.getWindowForTarget");
  for (let i = 0; i < 5; i++) {
    const inner = await page.evaluate(() => [innerWidth, innerHeight]);
    const { bounds } = await cdp.send("Browser.getWindowForTarget");
    if (inner[0] === tw && inner[1] === th) break;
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
  return { ctx, page, cdp, scale, tw, th };
}

export async function connectObs() {
  const cfg = JSON.parse(
    fs.readFileSync(
      path.join(process.env.APPDATA, "obs-studio/plugin_config/obs-websocket/config.json"),
      "utf8",
    ),
  );
  const obs = new OBSWebSocket();
  await obs.connect(
    `ws://localhost:${cfg.server_port ?? 4455}`,
    cfg.auth_required ? cfg.server_password : undefined,
  );
  return obs;
}

// Record one scripted take through OBS window capture. `script(at)` gets a helper
// `at(seconds)` that waits until `seconds` after the end of the sync flash.
import { flash } from "./pages.mjs";

export async function recordTake({ page, name, script, h = H, w = W }) {
  const obs = await connectObs();
  const SCENE = "bane-ss-top";
  const INPUT = "bane-ss-brave";
  const scenes = (await obs.call("GetSceneList")).scenes.map((s) => s.sceneName);
  if (!scenes.includes(SCENE)) await obs.call("CreateScene", { sceneName: SCENE });
  await obs.call("SetCurrentProgramScene", { sceneName: SCENE });
  const inputs = (await obs.call("GetInputList")).inputs.map((i) => i.inputName);
  if (!inputs.includes(INPUT))
    await obs.call("CreateInput", {
      sceneName: SCENE,
      inputName: INPUT,
      inputKind: "window_capture",
      inputSettings: {},
    });
  const items = (
    await obs.call("GetInputPropertiesListPropertyItems", {
      inputName: INPUT,
      propertyName: "window",
    })
  ).propertyItems;
  const title = (process.env.WIN_MATCH || (await page.title())).slice(0, 25);
  const target = items.find(
    (i) =>
      String(i.itemName).startsWith(
        "[" + (process.env.BROWSER_EXE ? "msedge.exe" : "brave.exe") + "]: ",
      ) && String(i.itemName).includes(title),
  );
  if (!target) throw new Error(`OBS cannot see the window "${title}"`);
  await obs.call("SetInputSettings", {
    inputName: INPUT,
    inputSettings: {
      window: target.itemValue,
      priority: 0,
      client_area: true,
      cursor: false,
      method: 2,
    },
  });
  const { sceneItemId } = await obs.call("GetSceneItemId", { sceneName: SCENE, sourceName: INPUT });
  await obs.call("SetSceneItemTransform", {
    sceneName: SCENE,
    sceneItemId,
    sceneItemTransform: {
      positionX: 0,
      positionY: 0,
      scaleX: 1,
      scaleY: 1,
      boundsType: "OBS_BOUNDS_NONE",
      cropLeft: 0,
      cropTop: 0,
      cropRight: 0,
      cropBottom: 0,
    },
  });
  await new Promise((r) => setTimeout(r, 1200));
  const tf = (await obs.call("GetSceneItemTransform", { sceneName: SCENE, sceneItemId }))
    .sceneItemTransform;

  let outputPath = null;
  const stopped = new Promise((res) =>
    obs.on("RecordStateChanged", (e) => {
      if (e.outputState === "OBS_WEBSOCKET_OUTPUT_STOPPED") {
        outputPath = e.outputPath;
        res();
      }
    }),
  );
  const started = new Promise((res) =>
    obs.on("RecordStateChanged", (e) => {
      if (e.outputState === "OBS_WEBSOCKET_OUTPUT_STARTED") res();
    }),
  );
  // Disable the other sources of this scene (display capture would cover the window) and restore afterwards.
  const others = (await obs.call("GetSceneItemList", { sceneName: SCENE })).sceneItems.filter(
    (i) => i.sourceName !== INPUT && i.sceneItemEnabled,
  );
  for (const o of others)
    await obs.call("SetSceneItemEnabled", {
      sceneName: SCENE,
      sceneItemId: o.sceneItemId,
      sceneItemEnabled: false,
    });
  await obs.call("StartRecord");
  await started;
  await new Promise((r) => setTimeout(r, 1500));
  await flash(page);
  const t0 = performance.now();
  const at = async (sec) => {
    const wait = t0 + sec * 1000 - performance.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    else if (wait < -250) console.log(`  late by ${(-wait / 1000).toFixed(2)} s at t=${sec}`);
  };
  let failure = null;
  try {
    await script(at);
  } catch (e) {
    failure = e;
  }
  await new Promise((r) => setTimeout(r, 600));
  await obs.call("StopRecord");
  await stopped;
  for (const o of others)
    await obs.call("SetSceneItemEnabled", {
      sceneName: SCENE,
      sceneItemId: o.sceneItemId,
      sceneItemEnabled: true,
    });
  await obs.disconnect();
  if (failure) throw failure;
  const meta = {
    name,
    outputPath,
    h,
    w,
    source: { w: tf.sourceWidth, h: tf.sourceHeight },
    flashEndAssumed: 0.15,
  };
  fs.writeFileSync(path.join(captureDir, `${name}.json`), JSON.stringify(meta, null, 1));
  console.log("recorded", meta);
  return meta;
}

// Resize the OS window so the client area becomes `scale`-adjusted 1080 x hPhys physical pixels.
export async function setViewHeight(page, cdp, scale, hPhys) {
  const tw = Math.ceil(W / scale),
    th = Math.ceil(hPhys / scale);
  const { windowId } = await cdp.send("Browser.getWindowForTarget");
  for (let i = 0; i < 6; i++) {
    const inner = await page.evaluate(() => [innerWidth, innerHeight]);
    if (inner[0] === tw && inner[1] === th) return { tw, th };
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
    await page.waitForTimeout(500);
  }
  return { tw, th };
}
