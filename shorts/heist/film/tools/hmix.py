# python3 tools/imix.py -> public/mix.wav (and voice/stems/sfx.wav): the sandwich-heist soundtrack.
# Voice (voice/voice_tight.wav) + the approved score (../audio/score_v1.wav) + synthesised effects timed from voice/cues.json
# (run `node tools/dump_cues.mjs` first). Chain, as approved on the preview mix: voice loudnorm -14; score and effects +4 dB,
# ducked by the voice (sidechaincompress 0.04 / 3:1 / 30 ms / 500 ms); amix; limiter 0.89; loudnorm -14 LUFS, TP -1.2.
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
C = json.load(open(os.path.join(ROOT, 'voice/cues.json')))
DUR = C['duration']; N = int(DUR * SR); cuts = C['cuts']; A = C['anchors']
rng = np.random.default_rng(2003)
os.makedirs(os.path.join(ROOT, 'voice/stems'), exist_ok=True)

def bp(y, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), y)
def lp(y, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), y)
def hp(y, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), y)
def db(x): return 10 ** (x / 20)
def noise(d): return rng.standard_normal(int(d * SR))
def norm(y, peak_db): return y / (np.abs(y).max() + 1e-9) * db(peak_db)
bus = np.zeros(N)
def put(y, t, g=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(y)); a = max(0, i)
    bus[a:j] += y[a - i:j - i] * db(g)
def fade(y, a=0.05, b=0.2):
    n = len(y); e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] = np.linspace(1, 0, ib)
    return y * e

# shot n (1-based) runs from cuts[n-1] to cuts[n] (or the end)
def S(n): return cuts[n - 1]
def E(n): return cuts[n] if n < len(cuts) else DUR

# a soft air whoosh into every cut: band-passed noise swelling over 0.35 s
def whoosh(d=0.38):
    n = int(d * SR); x = np.linspace(0, 1, n)
    y = bp(noise(d), 300, 900) * (1 - x) + bp(noise(d), 900, 3200) * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -24)
for c in cuts[1:]: put(whoosh(), c - 0.34)

# beds -----------------------------------------------------------------
def hum(d, lvl=-36, f=50):   # a vault / fluorescent room hum
    t = np.linspace(0, d, int(d * SR)); y = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3)) * 0.6 + lp(noise(d), 300) * 0.8 + 0.06 * bp(noise(d), 3000, 7000)
    return fade(norm(y, lvl), 0.03, 0.06)
def room(d, lvl=-38):
    y = lp(noise(d), 260) * 2 + 0.05 * bp(noise(d), 2000, 5000); return fade(norm(y, lvl), 0.03, 0.06)
def rain(d, lvl=-30):   # drizzle on wet setts, a far car hiss
    t = np.linspace(0, d, int(d * SR)); y = hp(noise(d), 2500) * 0.5 + bp(noise(d), 300, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t))
    return fade(norm(y, lvl), 0.05, 0.1)
def traffic(d, lvl=-30):   # motorway: steady roar with passing swells
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1) ** 2) * 2
    return fade(norm(y, lvl), 0.05, 0.1)
def chirp(f, lvl=-34):
    d = 0.16; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(2 * np.pi * 20 * t))) / SR) * np.sin(np.pi * t / d), lvl)
def birds(d, seed=0):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * 1.6)):
        c = chirp(r.uniform(2800, 4200)); s = int(r.uniform(0, max(0.01, d - 0.2)) * SR); y[s:s + len(c)] += c[:len(y) - s]
    return y
VAULT = (1, 4, 8, 9, 10, 11, 12, 13, 14, 15, 27, 28)
for n in VAULT: put(hum(E(n) - S(n)), S(n))
for n in (3, 16): put(rain(E(n) - S(n)), S(n))
for n in (5, 6, 24): put(room(E(n) - S(n), -40), S(n))
for n in (7, 25): put(room(E(n) - S(n), -36), S(n))
for n in (22, 23): put(hum(E(n) - S(n), -40, 60), S(n))
put(room(E(26) - S(26), -38), S(26))
put(traffic(E(17) - S(17), -28), S(17)); put(traffic(E(18) - S(18), -34), S(18)); put(traffic(E(2) - S(2), -38), S(2))
for n in (19, 20, 21, 29): put(traffic(E(n) - S(n), -40), S(n)); put(birds(E(n) - S(n), n), S(n))

