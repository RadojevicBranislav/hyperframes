"""Builds remotion/src/timeline.json. All numbers are frames (30 fps) in the speech cut (edit/words.json)."""
import json, os, shutil

P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load = lambda p: json.load(open(os.path.join(P, p), encoding="utf-8"))
cuts = load("edit/cuts.json")
DUR = cuts["frames"]
shutil.copyfile(os.path.join(P, "media", "base.mp4"), os.path.join(P, "remotion", "public", "base.mp4"))

shots = []


def add(a, b, type_, whip=False, **kw):
    s = {"from": a, "to": b, "type": type_, **kw}
    if whip:
        s["whip"] = True
    shots.append(s)


def sp(a, b):
    add(a, b, "speaker")


def thumb(a, b):
    add(a, b, "thumb", pip=False)


def scene(a, b, id_, abs_cues, pip=True, whip=False):
    add(a, b, "scene", whip, id=id_, cues=[max(0, c - a) if c is not None else 0 for c in abs_cues], pip=pip)


def web(a, b, shot, url, marks, whip=False, **kw):
    j = load(f"capture/shots/{shot}.json")
    out = []
    for at, phrase in marks:
        key = next(k for k in j["rects"] if k.startswith(phrase))
        assert j["rects"][key], f"{shot}: no rects for {key}"
        out.append({"at": at - a, "rects": j["rects"][key]})
    add(a, b, "web", whip, src=f"shots/{shot}.png", url=url, cssW=j["cssWidth"], cssH=j["cssHeight"], marks=out, **kw)


def take(a, b, name, url, start=1.2, rate=1.0, whip=False):
    add(a, b, "take", whip, src=f"takes/{name}.mp4", url=url, startAt=start, rate=rate)


def clip(a, b, name, tag, start=0.0, whip=False):
    add(a, b, "clip", whip, src=f"clips/{name}.mp4", tag=tag, startAt=start)


HN = "news.ycombinator.com/item?id="
X = "x.com/karpathy/status/"

# --- hook
thumb(0, 36)
thumb(36, 101)  # covered by the match cut (matchcut.tsx)
scene(101, 297, "hook-creds", [101, 163, 233], whip=True)
scene(297, 424, "hook-2sata", [316, 359, 398], whip=True)
# --- who he is
add(424, 486, "photo", src="andrej.png", pip=False)
scene(486, 882, "bio-timeline", [488, 590, 676, 763, 9999, 9999])
clip(882, 1000, "09_tesla_autonomyday_closeup", "Tesla Autonomy Day", whip=True)
clip(1000, 1122, "11_tesla_aiday_stage_musk", "Tesla AI Day")
web(1122, 1285, "x_vibe", X + "1886192184808149383", [(1226, "vibe coding"), (1262, "forget that")], whip=True)
scene(1285, 1385, "vibe-words-code", [1289, 1333])
web(1385, 1532, "x_anthropic", X + "2056753169888334312", [(1425, "I've joined")])
sp(1532, 1716)
clip(1716, 1803, "13_lex_interview_smile", "Lex Fridman Podcast")
# --- Hacker News
sp(1803, 1888)
take(1888, 2110, "hn_front", "news.ycombinator.com", start=0.6, rate=0.95)
sp(2110, 2183)
take(2183, 2350, "hn_story", HN + "50319510", start=1.0)
scene(2350, 2503, "hn-comments", [2356, 2395, 2469], whip=True)
# --- HackerTube
clip(2503, 2590, "04_yc_closeup_talking", "Y Combinator AI Startup School")
scene(2590, 2958, "yt-clutter", [2598, 2631, 2859])
take(2958, 3079, "hackertube", "hackertube.org", start=0.7, whip=True)
scene(3079, 3497, "funnel", [3082, 3146, 3279, 3397], whip=True)
web(3497, 3576, "x_hackertube", X + "2116957135661945283", [(3510, "Weekend hack")])
sp(3576, 3640)
# --- how he built it
scene(3640, 3828, "claude-code", [3651, 3669, 3794, 3812], whip=True)
scene(3828, 3905, "claude-opus", [3854])
web(3905, 4120, "x_filter", X + "2116970707867566106", [(3935, "urls, regexes"), (4030, "dispatched to Sonnet")])
scene(4120, 4330, "opus-delegates", [4120, 4126, 4134, 4156], whip=True)
scene(4330, 4665, "split-work", [4362, 4394, 4430, 4507, 4620, 4648])
scene(4665, 4761, "weeks-hours", [4694, 4728])
web(4761, 4879, "x_tristan", X + "2119114537442189652", [(4772, "3 minutes"), (4838, "TristanTube")], whip=True)
take(4879, 4948, "tristan", "karpathy.ai/tristan-tube", start=2.0)
scene(4948, 5033, "tristan", [4948, 4948, 4948, 4960, 4994])
# --- lesson 1
scene(5033, 5113, "chapter-1", [5033, 5041], pip=False)
web(5113, 5232, "hn_prompts", HN + "50323111", [(5140, "My prompts"), (5200, "you're constraining")])
sp(5232, 5300)
web(5300, 5450, "hn_cyber", HN + "50322315", [(5400, "check recent")], whip=True)
scene(5450, 5548, "lesson1-short", [5450, 5450, 5450, 5458])
# --- lesson 2
scene(5548, 5622, "chapter-2", [5548, 5558], pip=False)
web(5622, 5783, "x_asd", X + "2105819303471976479", [(5648, "ASD-STE100"), (5720, "aerospace")])
scene(5783, 5969, "lesson2-ladder", [5783, 5783, 5852, 5880, 5919], whip=True)
# --- lesson 3
scene(5969, 6030, "chapter-3", [5969, 5990], pip=False)
scene(6030, 6303, "lesson3-first", [6032, 6219, 6239, 6281])
web(6303, 6381, "hn_eci", HN + "50322352", [(6318, "Currently I recommend")], whip=True)
web(6381, 6458, "epoch", "epoch.ai/benchmarks/eci", [(6392, "combines scores")])
scene(6458, 6540, "lesson3-eci", [6458, 6466])
sp(6540, 6625)
web(6625, 6719, "x_landwater", X + "2105909609487872075", [(6640, "Land or Water"), (6672, "Ask 16,200")])
scene(6719, 6888, "land-water", [6719, 6742, 6845], pip=False)
# --- lesson 4
scene(6888, 6975, "chapter-4", [6888, 6916], pip=False)
web(6975, 7158, "x_hackertube", X + "2116957135661945283", [(7000, "Underlying data")], whip=True)
sp(7158, 7290)
scene(7290, 7502, "lesson4-recipe", [7290, 7363, 7423, 7450])
# --- what it means + CTA
sp(7502, DUR)

