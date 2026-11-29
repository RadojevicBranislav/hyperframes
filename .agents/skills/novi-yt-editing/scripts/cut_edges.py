"""Every cut point against the raw envelope: level at each in/out, and the loud audio just outside it."""
import os, json, numpy as np
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
db=np.load(os.path.join(P,'edit','env_db.npy'))
J=json.load(open(os.path.join(P,'edit','cuts.json'),encoding='utf-8'))
for p in J['pieces']:
    a,b=int(round(p['src_in']*100)),int(round(p['src_out']*100))
    hi=db[a:a+2].max(); ho=db[b-2:b].max()
    pre=db[a-8:a].max(); post=db[b:b+8].max()
    if hi>-45 or ho>-45 or pre>-40 or post>-40:
        print(f"piece {p['n']:2d} r{p['range']:02d} {p['src_in']:.2f}-{p['src_out']:.2f}  at-in {hi:.0f} before {pre:.0f} | at-out {ho:.0f} after {post:.0f}")
print('checked',len(J['pieces']))
