# The Pirate Engine score (short): an original, fully synthesised Scandinavian electro-pop / house track in A minor at
# 124 bpm, timed to Alex's word timings in the 47 s YouTube cut. It replaces the borrowed song of v1.
# Four-on-the-floor kick, offbeat hats, a pumping supersaw (sidechained to the kick), an offbeat house bass, a catchy
# delayed pluck hook (Am - F - C - G), arps, chord stabs, a distant siren, a power-down, data blips and stutters.
# python3 tools/score_short.py -> short/score_short.wav (+ short/score_short_stems/). Shots 8, 10-13, 19 and 20 are
# dropped in this cut; dropped words sit on their seam, so nothing below is tied to them.
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'short/words_short.json')))
w = lambda i: W[i]['s']
DUR = json.load(open(os.path.join(ROOT, 'short/plan.json')))['new_duration']
N = int(DUR * SR) + 2 * SR
BT = 60 / 124; S16 = BT / 4; BAR = BT * 4
rng = np.random.default_rng(124)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['kick', 'clap', 'hat', 'bass', 'saw', 'pluck', 'arp', 'stab', 'fx']}
SEND = {'kick': 0.0, 'clap': 0.25, 'hat': 0.05, 'bass': 0.0, 'saw': 0.3, 'pluck': 0.35, 'arp': 0.3, 'stab': 0.35, 'fx': 0.35}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= N or i < 0 or g == 0: return
    x = x[: N - i] * g; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414; BUS[bus][i:i + len(x), 1] += x * r * 1.414
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def env(L, a, r):
    e = np.ones(L); A = min(L, max(1, int(a * SR))); R = min(L, max(1, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[L - R:] *= np.linspace(1, 0, R); return e
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x, axis=0)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x, axis=0)
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
def sweep_lp(x, cut, seg=480):   # time-varying low-pass, cut = array of cutoffs per sample
    y = np.zeros_like(x)
    for k in range(0, len(x), seg): y[k:k + seg] = lp(x[max(0, k - 2400):k + seg], float(cut[k]))[-len(x[k:k + seg]):]
    return y

# ---------------------------------------------------------------- instruments
KICKS = []
def kick(d=0.42):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(46 + 150 * np.exp(-t * 42)) / SR) * np.exp(-t * 6.5)
    return np.tanh((x + hp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 500) * 0.5) * 2.0) * 0.8
def clap(d=0.32):
    t = tt(d); e = sum(np.exp(-np.clip(t - k * 0.010, 0, None) * 70) * (t >= k * 0.010) for k in range(4)) + np.exp(-t * 12) * 0.6
    return bp(rng.standard_normal(len(t)), 1000, 7000) * e * 0.4
def hat(open_=False):
    t = tt(0.28 if open_ else 0.05); x = hp(rng.standard_normal(len(t)), 8000)
    return x * np.exp(-t * (11 if open_ else 80)) * 0.22
def shaker():
    t = tt(0.07); return bp(rng.standard_normal(len(t)), 5000, 12000) * np.sin(np.pi * t / 0.07) ** 2 * 0.12
def crash(d=2.2):
    t = tt(d); return hp(rng.standard_normal(len(t)), 4500) * np.exp(-t * 2.2) * 0.3
def bass(m, d):
    t = tt(d); f = hz(m); x = saw(f, t) * 0.6 + np.sign(np.sin(2 * np.pi * f * t)) * 0.4
    y = sweep_lp(x, 250 + 900 * np.exp(-t * 14)) + np.sin(2 * np.pi * f * t) * 0.6
    return np.tanh(y * 1.4) * env(len(t), 0.003, 0.03) * 0.35
def supersaw(ms, d, bright=1.0, a=0.02, r=0.25):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        f = hz(m)
        for k, dt in enumerate((-0.011, -0.006, -0.002, 0.0, 0.003, 0.007, 0.012)): x += saw(f * (1 + dt), t + k * 0.0013)
    x /= 7 * len(ms)
    return lp(x, 600 + 4200 * bright) * env(len(t), a, r) * 0.55
