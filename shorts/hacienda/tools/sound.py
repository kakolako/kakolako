# The painted tires soundtrack, fully synthesised (original, no samples): python3 tools/sound.py
#  score: a 1958 desert-road swing in E minor blues at 132 bpm. A walking upright bass and brushes that never let go, a twangy tremolo
#  guitar riff, finger snaps, vibraphone answers. Day 36 thins to a heartbeat bass and one vibe note; day 39 is cold and low; the brass
#  and full kit come in on the record; "if he cheated" turns minor and mean; the riff returns in E major for the last lines.
#  effects: propeller and engine, wind, road, brush strokes, neon buzz, slot machine bells, crosses on the board, tyre screech,
#  crowd-free airfield, pump strokes, whooshes on cuts.
#  mix: voice -14 LUFS; music + effects ducked by the voice (0.04 / 3:1 / 30 ms / 500 ms), bed ~11-12 LU under, -14 LUFS, TP < -1.
import json, os, re, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'film/voice/cues.json'))); W = json.load(open(os.path.join(ROOT, 'film/src/words.json')))
DUR = C['duration']; CUT = C['cuts'] + [C['duration']]; SOFT = set(C['soft']); A = C['anchors']
cut = lambda n: CUT[n - 1]
N = int((DUR + 0.5) * SR); rng = np.random.default_rng(1958); BT = 60 / 132
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(max(1, int(d * SR))) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
noise = lambda d: rng.standard_normal(max(1, int(d * SR)))
def env(L, a, r):
    e = np.ones(L); a = min(L, max(1, int(a * SR))); r = min(L, max(1, int(r * SR))); e[:a] = np.linspace(0, 1, a); e[L - r:] *= np.linspace(1, 0, r); return e
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
MUS = np.zeros((N, 2)); REV = np.zeros((N, 2)); FX = np.zeros((N, 2))
def put(bus, t0, x, g=1.0, pan=0.0, send=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; s = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    bus[i:i + len(x)] += s
    if send: REV[i:i + len(x)] += s * send
# ---- instruments
def bass(m, d=0.42, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.02 * np.exp(-t * 40)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.exp(-t * 4.2) * env(len(t), 0.004, 0.06) * 0.42 * g + lp(noise(d), 1200) * np.exp(-t * 130) * 0.12 * g
def twang(m, d=0.6, g=1.0, bend=0.0):   # tremolo guitar
    t = tt(d); f = hz(m) * 2 ** (bend * np.exp(-t * 12) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k * (1 + 0.0002 * k * k)) * np.exp(-t * (1.6 + 1.1 * k)) / k ** 0.75 for k in range(1, 12)) + hp(noise(d), 2500) * np.exp(-t * 200) * 0.2
    return np.tanh(x * 0.9) * (0.72 + 0.28 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.002, 0.1) * 0.2 * g
def vibe(m, d=1.6, g=1.0):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 7)) * (0.8 + 0.2 * np.sin(2 * np.pi * 5 * t)) * env(len(t), 0.002, 0.2) * 0.16 * g
def brush(d=0.16, g=1.0): t = tt(d); return bp(noise(d), 2500, 9000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 * np.exp(-t * 9) * 0.13 * g
def kick(g=1.0): t = tt(0.3); return np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-t * 30)) / SR) * np.exp(-t * 11) * 0.6 * g
def snare(g=1.0): t = tt(0.22); return (bp(noise(0.22), 900, 7000) * np.exp(-t * 20) * 0.35 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * 0.3) * 0.6 * g
def snap(g=1.0): t = tt(0.07); return bp(noise(0.07), 1400, 4200) * np.exp(-t * 90) * 0.4 * g
def brass(ms, d, g=1.0, c=2200): t = tt(d); x = sum(saw(hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.4 * t + m)) * (1 + dt), t) for m in ms for dt in (-0.003, 0.003)) / (2 * len(ms)); return lp(x, c) * env(len(t), 0.03, min(0.2, d / 2)) * 0.34 * g
def strings(ms, d, a=0.6, r=0.8, g=1.0, c=1100): t = tt(d); x = sum(saw(hz(m) * (1 + dt) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t + m)), t) for m in ms for dt in (-0.005, 0.0, 0.005)) / (3 * len(ms)); return lp(x, c) * env(len(t), min(a, d / 2), min(r, d / 2)) * 0.3 * g
def boom(g=1.0): t = tt(2.2); return (np.sin(2 * np.pi * np.cumsum(34 + 50 * np.exp(-t * 7)) / SR) * np.exp(-t * 2) + lp(noise(2.2), 400) * np.exp(-t * 7) * 0.6) * 0.85 * g
def swell(d, g=1.0): t = tt(d); return bp(noise(d), 300, 3800) * (t / d) ** 2.4 * env(len(t), 0.01, 0.05) * 0.3 * g
# ---- the score
WALK = [[40, 43, 45, 46], [47, 45, 43, 42], [45, 48, 50, 51], [47, 50, 47, 42]]; WMAJ = [[40, 44, 47, 49], [52, 49, 47, 44], [45, 49, 52, 54], [47, 51, 54, 47]]
LICK = {0: [(0, 64, 0.5), (1, 67, 0.5), (1.5, 69, 0.4), (2, 70, 0.5), (2.5, 69, 0.4), (3, 67, 0.7)], 1: [(0.5, 64, 0.4), (1, 62, 0.5), (2, 59, 0.9)], 2: [(0, 69, 0.5), (1, 72, 0.5), (1.5, 74, 0.4), (2, 75, 0.5), (3, 72, 0.7)], 3: [(0, 71, 0.4), (0.5, 69, 0.4), (1, 67, 0.5), (2, 64, 1.0)]}
LMAJ = {0: [(0, 64, 0.5), (1, 68, 0.5), (1.5, 71, 0.4), (2, 73, 0.6), (3, 71, 0.6)], 1: [(0.5, 68, 0.4), (1, 66, 0.5), (2, 64, 0.9)], 2: [(0, 69, 0.5), (1, 73, 0.5), (2, 76, 0.7), (3, 73, 0.6)], 3: [(0, 71, 0.5), (1, 75, 0.5), (2, 76, 1.1)]}
n0, n1, d0, d1, wi0, wi1, last = cut(13), cut(15), cut(16), cut(18), cut(22), cut(23), cut(24)
t0 = 1.05 - 2 * BT; k = 0
while t0 + k * BT < DUR - 0.6:
    t = t0 + k * BT; b = k % 4; bar = (k // 4) % 4; q = 'night' if n0 <= t < n1 else 'cold' if d0 <= t < d1 else 'mean' if wi0 <= t < wi1 else 'canyon' if n1 <= t < d0 else 'maj' if t >= last or d1 <= t < wi0 else 'run'
    if t >= -0.01:
        W_ = WMAJ if q == 'maj' else WALK
        if q in ('run', 'maj', 'canyon'):
            put(MUS, t, bass(W_[bar][b]), 1, 0, 0.05); put(MUS, t + BT * 0.66, brush(0.09, 0.7), 1, 0.3); put(MUS, t, brush(0.2, 1.0), 1, 0.3)
            if b in (1, 3): put(MUS, t, snap(1.0), 1, -0.35, 0.3); put(MUS, t, snare(0.55 if q == 'run' else 0.8), 1, 0.1, 0.12)
            if b in (0, 2): put(MUS, t, kick(0.75), 1)
            if b == 3: put(MUS, t + BT * 0.66, bass(W_[(bar + 1) % 4][0] - 1, 0.2, 0.6), 1)
        elif q == 'night':
            if b in (0, 2): put(MUS, t, bass([40, 40, 36, 35][bar], 0.7, 0.9), 1, 0, 0.2)
            if b == 1: put(MUS, t, brush(0.3, 0.6), 1, 0.4)
        elif q == 'cold':
            if b in (0, 1): put(MUS, t, bass([38, 38, 34, 33][bar] if b == 0 else [38, 38, 34, 33][bar] + 7, 0.5, 0.85), 1, 0, 0.2)
            put(MUS, t, brush(0.12, 0.6), 1, -0.3)
        elif q == 'mean':
            put(MUS, t, kick(1.0), 1); put(MUS, t, bass([40, 41, 40, 39][b], 0.4, 1.1), 1)
            if b in (1, 3): put(MUS, t, snare(0.9), 1, 0, 0.2)
        if b == 0 and q in ('run', 'maj', 'canyon'):
            for o, m, d in (LMAJ if q == 'maj' else LICK)[bar]: put(MUS, t + (o + (0.16 if o % 1 else 0)) * BT, twang(m, d * 1.1, 0.95, -1.0 if o == 0 else 0), 1, -0.25, 0.3)
    k += 1
def st(a_, b_, ms, g=1.0, **kw): put(MUS, a_, strings(ms, b_ - a_, g=g, **kw), 1, 0, 0.3)
def hitb(a_, ms, d, g=1.0): put(MUS, a_, brass(ms, d, g), 1, 0.15, 0.25)
hitb(A['air1'], [64, 67, 71, 74], 0.4, 1.0); hitb(A['idea'], [64, 68, 71, 76], 0.35, 1.0); hitb(A['idea'] + 0.4, [66, 69, 73, 78], 0.25, 0.8)
for a_ in (A['three1'], A['failed'], A['three2'] + 0.1): hitb(a_, [55, 58, 61], 0.22, 0.75)
for i, a_ in enumerate((cut(10) + 0.3, A['tires2'] + 0.25)): hitb(a_, [[59, 65], [60, 66]][i], 0.3, 0.6)
st(n0, A['asleep'], [40, 52, 55, 59], 0.7, a=0.8); st(A['asleep'], n1 + 0.1, [36, 48, 51, 54], 1.0, a=1.6)
for a_, m in ((n0 + 0.3, 76), (A['falls'], 74), (A['asleep'] + 0.35, 71), (A['nobody'], 70), (A['nobody'] + 0.6, 67)): put(MUS, a_, vibe(m, 1.8, 1.0), 1, 0.3, 0.6)
put(MUS, A['wakes'] - 0.6, swell(0.6, 1.0)); hitb(A['wakes'], [58, 64, 67, 70], 0.7, 1.2); st(n1, d0, [40, 46, 52, 58], 1.0, a=0.1)
st(d0, A['dies'], [38, 50, 57], 0.7); st(A['dies'], d1, [34, 46, 53, 57], 0.9, a=0.3)
for a_, m in ((A['dies'] + 0.15, 69), (A['heat'], 65), (A['heat'] + 0.55, 64)): put(MUS, a_, vibe(m, 1.8, 0.9), 1, -0.3, 0.6)
put(MUS, A['brk'] - 0.7, swell(0.7, 1.0))
for a_, ms, d in ((A['brk'], [64, 68, 71, 76], 0.5), (A['brk'] + 0.55, [66, 69, 73, 78], 0.3), (A['rec2'], [68, 71, 76, 80], 0.8)): hitb(a_, ms, d, 1.1)
st(d1, cut(20), [40, 52, 59, 64, 68], 0.9); st(cut(20), wi0, [45, 52, 57, 61], 0.8); hitb(A['land'] + 0.05, [64, 69, 73, 76], 0.6, 0.9)
st(wi0, wi1, [40, 46, 52, 53], 1.3, a=0.2, c=1500); hitb(A['scraped'], [58, 59, 64], 0.5, 0.9)
st(wi1, last, [45, 52, 57, 64], 0.9); 
for i, m in enumerate((76, 80, 83, 88)): put(MUS, A['scratch'] + i * 0.07, vibe(m, 1.4, 0.9), 1, 0.3, 0.5)
st(last, cut(26), [40, 47, 56, 59, 64], 1.0); st(cut(26), DUR, [45, 52, 57, 61, 64], 0.9, r=1.0)
for a_, g in ((A['air1'], 0.8), (A['wakes'], 1.0), (A['dies'], 0.8), (A['brk'], 0.9), (A['landing'] + 0.12, 0.9), (A['beaten'], 0.5)): put(MUS, a_, boom(g * 0.8), 1, 0, 0.15)
for i, m in enumerate((88, 92, 95)): put(MUS, A['fox'] + i * 0.1, vibe(m, 1.3, 0.9), 1, 0.2, 0.5)
hitb(A['end'] + 0.1, [64, 68, 71, 73, 76], 0.7, 0.9); put(MUS, A['end'] + 0.1, bass(40, 1.0, 1.1), 1)
ir = rng.standard_normal((int(1.8 * SR), 2)) * np.exp(-tt(1.8) * 3.6)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
MUS += np.stack([lp(fftconvolve(REV[:, i], ir[:, i])[:N], 5000) for i in (0, 1)], 1) * 0.7
# ---- effects
def bed(a, b, x, g, fi=0.15, fo=0.2): x = x[:int((b - a) * SR)]; put(FX, a, x * env(len(x), fi, fo), g)
def sea(d, lo=150, hi=1400, r=0.25): t = tt(d); return bp(noise(d), lo, hi) * (0.7 + 0.3 * np.sin(2 * np.pi * r * t))
def roar(d): t = tt(d); return lp(noise(d), 260) * 1.6 + bp(noise(d), 300, 2600) * 0.35 * (1 + 0.3 * np.sin(2 * np.pi * 0.9 * t))
def engine(d, f0=27, f1=27): # an old diesel: thumps per stroke and exhaust noise
    t = tt(d); f = np.linspace(f0, f1, len(t)); ph = np.cumsum(f) / SR; p = np.exp(-(ph % 1) * 7); return lp(p - p.mean(), 420) * 0.8 + bp(noise(d), 150, 900) * p * 0.35
def step(g=1): t = tt(0.09); return (bp(noise(0.09), 250, 2200) * np.exp(-t * 60) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 45) * 0.8) * 0.3 * g
def splash(d=1.1, g=1): t = tt(d); return (hp(noise(d), 900) * np.exp(-t * 3.6) * np.clip(t / 0.04, 0, 1) * 0.35 + lp(noise(d), 500) * np.exp(-t * 6) * 0.9) * g
def gull(g=1): t = tt(0.42); f = 1500 + 700 * np.sin(np.pi * t / 0.42) ; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph)) * env(len(t), 0.05, 0.2) * 0.05 * g
def whoosh(d=0.35, g=1): t = tt(d); return bp(noise(d), 350, 3200) * np.sin(np.pi * t / d) ** 2 * 0.22 * g
def pop(g=1): t = tt(0.12); return np.sin(2 * np.pi * np.cumsum(500 + 500 * t / 0.12) / SR) * np.exp(-t * 28) * 0.2 * g
def clink(f=2300, g=1): t = tt(0.3); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.52 * t)) * np.exp(-t * 26) * 0.1 * g
def plane(d, f0=62, f1=62, g=1.0):   # a small piston engine: firing pulses, a propeller chop, air
    t = tt(d); f = np.linspace(f0, f1, len(t)) * (1 + 0.004 * np.sin(2 * np.pi * 0.7 * t)); ph = np.cumsum(f) / SR; p = np.exp(-(ph % 1) * 5); return (lp(p - p.mean(), 520) * 0.9 + bp(noise(d), 200, 1400) * (0.5 + 0.5 * p) * 0.22 + np.sin(2 * np.pi * ph * 0.5) * 0.12) * g
