"""Build the storyboard page (one HTML file, stills embedded) from effect stills every 1.5s.

usage: python build_storyboard.py WORKDIR storyboard.json OUT.html
Needs (relative to WORKDIR unless absolute, all set in storyboard.json):
  stills    folder of fx.py --still PNGs named f_<t>.png (t with 2 decimals), every `step` seconds
  words     captions.json of the edit ([{w,s,e}])
  effects   effects.json used for the stills
See templates/storyboard.example.json for every field. Run with the effects skill's python (has Pillow).
"""
import base64, html, io, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, cfg_path, OUT = sys.argv[1:4]
cfg = json.load(open(cfg_path, encoding='utf-8'))
p = lambda x: x if os.path.isabs(x) else os.path.join(W, x)
words = json.load(open(p(cfg['words']), encoding='utf-8'))
plan = json.load(open(p(cfg['effects']), encoding='utf-8'))['effects']
step, D = cfg.get('step', 1.5), cfg['duration']
DESC = cfg['desc']  # fx name -> [label, one-line description]; may also key by "fx:text" for a specific instance
esc = html.escape


def label(e):
    d = DESC.get(f"{e['fx']}:{e.get('text', '')}") or DESC.get(e['fx']) or [e['fx'], '']
    return d


def tc(t): return f'{int(t // 60)}:{t % 60:04.1f}'


def img(t):
    im = Image.open(os.path.join(p(cfg['stills']), f'f_{t:.2f}.png')).convert('RGB'); im.thumbnail((300, 534))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=72)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


times = [round(i * step, 2) for i in range(int(D / step) + 1) if i * step < D]
sections = []
for b0, b1, name, sub in cfg['beats']:
    cards = []
    for t in [x for x in times if b0 <= x < b1]:
        said = ' '.join(w['w'] for w in words if t <= w['s'] < t + step)
        fx = [e for e in plan if e['start'] <= t < e['end']]
        chip = ''.join(f'<span class="chip">{esc(label(e)[0])}</span>' for e in fx) or '<span class="chip off">čist kadar</span>'
        cards.append(f'<figure class="card"><div class="ph"><img src="{img(t)}" alt="Kadar na {tc(t)}" loading="lazy"><span class="tc">{tc(t)}</span></div>'
                     f'<figcaption><div class="chips">{chip}</div><p class="said">{esc(said) or "<i>pauza</i>"}</p></figcaption></figure>')
    sections.append(f'<section class="beat"><header class="bh"><h3>{esc(name)}</h3><span class="range">{tc(b0)} – {tc(min(b1, D))}</span>'
                    f'<span class="bsub">{esc(sub)}</span></header><div class="grid">{"".join(cards)}</div></section>')

strip = ''.join(f'<div class="blk" style="left:{e["start"] / D * 100:.2f}%;width:{(e["end"] - e["start"]) / D * 100:.2f}%" title="{esc(label(e)[0])}"><span>{i + 1}</span></div>' for i, e in enumerate(plan))
beats = ''.join(f'<div class="bt" style="left:{b0 / D * 100:.2f}%;width:{(min(b1, D) - b0) / D * 100:.2f}%"><span>{esc(n)}</span></div>' for b0, b1, n, _ in cfg['beats'])
ticks = ''.join(f'<span class="tk" style="left:{s / D * 100:.2f}%">{int(s)}s</span>' for s in range(0, int(D) + 1, 10))
rows = ''
for i, e in enumerate(plan):
    said = ' '.join(w['w'] for w in words if e['start'] - 0.05 <= w['s'] < e['end'])
    lab, desc = label(e)
    rows += (f'<tr><td class="n">{i + 1}</td><td class="mono">{tc(e["start"])}–{tc(e["end"])}</td><td><b>{esc(lab)}</b><br>'
             f'<span class="mute">{esc(desc)}</span></td><td class="q">„{esc(said)}“</td></tr>')
li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)  # list items may contain <b> / <span class="flag">
transcript = ''.join(f'<p><span class="t">{esc(t)}</span>{esc(x)}</p>' for t, x in cfg['transcript'])

tpl = open(os.path.join(HERE, '..', 'templates', 'storyboard_template.html'), encoding='utf-8').read()
rep = {'%%TITLE%%': esc(cfg['title']), '%%FILE%%': esc(cfg['file']), '%%VERSION%%': esc(cfg.get('version', 'v1')),
       '%%HEADLINE%%': cfg['headline'], '%%RAW%%': cfg['raw_len'], '%%EDIT%%': cfg['edit_len'], '%%NFRAMES%%': str(len(times)),
       '%%NRETAKES%%': str(cfg.get('retakes', 0)), '%%NFX%%': str(len(plan)), '%%SECTIONS%%': ''.join(sections), '%%STRIP%%': strip,
       '%%BEATS%%': beats, '%%TICKS%%': ticks, '%%ROWS%%': rows, '%%CUTS%%': li(cfg['cuts']), '%%NEEDS%%': li(cfg['needs']),
       '%%EXTRA%%': li(cfg['extra']), '%%TRANSCRIPT%%': transcript}
for k, v in rep.items(): tpl = tpl.replace(k, v)
open(OUT, 'w', encoding='utf-8').write(tpl)
print('ok', len(tpl) // 1024, 'KB ->', OUT)
