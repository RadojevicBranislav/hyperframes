"""Bake speech loudness + keyframe-friendly video, and build the music bed. Run from the project folder."""
import json, re, shutil, subprocess

MUSIC = r'C:\Users\Bane-PC\Downloads\BIA - WE ON GO (Official Audio).mp3'
D = json.load(open('remotion/src/events.json'))['duration']

def run(*a):
    return subprocess.run(a, capture_output=True, text=True)

# 1) speaker: gentle compression + loudness normalisation, dense keyframes for Studio scrubbing
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'edit/cut_effects.mp4', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-g', '15', '-bf', '0', '-pix_fmt', 'yuv420p',
                '-af', 'acompressor=threshold=-26dB:ratio=3:attack=5:release=90,loudnorm=I=-16:TP=-1.5:LRA=9', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', 'edit/speaker-final.mp4'], check=True)
r = run('ffmpeg', '-hide_banner', '-i', 'edit/speaker-final.mp4', '-af', 'loudnorm=I=-16:print_format=summary', '-f', 'null', '-')
spk = float(re.search(r'Input Integrated:\s+(-?[\d.]+)', r.stderr).group(1)); tp = re.search(r'Input True Peak:\s+(-?[\d.]+)', r.stderr).group(1)
print('speaker LUFS', spk, 'TP', tp)

# 2) music bed: carve the voice band, fade in/out, level 14 dB under the speech
eq = 'highpass=f=35,equalizer=f=1200:t=q:w=0.7:g=-8,equalizer=f=3000:t=q:w=0.9:g=-5,'
fade = f'afade=t=in:st=0:d=0.6,afade=t=out:st={D-1.8:.2f}:d=1.8'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-t', f'{D:.3f}', '-i', MUSIC, '-af', eq + fade, '-ar', '48000', 'edit/music-eq.wav'], check=True)
r = run('ffmpeg', '-hide_banner', '-i', 'edit/music-eq.wav', '-af', 'loudnorm=I=-16:print_format=summary', '-f', 'null', '-')
m = float(re.search(r'Input Integrated:\s+(-?[\d.]+)', r.stderr).group(1))
gain = (spk - 14) - m
print('music LUFS', m, 'gain dB', round(gain, 1))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'edit/music-eq.wav', '-af', f'volume={gain:.2f}dB', 'remotion/public/audio/music-bed.wav'], check=True)
shutil.copy('edit/speaker-final.mp4', 'remotion/public/media/speaker.mp4')
print('done')
