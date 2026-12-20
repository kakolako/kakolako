# python3 tools/kmix.py -> public/mix.wav (and voice/stems/sfx.wav): the van Meegeren soundtrack.
# Voice (../voice/voice_tight.wav) + the score (../audio/score_v1.wav) + synthesised effects timed from voice/cues.json
# (run `node tools/dump_cues.mjs` first). Chain as in the other films: voice loudnorm -14; score and effects ducked by the voice
# (sidechaincompress 0.04 / 3:1 / 30 ms / 500 ms); amix; limiter 0.89; loudnorm -14 LUFS, TP -1.2.
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
C = json.load(open(os.path.join(ROOT, 'voice/cues.json')))
DUR = C['duration']; N = int(DUR * SR); cuts = C['cuts']; A = C['anchors']
rng = np.random.default_rng(1945)
os.makedirs(os.path.join(ROOT, 'voice/stems'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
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
def S(n): return cuts[n - 1]
def E(n): return cuts[n] if n < len(cuts) else DUR
def add(*ys):
    n = max(len(y) for y in ys); o = np.zeros(n)
    for y in ys: o[:len(y)] += y
    return o

# a soft whoosh into every cut except the hard ones
def whoosh(d=0.3):
    n = int(d * SR); x = np.linspace(0, 1, n); y = bp(noise(d), 300, 900) * (1 - x) + bp(noise(d), 900, 3200) * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -28)
for n, c in enumerate(cuts[1:], 2):
    if n not in (3, 9, 12): put(whoosh(), c - 0.26)

# ---------------------------------------------------------------- beds
def tone(d, lvl=-36, lo=60, hi=500):   # a room's air
    return fade(norm(bp(noise(d), lo, hi) + 0.2 * hp(noise(d), 3000), lvl), 0.05, 0.1)
def drips(d, lvl=-30, seed=0):         # water dripping in a stone store, with echo
    r = np.random.default_rng(seed); y = np.zeros(int(d * SR))
    for i in range(int(d * 1.5)):
        tt_ = np.linspace(0, 0.12, int(0.12 * SR)); f = r.uniform(900, 1700) * (1 + 1.5 * tt_)
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ * 40); s_ = int(r.uniform(0, d - 0.2) * SR); y[s_:s_ + len(c)] += c[:len(y) - s_]
    e = np.zeros_like(y); dl = int(0.19 * SR); e[dl:] = y[:-dl] * 0.4; return norm(y + e, lvl)
def murmur(d, lvl=-34):                # a gallery's hush: low voices far off, no words
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 180, 900) * (0.6 + 0.4 * np.abs(bp(noise(d), 2, 6)) * 5); return fade(norm(y, lvl), 0.1, 0.2)
def tick(d, lvl=-30, per=0.5):        # a clock
    y = np.zeros(int(d * SR))
    for i in range(int(d / per)):
        s_ = int(i * per * SR); k = bp(noise(0.02), 2000, 6000) * np.exp(-np.arange(int(0.02 * SR)) / 80) * (1 if i % 2 else 0.7); y[s_:s_ + len(k)] += k[:len(y) - s_]
    return norm(y, lvl)
for n in (1, 2, 13, 14, 24): put(tone(E(n) - S(n), -36), S(n)); put(tick(E(n) - S(n), -34), S(n))
for n in (17, 18, 19): put(tone(E(n) - S(n), -38, 40, 300), S(n)); put(tick(E(n) - S(n), -36), S(n))
for n in (3, 4): put(tone(E(n) - S(n), -32, 40, 260), S(n)); put(drips(E(n) - S(n), -32, n), S(n))
for n in (7, 8, 9, 10, 12): put(tone(E(n) - S(n), -36, 50, 400), S(n)); put(tick(E(n) - S(n), -33, 1.0), S(n))
for n in (5, 6, 11, 15, 16, 20, 21, 23): put(murmur(E(n) - S(n), -34), S(n))
put(tone(E(22) - S(22), -36), S(22))

# ---------------------------------------------------------------- events
def thump(f=90, lvl=-16, d=0.4):
    t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
def steps(d, per=0.6, lvl=-30, lo=150, hi=1600):
    y = np.zeros(int(d * SR))
    for i in range(max(1, int(d / per))):
        s_ = int(i * per * SR); k = bp(noise(0.08), lo, hi) * np.exp(-np.arange(int(0.08 * SR)) / 500) * (1 + (i % 2) * 0.2); y[s_:s_ + len(k)] += k[:len(y) - s_]
    return norm(y, lvl)
def creak(d=0.7, lvl=-22):    # wood prised apart: a crate lid
    t = np.linspace(0, d, int(d * SR)); f = 140 + 90 * np.sin(2 * np.pi * 1.3 * t); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.abs(bp(noise(d), 8, 30)) * 6)
    return fade(norm(bp(y, 300, 2500) + bp(noise(d), 1500, 5000) * 0.3, lvl), 0.02, 0.15)
