# The Iceworm score: an original, fully synthesised cold-war chamber piece, timed to Alex's final word timings.
# Celesta and glockenspiel for the ice, a bouncing pizzicato pulse, low strings and a wind pad, ice cracks, a reactor hum,
# a radar ping and a meltwater drip. python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + SR
B = 60 / 96   # one beat
rng = np.random.default_rng(1959)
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

EM, CM, AM_, BMAJ, GM_, DMJ = chord('E3 G3 B3'), chord('C3 E3 G3'), chord('A2 C3 E3'), chord('B2 D#3 F#3'), chord('G2 B2 D3'), chord('D3 F#3 A3')
E8 = B / 2   # an eighth
MOTIF = [('E5', 1), ('G5', 1), ('B5', 1), ('F#5', 2), ('E5', 1), ('D5', 1), ('B4', 3)]   # the ice motif, in eighths
def motif(bus, t0, fn, transpose=0, g=1.0, pan=0.0):
    t = t0
    for s, l in MOTIF:
        put(bus, t, fn(n(s) + transpose), g, pan); t += l * E8
    return t

# ---------------------------------------------------------------- 1. Hook (0 - w16): the ice motif on celesta, a cold drone; a crack on "eating"
put('pad', 0.0, pad(n('E2'), w(16) + 0.6, 0.05, 0.6, 0.9), 1.0)
put('low', 0.0, section(n('E2'), w(16) + 0.4, 0.05, 0.5, voices=3, bright=0.7), 0.7)
motif('glock', 0.12, glock, 0, 0.9, 0.15)
motif('box', 0.12 + E8 * 0.5, box, -12, 0.5, -0.2)
put('fx', w(14) - 0.04, crack(1.2, 1.0), 1.2, 0.1)
put('timp', w(14) - 0.02, timp(n('E2'), 1.6), 0.7)

# ---------------------------------------------------------------- 2. Imagine (w16 - w48): the pulse starts; music box ticks off cinema, chapel, barber; the reactor hums
t0, t1 = w(16) - 0.05, w(48)
ost('pizz', t0, t1, [n('E3'), n('B3'), n('G3'), n('B3'), n('E3'), n('B3'), n('A3'), n('B3')], E8, pizz, 0.9, -0.1)
for c, a, b in ((EM, t0, w(26)), (CM, w(26), w(33)), (AM_, w(33), w(40)), (BMAJ, w(40), t1)):
    for m in c: put('str', a, section(m + 12, b - a + 0.3, 0.3, 0.3, voices=3, bright=0.7), 0.4)
    put('low', a, section(c[0] - 12, b - a + 0.3, 0.2, 0.3, voices=2, bright=0.6), 0.55)
for i, s in zip((35, 37, 39), ('G5', 'A5', 'B5')): put('box', w(i), box(n(s)), 0.9, 0.2); put('glock', w(i) + 0.02, glock(n(s) + 12, 1.2), 0.35, -0.2)
put('fx', w(43), hum(w(48) - w(43) + 0.5), 1.0)

# ---------------------------------------------------------------- 3. The real plan (w48 - w72): darker; pulse in the low register, timpani on "six hundred"
t0, t1 = w(48), w(72)
ost('pizz', t0, t1, [n('E2'), n('E3'), n('E2'), n('D3'), n('E2'), n('C3'), n('E2'), n('B2')], E8, pizz, 1.0, 0.0)
for c, a, b in ((EM, t0, w(54)), (CM, w(54), w(59)), (AM_, w(59), w(65)), (BMAJ, w(65), t1)):
    for m in c: put('str', a, section(m, b - a + 0.25, 0.15, 0.25, voices=3, bright=0.9), 0.45)
put('pad', w(54), pad(n('E3'), t1 - w(54) + 0.5, 0.6, 0.5), 0.8)
for i in (65, 66): put('timp', w(i), timp(n('B1'), 1.2), 0.9)
put('timp', w(68), timp(n('E2'), 1.6), 1.0)
put('glock', w(69), glock(n('B5')), 0.5, 0.3)

# ---------------------------------------------------------------- 4. Ice is perfect (w72 - w84): a bright lift into C major, sparkles
t0, t1 = w(72), w(84)
ost('pizz', t0, t1, [n('C4'), n('G4'), n('E4'), n('G4')], E8, pizz, 0.8, 0.1)
for m in chord('C4 E4 G4'): put('str', t0, section(m, t1 - t0 + 0.3, 0.1, 0.3, voices=3, bright=1.1), 0.4)
for i, s in zip((78, 79, 80), ('E6', 'G6', 'C7')): put('glock', w(i), glock(n(s), 1.6), 0.55, 0.25)
motif('box', t0 + 0.05, box, 0, 0.55, -0.15)

# ---------------------------------------------------------------- 5. Something's wrong (w84 - w127): the pulse tightens; each clue a step down; ice groans
t0, t1 = w(84), w(127)
put('fx', t0 - 0.05, crack(1.0, 0.7), 0.8, -0.2)
STEPS = [(t0, w(96), chord('E3 G3 B3')), (w(96), w(102), chord('Eb3 G3 Bb3')), (w(102), w(112), chord('D3 F3 A3')), (w(112), t1, chord('C#3 E3 G#3'))]
for k, (a, b, c) in enumerate(STEPS):
    ost('pizz', a, b, [c[0], c[2], c[1], c[2]], E8 * (1 if k < 3 else 0.5), pizz, 0.85 + 0.08 * k, -0.1)
    for m in c: put('str', a, section(m + 12, b - a + 0.2, 0.08, 0.2, voices=3, bright=0.9, trem=8 if k >= 2 else 0), 0.35 + 0.06 * k)
    put('low', a, section(c[0] - 12, b - a + 0.2, 0.08, 0.2, voices=2), 0.6)
    put('timp', a, timp(c[0] - 12, 1.0), 0.55 + 0.1 * k)