# events ---------------------------------------------------------------
def add(*ys):
    n = max(len(y) for y in ys); o = np.zeros(n)
    for y in ys: o[:len(y)] += y
    return o
def ping(f=900, d=0.9):
    t = np.linspace(0, d, int(d * SR)); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in (1, 2.4, 3.9))
def thump(f=90, lvl=-16, d=0.4):
    t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
def tick(lvl=-28):
    d = 0.03; return norm(hp(noise(d), 3000) * np.exp(-np.linspace(0, d, int(d * SR)) * 200), lvl)
def hiss(d, lvl=-22):   # aerosol spray
    t = np.linspace(0, d, int(d * SR)); return fade(norm(hp(noise(d), 4000) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t)), lvl), 0.02, 0.08)
def rip(d=0.45, lvl=-22):   # tape pulled off the roll
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 1500, 6000) * (1 + 0.8 * np.sign(np.sin(2 * np.pi * 70 * t)))
    return fade(norm(y, lvl), 0.01, 0.05)
def rustle(d=0.6, lvl=-24):   # a plastic bag
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 2000, 8000) * np.abs(bp(noise(d), 4, 20)) * 8
    return fade(norm(y, lvl), 0.02, 0.1)
def clunk(lvl=-12):   # the heavy door: a deep metal clunk and bolts drawing
    return norm(add(thump(55, 0, 0.9), 0.4 * ping(180, 0.9), 0.2 * ping(310, 0.9)), lvl)
def creak(d=1.6, f0=95, lvl=-24):
    t = np.linspace(0, d, int(d * SR)); f = f0 * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * t))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return fade(norm(bp(y, 80, 1400) * np.sin(np.pi * t / d), lvl), 0.05, 0.1)
def clatter(d, lvl=-24):   # metal drawers and boxes tumbling
    y = np.zeros(int(d * SR)); r = np.random.default_rng(7)
    for i in range(int(d * 9)):
        s = int(r.uniform(0, d - 0.3) * SR); c = norm(add(ping(r.uniform(500, 1600), 0.25), 0.4 * thump(r.uniform(120, 220), 0, 0.25)), -6 - r.uniform(0, 8))
        y[s:s + len(c)] += c[:len(y) - s]
    return fade(norm(y, lvl), 0.05, 0.2)
