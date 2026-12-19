# python3 tools/gmix.py -> public/mix.wav (and voice/stems/sfx.wav): the Ghost Army soundtrack.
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
rng = np.random.default_rng(1944)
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

# beds ----------------------------------------------------------------
def room(d, lvl=-38):
    y = lp(noise(d), 260) * 2 + 0.05 * bp(noise(d), 2000, 5000); return fade(norm(y, lvl), 0.03, 0.06)
def wind(d, lvl=-34):   # open field air: a soft low wash with slow gusts
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 120, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + 1) ** 2)
    return fade(norm(y, lvl), 0.05, 0.1)
def chirp(f, lvl=-34):
    d = 0.16; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(2 * np.pi * 20 * t))) / SR) * np.sin(np.pi * t / d), lvl)
def birds(d, seed=0, rate=1.6):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * rate)):
        c = chirp(r.uniform(2800, 4200)); s = int(r.uniform(0, max(0.01, d - 0.2)) * SR); y[s:s + len(c)] += c[:len(y) - s]
    return y
def crickets(d, lvl=-36, seed=0):   # night: a pulsing cricket bed
    t = np.linspace(0, d, int(d * SR)); y = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t + seed)) ** 2
    return fade(norm(y + 0.2 * hp(noise(d), 5000), lvl), 0.05, 0.1)
def murmur(d, lvl=-32):   # café: far voices and crockery
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 250, 1100) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 0.7 * t)))
    return fade(norm(y, lvl), 0.05, 0.1)
def water(d, lvl=-34):   # a broad river at night: a low wash with lapping
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 400) * 1.5 + bp(noise(d), 600, 2000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.6 * t) ** 2) * 0.4
    return fade(norm(y, lvl), 0.05, 0.1)
def fire(d, lvl=-36):   # a far town burning: crackle over a dull roar
    y = lp(noise(d), 200) * 2
    r = np.random.default_rng(3)
    for i in range(int(d * 30)): s = int(r.uniform(0, d - 0.02) * SR); y[s:s + 300] += hp(noise(0.00625), 2000) * r.uniform(0.5, 2)
    return fade(norm(y, lvl), 0.05, 0.1)
FIELD_DAY = (1, 2, 4, 5, 6, 9, 15, 16, 17, 18, 29)
for n in FIELD_DAY: put(wind(E(n) - S(n), -36), S(n)); put(birds(E(n) - S(n), n, 1.4), S(n), -4)
for n in (10, 19, 21): put(crickets(E(n) - S(n), -38, n), S(n)); put(wind(E(n) - S(n), -40), S(n))
put(birds(E(20) - S(20), 20, 2.2), S(20), -6); put(wind(E(20) - S(20), -38), S(20))
for n in (3, 7, 8, 11, 13): put(room(E(n) - S(n), -40), S(n))
put(room(E(12) - S(12), -36), S(12)); put(murmur(E(14) - S(14)), S(14))
for n in (22, 23, 24, 25): put(water(E(n) - S(n), -36), S(n)); put(fire(E(n) - S(n), -40), S(n))
for n in (26, 27): put(water(E(n) - S(n), -38), S(n)); put(birds(E(n) - S(n), n, 1.2), S(n), -6)
put(room(E(28) - S(28), -38), S(28))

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
# S1: footsteps in wet grass under the load
def swish(lvl=-34):
    d = 0.18; return norm(bp(noise(d), 1500, 6000) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2, lvl)
for i in range(4): put(swish(), 0.25 + i * 0.55)
# S2 / S9 / S19: the compressor hiss as the rubber swells
def air(d, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); y = hp(noise(d), 2500) * (0.85 + 0.15 * np.sin(2 * np.pi * 31 * t)) + 0.4 * lp(np.sign(np.sin(2 * np.pi * 24 * t)), 200)
    return fade(norm(y, lvl), 0.05, 0.15)
put(air(E(2) - S(2), -28), S(2)); put(air(A['air'] - S(9) + 0.1, -26), S(9))
for k in range(6): put(air(0.7, -32), S(19) + 0.1 + k * 0.3)
# S5: a rubber squeak as the gun barrel droops on BALLOONS
def squeak(d=0.35, f0=700, lvl=-24):
    t = np.linspace(0, d, int(d * SR)); f = f0 * (1 - 0.4 * t / d); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d)
    return fade(norm(bp(y, 300, 2500), lvl), 0.01, 0.05)
put(squeak(), A['BALLOONS'] + 0.02)
# the soft barrel slips out of his hand and slaps the nose and the grass
put(thump(140, -26, 0.22), A['BALLOONS'] + 0.27)
# S9: the slap on the rubber flank, then a wobbling boing
def boing(d=0.5, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * (110 + 30 * np.sin(2 * np.pi * 9 * t)) * t) * np.exp(-t * 7), lvl)
put(thump(140, -20, 0.2), A['air'] - 0.04); put(boing(), A['air'])
# S10: the recorded engines through the horn: a big low tank rumble with clatter
def tanks(d, lvl=-24):
    t = np.linspace(0, d, int(d * SR)); y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(32 + 4 * np.sin(2 * np.pi * 0.4 * t)) / SR)), 260) + 0.5 * bp(noise(d), 700, 2400) * np.abs(np.sin(2 * np.pi * 7 * t))
    return fade(norm(y, lvl), 0.15, 0.4)
