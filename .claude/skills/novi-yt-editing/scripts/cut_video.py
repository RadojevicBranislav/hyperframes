"""Render media/base.mp4 (1920x1080 30 fps, x264 CRF 17, GOP 30) from cuts.json + edit/cut_audio.wav.
Frames are picked by source frame number, so video and audio share the same frame-exact timeline."""
import cut_common as c, os, sys, json, subprocess
E=os.path.join(c.P,'edit'); M=os.path.join(c.P,'media')
J=json.load(open(os.path.join(E,'cuts.json'),encoding='utf-8'))
if '--remux' in sys.argv:  # new audio only, video stream copied
    out=os.path.join(M,'base.mp4'); tmp=os.path.join(M,'_base_tmp.mp4')
    subprocess.run(['ffmpeg','-y','-v','error','-i',out,'-i',os.path.join(E,'cut_audio.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',tmp],check=True)
    os.replace(tmp,out); sys.exit(print('remuxed',out))
sel='+'.join(f"between(n\\,{p['src_in_frame']}\\,{p['src_out_frame']-1})" for p in J['pieces'])
filt=f"[0:v]select='{sel}',setpts=N/30/TB,scale=1920:1080:flags=lanczos,format=yuv420p[v]"
fs=os.path.join(E,'_vfilter.txt'); open(fs,'w').write(filt)
out=os.path.join(M,'base.mp4')
cmd=['ffmpeg','-y','-v','error','-hwaccel','cuda','-i',c.RAW,'-i',os.path.join(E,'cut_audio.wav'),
 '-/filter_complex',fs,'-map','[v]','-map','1:a','-r','30','-c:v','libx264','-preset','medium','-crf','17',
 '-g','30','-keyint_min','30','-sc_threshold','0','-pix_fmt','yuv420p','-profile:v','high',
 '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv','-threads','10',
 '-frames:v',str(J['frames']),'-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',out]
subprocess.run(cmd,check=True,creationflags=0x08000000|0x00004000)
os.remove(fs); print('done',out)
