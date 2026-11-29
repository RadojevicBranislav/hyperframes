import cut_common as c; c.ensure_env()
import os,sys
a=c.readwav(os.path.join(c.P,'media','raw16k.wav'))
m=c.model()
for r in sys.argv[1:]:
    s,e=map(float,r.split(':')); x=a[int(s*16000):int(e*16000)]
    for label,kw in (('plain',{}),('prompt',{'initial_prompt':c.PROMPT})):
        t=c.tx(m,x,**kw)
        print(f'{s}-{e} {label}: '+' '.join(f'{w[0]}[{w[1]+s:.2f}-{w[2]+s:.2f}]' for g in t for w in g['w']),flush=True)
