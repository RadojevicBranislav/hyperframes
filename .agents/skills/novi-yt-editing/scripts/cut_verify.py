"""A/V sync + stream checks of media/base.mp4: at several pieces compare (a) video frame against the raw source
frame given by cuts.json (best match within +-4 frames) and (b) audio lag against the raw audio by cross-correlation."""
import cut_common as c; c.ensure_env()
import os, json, subprocess, numpy as np
from scipy.signal import correlate
E=os.path.join(c.P,'edit'); B=os.path.join(c.P,'media','base.mp4')
J=json.load(open(os.path.join(E,'cuts.json'),encoding='utf-8')); P=J['pieces']
def run(cmd): return subprocess.run(cmd,capture_output=True,check=True).stdout
def frames(path,start,n):
    out=run(['ffmpeg','-v','error','-ss',f'{max(0,start/30-0.001):.4f}','-i',path,'-frames:v',str(n),'-vf','scale=480:270,format=gray','-f','rawvideo','-'])
    return np.frombuffer(out,np.uint8).reshape(-1,270,480).astype(np.float32)
def audio(path,t,d):
    out=run(['ffmpeg','-v','error','-i',path,'-ss',f'{t:.5f}','-t',f'{d:.5f}','-vn','-ac','1','-ar','48000','-f','f32le','-'])
    return np.frombuffer(out,np.float32)
idx=[int(i) for i in np.linspace(0,len(P)-1,9)]
for i in idx:
    p=P[i]; n=p['src_out_frame']-p['src_in_frame']; off=n//2
    of=int(round(p['out_in']*30))+off; sf=p['src_in_frame']+off
    o=frames(B,of,1)[0]; r=frames(c.RAW,sf-4,9)
    err=[float(np.abs(x-o).mean()) for x in r]; best=int(np.argmin(err))-4
    d=min(1.0,p['out_out']-p['out_in'])
    x=audio(B,p['out_in'],d); y=audio(c.RAW,p['src_in'],d); L=min(len(x),len(y)); x,y=x[:L],y[:L]
    cc=correlate(x,y,mode='full',method='fft'); lag=(int(np.argmax(np.abs(cc)))-(L-1))/48
    print(f"piece {i:2d} out {of/30:7.2f}s src {sf/30:7.2f}s  video frame offset {best:+d} (err {min(err):.2f}, neighbours {sorted(err)[1]:.2f})  audio lag {lag:+.1f} ms")
print(run(['ffprobe','-v','error','-show_entries','format=duration,bit_rate:stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,nb_frames,duration,sample_rate,channels','-of','default=nw=1',B]).decode())
k=run(['ffprobe','-v','error','-select_streams','v:0','-skip_frame','nokey','-show_entries','frame=pts_time','-of','csv=p=0',B]).decode().split()
k=[float(v.strip(',')) for v in k]; print('keyframes',len(k),'max gap',round(max(np.diff(k)),3))
r=subprocess.run(['ffmpeg','-hide_banner','-i',B,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True)
print(r.stderr[r.stderr.rindex('Summary:'):])
print('expected frames',J['frames'])
