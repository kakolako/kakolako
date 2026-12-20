#!/bin/bash
# bash tools/v2/render_film.sh <project>   (from shorts/): dump cues, render the whole film at 60 fps in 3 browsers
# (180-frame chunks), concatenate -> <project>/film/out/full60.mp4
set -e
P=$1; cd $P/film
node tools/dump_cues.mjs > /dev/null
N=$(node -e "const C=require('./voice/cues.json');console.log(Math.round(C.duration*C.fps))")
mkdir -p out/v2r; rm -f out/v_*.mp4 out/v_*.part.mp4
pids=()
for k in 0 1 2; do R=""; for ((a=k*180; a<N; a+=540)); do b=$((a+179)); [ $b -gt $((N-1)) ] && b=$((N-1)); R="$R $a-$b"; done
  node tools/render_ranges.mjs v $R > out/render_$k.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
ls out/v_*.mp4 | sort | sed "s#^#file '$(pwd -W)/#; s#\$#'#" > out/concat.txt
ffmpeg -y -v error -f concat -safe 0 -i out/concat.txt -c copy out/full60.mp4
F=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 out/full60.mp4 | tr -d ",\r")
echo "rendered $P frames $F of $N"
[ "$F" = "$N" ]
