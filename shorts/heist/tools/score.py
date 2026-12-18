# The Heist score: an original, fully synthesised sneaky pizzicato caper in D minor, timed to Alex's final word timings.
# A tiptoeing pizzicato walk, a ticking hi-hat, glock sparkles on the diamonds, three stingers for the three tricks, a bright
# major burst for the "heist of the century", a bassoon for the sandwich, near silence for the morning walk, and the sneak again, slow. python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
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
rng = np.random.default_rng(2003)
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

# ---------------------------------------------------------------- the caper
E8 = 0.25   # an eighth note at 120 bpm
DMI, GMI, A7, BBM, FMJ, CMJ = chord('D3 F3 A3'), chord('G2 Bb2 D3'), chord('A2 C#3 G3'), chord('Bb2 D3 F3'), chord('F3 A3 C4'), chord('C3 E3 G3')
SNEAK = [('D4', 1), ('F4', 1), ('A4', 1), ('G#4', 1), ('A4', 2), ('F4', 1), ('D4', 1), ('E4', 1), ('C#4', 1), ('D4', 4)]   # in eighths
def sneak(bus, t0, fn, tr=0, g=1.0, pan=0.0, st=1.0):
    t = t0
    for s_, l in SNEAK: put(bus, t, fn(n(s_) + tr), g, pan); t += l * E8 * st
    return t
def walk(t0, t1, c, g=0.9, step=E8 * 2):
    """a tiptoeing pizzicato bass: root, fifth, a chromatic step up"""
    seq = [c[0] - 12, c[2] - 12, c[0] - 11, c[0] - 12 + 7]; k = 0; t = t0
    while t < t1 - 0.02:
        put('pizz', t, pizz(seq[k % 4], 0.5), g * (1.1 if k % 4 == 0 else 0.8), -0.05)
        if k % 2 == 1: [put('pizz', t, pizz(m + 12, 0.35), g * 0.3, 0.2) for m in c[1:]]
        k += 1; t += step
def hat(t0, t1, g=0.5, step=E8):
    k = 0; t = t0
    while t < t1 - 0.02: put('tick', t, tick(k % 2 == 1), g * (1 if k % 2 else 0.6), 0.3); k += 1; t += step
def bwomp(t0, notes=('A2', 'G#2', 'G2', 'F#2'), d=0.22, g=1.0):
    for k, s_ in enumerate(notes): put('bsn', t0 + k * d, bassoon(n(s_), d * (2.6 if k == len(notes) - 1 else 1.0)), g, 0.1)

# 1. Hook (0 - w20): the sneak on pizzicato, a glock twinkle on "diamonds", a bassoon "wah-wah" on "sandwich"
walk(0.0, w(17), DMI, 0.8); hat(0.0, w(17), 0.4)
sneak('box', 0.05, box, 12, 0.55, 0.15)
for k, s_ in enumerate(('A6', 'D7', 'F7', 'A7')): put('glock', w(13) + k * 0.07, glock(n(s_), 1.4), 0.45, -0.2)
bwomp(w(19) - 0.05, ('A2', 'G#2', 'G2', 'F#2'), 0.17, 1.0)
# 2. Setup (w20 - w36): the vault: a low pad, a slow timp on "untouchable"
put('pad', w(20), pad(n('D3'), w(36) - w(20) + 0.4, 0.4, 0.6, 0.5), 0.8)
for m in DMI: put('str', w(20), section(m, w(36) - w(20) + 0.3, 0.4, 0.4, voices=3, bright=0.6), 0.3)
walk(w(20), w(36), DMI, 0.55, E8 * 4)
for i, s_ in ((25, 'D6'), (29, 'F6'), (32, 'A6')): put('glock', w(i), glock(n(s_), 1.8), 0.35, 0.2)
put('timp', w(35), timp(n('D2'), 1.6), 0.75); put('low', w(35), section(n('D2'), 1.2, 0.05, 0.8, voices=3, bright=0.5), 0.7)
# 3. Plan (w36 - w68): the walk proper, the hat, the sneak on harp; a click on "pen"
for c, a, b in ((DMI, w(36), w(44)), (GMI, w(44), w(49)), (A7, w(49), w(56)), (DMI, w(56), w(68))):
    walk(a, b, c, 0.9); hat(a, b, 0.45)
sneak('harp', w(36) + 0.05, harp, 0, 0.5, -0.2)
sneak('box', w(56), box, 12, 0.45, 0.2)
put('glock', w(67) + 0.05, glock(n('E7'), 0.5), 0.5, 0.3)
# 4. Layers (w68 - w99): tension builds; a stinger on each trick; the door: a long swell to a timp on "years"
for m in chord('D3 F3 Bb3'): put('str', w(68), section(m, w(77) - w(68) + 0.2, 0.5, 0.2, voices=3, bright=0.7, trem=0.0), 0.35)
put('low', w(68), section(n('D2'), w(77) - w(68), 0.5, 0.3, voices=3, bright=0.5), 0.6)
hat(w(68), w(77), 0.35, E8 / 2)
for i in (77, 81, 86):   # "The heat sensor?" "The light sensor?" "The cameras?": a held breath
    put('pizz', w(i), pizz(n('A2'), 0.4), 0.8)
for k, (i, s_) in enumerate(((80, 'D'), (84, 'F'), (88, 'A'))):   # the answers: a pizz chord + glock stab, climbing
    for m in DMI: put('pizz', w(i), pizz(m + 12 + 3 * k, 0.5), 0.55, 0.1)
    put('glock', w(i), glock(n(s_ + '6') + 0, 1.2), 0.55, -0.2); put('timp', w(i), timp(n('D2') + 3 * k, 0.6), 0.45)
