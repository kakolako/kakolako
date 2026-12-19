# The Koepcke score: an original, fully synthesised survival score in A minor at 96 bpm, timed to voice/cues.json.
# A steady soft kick pulse from the first second (it never stops until the one-second hush on "stopped"), a charango-style pluck
# arpeggio, warm string pads, a breathy Andean pan-flute theme, toms and a low brass drone for the storm, a hush for the memory,
# and a rising major finish. python3 tools/score.py  ->  audio/score_v1.wav
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'film/voice/cues.json')))
DUR = C['duration']; A = C['anchors']; CUT = C['cuts']
N = int(DUR * SR) + 3 * SR
BT = 60 / 96; BAR = 4 * BT; T0 = 0.1
rng = np.random.default_rng(1971)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['pulse', 'pluck', 'pad', 'flute', 'perc', 'low', 'fx', 'piano']}
SEND = {'pulse': 0.05, 'pluck': 0.3, 'pad': 0.5, 'flute': 0.55, 'perc': 0.2, 'low': 0.08, 'fx': 0.4, 'piano': 0.5}
GAIN = {'pulse': 1.0, 'pluck': 0.9, 'pad': 1.0, 'flute': 1.0, 'perc': 0.9, 'low': 1.0, 'fx': 0.9, 'piano': 1.0}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[: N - i] * g; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414; BUS[bus][i:i + len(x), 1] += x * r * 1.414
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def env(L, a, r):
    e = np.ones(L); Aa = min(L, max(1, int(a * SR))); R = min(L, max(1, int(r * SR))); e[:Aa] = np.linspace(0, 1, Aa); e[L - R:] *= np.linspace(1, 0, R); return e
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x)
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
def noise(d): return rng.standard_normal(max(1, int(d * SR)))

# ---------------------------------------------------------------- instruments
def kick(g=1.0):
    t = tt(0.32); f = 48 + 70 * np.exp(-t * 28); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + lp(noise(0.32), 700) * np.exp(-t * 90) * 0.15
    return x * 0.55 * g
def tom(m=n('A2'), d=0.8, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.5 * np.exp(-t * 18)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) + lp(noise(d), 1800) * np.exp(-t * 50) * 0.35
    return x * 0.5 * g
def shaker(d=0.07, g=1.0):
    t = tt(d); return hp(noise(d), 5500) * np.exp(-t * 55) * 0.10 * g
def pluck(m, d=0.9, g=1.0):   # a charango-like bright, short string
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0006 * k * k) * t) * np.exp(-t * (4.5 + 2.2 * k)) / k ** 1.1 for k in range(1, 9))
    x += hp(noise(d), 3500) * np.exp(-t * 160) * 0.05
    return x * env(len(t), 0.002, 0.15) * 0.2 * g
def piano(m, d=2.8, g=1.0):
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (0.8 + 1.3 * k)) / k ** 1.2 for k in range(1, 8))
    return (x + hp(noise(d), 2500) * np.exp(-t * 150) * 0.07) * env(len(t), 0.003, 0.4) * 0.17 * g
def strings(ms, d, a=0.8, r=1.1, g=1.0, cut=1500):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        f = hz(m) * (1 + 0.003 * np.sin(2 * np.pi * 5.0 * t + m))
        x += sum(saw(f * (1 + dt), t) for dt in (-0.006, -0.002, 0.002, 0.006)) / 4
    return lp(x, cut) * env(len(t), a, r) * 0.085 * g / max(1, len(ms)) ** 0.5
def cello(m, d, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.003 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.2) / 0.3, 0, 1)); x = saw(f, t) * 0.7 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    return lp(x, 900) * env(len(t), 0.06, min(0.25, d / 2)) * 0.2 * g
def flute(m, d, g=1.0):   # a breathy pan-flute: a soft sine, a chiff, a breath
    t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.15) / 0.3, 0, 1))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.8 + 0.12 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    br = bp(noise(d), hz(m) * 0.9, hz(m) * 2.2) * 0.5 * (0.5 + 0.5 * np.exp(-t * 6))
    return (x + br * 0.35) * env(len(t), 0.07, min(0.3, d / 2)) * 0.2 * g
def braam(m, d, g=1.0):
    t = tt(d); x = sum(saw(hz(m) * k * (1 + dt), t) / k for k in (1, 2) for dt in (-0.01, 0.0, 0.01))
    k = np.minimum(1, t / (d * 0.5)); x = lp(x, 200) * (1 - k) + lp(x, 1100) * k
    return x * env(len(t), 0.18, min(0.6, d / 2)) * 0.3 * g
