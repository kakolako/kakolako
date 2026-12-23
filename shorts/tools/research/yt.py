import gzip,json,re,time,urllib.request,ssl,sys,os
from concurrent.futures import ThreadPoolExecutor
CTX={"client":{"clientName":"WEB","clientVersion":"2.20261201.00.00","hl":"en","gl":"US"}}
H={"Accept-Encoding":"gzip","Content-Type":"application/json","Accept-Language":"en-US,en;q=0.9","Cookie":"SOCS=CAI; CONSENT=YES+1","User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}
SSL=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else None
def post(ep,body,tries=3):
    b=dict(body); b["context"]=CTX
    for i in range(tries):
        try:
            r=urllib.request.Request(f"https://www.youtube.com/youtubei/v1/{ep}?prettyPrint=false",data=json.dumps(b).encode(),headers=H)
            b_=urllib.request.urlopen(r,timeout=25,context=SSL).read(); return json.loads(gzip.decompress(b_) if b_[:2]==b'\x1f\x8b' else b_)
        except Exception as e:
            err=e; time.sleep(1.5*(i+1))
    return {"_err":str(err)}
def get(url,tries=3):
    for i in range(tries):
        try:
            r=urllib.request.Request(url,headers={k:v for k,v in H.items() if k!="Content-Type"})
            b_=urllib.request.urlopen(r,timeout=30,context=SSL).read(); return (gzip.decompress(b_) if b_[:2]==b'\x1f\x8b' else b_).decode('utf8','ignore')
        except Exception as e:
            err=e; time.sleep(1.5*(i+1))
    return "ERR "+str(err)
def num(s):
    if not s: return None
    m=re.search(r"([\d,.]+)\s*(K|M|B|thousand|million|billion)?\s*view",s,re.I)
    if not m: return 0 if re.search("no views",s,re.I) else None
    x=float(m.group(1).replace(",","")); u=(m.group(2) or "").lower()
    return int(x*{"":1,"k":1e3,"thousand":1e3,"m":1e6,"million":1e6,"b":1e9,"billion":1e9}[u])
def walk(o,f):
    if isinstance(o,dict):
        f(o)
        for v in o.values(): walk(v,f)
    elif isinstance(o,list):
        for v in o: walk(v,f)
def shorts_in(d):
    out=[]
    def f(o):
        if "shortsLockupViewModel" in o:
            v=o["shortsLockupViewModel"]; a=v.get("accessibilityText","")
            vid=(v.get("entityId","") or "").replace("shorts-shelf-item-","")
            t=re.sub(r",\s*[\d.,]+\s*(thousand|million|billion|K|M|B)?\s*views?.*$","",a,flags=re.I)
            out.append({"id":vid,"title":t,"views":num(a)})
        if "videoRenderer" in o:
            v=o["videoRenderer"]
            t="".join(r.get("text","") for r in v.get("title",{}).get("runs",[]))
            vc=(v.get("viewCountText",{}) or {}).get("simpleText","")
            ch="".join(r.get("text","") for r in (v.get("ownerText",{}) or {}).get("runs",[]))
            ln=(v.get("lengthText",{}) or {}).get("simpleText","")
            pub=(v.get("publishedTimeText",{}) or {}).get("simpleText","")
            out.append({"id":v.get("videoId"),"title":t,"views":num(vc),"channel":ch,"len":ln,"pub":pub})
    walk(d,f); return out
def tokens(d):
    t=[]
    def f(o):
        if "continuationCommand" in o and "token" in o["continuationCommand"]: t.append(o["continuationCommand"]["token"])
    walk(d,f); return t
def ctoken(d):
    t=[]
    def f(o):
        for k in ("contents","continuationItems"):
            if isinstance(o.get(k),list) and o[k] and isinstance(o[k][-1],dict) and "continuationItemRenderer" in o[k][-1]:
                if len(o[k])>1:
                    c=o[k][-1]["continuationItemRenderer"].get("continuationEndpoint",{}).get("continuationCommand",{}).get("token")
                    if c: t.append(c)
    walk(d,f); return t[:1]
def search(q,params="EgIQCQ==",pages=1):
    d=post("search",{"query":q,"params":params}); res=shorts_in(d)
    for _ in range(pages-1):
        tk=tokens(d)
        if not tk: break
        d=post("search",{"continuation":tk[-1]}); res+=shorts_in(d)
    return res
def initial(html):
    m=re.search(r"var ytInitialData = (\{.*?\});</script>",html,re.S)
    return json.loads(m.group(1)) if m else {}
def channel_shorts(handle,popular=False,pages=3):
    h=handle if handle.startswith("@") else ("channel/"+handle if handle.startswith("UC") else "@"+handle)
    html=get(f"https://www.youtube.com/{h}/shorts"); d=initial(html)
    meta={"handle":handle}
    m=re.search(r'"channelMetadataRenderer":\{"title":"(.*?)"',html); meta["title"]=m.group(1) if m else None
    m=re.search(r'"externalId":"(UC[\w-]{22})"',html); meta["id"]=m.group(1) if m else None
    m=re.search(r'"content":"([\d.,]+[KMB]?) subscribers?"',html); meta["subs"]=m.group(1) if m else None
    m=re.search(r'"content":"([\d.,]+[KMB]?) videos?"',html); meta["videos"]=m.group(1) if m else None
    chips={}
    def f(o):
        if "chipViewModel" in o:
            c=o["chipViewModel"]; tk=tokens(c)
            if tk: chips[c.get("text")]=tk[0]
        if "chipCloudChipRenderer" in o:
            c=o["chipCloudChipRenderer"]; tk=tokens(c); tx=(c.get("text",{}) or {}).get("simpleText")
            if tk: chips[tx]=tk[0]
    walk(d,f)
    res=[]
    if popular and "Popular" in chips:
        d=post("browse",{"continuation":chips["Popular"]})
    res+=shorts_in(d)
    for _ in range(pages-1):
        tk=ctoken(d)
        if not tk: break
        d=post("browse",{"continuation":tk[-1]}); n=shorts_in(d)
        if not n: break
        res+=n
    seen=set(); r=[]
    for x in res:
        if x["id"] not in seen: seen.add(x["id"]); r.append(x)
    meta["chips"]=list(chips); return meta,r
def player(vid):
    d=post("player",{"videoId":vid})
    v=d.get("videoDetails",{}); m=d.get("microformat",{}).get("playerMicroformatRenderer",{})
    return {"id":vid,"title":v.get("title"),"views":int(v.get("viewCount",0) or 0),"len":int(v.get("lengthSeconds",0) or 0),"channel":v.get("author"),"channelId":v.get("channelId"),"published":m.get("publishDate"),"desc":(v.get("shortDescription") or "")[:300],"st":d.get("playabilityStatus",{}).get("status")}
def pmap(f,xs,n=6):
    with ThreadPoolExecutor(n) as ex: return list(ex.map(f,xs))

def snum(t):
    m=re.search(r"([\d,.]+)\s*(K|M|B|thousand|million|billion)?",t or "",re.I)
    if not m: return None
    x=float(m.group(1).replace(",","")); u=(m.group(2) or "").lower()
    return int(x*{"":1,"k":1e3,"thousand":1e3,"m":1e6,"million":1e6,"b":1e9,"billion":1e9}[u])
def info(vid):
    d=post("next",{"videoId":vid}); s=json.dumps(d,ensure_ascii=False)
    g=lambda p:(re.search(p,s) or [None,None])[1]
    r={"id":vid}
    r["views"]=int(g(r'"originalViewCount": "(\d+)"') or 0)
    r["date"]=g(r'"dateText": \{"simpleText": "([^"]+)"')
    r["ago"]=g(r'"relativeDateText": \{.*?"simpleText": "([^"]+)"')
    o=re.search(r'"videoOwnerRenderer": \{(.*?)"trackingParams"',s); 
    r["subs"]=snum(g(r'"subscriberCountText": \{.*?"simpleText": "([^"]+) subscribers?"'))
    m=re.search(r'"videoOwnerRenderer".*?"canonicalBaseUrl": "/([^"]+)"',s); r["h"]=m.group(1) if m else None
    m=re.search(r'"videoPrimaryInfoRenderer": \{"title": \{"runs": \[(.*?)\]',s); 
    r["title"]="".join(re.findall(r'"text": "((?:[^"\\\\]|\\\\.)*)"',m.group(1))) if m else None
    m=re.search(r'"likeCount[^"]*": "?(\d+)',s); r["likes"]=int(m.group(1)) if m else None
    return r
