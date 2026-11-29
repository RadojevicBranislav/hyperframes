"""Word-check the cut: (1) full transcription of the cut audio, (2) each KEEP range of the cut on its own,
(3) silences longer than 0.25 s. Usage: cut_check.py [audio16k.wav]"""
import cut_common as c; c.ensure_env()
import os, sys, json, numpy as np
a=c.readwav(sys.argv[1] if len(sys.argv)>1 else os.path.join(c.P,'media','cut16k.wav'))
J=json.load(open(os.path.join(c.P,'edit','cuts.json'),encoding='utf-8'))
assert abs(len(a)/16000-J['duration'])<0.05, f"audio {len(a)/16000} != cuts {J['duration']}"
m=c.model()
print('=== FULL (no VAD)')
full=c.tx(m,a,initial_prompt=c.PROMPT)
for s in full: print(f"{s['s']:7.2f} {s['e']:7.2f} {s['t']}",flush=True)
json.dump(full,open(os.path.join(c.P,'edit','check_full.json'),'w',encoding='utf-8'),ensure_ascii=False)
print('=== PER RANGE')
R={}
for p in J['pieces']:
    r=R.setdefault(p['range'],[p['out_in'],p['out_out']]); r[1]=p['out_out']
per={}
for k,(s,e) in R.items():
    x=np.concatenate([np.zeros(4800,np.float32),a[int(s*16000):int(e*16000)],np.zeros(4800,np.float32)])
    t=c.tx(m,x); txt=' '.join(g['t'] for g in t); per[k]=txt
    print(f'r{k:02d} {s:7.2f}-{e:7.2f} {txt}',flush=True)
from scipy.signal import butter,sosfilt
h=sosfilt(butter(4,100,'hp',fs=16000,output='sos'),a); n=len(h)//160
db=20*np.log10(np.sqrt((h[:n*160].reshape(n,160)**2).mean(1))+1e-9)
thr=np.percentile(db,95)-30
print('=== SILENCES >0.24 s, thr',thr.round(1))
i=0
while i<n:
    if db[i]<thr:
        j=i
        while j<n and db[j]<thr: j+=1
        if j-i>24: print(f'{i/100:.2f}-{j/100:.2f} ({(j-i)/100:.2f})')
        i=j
    else: i+=1
