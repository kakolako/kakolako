# The Harrison score: an original, fully synthesised chamber piece for the 65.9 s cut.
# Pizzicato strings, harpsichord, glockenspiel, music box, wood-block clock ticks, a small string section, timpani, bassoon.
# Every section is timed to Alex's final word timings (voice/voice_tight_final.json).
# python3 tools/score_short.py -> short/score_short.wav: the same score rebuilt for the 47 s YouTube cut (shots 11, 12, 19-22,
# 25, 26 dropped). Word slots are unchanged; dropped words sit on their seam, so the cues tied to them are removed.
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'short/words_short.json')))
w = lambda i: W[i]['s']
DUR = json.load(open(os.path.join(ROOT, 'short/plan.json')))['new_duration']
N = int(DUR * SR) + SR
B = 60 / 112   # one beat
rng = np.random.default_rng(1761)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    """'D4', 'F#5', 'Bb2' -> midi"""
    k = NAMES[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k

BUS = {k: np.zeros((N, 2)) for k in ['pizz', 'harp', 'glock', 'box', 'tick', 'str', 'low', 'timp', 'bsn']}
SEND = {'pizz': 0.22, 'harp': 0.18, 'glock': 0.45, 'box': 0.5, 'tick': 0.12, 'str': 0.35, 'low': 0.3, 'timp': 0.25, 'bsn': 0.15}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    x = x[: N - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414
    BUS[bus][i:i + len(x), 1] += x * r * 1.414
def env_ar(L, a, r):
    e = np.ones(L); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R)
    return e
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x)

# ---------------------------------------------------------------- instruments
def pizz(m, d=0.7):
    f = hz(m); t = tt(d); x = np.zeros_like(t); p = 0.14
    for k in range(1, 14):
        if f * k > 9000: break
        a = abs(np.sin(np.pi * k * p)) / k ** 1.1
        x += a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (3.2 + f / 260) * (1 + 0.45 * (k - 1)))
    thump = lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 90) * 0.15
    return (x + thump) * env_ar(len(t), 0.002, 0.03) * 0.5
def harp(m, d=1.4):
    f = hz(m); t = tt(d); x = np.zeros_like(t); p = 0.09
    for det in (-1.8, 1.8):
        ff = f * 2 ** (det / 1200)
        for k in range(1, 40):
            if ff * k > 12000: break
            a = abs(np.sin(np.pi * k * p)) / k ** 0.75
            x += a * np.sin(2 * np.pi * ff * k * t + 0.7 * k) * np.exp(-t * (1.3 + f / 700) * (1 + 0.09 * (k - 1)))
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 400) * 0.08
    return (x * 0.22 + click) * env_ar(len(t), 0.001, 0.05)
def glock(m, d=2.4):
    f = hz(m); t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dc) for r, a, dc in [(1, 1, 1.1), (2.76, 0.42, 3.5), (5.40, 0.2, 7), (8.93, 0.1, 12)])
    x += hp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 250) * 0.15
    return x * env_ar(len(t), 0.001, 0.08) * 0.32
def box(m, d=2.2):
    f = hz(m); t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t + ph) * np.exp(-t * dc) for r, a, dc, ph in [(1, 1, 0.9, 0), (1.003, 0.35, 1.0, 1), (5.93, 0.16, 6, 0), (11.7, 0.05, 14, 0)])
    return x * env_ar(len(t), 0.0015, 0.1) * 0.3
def tick(tock=False, d=0.14):
    t = tt(d); f1, f2 = (820, 1260) if tock else (1150, 1780)
    x = (np.sin(2 * np.pi * f1 * t) + 0.6 * np.sin(2 * np.pi * f2 * t)) * np.exp(-t * 70)
    x += bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 300) * 0.5
    return x * 0.25
