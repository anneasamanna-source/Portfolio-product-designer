#!/usr/bin/env bash
# Usage: scripts/encode-videos.sh <source-dir> [n ...]
# Source clips are p1.mp4..p9.mp4. Output: public/video/transition-0N.mp4 (desktop) + transition-0N-m.mp4 (mobile).
# -g 6 puts a keyframe every 6 frames so scroll-scrubbing (seeking) is responsive. No audio track.
set -e
SRC="${1:?source dir}"; shift || true
OUT="$(dirname "$0")/../public/video"; mkdir -p "$OUT"
LIST="${@:-1 2 3 4 5 6 7 8 9}"
for n in $LIST; do
  nn=$(printf "%02d" "$n")
  ffmpeg -v error -y -i "$SRC/p$n.mp4" -an -c:v libx264 -preset slow -crf 27 -g 6 -keyint_min 6 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart "$OUT/transition-$nn.mp4"
  ffmpeg -v error -y -i "$SRC/p$n.mp4" -an -vf scale=832:-2 -c:v libx264 -preset slow -crf 29 -g 6 -keyint_min 6 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart "$OUT/transition-$nn-m.mp4"
  echo "encoded transition-$nn"
done
