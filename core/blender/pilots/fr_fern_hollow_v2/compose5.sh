#!/bin/zsh
# Compose the 5 s preview: Metal-rendered 1080x1920 PNG frames + approved Edge voice (v1, first 5.2 s)
# + synthesized SFX on animation cues + burned ASS captions. No upscaling: frames are native 1080x1920.
set -e
D=$HOME/yt3d-work/fr-fern-hollow-v2
F=$D/anim_A/frames
A=$D/audio
OUT=$D/fr-fern-hollow-v2-first5s.mp4
# SFX (all synthesized, no third-party audio):
#  metal groan 0.15-1.0 s, impact 1.05 s, reverse whoosh 1.6-2.3 s, drips 3.35/3.9/4.45 s
ffmpeg -y -loglevel error \
  -f lavfi -i "sine=f=180:d=0.9,vibrato=f=9:d=0.6,volume=0.35,afade=t=in:d=0.3,afade=t=out:st=0.6:d=0.3,adelay=150" \
  -f lavfi -i "anoisesrc=d=1.2:c=brown:a=0.9,lowpass=f=260,afade=t=out:st=0.05:d=1.1,adelay=1050" \
  -f lavfi -i "sine=f=48:d=0.7,volume=1.4,afade=t=out:st=0.02:d=0.65,adelay=1050" \
  -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.5,highpass=f=500,lowpass=f=5000,afade=t=in:d=0.6,afade=t=out:st=0.6:d=0.1,adelay=1600" \
  -f lavfi -i "sine=f=1300:d=0.06,afade=t=out:d=0.06,volume=0.25,adelay=3350" \
  -f lavfi -i "sine=f=1100:d=0.06,afade=t=out:d=0.06,volume=0.22,adelay=3900" \
  -f lavfi -i "sine=f=1450:d=0.06,afade=t=out:d=0.06,volume=0.2,adelay=4450" \
  -filter_complex "[0][1][2][3][4][5][6]amix=inputs=7:normalize=0,apad=whole_dur=5,atrim=0:5" $A/sfx5.wav
ffmpeg -y -loglevel error -i $A/vo5.ogg -i $A/sfx5.wav \
  -filter_complex "[0]atrim=0:5,apad=whole_dur=5[v];[1]volume=0.55[s];[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[a]" -ar 48000 $A/mix5.wav
ffmpeg -y -loglevel error -framerate 30 -start_number 1 -i $F/%05d.png -i $A/mix5.wav \
  -vf "ass=$A/captions5.ass" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high \
  -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration $OUT
