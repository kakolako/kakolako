"""How do SMALL channels do with a story? Reads public YouTube pages, no key and no credits.

Input file, one story per line:  name|search one;search two;...|regex the title must match
Run:  python3 story_check.py stories.txt        (about 1 minute for 5-6 stories)
Prints, per story: versions by channels under 10K subs, their median, share over 20K / 100K, and the top small hits.
"""
import os, sys, json, re, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yt import search, info, pmap

stories = [l.rstrip("\n").split("|", 2) for l in open(sys.argv[1]) if l.strip()]
jobs = [(n, q, p) for n, qs, _ in stories for q in qs.split(";") for p in ("EgIQCQ==", "EgQIBRAJ")]  # all time, this year


def run(j):
    try:
        return j[0], search(j[1], j[2], 1)
    except Exception:
        return j[0], []


found = {}
for name, rows in pmap(run, jobs, 6):
    for x in rows:
        if x["id"] and x["views"] is not None:
            found.setdefault(name, {})[x["id"]] = (x["title"], x["views"])
for name, _, rx in stories:
    vids = [(i, t, v) for i, (t, v) in found.get(name, {}).items() if re.search(rx, t, re.I)]
    meta = dict(zip([v[0] for v in vids], pmap(lambda v: info(v[0]), vids, 7)))
    small = [(v, t, meta[i]) for i, t, v in vids if (meta[i].get("subs") or 1e12) < 10000]
    n = max(len(small), 1)
    share = lambda k: 100 * sum(v >= k for v, _, _ in small) / n
    med = int(st.median([v for v, _, _ in small])) if small else 0
    print(f"\n## {name}: {len(vids)} videos, {len(small)} by channels under 10K | median {med:,} | "
          f"over 20K {share(2e4):.0f}% | over 100K {share(1e5):.1f}%")
    for v, t, m in sorted(small, key=lambda r: -r[0])[:6]:
        print(f"   {v:>10,}  {m.get('date')}  {m.get('subs')} subs  {t[:80]}")
