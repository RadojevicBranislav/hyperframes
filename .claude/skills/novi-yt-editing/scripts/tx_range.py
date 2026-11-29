import os,sys,wave,subprocess
ENV=r'C:\Users\Bane-PC\Documents\Editing\whisperx-env'; PY=os.path.join(ENV,'Scripts','python.exe')
if os.path.normcase(sys.executable)!=os.path.normcase(PY):
    env=dict(os.environ,PYTHONUTF8='1'); env['PATH']=os.path.join(ENV,'Lib','site-packages','torch','lib')+os.pathsep+env['PATH']
    r=subprocess.run([PY,os.path.abspath(__file__)]+sys.argv[1:],env=env,creationflags=0x08000000,stdout=subprocess.PIPE,stderr=subprocess.STDOUT); sys.stdout.buffer.write(r.stdout); sys.exit(r.returncode)
import numpy as np
from faster_whisper import WhisperModel
w=wave.open(sys.argv[1],'rb'); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m=WhisperModel('large-v3',device='cuda',compute_type='int8_float16')
for r in sys.argv[2:]:
    s,e=map(float,r.split('-')); seg=a[int(s*sr):int(e*sr)]
    seg=seg/max(1e-3,np.abs(seg).max())*0.9
    segs,_=m.transcribe(seg,language='sr',beam_size=5,word_timestamps=True,condition_on_previous_text=False,vad_filter=False)
    print('##',r,' '.join(f"{x.word.strip()}[{x.start+s:.2f}-{x.end+s:.2f}]" for g in segs for x in g.words),flush=True)
