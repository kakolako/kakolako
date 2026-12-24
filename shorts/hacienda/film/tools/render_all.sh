#!/bin/bash
# the whole film in 60-frame pieces, 3 workers taking the next free piece; safe to run again (finished pieces are skipped)
cd "$(dirname "$0")/.."; export BROWSER=${BROWSER:-$(find /opt/pw-browsers -type f -name chrome-headless-shell | head -1)}
N=$1; mkdir -p out; [ -f out/film/index.html ] || node tools/bundle.mjs out/film; export SERVE=$PWD/out/film
work() { for ((a=$1*60; a<N; a+=180)); do b=$((a+59)); [ $b -ge $N ] && b=$((N-1)); f=out/v_$(printf %04d $a).mp4; for k in 1 2 3; do [ -f $f ] || node tools/render_ranges.mjs v $a-$b > out/w$1.log 2>&1; done; [ -f $f ] && echo "$(date +%T) $a" || echo "FAIL $a"; done; }
work 0 & work 1 & work 2 & wait; echo ALLDONE
