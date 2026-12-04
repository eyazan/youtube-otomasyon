#!/bin/bash
# "What Kills You First on Every Planet?" POV Short: 11 shots, slow push-in, planet + NASA stat per shot,
# question at the end. usage: pov-planets.sh <images dir> <music.mp3> <work dir>
set -e
IMG="$1"; MUSIC="$2"; W="$3"; mkdir -p "$W"; cd "$W"
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; FPS=30
shot() { local n=$(awk "BEGIN{print int($2*$FPS)}")
  ffmpeg -v error -y -loop 1 -i "$IMG/$1" -vf "scale=2160:3870,crop=2160:3840,zoompan=z='1+0.0012*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$n:s=1080x1920:fps=$FPS,format=yuv420p" -frames:v $n -c:v libx264 -crf 17 -preset veryfast "$3"; }
shot 01-hook-venus.jpg 1.6 s00.mp4
shot 02-earth.jpg 3.0 s01.mp4
shot 03-mars.jpg 4.0 s02.mp4
shot 04-mercury-night.jpg 3.6 s03.mp4
shot 05-uranus.jpg 3.6 s04.mp4
shot 07-saturn.jpg 3.6 s05.mp4
shot 06-neptune.jpg 3.6 s06.mp4
shot 08-jupiter.jpg 3.6 s07.mp4
shot 09-mercury-day.jpg 3.6 s08.mp4
shot 10-venus.jpg 4.4 s09.mp4
shot 02-earth.jpg 4.0 s10.mp4
printf "file '%s'\n" s0{0..9}.mp4 s10.mp4 > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
# cut times: 0 1.6 4.6 8.6 12.2 15.8 19.4 23.0 26.6 30.2 34.6 38.6
T() { echo "drawtext=fontfile=$F:text='$1':fontsize=$2:fontcolor=$3:borderw=$4:bordercolor=black:x=(w-text_w)/2:y=$5:expansion=none:enable='between(t,$6,$7)'"; }
P() { echo "$(T "$1" ${6:-112} "$3" 8 1120 $4 $5),$(T "$2" 54 white 6 1265 $4 $5)"; }
VF="$(T 'WHAT KILLS YOU FIRST' 70 white 7 250 0 4.6),$(T 'ON EVERY PLANET?' 70 white 7 335 0 4.6)"
VF="$VF,$(T '465°C' 150 '#FF4A2E' 10 1120 0 1.6)"
VF="$VF,$(P 'EARTH' "YOU ARE FINE" '#7CFF8A' 1.6 4.6)"
VF="$VF,$(P 'MARS' "AIR PRESSURE 0.6% OF EARTH" '#FFB04A' 4.6 8.6),$(T 'YOUR BLOOD BOILS' 54 white 6 1335 4.6 8.6)"
VF="$VF,$(P 'MERCURY (NIGHT)' "-180°C" '#BFD8FF' 8.6 12.2 84)"
VF="$VF,$(P 'URANUS' "-224°C  COLDEST AIR" '#8FF3FF' 12.2 15.8)"
VF="$VF,$(P 'SATURN' "1,800 KM/H WINDS" '#FFE08A' 15.8 19.4)"
VF="$VF,$(P 'NEPTUNE' "2,000 KM/H WINDS" '#6FA8FF' 19.4 23.0)"
VF="$VF,$(P 'JUPITER' "2.5× YOUR WEIGHT" '#FFB37A' 23.0 26.6)"
VF="$VF,$(P 'MERCURY (DAY)' "430°C" '#FFD24A' 26.6 30.2 84)"
VF="$VF,$(P 'VENUS' "465°C + 92× PRESSURE" '#FF4A2E' 30.2 34.6)"
VF="$VF,$(T 'WHICH PLANET' 92 white 8 820 34.6 40),$(T 'WOULD YOU PICK?' 92 white 8 930 34.6 40),$(T 'COMMENT BELOW' 56 '#FFE14D' 6 1080 34.6 40)"
VF="$VF,drawtext=fontfile=$F:text='AI ILLUSTRATION · DATA\: NASA':expansion=none:fontsize=26:fontcolor=white@0.7:x=40:y=h-80"
ffmpeg -v error -y -i joined.mp4 -stream_loop 1 -i "$MUSIC" -filter_complex "[0:v]$VF[out];[1:a]atrim=0:38.6,afade=t=out:st=36.8:d=1.8,loudnorm=I=-14:TP=-1.5[aout]" -map "[out]" -map "[aout]" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart planets.mp4
for t in 0.8 3 6 10 14 17.5 21 24.5 28 32 36.5; do ffmpeg -v error -y -ss $t -i planets.mp4 -frames:v 1 -vf scale=216:384 g$t.jpg; done
ffmpeg -v error -y $(for t in 0.8 3 6 10 14 17.5; do echo -i g$t.jpg; done) -filter_complex hstack=6 r1.jpg
ffmpeg -v error -y $(for t in 21 24.5 28 32 36.5; do echo -i g$t.jpg; done) -filter_complex hstack=5 r2.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 planets.mp4