def section(m, d, att=0.35, rel=0.5, vib=0.0028, voices=3, bright=1.0, trem=0.0, swell=None):
    """a small string section: detuned sawtooths with vibrato, through a soft low-pass"""
    f = hz(m); t = tt(d); x = np.zeros_like(t)
    for v in range(voices):
        det = 2 ** (((v - (voices - 1) / 2) * 6) / 1200)
        fi = f * det * (1 + vib * np.sin(2 * np.pi * (5.1 + 0.37 * v) * t + v))
        ph = 2 * np.pi * np.cumsum(fi) / SR
        for k in range(1, 30):
            if f * k > 7000: break
            x += np.sin(k * ph) / k ** (1.15 / bright)
    x = lp(x, min(9000, 1500 + f * 3 * bright), 2) / voices
    e = env_ar(len(t), att, rel)
    if trem: e *= 0.55 + 0.45 * np.abs(np.sin(np.pi * trem * t))
    if swell is not None: e *= swell(t)
    return x * e * 0.16
def timp(m, d=2.0):
    f = hz(m); t = tt(d); fd = f * (1 + 0.02 * np.exp(-t * 20))
    ph = 2 * np.pi * np.cumsum(fd) / SR
    x = np.sin(ph) * np.exp(-t * 1.6) + 0.5 * np.sin(1.5 * ph) * np.exp(-t * 3) + 0.25 * np.sin(1.98 * ph) * np.exp(-t * 4)
    x += lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 25) * 0.4
    return x * env_ar(len(t), 0.002, 0.2) * 0.5
def bassoon(m, d=0.18):
    f = hz(m); t = tt(d); x = np.zeros_like(t)
    for k in range(1, 20):
        if f * k > 6000: break
        form = np.exp(-((f * k - 480) / 380) ** 2) + 0.35 * np.exp(-((f * k - 1150) / 300) ** 2) + 0.15
        x += form * np.sin(2 * np.pi * f * k * t) / k ** 0.5
    return x * env_ar(len(t), 0.012, 0.06) * 0.22

def chord(names): return [n(s) for s in names.split()]
DM, BB, GM, AM, FM = chord('D3 F3 A3'), chord('Bb2 D3 F3'), chord('G2 Bb2 D3'), chord('A2 C#3 E3'), chord('F2 A2 C3')
DMAJ, GMAJ, AMAJ = chord('D3 F#3 A3'), chord('G2 B2 D3'), chord('A2 C#3 E3')

# ---------------------------------------------------------------- 1. Hook (0 - 4.29): the tick, the sneaky motif, the harpsichord answer
for b in range(9): put('tick', b * B, tick(b % 2 == 1), 0.9, 0.15)
for b, s in [(0, 'D4'), (0.5, 'F4'), (1, 'A4'), (1.5, 'G#4'), (2, 'A4')]: put('pizz', b * B, pizz(n(s)), 1.0, -0.15)
put('pizz', 3 * B, pizz(n('D3'), 0.9), 1.0)
for b, s in [(4, 'A4'), (4.5, 'G4'), (5, 'F4'), (5.5, 'E4'), (6, 'D4'), (7, 'C#4'), (7.5, 'E4')]: put('harp', b * B, harp(n(s)), 1.0, 0.2)
put('harp', 6 * B, harp(n('A2'), 1.6), 0.7); put('harp', 6 * B + 0.02, harp(n('E3'), 1.6), 0.5)