def road(d): return lp(noise(d), 320) * 0.9 + bp(noise(d), 600, 2600) * 0.12
def wind(d, r=0.5): t = tt(d); return bp(noise(d), 180, 900) * (0.65 + 0.35 * np.sin(2 * np.pi * r * t))
def stroke(g=1): t = tt(0.17); return bp(noise(0.17), 1200, 5200) * np.sin(np.pi * t / 0.17) * 0.22 * g
def bell(f=2100, d=0.6, g=1): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 9) * 0.1 * g
def chalk(g=1): t = tt(0.13); return (bp(noise(0.13), 2200, 7000) * 0.3 + np.sin(2 * np.pi * 1700 * t) * 0.05) * env(len(t), 0.01, 0.05) * g
def screech(d=0.5, g=1): t = tt(d); f = 1250 - 350 * t / d + 60 * np.sin(2 * np.pi * 23 * t); return lp(saw(f, t), 4200) * np.exp(-t * 4) * env(len(t), 0.01, 0.15) * 0.28 * g + bp(noise(d), 600, 3000) * np.exp(-t * 6) * 0.25 * g
for n in range(2, 27):
    if n not in SOFT: put(FX, cut(n) - 0.17, whoosh(), 0.8)
for a_, b_, f0, f1, g in [(0, cut(2), 64, 66, 0.55), (cut(5), cut(6), 60, 64, 0.5), (cut(8), cut(10), 60, 64, 0.5), (cut(10), cut(11), 64, 76, 0.55), (cut(11), cut(12), 58, 58, 0.34), (cut(12), cut(13), 62, 62, 0.42), (cut(13), cut(14), 54, 54, 0.32), (cut(14), n1, 54, 50, 0.36), (n1, A['wakes'], 52, 52, 0.4), (A['wakes'], d0, 56, 78, 0.6), (d0, A['dies'], 55, 55, 0.34), (A['dies'], d1, 53, 52, 0.34), (d1, cut(20), 60, 64, 0.42), (cut(20), A['land'], 50, 44, 0.42), (wi0, wi1, 52, 40, 0.42), (last, cut(26), 58, 58, 0.36), (cut(26), DUR, 64, 62, 0.45)]: bed(a_, b_, plane(b_ - a_, f0, f1), g, 0.03, 0.12)
for a_, b_ in ((0, cut(2)), (cut(8), cut(11)), (cut(12), cut(13)), (cut(26), DUR)): bed(a_, b_, road(b_ - a_), 0.24, 0.02)
for a_, b_, g in ((cut(5), cut(6), 0.16), (cut(11), cut(12), 0.16), (n0, d1, 0.2), (d1, cut(20), 0.16), (cut(20), cut(22), 0.09), (last, cut(26), 0.18)): bed(a_, b_, wind(b_ - a_), g, 0.1)
for i in range(6): put(FX, 0.35 + i * 0.34, stroke(0.9), 1, -0.1)
for i in range(4): put(FX, A['paints'] + 0.2 + i * 0.3, stroke(1.3), 1)
for i in range(5): put(FX, cut(26) + 0.4 + i * 0.36, stroke(0.8), 1, -0.1)
t = tt(cut(3) - cut(2)); bed(cut(2), cut(3), np.sign(np.sin(2 * np.pi * 120 * t)) * (np.sin(2 * np.pi * 7.3 * t) > -0.2) * 0.05 + bp(noise(cut(3) - cut(2)), 3000, 6000) * 0.03, 0.8)
for i in range(3): put(FX, A['strug'] - 0.15 + i * 0.13, clink([900, 760, 620][i], 0.9), 1, -0.4)
for i in range(7): put(FX, A['idea'] + i * 0.055, bell(1900 + 180 * (i % 3), 0.5, 0.8), 1, 0.4)
for a_ in (A['three1'] - 0.05, A['failed'], A['three2'] + 0.1): put(FX, a_, chalk(1.0), 1, -0.3); put(FX, a_ + 0.13, chalk(1.0), 1, -0.3)
put(FX, A['tried'], lp(noise(0.5), 700) * np.exp(-tt(0.5) * 7) * 0.6, 0.8, 0.4)
put(FX, A['sends'] - 0.3, whoosh(0.45, 1.3)); put(FX, A['sends'] + 0.12, clink(700, 1.3)); bed(A['sends'] + 0.15, cut(13), bp(noise(cut(13) - A['sends'] - 0.15), 500, 1600), 0.05)
t = tt(0.9); put(FX, A['asleep'] + 0.15, bp(noise(0.9), 160, 700) * np.sin(np.pi * t / 0.9) ** 2 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 31 * t))), 0.25)
bed(d0, A['power'], np.sin(2 * np.pi * 120 * tt(A['power'] - d0)) * 0.03, 0.8)
for i in range(4): put(FX, A['power'] + i * 0.1, clink(2600 - 300 * i, 0.6), 1)
t = tt(0.6); put(FX, A['dies'], np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 5)) / SR) * np.exp(-t * 4) * 0.3)
p0 = cut(17)
for i in range(9):
    a_ = p0 + 0.06 + i * np.pi / 9 * 2 / 2
    if a_ < d1 - 0.1: put(FX, a_, bp(noise(0.16), 300, 1500) * np.sin(np.pi * tt(0.16) / 0.16) * 0.35 + 0, 0.8, -0.2); put(FX, a_ + 0.15, clink(520, 0.7), 1, -0.2)