def pluck(m, d=0.28, bright=1.0):
    t = tt(d); f = hz(m)
    x = saw(f * 0.996, t) + saw(f * 1.004, t) + 0.6 * np.sin(2 * np.pi * f * 2 * t)
    return sweep_lp(x, 500 + 5500 * bright * np.exp(-t * 16)) * np.exp(-t * 8) * env(len(t), 0.002, 0.04) * 0.2
def stab(ms, d=0.16, bright=1.0):
    t = tt(d); x = sum(saw(hz(m) * 0.998, t) + saw(hz(m) * 1.003, t) for m in ms) / (2 * len(ms))
    return sweep_lp(x, 700 + 4500 * bright * np.exp(-t * 10)) * env(len(t), 0.003, 0.05) * 0.45
def bell(m, d=0.9):
    t = tt(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in ((1, 1, 4), (0.5, 2.76, 7), (0.3, 5.4, 11), (0.2, 8.9, 16))) * 0.16
def riser(d):
    t = tt(d); u = t / d
    return (bp(rng.standard_normal(len(t)), 900, 9000) * u ** 2.2 * 0.8 + 0.25 * np.sin(2 * np.pi * np.cumsum(220 + 1800 * u ** 2) / SR) * u ** 1.5) * 0.3
def whoosh(d=0.45):
    t = tt(d); u = t / d; nz = rng.standard_normal(len(t))
    return sweep_lp(nz, 400 + 5000 * np.sin(np.pi * u) ** 2) * np.sin(np.pi * u) ** 2 * 0.18
def impact(d=1.8):
    t = tt(d); boom = np.sin(2 * np.pi * np.cumsum(32 + 100 * np.exp(-t * 7)) / SR) * np.exp(-t * 2.4)
    return np.tanh((boom + lp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 6) * 0.5) * 1.6) * 0.7
def downsweep(d=0.9):
    t = tt(d); u = t / d; f = 1600 * (1 - u) ** 2 + 60
    return (lp(saw(f, t), 2500) * 0.3 + bp(rng.standard_normal(len(t)), 300, 4000) * (1 - u) * 0.4) * env(len(t), 0.01, 0.2) * 0.5
def powerdown(d=0.55):   # tape-stop of the groove
    t = tt(d); u = t / d; f = hz(n('A2')) * (1 - u) ** 2.2 + 8
    x = saw(f, t) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * 0.6
    return lp(x, 1800) * (1 - u) ** 0.7 * 0.6
def siren(d):
    t = tt(d); f = 620 + 260 * (np.sin(2 * np.pi * 0.9 * t) > 0)   # a two-tone, far away
    f = lp(f.astype(float), 30)
    return bp(saw(f, t), 400, 2600) * env(len(t), 0.25, 0.5) * 0.07
def blip(m, d=0.09):
    t = tt(d); return np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 40) * 0.2
def glide(m0, m1, d):
    t = tt(d); f = hz(m0) * (hz(m1) / hz(m0)) ** (t / d)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.5) * env(len(t), 0.005, 0.12) * 0.5

# ---------------------------------------------------------------- patterns
A1, F1, C2, G1 = n('A1'), n('F1'), n('C2'), n('G1')
PROG = [(A1, ['A3', 'C4', 'E4']), (F1, ['F3', 'A3', 'C4']), (C2, ['G3', 'C4', 'E4']), (G1, ['G3', 'B3', 'D4'])]
HOOK = [[(0, 'A5'), (3, 'E5'), (6, 'C5'), (8, 'E5'), (10, 'D5'), (12, 'C5'), (14, 'D5')],
        [(0, 'A4'), (3, 'C5'), (6, 'D5'), (8, 'E5'), (11, 'G5'), (14, 'E5')],
        [(0, 'G5'), (3, 'E5'), (6, 'C5'), (8, 'E5'), (10, 'D5'), (12, 'C5'), (14, 'B4')],
        [(0, 'G4'), (3, 'B4'), (6, 'D5'), (8, 'G5'), (11, 'D5'), (14, 'B4')]]
def drums(t0, t1, g=1.0, kick_on=True, clap_on=True, hats=True, shake=True, half=False):
    for s in range(int((t1 - t0) / S16 + 1e-6)):
        t = t0 + s * S16; p = s % 16
        if kick_on and p % (8 if half else 4) == 0: put('kick', t, kick(), g); KICKS.append(t)
        if clap_on and p in ((8,) if half else (4, 12)): put('clap', t, clap(), g * 0.9, 0.05)
        if hats and p % 4 == 2: put('hat', t, hat(True), g * 0.8, 0.25)
        if shake and p % 2 == 1: put('hat', t + 0.008, shaker(), g * 0.8, -0.25)