# ---------------------------------------------------------------- 2. The prize (bars 2-9 on the same grid): bouncing pizzicato, harpsichord, sea swells
PROG = [DM, BB, GM, AM]
MOTIF = {0: ['D4', 'F4', 'A4', 'G#4', 'A4'], 2: ['G4', 'Bb4', 'D5', 'C#5', 'D5']}
mock_beat = w(80) / B   # "One astronomer laughed"
for bar in range(2, 10):
    c = PROG[(bar - 2) % 4]; t0 = bar * 4 * B
    for bb in (0, 2):
        if t0 + bb * B < w(80) - 0.05: put('pizz', t0 + bb * B, pizz(c[0] - (0 if bb == 0 else -7), 0.8), 1.0, -0.1)
    for bb in (0.5, 1.5, 2.5, 3.5):
        if t0 + bb * B < w(80) - 0.05:
            for i, m in enumerate(c): put('pizz', t0 + bb * B + i * 0.004, pizz(m + 12, 0.35), 0.32, 0.25)
    if bar >= 4:   # harpsichord arpeggio enters
        arp = [c[0] + 12, c[1] + 12, c[2] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[0] + 12, c[1] + 12]
        for k, m in enumerate(arp):
            if t0 + k * B / 2 < w(80) - 0.05: put('harp', t0 + k * B / 2, harp(m, 0.9), 0.55, 0.3)
    if (bar - 2) % 4 in MOTIF and bar in (2, 4, 6, 8):
        for k, s in enumerate(MOTIF[(bar - 2) % 4]):
            put('pizz', t0 + k * B / 2, pizz(n(s) + 12, 0.5), 0.6, -0.2)
    if bar % 2 == 1:
        put('glock', t0 + 3.5 * B, glock(c[2] + 36, 2.0), 0.55, 0.35)
    if bar in (2, 6):   # a low cello swell: the sea
        L = min(4 * 4 * B, w(80) - t0)
        put('low', t0, section(n('D2'), L, 1.2, 1.0, voices=3, bright=0.8, swell=lambda t, L=L: 0.35 + 0.65 * np.sin(np.pi * np.clip(t / L, 0, 1)) ** 1.5), 0.9)
for b in range(9, int(mock_beat) + 1): put('tick', b * B, tick(b % 2 == 1), 0.55, 0.15)

# ---------------------------------------------------------------- 3. The mockery (w80 - w94): a pompous flourish, a bassoon giggle, a sly descent
t0 = w(80)
for i, m in enumerate(chord('D3 A3 D4 F4 A4')): put('harp', t0 + i * 0.025, harp(m, 1.6), 0.8, 0.1)
for k, s in enumerate(['D6', 'C6', 'Bb5', 'A5', 'G5', 'F5', 'E5', 'D5']): put('harp', t0 + 0.5 * B + k * B / 4, harp(n(s), 0.6), 0.7, 0.2)
for k in range(8): put('harp', t0 + 2.6 * B + k * B / 8, harp(n('E5') if k % 2 == 0 else n('F5'), 0.3), 0.45, 0.2)
for i, m in enumerate(chord('A2 E3 A3 C#4')): put('harp', t0 + 3.6 * B + i * 0.02, harp(m, 1.2), 0.7, 0.1)
q = w(85)   # "On a rolling ship?"
for k, s in enumerate(['D3', 'F3', 'A3', 'F3']): put('bsn', q + k * B / 2, bassoon(n(s)), 1.0, -0.25)
r0 = w(89)   # "It'll be wrong by dinner."
for k, s in enumerate(['A4', 'G4', 'F4', 'E4', 'D4', 'C#4', 'D4']): put('pizz', r0 + k * B / 2, pizz(n(s), 0.5), 0.75, -0.1)
for b in np.arange(t0, w(94), B): put('tick', b, tick(int(round((b - t0) / B)) % 2 == 1), 0.4, 0.15)

# ---------------------------------------------------------------- 4. The lowest point (w94 - w118): violas, a lonely music box, the ticking slows
t0 = w(94) + 0.05; t1 = w(118) - 0.08
L4 = t1 - t0; pad = [(DM, t0, L4 / 2), (AM, t0 + L4 / 2, L4 / 2)]   # this cut keeps only one line here
for c, s, d in pad:
    for m in c: put('str', s, section(m + 12, d + 0.4, 0.5, 0.45, voices=3, bright=0.7), 0.55, 0.0)
mel = [('A5', 0, 1), ('F5', 1, 1), ('D5', 2, 2), ('F5', 4, 1), ('D5', 5, 1), ('Bb4', 6, 2), ('G5', 8, 1), ('F5', 9, 0.8), ('E5', 10.6, 1.4)]
for s, b, d in mel:
    if t0 + b * B < t1 - 0.3: put('box', t0 + b * B, box(n(s), 2.0), 0.9, 0.2)
tk, step = t0, 2 * B
while tk < t1 - 0.2: put('tick', tk, tick(False), 0.3, 0.15); tk += step; step *= 1.12

