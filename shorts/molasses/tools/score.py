# The Molasses score: an original, fully synthesised candy waltz that turns to dread, timed to Alex's final word timings.
# A music-box candy motif, a pizzicato oom-pah-pah waltz, a nervous tick, a bassoon shrug, rivet pops, a rushing tremolo
# wave, a pulse that slows and sets like cold syrup, and the motif again, slow, for the closer. python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + SR
B = 60 / 150   # one beat
rng = np.random.default_rng(1919)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    """'D4', 'F#5', 'Bb2' -> midi"""
    k = NAMES[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k

BUS = {k: np.zeros((N, 2)) for k in ['pizz', 'harp', 'glock', 'box', 'tick', 'str', 'low', 'timp', 'bsn', 'pad', 'fx']}
SEND = {'pizz': 0.22, 'harp': 0.18, 'glock': 0.45, 'box': 0.5, 'tick': 0.12, 'str': 0.35, 'low': 0.3, 'timp': 0.25, 'bsn': 0.15, 'pad': 0.5, 'fx': 0.4}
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

# ---------------------------------------------------------------- new voices for the ice
def pad(m, d, att=1.2, rel=1.5, bright=0.6):
    """a cold wind pad: filtered noise tuned to the note, plus a soft detuned sine choir"""
    f = hz(m); t = tt(d)
    x = sum(np.sin(2 * np.pi * f * (1 + dt) * t + i) for i, dt in enumerate((-0.004, 0, 0.0035))) / 3
    air = bp(rng.standard_normal(len(t)), f * 1.5, min(f * 6, 9000)) * 0.35 * bright
    return (x * 0.5 + air) * env_ar(len(t), att, rel) * 0.22
def crack(d=0.9, big=1.0):
    """ice cracking: a sharp click, then a crackle tail and a low groan"""
    t = tt(d)
    clicks = np.zeros(len(t)); idx = rng.integers(0, int(len(t) * 0.5), 26); clicks[idx] = rng.uniform(0.3, 1, len(idx)) * np.exp(-t[idx] * 6)
    x = bp(clicks, 1200, 7000) * 3 + hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 60) * 0.6
    groan = np.sin(2 * np.pi * (70 + 25 * np.exp(-t * 3)) * t) * np.exp(-t * 3.5) * 0.6 * big
    return (x + groan) * 0.3
def hum(d, f=58.0):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return x * env_ar(len(t), 0.4, 0.6) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t)) * 0.12
def ping(m=n('B5'), d=1.6):
    """a sonar/radar ping: a pure tone with a short metallic ring, echoed"""
    f = hz(m); t = tt(d)
    x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 3.2)
    y = x.copy()
    for k, g in ((0.32, 0.45), (0.64, 0.2)):
        i = int(k * SR); y[i:] += x[:len(x) - i] * g
    return y * 0.22
def drip(d=0.5):
    t = tt(d); f = 900 + 1400 * (1 - np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * 0.25
def sub(d=0.6):
    t = tt(d); return np.sin(2 * np.pi * (52 + 30 * np.exp(-t * 25)) * t) * np.exp(-t * 6) * 0.6
def ost(bus, t0, t1, notes, step, fn, g=1.0, pan=0.0, accent=4):
    k = 0; t = t0
    while t < t1 - 0.02:
        put(bus, t, fn(notes[k % len(notes)]), g * (1.15 if k % accent == 0 else 0.85), pan)
        k += 1; t += step


def rivet(d=0.5):
    """a rivet popping: a sharp crack, then a short inharmonic steel ring"""
    t = tt(d)
    x = hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 120) * 0.9
    x += sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t * dc) for i, (f, a, dc) in enumerate([(1630, 0.5, 18), (2710, 0.35, 24), (4120, 0.25, 30), (870, 0.3, 14)]))
    return x * 0.35
def gloop(d=0.6):
    """a thick syrup gloop: a low sine falling, with a soft bubble"""
    t = tt(d); f = 140 * np.exp(-t * 2.5) + 55
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * env_ar(len(t), 0.01, 0.1) * 0.5
def steel(d=2.2):
    """steel bending: a low groan sliding down with a metallic shimmer"""
    t = tt(d); f = 95 * (1 - 0.25 * t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.37) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 4.1) / SR)
    x += bp(rng.standard_normal(len(t)), 1500, 4000) * 0.15
    return x * env_ar(len(t), 0.25, 0.8) * 0.25

