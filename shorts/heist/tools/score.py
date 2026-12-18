# The Heist score v3: an original, fully synthesised modern heist hip-hop beat in E minor at 92 bpm, timed to Alex's
# final word timings. Boom-bap drums, a gliding 808, a dark detuned pluck riff, staccato synth strings, vinyl crackle,
# a record scratch, risers and impacts, a tape stop for the arrest. No orchestra, no jazz: a new palette for this film.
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
BT = 60 / 92; S16 = BT / 4
rng = np.random.default_rng(2003)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['kick', 'snare', 'hat', 'sub', 'pluck', 'str', 'pad', 'fx', 'vinyl']}
SEND = {'kick': 0.0, 'snare': 0.18, 'hat': 0.05, 'sub': 0.0, 'pluck': 0.3, 'str': 0.35, 'pad': 0.45, 'fx': 0.3, 'vinyl': 0.0}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[: N - i] * g; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414; BUS[bus][i:i + len(x), 1] += x * r * 1.414
def tt(d): return np.arange(int(d * SR)) / SR
def env(L, a, r):
    e = np.ones(L); A = min(L, max(1, int(a * SR))); R = min(L, max(1, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[L - R:] *= np.linspace(1, 0, R); return e
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x)
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
# ---------------------------------------------------------------- drums and bass
def kick(d=0.45):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t * 35)) / SR) * np.exp(-t * 7)
    return np.tanh((x + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 400) * 0.4) * 1.8) * 0.8
def snare(d=0.35):
    t = tt(d); body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)
    nz = bp(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 16)
    return np.tanh((body * 0.6 + nz * 1.1) * 1.5) * 0.55
def clap(d=0.3):
    t = tt(d); e = sum(np.exp(-np.clip(t - k * 0.011, 0, None) * 60) * (t >= k * 0.011) for k in range(3)) + np.exp(-t * 14) * 0.5
    return bp(rng.standard_normal(len(t)), 900, 6000) * e * 0.35
def hat(d=0.06, open_=False):
    t = tt(0.3 if open_ else d); x = hp(rng.standard_normal(len(t)), 7000)
    return x * np.exp(-t * (9 if open_ else 70)) * 0.22
def sub808(m, d, glide_to=None, gl=0.08):
    t = tt(d); f = np.full(len(t), hz(m))
    if glide_to is not None: k = int(gl * SR); f[-k:] = np.linspace(hz(m), hz(glide_to), k) if k < len(f) else f[-k:]
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(x * 1.6) * env(len(t), 0.005, 0.06) * np.exp(-t * 0.9) * 0.7
def pluck(m, d=0.35, bright=1.0):
    t = tt(d); f = hz(m)
    x = saw(f * 0.997, t) + saw(f * 1.004, t) + 0.5 * np.sign(np.sin(2 * np.pi * f / 2 * t))
    cut = 400 + 3500 * bright * np.exp(-t * 18)
    y = np.zeros_like(x); seg = 480
    for k in range(0, len(x), seg): y[k:k + seg] = lp(x[max(0, k - 2400):k + seg], float(cut[k]))[-len(x[k:k + seg]):]
    return y * np.exp(-t * 7) * env(len(t), 0.002, 0.05) * 0.18
def strs(m, d=0.18):   # staccato synth strings
    t = tt(d); f = hz(m); x = sum(saw(f * (1 + dt), t) for dt in (-0.006, 0, 0.006)) / 3
    return lp(x, 2800) * env(len(t), 0.008, 0.07) * 0.18
def pad(m, d, a=0.8, r=1.0, g=1.0):
    t = tt(d); f = hz(m); x = sum(saw(f * (1 + dt), t) for dt in (-0.005, 0.0, 0.005)) / 3
    return lp(x, 900) * env(len(t), a, r) * 0.12 * g
def impact(d=2.0):
    t = tt(d); boom = np.sin(2 * np.pi * np.cumsum(30 + 90 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.2)
    return np.tanh((boom + lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 5) * 0.5) * 1.5) * 0.7
def riser(d):
    t = tt(d); u = t / d; x = bp(rng.standard_normal(len(t)), 800, 7000) * u ** 2 + 0.3 * np.sin(2 * np.pi * np.cumsum(200 + 1400 * u ** 2) / SR) * u
    return x * 0.25
def scratch(d=0.35):
    t = tt(d); sp = np.sin(2 * np.pi * 7 * t) ** 2; f = 300 + 1800 * sp
    return bp(rng.standard_normal(len(t)), 400, 5000) * sp * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 * sp
def siren(d):
    t = tt(d); f = 700 + 300 * np.sin(2 * np.pi * 1.4 * t); return lp(saw(f, t), 2500) * env(len(t), 0.3, 0.3) * 0.05
def tuba(m, d, bend=0.0):
    t = tt(d); f = hz(m) * 2 ** (bend * t / d / 12); x = saw(f, t) + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(x, 700) * env(len(t), 0.04, 0.12) * 0.3
