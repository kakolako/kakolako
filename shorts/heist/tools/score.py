# The Heist score v2: an original, fully synthesised spy-jazz caper in E minor, timed to Alex's final word timings.
# Different palette from the earlier films: a swung upright bass, brushes and a ride cymbal, finger snaps, a twangy
# baritone guitar spy riff, vibraphone, a muted trumpet, and a trombone "wah-wah" for the sandwich.
# python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + SR
BT = 60 / 132           # one beat, 132 bpm
SW = (0.64, 0.36)       # swung eighths
rng = np.random.default_rng(2003)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NAMES[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
def chord(names): return [n(s) for s in names.split()]
BUS = {k: np.zeros((N, 2)) for k in ['bass', 'drums', 'snap', 'gtr', 'vib', 'tpt', 'bone', 'pad', 'fx']}
SEND = {'bass': 0.08, 'drums': 0.15, 'snap': 0.3, 'gtr': 0.35, 'vib': 0.45, 'tpt': 0.4, 'bone': 0.25, 'pad': 0.5, 'fx': 0.4}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[: N - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414; BUS[bus][i:i + len(x), 1] += x * r * 1.414
def tt(d): return np.arange(int(d * SR)) / SR
def env(L, a, r):
    e = np.ones(L); A = max(1, int(a * SR)); R = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x)
def ks(f, d, damp=0.996, bright=0.5):
    """Karplus-Strong plucked string"""
    L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); buf = lp(buf, 1000 + 6000 * bright) if L > 30 else buf
    out = np.zeros(int(d * SR)); b = buf.copy()
    for i in range(len(out)):
        j = i % L; out[i] = b[j]; b[j] = damp * 0.5 * (b[j] + b[(j + 1) % L])
    return out
# ---------------------------------------------------------------- instruments
def ubass(m, d=0.45):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)
    thump = lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 60) * 0.6
    return (x * np.exp(-t * 4.5) + thump) * env(len(t), 0.004, 0.05) * 0.5
def ride(d=0.9, g=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((3120, 4310, 5530, 6890, 8150)))
    x = x * 0.12 + hp(rng.standard_normal(len(t)), 6000) * 0.25
    return x * np.exp(-t * 5.5) * 0.25 * g
def brush(d=0.22):
    t = tt(d); return bp(rng.standard_normal(len(t)), 1500, 7000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * 0.18
def kick(d=0.3):
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-t * 30)) / SR) * np.exp(-t * 12) * 0.6
def snap(d=0.12):
    t = tt(d); return (bp(rng.standard_normal(len(t)), 1800, 4500) * np.exp(-t * 70) + np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 90) * 0.3) * 0.5
def gtr(m, d=0.7, trem=0.0):
    """twangy baritone guitar with spring-ish slapback; optional tremolo"""
    x = ks(hz(m), d, 0.997, 0.8) * 0.6
    x = np.tanh(x * 2.2) * 0.5 + bp(x, 600, 3500) * 0.6
    if trem: x *= 0.6 + 0.4 * np.sin(2 * np.pi * trem * tt(d)) ** 2
    y = x.copy(); i = int(0.11 * SR); y[i:] += x[:-i] * 0.35
    return y * env(len(y), 0.003, 0.08)
def vib(m, d=1.6):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8)
    return x * np.exp(-t * 1.8) * (0.75 + 0.25 * np.sin(2 * np.pi * 5.5 * t)) * env(len(t), 0.002, 0.2) * 0.3
def brass(m, d, wah=0.0, bend=0.0, mute=True):
    """a muted trumpet / trombone: a sawtooth through a moving band-pass, with vibrato and an optional bend down"""
    t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.25, 0, 1)) * 2 ** (bend * np.clip(t / d, 0, 1) / 12)
    ph = np.cumsum(f) / SR; x = 2 * (ph % 1) - 1
    lo = 500 if mute else 250; hi = 2400 if mute else 1600
    if wah:
        cut = lo + (hi - lo) * (0.5 + 0.5 * np.sin(2 * np.pi * wah * t - np.pi / 2))
        y = np.zeros_like(x); seg = 600
        for k in range(0, len(x), seg):
            c = float(cut[k]); y[k:k + seg] = bp(x[max(0, k - 2000):k + seg], c * 0.6, c * 1.4)[-len(x[k:k + seg]):]
        x = y
    else: x = bp(x, lo, hi)
    return x * env(len(t), 0.03, min(0.12, d * 0.4)) * 0.35
