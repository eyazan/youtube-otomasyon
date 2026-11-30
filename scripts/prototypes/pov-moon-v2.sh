#!/bin/bash
# v2: hook first (shattered Moon), countdown, 7 shots ~3 s, hard cuts, no white box.
set -e
cd "$1"
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
FPS=30
# shot: image dur(s) zoom-direction(in|out)
shot() { local n=$(awk "BEGIN{print int($2*$FPS)}"); local z; if [ "$3" = in ]; then z="1+0.0016*on"; else z="1.18-0.0016*on"; fi
  ffmpeg -v error -y -loop 1 -i "$1" -vf "scale=2160:3840,zoompan=z='$z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$n:s=1080x1920:fps=$FPS,format=yuv420p" -frames:v $n -c:v libx264 -crf 18 -preset veryfast "$4"; }
shot p4.jpg 1.3 out s0.mp4    # hook
shot p1.jpg 2.9 in  s1.mp4
shot p2.jpg 2.9 in  s2.mp4
shot p5.jpg 2.9 in  s3.mp4
shot p3.jpg 2.9 in  s4.mp4
shot p4.jpg 3.4 in  s5.mp4
shot p6.jpg 4.2 in  s6.mp4
printf "file '%s'\n" s0.mp4 s1.mp4 s2.mp4 s3.mp4 s4.mp4 s5.mp4 s6.mp4 > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
T() { echo "drawtext=fontfile=$F:text='$1':fontsize=$2:fontcolor=$3:borderw=$4:bordercolor=black:x=(w-text_w)/2:y=$5:enable='between(t,$6,$7)'"; }
# cut times: 0 1.3 4.2 7.1 10.0 12.9 16.3 20.5
VF="$(T 'WHAT IF THE MOON' 66 white 7 230 0 1.3),$(T 'KEPT GETTING CLOSER?' 66 white 7 310 0 1.3),$(T 'WHAT IF THE MOON' 66 white 7 230 16.3 30),$(T 'KEPT GETTING CLOSER?' 66 white 7 310 16.3 30)"
VF="$VF,$(T '18,000 KM' 130 '#FF5A3C' 9 1150 0 1.3)"
VF="$VF,$(T '384,400 KM' 120 '#FFE14D' 8 1150 1.3 4.2),$(T 'TODAY' 64 white 6 1300 1.3 4.2)"
VF="$VF,$(T '192,000 KM' 120 '#FFE14D' 8 1150 4.2 7.1),$(T 'TIDAL PULL 8×' 64 white 6 1300 4.2 7.1)"
VF="$VF,$(T '100,000 KM' 120 '#FFE14D' 8 1150 7.1 10.0),$(T 'TIDAL PULL ~57×' 64 white 6 1300 7.1 10.0)"
VF="$VF,$(T '50,000 KM' 120 '#FFB23C' 8 1150 10.0 12.9),$(T 'TIDAL PULL ~450×' 64 white 6 1300 10.0 12.9)"
VF="$VF,$(T '18,000 KM' 120 '#FF5A3C' 8 1150 12.9 16.3),$(T 'THE MOON TEARS APART' 56 white 6 1300 12.9 16.3)"
VF="$VF,$(T 'EARTH GETS A RING' 72 white 7 1150 16.3 21)"
VF="$VF,drawtext=fontfile=$F:text='AI ILLUSTRATION':fontsize=26:fontcolor=white@0.7:x=40:y=h-80"
ffmpeg -v error -y -i joined.mp4 -i music.mp3 -filter_complex "[0:v]$VF[out];[1:a]afade=t=out:st=19.4:d=1.1,loudnorm=I=-14:TP=-1.5[aout]" -map "[out]" -map "[aout]" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart moon-v2.mp4
for t in 0.6 2.5 5.5 8.5 11.5 14.5 18.5; do ffmpeg -v error -y -ss $t -i moon-v2.mp4 -frames:v 1 -vf scale=270:480 g$t.jpg; done
ffmpeg -v error -y -i g0.6.jpg -i g2.5.jpg -i g5.5.jpg -i g8.5.jpg -i g11.5.jpg -i g14.5.jpg -i g18.5.jpg -filter_complex hstack=7 sheet-v2.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 moon-v2.mp4
