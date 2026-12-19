# Fix burned-in captions at the seams of a shot-drop cut (see shortcut.py).
# The caption of a dropped shot's last word can linger into the first frame or two of the next kept shot. This finds
# those frames (same caption rule as Video.tsx), re-renders them with the dropped words blanked in src/words.json
# (times kept, so every cue stays put), restores words.json, and writes the frames to <short>/patch/<frame>.png.
#   python3 capfix.py <project dir>        (expects <project>/film and <project>/short/plan.json)
import json, os, shutil, subprocess, sys
proj = os.path.abspath(sys.argv[1]); film = os.path.join(proj, 'film'); short = os.path.join(proj, 'short')
P = json.load(open(os.path.join(short, 'plan.json'))); fps = P['fps']; drop = set(P['dropped_shots'])
cuts = json.load(open(os.path.join(film, 'voice/cues.json')))['cuts']
wpath = os.path.join(film, 'src/words.json'); W = json.load(open(wpath))
shot = lambda t: max(k for k, c in enumerate(cuts) if c <= t) + 1
def cap(W, t):
    i = -1
    for k, w in enumerate(W):
        if w['s'] <= t + 0.02: i = k
        else: break
    if i < 0: return None
    nxt = W[i + 1]['s'] if i + 1 < len(W) else W[i]['e'] + 0.3
    if t > min(W[i]['e'] + 0.35, nxt): return None
    return W[i]['w'] or None
B = [dict(w, w='') if shot(w['s']) in drop else w for w in W]
bad = [f for a, b in P['keep_frames'] for f in range(a, b) if cap(W, f / fps) != cap(B, f / fps)]
print('stale caption frames:', bad)
if not bad: sys.exit(0)
runs = []
for f in bad:
    if runs and runs[-1][1] == f - 1: runs[-1][1] = f
    else: runs.append([f, f])
backup = wpath + '.full'; shutil.copy(wpath, backup)
try:
    json.dump(B, open(wpath, 'w'))
    for f in os.listdir(os.path.join(film, 'out')):
        if f.startswith('cappatch_'): os.remove(os.path.join(film, 'out', f))
    r = subprocess.run(['node', 'tools/render_ranges.mjs', 'cappatch', *[f'{a}-{b}' for a, b in runs]], cwd=film, capture_output=True, text=True)
    if r.returncode: print(r.stdout[-2000:], r.stderr[-3000:]); sys.exit(1)
finally:
    shutil.move(backup, wpath)
pd = os.path.join(short, 'patch'); os.makedirs(pd, exist_ok=True)
for f in os.listdir(pd): os.remove(os.path.join(pd, f))
for a, b in runs:
    src = os.path.join(film, 'out', f'cappatch_{a:04d}.mp4')
    for k in range(b - a + 1):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', f'select=eq(n\\,{k})', '-frames:v', '1', os.path.join(pd, f'{a + k:04d}.png')], check=True)
print('patched', sorted(os.listdir(pd)))
