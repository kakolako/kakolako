# frames at a fraction of each shot: python3 tools/mid_frames.py 0.5 [shots...]  (reads src/cues.ts SHOTS and src/words.json)
import re,json,sys
W=json.load(open('src/words.json')); s=open('src/cues.ts').read(); b=s[s.index('export const SHOTS'):s.index('const SHOT_WORDS')]
idx=[int(x) for x in re.findall(r"\n  \[(\d+), '",b)]; c=[0 if i==0 else W[i]['s']-0.08 for i in idx]+[W[-1]['e']+1.15]
u=float(sys.argv[1]); want=[int(x) for x in sys.argv[2:]] or range(1,len(idx)+1)
print(' '.join(str(int((c[n-1]+(c[n]-c[n-1])*u)*60)) for n in want))
