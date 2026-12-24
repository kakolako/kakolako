#!/bin/bash
# the whole voice chain: tighten, 1 s lead, caption words (1-based raw take -> film/src/words.json)
cd "$(dirname "$0")/.."
python3 tools/tighten3.py voice/take_v1.mp3 voice/take_v1_alignwords.json voice/voice_tight.wav 1.07
python3 - <<'P'
import json
W=json.load(open('voice/voice_tight_final.json')); out=[]
for k,w in enumerate(W):
    s,e=w['s']+1,w['e']+1
    if w['w']=='nineteen': out.append(dict(w='1958.',s=round(s,3),e=round(W[k+1]['e']+1,3))); continue
    if w['w'].startswith('fifty-eight'): continue
    out.append(dict(w=w['w'],s=round(s,3),e=round(e,3)))
json.dump(out,open('film/src/words.json','w'))
print(' '.join(f"{i}:{w['w']}@{w['s']:.2f}" for i,w in enumerate(out)))
P
ffmpeg -v error -y -i voice/voice_tight.wav -af adelay=1000:all=1 voice/voice_tight_lead1s.wav
