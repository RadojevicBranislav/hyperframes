/* oxlint-disable no-unused-vars, no-unused-expressions -- recorded capture script, kept as a worked example */
// Real, logged-in ChatGPT in the user's own Brave (attached over CDP). Nothing is sent, toggled or deleted:
// we only navigate, highlight and type into the composer (never press Enter), then clear it.
// usage: node takes2.mjs m1|c1|c2|m2|d
import fs from "node:fs";
import { attachBrave } from "./rig2.mjs";
import { recordTake } from "./rig.mjs";
import { injectBase, moveCursor, clickRipple, revealText } from "./pages.mjs";
globalThis.FLASH_COLOR = "#fff";
const which = process.argv[2];
const PW = 1080,
  PH = 936,
  SC = 1.8;
const WB = JSON.parse(
  fs.readFileSync(new URL("../capture/words_out.json", import.meta.url), "utf8"),
).words;
const nz = (x) => x.w.replace(/[.,!?]/g, "");
const T = (w, n = 1) => {
  let c = 0;
  for (const x of WB) if (nz(x) === w && ++c === n) return x.s;
  throw new Error("word " + w);
};
const TE = (w, n = 1) => {
  let c = 0;
  for (const x of WB) if (nz(x) === w && ++c === n) return x.e;
  throw new Error("word " + w);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CSS = `
  ::highlight(cur){background-color:rgba(47,91,255,.9);color:#fff} ::highlight(done){background-color:rgba(47,91,255,.35);color:inherit}
  [data-blur]{filter:blur(9px)!important} [data-hide]{visibility:hidden!important}
  html,body{scrollbar-width:none!important} ::-webkit-scrollbar{display:none!important}`;
async function prep(page, hideComposer = true) {
  await page.goto("https://chatgpt.com/");
  await page.waitForFunction(() => document.querySelectorAll("button").length > 6, null, {
    timeout: 60000,
  });
  await sleep(2500);
  await page
    .getByText("Chat", { exact: true })
    .locator("visible=true")
    .first()
    .click({ timeout: 8000 })
    .catch(() => {});
  await sleep(900); // always start in Chat mode
  await page.addStyleTag({
    content:
      CSS +
      (hideComposer
        ? " #prompt-textarea,.ProseMirror{color:transparent!important;caret-color:transparent!important} .ProseMirror *{color:transparent!important}"
        : ""),
  });
  await injectBase(page);
  await page.addStyleTag({ content: CSS });
  // privacy: a blur plate over the sidebar chat/project list (only while the sidebar is open) + blur of memory dialog text
  await page.evaluate(() => {
    const plate = document.createElement("div");
    plate.style.cssText =
      "position:absolute;left:0;top:250px;width:100%;height:205px;background:#0b0b0c;z-index:5;pointer-events:none";
    const attach = () => {
      const sb = document.getElementById("browser-sidebar-popover");
      plate.style.display = document.body.innerText.includes("Back to app") ? "none" : "block";
      if (sb && !sb.contains(plate)) {
        if (getComputedStyle(sb).position === "static") sb.style.position = "relative";
        sb.append(plate);
      }
      requestAnimationFrame(attach);
    };
    requestAnimationFrame(attach);
    setInterval(() => {
      for (const d of document.querySelectorAll("[role=dialog]"))
        if (d.innerText.trim().startsWith("Memory summary"))
          for (const e of d.querySelectorAll("*"))
            if (
              e.children.length === 0 &&
              (e.textContent || "").trim().length > 7 &&
              (e.textContent || "").trim() !== "Memory summary"
            )
              e.setAttribute("data-blur", "1");
      for (const b of document.querySelectorAll("button[aria-label='Dismiss suggestion']"))
        b.parentElement?.setAttribute("data-hide", "1");
    }, 300);
  });
}
// Positions are measured in a dry run so the recorded pass only fires cheap mouse events.
const menuOpen = (page) => page.evaluate(() => document.body.innerText.includes("Log out"));
async function ensureMenu(page, x = 90, y = 488) {
  for (let i = 0; i < 4; i++) {
    if (await menuOpen(page)) return true;
    await page.mouse.click(x, y);
    await sleep(450);
  }
  return menuOpen(page);
}
const measure = {};
let sidebarBtn = null;
const openSidebarFast = async (page) => page.mouse.click(26, 41);
async function dryRun(page, upto) {
  await openSidebar(page);
  if (!(await ensureMenu(page))) throw new Error("profile menu did not open");
  await page.mouse.click(78, 340);
  await page.waitForFunction(() => document.body.innerText.includes("Back to app"), null, {
    timeout: 30000,
  });
  await sleep(1200);
  await wheel(page, 150, 330, upto === "d" ? 460 : 300, 600);
  await sleep(500);
  const key = upto === "d" ? "Data controls" : "Personalization";
  for (let i = 0; i < 20 && !measure.item; i++) {
    try {
      measure.item = await pos(page, key);
    } catch {
      await sleep(400);
    }
  }
  if (!measure.item) throw new Error(key + " not found");
  await page.mouse.click(
    measure.item.x + measure.item.width / 2,
    measure.item.y + measure.item.height / 2,
  );
  await sleep(1800);
  if (upto === "m2") {
    for (let i = 0; i < 20; i++) {
      try {
        measure.manage = await pos(page, "Manage");
        break;
      } catch {
        await sleep(500);
      }
    }
    if (!measure.manage) throw new Error("Manage not found");
  }
  await page.goto("https://chatgpt.com/");
  await page.waitForFunction(() => document.querySelectorAll("button").length > 6);
  await sleep(2500);
}
// fast, no auto-wait: box of the nth visible element whose own text (or aria-label) equals `t`
const pos = async (page, t, nth = 0) => {
  const r = await page.evaluate(
    ([t, nth]) => {
      const els = [
        ...document.querySelectorAll(
          "button,a,[role=menuitem],[role=tab],[role=option],div,span,li",
        ),
      ].filter((e) => {
        const own = [...e.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.nodeValue)
          .join("")
          .trim();
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0 && (own === t || e.getAttribute("aria-label") === t);
      });
      const e = els[nth];
      if (!e) return null;
      const b = e.getBoundingClientRect();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    },
    [t, nth],
  );
  if (!r) throw new Error("no element: " + t);
  return r;
};
const box = async (loc) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("no box");
  return b;
};
const byText = (page, t, nth = 0) =>
  page.getByText(t, { exact: true }).locator("visible=true").nth(nth);