# ---------------------------------------------------------------- patterns (16th grid)
def beat(t0, t1, g=1.0, kicks=(0, 7, 10), snares=(4, 12), hats=2, roll=False, clapon=True):
    steps = int((t1 - t0) / S16)
    for s in range(steps):
        t = t0 + s * S16; p = s % 16
        if p in kicks: put('kick', t, kick(), g)
        if p in snares: put('snare', t, snare(), g * 0.9, 0.05); clapon and put('snare', t + 0.004, clap(), g * 0.5, -0.1)
        if hats and s % hats == 0: put('hat', t + (0.012 if s % 4 == 2 else 0), hat(), g * (0.8 if s % 4 == 0 else 0.55), 0.3)
        if roll and p in (13, 14, 15): put('hat', t + S16 / 2, hat(0.04), g * 0.45, 0.3)
RIFF = ['E4', 'G4', 'B4', 'A#4', 'B4', 'G4', 'F#4', 'E4']   # the sneaky riff (8 x 16th-pairs)
def riff(t0, t1, g=1.0, tr=0, step=2, bright=1.0):
    steps = int((t1 - t0) / (S16 * step))
    for k in range(steps): put('pluck', t0 + k * S16 * step, pluck(n(RIFF[k % 8]) + tr, 0.3, bright), g, (-0.25, 0.25)[k % 2])
def bassline(t0, t1, roots, g=1.0):
    bars = int(np.ceil((t1 - t0) / (BT * 4)))
    for b in range(bars):
        r = roots[b % len(roots)]; t = t0 + b * BT * 4
        if t >= t1: break
        put('sub', t, sub808(r, min(BT * 2.5, t1 - t)), g)
        if t + BT * 2.75 < t1: put('sub', t + BT * 2.75, sub808(r, BT * 1.2, glide_to=r + 12 if b % 2 else r - 2), g * 0.85)
def stabs(t0, notes, g=1.0, step=S16 * 2):
    for k, m in enumerate(notes): put('str', t0 + k * step, strs(m, 0.16), g, (-0.2, 0.2)[k % 2])
def vinyl(d):
    y = np.zeros(int(d * SR)); k = rng.integers(0, len(y) - 100, int(d * 30))
    for i in k: y[i:i + 60] += hp(rng.standard_normal(60), 2000) * np.exp(-np.arange(60) / 10) * rng.uniform(0.2, 1)
    return y * 0.12 + lp(rng.standard_normal(len(y)), 400) * 0.01
put('vinyl', 0, vinyl(DUR), 1.0)
E2, C2, A1, B1, G1, D2 = n('E2'), n('C2'), n('A1'), n('B1'), n('G1'), n('D2')

# 1. Hook (0 - w20): the beat drops on frame one; the riff; a record scratch and stop on "sandwich"
beat(0.0, w(19) - 0.05, 1.0, roll=True); bassline(0.0, w(19) - 0.05, [E2, C2]); riff(0.0, w(19) - 0.05, 0.9)
put('fx', w(19) - 0.12, scratch(0.4), 1.0)
put('pluck', w(19) + 0.3, pluck(n('E3'), 0.6, 0.5), 0.9)
# 2. Vault (w20 - w36): drums out; a cold drone, a sub hit on "untouchable"
put('pad', w(20), pad(n('E3'), w(36) - w(20) + 0.4, 0.5, 0.5), 1.0); put('pad', w(20), pad(n('B3'), w(36) - w(20) + 0.4, 0.8, 0.5), 0.7)
for i in (23, 32): put('sub', w(i), sub808(E2, 1.2), 0.8)
put('fx', w(35), impact(1.6), 0.8)
# 3. Plan (w36 - w68): the beat returns, laid back; riff; staccato strings sneaking
beat(w(36), w(68), 0.85, kicks=(0, 10), hats=2)
bassline(w(36), w(68), [E2, E2, A1, B1], 0.9); riff(w(36), w(68), 0.75, bright=0.7)
for i in (44, 52, 60): stabs(w(i), [n('E4'), n('G4'), n('B4'), n('G4')], 0.7)
put('fx', w(67) + 0.05, hat(0.02) * 3, 0.8)   # the pen camera click
# 4. Layers (w68 - w99): tension: doubled hats, kick on every beat, three string stabs climbing, a riser into an impact
beat(w(68), w(90), 0.8, kicks=(0, 4, 8, 12), snares=(), hats=1, clapon=False)
put('sub', w(68), sub808(E2, w(90) - w(68)), 0.7)
for k, i in enumerate((80, 84, 88)):
    stabs(w(i), [n('E4') + 3 * k, n('G4') + 3 * k, n('B4') + 3 * k], 0.9, 0.04)
    put('snare', w(i), snare(), 0.9); put('kick', w(i), kick(), 1.0)
