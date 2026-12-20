# python3 tools/kmix.py -> public/mix.wav (and voice/stems/sfx.wav): the Koepcke soundtrack.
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
rng = np.random.default_rng(1971)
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
    if n not in (3, 7): put(whoosh(), c - 0.26)

# ---------------------------------------------------------------- beds
def wind(d, lvl=-26, gust=0.5):   # rushing air: the fall
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 200, 2200) * (0.7 + gust * np.sin(2 * np.pi * 0.7 * t) ** 2) + hp(noise(d), 3000) * 0.25
    return fade(norm(y, lvl), 0.05, 0.1)
def drone(d, lvl=-28, f=70):      # turboprop drone and cabin air
    t = np.linspace(0, d, int(d * SR)); y = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in (1, 2, 3, 4)) * (0.8 + 0.2 * np.sin(2 * np.pi * 3.1 * t)) + lp(noise(d), 500) * 0.8
    return fade(norm(y, lvl), 0.05, 0.1)
def jungle(d, lvl=-30, seed=0, density=1.0):   # insects, a distant bird or two, a frog
    r = np.random.default_rng(seed); t = np.linspace(0, d, int(d * SR))
    y = bp(noise(d), 3200, 6500) * (0.45 + 0.35 * np.sin(2 * np.pi * 0.31 * t + seed) ** 2) + lp(noise(d), 600) * 0.25
    for i in range(int(d * 1.1 * density)):
        f0 = r.uniform(1600, 3200); dd = r.uniform(0.12, 0.35); tt_ = np.linspace(0, dd, int(dd * SR)); f = f0 * (1 + r.uniform(-0.4, 0.5) * tt_ / dd)
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / dd) * r.uniform(0.15, 0.6)
        s = int(r.uniform(0, max(0.01, d - 0.4)) * SR); y[s:s + len(c)] += c[:len(y) - s]
    return fade(norm(y, lvl), 0.05, 0.12)
def rain(d, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); y = hp(noise(d), 2200) * 0.6 + bp(noise(d), 300, 1500) * (0.5 + 0.2 * np.sin(2 * np.pi * 0.2 * t)); return fade(norm(y, lvl), 0.06, 0.2)
def creek(d, lvl=-30, k=1.0):     # a burbling creek: band noise with slow ripples
    t = np.linspace(0, d, int(d * SR)); m = 0.55 + 0.45 * np.abs(bp(noise(d), 2, 14)) * 6
    y = bp(noise(d), 500, 3500) * np.clip(m, 0, 1.6) * k + hp(noise(d), 4500) * 0.12; return fade(norm(y, lvl), 0.06, 0.15)
def river(d, lvl=-30): return fade(norm(lp(noise(d), 700) * 1.5 + bp(noise(d), 700, 2400) * 0.35, lvl), 0.06, 0.15)
def buzz(d, lvl=-30):             # flies
    t = np.linspace(0, d, int(d * SR)); y = np.sin(2 * np.pi * np.cumsum(190 + 40 * np.sin(2 * np.pi * 7 * t) + 25 * np.sin(2 * np.pi * 2.3 * t)) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t)); y += 0.5 * np.sin(2 * np.pi * np.cumsum(240 + 60 * np.sin(2 * np.pi * 5 * t)) / SR)
    return fade(norm(bp(y, 150, 900), lvl), 0.15, 0.3)
def birds(d, seed=0):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * 1.2)):
        f0 = r.uniform(2400, 4200); dd = 0.14; t = np.linspace(0, dd, int(dd * SR)); c = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * np.sin(2 * np.pi * 22 * t))) / SR) * np.sin(np.pi * t / dd)
        s = int(r.uniform(0, max(0.01, d - 0.3)) * SR); y[s:s + len(c)] += c[:len(y) - s] * 0.4
    return norm(y, -34)

# shots: 1-2 fall, 3 cruise, 4 cabin, 5-6 storm and fall, 7-9 jungle, 10-13 rain then clear, 14-15 memory, 16 aerial, 17-18 water, 19-21 hut, 22 canoe
put(wind(E(2) - S(1), -27), S(1))
put(drone(E(3) - S(3), -28, 78), S(3)); put(drone(E(4) - S(4), -33, 60), S(4))
put(drone(E(5) - S(5), -26, 74), S(5)); put(wind(E(6) - S(6), -22, 0.9), S(6))
put(jungle(E(9) - S(7), -30, 1), S(7))
put(rain(E(12) - S(10), -25), S(10)); put(jungle(E(12) - S(10), -36, 2, 0.5), S(10))
put(rain(1.2, -28), S(13)); put(jungle(E(13) - S(13), -32, 3), S(13))
put(jungle(E(15) - S(14), -32, 4), S(14)); put(creek(E(15) - S(15), -24, 1.0), S(15)); put(creek(E(14) - S(14), -36, 0.7), S(14))
put(jungle(E(16) - S(16), -34, 5, 0.6), S(16)); put(creek(E(16) - S(16), -30, 0.8), S(16))
put(creek(E(17) - S(17), -25, 1.1), S(17)); put(river(E(18) - S(18), -24), S(18))
for n in (19, 20, 21): put(river(E(n) - S(n), -34), S(n)); put(jungle(E(n) - S(n), -32, 6 + n), S(n))
put(river(E(22) - S(22), -34), S(22)); put(birds(E(22) - S(22), 22), S(22))
put(jungle(E(8) - S(8), -28, 8), S(8)); put(jungle(E(9) - S(9), -30, 9), S(9))