function clickNB(page, x, y, ms = 360) {
  moveCursor(page, x - 10, y - 5, ms)
    .then(() => {
      clickRipple(page, x, y);
    })
    .catch(() => {});
  setTimeout(() => page.mouse.click(x, y).catch(() => {}), ms);
}
async function click(page, x, y, ms = 420) {
  await moveCursor(page, x - 10, y - 5, ms);
  await clickRipple(page, x, y);
  await page.mouse.click(x, y);
}
async function openSidebar(page) {
  await page.mouse.click(26, 41);
  await sleep(900);
} // an invisible duplicate button sits over y<36
async function openPersonalization(page) {
  // via profile menu, no recording
  await openSidebar(page);
  await page.mouse.click(90, 488);
  await sleep(900);
  await page.mouse.click(99, 268);
  await sleep(1800);
}
async function openSettingsDrawer(page) {
  await openSidebar(page);
  await page.mouse.click(90, 488);
  await sleep(900);
  await page.mouse.click(78, 340);
  await sleep(1800);
}
async function wheel(page, x, y, total, ms) {
  const steps = Math.max(1, Math.round(ms / 30));
  await page.mouse.move(x, y);
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, total / steps);
    await sleep(ms / steps);
  }
}

const PROMPTS = {
  c1: {
    t0: 13.9,
    text: "Prikaži sve što si sačuvao o meni u jednoj celoj listi, nemoj ništa da skraćuješ.",
    typeFrom: () => T("Prikaži"),
    typeTo: () => TE("skraćuješ"),
    clickAt: () => T("razgovor"),
  },
  c2: {
    t0: 22.37,
    text: "Sada mi reci šta si zaključio o meni, a da ti to nisam rekao. Reci mi na osnovu čega si to zaključio.",
    typeFrom: () => T("Sada"),
    typeTo: () => TE("zaključio", 2),
    clickAt: () => T("razgovoru"),
  },
};

