#!/bin/bash
# "Can You Survive Every Tornado?" — moving hook (Gemini Omni clip from 3 s, debris already flying), EF0..EF5 ladder
# from NOAA/NWS EF-scale wind ranges and damage descriptions, end question over the clip's calm start so the Short
# loops seamlessly back into the hook (the clip's 0-3 s runs straight into its 3 s).
# usage: pov-tornado.sh <clip.mp4> <images dir> <music.mp3> <work dir>
set -e
CLIP="$1"; IMG="$2"; MUSIC="$3"; W="$4"; mkdir -p "$W"; cd "$W"
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; FPS=30
ffmpeg -v error -y -ss 3 -t 5 -i "$CLIP" -vf "fps=$FPS,format=yuv420p" -an -c:v libx264 -crf 17 -preset veryfast s00.mp4
ffmpeg -v error -y -ss 0 -t 3 -i "$CLIP" -vf "fps=$FPS,format=yuv420p" -an -c:v libx264 -crf 17 -preset veryfast s07.mp4
# still with a fast push-in and wind shake that grows with the level ($3 = shake px)
shot() { local n=$(awk "BEGIN{print int($2*$FPS)}")
  ffmpeg -v error -y -loop 1 -i "$IMG/$1" -vf "scale=2160:3870,crop=2160:3840,zoompan=z='1.04+0.0030*on':x='iw/2-(iw/zoom/2)+$3*sin(on*1.9)':y='ih/2-(ih/zoom/2)+$3*cos(on*2.3)':d=$n:s=1080x1920:fps=$FPS,format=yuv420p" -frames:v $n -c:v libx264 -crf 17 -preset veryfast "$4"; }
shot t-ef0.jpg 4.2 3 s01.mp4
shot t-ef1.jpg 4.2 5 s02.mp4
shot t-ef2.jpg 4.2 7 s03.mp4
shot t-ef3.jpg 4.2 9 s04.mp4
shot t-ef4.jpg 4.2 12 s05.mp4
shot t-ef5.jpg 4.2 16 s06.mp4
printf "file '%s'\n" s0{0..7}.mp4 > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
T() { echo "drawtext=fontfile=$F:text='$1':fontsize='$2*min(1,0.6+(t-$6)*2)':fontcolor=$3:borderw=$4:bordercolor=black:x=(w-text_w)/2:y=$5:expansion=none:enable='between(t,$6,$7)'"; }
B() { echo "drawtext=fontfile=$F:text='$1':fontsize=46:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=14:x=(w-text_w)/2:y=990:expansion=none:enable='between(t,$2,$3)'"; }
# level badge, EF, speed, damage ; args: badge ef speed damage colour start end
S() { echo "$(B "$1" $6 $7),$(T "$2" 170 "$5" 10 1070 $6 $7),$(T "$3" 54 white 6 1265 $6 $7),$(T "$4" 56 '#FFE14D' 6 1340 $6 $7)"; }
c=(0 5.0 9.2 13.4 17.6 21.8 26.0 30.2 33.2)
VF="$(T 'CAN YOU SURVIVE' 82 white 8 230 0 5.0),$(T 'EVERY TORNADO?' 82 white 8 330 0 5.0),$(T 'LEVEL 6 IS THE WORST' 54 '#FFE14D' 6 450 0.6 5.0)"
VF="$VF,$(S 'LEVEL 1/6' 'EF0' '105-137 KM/H' 'SHINGLES FLY, BRANCHES SNAP' '#7CFF8A' ${c[1]} ${c[2]})"
VF="$VF,$(S 'LEVEL 2/6' 'EF1' '138-177 KM/H' 'MOBILE HOMES FLIP OVER' '#D8FF5A' ${c[2]} ${c[3]})"
VF="$VF,$(S 'LEVEL 3/6' 'EF2' '178-217 KM/H' 'ROOFS RIPPED OFF HOUSES' '#FFE14D' ${c[3]} ${c[4]})"
VF="$VF,$(S 'LEVEL 4/6' 'EF3' '218-266 KM/H' 'TRAINS KNOCKED OVER' '#FFB04A' ${c[4]} ${c[5]})"
VF="$VF,$(S 'LEVEL 5/6' 'EF4' '267-322 KM/H' 'HOMES FLATTENED, CARS FLY' '#FF7A3D' ${c[5]} ${c[6]})"
VF="$VF,$(S 'LEVEL 6/6' 'EF5' 'OVER 322 KM/H' 'ENTIRE HOMES SWEPT AWAY' '#FF3B2E' ${c[6]} ${c[7]})"
VF="$VF,$(T 'WHICH LEVEL' 92 white 8 780 ${c[7]} 40),$(T 'WOULD YOU SURVIVE?' 74 white 8 895 ${c[7]} 40),$(T 'COMMENT THE NUMBER' 56 '#FFE14D' 6 1030 ${c[7]} 40)"
VF="$VF,drawtext=fontfile=$F:text='AI-GENERATED · EF SCALE\: NOAA/NWS':expansion=none:fontsize=26:fontcolor=white@0.7:x=40:y=h-80"
D=${c[8]}
# audio: the clip's own roar on the hook and the end, music under the ladder, a quieter wind bed throughout
ffmpeg -v error -y -i joined.mp4 -i "$CLIP" -stream_loop 1 -i "$MUSIC" -filter_complex "\
[0:v]$VF[out];\
[1:a]atrim=3:8,asetpts=PTS-STARTPTS,afade=t=out:st=4.4:d=0.6[hook];\
[1:a]atrim=0:3,asetpts=PTS-STARTPTS,afade=t=in:d=0.4,adelay=${c[7]}s:all=1[end];\
[1:a]atrim=0:8,asetpts=PTS-STARTPTS,aloop=loop=4:size=400000,atrim=0:$D,volume=0.25[bed];\
[2:a]atrim=0:25.6,afade=t=in:st=0:d=0.3,afade=t=out:st=24.8:d=0.8,adelay=4.6s:all=1,volume=0.8[mus];\
[hook][bed][mus][end]amix=inputs=4:normalize=0:duration=longest,atrim=0:$D,loudnorm=I=-14:TP=-1.5[aout]" \
 -map "[out]" -map "[aout]" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -t $D -movflags +faststart tornado.mp4
for t in 0.1 2.5 6.5 10.7 14.9 19.1 23.3 27.5 31.5; do ffmpeg -v error -y -ss $t -i tornado.mp4 -frames:v 1 -vf scale=216:384 h$t.jpg; done
ffmpeg -v error -y $(for t in 0.1 2.5 6.5 10.7 14.9 19.1 23.3 27.5 31.5; do echo -i h$t.jpg; done) -filter_complex hstack=9 strip.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 tornado.mp4
