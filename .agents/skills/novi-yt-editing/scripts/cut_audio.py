"""Assemble cut audio sample-exactly from cuts.json (1600 samples per video frame at 48 kHz), then process + two-pass loudnorm.
Output: edit/cut_audio.wav (48 kHz stereo) and media/cut16k.wav (for checks)."""
import cut_common as c; c.ensure_env()
import os, json, subprocess, wave, re, numpy as np
E=os.path.join(c.P,'edit'); M=os.path.join(c.P,'media')
J=json.load(open(os.path.join(E,'cuts.json'),encoding='utf-8'))
raw=os.path.join(E,'_raw48.f32')
if not os.path.exists(raw):
    subprocess.run(['ffmpeg','-y','-v','error','-i',c.RAW,'-vn','-ac','2','-ar','48000','-f','f32le',raw],check=True)
a=np.memmap(raw,dtype=np.float32,mode='r').reshape(-1,2)
fi=int(0.008*48000); fo=int(0.012*48000); parts=[]
for p in J['pieces']:
    x=np.array(a[p['src_in_frame']*1600:p['src_out_frame']*1600])
    x[:fi]*=np.linspace(0,1,fi)[:,None]; x[-fo:]*=np.linspace(1,0,fo)[:,None]; parts.append(x)
y=np.concatenate(parts); assert len(y)==J['frames']*1600
tmp=os.path.join(E,'_cut_dry.f32'); y.tofile(tmp)
IN=['-f','f32le','-ar','48000','-ac','2','-i',tmp]
# make-up gain first so the compressor sees a normal speech level
pk=float(np.percentile(np.abs(y),99.9)); gain=20*np.log10(0.35/pk)
pre=(f'highpass=f=80,afftdn=nr=10:nf=-70,volume={gain:.2f}dB,'
     'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:knee=4,alimiter=limit=0.24:attack=5:release=50:level=disabled')
mid=os.path.join(E,'_cut_mid.wav')
subprocess.run(['ffmpeg','-y','-v','error',*IN,'-af',pre,'-c:a','pcm_f32le',mid],check=True)
# the filters (afftdn, alimiter lookahead) delay the signal: measure it against the dry cut and trim it off
from scipy.signal import correlate
d=subprocess.run(['ffmpeg','-v','error','-i',mid,'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
d=np.frombuffer(d,np.float32)[:48000*60].astype(np.float64); r0=y[:len(d),0].astype(np.float64)+y[:len(d),1]
D=int(np.argmax(np.abs(correlate(d,r0,mode='full',method='fft'))))-(len(d)-1); assert 0<=D<4800, D
print('filter delay',D,'samples')
ln='loudnorm=I=-14:TP=-1.5:LRA=7'
r=subprocess.run(['ffmpeg','-hide_banner','-i',mid,'-af',ln+':print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
m=json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}')+1]); print('pass1',m,'gain',round(gain,2))
f=(f"{ln}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}"
   f":offset={m['target_offset']}:linear=true:print_format=summary,aresample=48000,atrim=start_sample={D},asetpts=PTS-STARTPTS,apad,atrim=end_sample={J['frames']*1600}")
r=subprocess.run(['ffmpeg','-y','-hide_banner','-i',mid,'-af',f,'-ar','48000','-c:a','pcm_s24le',os.path.join(E,'cut_audio.wav')],capture_output=True,text=True,check=True)
print(r.stderr[-700:])
subprocess.run(['ffmpeg','-y','-v','error','-i',os.path.join(E,'cut_audio.wav'),'-ac','1','-ar','16000','-c:a','pcm_s16le',os.path.join(M,'cut16k.wav')],check=True)
os.remove(tmp); os.remove(mid)
