#!/bin/bash
# v2 of "What Kills You First on Every Planet?": a ranked ladder (LEVEL 1/8 .. 8/8, "level 8 is the worst"),
# a consequence line under each NASA figure, text that pops in, and an open end question.
# usage: pov-planets-v2.sh <images dir> <music.mp3> <work dir>
set -e
IMG="$1"; MUSIC="$2"; W="$3"; mkdir -p "$W"; cd "$W"
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; FPS=30
shot() { local n=$(awk "BEGIN{print int($2*$FPS)}")
  ffmpeg -v error -y -loop 1 -i "$IMG/$1" -vf "scale=2160:3870,crop=2160:3840,zoompan=z='1+0.0014*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$n:s=1080x1920:fps=$FPS,format=yuv420p" -frames:v $n -c:v libx264 -crf 17 -preset veryfast "$3"; }
shot 10-venus-v2.jpg 1.8 s00.mp4        # hook
shot 02-earth.jpg 2.4 s01.mp4           # level 0
shot 03-mars.jpg 3.6 s02.mp4            # 1
shot 04-mercury-night.jpg 3.4 s03.mp4   # 2
shot 05-uranus-v2.jpg 3.4 s04.mp4       # 3
shot 07-saturn.jpg 3.4 s05.mp4          # 4
shot 06-neptune-v2.jpg 3.4 s06.mp4      # 5
shot 08-jupiter-v2.jpg 3.6 s07.mp4      # 6
shot 09-mercury-day.jpg 3.4 s08.mp4     # 7
shot 10-venus-v2.jpg 4.2 s09.mp4        # 8
shot 01-hook-venus.jpg 4.2 s10.mp4      # end question
printf "file '%s'\n" s0{0..9}.mp4 s10.mp4 > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
# text: pop-in over 0.2 s from 60% size
T() { echo "drawtext=fontfile=$F:text='$1':fontsize='$2*min(1,0.6+(t-$6)*2)':fontcolor=$3:borderw=$4:bordercolor=black:x=(w-text_w)/2:y=$5:expansion=none:enable='between(t,$6,$7)'"; }
L() { echo "drawtext=fontfile=$F:text='$1':fontsize=46:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=14:x=(w-text_w)/2:y=1020:expansion=none:enable='between(t,$2,$3)'"; }
# level badge, planet, figure, consequence ; args: level planet figure consequence colour start end [planet size]
S() { echo "$(L "$1" $6 $7),$(T "$2" ${8:-108} "$5" 8 1095 $6 $7),$(T "$3" 56 white 6 1235 $6 $7),$(T "$4" 56 '#FFE14D' 6 1310 $6 $7)"; }
c=(0 1.8 4.2 7.8 11.2 14.6 18.0 21.4 25.0 28.4 32.6 36.8)
VF="$(T 'WHAT KILLS YOU FIRST' 70 white 7 250 0 4.2),$(T 'ON EVERY PLANET?' 70 white 7 335 0 4.2)"
VF="$VF,$(T '465°C' 150 '#FF4A2E' 10 1095 0 1.8),$(T 'LEVEL 8 IS THE WORST' 56 '#FFE14D' 6 1265 0 1.8)"
VF="$VF,$(S 'LEVEL 0' 'EARTH' 'HOME' 'YOU ARE FINE' '#7CFF8A' ${c[1]} ${c[2]})"
VF="$VF,$(S 'LEVEL 1/8' 'MARS' 'AIR PRESSURE 0.6% OF EARTH' 'YOUR BLOOD BOILS' '#FFB04A' ${c[2]} ${c[3]})"
VF="$VF,$(S 'LEVEL 2/8' 'MERCURY · NIGHT' '-180°C' 'YOU FREEZE IN THE DARK' '#BFD8FF' ${c[3]} ${c[4]} 84)"
VF="$VF,$(S 'LEVEL 3/8' 'URANUS' '-224°C · COLDEST AIR' 'FROZEN SOLID' '#8FF3FF' ${c[4]} ${c[5]})"
VF="$VF,$(S 'LEVEL 4/8' 'SATURN' '1,800 KM/H WINDS' 'NO GROUND TO STAND ON' '#FFE08A' ${c[5]} ${c[6]})"
VF="$VF,$(S 'LEVEL 5/8' 'NEPTUNE' '2,000 KM/H WINDS' 'SHREDDED BY THE STORM' '#6FA8FF' ${c[6]} ${c[7]})"
VF="$VF,$(S 'LEVEL 6/8' 'JUPITER' '2.5× GRAVITY' 'YOU SINK UNTIL CRUSHED' '#FFB37A' ${c[7]} ${c[8]})"
VF="$VF,$(S 'LEVEL 7/8' 'MERCURY · DAY' '430°C' 'HOT ENOUGH TO MELT LEAD' '#FFD24A' ${c[8]} ${c[9]} 84)"
VF="$VF,$(S 'LEVEL 8/8' 'VENUS' '465°C · 92× PRESSURE' 'COOKED AND CRUSHED' '#FF4A2E' ${c[9]} ${c[10]})"
VF="$VF,$(T 'WHERE WOULD YOU' 92 white 8 820 ${c[10]} 40),$(T 'LAST LONGEST?' 92 white 8 930 ${c[10]} 40),$(T 'COMMENT BELOW' 56 '#FFE14D' 6 1080 ${c[10]} 40)"
VF="$VF,drawtext=fontfile=$F:text='AI ILLUSTRATION · DATA\: NASA':expansion=none:fontsize=26:fontcolor=white@0.7:x=40:y=h-80"
ffmpeg -v error -y -i joined.mp4 -stream_loop 1 -i "$MUSIC" -filter_complex "[0:v]$VF[out];[1:a]atrim=0:36.8,afade=t=out:st=35.0:d=1.8,loudnorm=I=-14:TP=-1.5[aout]" -map "[out]" -map "[aout]" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart planets-v2.mp4
for t in 1 3.4 6 9.5 13 16.3 19.7 23.2 26.7 30.5 34.7; do ffmpeg -v error -y -ss $t -i planets-v2.mp4 -frames:v 1 -vf scale=216:384 h$t.jpg; done
ffmpeg -v error -y $(for t in 1 3.4 6 9.5 13 16.3; do echo -i h$t.jpg; done) -filter_complex hstack=6 v2r1.jpg
ffmpeg -v error -y $(for t in 19.7 23.2 26.7 30.5 34.7; do echo -i h$t.jpg; done) -filter_complex hstack=5 v2r2.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 planets-v2.mp4