const { page, close } = await attachBrave("https://chatgpt.com/");
try {
  if (which === "m1") {
    const t0 = 4.37;
    await prep(page);
    await openPersonalization(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    const manage = await pos(page, "Manage");
    await recordTake({
      page,
      name: "take-m1",
      w: PW,
      h: PH,
      script: async (at) => {
        await at(T("navike") - t0 - 0.55);
        revealText(page, { needle: "Enable memory", ms: 450, style: "cur" });
        await at(T("navike") - t0 + 0.2);
        revealText(page, {
          needle: "Let ChatGPT personalize your experience based on your chats",
          ms: 1300,
          style: "cur",
        });
        await at(T("Stvari") - t0 - 0.05);
        revealText(page, { needle: "Memory summary", ms: 500, style: "cur" });
        await at(T("primećuješ") - t0 - 0.1);
        revealText(page, {
          needle: "View an overview of what ChatGPT has learned about you",
          ms: 1300,
          style: "cur",
        });
        await at(T("Čak") - t0 + 0.1);
        moveCursor(page, manage.x + manage.width * 0.6, manage.y + manage.height * 0.5, 900);
        await at(T("nagađanja") - t0 + 0.2);
        clickRipple(page, manage.x + manage.width * 0.65, manage.y + manage.height * 0.55);
        await at(TE("budućnosti") - t0 + 0.3);
      },
    });
  }

  if (which === "c1" || which === "c2") {
    const P = PROMPTS[which];
    await prep(page, false);
    const ed = page
      .locator("#prompt-textarea, [contenteditable=true], textarea")
      .locator("visible=true")
      .first();
    const b = await box(ed);
    await recordTake({
      page,
      name: "take-" + which,
      w: PW,
      h: PH,
      script: async (at) => {
        await at(P.clickAt() - P.t0 - 0.35);
        await click(page, b.x + b.width * 0.4, b.y + b.height / 2, 380);
        moveCursor(page, b.x + b.width * 0.8, b.y - 120, 700);
        await at(P.typeFrom() - P.t0);
        const per = ((P.typeTo() - P.typeFrom()) * 1000 - 250) / P.text.length;
        const tt = performance.now();
        let i = 0;
        for (const ch of P.text) {
          await page.keyboard.type(ch);
          i++;
          const w = tt + i * per - performance.now();
          if (w > 0) await sleep(w);
        }
        await at(P.typeTo() - P.t0 + 0.3);
      },
    });
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace"); // leave no draft behind
  }

  // m2 / d are recorded at the page's own pace with every step verified, and the marks are logged;
  // Remotion retimes the segments between marks to the speech (no blind clicks that could land on a private chat).
  const waitText = (t, ms = 30000) =>
    page.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: ms });
  const NAT = async (name, steps) => {
    const marks = {};
    await recordTake({
      page,
      name: "take-" + name,
      w: PW,
      h: PH,
      script: async (at) => {
        const t0 = performance.now();
        const mark = (k) => {
          marks[k] = +((performance.now() - t0) / 1000).toFixed(3);
        };
        await steps(mark);
        mark("end");
      },
    });
    fs.writeFileSync(
      new URL(`../capture/${name}.marks.json`, import.meta.url),
      JSON.stringify(marks, null, 1),
    );
    console.log("marks", marks);
  };
  if (which === "m2") {
    await prep(page);
    await NAT("m2", async (mark) => {
      mark("start");
      await sleep(500);
      await page.mouse.click(26, 41);
      await page.waitForFunction(
        () =>
          document.getElementById("browser-sidebar-popover")?.getBoundingClientRect().width > 100,
      );
      mark("sidebar");
      await sleep(700);
      clickNB(page, 90, 488, 380);
      await waitText("Log out");
      mark("menu");
      await sleep(600);
      const st = await pos(page, "Settings", 0);
      clickNB(page, st.x + st.width / 2, st.y + st.height / 2, 380);
      await waitText("Back to app");
      await sleep(900);
      mark("settings");
      await wheel(page, 150, 330, 300, 700);
      await sleep(500);
      mark("scrolled");
      const it = await pos(page, "Personalization", 0);
      clickNB(page, it.x + it.width / 2, it.y + it.height / 2, 380);
      await waitText("Enable memory");
      await sleep(700);
      mark("personalization");
      revealText(page, { needle: "Enable memory", ms: 450, style: "cur" });
      await sleep(600);
      const mg = await pos(page, "Manage");
      clickNB(page, mg.x + mg.width / 2, mg.y + mg.height / 2, 420);
      await page.waitForSelector("[role=dialog]", { timeout: 15000 });
      await sleep(900);
      mark("manage");
      await sleep(2600);
    });
    await page.keyboard.press("Escape");
  }
  if (which === "d") {
    await prep(page);
    await openSettingsDrawer(page); // settings already open before recording starts
    await NAT("d", async (mark) => {
      mark("start");
      await sleep(500);
      await wheel(page, 150, 330, 460, 600);
      await sleep(400);
      mark("scrolled");
      const it = await pos(page, "Data controls", 0);
      clickNB(page, it.x + it.width / 2, it.y + it.height / 2, 380);
      await waitText("Improve the model for everyone");
      await sleep(800);
      mark("datacontrols");
      revealText(page, { needle: "Improve the model for everyone", ms: 900, style: "cur" });
      await sleep(1500);
      mark("improve");
    });
  }
} finally {
  try {
    await page.goto("https://chatgpt.com/");
    await sleep(2500);
    await page
      .getByText("Chat", { exact: true })
      .locator("visible=true")
      .first()
      .click({ timeout: 8000 });
    await sleep(500);
  } catch {}
  await close();
}