for m in chord('A2 C#3 E3 G3'): put('str', w(90), section(m, w(99) - w(90) + 0.2, 0.9, 0.2, voices=3, bright=0.8), 0.4)
put('low', w(90), section(n('A1'), w(99) - w(90), 0.9, 0.2, voices=3, bright=0.5), 0.75)
put('timp', w(98), timp(n('A1'), 1.2), 0.85)
# 5. Success (w99 - w119): the heist of the century: a bright F major burst, harp runs, glock sparkle
for c, a, b in ((FMJ, w(99) - 0.05, w(105)), (BBM, w(105), w(111)), (CMJ, w(111), w(115)), (FMJ, w(115), w(119))):
    walk(a, b, c, 0.85); hat(a, b, 0.4)
    for m in c: put('str', a, section(m + 12, b - a + 0.3, 0.15, 0.3, voices=3, bright=0.9), 0.3)
for k, s_ in enumerate(('F5', 'A5', 'C6', 'F6', 'A6', 'C7')): put('harp', w(99) + k * 0.06, harp(n(s_), 1.2), 0.5, 0.2)
for k, s_ in enumerate(('C7', 'A6', 'F6', 'A6', 'C7', 'F7')): put('glock', w(108) + k * 0.09, glock(n(s_), 1.0), 0.4, -0.2)
sneak('box', w(111), box, 15, 0.5, 0.15)   # the motif in F, triumphant
put('timp', w(118), timp(n('F2'), 1.2), 0.7)
# 6. Loop (w119 - w131): the floor drops: a low note, the hat alone, slowing
put('low', w(119), section(n('D2'), w(131) - w(119) + 0.2, 0.2, 0.4, voices=3, bright=0.4), 0.4)
put('pad', w(119), pad(n('D3'), w(131) - w(119), 0.3, 0.4, 0.4), 0.35)
hat(w(119), w(131), 0.25, E8 * 2)
put('pizz', w(130), pizz(n('D2'), 0.6), 1.0); put('pizz', w(130) + 0.25, pizz(n('C#2'), 0.6), 0.9)
# 7. Dump (w131 - w155): a casual stroll; the sandwich gets the bassoon
for c, a, b in ((DMI, w(131), w(140)), (GMI, w(140), w(148)), (A7, w(148), w(155))):
    walk(a, b, c, 0.75); hat(a, b, 0.35, E8 * 2)
for i, s_ in ((148, 'A5'), (149, 'D6')): put('glock', w(i), glock(n(s_), 0.9), 0.35, 0.2)
bwomp(w(152), ('D3', 'C#3', 'C3', 'B2'), 0.16, 0.9)
# 8. The turn (w155 - w180): the next morning: near silence, a music box and a birdlike glock, a grumpy bassoon
put('pad', w(155) - 0.1, pad(n('F3'), w(180) - w(155) + 0.2, 0.8, 0.6, 0.5), 0.45)
for m in FMJ: put('str', w(155), section(m + 12, w(168) - w(155), 0.8, 0.5, voices=3, bright=0.6), 0.18)
sneak('box', w(156), box, 15, 0.45, 0.1, st=1.6)
for k, tt0 in enumerate((w(164), w(164) + 0.11, w(166), w(166) + 0.09)): put('glock', tt0, glock(n(('C7', 'E7', 'D7', 'G7')[k]), 0.4), 0.25, 0.4)
bwomp(w(168), ('F2', 'E2', 'F2'), 0.2, 0.8)
walk(w(168), w(180), DMI, 0.6, E8 * 2)
put('timp', w(179), timp(n('D2'), 0.8), 0.6)
# 9. Reveal (w180 - w200): the net closes: the hat doubles, strings climb, a timp on "upstairs"
for k, (c, a, b) in enumerate(((DMI, w(180), w(186)), (BBM, w(186), w(190)), (GMI, w(190), w(194)), (A7, w(194), w(200)))):
    walk(a, b, c, 0.85, E8); hat(a, b, 0.45, E8 / 2)
    for m in c: put('str', a, section(m + 12, b - a + 0.2, 0.2, 0.2, voices=3, bright=0.7 + 0.1 * k), 0.3)
put('timp', w(199), timp(n('D2'), 1.4), 0.9); put('low', w(199), section(n('D2'), 1.0, 0.03, 0.8, voices=3, bright=0.6), 0.8)
# 10. Fall (w200 - w224): the arrest: a descending pizz, a thud on "prison", the diamonds' twinkle fading
for k, s_ in enumerate(('D4', 'C4', 'Bb3', 'A3', 'G3', 'F3', 'E3', 'D3')): put('pizz', w(200) + k * 0.5, pizz(n(s_), 0.6), 0.8, 0.1)
hat(w(200), w(213), 0.3, E8 * 2)
put('timp', w(216), timp(n('D2'), 1.4), 0.8); put('low', w(213), section(n('D2'), w(217) - w(213), 0.05, 0.4, voices=3, bright=0.4), 0.7)
put('pad', w(217), pad(n('D4'), w(224) - w(217) + 0.3, 0.5, 0.5, 0.7), 0.7)
for k, s_ in enumerate(('A6', 'F6', 'D6', 'A5')): put('glock', w(217) + 0.2 + k * 0.42, glock(n(s_), 1.8), 0.4 - 0.06 * k, (-0.3, 0.3)[k % 2])
# 11. Closer (w224 - end): the sneak, slow, on the music box; a last bassoon shrug after "litter"
t0 = w(224) - 0.06
put('pad', t0, pad(n('D3'), DUR - t0, 0.5, 1.2, 0.5), 0.45)
sneak('box', t0 + 0.05, box, 12, 0.5, 0.1, st=1.25)
walk(t0, w(237), DMI, 0.4, E8 * 2)
bwomp(w(237) + 0.3, ('A2', 'D2'), 0.22, 0.85)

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
