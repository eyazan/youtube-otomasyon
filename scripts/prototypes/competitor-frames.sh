#!/bin/bash
# For each id in media-gen/competitors/ids.txt: download a <=720p copy (yt-dlp), save a contact sheet of frames at
# fixed times, the English auto-captions (to tell voiceover from music-only), and audio loudness. Falls back to
# YouTube's three auto-thumbnails when the download is refused. Media stays on this prototype branch.
set -u
D=media-gen/competitors; mkdir -p "$D/sheets" "$D/subs" "$D/thumbs"
while read -r id; do
  [ -z "$id" ] && continue
  tmp=$(mktemp -d)
  if yt-dlp -q --no-warnings -f "bv*[height<=720]+ba/b[height<=720]/b" --merge-output-format mp4 -o "$tmp/v.mp4" "https://www.youtube.com/shorts/$id" 2>"$tmp/err"; then
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$tmp/v.mp4")
    args=(); n=0
    for t in 0 0.5 1 2 3 5 8 12 18 25; do
      awk "BEGIN{exit !($t < $dur)}" || continue
      ffmpeg -v error -y -ss $t -i "$tmp/v.mp4" -frames:v 1 -vf "scale=240:-2,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${t}s':fontsize=22:fontcolor=yellow:box=1:boxcolor=black:x=6:y=6" "$tmp/f$n.jpg" && args+=(-i "$tmp/f$n.jpg") && n=$((n+1))
    done
    ffmpeg -v error -y "${args[@]}" -filter_complex "hstack=$n" "$D/sheets/$id.jpg"
    loud=$(ffmpeg -i "$tmp/v.mp4" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | tr -s ' ')
    echo "$id duration=$dur loudness=$loud" >> "$D/media.txt"
    yt-dlp -q --no-warnings --skip-download --write-auto-subs --sub-langs "en.*" --sub-format vtt -o "$D/subs/$id" "https://www.youtube.com/shorts/$id" 2>/dev/null || true
  else
    echo "$id download refused: $(head -c 160 "$tmp/err" | tr '\n' ' ')" >> "$D/media.txt"
    for k in hq1 hq2 hq3 hqdefault; do curl -sf -o "$D/thumbs/$id-$k.jpg" "https://i.ytimg.com/vi/$id/$k.jpg" || true; done
  fi
  rm -rf "$tmp"
done < "$D/ids.txt"
