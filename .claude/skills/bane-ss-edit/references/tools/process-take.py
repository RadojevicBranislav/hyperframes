import json, subprocess, sys, re, os
name, dur = sys.argv[1], float(sys.argv[2])
cap = os.path.join('..', 'capture')
meta = json.load(open(os.path.join(cap, name + '.json'), encoding='utf8'))
src = meta['outputPath']
sh = meta['source']['h']; sw = meta['source']['w']
H = meta.get('h', 608); Wc = meta.get('w', 1080)
crop_y = sh - H
# find the first bright (flash) frame in the first 6 s
r = subprocess.run(['ffmpeg','-v','error','-i',src,'-t','6','-vf',f'crop={Wc}:{H}:0:{crop_y},signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-','-an','-f','null','-'],capture_output=True,text=True)
pts = None; frames = []
for line in r.stdout.splitlines():
    m = re.match(r'frame:(\d+)\s+pts:(\d+)\s+pts_time:([\d.]+)', line)
    if m: pts = float(m.group(3))
    m = re.search(r'YAVG=([\d.]+)', line)
    if m and pts is not None: frames.append((pts, float(m.group(1))))
base = sorted(y for _, y in frames[:15])[7]
flash = [t for t, y in frames if abs(y - base) > 25]
print('base Y', base, 'flash frames', flash[:4])
t_start = flash[0]
# flash lasts 150 ms; t0 is the end of the flash
t0 = t_start + 0.15
print('t0', t0, 'crop_y', crop_y)
out = os.path.join(cap, name.replace('take-', '') + '-top.mp4')
subprocess.run(['ffmpeg','-y','-v','error','-ss',f'{t0:.3f}','-i',src,'-t',f'{dur}','-vf',(f'crop={Wc}:{H}:0:{crop_y},fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,format=yuv420p' if Wc<1080 else f'crop={Wc}:{H}:0:{crop_y},fps=30,format=yuv420p'),'-an','-c:v','libx264','-crf','14','-preset','medium',out],check=True)
print(out)
