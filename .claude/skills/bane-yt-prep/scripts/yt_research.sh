#!/usr/bin/env bash
# Usage: yt_research.sh "<search query>" <out_dir> [id1 id2 ...]
# No ids: lists the top 12 results (id, views, duration, title).
# With ids: downloads English auto-subs + thumbnails, then cleans subs to .txt.
set -e
Q="$1"; OUT="$2"; shift 2; mkdir -p "$OUT"
if [ $# -eq 0 ]; then
  yt-dlp --flat-playlist --print "%(id)s | %(view_count)s | %(duration_string)s | %(title)s" "ytsearch12:$Q"
  exit 0
fi
for id in "$@"; do
  yt-dlp --skip-download --write-auto-subs --write-subs --sub-langs "en.*" --sub-format srt/vtt \
         --write-thumbnail --convert-thumbnails jpg -o "$OUT/%(id)s.%(ext)s" "https://youtu.be/$id" || true
done
python -I "$(dirname "$0")/clean_subs.py" "$OUT"
