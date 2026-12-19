# Export a session transcript (.jsonl) into a readable Markdown log: python3 export_log.py <transcript.jsonl> <out.md>
# Set the REDACT_EMAIL environment variable to the address to redact; tool calls, tool output and hidden reasoning are left out.
import json,re,sys,os
EMAIL=os.environ.get('REDACT_EMAIL', '[none]')
out=[]; seen=set(); last=None
def clean(t):
    t=re.sub(r'<system-reminder>.*?</system-reminder>','',t,flags=re.S)
    t=t.replace(EMAIL,'[email]'); t=re.sub(r'\b(sk_[A-Za-z0-9]{20,})','[key]',t)
    return t.strip()
def add_user(t,ts,tag=''):
    global last
    t=clean(t)
    if not t or t.startswith(('<task-notification>','Permission granted','<agent-message')): return
    key=('u',t)
    if key in seen and t!='[Request interrupted by user]': return
    seen.add(key); out.append(f'\n---\n\n### Korisnik{tag} ({ts} UTC)\n\n{t}\n'); last='u'
with open(sys.argv[1]) as f:
    for line in f:
        try: d=json.loads(line)
        except: continue
        if d.get('isSidechain'): continue
        ty=d.get('type'); ts=(d.get('timestamp') or '')[:16].replace('T',' '); m=d.get('message') or {}
        if ty=='attachment':
            a=d.get('attachment') or {}
            if a.get('type')=='queued_command':
                p=a.get('prompt')
                if isinstance(p,list): p='\n'.join(x.get('text','') for x in p if isinstance(x,dict))
                add_user(str(p or ''),ts)
        elif ty=='user' and not d.get('isMeta') and not d.get('isCompactSummary'):
            c=m.get('content')
            if isinstance(c,str): add_user(c,ts); continue
            texts=[];img=0
            for p in c or []:
                if not isinstance(p,dict): continue
                if p.get('type')=='text': texts.append(p.get('text',''))
                elif p.get('type')=='image': img+=1
                elif p.get('type')=='tool_result':
                    rc=p.get('content'); rc=rc if isinstance(rc,str) else ' '.join(x.get('text','') for x in (rc or []) if isinstance(x,dict))
                    if 'have been answered' in rc or 'User has answered' in rc:
                        add_user(rc.split('You can now continue')[0],ts,' (odgovor na pitanje)')
            t='\n'.join(texts)
            if t.strip() or img:
                if img: t=(f'[{img} slike/screenshota]\n' if img>1 else '[slika/screenshot]\n')+t
                add_user(t,ts)
        elif ty=='assistant':
            for p in m.get('content') or []:
                if isinstance(p,dict) and p.get('type')=='text':
                    t=clean(p.get('text',''))
                    if not t or t=='No response requested.': continue
                    key=('a',m.get('id'),t[:200])
                    if key in seen: continue
                    seen.add(key)
                    if last!='a': out.append(f'\n### Claude ({ts} UTC)\n\n'); last='a'
                    out.append(t+'\n\n')
                elif isinstance(p,dict) and p.get('type')=='tool_use' and p.get('name')=='AskUserQuestion':
                    qs=p.get('input',{}).get('questions',[])
                    q='\n'.join('- '+x.get('question','')+' Opcije: '+' / '.join(o.get('label','') for o in x.get('options',[])) for x in qs)
                    out.append(f'\n### Claude (pitanje, {ts} UTC)\n\n{clean(q)}\n'); last='q'
head=('# Fablo shorts: full conversation log (session 1, 17-19 Dec 2026)\n\n'
'Every message the owner wrote and every reply Claude gave in the first working session, in order, exported from the\n'
'session transcript (messages typed while Claude was working are included where they were queued). Tool calls, tool\n'
'output, reports from helper agents and hidden reasoning are left out; the owner\'s email is redacted.\n'
'Read `shorts/memory/MEMORY.md` first: it is the organised summary. Use this log to look up exact wording.\n')
s=head+''.join(out)
open(sys.argv[2],'w').write(s)
print(len(s),'chars', s.count('### Korisnik'),'user', s.count('### Claude'),'claude', 'email left', EMAIL in s)
