# Checks three claims on saved channel lists (see RESEARCH Part 4): share explained by the channel, streaks, the 1K wall.
# Input: JSON files {handle: {shorts: [{views}]}} newest first; the raw lists are not in git, set D to their folder.
import json,glob,math,random,statistics as st
D='/tmp/claude-0/s/294785410284/scratchpad/data/'; C={}
for f in sorted(glob.glob(D+'c[A-I].json')):
    d=json.load(open(f)); it=d.items() if isinstance(d,dict) else [(x[0],x[1]) for x in d]
    for ch,v in it:
        rows=v if isinstance(v,list) else (v.get('rows') or v.get('r') or v.get('shorts') or [])
        if rows and isinstance(rows[0],list) and rows and isinstance(rows[-1],list) and rows and isinstance(rows[0][0],list): rows=rows[0]
        out=[]
        for r in rows:
            x=r.get('views',r.get('v')) if isinstance(r,dict) else next((q for q in r if isinstance(q,int) and q>=0),None)
            if isinstance(x,int): out.append(max(1,x))
        if len(out)>=12: C[ch]=out[3:]   # newest first; drop the 3 newest, still growing
N=sum(map(len,C.values())); print('channels',len(C),'shorts',N)
def eta(C):
    L={k:[math.log10(x) for x in v] for k,v in C.items()}; a=[x for v in L.values() for x in v]; m=st.mean(a); T=sum((x-m)**2 for x in a); W=sum(sum((x-st.mean(v))**2 for x in v) for v in L.values()); return 1-W/T
print('share of the spread in log views explained by the channel: %.0f%%'%(100*eta(C)))
sm={k:v for k,v in C.items() if st.median(v)<20000}; print('small ones only (median under 20K):',len(sm),'channels, %.0f%%'%(100*eta(sm)) if len(sm)>2 else '')
# streaks: is a 3x-median video more likely right after another one? against shuffled order in the same channel
def follow(C):
    a=b=c=d=0
    for v in C.values():
        m=st.median(v); h=[x>=3*m for x in reversed(v)]
        for p,q in zip(h,h[1:]): 
            if p: a+=q; b+=1
            else: c+=q; d+=1
    return a/b,c/d,b
r=follow(C); print('hit after a hit %.0f%%, hit after a normal one %.0f%% (n %d)'%(100*r[0],100*r[1],r[2]))
random.seed(1); S=[]
for _ in range(60): S.append(follow({k:random.sample(v,len(v)) for k,v in C.items()})[0])
print('same with shuffled order: %.0f%% (max %.0f%%)'%(100*st.mean(S),100*max(S)))
al=[x for v in sm.values() for x in v]; import collections
H=collections.Counter(int(math.log10(x)*4) for x in al); 
for k in sorted(H): print('%8d-%-8d %4d %s'%(10**(k/4),10**((k+1)/4),H[k],'#'*(H[k]*80//max(H.values()))))