# ---------------------------------------------------------------- events
def thump(f=90, lvl=-16, d=0.4):
    t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
def thunder(d=2.4, lvl=-14):
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 260) * np.exp(-t * 1.2) * (1 + 0.5 * np.sin(2 * np.pi * 2.6 * t)); y += bp(noise(d), 80, 800) * np.exp(-t * 6) * 0.5
    return norm(y, lvl)
def tear(d=1.0, lvl=-12):     # metal screaming apart
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 1200, 7000) * (1 + np.sign(np.sin(2 * np.pi * (60 + 80 * t / d) * t))) * np.exp(-t * 2.2) + lp(noise(d), 300) * np.exp(-t * 5)
    return fade(norm(y, lvl), 0.005, 0.3)
def crash(d=1.2, lvl=-12):    # branches and a heavy impact
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 500) * np.exp(-t * 7) + bp(noise(d), 800, 5000) * np.exp(-t * 14) * 0.7
    return norm(y + np.sin(2 * np.pi * 55 * t) * np.exp(-t * 8), lvl)
def steps(d, per=0.6, lvl=-30, lo=150, hi=1600, wet=False):
    y = np.zeros(int(d * SR))
    for i in range(max(1, int(d / per))):
        s = int(i * per * SR); k = bp(noise(0.08), lo, hi) * np.exp(-np.arange(int(0.08 * SR)) / 500) * (1 + (i % 2) * 0.2)
        if wet: k = k + hp(noise(0.08), 1500) * np.exp(-np.arange(int(0.08 * SR)) / 900) * 0.5
        y[s:s + len(k)] += k[:len(y) - s]
    return norm(y, lvl)
def splash(d=0.5, lvl=-22):
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 500, 5000) * (np.exp(-t * 9) + 0.3 * np.abs(bp(noise(d), 3, 12)) * 4 * np.exp(-t * 3)); return fade(norm(y, lvl), 0.005, 0.1)
def strokes(d, per=0.55, lvl=-28):
    y = np.zeros(int(d * SR))
    for i in range(max(1, int(d / per))):
        s = int(i * per * SR); k = splash(0.4, 0)[: int(0.4 * SR)] * 0.8; y[s:s + len(k)] += k[:len(y) - s]
    return norm(y, lvl)
def paddle(d, lvl=-30):
    y = np.zeros(int(d * SR))
    for i in range(max(1, int(d / 0.85))):
        s = int(i * 0.85 * SR); k = lp(bp(noise(0.3), 300, 2400) * np.exp(-np.linspace(0, 0.3, int(0.3 * SR)) * 9), 2400); y[s:s + len(k)] += k[:len(y) - s]
    return norm(y, lvl)
def scratch(d=0.18, lvl=-24):   # a mark cut into wood
    t = np.linspace(0, d, int(d * SR)); return fade(norm(bp(noise(d), 1500, 7000) * (1 + np.sin(2 * np.pi * 60 * t)), lvl), 0.005, 0.05)

# S1: the seat row falls; S5 thunder and the plane tearing apart on "tore"; S6 the tumble
put(thunder(1.8, -22), A['storm'] - 0.35); put(thunder(1.6, -20), A['tore'] - 0.9)
put(tear(1.4, -9), A['tore'] - 0.02); put(thump(70, -10, 0.6), A['tore'] + 0.05); put(thunder(2.4, -12), A['tore'] + 0.1)
put(thunder(2.0, -18), A['strapped'] - 0.2)
# S7: she lands: a crash into branches and a thud, right at the cut; then the first birds as she wakes
put(crash(1.3, -12), S(7) - 0.1); put(thump(60, -14, 0.5), S(7) + 0.05); put(birds(3.0, 3), A['woke'] + 0.4)
# S9: she gets up: leaf rustle and a step
put(steps(0.9, 0.5, -30, 200, 3000), S(9) + 0.1)
# S10: scratching a mark; the trudge in mud; S11 hungry breaths are not sounded; S12 flies
put(scratch(0.2, -22), S(10) + 0.1); put(scratch(0.2, -26), S(10) + 0.45)
put(steps(E(11) - S(10), 0.8, -32, 100, 1200, True), S(10))
put(buzz(E(12) - S(12) + 0.2, -22), S(12) - 0.1)
# S13: the rain stops on "stopped"
put(norm(hp(noise(0.5), 3000) * np.exp(-np.linspace(0, 0.5, int(0.5 * SR)) * 8), -34), A['stopped'])
# S17-S18: wading and swimming
put(steps(E(17) - S(17), 0.75, -24, 200, 2500, True), S(17)); put(splash(0.5, -22), S(17) + 0.3)
put(strokes(E(18) - S(18), 0.55, -22), S(18))
# S19: she scrambles up the bank; S20 the men come: steps and a call; S21 a post scratch for each of eleven marks is too much: one
put(steps(1.0, 0.45, -28, 200, 2600, True), S(19)); put(steps(1.8, 0.55, -30, 200, 3000), S(20) + 0.5)
put(scratch(0.2, -24), S(21) + 0.1)
# S22: the canoe on the river
put(paddle(E(22) - S(22), -30), S(22)); put(birds(E(22) - S(22), 5), S(22) + 0.4)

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
