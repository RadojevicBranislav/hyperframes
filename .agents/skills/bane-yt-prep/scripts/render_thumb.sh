#!/usr/bin/env bash
# Usage: render_thumb.sh <src_dir> <variant...>   e.g. render_thumb.sh thumbnail/src A B D
# Renders <src_dir>/<V>.html to <src_dir>/../<V>.png (1920x1080) and a 1280x720 copy.
set -e
SRC="$(cd "$1" && pwd -W)"; shift
BR="/c/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe"
for V in "$@"; do
  OUT="$SRC/../$V.png"
  "$BR" --headless=new --disable-gpu --hide-scrollbars --window-size=1920,1080 \
        --allow-file-access-from-files --screenshot="$OUT" "file:///$SRC/$V.html" >/dev/null 2>&1
  ffmpeg -loglevel error -y -i "$OUT" -vf scale=1280:720 "$SRC/../${V}_1280x720.png"
  echo "$V -> $OUT"
done
