#!/usr/bin/env bash
# Bakes the blur of the real-life shots (travelling/film/broll.js): they come
# into focus and go out of it again. For each one sheet, <name>-soft.webp:
# three steps of blur side by side, the top row of the picture it begins with,
# the bottom row of the one it ends with. Run it again when a shot or its
# `lasts` changes.
#
#   bash scripts/broll-soft.sh          (from website/)
set -euo pipefail
cd "$(dirname "$0")/../public/videos"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

sheet() { # name first last width height
  local w=$4 h=$5
  ffmpeg -v error -y -i "$2" -i "$3" -filter_complex "
    [0]scale=$w:$h:flags=lanczos,setsar=1,format=gbrp,split=3[a][b][c];
    [1]scale=$w:$h:flags=lanczos,setsar=1,format=gbrp,split=3[d][e][f];
    [a]gblur=sigma=2.4:steps=3[a1];[b]gblur=sigma=6.4:steps=3[b1];[c]gblur=sigma=15:steps=3[c1];
    [d]gblur=sigma=2.4:steps=3[d1];[e]gblur=sigma=6.4:steps=3[e1];[f]gblur=sigma=15:steps=3[f1];
    [a1][b1][c1]hstack=3[top];[d1][e1][f1]hstack=3[low];[top][low]vstack" \
    -frames:v 1 -c:v libwebp -quality 90 "broll/$1-soft.webp"
}
clip() { # name first last width height
  ffmpeg -v error -y -ss "$2" -i "broll/$1.mp4" -frames:v 1 "$tmp/a.png"
  ffmpeg -v error -y -ss "$3" -i "broll/$1.mp4" -frames:v 1 "$tmp/b.png"
  sheet "$1" "$tmp/a.png" "$tmp/b.png" "$4" "$5"
}
still() { sheet "$1" "session/$2.webp" "session/$2.webp" 284 160; }

clip glasses 0 2.6 160 284
clip setup 0 5.7 304 160
clip sees 0 2.2 248 160
still films p003
still plans p013
still asks p034
still meets p126
still ward p017