def boom(g=1.0):
    t = tt(2.2); x = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.0) + lp(noise(2.2), 400) * np.exp(-t * 10) * 0.5
    return x * 0.8 * g
def riser(d, g=1.0, lo=300, hi=6000):
    t = tt(d); k = (t / d) ** 2; x = noise(d); y = np.zeros(len(t)); seg = 12
    for i in range(seg):
        a, b = i * len(t) // seg, (i + 1) * len(t) // seg; fc = lo + (hi - lo) * (i / seg) ** 2
        y[a:b] = bp(x[a:b], fc * 0.6, min(fc * 1.7, SR / 2 - 200))
    return y * k * 0.35 * g * env(len(t), d * 0.5, 0.03)
def revsweep(d, g=1.0):   # a tape rewinding: a fast falling-then-rising whirr
    t = tt(d); f = 180 + 2600 * (1 - t / d) ** 1.6; x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + hp(noise(d), 2500) * 0.25
    return lp(x, 5200) * env(len(t), 0.02, 0.08) * 0.25 * g
def hit(g=1.0):
    t = tt(0.6); return (lp(noise(0.6), 3000) * np.exp(-t * 16) * 0.6 + np.sin(2 * np.pi * 60 * t) * np.exp(-t * 9)) * 0.7 * g
def rain_bed(d, g=1.0):
    t = tt(d); return hp(noise(d), 4000) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.2 * t)) * 0.05 * g

