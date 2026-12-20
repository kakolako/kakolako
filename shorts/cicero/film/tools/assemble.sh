#!/bin/bash
# bash tools/assemble.sh  -> ../../renders/Van_Meegeren_v1_52s.mp4: the video chunks out/v_*.mp4 in order + public/mix.wav
set -e
cd "$(dirname "$0")/.."
mkdir -p ../../renders
ls out/v_*.mp4 | sort > out/list.txt
sed -i "s#^#file '$(pwd)/#; s#\$#'#" out/list.txt
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt -c copy out/video_all.mp4
ffmpeg -y -v error -i out/video_all.mp4 -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest ../../renders/Van_Meegeren_v1_52s.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of default=nw=1 ../../renders/Van_Meegeren_v1_52s.mp4
