# Rebuild a project's voice/voice_tight.wav from its ElevenLabs take, finding the tempo and take whose word timings match the
# committed voice/voice_tight_final.json (so picture and voice stay in sync). The committed json is restored afterwards.
#   py -3.12 tools/v2/rebuild_voice.py <project dir>
import json, os, shutil, subprocess, sys, glob
P = os.path.abspath(sys.argv[1]); V = os.path.join(P, 'voice'); T3 = os.path.join(P, 'tools', 'tighten3.py')
ref = json.load(open(os.path.join(V, 'voice_tight_final.json')))
keep = os.path.join(V, '_final_ref.json'); shutil.copy(os.path.join(V, 'voice_tight_final.json'), keep)
best = None
takes = sorted(glob.glob(os.path.join(V, 'take_v*.mp3')))
for take in takes:
    aw = take.replace('.mp3', '_alignwords.json')
    if not os.path.exists(aw) or len(json.load(open(aw))) != len(ref): continue
    def err(tp):
        out = os.path.join(V, 'voice_tight.wav')
        subprocess.run(['py', '-3.12', T3, take, aw, out, f'{tp:.3f}'], check=True, capture_output=True)
        W = json.load(open(os.path.join(V, 'voice_tight_final.json')))
        return max(abs(a['s'] - b['s']) for a, b in zip(W, ref))
    # coarse then fine search on the tempo
    cand = [(err(tp), tp) for tp in [1.0 + 0.02 * k for k in range(14)]]
    e0, t0 = min(cand)
    for tp in [t0 + 0.005 * k for k in range(-4, 5)]:
        e = err(tp)
        if e < e0: e0, t0 = e, tp
    if best is None or e0 < best[0]: best = (e0, t0, take, aw)
e0, t0, take, aw = best
subprocess.run(['py', '-3.12', T3, take, aw, os.path.join(V, 'voice_tight.wav'), f'{t0:.3f}'], check=True, capture_output=True)
shutil.copy(keep, os.path.join(V, 'voice_tight_final.json')); os.remove(keep)
print(json.dumps({'project': os.path.basename(P), 'take': os.path.basename(take), 'tempo': round(t0, 3), 'max_err_s': round(e0, 4)}))
