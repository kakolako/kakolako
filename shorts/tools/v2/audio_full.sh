#!/bin/bash
# bash tools/v2/audio_full.sh <project> <mixer.py> <delay_score 0|1>   (from shorts/): full-length film soundtrack with 1 s lead
set -e
P=$1; MIX=$2; DS=$3
node tools/v2/lead_words.cjs $P
cd $P
(cd film && node tools/dump_cues.mjs > /dev/null)
py -3.12 tools/score.py > /dev/null
ffmpeg -y -v error -i voice/voice_tight.wav -af "adelay=1000:all=1" voice/voice_tight_lead1s.wav
if [ "$DS" = 1 ]; then ffmpeg -y -v error -i audio/score_v1.wav -af "adelay=1000:all=1" audio/score_v1_lead1s.wav; SC=score_v1_lead1s.wav; else SC=score_v1.wav; fi
sed -i "s#'../voice/voice_tight[a-z0-9_]*\.wav'#'../voice/voice_tight_lead1s.wav'#; s#'../audio/score_v1[a-z0-9_]*\.wav')#'../audio/$SC')#" film/tools/$MIX
grep -n "voice_tight_lead1s" film/tools/$MIX | cut -c1-160
(cd film && py -3.12 tools/$MIX | tail -2)
echo "audio ok $P $(ffprobe -v error -show_entries format=duration -of csv=p=0 film/public/mix.wav) cues $(node -e "console.log(require('./film/voice/cues.json').duration)")"
