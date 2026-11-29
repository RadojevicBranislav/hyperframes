"""Shared helpers. Re-launches itself in the whisperx env (hidden) when needed."""
import os,sys,subprocess,wave,json
ENV=r'C:\Users\Bane-PC\Documents\Editing\whisperx-env'; PY=os.path.join(ENV,'Scripts','python.exe')
NW=0x08000000
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# raw recording: env RAW, or one line in <project>/edit/source.txt
RAW=os.environ.get('RAW') or (open(os.path.join(P,'edit','source.txt'),encoding='utf-8').read().strip() if os.path.exists(os.path.join(P,'edit','source.txt')) else '')
PROMPT='Andrej Karpati, OpenAI, Tesla, vibe coding, Anthropic, Claude Code, Opus, Sonnet, Hacker News, HackerTube, prompt, benchmark, Epoch ECI, TristanTube.'
if sys.platform=='win32':
    _init=subprocess.Popen.__init__
    def _hidden(self,*a,**kw):
        kw['creationflags']=kw.get('creationflags',0)|NW; _init(self,*a,**kw)
    subprocess.Popen.__init__=_hidden
def ensure_env():
    if os.path.normcase(sys.executable)!=os.path.normcase(PY):
        env=dict(os.environ,PYTHONUTF8='1'); env['PATH']=os.path.join(ENV,'Lib','site-packages','torch','lib')+os.pathsep+env['PATH']
        r=subprocess.run([PY,os.path.abspath(sys.argv[0])]+sys.argv[1:],env=env,capture_output=True); sys.stdout.buffer.write(r.stdout); sys.stderr.buffer.write(r.stderr[-4000:]); sys.exit(r.returncode)
    sys.stdout.reconfigure(encoding='utf-8')
def readwav(path):
    import numpy as np
    w=wave.open(path,'rb'); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
    return a
def model():
    from faster_whisper import WhisperModel
    return WhisperModel('large-v3',device='cuda',compute_type='int8_float16')
def tx(m,a,**kw):
    o=dict(language='sr',beam_size=5,word_timestamps=True,condition_on_previous_text=False,vad_filter=False)
    o.update(kw)
    segs,_=m.transcribe(a,**o)
    return [dict(s=s.start,e=s.end,t=s.text.strip(),nsp=s.no_speech_prob,w=[(w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)) for w in s.words]) for s in segs]
