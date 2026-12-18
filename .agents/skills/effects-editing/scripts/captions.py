"""Turn a transcript of the FINAL edit into captions.json for the Remotion template.

usage: python captions.py transcript.json captions.json [fixes.json]
Applies Bane's usual Whisper fixes (plus optional {"wrong": "right"} extras), turns "u/za" before "AI"
into "uz", "Claude" before "uputstvo" into "Claudeu", and merges "5" + ".5" into "5.5".
Prints the words with times so effects can be anchored on them.
"""
import json, sys

FIX = {'ZI': 'AI', 'ZI,': 'AI,', 'ZEI': 'AI', 'ZEI,': 'AI,', 'Zopus': 'Opus', 'Sonet': 'Sonnet', 'izabiri': 'izaberi',
       'upustvo': 'uputstvo', 'upustvo.': 'uputstvo.', 'school.': 'Skool.', 'School.': 'Skool.', 'skup.': 'Skool.',
       'cijel': 'ceo', 'cijelo': 'celo', 'brand.': 'brend.', 'brand': 'brend', 'videe': 'videi', 'novo': 'nov',
       'Medium': 'medium', 'efekt.': 'effort.', 'Planira': 'Planiram', 'sljedeće': 'sledeće'}
if len(sys.argv) > 3: FIX.update(json.load(open(sys.argv[3], encoding='utf-8')))
ws = [w for s in json.load(open(sys.argv[1], encoding='utf-8')) for w in s['words']]
out = []
for i, w in enumerate(ws):
    t, nxt = w['w'], (ws[i + 1]['w'] if i + 1 < len(ws) else '')
    if t in ('u', 'za') and nxt.rstrip('.,') in ('ZI', 'ZEI', 'AI'): t = 'uz'
    elif t == 'Claude' and nxt.startswith(('upustvo', 'uputstvo')): t = 'Claudeu'
    else: t = FIX.get(t, t)
    if out and t.startswith('.') and out[-1]['w'][-1:].isdigit():
        out[-1]['w'] += t; out[-1]['e'] = w['e']; continue
    out.append({'w': t, 's': w['s'], 'e': w['e']})
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(' '.join(f"{w['w']}@{w['s']:.2f}" for w in out))