def slap(lvl=-12):            # a file slapped onto a desk
    d = 0.35; t = np.linspace(0, d, int(d * SR)); return norm(bp(noise(d), 300, 6000) * np.exp(-t * 35) + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 30) * 0.6, lvl)
def brushstroke(d=0.3, lvl=-30):
    t = np.linspace(0, d, int(d * SR)); return fade(norm(bp(noise(d), 1500, 6000) * np.sin(np.pi * t / d), lvl), 0.01, 0.05)
def scrape(d, lvl=-22):
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 1200, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.5 * t))); return fade(norm(y, lvl), 0.02, 0.1)
def roar(d, lvl=-22):         # the oven: a low gas-fire roar and a click of the door
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 400) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.9 * t)) + bp(noise(d), 600, 2000) * 0.2; return fade(norm(y, lvl), 0.2, 0.3)
def cheer(d, lvl=-20):        # a small crowd cheering and clapping, no words
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 400, 3000) * np.minimum(1, t / 0.3)
    cl = np.zeros_like(y); r = np.random.default_rng(7)
    for i in range(int(d * 22)):
        s_ = int(r.uniform(0, d - 0.05) * SR); k = bp(noise(0.03), 800, 5000) * np.exp(-np.arange(int(0.03 * SR)) / 120); cl[s_:s_ + len(k)] += k[:len(cl) - s_] * r.uniform(0.5, 1.2)
    return fade(norm(y * 0.6 + cl, lvl), 0.05, 0.3)
def chuckle(d, lvl=-26, f0=180):   # two men laughing, as rhythmic voiced bursts (no words)
    y = np.zeros(int(d * SR))
    for i in range(int(d / 0.16)):
        dd = 0.1; t = np.linspace(0, dd, int(dd * SR)); c = bp(np.sign(np.sin(2 * np.pi * f0 * (1 + 0.1 * (i % 3)) * t)), 300, 2500) * np.sin(np.pi * t / dd); s_ = int(i * 0.16 * SR); y[s_:s_ + len(c)] += c[:len(y) - s_]
    return fade(norm(y, lvl), 0.02, 0.2)
def pen(d, lvl=-32):          # the witness writing
    t = np.linspace(0, d, int(d * SR)); y = hp(noise(d), 3000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 2.2 * t))); return fade(norm(y, lvl), 0.05, 0.1)
# S1, S13, S24: brush on canvas, the witness's pencil
for n in (1, 13, 17, 24):
    k = S(n) + 0.3
    while k < E(n) - 0.3: put(brushstroke(0.25, -30), k); k += 0.55
put(pen(E(1) - S(1), -34), S(1)); put(pen(E(13) - S(13), -33), S(13))
# S3-S4: footsteps on stone, the crate lid creaks off on "find"
put(steps(E(3) - S(3), 0.45, -26, 150, 2500), S(3)); put(creak(0.8, -18), A['find'] - 0.35); put(thump(90, -22, 0.4), A['find'] + 0.45)
# S7: the file slapped down; S12: the officers laugh
put(slap(-12), A['traced'] - 0.01)
put(chuckle(E(12) - S(12), -24, 170), S(12)); put(chuckle(E(12) - S(12), -27, 220), S(12) + 0.05)
# S15: the critics' scoff (a short laugh)
put(chuckle(0.6, -28, 200), A['worthless'] - 0.05)
# S18: scraping; S19: the oven roar and a door clank
put(scrape(E(18) - S(18) - 0.2, -24), S(18) + 0.15)
put(roar(E(19) - S(19), -22), S(19)); put(thump(240, -22, 0.25), S(19) + 0.05)
# S21: the expert's gasp is the music; S23: the crowd cheers
put(cheer(E(23) - S(23) + 0.4, -20), S(23) - 0.05)


def w(p, y):
    d = (np.clip(np.repeat(y[:, None], 2, 1), -1, 1) * 32767).astype(np.int16)
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
sfx = os.path.join(ROOT, 'voice/stems/sfx.wav'); w(sfx, bus)
voice = os.path.join(ROOT, '../voice/voice_tight_lead1s.wav'); score = os.path.join(ROOT, '../audio/score_v1.wav')
out = os.path.join(ROOT, 'public/mix.wav')
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=7,apad=whole_dur={DUR + 3:.3f},asplit=2[v][key];"
      f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume=4dB,apad=whole_dur={DUR + 3:.3f}[m];[2:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={DUR + 3:.3f}[x];"
      f"[m][x]amix=inputs=2:normalize=0[bed];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500:knee=4[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,atrim=0:{DUR:.3f},aresample={SR}[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', score, '-i', sfx, '-filter_complex', fc, '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_s16le', out], check=True)
r = subprocess.run(['ffmpeg', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))
