import json, os, re
root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
cut = json.load(open(os.path.join(root, "capture", "cut.json")))
big = json.load(open(os.path.join(root, "transcript", "bursts_large.json"), encoding="utf-8"))
# corrected text per kept burst (Whisper large-v3 + medium cross-check; uncertain ones are flagged in EDIT.md)
TXT = {
  1: "Šta se desi kada tražiš od ChatGPT-a da tvoj tekst zvuči ljudski i da prođe AI proveru?",
  2: "Probao sam ovo i provera je pokazala 0% AI.",
  3: "Prvo otvori ChatGPT.",
  5: "Ukucaj: idi na Wikipediju, pronađi stranicu o znacima AI pisanja i navedi svaki obrazac po kome se takav tekst prepoznaje.",
  6: "ChatGPT će navesti stvari kao što su duge crtice, dužina rečenice i neki klišei.",
  9: "Zatim ostani u razgovoru i napiši:",
  10: "Pretvori to u stroga pravila pisanja kojih treba da se držiš. Daj mi stalno uputstvo",
  11: "da sve što pišeš zvuči kao da je napisao čovek i da prođe AI proveru.",
  12: "Ok, znači kopiraj ovo uputstvo.",
  13: "Idi u Personalizaciju, pa traži Custom Instructions i tu nalepi ovo što si dobio.",
  15: "Znači, ChatGPT će onda u buduće koristiti ova pravila",
  16: "I tekst koji budeš dobio će pokazivati 0% AI.",
  17: "Ako želiš sve promptove, imaš sve kod nas na Skoolu.",
}
words = []
rows = cut["rows"]
def map_start(t):
    for r in rows:
        if r["src_in"] <= t < r["src_out"]: return r["out_in"] + (t - r["src_in"])
    nxt = [r for r in rows if r["src_in"] >= t]
    return nxt[0]["out_in"] if nxt else rows[-1]["out_out"]
def map_end(t):
    for r in rows:
        if r["src_in"] < t <= r["src_out"]: return r["out_in"] + (t - r["src_in"])
    prv = [r for r in rows if r["src_out"] <= t]
    return prv[-1]["out_out"] if prv else rows[0]["out_in"]
for i, txt in TXT.items():
    ws = [w for w in big[i]["words"] if w["e"] > w["s"]]
    s0 = map_start(ws[0]["s"]); e0 = map_end(ws[-1]["e"])
    toks = txt.split()
    wt = [max(2, len(re.sub(r"[^\wčćšžđČĆŠŽĐ%]", "", t))) for t in toks]
    tot = sum(wt); t = s0
    for tok, w in zip(toks, wt):
        d = (e0 - s0) * w / tot
        words.append({"b": i, "t": tok.strip(".,!?"), "s": round(t, 3), "e": round(t + d, 3)})
        t += d
words.sort(key=lambda w: w["s"])
lines = ["export type Cap = { t: string; s: number; e: number };", "export const TOTAL_FRAMES = %d;" % cut["total_frames"], "export const WORDS: Cap[] = ["]
for w in words:
    lines.append('  { t: %s, s: %.3f, e: %.3f },' % (json.dumps(w["t"], ensure_ascii=False), w["s"], w["e"]))
lines.append("];")
os.makedirs(os.path.join(root, "remotion", "src"), exist_ok=True)
open(os.path.join(root, "remotion", "src", "words.ts"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
json.dump(words, open(os.path.join(root, "capture", "words_out.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("words", len(words), "total", cut["total_frames"], cut["total_frames"]/30)
