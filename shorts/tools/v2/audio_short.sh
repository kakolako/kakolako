#!/bin/bash
# v2 soundtrack for a 45 s cut, with 1 s of lead before the first word:
#   bash tools/v2/audio_short.sh <project> <mixer.py>      (run from shorts/)
# 1 full-length score + effects from the v1 cues (as the cut was made), 2 the cut's voice and effects by shortcut.py,
# 3 the cut's score rebuilt on word timings shifted by 1 s, 4 voice + effects delayed 1 s, mixed -> film/public/mix.wav
set -e
P=$1; MIX=$2; L=1.0
S=$(cygpath -m /c/Users/User/AppData/Local/Temp/claude/s/018520098455/scratchpad)/a_$P; rm -rf $S; mkdir -p $S
cd $P
[ -f tools/score.py ] && py -3.12 tools/score.py > /dev/null
# full sfx from the committed v1 cues
git show HEAD:shorts/$P/film/voice/cues.json > film/voice/cues.json
(cd film && py -3.12 tools/$MIX > /dev/null 2>&1 || true)
[ -f film/voice/stems/sfx.wav ] || { echo "no sfx mixer: silent effects"; mkdir -p film/voice/stems; ffmpeg -y -v error -f lavfi -i anullsrc=r=48000:cl=stereo -t $(node -e "console.log(require('./film/voice/cues.json').duration)") -c:a pcm_s16le film/voice/stems/sfx.wav; }
DUR=$(node -e "console.log(require('./film/voice/cues.json').duration)"); FPS=$(node -e "console.log(require('./film/voice/cues.json').fps||30)")
DROP=$(node -e "console.log(require('./short/plan.json').dropped_shots.join(','))")
ffmpeg -y -v error -f lavfi -i color=c=black:s=16x16:r=$FPS -t $DUR -pix_fmt yuv420p $S/dummy.mp4
py -3.12 ../tools/shortcut.py cut --cues film/voice/cues.json --words voice/voice_tight_final.json --voice voice/voice_tight.wav --sfx film/voice/stems/sfx.wav --render $S/dummy.mp4 --drop $DROP --out $S/cut > /dev/null
# score on shifted words (the committed json files are put back afterwards)
cp short/words_short.json $S/ws.json; cp short/plan.json $S/plan.json
node -e "const fs=require('fs');const W=require('$S/ws.json');for(const w of W){w.s=+(w.s+$L).toFixed(3);w.e=+(w.e+$L).toFixed(3);}fs.writeFileSync('short/words_short.json',JSON.stringify(W));const p=require('$S/plan.json');p.new_duration=+(p.new_duration+$L).toFixed(4);fs.writeFileSync('short/plan.json',JSON.stringify(p));"
py -3.12 tools/score_short.py > /dev/null || { cp $S/ws.json short/words_short.json; cp $S/plan.json short/plan.json; exit 1; }
cp $S/ws.json short/words_short.json; cp $S/plan.json short/plan.json
ND=$(node -e "console.log(require('./short/plan.json').new_duration + $L)")
ffmpeg -y -v error -i $S/cut/voice_short.wav -af "adelay=1000:all=1" $S/voice_lead.wav
ffmpeg -y -v error -i $S/cut/sfx_short.wav -af "adelay=1000:all=1" $S/sfx_lead.wav
py -3.12 ../tools/shortcut.py mix --voice $S/voice_lead.wav --score short/score_short.wav --sfx $S/sfx_lead.wav --dur $ND --out film/public/mix.wav ${SCORE_DB:+--score_db $SCORE_DB}
node ../tools/v2/lead_words.cjs $P 2>/dev/null || (cd .. && node tools/v2/lead_words.cjs $P)
echo "audio ok $P dur $ND"