# ---------------------------------------------------------------- 5. The voyage (w118 - w141): sea in the low strings, tremolo violins climbing, the ticking speeds up, timpani roll
t0 = w(118); t1 = w(141) - 0.06; L = t1 - t0
grow = lambda t: np.clip(t / L, 0, 1)
put('low', t0, section(n('D2'), L, 0.4, 0.05, voices=3, bright=0.9, swell=lambda t: (0.45 + 0.55 * grow(t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.45 * t))), 1.1)
put('low', t0, section(n('D3'), L, 0.8, 0.05, voices=2, bright=0.9, swell=lambda t: 0.3 + 0.7 * grow(t)), 0.6)
steps = ['A4', 'Bb4', 'C5', 'D5', 'E5', 'F5']
sl = L / len(steps)
for k, s in enumerate(steps):
    for m in (n(s), n(s) - 12):
        put('str', t0 + k * sl, section(m, sl + 0.05, 0.05, 0.04, voices=3, bright=1.2, trem=11), 0.45 + 0.12 * k, 0.1 if m > 70 else -0.1)
tk = t0
while tk < t1 - 0.05:
    g = grow(np.array([tk - t0]))[0]
    put('tick', tk, tick(int(tk * 10) % 2 == 0), 0.3 + 0.5 * g, 0.15)
    tk += B * (1.0 if g < 0.33 else 0.5 if g < 0.66 else 0.25)
tk = t0 + 0.3
while tk < t1 - 0.05:
    g = grow(np.array([tk - t0]))[0]
    put('timp', tk, timp(n('D2'), 0.5), 0.08 + 0.4 * g ** 1.5, 0.0); tk += 0.065

# ---------------------------------------------------------------- 6. Five seconds (w141 - w161): a hush, a held shimmer; then the judges' stiff minuet and three stabs
t0 = w(141)
for i, s in enumerate(['D6', 'F#6', 'A6']): put('glock', t0 + i * 0.03, glock(n(s), 3.0), 0.7, -0.2 + 0.2 * i)
for s in ('D5', 'A5'): put('box', t0 + 0.05, box(n(s), 2.6), 0.6, 0.1)
for m in DMAJ: put('str', t0, section(m + 12, 1.45, 0.4, 0.6, voices=3, bright=0.7), 0.35)
t0 = w(147)   # "The judges still wouldn't pay."
mn = [('D5', 0, 1), ('A4', 1, 0.5), ('F4', 1.5, 0.5), ('D4', 2, 1), ('C#5', 3, 0.5), ('E5', 3.5, 0.5), ('A4', 4, 1)]
for s, b, d in mn: put('harp', t0 + b * B * 0.85, harp(n(s), 0.9), 0.65, 0.2)
put('harp', t0, harp(n('D3'), 1.2), 0.55, -0.1); put('harp', t0 + 3 * B * 0.85, harp(n('A2'), 1.2), 0.55, -0.1)
for i, idx in enumerate((152, 155, 158)):   # "Do it again." "Take it apart." "Build two more."
    c = [DM, GM, AM][i]
    for j, m in enumerate(c + [c[0] + 12]): put('harp', w(idx) + j * 0.012, harp(m + 12, 0.7), 0.7, 0.0)
    put('pizz', w(idx), pizz(c[0], 0.6), 0.8, -0.1)

# ---------------------------------------------------------------- 7. Inside the clockwork (w161 - w204): interlocking ostinatos like gears, a music-box counter-melody
t0 = w(161); t1 = w(204) - 0.05
GEAR = [DM, DM, FM, BB, AM, AM]
bars = int(np.ceil((t1 - t0) / (4 * B)))
for bar in range(bars):
    c = GEAR[bar % len(GEAR)]; tb = t0 + bar * 4 * B
    osti = [c[0], c[2], c[0], c[2] + 0, c[1], c[2], c[0], c[2]]
    for k, m in enumerate(osti):
        if tb + k * B / 2 < t1: put('pizz', tb + k * B / 2, pizz(m, 0.45), 0.7 if k % 2 == 0 else 0.5, -0.2)
    pat = [c[2] + 12, c[0] + 24, c[1] + 24, c[0] + 24]
    for k in range(16):
        if tb + k * B / 4 < t1: put('harp', tb + k * B / 4, harp(pat[k % 4], 0.5), 0.33, 0.3)
    for k in range(16):
        if tb + k * B / 4 < t1: put('tick', tb + k * B / 4, tick(k % 4 == 0), 0.32 if k % 4 == 0 else 0.14, 0.15)
