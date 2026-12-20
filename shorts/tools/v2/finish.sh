#!/bin/bash
# bash tools/v2/finish.sh <project> <OutName>   (from shorts/): picture (cut to the 45 s version when short/plan.json exists:
# the dropped shots' frames, mapped to 60 fps and the 1 s lead) + film/public/mix.wav -> renders/<OutName>_v2_60fps.mp4 and _phone.mp4
set -e
P=$1; NAME=$2; cd $P/film
OUT=../../renders/${NAME}_v2_60fps.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 public/mix.wav)
if [ -f ../short/plan.json ]; then
  N=$(node -e "const C=require('./voice/cues.json');console.log(Math.round(C.duration*C.fps))")
  KEEP=$(node ../../tools/v2/keep60.cjs)
  FC=""; L=""; i=0
  for r in $KEEP; do a=${r%-*}; b=${r#*-}; FC="$FC[0:v]trim=start_frame=$a:end_frame=$b,setpts=PTS-STARTPTS[p$i];"; L="$L[p$i]"; i=$((i+1)); done
  FC="$FC${L}concat=n=$i:v=1:a=0,setpts=N/60/TB[o]"
  ffmpeg -y -v error -i out/full60.mp4 -filter_complex "$FC" -map "[o]" -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -r 60 out/picture60.mp4
else cp out/full60.mp4 out/picture60.mp4; fi
ffmpeg -y -v error -i out/picture60.mp4 -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $OUT
ffmpeg -y -v error -i $OUT -c:v libx264 -b:v 3800k -maxrate 4500k -bufsize 8000k -preset slow -c:a copy -movflags +faststart ${OUT%.mp4}_phone.mp4
echo "picture $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/picture60.mp4) mix $D"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration,size -of compact $OUT
