"""Tight cut for 1101 (2): drop false starts / repeated sentences, close pauses, write captions + joins.
Run from the project folder:  python -X utf8 -I tools/cut.py [render]"""
import json, re, subprocess, sys

FPS = 30
PRE, POST, END_HOLD = 0.08, 0.16, 0.35
INNER_MIN, INNER_KEEP, MERGE_GAP = 0.16, 0.05, 0.30

iv = json.load(open('transcript/intervals.json'))
KEEP = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 13, 14]
# c04 "Radi tako što poježu Claude Code" = false start (c05 repeats it correctly)
# c11 + c12 "Onda možeš ukloniti sve nepotrebne programe" / "I..." = repeated, c13 is the full take
END_OVERRIDE = {13: 90.40}   # c13 ends "...programe i podesiti…" and the speaker restarts "i podesiti" in c14
TEXT = {
    0: "Claude Code sada možda hakuje tvoj televizor.",
    1: "I svi pričaju o tome po Twitteru.",
    2: "Jer oni podešavaju svoje televizore kako oni žele.",
    3: "Uklanjaju nepotrebne programe.",
    5: "Radi tako što povežu Claude Code",
    6: "preko Wi-Fi mreže.",
    7: "Kažu da tako televizor radi mnogo, mnogo brže.",
    8: "Kada vidiš kako je radio pre i kako je radio posle, razlika je evidentna.",
    9: "Ostaviću prompt na Skool-u.",
    10: "Samo proveri da su računar i televizor na istoj Wi-Fi mreži.",
    13: "Onda možeš ukloniti sve nepotrebne programe",
    14: "i podesiti televizor kako tebi odgovara.",
}
DROPPED = {4: "Radi tako što poježu Claude Code (lažni početak, c05 ga ponavlja ispravno)",
           11: "Onda možeš ukloniti sve nepotrebne programe (ponovljeno, ostaje potpuna verzija)",
           12: "I… (lažni početak)"}

ev = []
for l in open('transcript/micro.txt'):
    m = re.search(r'silence_(start|end): ([\d.]+)', l)
    if m: ev.append((m.group(1), float(m.group(2))))
sil, cur = [], None
for k, t in ev:
    if k == 'start': cur = t
    elif cur is not None: sil.append((cur, t)); cur = None

pieces = []
for i in KEEP:
    a, b = iv[i]; b = END_OVERRIDE.get(i, b)
    inner = [(s, e) for s, e in sil if s > a + 0.05 and e < b - 0.05 and e - s >= INNER_MIN]
    subs, c = [], a
    for s, e in inner:
        subs.append((c, s + INNER_KEEP)); c = e - INNER_KEEP
    subs.append((c, b))
    subs = [x for j, x in enumerate(subs) if not (0 < j < len(subs) - 1 and x[1] - x[0] < 0.25)]
    for j, (sa, sb) in enumerate(subs):
        post = 0.05 if i in END_OVERRIDE else POST
        pieces.append(dict(ra=sa - (PRE if j == 0 else 0), rb=sb + (post if j == len(subs) - 1 else 0), clip=i, sa=sa, sb=sb))
merged = []
for p in pieces:
    if merged:
        q = merged[-1]
        if p['clip'] != q['last'] and (p['sa'] - q['sb'] <= MERGE_GAP or p['ra'] <= q['rb']):
            q['rb'] = p['rb']; q['sb'] = p['sb']; q['clips'].append(p['clip']); q['last'] = p['clip']; continue
    merged.append(dict(ra=p['ra'], rb=p['rb'], sa=p['sa'], sb=p['sb'], clips=[p['clip']], last=p['clip']))
merged[-1]['rb'] = min(iv[KEEP[-1]][1] + END_HOLD, 99.4)
merged[0]['ra'] = max(0, merged[0]['ra'])
fr = lambda x: round(x * FPS) / FPS
t = 0.0
for p in merged:
    p['ra'], p['rb'] = fr(p['ra']), fr(p['rb'])
    p['n0'] = round(t, 4); p['d'] = round(p['rb'] - p['ra'], 4); t += p['d']