assert shots[0]["from"] == 0 and shots[-1]["to"] == DUR
for a, b in zip(shots, shots[1:]):
    assert a["to"] == b["from"], (a, b)

# ---- sound effects: every file in public/sfx is peak-normalised to -3 dB, so volume 0.12 sits about 20 dB under the voice
def opt(rel):
    p = os.path.join(P, "remotion", "src", rel)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None


events = []  # (priority, frame, file, volume)


def fx(frame, name, vol, prio=1):
    events.append((prio, int(max(0, min(DUR - 2, frame))), f"sfx/{name}.wav", vol))


fx(0, "deep", 0.22, 5)
fx(31, "whoosh", 0.16, 7)
fx(101, "deep", 0.16, 7)
for c in (opt("matchcut.json") or {}).get("cuts", []):
    fx(36 + c, "shutter", 0.07, 6)
for i, s_ in enumerate(shots):
    a, t = s_["from"], s_["type"]
    id_ = s_.get("id", "")
    if a < 101:
        continue
    if s_.get("whip") and a != 101:
        fx(a - 5, "whoosh", 0.17, 4)
    elif id_.startswith("chapter-"):
        fx(a, "deep", 0.2, 5)
    elif t in ("web", "take", "clip"):
        fx(a, "whoosh", 0.09, 1)
    if t == "web":
        for m in s_["marks"]:
            fx(a + m["at"], "marker", 0.2, 3)
    if t == "scene" and not id_.startswith("chapter-"):
        for c in s_["cues"]:
            if 4 <= c < s_["to"] - a - 6:
                fx(a + c, "click", 0.085, 2)
    if id_.startswith("chapter-"):
        fx(a + s_["cues"][1], "hit", 0.075, 4)
for item in (opt("logos.json") or []):
    fx(item["at"], "pop", 0.11, 3)
fx(398, "pop2", 0.2, 5)
fx(1335, "typing", 0.1, 4)
fx(5452, "typing", 0.09, 4)
fx(3279, "ding", 0.09, 5)
fx(6785, "riser", 0.2, 5)
fx(6847, "ding", 0.1, 6)
fx(7558, "pop", 0.15, 6)
fx(7593, "click", 0.14, 6)
fx(7612, "pop2", 0.13, 6)

# at most one effect in any 5-frame window: the more important one wins (typing and riser are beds, they may overlap)
sfx, taken = [], []
for prio, f, src, vol in sorted(events, key=lambda e: (-e[0], e[1])):
    bed = "typing" in src or "riser" in src
    if not bed and any(abs(f - g) < 5 for g in taken):
        continue
    if not bed:
        taken.append(f)
    sfx.append({"at": f, "src": src, "volume": vol})
sfx.sort(key=lambda x: x["at"])
print(len(sfx), "sound effects")

timeline = {
    "duration": DUR,
    "shots": shots,
    "pieces": [round(p["out_in"] * 30) for p in cuts["pieces"]],
    "names": [{"from": 430, "to": 486, "name": "Andrej Karpati", "role": "istraživač veštačke inteligencije"}],
    "sfx": sfx,
}
json.dump(timeline, open(os.path.join(P, "remotion", "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tot = {}
for s in shots:
    tot[s["type"]] = tot.get(s["type"], 0) + s["to"] - s["from"]
print(len(shots), "shots", {k: f"{v / DUR:.0%}" for k, v in tot.items()}, "longest", max(s["to"] - s["from"] for s in shots) / 30)