def bassline(t0, t1, g=1.0, bar0=0):
    for s in range(int((t1 - t0) / S16 + 1e-6)):
        t = t0 + s * S16; p = s % 16; b = (bar0 + s // 16) % 4
        if p % 4 == 2: put('bass', t, bass(PROG[b][0] + (12 if p == 14 and b % 2 else 0), S16 * 1.7), g)
def pads(t0, t1, g=1.0, bright=1.0, bar0=0):
    nb = int(np.ceil((t1 - t0) / BAR - 1e-6))
    for b in range(nb):
        a = t0 + b * BAR; d = min(BAR, t1 - a)
        if d > 0.05: put('saw', a, supersaw([n(x) for x in PROG[(bar0 + b) % 4][1]], d + 0.05, bright, 0.01, 0.08), g)
def hook(t0, t1, g=1.0, bright=1.0, bar0=0, tr=0):
    for b in range(int(np.ceil((t1 - t0) / BAR))):
        for st, nt in HOOK[(bar0 + b) % 4]:
            t = t0 + b * BAR + st * S16
            if t < t1 - 0.05: put('pluck', t, pluck(n(nt) + tr, 0.3, bright), g, (-0.2, 0.2)[st % 2])
def arp(t0, t1, g=1.0, bar0=0, up=0):
    for s in range(int((t1 - t0) / S16 + 1e-6)):
        b = (bar0 + s // 16) % 4; ch = [n(x) + 12 for x in PROG[b][1]]; seq = ch + [ch[0] + 12]
        put('arp', t0 + s * S16, pluck(seq[s % 4] + up, 0.16, 0.6), g, (-0.35, 0.35)[s % 2])
def stabs(t0, t1, g=1.0, bar0=0):
    for s in range(int((t1 - t0) / S16 + 1e-6)):
        if s % 16 in (2, 6, 10, 13): b = (bar0 + s // 16) % 4; put('stab', t0 + s * S16, stab([n(x) + 12 for x in PROG[b][1]], 0.14), g)

# ---------------------------------------------------------------- the arrangement
# 1. Hook (0 - w28): the groove is on from frame one; a far two-tone siren under "Police raided"; the pluck hook
drums(0.0, w(28) - 0.02); bassline(0.0, w(28) - 0.02); pads(0.0, w(28) - 0.02, 0.55, 0.45); hook(0.0, w(28) - 0.02, 0.9)
put('fx', 0.0, siren(2.4), 1.0, -0.4)
put('fx', w(9), impact(1.2), 0.45); put('stab', w(27), stab([n('A4'), n('C5'), n('E5')], 0.22), 0.9)
# 2. Ridicule (w28 - w41): the music goes muffled and half-time; three falling "ha-ha-ha" plucks on "laughed"
drums(w(28), w(41), 0.75, half=True, shake=False); bassline(w(28), w(41), 0.7)
pads(w(28), w(41), 0.5, 0.15)
for k, m in enumerate(('E5', 'D5', 'C5')): put('pluck', w(31) + k * S16 * 1.5, pluck(n(m), 0.2, 0.9), 0.85, (-0.2, 0, 0.2)[k])
put('fx', w(40), glide(n('E3'), n('A2'), 0.45), 0.35)
# 3. The pitch (w41 - w50): the filter opens, arps sparkle, three rising bells on "instantly", "free", "legal"
put('fx', w(41) - 0.9, riser(0.9), 0.8); put('hat', w(41), crash(), 0.8, 0.2)
drums(w(41), w(50) - 0.02); bassline(w(41), w(50) - 0.02); pads(w(41), w(50) - 0.02, 0.6, 0.9); arp(w(41), w(50) - 0.02, 0.6)
for k, i in enumerate((45, 47, 49)): put('stab', w(i), bell(n('E6') + (0, 3, 7)[k]), 1.0, (-0.3, 0, 0.3)[k])
# 4. Opposition (w50 - w76): everything stops; a dark low chord; an impact on "STOLEN"
put('fx', w(50), powerdown(0.45), 0.7)
put('saw', w(50) + 0.15, supersaw([n('A2'), n('E3'), n('C4')], w(76) - w(50) - 0.1, 0.15, 0.4, 0.3), 0.8)
put('bass', w(50) + 0.15, bass(A1, w(76) - w(50) - 0.2) * np.exp(-tt(w(76) - w(50) - 0.2) * 0.3), 0.6)
put('fx', w(59), impact(1.6), 0.9); put('kick', w(59), kick(), 0.9)
# 5. The smirk (w76 - w119): a sly half-time bounce, bass and clap only; a cheeky glide down on "suit"
drums(w(76), w(119) - 0.02, 0.7, half=True, hats=False); bassline(w(76), w(119) - 0.02, 0.8)
put('pluck', w(83), pluck(n('E5'), 0.3, 0.7), 0.7); put('pluck', w(84), pluck(n('C5'), 0.3, 0.7), 0.7)
put('fx', w(87), glide(n('A3'), n('A1'), 0.5), 0.5)
# 6. It grew (w119 - w140): kick back on every beat, a long riser, three stabs climbing on the user counts, crash on "million"
drums(w(119), w(139) - 0.02, 0.85, clap_on=False); bassline(w(119), w(139) - 0.02, 0.85)
pads(w(119), w(139) - 0.02, 0.5, 0.5); put('fx', w(130), riser(w(139) - w(130)), 0.9)
for k, i in enumerate((130, 134, 138)): put('stab', w(i), stab([n('A4') + 2 * k, n('C5') + 2 * k, n('E5') + 2 * k], 0.25), 1.0); put('clap', w(i), clap(), 0.9)
put('hat', w(139), crash(), 1.0); put('fx', w(139), impact(1.4), 0.6)
drums(w(139), w(140) - 0.02, 0.9)
# 7. CD sales collapse, one label caves (w140 - w156): a falling sweep on "collapsing", the groove back on "Finally", a ka-ching on "slice"
put('fx', w(141), downsweep(0.9), 0.8)
put('saw', w(140), supersaw([n('A3'), n('C4'), n('E4')], w(144) - w(140), 0.2, 0.02, 0.2), 0.5)
drums(w(144), w(156) - 0.02, 0.9); bassline(w(144), w(156) - 0.02, 0.9); pads(w(144), w(156) - 0.02, 0.5, 0.6)
put('stab', w(155), bell(n('B5'), 0.5), 1.0, -0.2); put('stab', w(155) + 0.09, bell(n('E6'), 1.0), 1.1, 0.2)
put('hat', w(155), hp(rng.standard_normal(int(0.03 * SR)), 3000) * np.exp(-tt(0.03) * 150) * 0.3, 1.0)
# 8. Launch (w156 - w179): the drop: full groove, hook, stabs; a crash on "Spotify"
put('fx', w(156) - 0.6, riser(0.6), 0.6)
drums(w(156), w(179) - 0.02, 1.0); bassline(w(156), w(179) - 0.02, 1.0); pads(w(156), w(179) - 0.02, 0.75, 1.0)
hook(w(156), w(179) - 0.02, 1.0); stabs(w(156), w(179) - 0.02, 0.5)
put('hat', w(160), crash(), 1.0); put('fx', w(160), impact(1.2), 0.5)
# 9. The part nobody saw (w179 - w223): a tape-stop on "But"; a hush with data ticks; the groove returns digital and glitchy
put('fx', w(179), powerdown(0.5), 0.9)
put('saw', w(179) + 0.2, supersaw([n('A2'), n('E3'), n('B3')], w(185) - w(179), 0.12, 0.3, 0.2), 0.6)
for s in range(int((w(185) - w(179) - 0.3) / S16)): put('hat', w(179) + 0.3 + s * S16, blip(n('A6') + (0, 7, 12, 7)[s % 4], 0.04), 0.5, (-0.4, 0.4)[s % 2])
put('fx', w(185) - 0.35, riser(0.35), 0.7)
drums(w(185), w(211) - 0.02, 0.9); bassline(w(185), w(211) - 0.02, 0.9); pads(w(185), w(211) - 0.02, 0.5, 0.7)
arp(w(185), w(199), 0.55)
for k, s in enumerate(range(int((w(208) - w(202)) / S16))):   # pieces of songs flying out to strangers
    put('fx', w(202) + s * S16, blip(n('E6') + (0, 5, 12, 3, 10, 7)[k % 6]), 0.7, (-0.8, 0.8, -0.4, 0.4)[k % 4])
for k in range(8):   # stutter on "torrent"
    put('stab', w(208) + k * S16 / 2, stab([n('A5'), n('C6'), n('E6')], S16 / 2 * 0.8, 0.8) * (0.4 + 0.08 * k), 1.0, (-0.3, 0.3)[k % 2])
put('hat', w(211), crash(), 0.9)
drums(w(211), w(223) - 0.02, 1.0); bassline(w(211), w(223) - 0.02, 1.0); pads(w(211), w(223) - 0.02, 0.75, 1.0)
hook(w(211), w(223) - 0.02, 0.95); stabs(w(211), w(223) - 0.02, 0.45)
put('fx', w(222), impact(1.2), 0.5)
# 10. Closer (w223 - end): drums out; the hook once more, soft, over the pad; one last kick and the A minor chord on "rent"
pads(w(223), w(231), 0.5, 0.35); hook(w(223), w(231) - 0.05, 0.7, 0.5)
put('kick', w(231), kick(), 0.9); put('bass', w(231), bass(A1, 1.2), 0.8)
put('saw', w(231), supersaw([n('A3'), n('C4'), n('E4'), n('A4')], DUR - w(231) + 0.4, 0.5, 0.01, 1.0), 0.8)
put('pluck', w(231), pluck(n('A5'), 1.0, 0.6), 0.9); put('hat', w(231), crash(), 0.5)
# whooshes on the picture cuts (the effects stem of this film is almost silent)
for c in json.load(open(os.path.join(ROOT, 'short/plan.json')))['new_cuts'][1:]: put('fx', c - 0.3, whoosh(0.45), 0.6, (-0.3, 0.3)[int(c * 10) % 2])

# ---------------------------------------------------------------- sidechain pump, delay on the pluck, mix
PUMP = np.ones(N); pl = int(0.22 * SR); pt = np.arange(pl) / SR; shape = 1 - 0.7 * np.exp(-pt / 0.07) * (1 - np.exp(-pt / 0.004))
shape = np.minimum(shape, 1)
for t in KICKS:
    i = int(t * SR)
    if i < N: PUMP[i:i + pl] *= shape[: N - i]
for k in ('saw', 'bass', 'arp', 'stab'): BUS[k] *= PUMP[:, None] ** (1.0 if k != 'bass' else 0.6)
dl = int(3 * S16 * SR); p = BUS['pluck'].copy()
BUS['pluck'][dl:, 0] += p[:-dl, 1] * 0.32; BUS['pluck'][dl:, 1] += p[:-dl, 0] * 0.22
BUS['pluck'][2 * dl:] += p[:-2 * dl] * 0.12
GAIN = {'kick': 0.5, 'clap': 0.75, 'hat': 0.75, 'bass': 1.1, 'saw': 2.6, 'pluck': 2.4, 'arp': 2.2, 'stab': 1.9, 'fx': 1.0}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(1.6 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 7000) * np.exp(-ti * 3.5) for _ in range(2)], 1)
ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = np.tanh((dry + wet * 0.55)[: int(DUR * SR)] * 1.15) / 1.15
mix = hp(mix, 30)
tail = int(0.35 * SR); mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
peak = np.abs(mix).max(); mix *= 0.7 / peak
os.makedirs(os.path.join(ROOT, 'short/score_short_stems'), exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save(os.path.join(ROOT, 'short/score_short.wav'), mix)
for f_ in os.listdir(os.path.join(ROOT, 'short/score_short_stems')): os.remove(os.path.join(ROOT, 'short/score_short_stems', f_))
for k in BUS: save(os.path.join(ROOT, f'short/score_short_stems/{k}.wav'), BUS[k][: int(DUR * SR)] * GAIN[k] * 0.7 / peak)
print('score', DUR, 's', len(KICKS), 'kicks')
