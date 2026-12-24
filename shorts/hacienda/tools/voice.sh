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
# take_v1 stops in the middle of the last sound of "fox", so the closing question comes from fox_v1 (same voice, recorded for the
# captain short), placed on the same word times: the captions do not move
python3 - <<'P'
import json,subprocess,wave,numpy as np
SR=48000; rd=lambda p:np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
v=rd('voice/voice_tight_lead1s.wav'); f=rd('voice/fox_v1.mp3')[int(.10*SR):int(1.22*SR)]; W=json.load(open('film/src/words.json')); d=W[-5]; assert d['w']=='Did'
cutp=int((d['s']-.12)*SR); v[cutp-int(.02*SR):cutp]*=np.linspace(1,0,int(.02*SR)); v=v[:cutp]
act=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean()); f*=act(v)/act(f); k=int(.008*SR); f[:k]*=np.linspace(0,1,k); f[-k:]*=np.linspace(1,0,k)
i=int((d['s']-.04)*SR); y=np.zeros(i+len(f)+int(.6*SR),np.float32); y[:len(v)]=v; y[i:i+len(f)]+=f
o=wave.open('voice/voice_tight_lead1s.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); o.close()
db=lambda t:20*np.log10(np.sqrt((y[int(t*SR):int((t+.02)*SR)]**2).mean())+1e-9)
print('before the cut %.0f dB'%db(cutp/SR-.05),'tail',' '.join('%.0f'%db(d['s']-.04+t) for t in np.arange(.8,1.12,.04)),'words',[(w['w'],w['s']) for w in W[-5:]])
P