put(tanks(E(10) - A['blasting'] + 0.2, -24), A['blasting'] - 0.1)
# S11: the Morse key under his finger (22 Hz taps, gated as in the picture); S12: the same, faint, in the German's headphones
def morse(d, lvl, f=700):
    t = np.linspace(0, d, int(d * SR)); gate = (np.sin(2 * np.pi * 3.5 * t) > -0.2) * (np.sin(2 * np.pi * 1.1 * t + 1) > -0.6)
    return fade(norm(np.sin(2 * np.pi * f * t) * gate, lvl), 0.01, 0.05)
put(morse(E(11) - S(11) - 0.25, -30), S(11) + 0.25); put(morse(E(12) - S(12), -36, 760), S(12))
# S13: the thread drawn through cloth
for i in range(2): put(norm(bp(noise(0.25), 3000, 8000) * np.linspace(1, 0, int(0.25 * SR)), -36), S(13) + 0.3 + 0.45 * i)
# S14: a cup set down
put(norm(add(ping(2400, 0.3), 0.5 * ping(3100, 0.3)), -34), S(14) + 0.4)
# S15: a bicycle bell and ticking chains
def bell(lvl=-30):
    d = 0.8; t = np.linspace(0, d, int(d * SR)); return norm((np.sin(2 * np.pi * 2100 * t) + 0.6 * np.sin(2 * np.pi * 3300 * t)) * np.exp(-t * 6), lvl)
put(bell(), S(15) + 0.4); put(bell(-32), S(15) + 0.62)
for i in range(int((E(15) - S(15)) / 0.11)): put(tick(-40), S(15) + i * 0.11)
# S18: the bike goes over on "strong"
put(norm(add(thump(120, 0, 0.3), 0.7 * ping(1300, 0.4), 0.4 * ping(2100, 0.3)), -22), A['strong'] + 0.38)
put(bell(-36), A['strong'] + 0.45)
# S20: the skin flops down; the roll lands in the truck bed; the truck pulls away
put(thump(90, -24, 0.3), A['up'] + 0.62); put(norm(add(thump(70, 0, 0.4), bp(noise(0.3), 300, 1500) * 0.4), -20), A['up'] + 0.62)
def truck(d, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); f = 40 + 25 * np.clip(t / 1.2, 0, 1); y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300) + 0.25 * lp(noise(d), 300)
    return fade(norm(y * (1 - 0.6 * np.clip((t - 0.8) / (d - 0.8 + 1e-6), 0, 1)), lvl), 0.1, 0.3)
put(truck(E(20) - A['drove'] + 0.1), A['drove'] + 0.05)
# S21: the far guns at the front, each flash and its rumble (delayed by distance)
def rnd(i):
    x = np.sin(i * 127.1 + 311.7) * 43758.5453; return x - np.floor(x)
def boom(lvl=-20, f=45, d=1.6):
    t = np.linspace(0, d, int(d * SR)); return norm(lp(noise(d), 160) * np.exp(-t * 3) * 2 + np.sin(2 * np.pi * f * t) * np.exp(-t * 6), lvl)
for k in range(22):
    a = S(21) + 0.05 + k * 0.115 + rnd(k * 2.3) * 0.08
    if k % 3 == 0: put(boom(-30 - 4 * rnd(k)), a + 0.6)
# S24: the speakers play the artillery; the flash pots pop along the bank
for a in (A['roar'] - 0.05, A['artillery'] - 0.05, A['wrongPlace'] + 0.05, A['wrongPlace'] + 0.5):
    put(boom(-18, 50, 1.4), a); put(norm(add(bp(noise(0.08), 800, 5000), thump(200, 0, 0.1)), -24), a + 0.02)
# S25: the German guns fire (FIRE) and the shells land on the rubber tanks (HITS)
for a in (A['aimed'] - 0.02, A['aimed'] + 0.55, A['everything'] + 0.15, A['everything'] + 0.7):
    put(norm(add(boom(0, 38, 1.8), 0.6 * bp(noise(0.12), 500, 4000)), -15), a)
for a in (A['aimed'] + 0.35, A['aimed'] + 0.8, A['everything'] + 0.5, A['everything'] + 0.9, A['everything'] + 1.05):
    put(boom(-24, 55, 1.2), a + 0.15)
# S26: tank tracks clanking on the pontoon treadway
def clank(d, lvl=-32):
    y = np.zeros(int(d * SR))
    for i in range(int(d / 0.09)): s = int(i * 0.09 * SR); c = norm(ping(900 + 200 * (i % 3), 0.08), -6); y[s:s + len(c)] += c[:len(y) - s]
    return fade(norm(y + 0.5 * lp(noise(d), 180), lvl), 0.2, 0.3)
put(clank(E(26) - S(26)), S(26))
# S27: pencil on paper
for i in range(5): put(norm(bp(noise(0.2), 2500, 7000) * np.sin(np.pi * np.linspace(0, 1, int(0.2 * SR))), -36), S(27) + 0.2 + i * 0.32)
# S28: the box slides home and bumps the back of the shelf
put(norm(bp(noise(0.45), 200, 1500) * np.linspace(0.4, 1, int(0.45 * SR)), -30), A['stayed']); put(thump(110, -22, 0.25), A['stayed'] + 0.5)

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