cm = ['F5', 'E5', 'D5', 'A5', 'G5', 'F5', 'E5', 'C#5', 'D5', 'F5', 'A5']
for k, s in enumerate(cm):
    tk = t0 + k * 2 * B
    if tk < t1 - 0.3: put('box', tk, box(n(s), 1.8), 0.6, 0.25)

# ---------------------------------------------------------------- 8. Vindication (w204 - w232): D major, the motif sung by the strings; then the music box alone for the closer
t0 = w(204); t1 = w(232) - 0.05
VB = [(DMAJ, 0), (GMAJ, 1), (AMAJ, 2), (DMAJ, 3)]
for c, bar in VB:
    tb = t0 + bar * 4 * B
    if tb >= t1: break
    d = min(4 * B, t1 - tb)
    for m in c: put('low', tb, section(m, d + 0.25, 0.25, 0.25, voices=3, bright=0.8), 0.55)
    for bb in (0, 1, 2, 3):
        if tb + bb * B < t1: put('pizz', tb + bb * B, pizz(c[0] - 12 + (7 if bb % 2 else 0), 0.6), 0.75, -0.1)
    arp = [c[0] + 12, c[1] + 12, c[2] + 12, c[0] + 24, c[1] + 24, c[0] + 24, c[2] + 12, c[1] + 12]
    for k, m in enumerate(arp):
        if tb + k * B / 2 < t1: put('harp', tb + k * B / 2, harp(m, 1.0), 0.5, 0.3)
    put('glock', tb, glock(c[2] + 36, 2.2), 0.5, 0.35)
song = [('D5', 0, 2), ('F#5', 2, 1), ('A5', 3, 1), ('B5', 4, 2), ('D6', 6, 2), ('C#6', 8, 1), ('B5', 9, 1), ('A5', 10, 1), ('E5', 11, 1), ('F#5', 12, 2.8)]
for s, b, d in song:
    ts = t0 + b * B
    if ts < t1 - 0.1:
        dd = min(d * B + 0.15, t1 - ts + 0.12)
        put('str', ts, section(n(s), dd, 0.18, 0.12, voices=4, bright=1.1, vib=0.004), 0.9 + 0.08 * min(b, 8) / 8, 0.05)
# the closer: "They looked up at the stars." rising; "He looked down at his watch." falling; then one final tick
for idx, s in ((233, 'D5'), (234, 'A5'), (237, 'D6'), (239, 'D6'), (240, 'A5'), (242, 'F#5'), (243, 'D5')):
    put('box', w(idx), box(n(s), 2.6), 0.85, 0.1)
put('tick', W[-1]['e'] + 0.18, tick(True, 0.25), 1.1, 0.0)

# ---------------------------------------------------------------- mix: bus gains, a hall reverb, a gentle master
GAIN = {'pizz': 0.9, 'harp': 0.85, 'glock': 0.7, 'box': 0.8, 'tick': 0.75, 'str': 0.9, 'low': 0.95, 'timp': 0.8, 'bsn': 0.8}
dry = sum(BUS[k] * GAIN[k] for k in BUS)
send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(2.3 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 6500) * np.exp(-ti * 2.9) for _ in range(2)], 1)
ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = dry + wet * 0.9
mix = mix[: int(DUR * SR)]
mix = hp(mix.T, 35).T
tail = int(0.4 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
peak = np.abs(mix).max(); mix *= 0.7 / peak
os.makedirs(os.path.join(ROOT, 'short/score_short_stems'), exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save(os.path.join(ROOT, 'short/score_short.wav'), mix)
for k in BUS:
    s = BUS[k][: int(DUR * SR)] * GAIN[k] * 0.7 / peak
    save(os.path.join(ROOT, f'short/score_short_stems/{k}.wav'), s)
print('score', DUR, 's, peak normalised; sections at', [round(x, 2) for x in (0, w(80), w(94), w(118), w(141), w(161), w(204), w(232))])
