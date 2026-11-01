// tv.js: "Clawd hacks the TV" for Bane's split-screen edit (30.03 s, 30 fps). Written for 1920×1080, shown in a 16:9 card.
//   A 0.00–2.90  Clawd (hood, mischief) tiptoes to a sluggish TV and zaps it with the remote.
//   B 2.90–4.70  Blue birds land on a wire and chirp (everybody's talking about it on "Twitter").
//   C 4.70–7.00  Clawd drags the picture sliders; the picture comes alive.
//   D 7.00–8.90  App tiles on the TV; Clawd flicks the grey junk ones into a bin.
//   E 8.90–12.40 Laptop + TV; Wi-Fi arcs travel across; the TV lights up.
//   F 12.40–15.20 Fast: speed lines, TV hops twice, Clawd is blown back, the hood flies off.
//   G 15.20–21.30 Before / after split: slow TV with a snail vs. fast TV with a rocket; Clawd looks left, then right.
//   I 21.30–25.30 Same Wi-Fi on laptop and TV, a ribbon joins them, a tick on both.
//   J 25.30–27.30 A wide brush sweeps the junk tiles off the screen.
//   K 27.30–30.03 Favourite tiles settle into a tidy grid, Clawd relaxes, iris closes on the TV (rhymes with A).
(() => {
  const DUSK = {
    wall: "#3B4380",
    wall2: "#4A4F93",
    floor: "#272B5E",
    rug: "#6A4F9C",
    tvbody: "#2A2B3A",
    cab: "#5A4A63",
  };
  const DAY = {
    wall: "#F6E2BF",
    wall2: "#F3C99B",
    floor: "#D8A87A",
    rug: "#E27A92",
    tvbody: "#34364A",
    cab: "#B98A5E",
  };
  const BLUE = "#2F5BFF",
    GREEN = "#4FA86B",
    BIRD = "#4A90E2";
  const FLOOR = 800,
    GROUND = 940,
    U = 30;
  const TV = { cx: 1290, cy: 440, w: 780, h: 450 };
  const BIN = { x: 1710, y: 910 };
  const mixL = (k, d, l) => mixCol(d, l, clamp(k));
  const WIPE = [PAL.indigo, PAL.violet];

  // ---------- the room ----------
  function room(L, t, o = {}) {
    boilSeed("wall");
    paint(rectPts(-400, -300, W + 800, FLOOR + 300, 0), {
      wash: mixL(L, DUSK.wall, DAY.wall),
      ink: null,
    });
    paint(ellPts(500, 330, 700, 420, 30, 8), {
      fill: mixL(L, DUSK.wall2, DAY.wall2),
      fillOp: 110,
      bleed: 0.3,
      tex: 0.5,
      ink: null,
    });
    paint(ellPts(1500, 200, 600, 300, 30, 8), {
      fill: mixL(L, PAL.violet, PAL.ochre),
      fillOp: 55,
      bleed: 0.3,
      tex: 0.5,
      ink: null,
    });
    boilSeed("floor");
    paint(rectPts(-400, FLOOR, W + 800, H - FLOOR + 400, 0), {
      wash: mixL(L, DUSK.floor, DAY.floor),
      ink: null,
    });
    paint(ellPts(950, GROUND - 30, 820, 150, 36, 6), {
      wash: mixL(L, DUSK.rug, DAY.rug),
      washOp: 190,
      fill: PAL.cream,
      fillOp: 25,
      bleed: 0.2,
      tex: 0.6,
      ink: null,
    });
    inkLine(
      [
        [-300, FLOOR],
        [W / 2, FLOOR - 4],
        [W + 300, FLOOR + 2],
      ],
      0.9,
      PAL.ink,
      "ink",
      0.4,
    );
    if (!o.noWindow) windowFrame(L, t, o.window || {});
    lamp(L, t);
  }
  function windowFrame(L, t, _o) {
    const x = 110,
      y = 120,
      w = 430,
      h = 400;
    boilSeed("winsky");
    paint(rectPts(x, y, w, h, 1), { wash: mixL(L, "#1E2150", PAL.sky), ink: null });
    for (let i = 0; i < 9; i++) {
      boilSeed("wstar" + i);
      if (L < 0.6)
        paint(
          starPts(
            x + 30 + hash(i) * (w - 60),
            y + 25 + hash(i + 9) * (h * 0.55),
            3 + 4 * hash(i + 3),
            0.35,
            4,
          ),
          { wash: PAL.cream, washOp: 200 * (1 - L) * (0.6 + 0.4 * Math.sin(t * 3 + i)), ink: null },
        );
    }
    boilSeed("moonw");
    if (L < 0.6)
      paint(ellPts(x + w - 90, y + 80, 34, 34, 20, 1), {
        wash: PAL.cream,
        washOp: 255 * (1 - L),
        ink: null,
      });
    boilSeed("winframe");
    paint(rectPts(x, y, w, h, 1), { ink: PAL.ink, sw: 1.4 });
    inkLine(
      [
        [x + w / 2, y],
        [x + w / 2, y + h],
      ],
      1.4,
      PAL.ink,
      "ink",
      0,
    );
    inkLine(
      [
        [x, y + h / 2],
        [x + w, y + h / 2],
      ],
      1.4,
      PAL.ink,
      "ink",
      0,
    );
    paint(rectPts(x - 18, y + h - 6, w + 36, 26, 1), {
      wash: mixL(L, "#5A4A63", "#B98A5E"),
      ink: PAL.ink,
      sw: 1,
    });
  }
  function lamp(L, _t) {
    const x = 1790,
      y = FLOOR + 90;
    glow(x, y - 420, 340, "#FFC766", 0.55 * (1 - L * 0.6));
    boilSeed("lamp");
    inkLine(
      [
        [x, y],
        [x, y - 380],
      ],
      1.6,
      PAL.ink,
      "ink",
      0,
    );
    paint(ellPts(x, y + 4, 50, 14, 16, 1), { wash: "#4B3B57", ink: PAL.ink, sw: 0.9 });
    paint(
      [
        [x - 70, y - 380],
        [x + 70, y - 380],
        [x + 46, y - 470],
        [x - 46, y - 470],
      ],
      { wash: mixL(L, "#F2C27A", "#FFE2A8"), ink: PAL.ink, sw: 1 },
    );
  }

  // ---------- the TV ----------
  function tvGlow(a, col = "#9FB7FF") {
    glow(TV.cx, TV.cy, TV.w * 0.85, col, a);
  }
  // content(sx, sy, sw, sh) paints the picture on the screen
  function tv(L, t, screenCol, content, o = {}) {
    const { cx, cy, w, h } = { ...TV, ...(o.at || {}) };
    boilSeed("cabinet");
    paint(rrPts(cx - w * 0.5, cy + h / 2 + 30, w, FLOOR - (cy + h / 2 + 30) + 55, 16, 1.5), {
      wash: mixL(L, DUSK.cab, DAY.cab),
      fill: PAL.ink,
      fillOp: 25,
      bleed: 0.1,
      tex: 0.5,
      ink: PAL.ink,
      sw: 1.1,
    });
    paint(rrPts(cx - 70, cy + h / 2 - 4, 140, 44, 8, 1), {
      wash: "#24243A",
      ink: PAL.ink,
      sw: 0.9,
    });
    boilSeed("tvbody");
    paint(rrPts(cx - w / 2, cy - h / 2, w, h, 30, 1.2), {
      wash: mixL(L, DUSK.tvbody, DAY.tvbody),
      ink: PAL.ink,
      sw: 1.3,
    });
    const sx = cx - w / 2 + 30,
      sy = cy - h / 2 + 26,
      sw = w - 60,
      sh = h - 76;
    boilSeed("screen");
    paint(rrPts(sx, sy, sw, sh, 16, 0.8), { wash: screenCol, ink: null });
    content(sx, sy, sw, sh);
    boilSeed("shine");
    paint(
      [
        [sx + sw * 0.06, sy + sh * 0.04],
        [sx + sw * 0.3, sy + sh * 0.04],
        [sx + sw * 0.16, sy + sh * 0.62],
        [sx + sw * 0.02, sy + sh * 0.62],
      ],
      { wash: "#FFFFFF", washOp: 22, ink: null },
    );
    boilSeed("tvled");
    paint(ellPts(cx + w / 2 - 50, cy + h / 2 - 25, 6, 6, 8), {
      wash: o.led || "#5BD38A",
      ink: null,
    });
    return { sx, sy, sw, sh };
  }
  function spinner(sx, sy, sw, sh, t, col = PAL.cream, k = 1) {
    boilSeed("spin");
    const cx = sx + sw / 2,
      cy = sy + sh / 2,
      r = Math.min(sw, sh) * 0.12 * k,
      a0 = t * 4.2;
    for (let i = 0; i < 9; i++) {
      const a = a0 - i * 0.28;
      paint(ellPts(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9 - i * 0.7, 9 - i * 0.7, 10), {
        wash: col,
        washOp: 255 * (1 - i / 10),
        ink: null,
      });
    }
  }
  const TILE_COL = [
    "#E27A92",
    "#3A9C98",
    "#E8AA38",
    "#7B5CA8",
    "#6E9F58",
    "#D97757",
    "#8EC3E6",
    BLUE,
  ];
  function tile(x, y, s, col, rot = 0, o = {}) {
    push();
    translate(x, y);
    rotate(rot);
    paint(rrPts(-s / 2, -s / 2, s, s, s * 0.2, 0.8), { wash: col, ink: PAL.ink, sw: 0.9 });
    if (o.junk) {
      inkLine(
        [
          [-s * 0.22, -s * 0.1],
          [s * 0.22, -s * 0.1],
        ],
        0.6,
        PAL.ink,
        "inkfine",
        0,
      );
      inkLine(
        [
          [-s * 0.22, s * 0.1],
          [s * 0.1, s * 0.1],
        ],
        0.6,
        PAL.ink,
        "inkfine",
        0,
      );
    } else paint(ellPts(0, 0, s * 0.22, s * 0.22, 12), { wash: PAL.cream, washOp: 230, ink: null });
    pop();
  }
  // Wi-Fi arcs radiating from (x, y) toward angle `dir`; k (0..1) = how far the signal has travelled
  function wifi(x, y, r0, dir, k, col = BLUE, sw = 1.6) {
    for (let i = 0; i < 3; i++) {
      const a = clamp(k * 3.2 - i * 0.75),
        r = r0 * (1 + i * 0.55);
      if (a <= 0) continue;
      const P = [];
      for (let j = 0; j <= 10; j++) {
        const ang = dir + (j / 10 - 0.5) * 1.5;
        P.push([x + Math.cos(ang) * r, y + Math.sin(ang) * r]);
      }
      boilSeed("wifi" + i + ":" + Math.round(x));
      inkLine(
        P,
        sw * (0.7 + 0.5 * Math.min(1, a)),
        mixCol(PAL.cream, col, Math.min(1, a * 1.4)),
        "ink",
        0.6,
      );
    }
    boilSeed("wifidot" + Math.round(x));
    paint(ellPts(x, y, r0 * 0.26, r0 * 0.26, 12), {
      wash: col,
      washOp: 255 * clamp(k * 3),
      ink: null,
    });
  }
  function laptop(x, y, s, L, o = {}) {
    // (x, y) = base centre on the table; s = scale
    const col = o.screen || PAL.clay;
    boilSeed("table" + Math.round(x));
    paint(rrPts(x - 130 * s, y + 8 * s, 260 * s, 34 * s, 8, 1), {
      wash: mixL(L, "#4B3B57", "#9A6F4D"),
      ink: PAL.ink,
      sw: 0.9,
    });
    inkLine(
      [
        [x - 110 * s, y + 40 * s],
        [x - 110 * s, GROUND - 60],
      ],
      1.2,
      PAL.ink,
      "ink",
      0,
    );
    inkLine(
      [
        [x + 110 * s, y + 40 * s],
        [x + 110 * s, GROUND - 60],
      ],
      1.2,
      PAL.ink,
      "ink",
      0,
    );
    boilSeed("lapscr" + Math.round(x));
    paint(
      [
        [x - 74 * s, y - 2 * s],
        [x + 74 * s, y - 2 * s],
        [x + 86 * s, y - 110 * s],
        [x - 86 * s, y - 110 * s],
      ],
      { wash: "#2A2B3A", ink: PAL.ink, sw: 1 },
    );
    paint(rrPts(x - 70 * s, y - 102 * s, 140 * s, 92 * s, 6, 0.6), {
      wash: col,
      washOp: 255,
      ink: null,
    });
    // little Clawd face on the screen: two slit eyes
    for (const sd of [-1, 1])
      paint(rectPts(x + sd * 22 * s - 5 * s, y - 78 * s, 10 * s, 28 * s, 0.4), {
        wash: PAL.ink,
        ink: null,
      });
    boilSeed("lapbase" + Math.round(x));
    paint(
      [
        [x - 100 * s, y - 2 * s],
        [x + 100 * s, y - 2 * s],
        [x + 118 * s, y + 10 * s],
        [x - 118 * s, y + 10 * s],
      ],
      { wash: "#B9B4C4", ink: PAL.ink, sw: 0.9 },
    );
  }
  const bin = (x, y, lid = 0) => {
    boilSeed("bin");
    paint(
      [
        [x - 52, y - 100],
        [x + 52, y - 100],
        [x + 40, y],
        [x - 40, y],
      ],
      { wash: "#8C93A8", fill: PAL.cream, fillOp: 30, ink: PAL.ink, sw: 1 },
    );
    for (const dx of [-22, 0, 22])
      inkLine(
        [
          [x + dx, y - 86],
          [x + dx * 0.8, y - 14],
        ],
        0.6,
        PAL.ink,
        "inkfine",
        0,
      );
    push();
    translate(x - 56, y - 100);
    rotate(-lid * 0.8);
    paint(rrPts(0, -12, 112, 14, 5, 0.6), { wash: "#A2A9BD", ink: PAL.ink, sw: 0.9 });
    pop();
  };
  const remote = (u, sw) => {
    paint(rrPts(-4 * u * 0.3, -u * 0.5, u * 2.4, u * 1.0, 5, 0.3), {
      wash: "#3C3F55",
      ink: PAL.ink,
      sw: sw * 0.8,
    });
    paint(ellPts(u * 0.5, 0, u * 0.16, u * 0.16, 8), { wash: "#E27A92", ink: null });
  };

  // ---------- A: the sneak ----------
  function shotA(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 900],
        [dur, 1010],
      ]),
      520,
      kf(lt, [
        [0, 1],
        [dur, 1.1],
      ]),
    );
    room(0.05, t);
    const flick = lt > 2.35 ? Math.exp(-(lt - 2.35) * 3) : 0;
    tvGlow(0.25 + 0.9 * flick, "#BFD0FF");
    tv(0.05, t, mixCol("#232845", "#9DB4FF", flick), (sx, sy, sw, sh) => {
      if (lt < 2.35) spinner(sx, sy, sw, sh, t);
      else {
        paint(rectPts(sx, sy + sh * (0.3 + 0.4 * (1 - flick)), sw, 6 + 20 * flick, 1), {
          wash: PAL.cream,
          washOp: 160 * flick,
          ink: null,
        });
        spinner(sx, sy, sw, sh, t, PAL.cream, 1 + 0.35 * flick);
      }
    });
    const walk = stroll(lt, 0.35, 1.9, 280, 880, U);
    const arrived = lt >= 1.9;
    const mood = emotions(lt, [
      [0, "mischief"],
      [1.9, "mischief", { lookX: 1 }],
      [2.3, "excited", { lookX: 1 }],
    ]);
    const zap = spring(lt, 2.3, 7, 22);
    clawd(arrived ? 880 : walk.x, GROUND, U, {
      ...mood,
      view: arrived ? "q" : "q",
      flip: false,
      walk: arrived ? 0 : walk.walk,
      dy: (mood.dy || 0) + (arrived ? 0 : walk.dy),
      hat: "hood",
      aR: arrived
        ? 0.6 +
          1.2 * Math.max(0, Math.min(1, seg(lt, 2.15, 2.3))) * (1 - 0.6 * ease(seg(lt, 2.4, 2.7))) -
          0.5 * zap
        : -0.2,
      armR: remote,
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.5)
      iris(
        ...toScreen(TV.cx, TV.cy, { cx: 900, cy: 520, zoom: 1, rot: 0 }),
        lerp(0, 1700, easeIn(lt / 0.5)),
        PAL.ink,
      );
    if (lt > dur - 0.3) brushWipe((lt - (dur - 0.3)) / 0.6, WIPE);
  }

  // ---------- B: the birds ----------
  const BIRDS = [
    [175, 0.25, 2.7],
    [255, 0.5, 3.1],
    [335, 0.75, 2.9],
    [415, 1.0, 3.3],
    [495, 1.2, 3.0],
  ]; // x on the wire, landing time, hop height
  const wireY = (x) => 345 + (x - 110) * 0.05 + Math.sin(x * 0.02) * 4;
  function bird(x, y, s, o = {}) {
    push();
    translate(x, y);
    scale(o.flip ? -s : s, s);
    rotate(o.rot || 0);
    paint(
      [
        [-30, 8],
        [-6, -26],
        [20, -24],
        [34, -2],
        [24, 22],
        [-6, 26],
        [-34, 14],
      ],
      { wash: BIRD, fill: PAL.sky, fillOp: 50, curv: 0.5, ink: PAL.ink, sw: 0.8 },
    );
    paint(ellPts(-4, 6, 16, 11, 12, 0.3, -0.4 + (o.wing || 0)), {
      wash: mixCol(BIRD, PAL.night, 0.35),
      ink: PAL.ink,
      sw: 0.5,
    });
    paint(
      [
        [30, -8],
        [52, -2],
        [30, 4],
      ],
      { wash: PAL.ochre, ink: PAL.ink, sw: 0.6 },
    );
    paint(ellPts(18, -10, 3.4, 3.4, 8), { wash: PAL.ink, ink: null });
    inkLine(
      [
        [-28, 12],
        [-52, 26],
        [-60, 14],
      ],
      0.8,
      PAL.ink,
      "ink",
      0.5,
    );
    pop();
  }
  function shotB(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 960],
        [dur, 520],
      ]),
      kf(lt, [
        [0, 540],
        [dur, 470],
      ]),
      kf(lt, [
        [0, 1],
        [dur, 1.6],
      ]),
    );
    room(0.05, t);
    tvGlow(0.2);
    tv(0.05, t, "#232845", (sx, sy, sw, sh) => spinner(sx, sy, sw, sh, t));
    boilSeed("wire");
    inkLine(
      [
        [-100, wireY(-100)],
        [200, wireY(200)],
        [560, wireY(560)],
        [700, wireY(700)],
      ],
      1.1,
      PAL.ink,
      "ink",
      0.6,
    );
    BIRDS.forEach(([bx, t0, _h], i) => {
      const k = seg(lt, t0, t0 + 0.55);
      const from = [bx - 330 + i * 40, wireY(bx) - 330 - i * 30],
        p = k < 1 ? arcPt(from, [bx, wireY(bx) - 44], 120, easeOut(k)) : [bx, wireY(bx) - 44];
      const chirp = lt > t0 + 0.8 ? Math.max(0, Math.sin((lt - t0 - 0.8) * 9 + i)) : 0;
      boilSeed("bird" + i);
      bird(p[0], p[1] + (k >= 1 ? -6 * chirp : 0), 1.7, {
        flip: false,
        wing: k < 1 ? Math.sin(lt * 34 + i) * 0.5 : 0,
        rot: k < 1 ? -0.3 * (1 - k) : 0,
      });
      if (lt > t0 + 0.85)
        emote(
          i % 2 ? "music" : "hearts",
          bx + 40,
          wireY(bx) - 120 - (i % 2) * 30,
          30,
          easeOut(seg(lt, t0 + 0.85, t0 + 1.15)),
          lt - t0,
        );
    });
    const mood = emotions(lt, [
      [0, "thinking"],
      [0.5, "happy", { lookY: -1, lookX: -0.4 }],
    ]);
    clawd(640, GROUND, U, { ...mood, lookY: -1, lookX: -0.5, hat: "hood" });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, WIPE);
    if (lt > dur - 0.3) brushWipe((lt - (dur - 0.3)) / 0.6, WIPE);
  }

  // ---------- C: the sliders ----------
  function picture(sx, sy, sw, sh, sat, _t) {
    // a little landscape, grey -> colour
    const g = (c) => mixCol(mixCol(c, "#8A8C99", 0.9), c, sat);
    boilSeed("pic");
    paint(rrPts(sx, sy, sw, sh, 10, 0.5), { wash: g("#8EC3E6"), ink: null });
    paint(ellPts(sx + sw * 0.78, sy + sh * 0.26, sh * 0.12, sh * 0.12, 16, 0.6), {
      wash: g("#F7C65A"),
      ink: null,
    });
    const hill = (c, a, b, top, amp) => {
      const P = [[sx + sw * a, sy + sh]];
      for (let i = 0; i <= 14; i++) {
        const k = i / 14,
          x = sx + sw * lerp(a, b, k);
        P.push([x, sy + sh * (top - amp * Math.sin(k * Math.PI))]);
      }
      P.push([sx + sw * b, sy + sh]);
      paint(P, { wash: g(c), ink: null });
    };
    hill("#4F8A4B", 0.35, 1.0, 0.78, 0.22);
    hill("#6E9F58", 0, 0.72, 0.8, 0.28);
  }
  function shotC(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 1000],
        [dur, 1060],
      ]),
      560,
      kf(lt, [
        [0, 1.08],
        [dur, 1.22],
      ]),
    );
    const knob = [
      kf(
        lt,
        [
          [0.3, 0.25],
          [0.8, 0.8],
        ],
        easeOut,
      ),
      kf(
        lt,
        [
          [0.9, 0.7],
          [1.4, 0.3],
        ],
        easeOut,
      ),
      kf(
        lt,
        [
          [1.4, 0.2],
          [1.85, 0.75],
        ],
        easeOut,
      ),
    ];
    const sat = seg(lt, 0.3, 1.9);
    room(0.1 + 0.3 * sat, t);
    tvGlow(0.3 + 0.5 * sat, "#C7D8FF");
    tv(0.1 + 0.3 * sat, t, "#1A1C30", (sx, sy, sw, sh) => {
      picture(sx + sw * 0.5, sy + sh * 0.1, sw * 0.46, sh * 0.8, sat, t);
      [0.25, 0.5, 0.75].forEach((fy, i) => {
        boilSeed("slider" + i);
        const y = sy + sh * fy,
          x0 = sx + sw * 0.06,
          x1 = sx + sw * 0.42;
        paint(rrPts(x0, y - 6, x1 - x0, 12, 6, 0.4), { wash: "#4A4F70", ink: null });
        paint(rrPts(x0, y - 6, (x1 - x0) * knob[i], 12, 6, 0.4), { wash: BLUE, ink: null });
        paint(ellPts(x0 + (x1 - x0) * knob[i], y, 15, 15, 14, 0.5), {
          wash: PAL.cream,
          ink: PAL.ink,
          sw: 0.7,
        });
      });
    });
    const hits = [0.55, 1.1, 1.65],
      arm =
        0.45 +
        1.0 * Math.max(0, ...hits.map((h) => (lt >= h - 0.12 ? Math.exp(-(lt - h) * 6) : 0)));
    const mood = emotions(lt, [
      [0, "determined"],
      [1.95, "proud"],
    ]);
    clawd(900, GROUND, U, {
      ...mood,
      view: "q",
      hat: "hood",
      aR: arm,
      armR: remote,
      dy: mood.dy || 0,
    });
    hits.forEach((h, i) => {
      const a = lt - h;
      if (a > 0 && a < 0.5) {
        boilSeed("spark" + i);
        paint(
          starPts(1000 + i * 50, 600 - i * 30, 22 * backOut(a * 4) * (1 - a * 1.6), 0.3, 4, a * 3),
          { wash: PAL.cream, ink: null },
        );
      }
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, WIPE);
    if (lt > dur - 0.3) brushWipe((lt - (dur - 0.3)) / 0.6, WIPE);
  }

  // ---------- D: flick the junk away ----------
  const GRID = (sx, sy, sw, sh, n, cols) =>
    Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / cols),
        c = i % cols,
        rows = Math.ceil(n / cols),
        cw = sw / cols,
        ch = sh / rows;
      return [sx + cw * (c + 0.5), sy + ch * (r + 0.5), Math.min(cw, ch) * 0.72];
    });
  function shotD(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 1160],
        [dur, 1120],
      ]),
      560,
      kf(lt, [
        [0, 1.12],
        [dur, 1.08],
      ]),
    );
    room(0.4, t);
    tvGlow(0.6, "#C7D8FF");
    const JUNK = [1, 4, 6],
      flicks = [0.5, 0.9, 1.3],
      binP = [BIN.x, BIN.y - 80];
    tv(0.4, t, "#20233D", (sx, sy, sw, sh) => {
      const G = GRID(sx + sw * 0.04, sy + sh * 0.06, sw * 0.92, sh * 0.88, 8, 4);
      G.forEach(([x, y, s], i) => {
        const j = JUNK.indexOf(i),
          junk = j >= 0;
        if (junk) {
          const k = seg(lt, flicks[j], flicks[j] + 0.5);
          if (k >= 1) return;
          const p = k > 0 ? arcPt([x, y], binP, 260, easeIn(k) * 0.85 + 0.15 * k) : [x, y];
          boilSeed("tile" + i);
          tile(p[0], p[1], s * (1.18 - 0.5 * k), "#9A9AA6", k * -5, { junk: true });
        } else {
          boilSeed("tile" + i);
          tile(x, y + 3 * Math.sin(lt * 3 + i), s, TILE_COL[i % TILE_COL.length]);
        }
      });
    });
    const lidK = Math.max(0, ...flicks.map((f) => Math.exp(-Math.abs(lt - f - 0.45) * 9)));
    bin(BIN.x, BIN.y, lidK);
    const sw = Math.max(0, ...flicks.map((h) => (lt >= h - 0.1 ? Math.exp(-(lt - h) * 5) : 0)));
    const mood = emotions(lt, [
      [0, "mischief"],
      [0.45, "excited", { lookX: 0.8 }],
      [1.45, "proud"],
    ]);
    clawd(860, GROUND, U, { ...mood, view: "q", hat: "hood", aR: 0.35 + 1.2 * sw, armR: remote });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, WIPE);
    if (lt > dur - 0.25)
      iris(TV.cx, TV.cy + 60, lerp(1500, 180, easeIn((lt - (dur - 0.25)) / 0.25)), PAL.ink);
  }

  // ---------- E: the connection ----------
  const sparkleAt = (x, y, r, k) => {
    if (k > 0 && k < 1) {
      boilSeed("sp" + Math.round(x));
      paint(starPts(x, y, r * backOut(k) * (1 - k * 0.5), 0.25, 4, k * 2), {
        wash: PAL.cream,
        washOp: 255 * (1 - k * k),
        ink: null,
      });
    }
  };
  function shotE(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 930],
        [dur, 1030],
      ]),
      560,
      kf(lt, [
        [0, 1.05],
        [dur, 1.18],
      ]),
    );
    const on = seg(lt, 2.75, 3.1);
    room(0.25, t);
    tvGlow(0.2 + 0.8 * on, "#C7D8FF");
    tv(0.25, t, mixCol("#1B1D33", "#B9CCFF", on), (sx, sy, sw, sh) => {
      if (on < 0.05) spinner(sx, sy, sw, sh, t);
      else
        GRID(sx + sw * 0.04, sy + sh * 0.06, sw * 0.92, sh * 0.88, 8, 4).forEach(([x, y, s], i) => {
          boilSeed("tile" + i);
          tile(x, y, s * backOut(seg(lt, 2.8 + i * 0.03, 3.2)), TILE_COL[i % 8]);
        });
    });
    laptop(520, 735, 1.8, 0.25);
    const k = seg(lt, 1.75, 3.0);
    if (lt > 1.7) {
      wifi(520, 515, 44, -0.3, k, BLUE, 2.2);
      for (let i = 0; i < 7; i++) {
        const q = clamp(k * 1.25 - i * 0.07);
        if (q > 0 && q < 1) {
          const p = arcPt([570, 520], [TV.cx - TV.w / 2 + 40, TV.cy], 190, q);
          boilSeed("pk" + i);
          paint(ellPts(p[0], p[1], 11 - i, 11 - i, 10), {
            wash: BLUE,
            washOp: 255 * (1 - q * 0.4),
            ink: null,
          });
        }
      }
    }
    if (lt > 2.95) {
      const a = lt - 2.95;
      sparkleAt(TV.cx - TV.w / 2 + 40, TV.cy, 110, seg(a, 0, 0.5));
    }
    const typing = lt > 0.6 && lt < 2.9 ? Math.sin(lt * 22) : 0;
    const mood = emotions(lt, [
      [0, "determined", { lookX: -0.8 }],
      [2.95, "excited", { lookX: 0.9 }],
    ]);
    clawd(900, GROUND, U, {
      ...mood,
      view: "q",
      flip: true,
      hat: "hood",
      aL: 0.25 + 0.25 * typing,
      aR: 0.25 - 0.25 * typing,
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.25) iris(TV.cx, TV.cy + 60, lerp(180, 1700, easeOut(lt / 0.25)), PAL.ink);
  }

  // ---------- F: fast ----------
  const hatFly = (lt, t0, from) => {
    // the hat blows off on an arc, spinning away
    const k = seg(lt, t0, t0 + 1.0);
    if (k <= 0 || k >= 1) return;
    const p = arcPt(from, [from[0] - 520, from[1] - 220], 160, easeOut(k));
    boilSeed("flyhat");
    push();
    translate(p[0], p[1]);
    rotate(k * 9);
    paint(
      [
        [0, -70],
        [-46, 20],
        [46, 20],
      ],
      { wash: PAL.violet, ink: PAL.ink, sw: 0.9 },
    );
    paint(starPts(0, -6, 12, 0.4, 5), { wash: PAL.ochre, ink: null });
    pop();
  };
  function shotF(t, lt, dur) {
    const hits = [1.3, 1.7],
      shk = Math.max(...hits.map((h) => (lt > h ? Math.exp(-(lt - h) * 9) : 0)));
    const [dx, dy] = shakeXY(t, 14 * shk);
    camBegin(
      1010 + dx,
      560 + dy,
      kf(lt, [
        [0, 1.1],
        [1.2, 1.12],
        [1.35, 1.2],
        [dur, 1.28],
      ]),
    );
    room(0.55 + 0.45 * seg(lt, 0.6, 2.1), t);
    tvGlow(1, "#D8E4FF");
    const hop = Math.max(
      ...hits.map((h) =>
        lt > h ? 90 * Math.exp(-(lt - h) * 5) * Math.abs(Math.cos((lt - h) * 9)) : 0,
      ),
    );
    for (let i = 0; i < 26; i++) {
      boilSeed("sl" + i);
      const a = hash(i) * TAU,
        f = frac(lt * (2.2 + hash(i + 3)) + hash(i + 8)),
        r0 = 330 + f * 520,
        r1 = r0 + 140 + 200 * hash(i + 5);
      inkLine(
        [
          [TV.cx + Math.cos(a) * r0 * 1.2, TV.cy + Math.sin(a) * r0 * 0.7],
          [TV.cx + Math.cos(a) * (r0 + r1) * 0.6, TV.cy + Math.sin(a) * (r0 + r1) * 0.35],
          [TV.cx + Math.cos(a) * r1 * 1.2, TV.cy + Math.sin(a) * r1 * 0.7],
        ],
        3.2,
        i % 3 ? BLUE : "#6F8FFF",
        "ink",
        0.2,
      );
    }
    tv(
      0.9,
      t,
      "#E7EEFF",
      (sx, sy, sw, sh2) => {
        for (let i = 0; i < 7; i++) {
          boilSeed("band" + i);
          const y = sy + (((i * sh2) / 6 + lt * 700) % (sh2 + 60)) - 30;
          paint(rectPts(sx, y, sw, 36, 0.6), {
            wash: TILE_COL[(i + Math.floor(lt * 14)) % 8],
            washOp: 210,
            ink: null,
          });
        }
      },
      { at: { cy: TV.cy - hop } },
    );
    const x = 880 - 120 * ease(seg(lt, 1.25, 2.2));
    const mood = emotions(lt, [
      [0, "excited", { lookX: 0.8 }],
      [1.3, "surprised", { lookX: 0.6 }],
      [2.0, "starstruck"],
    ]);
    const lean = -0.28 * ease(seg(lt, 1.25, 1.6)) * (1 - 0.6 * ease(seg(lt, 2.0, 2.8)));
    clawd(x, GROUND, U, {
      ...mood,
      view: "q",
      hat: lt < 1.3 ? "hood" : null,
      rot: lean,
      smear: lt > 1.3 && lt < 1.6 ? 0.5 : 0,
      smearDir: -1,
    });
    hatFly(lt, 1.3, [x + 20, GROUND - 8 * U]);
    sparkleAt(TV.cx - 200, TV.cy - 120, 120, seg(lt, 2.05, 2.5));
    camEnd();
    flash(lt > 2.05 ? 0.55 * Math.exp(-(lt - 2.05) * 9) : 0);
    boilSeed("tr");
    if (lt < 0.25) brushWipe(0.5 + lt / 0.5, WIPE);
    if (lt > dur - 0.3) brushWipe((lt - (dur - 0.3)) / 0.6, [PAL.teal, PAL.sky]);
  }

  // ---------- G: before / after ----------
  function snail(x, y, s, _lt) {
    push();
    translate(x, y);
    scale(s, s);
    boilSeed("snail");
    paint(
      [
        [-70, 0],
        [60, 0],
        [78, -22],
        [96, -14],
        [92, 6],
        [60, 12],
        [-70, 12],
      ],
      { wash: "#B9B0A0", ink: PAL.ink, sw: 0.8, curv: 0.3 },
    );
    paint(ellPts(-6, -30, 44, 40, 20, 0.6), { wash: PAL.clayLt, ink: PAL.ink, sw: 0.8 });
    inkLine(
      [
        [-6, -30],
        [10, -34],
        [4, -22],
        [-14, -26],
        [-8, -16],
      ],
      0.7,
      PAL.ink,
      "ink",
      0.6,
    );
    inkLine(
      [
        [90, -14],
        [100, -52],
      ],
      0.7,
      PAL.ink,
      "ink",
      0,
    );
    inkLine(
      [
        [80, -16],
        [84, -52],
      ],
      0.7,
      PAL.ink,
      "ink",
      0,
    );
    for (const ex of [100, 84]) paint(ellPts(ex, -54, 5, 5, 8), { wash: PAL.ink, ink: null });
    pop();
  }
  function rocket(x, y, s, lt) {
    push();
    translate(x, y);
    rotate(-0.6);
    scale(s, s);
    boilSeed("rocket");
    const f = 40 + 18 * Math.sin(lt * 40);
    paint(
      [
        [-40, 0],
        [-40 - f, -12],
        [-40 - f * 1.6, 0],
        [-40 - f, 12],
      ],
      { wash: PAL.ochre, fill: PAL.clay, fillOp: 80, ink: null },
    );
    paint(
      [
        [-40, -18],
        [40, -18],
        [78, 0],
        [40, 18],
        [-40, 18],
      ],
      { wash: PAL.cream, ink: PAL.ink, sw: 0.9, curv: 0.2 },
    );
    paint(
      [
        [-40, -18],
        [-60, -36],
        [-20, -18],
      ],
      { wash: PAL.clay, ink: PAL.ink, sw: 0.7 },
    );
    paint(
      [
        [-40, 18],
        [-60, 36],
        [-20, 18],
      ],
      { wash: PAL.clay, ink: PAL.ink, sw: 0.7 },
    );
    paint(ellPts(18, 0, 9, 9, 10), { wash: PAL.sky, ink: PAL.ink, sw: 0.6 });
    pop();
  }
  function half(x0, w, L, kind, t, lt) {
    const cx = x0 + w / 2;
    boilSeed("hw" + kind);
    paint(rectPts(x0, -50, w, FLOOR + 50, 0), { wash: mixL(L, DUSK.wall, DAY.wall), ink: null });
    paint(rectPts(x0, FLOOR, w, 400, 0), { wash: mixL(L, DUSK.floor, DAY.floor), ink: null });
    inkLine(
      [
        [x0, FLOOR],
        [x0 + w, FLOOR - 3],
      ],
      0.9,
      PAL.ink,
      "ink",
      0.4,
    );
    glow(cx, 470, 360, kind === "after" ? "#FFE9A8" : "#7C8AC8", kind === "after" ? 0.9 : 0.25);
    const T2 = { cx, cy: 430, w: 720, h: 420 };
    boilSeed("hcab" + kind);
    paint(
      rrPts(
        cx - T2.w / 2,
        T2.cy + T2.h / 2 + 24,
        T2.w,
        FLOOR - (T2.cy + T2.h / 2 + 24) + 40,
        14,
        1.2,
      ),
      { wash: mixL(L, DUSK.cab, DAY.cab), ink: PAL.ink, sw: 1 },
    );
    boilSeed("hbody" + kind);
    paint(rrPts(cx - T2.w / 2, T2.cy - T2.h / 2, T2.w, T2.h, 24, 1), {
      wash: mixL(L, DUSK.tvbody, DAY.tvbody),
      ink: PAL.ink,
      sw: 1.2,
    });
    const sx = cx - T2.w / 2 + 24,
      sy = T2.cy - T2.h / 2 + 20,
      sw = T2.w - 48,
      sh = T2.h - 58;
    boilSeed("hscr" + kind);
    paint(rrPts(sx, sy, sw, sh, 12, 0.8), {
      wash: kind === "after" ? "#E7EEFF" : "#1E2038",
      ink: null,
    });
    if (kind === "before") {
      spinner(sx, sy, sw, sh, t * 0.55, PAL.cream, 0.8);
      boilSeed("bar");
      paint(rrPts(sx + sw * 0.2, sy + sh * 0.82, sw * 0.6, 12, 6, 0.3), {
        wash: "#4A4F70",
        ink: null,
      });
      paint(
        rrPts(
          sx + sw * 0.2,
          sy + sh * 0.82,
          sw * 0.6 * (0.1 + 0.05 * Math.sin(lt * 0.8)),
          12,
          6,
          0.3,
        ),
        { wash: BLUE, ink: null },
      );
      snail(cx - 150 + 18 * Math.sin(lt * 0.5), T2.cy + T2.h / 2 + 10, 1.3, lt);
      if (lt > 0.4) emote("zzz", cx + 190, T2.cy - T2.h / 2 - 20, 26, 1, t);
    } else {
      GRID(sx + sw * 0.04, sy + sh * 0.08, sw * 0.92, sh * 0.84, 8, 4).forEach(([x, y, s], i) => {
        boilSeed("gt" + i);
        tile(x, y, s, TILE_COL[i % 8]);
      });
      const k = frac(lt * 0.5 + 0.1),
        p = arcPt([cx - 250, T2.cy + 260], [cx + 300, T2.cy - 330], 120, k);
      rocket(p[0], p[1], 1.1, lt);
      for (let i = 0; i < 4; i++)
        sparkleAt(
          cx + (hash(i) - 0.5) * 440,
          T2.cy - T2.h / 2 - 20 + hash(i + 4) * 70,
          22,
          frac(lt * 1.3 + hash(i)),
        );
    }
  }
  function shotG(t, lt, dur) {
    camBegin(
      960,
      540,
      kf(lt, [
        [0, 1],
        [dur, 1.05],
      ]),
    );
    half(-100, 1060, 0.02, "before", t, lt);
    half(960, 1060, 0.98, "after", t, lt);
    boilSeed("divider");
    paint(rectPts(951, -50, 18, H + 100, 3), {
      wash: PAL.cream,
      washOp: 240,
      ink: PAL.ink,
      sw: 0.8,
    });
    const look = kf(
      lt,
      [
        [0, 0],
        [0.6, -1],
        [2.4, -1],
        [2.8, 1],
        [3.9, 1],
        [4.2, 0],
      ],
      easeOut,
    );
    const mood = emotions(lt, [
      [0, "neutral"],
      [0.6, "bored"],
      [2.8, "starstruck", { lookX: 1 }],
      [3.75, "surprised"],
    ]);
    const tk = take(lt, 3.75, 1);
    clawd(960, GROUND + 20, U + 6, {
      ...mood,
      lookX: look,
      sq: (mood.sq || 0) + tk.sq,
      dy: (mood.dy || 0) + tk.dy,
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, [PAL.teal, PAL.sky]);
  }

  // ---------- I: same Wi-Fi ----------
  function shotI(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 1000],
        [dur, 960],
      ]),
      560,
      1.08,
    );
    room(0.45, t);
    tvGlow(0.8, "#D8E4FF");
    tv(0.45, t, "#E7EEFF", (sx, sy, sw, sh) =>
      GRID(sx + sw * 0.04, sy + sh * 0.06, sw * 0.92, sh * 0.88, 8, 4).forEach(([x, y, s], i) => {
        boilSeed("tile" + i);
        tile(x, y, s, TILE_COL[i % 8]);
      }),
    );
    laptop(520, 735, 1.8, 0.45);
    const pl = clamp(1 - Math.abs(lt - 1.4) * 2),
      pt = clamp(1 - Math.abs(lt - 2.0) * 2);
    const A = [520, 505],
      B = [TV.cx + TV.w / 2 - 70, TV.cy - TV.h / 2 + 50];
    wifi(A[0], A[1], 40, -Math.PI / 2, 0.5 + pl * 0.5 + 0.4, BLUE, 2.2);
    wifi(B[0], B[1], 40, -Math.PI / 2, 0.5 + pt * 0.5 + 0.4, BLUE, 2.2);
    const rk = seg(lt, 2.4, 3.3);
    if (rk > 0) {
      const P = [];
      for (let i = 0; i <= 14 * rk; i++) {
        P.push(arcPt([A[0] + 30, A[1] - 10], [B[0] - 30, B[1] - 10], 150, i / 14));
      }
      if (P.length > 2) {
        boilSeed("rib");
        paint(ribbon(P, 18, 18), { wash: BLUE, washOp: 235, ink: null });
      }
    }
    [
      [A, 3.45],
      [B, 3.6],
    ].forEach(([p, t0], i) => {
      const k = seg(lt, t0, t0 + 0.35);
      if (k > 0) {
        boilSeed("tick" + i);
        push();
        translate(p[0], p[1] - 70);
        scale(backOut(k));
        paint(ellPts(0, 0, 36, 36, 16, 0.6), { wash: GREEN, ink: PAL.ink, sw: 0.8 });
        inkLine(
          [
            [-16, 2],
            [-4, 15],
            [18, -12],
          ],
          1.6,
          PAL.cream,
          "ink",
          0.3,
        );
        pop();
      }
    });
    const look = kf(
      lt,
      [
        [0, 0],
        [1.0, -1],
        [1.9, -1],
        [2.1, 1],
        [3.0, 1],
        [3.4, 0],
      ],
      easeOut,
    );
    const mood = emotions(lt, [
      [0, "neutral"],
      [0.5, "thinking"],
      [3.45, "happy"],
    ]);
    const armL = kf(
        lt,
        [
          [1.0, 0.1],
          [1.25, 1.0],
          [1.85, 1.0],
          [2.05, 0.1],
        ],
        ease,
      ),
      armR = kf(
        lt,
        [
          [1.9, 0.1],
          [2.15, 1.0],
          [2.95, 1.0],
          [3.2, 0.1],
        ],
        ease,
      );
    clawd(960, GROUND, U, { ...mood, lookX: look, aL: armL, aR: armR });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, [PAL.teal, PAL.sky]);
  }

  // ---------- J: the sweep ----------
  function shotJ(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 1010],
        [dur, 1040],
      ]),
      560,
      1.12,
    );
    room(0.55, t);
    tvGlow(0.8, "#D8E4FF");
    const sweepK = seg(lt, 0.35, 1.5),
      JUNK = [1, 3, 4, 6, 8, 11];
    tv(0.55, t, "#E7EEFF", (sx, sy, sw, sh) => {
      const G = GRID(sx + sw * 0.04, sy + sh * 0.06, sw * 0.92, sh * 0.88, 12, 4),
        sweepX = lerp(sx - 80, sx + sw + 120, easeOut(sweepK));
      G.forEach(([x, y, s], i) => {
        const junk = JUNK.includes(i);
        boilSeed("tile" + i);
        if (!junk) {
          tile(x, y, s, TILE_COL[i % 8]);
          return;
        }
        if (x > sweepX - 20) {
          tile(x, y, s * 1.12, "#9A9AA6", 0, { junk: true });
          return;
        }
        const k = clamp((sweepX - x) / 420);
        if (k >= 1) return;
        tile(x + k * 520, y - 20 * Math.sin(k * 3), s * (1 - k * 0.7), "#9A9AA6", k * 6, {
          junk: true,
        });
      });
      if (sweepK > 0 && sweepK < 1) {
        boilSeed("sweep");
        paint(
          [
            [sweepX - 70, sy - 20],
            [sweepX + 10, sy - 20],
            [sweepX + 40, sy + sh + 20],
            [sweepX - 30, sy + sh + 20],
          ],
          { wash: PAL.cream, washOp: 190, ink: null },
        );
      }
    });
    const swing = Math.sin(lt * 7) * (lt > 0.3 && lt < 1.6 ? 1 : 0.2);
    const mood = emotions(lt, [
      [0, "determined"],
      [1.6, "proud"],
    ]);
    clawd(880, GROUND, U, {
      ...mood,
      view: "q",
      aR: 0.7 + 0.5 * swing,
      armR: (u) => {
        inkLine(
          [
            [0, 0],
            [u * 2.2, -u * 2.6],
          ],
          1.4,
          "#8A6A45",
          "ink",
          0,
        );
        paint(ellPts(u * 2.4, -u * 2.9, u * 0.9, u * 0.5, 12, 0.4, -0.7), {
          wash: BLUE,
          ink: PAL.ink,
          sw: 0.7,
        });
      },
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.25) brushWipe(0.5 + lt / 0.5, [PAL.teal, PAL.sky]);
  }

  // ---------- K: tidy, relaxed, iris closes on the TV ----------
  function shotK(t, lt, dur) {
    camBegin(
      kf(lt, [
        [0, 1030],
        [dur, 1000],
      ]),
      kf(lt, [
        [0, 560],
        [dur, 540],
      ]),
      kf(lt, [
        [0, 1.14],
        [dur, 1.0],
      ]),
    );
    room(0.95, t);
    tvGlow(0.7, "#FFE9B8");
    const FAV = [0, 2, 5, 7, 3, 1];
    tv(0.95, t, "#F1F5FF", (sx, sy, sw, sh) => {
      const dest = GRID(sx + sw * 0.1, sy + sh * 0.12, sw * 0.8, sh * 0.76, 6, 3),
        junkG = GRID(sx + sw * 0.04, sy + sh * 0.06, sw * 0.92, sh * 0.88, 12, 4);
      FAV.forEach((fi, i) => {
        const k = backOut(seg(lt, 0.1 + i * 0.12, 0.9 + i * 0.12)),
          a = junkG[[0, 2, 5, 7, 9, 10][i]],
          b = dest[i];
        boilSeed("ft" + i);
        tile(
          lerp(a[0], b[0], k),
          lerp(a[1], b[1], k) + 4 * Math.sin(lt * 2.4 + i),
          lerp(a[2], b[2], k),
          TILE_COL[fi % 8],
          (1 - k) * 0.3,
        );
      });
    });
    boilSeed("beanbag");
    paint(ellPts(980, GROUND - 40, 190, 90, 24, 3), {
      wash: PAL.sky,
      fill: PAL.cream,
      fillOp: 60,
      ink: PAL.ink,
      sw: 1,
    });
    const mood = emotions(lt, [
      [0, "relieved"],
      [1.2, "happy"],
    ]);
    clawd(980, GROUND - 70, U, {
      ...mood,
      view: "front",
      rot: -0.08,
      aL: 0.25 + 0.1 * Math.sin(lt * 2),
      aR: 0.35,
    });
    camEnd();
    boilSeed("tr");
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, [PAL.teal, PAL.sky]);
    const ik = seg(lt, dur - 0.85, dur - 0.02);
    if (ik > 0)
      iris(
        ...toScreen(TV.cx, TV.cy, { cx: 1000, cy: 540, zoom: 1, rot: 0 }),
        lerp(1700, 0, easeIn(ik)),
        PAL.ink,
      );
  }

  shots([
    [0, shotA],
    [2.9, shotB],
    [4.7, shotC],
    [7.0, shotD],
    [8.9, shotE],
    [12.4, shotF],
    [15.2, shotG],
    [21.3, shotI],
    [25.3, shotJ],
    [27.3, shotK],
  ]);
})();