for i in (95, 101, 111): put('fx', w(i) + 0.15, crack(0.8, 0.5), 0.55, 0.3)
put('fx', w(114), crack(0.6, 0.3), 0.5); put('fx', w(124), crack(0.6, 0.3), 0.6)

# ---------------------------------------------------------------- 6. The sergeant (w127 - w137): a bassoon giggle, a cheeky pizzicato
for k, s in enumerate(('E3', 'G3', 'E3', 'B2', 'E3')): put('bsn', w(130) + 0.12 + k * 0.11, bassoon(n(s), 0.13), 1.0, 0.1)
for i, s in ((131, 'E4'), (133, 'B3'), (134, 'G4'), (136, 'E3')): put('pizz', w(i), pizz(n(s)), 0.9, -0.15)
put('pad', w(127), pad(n('B2'), w(137) - w(127) + 0.3, 0.3, 0.3), 0.5)

# ---------------------------------------------------------------- 7. The turn (w137 - w163): almost nothing; a lonely music box and a cold pad
t0, t1 = w(137) - 0.1, w(163)
put('pad', t0, pad(n('E2'), t1 - t0 + 0.6, 0.8, 0.8, 1.0), 1.0)
put('low', t0, section(n('E1'), t1 - t0 + 0.6, 1.0, 1.0, voices=2, bright=0.5), 0.55)
put('fx', w(150), hum(1.4, 58), 0.6)   # the reactor goes, one last hum
t = t0 + 0.5
for s in ('B4', 'G4', 'E4', 'F#4', 'B3', 'E4', 'G4', 'F#4', 'E4'):
    put('box', t, box(n(s), 2.0), 0.75, 0.1); t += 2 * E8 * 1.05
put('glock', w(161), glock(n('E5'), 2.0), 0.35)

# ---------------------------------------------------------------- 8. The reveal (w163 - w196): the river; flowing harp, the pulse returns, building to the squeeze
t0, t1 = w(163), w(196)
ost('harp', t0, t1, [n('E3'), n('B3'), n('E4'), n('G4'), n('B4'), n('G4'), n('E4'), n('B3')], E8 / 1.5, harp, 0.55, 0.15)
ost('pizz', w(171), t1, [n('E2'), n('B2'), n('E3'), n('B2')], E8, pizz, 0.8)
for c, a, b in ((EM, t0, w(171)), (CM, w(171), w(179)), (AM_, w(179), w(186)), (BMAJ, w(186), t1)):
    for m in c: put('str', a, section(m + 12, b - a + 0.3, 0.3, 0.3, voices=3, bright=0.8), 0.4)
put('low', w(179), section(n('E1'), t1 - w(179) + 0.3, 1.5, 0.3, voices=3, bright=0.9, swell=lambda t: 0.3 + 0.7 * np.clip(t / 4.0, 0, 1)), 1.0)
motif('glock', w(173), glock, 0, 0.6, -0.2)
put('fx', w(193), crack(1.4, 1.3), 1.1)
put('timp', w(193), timp(n('E2'), 1.8), 1.0); put('timp', w(195), timp(n('B1'), 1.0), 0.9)

# ---------------------------------------------------------------- 9. NASA (w196 - w218): radar pings, the pulse in major, the motif found again
t0, t1 = w(196), w(218)
ost('pizz', t0, t1, [n('E3'), n('B3'), n('G#3'), n('B3')], E8, pizz, 0.85, -0.1)
for c, a, b in ((chord('E3 G#3 B3'), t0, w(205)), (chord('C#3 E3 G#3'), w(205), w(212)), (chord('A2 C#3 E3'), w(212), t1)):
    for m in c: put('str', a, section(m + 12, b - a + 0.3, 0.2, 0.3, voices=3, bright=0.9), 0.4)
for i in (199, 204, 208): put('fx', w(i), ping(), 0.9, 0.2)
put('glock', w(206), glock(n('E6'), 2.0), 0.5)
t = w(208)
for s in ('E5', 'G#5', 'B5', 'F#5', 'E5'): put('glock', t, glock(n(s), 1.4), 0.5, -0.15); t += E8

# ---------------------------------------------------------------- 10. The closer (w218 - end): the music box alone, the motif slowed; meltwater drips
t0 = w(218) - 0.08
put('pad', t0, pad(n('E2'), DUR - t0, 0.6, 1.2, 0.8), 0.8)
t = t0 + 0.1
for s, l in (('E5', 2), ('G5', 2), ('B5', 2), ('F#5', 4), ('E5', 2), ('D5', 2), ('B4', 4)):
    put('box', t, box(n(s), 2.4), 0.8, 0.1); t += l * E8 * 0.9
for k, dt in enumerate((0.0, 0.55, 1.3)): put('fx', w(230) + 0.3 + dt, drip(), 0.8 - 0.15 * k, 0.25 - 0.2 * k)

# ---------------------------------------------------------------- mix: bus gains, a hall reverb, a gentle master
GAIN = {'pizz': 0.9, 'harp': 0.85, 'glock': 0.7, 'box': 0.8, 'tick': 0.75, 'str': 0.9, 'low': 0.95, 'timp': 0.8, 'bsn': 0.8, 'pad': 0.9, 'fx': 0.85}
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