def pad(m, d, a=1.0, r=1.2, g=1.0):
    t = tt(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * (1 + dt) * t + i) for i, dt in enumerate((-0.004, 0, 0.004))) / 3
    return lp(x + 0.2 * bp(rng.standard_normal(len(t)), f, f * 4), 2500) * env(len(t), a, r) * 0.16 * g
def hit(m, d=1.6):   # a big band stab: brass chord + low tom
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 3) + 60) / SR) * np.exp(-t * 5) * 0.5
# ---------------------------------------------------------------- patterns
def swing_times(t0, t1):
    out = []; t = t0; k = 0
    while t < t1 - 0.02: out.append((t, k)); t += BT * SW[k % 2]; k += 1
    return out
def walkbass(t0, t1, roots, g=1.0):
    """a walking bass on the beat: root, third, fifth, a chromatic approach to the next root"""
    beats = int((t1 - t0) / BT); 
    for b in range(beats):
        r = roots[(b // 4) % len(roots)]; nx = roots[(b // 4 + 1) % len(roots)]
        m = [r, r + 3, r + 7, nx - 1 if nx > r else nx + 1][b % 4]
        put('bass', t0 + b * BT, ubass(m), g * (1.1 if b % 4 == 0 else 0.9), -0.05)
def kit(t0, t1, g=1.0, snaps=True, ridek=True, kick_on=True):
    beats = int((t1 - t0) / BT)
    for b in range(beats):
        t = t0 + b * BT
        if ridek:
            put('drums', t, ride(0.8, 1.0 if b % 2 == 0 else 0.7), g * 0.8, 0.35)
            if b % 2 == 1: put('drums', t + BT * SW[0], ride(0.5, 0.5), g * 0.6, 0.35)
        put('drums', t, brush(), g * (0.9 if b % 2 else 0.5), -0.2)
        if snaps and b % 2 == 1: put('snap', t, snap(), g * 0.9, 0.25)
        if kick_on and b % 4 == 0: put('drums', t, kick(), g * 0.7)
SPY = ['E3', 'F#3', 'F#3', 'G3', 'G3', 'G#3', 'G#3', 'G3']   # the spy riff (eighths)
def spy(t0, t1, g=1.0, tr=0):
    k = 0
    for t, _ in swing_times(t0, t1):
        put('gtr', t, gtr(n(SPY[k % len(SPY)]) + tr, 0.45), g, -0.25); k += 1
EM, AM, B7, CM, G_, D_ = chord('E3 G3 B3'), chord('A2 C3 E3'), chord('B2 D#3 A3'), chord('C3 E3 G3'), chord('G2 B2 D3'), chord('D3 F#3 A3')
def vibchord(t0, c, d=1.6, g=1.0): [put('vib', t0 + k * 0.015, vib(m + 12, d), g * 0.7, 0.2) for k, m in enumerate(c)]
def wahwah(t0, notes, d=0.3, g=1.0):
    for k, s in enumerate(notes):
        last = k == len(notes) - 1
        put('bone', t0 + k * d, brass(n(s), d * (2.8 if last else 1.05), wah=3.2 / d / 2 if not last else 4.5, bend=-1.0 if last else 0, mute=False), g, 0.1)

# ---------------------------------------------------------------- 1. Hook (0 - w20): snaps, the bass, the spy riff on twang guitar; vibes on "diamonds"; trombone wah-wah on "sandwich"
walkbass(0.0, w(18), [n('E2'), n('A1'), n('E2'), n('B1')], 0.9)
kit(0.0, w(18), 0.8, ridek=False, kick_on=False)
spy(0.0, w(13), 0.75)
vibchord(w(13), chord('E4 G4 B4 D5'), 1.8, 1.0)
for k, s in enumerate(('B5', 'E6', 'G6')): put('vib', w(13) + 0.25 + k * 0.12, vib(n(s), 1.0), 0.4, -0.3)
wahwah(w(19) - 0.08, ('B2', 'A#2', 'A2', 'G#2'), 0.18, 1.0)
# 2. Setup (w20 - w36): the vault: bass pedal, a dark muted-trumpet line, the ride alone
put('pad', w(20), pad(n('E3'), w(36) - w(20) + 0.5, 0.6, 0.6), 0.9)
for k in range(int((w(36) - w(20)) / (BT * 2))): put('bass', w(20) + k * BT * 2, ubass(n('E2'), 0.7), 0.8)
kit(w(20), w(36), 0.55, snaps=False, kick_on=False)
for i, s, d in ((24, 'B4', 0.5), (26, 'C5', 0.5), (29, 'B4', 0.9), (32, 'G4', 0.5), (34, 'F#4', 0.4), (35, 'E4', 1.4)):
    put('tpt', w(i), brass(n(s), d), 0.8, 0.15)
put('drums', w(35), hit(0), 0.8)
# 3. Plan (w36 - w68): the full groove: walking bass, ride, snaps, the spy riff; vibes comp; a vibe "click" on "pen"
walkbass(w(36), w(68), [n('E2'), n('E2'), n('A1'), n('B1')], 1.0)
kit(w(36), w(68), 0.85)
spy(w(36), w(49), 0.7); spy(w(56), w(66), 0.6, 0)
for i, c in ((44, AM), (49, EM), (52, B7), (60, EM)): vibchord(w(i), c, 1.2, 0.8)
put('vib', w(67) + 0.05, vib(n('E7'), 0.4), 0.6, 0.4)
# 4. Layers (w68 - w99): drums drop to a tense ride + bass ostinato; a brass stab on each answer, climbing; the door: a crescendo
for t, k in swing_times(w(68), w(99)):
    put('bass', t, ubass(n('E2') if k % 2 == 0 else n('E2') + 12, 0.25), 0.7)
    put('drums', t, ride(0.4, 0.6), 0.5, 0.35)
for k, (q, a) in enumerate(((77, 80), (81, 84), (86, 88))):
    put('vib', w(q), vib(n('B4'), 0.5), 0.5, -0.2)
    for m in [n('E4') + 3 * k, n('G4') + 3 * k, n('B4') + 3 * k]: put('tpt', w(a), brass(m, 0.35), 0.55, (-0.2, 0.2)[m % 2])
    put('snap', w(a), snap(), 1.0, 0.2); put('drums', w(a), kick(), 0.8)
put('pad', w(90), pad(n('B2'), w(99) - w(90) + 0.2, 1.2, 0.1, 1.4), 1.0)
for m in chord('B3 D#4 F#4 A4'): put('tpt', w(90), brass(m, w(99) - w(90), 0, 0) * np.linspace(0.2, 1, int((w(99) - w(90)) * SR)), 0.5, 0.1)
put('drums', w(98), hit(0), 1.0)
# 5. Success (w99 - w119): heist of the century: big-band swing in G major, the trumpet takes the riff up a key, vibes sparkle
walkbass(w(99) - 0.03, w(119), [n('G1'), n('C2'), n('D2'), n('G1')], 1.0)
kit(w(99) - 0.03, w(119), 1.0)
for i, c in ((99, G_), (105, CM), (111, D_), (115, G_)): vibchord(w(i), c, 1.4, 0.8)
for t, k in swing_times(w(101), w(111)):
    put('tpt', t, brass(n(['G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4', 'E4'][k % 8]), 0.25), 0.55, 0.15)
for k, s in enumerate(('G5', 'B5', 'D6', 'G6')): put('vib', w(115) + k * 0.08, vib(n(s), 1.4), 0.45, -0.3)
put('drums', w(118), hit(0), 0.9)
# 6. Loop (w119 - w131): the band stops; one bass note and a lonely ride
put('bass', w(119), ubass(n('E2'), 1.2), 0.9)
for k in range(int((w(131) - w(119)) / BT)): put('drums', w(119) + k * BT, ride(0.6, 0.5), 0.35, 0.35)
put('tpt', w(125), brass(n('B4'), 0.5), 0.4); put('tpt', w(127) + 0.1, brass(n('A#4'), 1.0, bend=-1), 0.4)
# 7. Dump (w131 - w155): a casual stroll: brushes, a lazy bass, the riff on vibes; the trombone again for the sandwich
walkbass(w(131), w(152), [n('E2'), n('A1'), n('B1'), n('E2')], 0.8)
kit(w(131), w(152), 0.6, ridek=False)
for t, k in swing_times(w(135), w(147)):
    if k % 2 == 0: put('vib', t, vib(n(SPY[(k // 2) % 8]) + 24, 0.5), 0.4, 0.3)
wahwah(w(152) - 0.05, ('E3', 'D#3', 'D3', 'C#3'), 0.17, 1.0)
# 8. The turn (w155 - w180): the next morning: no drums, a soft pad, vibes like birdsong; a grumpy trombone on "sick of people"
put('pad', w(155) - 0.1, pad(n('G3'), w(168) - w(155) + 0.4, 1.0, 0.8), 1.0)
for k, (tt0, s) in enumerate(((w(156), 'G5'), (w(157), 'B5'), (w(160), 'D6'), (w(164), 'E6'), (w(164) + 0.12, 'G6'), (w(166), 'D6'))): put('vib', tt0, vib(n(s), 1.4), 0.4, (-0.3, 0.3)[k % 2])
put('bone', w(168), brass(n('E2'), 0.3, mute=False), 0.7); put('bone', w(168) + 0.32, brass(n('D#2'), 0.6, bend=-0.5, mute=False), 0.7)
for k in range(int((w(180) - w(170)) / BT)): put('bass', w(170) + k * BT, ubass(n('E2') + (0, 0, 3, 2)[k % 4], 0.4), 0.7)
put('pad', w(170), pad(n('E3'), w(180) - w(170), 0.5, 0.3), 0.7)
# 9. Reveal (w180 - w200): the net closes: double-time ride, the spy riff on tremolo guitar, brass climbing, a hit on "upstairs"
walkbass(w(180), w(199), [n('E2'), n('C2'), n('A1'), n('B1')], 1.0)
for t, k in swing_times(w(180), w(199)): put('drums', t, ride(0.4, 0.8), 0.6, 0.35)
kit(w(180), w(199), 0.7, ridek=False)
for t, k in swing_times(w(180), w(199)):
    if k % 2 == 0: put('gtr', t, gtr(n(SPY[(k // 2) % 8]), 0.4, trem=14), 0.6, -0.25)
for i, s in ((186, 'E4'), (190, 'G4'), (194, 'B4')): put('tpt', w(i), brass(n(s), 0.6), 0.6, 0.15)
put('drums', w(199), hit(0), 1.0); put('tpt', w(199), brass(n('E5'), 1.0, bend=-1), 0.6)
# 10. Fall (w200 - w224): busted: a descending bass, the snaps, a slam on "prison"; the diamonds' vibe twinkle fading
for k, s in enumerate(('E3', 'D3', 'C3', 'B2', 'A2', 'G2', 'F#2', 'E2')): put('bass', w(200) + k * BT, ubass(n(s), 0.5), 0.9)
kit(w(200), w(213), 0.5, ridek=False, kick_on=False)
put('drums', w(216), hit(0), 1.0); put('bone', w(216), brass(n('E2'), 1.0, mute=False), 0.6)
put('pad', w(217), pad(n('E4'), w(224) - w(217) + 0.4, 0.6, 0.6), 0.8)
for k, s in enumerate(('B5', 'G5', 'E5', 'B4')): put('vib', w(217) + 0.2 + k * 0.45, vib(n(s), 1.8), 0.5 - 0.08 * k, (-0.3, 0.3)[k % 2])
# 11. Closer (w224 - end): the spy riff once more, slow and dry; the trombone's last word after "litter"
t0 = w(224) - 0.06
for k in range(int((w(237) - t0) / (BT * 2))): put('bass', t0 + k * BT * 2, ubass(n('E2'), 0.6), 0.7)
for k in range(int((w(237) - t0) / BT)):
    if k % 2: put('snap', t0 + k * BT, snap(), 0.7, 0.25)
for k, s in enumerate(SPY[:6]): put('gtr', t0 + 0.05 + k * BT * 0.75, gtr(n(s), 0.6), 0.55, -0.25)
vibchord(w(230), chord('E4 G4 B4 D5'), 2.0, 0.7)
wahwah(w(237) + 0.35, ('B2', 'E2'), 0.24, 0.9)

# ---------------------------------------------------------------- mix
GAIN = {'bass': 0.5, 'drums': 1.3, 'snap': 1.6, 'gtr': 1.5, 'vib': 1.3, 'tpt': 1.2, 'bone': 2.4, 'pad': 1.0, 'fx': 0.8}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(1.6 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 7000) * np.exp(-ti * 3.6) for _ in range(2)], 1)
ir[: int(0.01 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = (dry + wet * 0.7)[: int(DUR * SR)]
mix = hp(mix.T, 35).T
tail = int(0.4 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
peak = np.abs(mix).max(); mix *= 0.7 / peak
os.makedirs(os.path.join(ROOT, 'audio/score_v1_stems'), exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save(os.path.join(ROOT, 'audio/score_v1.wav'), mix)
for f_ in os.listdir(os.path.join(ROOT, 'audio/score_v1_stems')): os.remove(os.path.join(ROOT, 'audio/score_v1_stems', f_))
for k in BUS: save(os.path.join(ROOT, f'audio/score_v1_stems/{k}.wav'), BUS[k][: int(DUR * SR)] * GAIN[k] * 0.7 / peak)
print('score', DUR, 's')
