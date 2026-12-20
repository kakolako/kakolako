# The van Meegeren score: an original, fully synthesised "art caper" noir in D minor at 108 bpm, timed to voice/cues.json.
# A pizzicato bass walking under everything (the sneaky pulse), a harpsichord arpeggio (the old masters), a soft kick and a
# brushed rim click, muted strings, a celesta motif for each "Vermeer", a tape rewind on "Back in 1945", stabs on "death",
# "painted it" and "mine too", a hush on "How did he fool everyone?", a build through the trick, and a D major lift on "hero"
# that resolves on "saved his life". python3 tools/score.py  ->  audio/score_v1.wav
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'film/voice/cues.json')))
DUR = C['duration']; A = C['anchors']; CUT = C['cuts']
N = int(DUR * SR) + 3 * SR
BT = 60 / 108; BAR = 4 * BT; T0 = 0.1
rng = np.random.default_rng(1945)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['pulse', 'harp', 'pizz', 'pad', 'bell', 'perc', 'low', 'fx', 'piano']}
SEND = {'pulse': 0.05, 'harp': 0.3, 'pizz': 0.15, 'pad': 0.5, 'bell': 0.6, 'perc': 0.2, 'low': 0.08, 'fx': 0.4, 'piano': 0.5}
GAIN = {'pulse': 1.0, 'harp': 0.8, 'pizz': 1.0, 'pad': 0.9, 'bell': 0.8, 'perc': 0.9, 'low': 1.0, 'fx': 0.9, 'piano': 1.0}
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

def harpsi(m, d=0.7, g=1.0):   # a harpsichord: bright, buzzy, quick decay, a little pluck click
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3.5 + 1.6 * k)) / k ** 0.7 for k in range(1, 12))
    x += hp(noise(d), 4000) * np.exp(-t * 200) * 0.08
    return x * env(len(t), 0.001, 0.08) * 0.11 * g
def pizz(m, d=0.45, g=1.0):   # a plucked double bass
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 5 * k)) / k ** 1.4 for k in range(1, 6))
    return lp(x, 1400) * env(len(t), 0.004, 0.06) * 0.5 * g
def celesta(m, d=1.6, g=1.0):
    t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 7) + 0.15 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)
    return x * env(len(t), 0.002, 0.2) * 0.16 * g
def rim(g=1.0):
    t = tt(0.08); return (bp(noise(0.08), 1500, 5000) * np.exp(-t * 70) * 0.5 + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 90) * 0.4) * 0.22 * g
def brush(d=0.18, g=1.0):
    t = tt(d); return hp(noise(d), 3000) * np.exp(-t * 18) * 0.07 * g