for i in range(13): put(FX, cut(19) + 0.1 + (i + 1) * (cut(20) - cut(19) - 0.35) / 13, pop(0.5), 1, 0.2 if i % 2 else -0.2)
put(FX, A['land'] + 0.05, screech(0.35, 0.8)); bed(A['land'] + 0.05, wi0, road(wi0 - A['land'] - 0.05), 0.14, 0.05, 1.2)
put(FX, A['landing'] + 0.12, screech(0.8, 1.5)); put(FX, A['landing'] + 0.12, lp(noise(0.4), 300) * np.exp(-tt(0.4) * 12), 0.9); bed(A['landing'] + 0.12, wi1, road(wi1 - A['landing'] - 0.12), 0.3, 0.02)
for i in range(8): put(FX, A['scraped'] + i * 0.09, stroke(0.8), 1, 0.2 if i % 2 else -0.2)
for a_ in (cut(2) + 0.05, cut(12), cut(13), A['nobody'], d0, d1, wi0, cut(25)): put(FX, a_, pop(0.9))
# ---- mix
os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True); os.makedirs(os.path.join(ROOT, 'film/public'), exist_ok=True)
def wav(p, x): x = np.clip(x[:int(DUR * SR)], -1, 1); f = wave.open(p, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes()); f.close()
MUS *= 0.7 / np.abs(MUS).max(); FX = np.tanh(FX * 1.2) * 0.7
mu, fx, bedp, vo, out = [os.path.join(ROOT, p) for p in ('audio/score.wav', 'audio/sfx.wav', 'audio/bed.wav', 'voice/voice_tight_lead1s.wav', 'film/public/mix.wav')]
wav(mu, MUS); wav(fx, FX)
def lufs(p): r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
gv, gm, gf = -14 - lufs(vo)[0], -18.2 - lufs(mu)[0], -22.4 - lufs(fx)[0]
pre = os.path.join(ROOT, 'audio/pre.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', vo, '-i', mu, '-i', fx, '-filter_complex', f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={gv}dB,apad,asplit=2[v][k];[1:a]volume={gm}dB[m];[2:a]volume={gf}dB[f];[m][f]amix=2:normalize=0[b];[b][k]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500[d];[d]asplit=2[d1][d2];[v][d1]amix=2:normalize=0:duration=longest,atrim=0:{DUR}[o];[d2]atrim=0:{DUR}[bb]", '-map', '[o]', '-c:a', 'pcm_f32le', pre, '-map', '[bb]', '-c:a', 'pcm_f32le', bedp], check=True)
g = -14 - lufs(pre)[0]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', pre, '-af', f'volume={g}dB,alimiter=limit=0.82:level=false:attack=3:release=60', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('voice gain %.1f' % gv, 'bed LUFS/peak', lufs(bedp), 'mix', lufs(out), 'dur', DUR)
