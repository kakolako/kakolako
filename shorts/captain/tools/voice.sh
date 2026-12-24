#!/bin/bash
# the whole voice chain: tighten, 1 s lead, caption words (1-based raw take -> film/src/words.json)
cd "$(dirname "$0")/.."
python3 tools/tighten3.py voice/take_v1.mp3 voice/take_v1_alignwords.json voice/voice_tight.wav 1.07
python3 - <<'P'
import json
W=json.load(open('voice/voice_tight_final.json')); out=[]
for k,w in enumerate(W):
    s,e=w['s']+1,w['e']+1
    if w['w']=='twenty': out.append(dict(w='2011.',s=round(s,3),e=round(W[k+1]['e']+1,3))); continue
    if w['w'].startswith('eleven'): continue
    out.append(dict(w=w['w'],s=round(s,3),e=round(e,3)))
json.dump(out,open('film/src/words.json','w'))
print(' '.join(f"{i}:{w['w']}@{w['s']:.2f}" for i,w in enumerate(out)))
P
ffmpeg -v error -y -i voice/voice_tight.wav -af adelay=1000:all=1 voice/voice_tight_lead1s.wav
# the closing question, after a beat: trimmed, matched to the narration's loudness, its words added to the captions
python3 - <<'P'
import json,subprocess,wave,numpy as np
SR=48000; rd=lambda p:np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
v=rd('voice/voice_tight_lead1s.wav'); f=rd('voice/fox_v1.mp3')[int(.10*SR):int(1.22*SR)]; W=json.load(open('film/src/words.json'))
act=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean()); f*=act(v)/act(f); k=int(.008*SR); f[:k]*=np.linspace(0,1,k); f[-k:]*=np.linspace(1,0,k)
t0=W[-1]['e']+.85; y=np.zeros(int((t0+2.2)*SR),np.float32); y[:min(len(v),len(y))]=v[:len(y)]; i=int(t0*SR); y[i:i+len(f)]+=f
o=wave.open('voice/voice_tight_lead1s.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); o.close()
for w,s,e in [('Did',.14,.18),('you',.18,.26),('find',.27,.42),('the',.44,.6),('fox?',.66,1.14)]: W.append(dict(w=w,s=round(t0-.10+s,3),e=round(t0-.10+e,3)))
json.dump(W,open('film/src/words.json','w')); print('fox line at %.2f, last word ends %.2f, peak %.2f'%(t0,W[-1]['e'],np.abs(y).max()))
P
