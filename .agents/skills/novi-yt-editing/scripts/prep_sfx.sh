#!/bin/sh
# Prepare effects from Bane's library, peak -3 dB, low-passed. usage: sh prep_sfx.sh <project>/remotion/public/sfx
set -e; OUT="$1"; L="${SFX_LIB:-D:/sorted/sorted/sfx}"; mkdir -p "$OUT"
mk(){ g=$(ffmpeg -hide_banner -i "$2" -af "$3,volumedetect" -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p'); ffmpeg -v error -y -i "$2" -af "$3,volume=$(python -c "print(-3-($g))")dB" -ar 48000 -c:a pcm_s16le "$OUT/$1"; echo "$1"; }
t="silenceremove=start_periods=1:start_threshold=-45dB"
mk whoosh.wav "$L/01 - Whooshes/Whoosh 1 - Slow, Thick.wav" "$t,lowpass=f=7000,afade=t=out:st=0.7:d=0.3,atrim=0:1.0"
mk pop.wav "$L/Pop_Clap.wav" "$t,lowpass=f=6500,atrim=0:0.4"
mk pop2.wav "$L/cork-85200.mp3" "$t,lowpass=f=6000,atrim=0:0.4"
mk click.wav "$L/05 - Mouse Clicks/Mouse Clicks.wav" "$t,lowpass=f=6500,atrim=0:0.18,afade=t=out:st=0.12:d=0.06"
mk shutter.wav "$L/03 - Camera Shutters/Cam shutter 1.wav" "$t,lowpass=f=7000,atrim=0:0.12,afade=t=out:st=0.08:d=0.04"
mk typing.wav "$L/04 - Keyboards/Keyboard Typing 1.wav" "$t,lowpass=f=6500,atrim=0:2.4,afade=t=out:st=2.1:d=0.3"
mk marker.wav "$L/Resaltador highlighter Sound Effect.mp3" "$t,lowpass=f=6500,atrim=0:0.6,afade=t=out:st=0.4:d=0.2"
mk riser.wav "$L/02 - Risers/Riser 1.wav" "$t,lowpass=f=6000,atrim=0:2.0,afade=t=in:d=0.4,afade=t=out:st=1.85:d=0.15"
mk hit.wav "$L/03 Muffled Piano Hit C.wav" "$t,atrim=0:1.8,afade=t=out:st=1.2:d=0.6"
mk ding.wav "$L/Correct Answer sound effect.mp3" "$t,lowpass=f=6500,atrim=0:1.2,afade=t=out:st=0.8:d=0.4"
mk deep.wav "$L/Transition Sound/Deep Whoosh Sound Effect By Arijit Shorts.mp3" "$t,lowpass=f=6000,atrim=0:1.2,afade=t=out:st=0.8:d=0.4"
