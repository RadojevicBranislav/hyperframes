"""KEEP ranges -> frame-accurate pieces (edit/cuts.json) using the 10 ms audio envelope."""
import cut_common as c, os, json, numpy as np, math
from cut_list import KEEP, REMOVED
db=np.load(os.path.join(c.P,'edit','env_db.npy'))
CORE,EDGE=-48,-61
MERGE=0.22; HEAD,TAIL=0.035,0.055; FPS=30
pieces=[]
for k,(ch,a,b,text) in enumerate(KEEP):
    i0,i1=int(round(a*100)),int(round(b*100)); v=db[i0:i1]>CORE
    r=[];i=0
    while i<len(v):
        if v[i]:
            j=i
            while j<len(v) and v[j]: j+=1
            r.append([i0+i,i0+j]); i=j
        else: i+=1
    m=[]
    for s,e in r:
        if m and s-m[-1][1]<(0.8 if ch=='cta' else MERGE)*100: m[-1][1]=e
        else: m.append([s,e])
    good=[]
    for s,e in m:
        peak=db[s:e].max(); dur=(e-s)/100
        if dur<0.07 or (peak<-37 and dur<0.40):
            print(f'  drop blip/breath {s/100:.2f}-{e/100:.2f} peak {peak:.0f} (range {k})'); continue
        good.append([s,e])
    if not good: raise SystemExit(f'empty range {a} {b}')
    sub=[]
    for s,e in good:
        s0=s
        while s0>i0 and s-s0<16 and (db[max(i0,s0-4):s0]>EDGE).any(): s0-=1
        e0=e
        while e0<i1 and e0-e<20 and (db[e0:min(i1,e0+4)]>EDGE).any(): e0+=1
        if s0==i0 and db[s0]>CORE: print(f'  WARN range {k} head touches boundary {a}')
        if e0==i1 and db[e0-1]>CORE: print(f'  WARN range {k} tail touches boundary {b}')
        # the closing call to action keeps its natural breathing: pause before it, between its two sentences and after the goodbye
        last=k==len(KEEP)-1
        head=0.28 if ch=='cta' else HEAD; tail=(1.1 if last else 0.22) if ch=='cta' else TAIL
        sf=math.floor((s0/100-head)*FPS); ef=math.ceil((e0/100+tail)*FPS)
        if sub and sf-sub[-1][1]<3: sub[-1][1]=ef
        else: sub.append([sf,ef])
    for sf,ef in sub: pieces.append(dict(k=k,ch=ch,sf=sf,ef=ef,text=text))
out=0;prev_end=0;J=[]
for i,p in enumerate(pieces):
    sf=max(p['sf'],prev_end); ef=p['ef']; prev_end=ef; n=ef-sf
    first=i==0 or pieces[i-1]['k']!=p['k']
    J.append(dict(n=i,chapter=p['ch'],range=p['k'],src_in=round(sf/FPS,4),src_out=round(ef/FPS,4),
        out_in=round(out/FPS,4),out_out=round((out+n)/FPS,4),src_in_frame=sf,src_out_frame=ef,text=p['text'] if first else '(nastavak)'))
    out+=n
rem=[dict(src_in=a,src_out=b,why=w) for (a,b),w in REMOVED]
json.dump(dict(fps=FPS,frames=out,duration=round(out/FPS,3),pieces=J,removed=rem,
    removed_note='Besides the listed items, only silence/breaths between phrases were trimmed for tight pacing.'),
    open(os.path.join(c.P,'edit','cuts.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(J),'pieces',out,'frames',round(out/FPS,2),'s')