def chord(names): return [n(s) for s in names.split()]
FMAJ, BBMAJ, C7, DMIN, FMIN, DBMAJ = chord('F3 A3 C4'), chord('Bb2 D3 F3'), chord('C3 E3 Bb3'), chord('D3 F3 A3'), chord('F3 Ab3 C4'), chord('Db3 F3 Ab3')
CANDY = [('C5', 1), ('F5', 1), ('A5', 1), ('G5', 2), ('F5', 1), ('E5', 1), ('G5', 1), ('F5', 4)]   # the candy motif, in beats
def motif(bus, t0, fn, transpose=0, g=1.0, pan=0.0, stretch=1.0, notes=CANDY):
    t = t0
    for s, l in notes:
        put(bus, t, fn(n(s) + transpose), g, pan); t += l * B * stretch
    return t
def waltz(t0, t1, c, g=0.9, step=B):
    """oom-pah-pah: bass on 1, the chord on 2 and 3"""
    k = 0; t = t0
    while t < t1 - 0.02:
        if k % 3 == 0: put('pizz', t, pizz(c[0] - 12), g * 1.15, -0.05)
        else: [put('pizz', t, pizz(m + 12, 0.5), g * 0.42, 0.15) for m in c[1:]]
        k += 1; t += step

# ---------------------------------------------------------------- 1. Hook (0 - w17): the candy motif on music box and glock; a dark low note under "glue"
put('pad', 0.0, pad(n('F3'), w(16), 0.05, 0.4, 0.6), 0.6)
motif('box', 0.08, box, 0, 0.95, 0.12)
motif('glock', 0.08 + B * 0.5, glock, 12, 0.3, -0.2)
for m in FMAJ: put('str', 0.0, section(m + 12, w(12), 0.05, 0.5, voices=3, bright=0.9), 0.3)
put('low', w(12), section(n('Db2'), w(17) - w(12) + 0.6, 0.15, 0.5, voices=3, bright=0.6), 0.9)
put('timp', w(16), timp(n('Db2'), 1.6), 0.8)
put('fx', w(16) + 0.05, gloop(0.7), 0.7)

# ---------------------------------------------------------------- 2. Imagine + Offer (w17 - w60): a bouncy candy waltz in F major; glock sparkle on "free candy"
t0, t1 = w(17) - 0.05, w(60)
bars = [(FMAJ, t0, w(25)), (BBMAJ, w(25), w(31)), (C7, w(31), w(36)), (FMAJ, w(36), w(45)), (BBMAJ, w(45), w(52)), (C7, w(52), w(56)), (FMAJ, w(56), t1)]
for c, a, b in bars:
    waltz(a, b, c, 0.85)
    for m in c: put('str', a, section(m + 12, b - a + 0.3, 0.25, 0.3, voices=3, bright=0.8), 0.25)
put('glock', w(31), glock(n('C6'), 1.6), 0.4, 0.2)          # "steel tank"
for i, s in ((33, 'C5'), (34, 'F5'), (35, 'A5')): put('box', w(i), box(n(s)), 0.7, 0.2)   # five stories tall, stacking up
motif('box', w(39), box, 0, 0.55, -0.1)                          # "the company says it's perfectly safe": the motif, sweetly
for i, s in ((55, 'A6'), (56, 'C7'), (58, 'F6'), (59, 'A6')): put('glock', w(i), glock(n(s), 1.6), 0.55, 0.25)
put('fx', w(56), drip(), 0.5, 0.3)

# ---------------------------------------------------------------- 3. Evidence (w60 - w91): each clue steps the harmony down; strings creak
t0, t1 = w(60), w(91)
STEPS = [(t0, w(70), chord('F3 Ab3 C4')), (w(70), w(74), chord('Db3 F3 Ab3')), (w(74), w(85), chord('Bb2 Db3 F3')), (w(85), t1, chord('G2 Bb2 Db3'))]
for k, (a, b, c) in enumerate(STEPS):
    waltz(a, b, c, 0.75 + 0.06 * k)
    for m in c: put('str', a, section(m + 12, b - a + 0.2, 0.1, 0.2, voices=3, bright=0.8, trem=7 if k >= 2 else 0), 0.3 + 0.05 * k)
    put('low', a, section(c[0] - 12, b - a + 0.2, 0.1, 0.2, voices=2), 0.55)
    put('timp', a, timp(c[0] - 12, 1.0), 0.45 + 0.1 * k)
put('fx', w(65), steel(1.4), 0.7, -0.2)                         # "groans"
for i in (71, 87, 90): put('fx', w(i) + 0.1, drip(), 0.55, 0.3)  # leaks; "bleed"
put('fx', w(81), gloop(0.5), 0.4, -0.2)                          # paint