put('fx', w(90), riser(w(98) - w(90)), 1.0); put('pad', w(90), pad(n('B2'), w(98) - w(90), 1.5, 0.1, 1.5), 1.0)
put('fx', w(98), impact(2.0), 1.0)
# 5. Success (w99 - w119): the swagger: full beat, big 808, brassy synth stabs in G
beat(w(99), w(119), 1.0, roll=True); bassline(w(99), w(119), [G1, C2, D2, G1], 1.0)
for k in range(int((w(119) - w(99)) / (BT * 2))): stabs(w(99) + k * BT * 2, [n('G4'), n('B4'), n('D5')], 0.8, 0.02)
riff(w(108), w(119), 0.7, tr=3)
# 6. One last problem (w119 - w131): everything cuts; a low note and a faint tick
put('sub', w(119), sub808(E2, 1.5), 0.6)
for k in range(int((w(131) - w(119)) / BT)): put('hat', w(119) + k * BT, hat(0.03), 0.4, 0.3)
# 7. Dump (w131 - w155): a lazy lo-fi groove; a goofy tuba slide on "sandwich"
beat(w(131), w(152), 0.7, kicks=(0, 9), hats=2, clapon=False); bassline(w(131), w(152), [E2, A1], 0.8)
riff(w(135), w(152), 0.5, bright=0.4, step=4)
put('fx', w(152) - 0.05, tuba(n('E2'), 0.25), 1.0); put('fx', w(153) - 0.02, tuba(n('D#2'), 0.25), 1.0); put('fx', w(154) - 0.02, tuba(n('D2'), 0.8, bend=-2), 1.0)
# 8. Morning walk (w155 - w180): no drums; warm soft chords; light and innocent
for k, (c, a, b) in enumerate(((['G3', 'B3', 'D4'], w(155), w(168)), (['C3', 'E3', 'G3'], w(168), w(180)))):
    for s in c: put('pad', a, pad(n(s), b - a + 0.3, 0.6, 0.6), 0.9)
for k in range(8): put('pluck', w(156) + k * BT, pluck(n(['G5', 'D5', 'B4', 'D5'][k % 4]), 0.4, 0.3), 0.45, (-0.3, 0.3)[k % 2])
put('fx', w(168), tuba(n('C2'), 0.6), 0.7)
# 9. Net closes (w180 - w200): trap hats, a siren synth, urgent stabs, a hit on "upstairs"
beat(w(180), w(199), 0.95, kicks=(0, 3, 8, 11), hats=1, roll=True); bassline(w(180), w(199), [E2, C2, A1, B1], 1.0)
put('fx', w(180), siren(w(199) - w(180)), 1.0)
for i in (186, 190, 194): stabs(w(i), [n('E5'), n('E5'), n('G5'), n('B5')], 0.75)
put('fx', w(199), impact(1.8), 1.0)
# 10. Busted (w200 - w224): a door slam, the beat slows like a tape stop, a sad pluck fading
def tapestop(t0, d):
    t = tt(d); f = (hz(E2) * 2) * (1 - t / d) ** 2 + 1; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - t / d)
    return x * 0.5
beat(w(200), w(208), 0.8, kicks=(0, 10), hats=2)
put('sub', w(208), tapestop(w(208), 1.2), 1.0)
put('fx', w(216), impact(1.6), 0.9)
for k, s in enumerate(('B4', 'G4', 'E4', 'B3')): put('pluck', w(217) + 0.2 + k * 0.5, pluck(n(s), 0.8, 0.4), 0.6 - 0.1 * k, (-0.3, 0.3)[k % 2])
put('pad', w(217), pad(n('E3'), w(224) - w(217) + 0.4, 0.6, 0.6), 0.8)
# 11. Closer (w224 - end): the riff once more, slow and sparse; a last low tuba after "litter"
riff(w(224) - 0.05, w(237), 0.6, step=4, bright=0.5)
for k in range(int((w(237) - w(224)) / (BT * 2))): put('kick', w(224) + k * BT * 2, kick(), 0.5)
put('fx', w(237) + 0.35, tuba(n('E2'), 0.25), 0.9); put('fx', w(237) + 0.62, tuba(n('B1'), 0.7, bend=-1), 0.9)

# ---------------------------------------------------------------- mix
GAIN = {'kick': 0.6, 'snare': 1.3, 'hat': 1.7, 'sub': 0.5, 'pluck': 2.3, 'str': 2.2, 'pad': 1.4, 'fx': 1.0, 'vinyl': 1.0}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(1.4 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 6000) * np.exp(-ti * 4.0) for _ in range(2)], 1)
ir[: int(0.01 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = np.tanh((dry + wet * 0.6)[: int(DUR * SR)] * 1.2) / 1.2
mix = hp(mix.T, 28).T
tail = int(0.3 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
peak = np.abs(mix).max(); mix *= 0.7 / peak
os.makedirs(os.path.join(ROOT, 'audio/score_v1_stems'), exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save(os.path.join(ROOT, 'audio/score_v1.wav'), mix)
for f_ in os.listdir(os.path.join(ROOT, 'audio/score_v1_stems')): os.remove(os.path.join(ROOT, 'audio/score_v1_stems', f_))
for k in BUS: save(os.path.join(ROOT, f'audio/score_v1_stems/{k}.wav'), BUS[k][: int(DUR * SR)] * GAIN[k] * 0.7 / peak)
print('score', DUR, 's')