D = round(t, 4); FRAMES = round(D * FPS)

def raw_to_new(r):
    for p in merged:
        if p['ra'] - 1e-6 <= r <= p['rb'] + 1e-6: return p['n0'] + (r - p['ra'])
    for p in merged:
        if p['ra'] > r: return p['n0']
    return D

json.dump([dict(p, text=' '.join(TEXT[c] for c in dict.fromkeys(p['clips']))) for p in merged], open('transcript/cuts.json', 'w'), ensure_ascii=False, indent=1)
with open('EDIT-cuts.md', 'w', encoding='utf8') as f:
    f.write(f"# Lista rezova — 1101 (2): {D:.1f} s (izvor 99.4 s)\n\n## Izbačeno\n\n| Izvor | Šta | Razlog |\n|---|---|---|\n")
    for c, r in DROPPED.items(): f.write(f"| {iv[c][0]:.1f}–{iv[c][1]:.1f} s | {r} | ponavljanje/lažni početak |\n")
    f.write("| ~90.4–95.7 s | „i podesiti…“ na kraju prvog pokušaja | govornik ponavlja „i podesiti“ u sledećem delu |\n")
    f.write("\nOstale pauze skraćene (razmak između fraza ~0.24 s).\n\n## Ostaje\n\n| # | Izvor (s) | Novi (s) | Tekst |\n|---|---|---|---|\n")
    for k, p in enumerate(merged):
        f.write(f"| {k+1} | {p['ra']:.2f}–{p['rb']:.2f} | {p['n0']:.2f}–{p['n0']+p['d']:.2f} | {' '.join(TEXT[c] for c in dict.fromkeys(p['clips']))} |\n")

v, a_ = [], []
for k, p in enumerate(merged):
    v.append(f"[0:v]trim=start={p['ra']}:end={p['rb']},setpts=PTS-STARTPTS[v{k}]")
    a_.append(f"[0:a]atrim=start={p['ra']}:end={p['rb']},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(p['d']-0.025,0):.3f}:d=0.025[a{k}]")
open('transcript/filter.txt', 'w').write(';\n'.join(v + a_ + [''.join(f'[v{k}][a{k}]' for k in range(len(merged))) + f"concat=n={len(merged)}:v=1:a=1[v][a]"]))

words = []
for i, tx in TEXT.items():
    a, b = iv[i]; b = END_OVERRIDE.get(i, b)
    toks = tx.split(); wts = [len(re.sub(r'[^\wšđčćžŠĐČĆŽ]', '', tk)) + 2 for tk in toks]; tot = sum(wts); r = a
    for tk, wi in zip(toks, wts):
        d = (b - a) * wi / tot
        words.append(dict(text=tk, start=round(raw_to_new(r), 3), end=round(raw_to_new(r + d), 3), clip=i)); r += d
for k, w in enumerate(words):
    nxt = words[k + 1]['start'] if k + 1 < len(words) else w['end'] + 0.4
    w['show_until'] = round(min(max(nxt, w['start'] + 0.12), w['end'] + 0.45), 3)
json.dump(words, open('transcript/captions.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
clip_new = {i: (round(raw_to_new(iv[i][0]), 3), round(raw_to_new(END_OVERRIDE.get(i, iv[i][1])), 3)) for i in KEEP}
json.dump(dict(duration=D, frames=FRAMES, joins=[round(p['n0'], 3) for p in merged[1:]], clips=clip_new), open('transcript/events.json', 'w'), indent=1)

if len(sys.argv) > 1 and sys.argv[1] == 'render':
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'source/raw.mp4', '-filter_complex_script', 'transcript/filter.txt', '-map', '[v]', '-map', '[a]', '-r', '30',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-g', '15', '-bf', '0', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', 'edit/cut.mp4'], check=True)
print(f"pieces={len(merged)} duration={D:.2f}s frames={FRAMES}")
for i, (a, b) in clip_new.items(): print(f"  c{i:02d} {a:6.2f}-{b:6.2f}  {TEXT[i][:60]}")
