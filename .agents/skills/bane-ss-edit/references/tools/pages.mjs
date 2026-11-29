/* oxlint-disable no-unused-vars, no-unused-expressions -- recorded capture script, kept as a worked example */
// In-page helpers used by the capture takes. Everything runs inside Brave; nothing is mocked.
export const ROYAL = "47, 91, 255";

export async function injectBase(page) {
  await page.addStyleTag({
    content: `
      html, body { scrollbar-width: none !important; }
      ::-webkit-scrollbar { display: none !important; }
      ::highlight(cur) { background-color: rgba(${ROYAL}, 0.78); color: #fff; }
      ::highlight(done) { background-color: rgba(${ROYAL}, 0.32); color: inherit; }
      ::highlight(mk) { background-color: #ffffff; color: #12110e; }
      ::selection { background: rgba(${ROYAL}, 0.78); color: #fff; }
      #bane-cursor { position: fixed; left: 0; top: 0; width: 64px; height: 64px; z-index: 2147483647; pointer-events: none;
        transform: translate(-100px,-100px); filter: drop-shadow(0 4px 8px rgba(0,0,0,.55)); }
      #bane-ripple { position: fixed; z-index: 2147483646; pointer-events: none; width: 20px; height: 20px; border-radius: 50%;
        border: 4px solid rgb(${ROYAL}); opacity: 0; }
    `,
  });
  await page.evaluate(() => {
    const c = document.createElement("div");
    c.id = "bane-cursor";
    c.innerHTML =
      '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M4 2l15 9-6.6 1.4L16 20l-3 1.2-3.4-7.4L4 17z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    const r = document.createElement("div");
    r.id = "bane-ripple";
    document.body.append(c, r);
  });
}

// Hide X's logged-out chrome (nav strip, top bar, bottom "Continue to X" sheet). Visual only.
export async function cleanX(page) {
  await page.evaluate(() => {
    const clean = () => {
      const hideUp = (el, test) => {
        for (let e = el; e && e !== document.body; e = e.parentElement) {
          if (test(getComputedStyle(e))) {
            e.style.setProperty("display", "none", "important");
            return;
          }
        }
      };
      const texts = ["Continue to X", "See all the replies", "Sign up", "Log in"];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode;
        if (texts.includes(n.nodeValue.trim()))
          hideUp(n.parentElement, (cs) => cs.position === "fixed" || cs.position === "sticky");
      }
      for (const d of document.querySelectorAll("div,header,nav")) {
        const r = d.getBoundingClientRect();
        if (r.left <= 1 && r.width > 40 && r.width < 140 && r.height > 300)
          d.style.setProperty("display", "none", "important");
      }
      const main = document.querySelector("main");
      for (let e = main; e && e !== document.documentElement; e = e.parentElement) {
        for (const [k, v] of [
          ["width", "100%"],
          ["max-width", "none"],
          ["min-width", "0"],
          ["margin-left", "0"],
          ["margin-right", "0"],
          ["border-left", "0"],
          ["border-right", "0"],
        ])
          e.style.setProperty(k, v, "important");
      }
      for (const d of document.querySelectorAll("main *")) {
        const cs = getComputedStyle(d);
        if (parseFloat(cs.borderRightWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) {
          d.style.setProperty("border-left", "0", "important");
          d.style.setProperty("border-right", "0", "important");
        }
      }
    };
    clean();
    setInterval(clean, 120);
  });
}

// Tween the fake oversized cursor (the OS cursor is not captured). Resolves when done.
export function moveCursor(page, x, y, ms) {
  return page.evaluate(
    ([x, y, ms]) =>
      new Promise((res) => {
        const c = document.getElementById("bane-cursor");
        const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(
          c.style.transform || "translate(-100px,-100px)",
        );
        const x0 = parseFloat(m[1]),
          y0 = parseFloat(m[2]);
        const t0 = performance.now();
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        const step = (now) => {
          const t = Math.min(1, (now - t0) / ms);
          c.style.transform = `translate(${x0 + (x - x0) * ease(t)}px, ${y0 + (y - y0) * ease(t)}px)`;
          t < 1 ? requestAnimationFrame(step) : res();
        };
        requestAnimationFrame(step);
      }),
    [x, y, ms],
  );
}

export function clickRipple(page, x, y) {
  return page.evaluate(
    ([x, y]) => {
      const r = document.getElementById("bane-ripple");
      r.style.left = x - 10 + "px";
      r.style.top = y - 10 + "px";
      r.animate(
        [
          { transform: "scale(0.4)", opacity: 0.95 },
          { transform: "scale(4.2)", opacity: 0 },
        ],
        { duration: 520, easing: "ease-out" },
      );
      const c = document.getElementById("bane-cursor");
      c.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], { duration: 220 });
    },
    [x, y],
  );
}