# ---------------------------------------------------------------- 4. Warning (w91 - w117): a nervous ticking pulse; a bassoon shrug on "Relax"
t0, t1 = w(91), w(113)
k = 0; t = t0
while t < t1 - 0.02: put('tick', t, tick(k % 2 == 1), 0.8, 0.15); k += 1; t += B / 2
for c, a, b in ((chord('D3 F3 Bb3'), t0, w(102)), (chord('E3 G3 Bb3'), w(102), t1)):
    for m in c: put('str', a, section(m + 12, b - a + 0.2, 0.2, 0.2, voices=3, bright=0.8, trem=9), 0.35)
    put('low', a, section(c[0] - 12, b - a + 0.2, 0.2, 0.2, voices=2), 0.5)
put('pizz', w(103), pizz(n('Bb3')), 0.9); put('pizz', w(105), pizz(n('A3')), 0.9)   # "warns his boss"
for k2, s in enumerate(('C3', 'F2')): put('bsn', w(113) + k2 * 0.26, bassoon(n(s), 0.24), 1.0, 0.1)           # "Re-lax"
for k2, s in enumerate(('A2', 'G2', 'F2', 'C2')): put('bsn', w(114) + k2 * 0.14, bassoon(n(s), 0.13), 0.9, 0.1)   # "it's only molasses"
put('pad', w(113), pad(n('C3'), w(117) - w(113) + 0.3, 0.3, 0.3), 0.5)

# ---------------------------------------------------------------- 5. The turn (w117 - w138): near silence, a high pad warming; rivets pop like gunshots
t0, t1 = w(117) - 0.1, w(138)
put('pad', t0, pad(n('A5'), t1 - t0 + 0.3, 1.0, 0.2, 0.8), 0.7)
put('pad', w(124), pad(n('F5'), t1 - w(124) + 0.3, 1.0, 0.2, 1.0), 0.6)   # the weather turns warm
put('low', t0, section(n('F1'), t1 - t0 + 0.2, 1.0, 0.2, voices=2, bright=0.5, swell=lambda t: 0.4 + 0.6 * np.clip(t / 6, 0, 1)), 0.6)
t = t0 + 0.4
for s in ('C5', 'F5', 'A5', 'G5'):
    put('box', t, box(n(s), 2.0), 0.55, 0.1); t += B * 2.2
for k2, tt0 in enumerate((w(133), w(134) + 0.05, w(135), w(135) + 0.22, w(136), w(137), w(137) + 0.24, w(137) + 0.42)):
    put('fx', tt0, rivet(), 0.75 + 0.04 * k2, (-0.3, 0.3)[k2 % 2]); put('pizz', tt0, pizz(n('C2'), 0.4), 0.5 + 0.05 * k2)
put('str', w(133), section(n('C4'), t1 - w(133) + 0.1, 1.0, 0.05, voices=3, bright=1.0, trem=12, swell=lambda t: np.clip(t / 2, 0, 1)), 0.6)

# ---------------------------------------------------------------- 6. The reveal (w138 - w166): the burst; a rushing tremolo wave, harp torrents, a swell; steel bends
t0, t1 = w(138), w(166)
put('timp', t0, timp(n('D2'), 2.0), 1.1); put('fx', t0, sub(0.9), 1.0); put('fx', w(140), steel(1.0), 0.7, 0.2)
for c, a, b in ((DMIN, w(140), w(147)), (BBMAJ, w(147), w(154)), (chord('G2 Bb2 D3'), w(154), w(159)), (chord('A2 C#3 E3'), w(159), t1)):
    for m in c: put('str', a, section(m + 12, b - a + 0.2, 0.05, 0.2, voices=3, bright=1.1, trem=14), 0.5)
    put('low', a, section(c[0] - 12, b - a + 0.2, 0.05, 0.2, voices=3, bright=0.9, trem=14), 0.75)
    put('timp', a, timp(c[0] - 12, 1.2), 0.8)
ost('harp', w(145), w(159), [n('D3'), n('F3'), n('A3'), n('D4'), n('F4'), n('A4'), n('D5'), n('A4')], B / 4, harp, 0.5, 0.15, accent=8)
put('low', w(149), section(n('D1'), w(159) - w(149), 1.2, 0.2, voices=3, bright=1.0, swell=lambda t: 0.3 + 0.7 * np.clip(t / 2.5, 0, 1)), 0.9)
put('timp', w(153), timp(n('D2'), 1.0), 1.0); put('timp', w(158), timp(n('A1'), 1.0), 1.0)
put('fx', w(159), steel(2.0), 1.1, -0.1)
for k2, tt0 in enumerate(np.arange(w(141), w(159), 0.55)): put('fx', tt0, gloop(0.5), 0.35, (-0.4, 0.4)[k2 % 2])

