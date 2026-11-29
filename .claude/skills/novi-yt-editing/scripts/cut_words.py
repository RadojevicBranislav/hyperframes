"""Transcribe the audio of media/base.mp4 (range by range), align the corrected text (cut_list.KEEP) to the
whisper word times, write edit/words.json and edit/script_cut.md; also refresh cuts.json texts."""
import cut_common as c; c.ensure_env()
import os, sys, json, subprocess, difflib, unicodedata, numpy as np
from cut_list import KEEP
E=os.path.join(c.P,'edit'); M=os.path.join(c.P,'media')
J=json.load(open(os.path.join(E,'cuts.json'),encoding='utf-8'))
for p in J['pieces']:
    if p['text']!='(nastavak)': p['text']=KEEP[p['range']][3]
json.dump(J,open(os.path.join(E,'cuts.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
wavp=os.path.join(E,'_base16k.wav')
subprocess.run(['ffmpeg','-y','-v','error','-i',os.path.join(M,'base.mp4'),'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',wavp],check=True)
a=c.readwav(wavp)
from scipy.signal import butter,sosfilt
h=sosfilt(butter(4,100,'hp',fs=16000,output='sos'),a); n=len(h)//160
db=20*np.log10(np.sqrt((h[:n*160].reshape(n,160)**2).mean(1))+1e-9)
thr=np.percentile(db,95)-28
def norm(w): return ''.join(ch for ch in unicodedata.normalize('NFKD',w.lower().replace('đ','dj')) if ch.isalnum())
R={}
for p in J['pieces']: R.setdefault(p['range'],[]).append(p)
m=c.model(); words=[]; report=[]
for k,ps in R.items():
    s,e=ps[0]['out_in'],ps[-1]['out_out']
    pad=np.zeros(4800,np.float32)
    t=c.tx(m,np.concatenate([pad,a[int(s*16000):int(e*16000)],pad]),initial_prompt=c.PROMPT)
    hw=[(w[0],min(max(w[1]-0.3+s,s),e),min(max(w[2]-0.3+s,s),e)) for g in t for w in g['w']]
    hs=''; ht=[]
    for w,ws,we in hw:
        q=norm(w); L=len(q)
        for i in range(L): ht.append((ws+(we-ws)*i/L, ws+(we-ws)*(i+1)/L))
        hs+=q
    toks=KEEP[k][3].split(); gs=''.join(norm(x) for x in toks)
    sm=difflib.SequenceMatcher(None,gs,hs,autojunk=False)
    mp=[None]*len(gs)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='insert': continue
        for i in range(i1,i2):
            if j2>j1:
                j=j1+(i-i1)*(j2-j1)/(i2-i1); jj=j1+(i-i1+1)*(j2-j1)/(i2-i1)
                mp[i]=(ht[int(j)][0], ht[min(len(ht)-1,max(int(j),int(np.ceil(jj))-1))][1])
    report.append((k,round(sm.ratio(),2),KEEP[k][3],' '.join(w[0] for w in hw)))
    pos=0; rw=[]
    for tk in toks:
        L=len(norm(tk)); seg=[x for x in mp[pos:pos+L] if x]; pos+=L
        rw.append([tk,seg[0][0] if seg else None,seg[-1][1] if seg else None])
    for i,w in enumerate(rw):
        if w[1] is None:
            w[1]=rw[i-1][2] if i else s
            nxt=next((x[1] for x in rw[i+1:] if x[1] is not None),e); w[2]=max(w[1]+0.08,nxt)
    # snap to speech: starts never sit in silence, ends never run into it
    for w in rw:
        i,j=int(w[1]*100),min(n,int(w[2]*100))
        while i<j-3 and db[i]<thr: i+=1
        while j>i+3 and db[j-1]<thr: j-=1
        w[1],w[2]=i/100,j/100
    # first/last word of the range follow the audio envelope of the cut
    i=int(s*100)
    while i<int(e*100)-1 and db[i]<thr: i+=1
    j=min(n,int(e*100))
    while j>i+1 and db[j-1]<thr: j-=1
    if rw: rw[0][1]=i/100; rw[-1][2]=j/100
    words+= [dict(w=w[0],s=w[1],e=w[2],r=k) for w in rw]
prev=0
for i,w in enumerate(words):
    w['s']=round(max(w['s'],prev),3)
    nxt=words[i+1]['s'] if i+1<len(words) else J['duration']
    w['e']=round(max(w['e'],w['s']+0.06),3)
    if w['e']>max(nxt,w['s']+0.06): w['e']=round(max(nxt,w['s']+0.06),3)
    prev=w['e']
json.dump([dict(w=w['w'],s=w['s'],e=w['e']) for w in words],open(os.path.join(E,'words.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
# script
NAMES=dict(hook='Hook',who='Ko je on',hn='Hacker News',hackertube='HackerTube',how='Kako ga je napravio',
 l1='Lekcija 1: piši kraće',l2='Lekcija 2: jednostavan jezik i slika',l3='Lekcija 3: ne veruj tabelama',
 l4='Lekcija 4: deli recept',means='Šta to znači za tebe',cta='CTA')
BREAK={0,3,5,7,9,11,12,13,14,16,18,20,21,23,26,28,30,33,34,36,37,39,40,44,45,48,49,50,53,54,58,60,61,62,66,67,70,71,73,74,75,77,78}
md=['# Karpati: finalni tekst reza','',f"Trajanje: {J['duration']:.2f} s. Vremena su u timeline-u reza (media/base.mp4)."]
para=[]; start=0; ch=None
def flush():
    global para
    if para: md.extend(['',f'[{int(start//60):02d}:{start%60:05.2f}] '+' '.join(para)]); para=[]
for k,ps in R.items():
    cch=KEEP[k][0]
    if cch!=ch:
        flush(); ch=cch; md.extend(['',f"## {NAMES[ch]}"])
    elif k in BREAK: flush()
    if not para: start=next(w['s'] for w in words if w['r']==k)
    para.append(KEEP[k][3])
flush()
open(os.path.join(E,'script_cut.md'),'w',encoding='utf-8').write('\n'.join(md)+'\n')
json.dump(report,open(os.path.join(E,'check_align.json'),'w',encoding='utf-8'),ensure_ascii=False)
print(len(words),'words')
for r in report:
    if r[1]<0.9: print('r%02d %.2f\n   txt %s\n   asr %s'%r)
os.remove(wavp)
# each piece in cuts.json gets exactly the words spoken in it
Q={}
for w in words:
    ps=R[w['r']]; mid=(w['s']+w['e'])/2
    q=min(ps,key=lambda p:max(p['out_in']-mid,mid-p['out_out'],0)); Q.setdefault(q['n'],[]).append(w['w'])
for p in J['pieces']: p['text']=' '.join(Q.get(p['n'],[]))
json.dump(J,open(os.path.join(E,'cuts.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
