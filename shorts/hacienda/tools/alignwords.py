# Turn the ElevenLabs character alignment into words (audio tags in [brackets] dropped).
# py -3.12 tools/alignwords.py voice/take_v1_align.json voice/take_v1_alignwords.json
import json, sys
src, out = sys.argv[1], sys.argv[2]
A = json.load(open(src, encoding='utf-8'))['alignment']
ch, st, en = A['characters'], A['character_start_times_seconds'], A['character_end_times_seconds']
words, cur, depth = [], None, 0
for c, s, e in zip(ch, st, en):
    if c == '[': depth += 1; continue
    if c == ']': depth -= 1; continue
    if depth: continue
    if c.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {'w': c, 's': s, 'e': e}
    else: cur['w'] += c; cur['e'] = e
if cur: words.append(cur)
json.dump(words, open(out, 'w', encoding='utf-8'), indent=0)
for i, w in enumerate(words): print(i, w['w'], round(w['s'], 2))
