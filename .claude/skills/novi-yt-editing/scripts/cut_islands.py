import cut_common as c; c.ensure_env()
import os,json,numpy as np
from faster_whisper.vad import get_speech_timestamps,VadOptions
a=c.readwav(os.path.join(c.P,'media','raw16k.wav'))
# envelope 10 ms, high-passed
from scipy.signal import butter,sosfilt
h=sosfilt(butter(4,100,'hp',fs=16000,output='sos'),a)
n=len(h)//160
db=20*np.log10(np.sqrt((h[:n*160].reshape(n,160)**2).mean(1))+1e-9)
np.save(os.path.join(c.P,'edit','env_db.npy'),db)
print('percentiles',np.percentile(db,[5,20,40,60,80,95,99]).round(1))
st=get_speech_timestamps(a,VadOptions(threshold=0.4,min_silence_duration_ms=250,speech_pad_ms=60))
isl=[(s['start']/16000,s['end']/16000) for s in st]
m=c.model(); out=[]
for i,(s,e) in enumerate(isl):
    r=c.tx(m,a[int(max(0,s-0.1)*16000):int((e+0.1)*16000)],initial_prompt=None)
    t=' '.join(x['t'] for x in r)
    words=[(w[0],round(w[1]+max(0,s-0.1),2),round(w[2]+max(0,s-0.1),2),w[3]) for x in r for w in x['w']]
    out.append(dict(i=i,s=round(s,2),e=round(e,2),t=t,w=words))
    print(f'#{i} {s:7.2f} {e:7.2f} [{e-s:4.1f}] {t}',flush=True)
json.dump(out,open(os.path.join(c.P,'edit','islands.json'),'w',encoding='utf-8'),ensure_ascii=False)