# ---------------------------------------------------------------- 7. The mechanism (w166 - w198): warm = flowing harp; cold = the pulse slows and sets
put('pad', w(166) - 0.1, pad(n('D3'), w(171) - w(166) + 0.3, 0.2, 0.3), 0.6)
put('glock', w(170), glock(n('D6'), 1.4), 0.45)                                        # "deadly"
ost('harp', w(171), w(177), [n('F4'), n('A4'), n('C5'), n('F5'), n('A5'), n('F5'), n('C5'), n('A4')], B / 3, harp, 0.55, 0.2, accent=8)
for m in FMAJ: put('str', w(171), section(m + 12, w(177) - w(171) + 0.3, 0.2, 0.3, voices=3, bright=0.9), 0.3)
# cold: each pizz note further apart, lower and heavier, until it stops on "solid"
t = w(178); gap = B * 0.45; m = n('A3')
while t < w(182) + 0.05:
    put('pizz', t, pizz(m, 0.6), 0.9); put('pizz', t, pizz(m - 12, 0.6), 0.5)
    t += gap; gap *= 1.32; m -= 2
put('timp', w(182) + 0.05, timp(n('D2'), 1.6), 0.9); put('fx', w(182) + 0.05, gloop(0.8), 0.6)
for m in DMIN: put('str', w(178), section(m, w(183) - w(178) + 0.3, 0.6, 0.3, voices=3, bright=0.6), 0.35)
# the wave spreads, cools, sets: a low drone and a cluster that thickens; slow glock drops
put('low', w(183), section(n('D1'), w(198) - w(183) + 0.4, 0.4, 0.4, voices=3, bright=0.6), 0.95)
for k2, s in enumerate(('D3', 'Eb3', 'A3', 'C4')):
    put('str', w(183) + k2 * 0.9, section(n(s), w(198) - w(183) - k2 * 0.9 + 0.3, 0.8, 0.3, voices=3, bright=0.7), 0.3)
for i, s in ((185, 'A5'), (190, 'F5'), (193, 'D5')): put('glock', w(i), glock(n(s), 2.0), 0.4, 0.2)
put('fx', w(193), gloop(0.9), 0.5)

# ---------------------------------------------------------------- 8. Aftermath (w198 - w215): somber low strings; a dry pluck on "the tank"
t0, t1 = w(198) - 0.1, w(215)
for c, a, b in ((DMIN, t0, w(205)), (chord('Bb2 D3 F3'), w(205), w(210)), (chord('C3 E3 G3'), w(210), t1)):
    for m in c: put('str', a, section(m, b - a + 0.3, 0.4, 0.3, voices=3, bright=0.7), 0.4)
    put('low', a, section(c[0] - 12, b - a + 0.3, 0.4, 0.3, voices=2, bright=0.6), 0.6)
put('timp', w(198), timp(n('D2'), 2.0), 0.7)
put('bsn', w(206), bassoon(n('D3'), 0.3), 0.6); put('bsn', w(209), bassoon(n('A2'), 0.25), 0.6)   # "anarchists ... bomb": a doubtful shrug
put('pizz', w(214), pizz(n('C3'), 0.6), 1.1); put('pizz', w(214), pizz(n('C2'), 0.6), 0.8)

# ---------------------------------------------------------------- 9. The closer (w215 - end): the music box alone, the candy motif slow, warm summer major
t0 = w(215) - 0.08
put('pad', t0, pad(n('F3'), DUR - t0, 0.6, 1.4, 0.6), 0.8)
for m in FMAJ: put('str', t0, section(m + 12, DUR - t0, 0.8, 1.4, voices=3, bright=0.7), 0.22)
motif('box', t0 + 0.1, box, 0, 0.85, 0.1, stretch=1.12)
put('glock', w(228), glock(n('F6'), 2.0), 0.45, -0.2)

# ---------------------------------------------------------------- mix: bus gains, a hall reverb, a gentle master
GAIN = {'pizz': 0.9, 'harp': 0.85, 'glock': 0.7, 'box': 0.8, 'tick': 0.6, 'str': 0.9, 'low': 0.95, 'timp': 0.8, 'bsn': 0.8, 'pad': 0.9, 'fx': 0.85}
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
os.makedirs(os.path.join(ROOT, 'audio/score_v1_stems'), exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save(os.path.join(ROOT, 'audio/score_v1.wav'), mix)
for k in BUS:
    s = BUS[k][: int(DUR * SR)] * GAIN[k] * 0.7 / peak
    save(os.path.join(ROOT, f'audio/score_v1_stems/{k}.wav'), s)
print('score', DUR, 's')