# ---------------------------------------------------------------- the song map
CH = {'Dm': ['D3', 'F3', 'A3'], 'Bb': ['Bb2', 'D3', 'F3'], 'Gm': ['G2', 'Bb2', 'D3'], 'A': ['A2', 'C#3', 'E3'], 'C': ['C3', 'E3', 'G3'], 'F': ['F2', 'A2', 'C3'], 'D': ['D3', 'F#3', 'A3'], 'G': ['G2', 'B2', 'D3'], 'Eb': ['Eb3', 'G3', 'Bb3']}
ROOT_OF = {'Dm': 'D2', 'Bb': 'Bb1', 'Gm': 'G1', 'A': 'A1', 'C': 'C2', 'F': 'F1', 'D': 'D2', 'G': 'G1', 'Eb': 'Eb2'}
tBack = A['back']; tHow = A['how']; tCrit = A['critics']; tHero = A['holland']; tSaved = A['saved']; tProv = A['proving']
def chord_at(t):
    b = int((t - T0) // BAR)
    if t < tBack - 0.05: prog = ['Dm', 'Bb']
    elif t < A['traced'] - 0.1: prog = ['Dm', 'Gm', 'A']           # the store, the find
    elif t < A['but'] - 0.1: prog = ['Gm', 'A']                     # the arrest, the threat
    elif t < tHow - 0.1: prog = ['Dm', 'Bb', 'C', 'A']              # the claim, the proof
    elif t < tCrit: prog = ['Dm']
    elif t < A['soPainted'] - 0.1: prog = ['Gm', 'Eb', 'Bb', 'A']   # the grudge, the expert
    elif t < A['experts'] - 0.1: prog = ['Dm', 'C', 'Bb', 'A']      # the trick
    elif t < tHero - 0.1: prog = ['Bb', 'C', 'Dm']
    else: prog = ['G', 'D', 'A', 'D']
    return prog[b % len(prog)]
def gain(t):
    """the energy curve: soft start, in on the rewind, stabs, a hush on the question, a build through the trick"""
    if t < 0.2: return 0
    if t < tBack - 0.6: return 0.6
    if tBack - 0.6 <= t < tBack + 0.1: return 0
    if tHow - 0.1 <= t < tCrit - 0.05: return 0
    if t >= tSaved + 0.4: return 0
    if A['over'] - 0.2 <= t < A['experts']: return 1.15
    if tHero - 0.1 <= t: return 1.1
    return 0.9
# 1. pulse: a soft kick on 1 and 3, a rim click on 2 and 4, brushes on the off-beats
k = 0
while True:
    t = T0 + k * BT; k += 1
    if t > DUR: break
    g = gain(t)
    if g <= 0: continue
    if k % 2 == 1: put('pulse', t, kick(0.7 * g))
    else: put('perc', t, rim(g), pan=0.15)
    put('perc', t + BT / 2, brush(0.16, 0.8 * g), pan=-0.2)
# 2. walking pizzicato bass, quarter notes: root, fifth, octave, a passing note
k = 0
while True:
    t = T0 + k * BT; k += 1
    if t > DUR - 0.5: break
    g = gain(t)
    if g <= 0: continue
    r = n(ROOT_OF[chord_at(t)]); step = [0, 7, 12, 10][k % 4]
    put('pizz', t, pizz(r + step, 0.42, g * (1.0 if k % 4 == 1 else 0.8)), pan=-0.1)
# 3. harpsichord arpeggio in eighths from the rewind on (sparse before), up an octave in the trick
j = 0; E8 = BT / 2
while True:
    t = T0 + j * E8; j += 1
    if t > DUR - 0.8: break
    g = gain(t)
    if g <= 0 or t < 0.6: continue
    if t < tBack and j % 2: continue
    ch = chord_at(t); ns = [n(x) + 12 for x in CH[ch]]; idx = [0, 1, 2, 1, 2, 1, 0, 2][j % 8]
    up = 12 if A['over'] - 0.2 <= t < A['experts'] else 0
    put('harp', t, harpsi(ns[idx] + up + (12 if idx == 2 and j % 16 > 11 else 0), 0.6, g * 0.9), pan=-0.3 + 0.6 * ((j % 3) / 2))
# 4. muted strings and a cello root per bar
b = 0
while True:
    t = T0 + b * BAR; b += 1
    if t > DUR: break
    ch = chord_at(t + 0.01); g = gain(t + 0.01)
    if g <= 0: continue
    put('pad', t, strings([n(x) + 12 for x in CH[ch]], BAR + 0.5, a=0.4, r=0.8, g=0.7 * g, cut=1500))
    put('low', t, cello(n(ROOT_OF[chord_at(t + 0.01)]) + 12, BAR * 0.9, 0.5 * g))
# 5. the opening: a celesta motif on "death sentence" and "fraud"
def motif(t0, ms, g=1.0, step=0.5):
    for i, m in enumerate(ms):
        if m: put('bell', t0 + i * step * BT, celesta(n(m), 1.6, g), pan=0.2)
motif(A['death'] - 0.05, ['D5', 'F5', 'A5', 'G5'], 0.9)
motif(A['fraud'] - 0.05, ['C#5', 'D5'], 1.0, 0.75)
# 6. "Back in 1945": a tape rewind and a hit, then the store: a low drone
put('fx', tBack - 0.6, revsweep(0.6, 0.9)); put('perc', tBack, hit(0.8))
put('low', tBack + 0.1, braam(n('D1'), 2.4, 0.6))
# 7. each "Vermeer": the celesta motif; "Girl with a Pearl Earring" a little wider
motif(A['vermeer'] - 0.03, ['A5', 'D6', 'C#6', 'A5'], 0.8)
motif(A['girl'] - 0.03, ['F5', 'A5', 'D6', 'E6', 'F6'], 0.7)
put('piano', A['fewer'] - 0.02, piano(n('D3'), 2.2, 0.8)); put('piano', A['forty'] - 0.02, piano(n('A3'), 2.0, 0.7))
# 8. stabs: "traced", "death", "painted it", "mine too", "nobody"
for key, g in [('traced', 0.6), ('meanDeath', 1.0), ('painted', 0.8), ('mine', 0.8)]:
    put('perc', A[key] - 0.02, hit(g)); put('pad', A[key] - 0.02, strings([n('D3'), n('Eb3'), n('A3')], 0.9, 0.01, 0.6, 0.8 * g, 2600))
put('low', A['meanDeath'] - 0.02, boom(0.9))
# 9. the hush on "How did he fool everyone?": just a celesta question and a riser into "Critics"
motif(tHow - 0.02, ['A5', 'Bb5', 'A5', 'E6'], 0.9, 0.5)
put('fx', tCrit - 1.0, riser(1.0, 0.5, 400, 5000)); put('perc', tCrit - 0.02, hit(0.5))
# 10. "worthless": a sour low piano; "none had ever been found": a falling figure; "So he painted one": the hit
put('piano', A['worthless'] - 0.02, piano(n('D2'), 2.5, 0.9)); put('piano', A['worthless'] - 0.02, piano(n('Eb3'), 2.0, 0.5))
motif(A['none'] - 0.02, ['D6', 'A5', 'F5', 'D5'], 0.7)
put('perc', A['soPainted'] - 0.02, hit(0.8)); put('low', A['soPainted'] - 0.02, boom(0.6))
# 11. the trick: the build, a riser into "The experts", the fake/proof stabs
put('fx', A['experts'] - 2.2, riser(2.2, 0.6, 300, 7000))
put('perc', A['fake'] - 0.02, hit(0.6)); put('perc', A['proof'] - 0.02, hit(0.8))
motif(A['right'] - 0.02, ['D5', 'F#5', 'A5', 'D6'], 1.0)
# 12. "Goering got a forgery" a wry bassoon-ish low note; "Holland got a hero" the major lift
put('low', A['forgery'] - 0.02, cello(n('Eb2'), 0.7, 1.0))
put('pad', tHero - 0.05, strings([n('G3'), n('B3'), n('D4'), n('G4')], 1.4, 0.05, 0.8, 1.2, 2600))
# 13. the closer: everything drops on "proving", a held note, and a D major chord on "saved his life"
put('pad', tProv - 0.05, strings([n('A3'), n('D4'), n('E4')], tSaved - tProv + 0.2, 0.3, 0.3, 0.8, 1800))
put('pad', tSaved - 0.05, strings([n('D3'), n('A3'), n('D4'), n('F#4'), n('A4')], DUR - tSaved + 1.5, 0.1, 1.8, 1.3, 2800))
put('low', tSaved - 0.05, cello(n('D2'), DUR - tSaved + 0.5, 1.0))
for m, g in [('D4', 0.9), ('F#4', 0.7), ('A4', 0.6), ('D5', 0.6)]: put('piano', tSaved - 0.03, piano(n(m), 3.2, g))
motif(A['life'] - 0.02, ['A5', 'D6', 'F#6'], 0.9, 0.5)
put('perc', tSaved - 0.03, boom(0.4))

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
