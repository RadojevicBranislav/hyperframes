/* oxlint-disable no-unused-vars, no-unused-expressions -- recorded capture script, kept as a worked example */
// usage: node takes3.mjs c|w   (real pages in Brave own profile, recorded through OBS, synced to the cut timeline)
import fs from "node:fs";
import { openBrave, recordTake } from "./rig.mjs";
import {
  injectBase,
  moveCursor,
  clickRipple,
  revealText,
  smoothScrollTo,
  textTop,
} from "./pages.mjs";
globalThis.FLASH_COLOR = "#000";
const which = process.argv[2];
const PW = 1080,
  PH = 936,
  SC = 1.8;
const WB = JSON.parse(
  fs.readFileSync(new URL("../capture/words_out.json", import.meta.url), "utf8"),
);
const T = (w, n = 1) => {
  let c = 0;
  for (const x of WB) if (x.t === w && ++c === n) return x.s;
  throw new Error("word " + w);
};
const TE = (w, n = 1) => {
  let c = 0;
  for (const x of WB) if (x.t === w && ++c === n) return x.e;
  throw new Error("word " + w);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HL = `::highlight(cur){background-color:rgba(47,91,255,.88);color:#fff} ::highlight(done){background-color:rgba(47,91,255,.30);color:inherit}`;

// headings only (the table of contents repeats the same text first in the DOM)
const headTop = (page, starts) =>
  page.evaluate((st) => {
    const h = [...document.querySelectorAll("h2,h3")].find((e) =>
      e.innerText.trim().startsWith(st),
    );
    return h ? h.getBoundingClientRect().top + scrollY : null;
  }, starts);
const hlHead = (page, starts, ms) =>
  page.evaluate(
    ([st, ms]) =>
      new Promise((res) => {
        const h = [...document.querySelectorAll("h2,h3")].find((e) =>
          e.innerText.trim().startsWith(st),
        );
        if (!h) return res("NOT FOUND");
        const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (w.nextNode()) nodes.push(w.currentNode);
        const total = nodes.reduce((a, n) => a + n.nodeValue.length, 0);
        const hl = CSS.highlights.get("cur") ?? new Highlight();
        CSS.highlights.set("cur", hl);
        const t0 = performance.now();
        let prev = null;
        const step = (now) => {
          const t = Math.min(1, (now - t0) / ms);
          let left = Math.max(1, Math.round(total * t));
          const r = new Range();
          r.setStart(nodes[0], 0);
          for (const n of nodes) {
            if (left <= n.nodeValue.length) {
              r.setEnd(n, left);
              left = 0;
              break;
            }
            left -= n.nodeValue.length;
          }
          if (left > 0) r.setEnd(nodes.at(-1), nodes.at(-1).nodeValue.length);
          if (prev) hl.delete(prev);
          prev = r;
          hl.add(r);
          t < 1 ? requestAnimationFrame(step) : res("ok");
        };
        requestAnimationFrame(step);
      }),
    [starts, ms],
  );

if (which === "w") {
  const t0 = T("ChatGPT", 2); // b6 starts here
  const WURL = "https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing";
  const { ctx, page } = await openBrave(WURL, { dark: false, scale: SC, w: PW, h: PH });
  await page.waitForLoadState("load");
  await sleep(3500);
  await page.addStyleTag({
    content: `${HL} body{zoom:1.2} #siteNotice,.mw-sticky-header,.vector-sticky-header{display:none!important}`,
  });
  await injectBase(page);
  await page.addStyleTag({ content: HL });
  const top = async (n) => (await textTop(page, n))?.top ?? 0;
  const jump = async (n, off) =>
    page.evaluate((y) => window.scrollTo(0, y), Math.max(0, (await top(n)) - off));
  await page.evaluate(() => window.scrollTo(0, 0));
  const marks = {};
  await recordTake({
    page,
    name: "take-w",
    w: PW,
    h: PH,
    script: async (at) => {
      const t00 = performance.now();
      const mark = (k) => {
        marks[k] = +((performance.now() - t00) / 1000).toFixed(3);
      };
      mark("top");
      await sleep(1300);
      await smoothScrollTo(
        page,
        Math.max(0, (await headTop(page, "Overuse of em dashes")) - 200),
        900,
      );
      mark("em_in");
      await sleep(350);
      await hlHead(page, "Overuse of em dashes", 600);
      mark("em_hl");
      await sleep(1100);
      mark("em_end");
      await smoothScrollTo(
        page,
        Math.max(0, (await top("shorter sentences around a strict")) - 240),
        900,
      );
      mark("sent_in");
      await sleep(350);
      await revealText(page, {
        needle: "shorter sentences around a strict",
        ms: 700,
        style: "cur",
      });
      mark("sent_hl");
      await sleep(1100);
      mark("sent_end");
      await smoothScrollTo(page, Math.max(0, (await headTop(page, "High density of")) - 200), 900);
      mark("vocab_in");
      await sleep(350);
      await hlHead(page, "High density of", 700);
      mark("vocab_hl");
      await sleep(1500);
      mark("end");
    },
  });
  fs.writeFileSync(
    new URL("../capture/w.marks.json", import.meta.url),
    JSON.stringify(marks, null, 1),
  );
  console.log("marks", JSON.stringify(marks));
  await ctx.close();
}

if (which === "c") {
  const t0 = T("Prvo");
  const text =
    "idi na Wikipediju, pronađi stranicu o znacima AI pisanja i navedi svaki obrazac po kome se takav tekst prepoznaje.";
  const { ctx, page } = await openBrave("https://chatgpt.com/", {
    dark: false,
    scale: SC,
    w: PW,
    h: PH,
  });
  await sleep(5000);
  const rej = page.getByRole("button", { name: /reject non-essential/i });
  if (await rej.count()) await rej.first().click();
  await sleep(900);
  await page.addStyleTag({ content: "[class*=tooltip],[role=tooltip]{display:none!important}" });
  await injectBase(page);
  const ed = page.locator("#mobile-composer-prompt, #prompt-textarea").first();
  const b = await ed.boundingBox();
  console.log("box", b);
  await recordTake({
    page,
    name: "take-c",
    w: PW,
    h: PH,
    script: async (at) => {
      const cx = b.x + b.width * 0.4,
        cy = b.y + b.height / 2;
      await at(T("Ukucaj:") - t0 - 0.9);
      await moveCursor(page, cx - 10, cy - 5, 450);
      await clickRipple(page, cx, cy);
      await page.mouse.click(cx, cy);
      moveCursor(page, b.x + b.width * 0.8, b.y - 130, 700);
      await at(T("idi") - t0);
      const per = ((TE("prepoznaje") - T("idi")) * 1000 - 200) / text.length;
      const tt = performance.now();
      let i = 0;
      for (const ch of text) {
        await page.keyboard.type(ch);
        i++;
        const w = tt + i * per - performance.now();
        if (w > 0) await sleep(w);
      }
      await at(TE("prepoznaje") - t0 + 0.4);
    },
  });
  await ctx.close();
}