# ---------------------------------------------------------------- the song map
CH = {'Am': ['A3', 'C4', 'E4'], 'F': ['F3', 'A3', 'C4'], 'C': ['C4', 'E4', 'G4'], 'G': ['G3', 'B3', 'D4'], 'Dm': ['D3', 'F3', 'A3'], 'E': ['E3', 'G#3', 'B3'], 'Cm': ['C3', 'E3', 'G3']}
ROOT_OF = {'Am': 'A2', 'F': 'F2', 'C': 'C3', 'G': 'G2', 'Dm': 'D3', 'E': 'E2', 'Cm': 'C2'}
tQ = A['stopped'] - 0.15              # the hush: from just before "stopped"
tMem = A['her'] - 0.05                # the memory begins
tWake = A['woke']; tTore = A['tore']; tBut = A['but']; tRew = A['rewind']; tClose = A['closer']; tHome = A['home']
def chord_at(t):
    b = int((t - T0) // BAR)
    if t < A['rewind'] - 0.05: prog = ['Am', 'F', 'Am']           # the fall
    elif t < tTore - 0.3: prog = ['C', 'G', 'Am', 'F']              # the flight and the cabin
    elif t < tWake - 0.2: prog = ['Am', 'E']
    elif t < tBut - 0.1: prog = ['F', 'Dm']                         # the empty jungle
    elif t < tQ: prog = ['Am', 'G', 'F', 'E']                       # the trudge
    elif t < tMem: prog = ['Am']
    elif t < A['streams'] - 0.1: prog = ['C', 'G']                  # the memory, warm
    elif t < A['hut']: prog = ['Am', 'F', 'C', 'G']                 # the walk
    elif t < tClose - 0.05: prog = ['F', 'C', 'G']                  # help
    else: prog = ['F', 'C', 'G', 'C']
    return prog[b % len(prog)]
# 1. the pulse: a soft kick on every beat from 0.3 s; louder in the storm; gone in the hush; back on "remembered"
def pulse_gain(t):
    if t < 0.3: return 0
    if tQ <= t < A['remembered'] - 0.05: return 0
    if tTore - 0.4 <= t < tTore + 0.05: return 0.2 + 1.2 * (t - (tTore - 0.4)) / 0.45
    if tTore + 0.05 <= t < tTore + 0.7: return 0
    if tTore + 0.7 <= t < tWake - 0.1: return 1.15
    if tWake - 0.1 <= t < tWake + 1.6: return 0.15
    if tWake + 1.6 <= t < tBut: return 0.35
    if tBut <= t < tQ: return 0.7
    if A['remembered'] - 0.05 <= t < tMem: return 0.35
    if tMem <= t < A['streams']: return 0.45
    if A['streams'] <= t < A['hut']: return 0.9
    if t >= tHome: return 0
    return 0.85
k = 0
while True:
    t = T0 + 0.2 + k * BT; k += 1
    if t > DUR: break
    g = pulse_gain(t)
    if g > 0: put('pulse', t, kick(g))
# 2. pluck arpeggio, eighths, on a chord grid; quiet at first, absent in the storm/hush/empty jungle
def arp_gain(t):
    if t < 2.5: return 0
    if tTore - 0.4 <= t < tWake + 2.0: return 0
    if tBut <= t < tBut + 0.6: return 0
    if tQ <= t < A['remembered'] - 0.2: return 0
    if tMem <= t < A['streams'] - 0.1: return 0.85
    if A['streams'] - 0.1 <= t < tHome: return 1.0
    if t < A['rewind']: return 0.55
    return 0.6
j = 0; E8 = BT / 2
while True:
    t = T0 + j * E8; j += 1
    if t > DUR - 0.8: break
    g = arp_gain(t)
    if g <= 0: continue
    ch = chord_at(t); ns = [n(x) + 12 for x in CH[ch]]; idx = [0, 1, 2, 1, 2, 1, 0, 1][j % 8]
    put('pluck', t, pluck(ns[idx] + (12 if idx == 2 and j % 16 > 7 else 0), 0.8, g * (0.8 + 0.2 * (j % 2))), pan=-0.25 + 0.5 * ((j % 3) / 2))
# 3. strings pad and cello root, per bar
b = 0
while True:
    t = T0 + b * BAR; b += 1
    if t > DUR: break
    ch = chord_at(t + 0.01)
    d = BAR + 0.6
    pg = 1.0
    if tQ <= t < A['remembered'] - 0.3: pg = 0.35
    if tWake - 0.1 <= t < tBut - 0.2: pg = 0.55
    if t < 5.0: pg = 0.55
    put('pad', t, strings([n(x) for x in CH[ch]], d, a=0.5, r=0.9, g=pg, cut=1600 if t < tMem else 2000))
    if t < DUR - 1.5 and not (tQ <= t < A['remembered']):
        put('low', t, cello(n(ROOT_OF[ch]), BAR * 0.95, 0.6 if t < tTore else 0.8))
# 4. the fall: wind-ish riser in the opening and a rewinding whirr on "Rewind"
put('fx', 0.0, riser(4.7, 0.7, 400, 5000))
put('fx', tRew - 0.55, revsweep(0.6, 0.9)); put('perc', tRew, hit(0.8))
# 5. the storm: toms rolling into "tore", then silence and an enormous hit, then a falling drone
put('low', A['storm'] - 0.3, braam(n('A1'), 1.5, 0.9))
for i in range(14):
    t = A['storm'] - 0.25 + i * 0.07
    if t < tTore: put('perc', t, tom(n('A2') - 5 * (i % 2), 0.5, 0.35 + 0.05 * i), pan=-0.4 + 0.8 * ((i * 7) % 5) / 4)
put('fx', A['storm'] - 0.2, riser(tTore - A['storm'] + 0.2, 0.9, 200, 7000))
put('perc', tTore + 0.01, hit(1.1)); put('low', tTore + 0.01, boom(1.0)); put('fx', tTore + 0.02, strings([n('A3'), n('Bb3'), n('E4')], 1.8, 0.02, 1.2, 0.9, 2600))
for i in range(16):   # the tumble: fast toms
    t = tTore + 0.9 + i * 0.17
    if t < tWake - 0.2: put('perc', t, tom(n('E2') + (i % 3) * 3, 0.45, 0.5), pan=0.5 * np.sin(i))
put('low', tTore + 0.8, braam(n('A1'), 2.6, 0.8))
# 6. she wakes: a single low piano note over a hush, the first bird-like pluck
put('piano', tWake - 0.05, piano(n('A2'), 3.0, 1.0)); put('piano', tWake + 1.2, piano(n('E3'), 3.0, 0.7))
put('perc', tWake - 0.1, boom(0.5))
# 7. "But that was the easy part": a low brass stab
put('low', tBut - 0.05, braam(n('A1'), 1.2, 0.8)); put('perc', tBut, hit(0.6))
# 8. the trudge: shaker "rain" every eighth, a falling cello figure on the hungry words
t = A['days']
while t < tQ:
    put('perc', t, shaker(0.07, 0.8 + 0.4 * ((int(t / E8)) % 2))); t += E8
for i, m in enumerate(['A3', 'G3', 'F3', 'E3']): put('low', A['rain'] + i * BT, cello(n(m), BT * 0.95, 0.9))
# 9. the hush on "stopped", then a rising piano figure on "remembered"
put('fx', tQ - 0.1, riser(0.4, 0.3, 800, 4000))
for i, m in enumerate(['E4', 'A4', 'C5', 'E5']): put('piano', A['remembered'] + 0.05 + i * 0.14, piano(n(m), 2.4, 0.9 - 0.05 * i))
# 10. the memory: a warm theme in the flute over the guitar-like arpeggio; "follow the water" is the theme's rise
def theme(t0, notes, g=1.0, oct_=0):
    t = t0
    for m, beats in notes:
        d = beats * BT
        if m: put('flute', t, flute(n(m) + oct_, d * 1.05, g), pan=0.1)
        t += d
theme(tMem + 0.1, [('E5', 1), ('D5', 0.5), ('C5', 0.5), ('D5', 1), ('A4', 1.5)], 0.9)
theme(A['follow'] - 0.1, [('E5', 0.5), ('G5', 0.5), ('A5', 1.5), ('G5', 0.5), ('E5', 1)], 1.0)
theme(A['streams'] - 0.05, [('C5', 0.5), ('D5', 0.5), ('E5', 1), ('G5', 1), ('A5', 1.5)], 1.0)
put('fx', A['streams'] - 0.8, riser(0.8, 0.55, 500, 5500))
# 11. the walk: a shaker driving every sixteenth, brighter; the rivers line lifts
t = A['so']
while t < A['hut'] - 0.2:
    put('perc', t, shaker(0.05, 0.9 + 0.3 * ((int(t / (BT / 4))) % 4 == 0))); t += BT / 4
put('perc', A['so'] - 0.05, hit(0.5)); put('perc', A['swimming'] - 0.05, hit(0.4))
# 12. the hut, the men: the warm swell; eleven days: a low bell
theme(A['hut'] - 0.1, [('A4', 1), ('C5', 1), ('E5', 2)], 0.9)
put('piano', A['eleven'] - 0.05, piano(n('A2'), 3.2, 0.9)); put('piano', A['eleven'] + 0.9, piano(n('E3'), 2.6, 0.6))
# 13. the closer: the full theme in the flute, a major lift, a long final chord on "home"
put('fx', tClose - 1.0, riser(1.0, 0.5, 400, 6000))
theme(tClose - 0.05, [('G5', 1), ('E5', 1), ('C5', 1), ('D5', 1), ('E5', 2.4)], 1.1)
put('pad', tClose - 0.1, strings([n('F3'), n('A3'), n('C4'), n('F4')], 2.6, 0.5, 1.0, 1.1, 2400))
put('pad', tHome - 0.25, strings([n('C3'), n('G3'), n('E4'), n('G4'), n('C5')], DUR - tHome + 1.6, 0.2, 2.0, 1.2, 2800))
put('low', tHome - 0.25, cello(n('C2'), DUR - tHome + 0.8, 1.0)); put('piano', tHome - 0.05, piano(n('C4'), 3.0, 0.9)); put('piano', tHome - 0.05, piano(n('G4'), 3.0, 0.7)); put('piano', tHome - 0.05, piano(n('E5'), 3.0, 0.6))
put('perc', tHome - 0.05, boom(0.5))

# ---------------------------------------------------------------- reverb sends and mix
def ir(d=1.9):
    t = tt(d); x = noise(d) * np.exp(-t * 3.0); x = lp(x, 6500); return np.stack([x, np.roll(x, 211) * 0.9], 1) * 0.04
IR = ir()
wet = np.zeros((N, 2))
for kx, s in SEND.items():
    for ch in (0, 1):
        wet[:, ch] += fftconvolve(BUS[kx][:, ch], IR[:, ch])[:N] * s
dry = sum(BUS[kx] * GAIN[kx] for kx in BUS)
mix = dry + wet * 0.9
mix[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
end = int(DUR * SR); fo = int(0.6 * SR); mix[end - fo:end] *= np.linspace(1, 0, fo)[:, None]; mix[end:] = 0
mix = mix[:end]
mix = mix / (np.abs(mix).max() + 1e-9) * 0.7
out = os.path.join(ROOT, 'audio/score_v1.wav')
d = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
print('wrote', out, DUR, 's rms', float(np.sqrt((mix ** 2).mean())))