// Progressive selection of `needle` inside the first text node that contains it (not in <h1>/<title>).
// style: "sel" (native selection), "cur" or "done" (CSS custom highlights).
export function revealText(page, { needle, ms, style = "cur", container = null, from = 0 }) {
  return page.evaluate(
    ([needle, ms, style, container, from]) =>
      new Promise((res) => {
        const root = container ? document.querySelector(container) : document.body;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node = null,
          idx = -1;
        while (w.nextNode()) {
          const n = w.currentNode;
          if (n.parentElement.closest("h1,title,script,style")) continue;
          const i = n.nodeValue.indexOf(needle);
          if (i >= 0) {
            node = n;
            idx = i;
            break;
          }
        }
        if (!node) return res("NOT FOUND: " + needle);
        const hl = style === "sel" ? null : (CSS.highlights.get(style) ?? new Highlight());
        if (hl) CSS.highlights.set(style, hl);
        const range = new Range();
        range.setStart(node, idx);
        const t0 = performance.now();
        const total = needle.length;
        let prev = null;
        const step = (now) => {
          const t = Math.min(1, (now - t0) / ms);
          const upto = Math.max(1, Math.round(total * t));
          range.setEnd(node, idx + upto);
          if (style === "sel") {
            const sel = getSelection();
            sel.removeAllRanges();
            sel.addRange(range.cloneRange());
          } else {
            if (prev) hl.delete(prev);
            prev = range.cloneRange();
            hl.add(prev);
          }
          t < 1 ? requestAnimationFrame(step) : res("ok");
        };
        requestAnimationFrame(step);
      }),
    [needle, ms, style, container, from],
  );
}

export function smoothScrollTo(page, y, ms) {
  return page.evaluate(
    ([y, ms]) =>
      new Promise((res) => {
        const y0 = scrollY,
          t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const step = (now) => {
          const t = Math.min(1, (now - t0) / ms);
          scrollTo(0, y0 + (y - y0) * ease(t));
          t < 1 ? requestAnimationFrame(step) : res();
        };
        requestAnimationFrame(step);
      }),
    [y, ms],
  );
}

// Absolute top of the first text node containing `needle` (document coordinates, CSS px).
export function textTop(page, needle) {
  return page.evaluate((needle) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      if (n.parentElement.closest("h1,title,script,style")) continue;
      const i = n.nodeValue.indexOf(needle);
      if (i >= 0) {
        const r = new Range();
        r.setStart(n, i);
        r.setEnd(n, i + needle.length);
        const b = r.getBoundingClientRect();
        return {
          top: b.top + scrollY,
          left: b.left,
          right: b.right,
          bottom: b.bottom + scrollY,
          w: b.width,
          h: b.height,
        };
      }
    }
    return null;
  }, needle);
}

// Move every "cur" range into the dimmer "done" highlight.
export function commit(page, from = "cur", to = "done") {
  return page.evaluate(
    ([from, to]) => {
      const a = CSS.highlights.get(from);
      if (!a) return;
      const b = CSS.highlights.get(to) ?? new Highlight();
      CSS.highlights.set(to, b);
      for (const r of a) b.add(r);
      a.clear();
    },
    [from, to],
  );
}

// Instant highlight of the first text node matching a regex source (e.g. "8\s*min").
export function markRegex(page, source, style = "mk") {
  return page.evaluate(
    ([source, style]) => {
      const re = new RegExp(source);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode;
        if (n.parentElement.closest("h1,title,script,style")) continue;
        const m = re.exec(n.nodeValue);
        if (m) {
          const r = new Range();
          r.setStart(n, m.index);
          r.setEnd(n, m.index + m[0].length);
          const h = CSS.highlights.get(style) ?? new Highlight();
          CSS.highlights.set(style, h);
          h.add(r);
          return m[0];
        }
      }
      return null;
    },
    [source, style],
  );
}

// Two-frame white flash used to find t0 in the recording.
export function flash(page) {
  const color = globalThis.FLASH_COLOR || "#000";
  return page.evaluate(
    (color) =>
      new Promise((res) => {
        const d = document.createElement("div");
        d.style.cssText = `position:fixed;inset:0;background:${color};z-index:2147483647`;
        document.body.append(d);
        setTimeout(() => {
          d.remove();
          res();
        }, 150);
      }),
    color,
  );
}

// Type `text` into the focused field so it finishes `ms` after the call, in small timed chunks.
export async function typeOver(page, text, ms) {
  const t0 = performance.now();
  const chunk = 2;
  const n = Math.ceil(text.length / chunk);
  for (let i = 0; i < n; i++) {
    await page.keyboard.insertText(text.slice(i * chunk, (i + 1) * chunk));
    const wait = t0 + ((i + 1) / n) * ms - performance.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  }
}