def engine(d, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); y = np.sign(np.sin(2 * np.pi * np.cumsum(38 + 6 * t / d * np.ones_like(t)) / SR)); return fade(norm(lp(y, 300) + 0.3 * lp(noise(d), 200), lvl), 0.2, 0.3)
def bark(lvl=-22):
    d = 0.22; t = np.linspace(0, d, int(d * SR)); f = 520 * (1 - 0.35 * t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * np.sin(4 * np.pi * np.cumsum(f) / SR) + bp(noise(d), 800, 3000) * 0.5
    return norm(y * np.sin(np.pi * t / d) ** 0.5 * np.exp(-t * 6), lvl)
def beep(f=1400, d=0.09, lvl=-28):
    t = np.linspace(0, d, int(d * SR)); return fade(norm(np.sin(2 * np.pi * f * t), lvl), 0.005, 0.01)
def steps(d, per=0.5, lvl=-30, lo=150, hi=1500):
    y = np.zeros(int(d * SR))
    for i in range(int(d / per)): s = int(i * per * SR); y[s:s + 2400] += (bp(noise(0.05), lo, hi) * np.exp(-np.arange(2400) / 300))[:len(y) - s]
    return norm(y, lvl)
# S1: a stone clinks in the spilled box; S2: the sandwich lands on leaves
put(norm(ping(2600, 0.4), -30), A['diamonds']); put(norm(bp(noise(0.3), 500, 4000) * np.exp(-np.linspace(0, 0.3, int(0.3 * SR)) * 15), -24), A['sandwich'])
# S4: the vault door boom on untouchable
put(clunk(-13), A['untouchable'])
# S6: the loupe clicks into the eye; S8 the pen clicks
put(tick(-26), A['dealer']); put(norm(add(tick(0), beep(2200, 0.04, 0)), -24), A['pen'])
# S9: soft footsteps down the stairs
put(steps(E(9) - S(9), 0.42, -30), S(9))
# S10-S12: the three tricks
put(hiss(1.0), A['hairspray'] + 0.05); put(rip(), A['black'] + 0.05); put(rip(0.3, -26), A['black'] + 0.6); put(rustle(), A['plastic'] + 0.05)
# S13: the door: dial clicks, clunk, a long heavy creak
for i in range(5): put(tick(-26), A['door'] + 0.12 * i)
put(clunk(-12), A['studied'] - 0.05); put(creak(1.5, 70, -22), A['studied'] + 0.2)
# S14: boxes drilled and drawers tumbling
put(clatter(E(14) - S(14) - 0.3), S(14) + 0.15)
# S15: a camera flash whine
put(beep(3200, 0.3, -32), A['police'] + 0.1)
# S16: bags into the boot, the boot slams
put(thump(120, -24), S(16) + 0.5); put(thump(110, -24), S(16) + 1.2); put(thump(80, -16), A['evidence'] + 0.1)
# S17: the car pulls in, the bags thud into the trees
put(engine(E(17) - S(17), -28), S(17))
for dt in (0.0, 0.35, 0.7): put(thump(70, -20), A['dumped'] + 0.25 + dt)
# S18: bags split, tapes clatter, the sandwich flops
put(rustle(0.5, -24), A['tapes'] - 0.1); put(norm(ping(700, 0.2), -28), A['tapes'] + 0.05); put(thump(160, -24, 0.2), A['sandwich2'] + 0.05)
# S19-S20: steps on leaves, the dog barks at the trash
put(steps(A['sick'] - S(19), 0.55, -30, 400, 5000), S(19)); put(bark(), A['sick'] + 0.1); put(bark(-24), A['trash'] + 0.15)
# S21: the phone dials
for i in range(6): put(beep(1200 + 150 * (i % 3), 0.08, -30), A['called'] - 0.2 + 0.13 * i)
# S22: receipts laid down; S23 a swab and the camera shutter
for i in range(3): put(norm(bp(noise(0.12), 2000, 6000) * np.exp(-np.linspace(0, 0.12, int(0.12 * SR)) * 30), -30), A['receipts'] + 0.35 * i)
put(norm(add(tick(0), thump(400, 0, 0.1)), -24), A['sandwich3'])
# S24: a far siren on upstairs2
def siren(d, lvl=-32):
    t = np.linspace(0, d, int(d * SR)); f = 700 + 250 * np.sign(np.sin(2 * np.pi * 0.9 * t)); return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR), lvl), 0.3, 0.3)
put(siren(E(24) - A['upstairs2'] + 1.0), A['upstairs2'] - 0.2)
# S25: cuffs click on arrested
put(norm(add(tick(0), 0.6 * ping(3000, 0.2)), -20), A['arrested'] + 0.05); put(norm(add(tick(0), 0.6 * ping(3200, 0.2)), -22), A['arrested'] + 0.3)
# S26: the cell gate slides and slams on ten, a dull thud on prison
put(creak(0.4, 220, -28), A['ten'] - 0.35); put(clunk(-13), A['ten'] + 0.05); put(thump(60, -22), A['prison'])
# S27-S28: an empty drawer creaks shut in the silent vault
put(creak(0.6, 260, -34), A['never'])
# S29: the bin lid
put(norm(add(thump(140, 0, 0.3), 0.5 * ping(900, 0.4)), -22), A['litter'] + 0.05)

def w(p, y):
    d = (np.clip(np.repeat(y[:, None], 2, 1), -1, 1) * 32767).astype(np.int16)
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
sfx = os.path.join(ROOT, 'voice/stems/sfx.wav'); w(sfx, bus)
voice = os.path.join(ROOT, '../voice/voice_tight.wav'); score = os.path.join(ROOT, '../audio/score_v1.wav')
out = os.path.join(ROOT, 'public/mix.wav')
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=7,apad=whole_dur={DUR + 3:.3f},asplit=2[v][key];"
      f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume=4dB,apad=whole_dur={DUR + 3:.3f}[m];[2:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={DUR + 3:.3f}[x];"
      f"[m][x]amix=inputs=2:normalize=0[bed];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500:knee=4[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,atrim=0:{DUR:.3f},aresample={SR}[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', score, '-i', sfx, '-filter_complex', fc, '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_s16le', out], check=True)
r = subprocess.run(['ffmpeg', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))
