import re, json, subprocess
FPS=30
sil=[];cur=None
for l in open('work/silence.txt'):
    m=re.search(r'silence_start: ([\d.]+)',l)
    if m: cur=float(m.group(1))
    m=re.search(r'silence_end: ([\d.]+)',l)
    if m and cur is not None: sil.append((cur,float(m.group(1)))); cur=None
sil=[s for s in sil if s[1]-s[0]>=0.3]
spans=[];pos=0.0
for s,e in sil:
    if s-pos>0.15: spans.append((pos,s))
    pos=e
# drop leading/trailing silence (first span start at 0 means silence_start 0)
spans=[(a,b) for a,b in spans if b-a>0.15]
PAD=0.10
REMOVE=[(18.1,23.95),(63.3,70.9),(122.45,123.65),(192.7,196.3),(243.35,243.78),(246.7,252.2),(294.0,295.1)]
def snap(x):
    best=None
    for s_,e_ in sil:
        c=(s_+e_)/2
        if abs(c-x)<0.25 and (best is None or abs(c-x)<abs(best-x)): best=c
    return best if best is not None else x
REM=[]
for r0,r1 in REMOVE:
    q0,q1=snap(r0),snap(r1)
    if q1-q0<0.3: q0,q1=r0,r1
    REM.append((q0,q1)); print('remove',r0,r1,'->',round(q0,2),round(q1,2))
# pieces: (a,b,padA,padB)
pieces=[(a_,b_,PAD if a_>0 else 0,PAD) for a_,b_ in spans]
for q0,q1 in REM:
    nxt=[]
    for a_,b_,pa,pb in pieces:
        if b_<=q0 or a_>=q1: nxt.append((a_,b_,pa,pb)); continue
        if a_<q0: nxt.append((a_,q0,pa,0.02))
        if b_>q1: nxt.append((q1,b_,0.02,pb))
    pieces=nxt
pieces=[p for p in pieces if p[1]-p[0]>0.12]
segs=[];out=0
for a_,b_,pa,pb in pieces:
    a2=max(0,a_-pa); b2=b_+pb
    sf=round(a2*FPS); ef=round(b2*FPS)
    if segs and sf<=segs[-1]['ef']: sf=segs[-1]['ef']
    if ef<=sf: continue
    segs.append({'sf':sf,'ef':ef,'of':out}); out+=ef-sf
json.dump({'fps':FPS,'segs':segs,'frames':out},open('work/cut.json','w'))
print(len(segs),'segs',out,'frames',round(out/FPS,2),'s')
parts=[];labs=[]
for i,s in enumerate(segs):
    t0=s['sf']/FPS;t1=s['ef']/FPS;d=t1-t0
    parts.append(f"[0:v]trim=start={t0:.4f}:end={t1:.4f},setpts=PTS-STARTPTS,fps={FPS}[v{i}];")
    parts.append(f"[0:a]atrim=start={t0:.4f}:end={t1:.4f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.01,afade=t=out:st={d-0.01:.4f}:d=0.01[a{i}];")
    labs.append(f"[v{i}][a{i}]")
filt="".join(parts)+"".join(labs)+f"concat=n={len(segs)}:v=1:a=1[vc][ac];[vc]zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p[vo];[ac]highpass=f=80,afftdn=nr=12:nf=-35:tn=1,acompressor=threshold=-24dB:ratio=3:attack=10:release=150,loudnorm=I=-14:TP=-1.5:LRA=7[ao]"
open('work/cut_filter.txt','w').write(filt)
