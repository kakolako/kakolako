# The Ghost Army score v2: an original, fully synthesised documentary score in D minor at 100 bpm, timed to Alex's
# final word timings. Spiccato string ostinato for constant drive, a lonely piano motif, legato string pads, a French-horn
# theme, timpani, a distant field snare, telegraph clicks and Morse, low brass "braams", risers and sub booms.
# Serious and curious, never cheerful; it rises to a proud, warm finish.
# python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + 3 * SR
BT = 60 / 100; E8 = BT / 2; S16 = BT / 4; BAR = BT * 4
rng = np.random.default_rng(1945)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['ost', 'pad', 'piano', 'horn', 'perc', 'low', 'fx']}
SEND = {'ost': 0.25, 'pad': 0.5, 'piano': 0.55, 'horn': 0.45, 'perc': 0.25, 'low': 0.1, 'fx': 0.35}
def put(bus, t0, x, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[: N - i] * g; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    BUS[bus][i:i + len(x), 0] += x * l * 1.414; BUS[bus][i:i + len(x), 1] += x * r * 1.414
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def env(L, a, r):
    e = np.ones(L); A = min(L, max(1, int(a * SR))); R = min(L, max(1, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[L - R:] *= np.linspace(1, 0, R); return e
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band', output='sos'), x)
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
# ---------------------------------------------------------------- instruments
def spic(m, g=1.0, bright=1.0):   # one spiccato string note: short bowed bite
    t = tt(0.16); f = hz(m); x = sum(saw(f * (1 + dt), t) for dt in (-0.005, 0.0, 0.005)) / 3
    bite = bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 90) * 0.15
    return (lp(x, 1400 + 1800 * bright) + bite) * env(len(t), 0.006, 0.08) * np.exp(-t * 9) * 0.22 * g
def strings(ms, d, a=0.9, r=1.2, g=1.0, cut=1500):   # legato section pad
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        f = hz(m) * (1 + 0.003 * np.sin(2 * np.pi * 5.0 * t + m))
        x += sum(saw(f * (1 + dt), t) for dt in (-0.006, -0.002, 0.002, 0.006)) / 4
    return lp(x, cut) * env(len(t), a, r) * 0.08 * g / max(1, len(ms)) ** 0.5
def piano(m, d=2.5, g=1.0):
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (0.9 + 1.4 * k)) / k ** 1.2 for k in range(1, 8))
    hm = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 150) * 0.08
    return (x + hm) * env(len(t), 0.003, 0.3) * 0.16 * g
def horn(m, d, g=1.0):   # a warm French horn: soft saw, low cut, slow swell and vibrato
    t = tt(d); f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.25) / 0.3, 0, 1))
    x = saw(f, t) * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6
    return lp(x, 1100) * env(len(t), min(0.18, d / 3), min(0.35, d / 3)) * 0.13 * g
def timp(m, d=1.6, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.04 * np.exp(-t * 20)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * 4)
    return (x * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.6) * 0.45 * g
def troll(t0, d, m, g0=0.2, g1=1.0):
    k = int(d / (S16 / 2))
    for i in range(k): put('perc', t0 + i * S16 / 2, timp(m, 0.4), (g0 + (g1 - g0) * i / max(1, k - 1)) * 0.5, (-0.1, 0.1)[i % 2])
def snare(d=0.2):   # a distant field snare
    t = tt(d); return lp(bp(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t * 14) + np.sin(2 * np.pi * 220 * t) * np.exp(-t * 30) * 0.4, 5000) * 0.18
def boom(d=2.5, g=1.0):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t * 7)) / SR) * np.exp(-t * 1.6)
    return np.tanh((x + lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 5) * 0.4) * 1.6) * 0.75 * g
def braam(ms, d=2.4, g=1.0):   # low brass cluster that blooms
    t = tt(d); x = sum(saw(hz(m) * (1 + dt), t) for m in ms for dt in (-0.004, 0.004)) / (2 * len(ms))
    cut = 300 + 1700 * np.exp(-t * 1.5) * np.clip(t / 0.08, 0, 1)
    y = np.zeros_like(x); seg = 480
    for k in range(0, len(x), seg): y[k:k + seg] = lp(x[max(0, k - 2400):k + seg], float(cut[k]))[-len(x[k:k + seg]):]
    return np.tanh(y * 2) * env(len(t), 0.03, 0.8) * 0.3 * g
def riser(d, g=1.0):
    t = tt(d); u = t / d
    return (bp(rng.standard_normal(len(t)), 600, 9000) * u ** 2.5 * 0.35 + np.sin(2 * np.pi * np.cumsum(120 + 900 * u ** 2) / SR) * u ** 2 * 0.08) * g
def tick(g=1.0):   # telegraph key click
    t = tt(0.03); return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 300) * 0.3 * g
def morse(t0, code, g=1.0):
    t = t0
    for c in code:
        d = 0.06 if c == '.' else 0.18 if c == '-' else 0
        if d: put('fx', t, np.sin(2 * np.pi * 760 * tt(d)) * env(int(d * SR), 0.004, 0.006) * 0.07, g, 0.3); put('fx', t, tick(0.5), 1.0, 0.3)
        t += d + 0.06 if d else 0.14
def drone(m, d, g=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in (1, 2, 3)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t))
    return lp(x, 500) * env(len(t), 1.0, 1.0) * 0.18 * g
# ---------------------------------------------------------------- patterns
PROG = [('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3']), ('F1', ['C3', 'F3', 'A3']), ('C2', ['C3', 'E3', 'G3'])]
def ostinato(t0, t1, g=1.0, prog=PROG, bright=0.8, every=1):
    k = 0
    while t0 + k * S16 * every < t1 - 0.03:
        t = t0 + k * S16 * every; ch = prog[int((t - t0) / BAR) % len(prog)][1]
        pat = [0, 2, 1, 2]; m = n(ch[pat[k % 4]]) + 12
        acc = 1.0 if (k * every) % 4 == 0 else 0.65
        put('ost', t, spic(m, g * acc, bright), 1.0, (-0.3, 0.3)[k % 2]); k += 1
def bassline(t0, t1, g=1.0, prog=PROG):
    b = 0
    while t0 + b * BAR < t1 - 0.05:
        r = n(prog[b % len(prog)][0]); d = min(BAR, t1 - t0 - b * BAR)
        put('low', t0 + b * BAR, strings([r], d + 0.2, 0.1, 0.3, 1.6, 600), g); b += 1
def pads(t0, t1, g=1.0, prog=PROG, cut=1500):
    b = 0
    while t0 + b * BAR < t1 - 0.05:
        ch = [n(s) + 12 for s in prog[b % len(prog)][1]]; d = min(BAR, t1 - t0 - b * BAR)
        put('pad', t0 + b * BAR, strings(ch, d + 0.6, 0.6, 0.6, 1.0, cut), g); b += 1
MOTIF = ['D5', 'A4', 'F5', 'E5', 'D5', 'C5', 'A4', '-']   # the lonely piano motif
def motif(t0, t1, g=1.0, step=E8 * 2, tr=0):
    k = 0
    while t0 + k * step < t1 - 0.05:
        s = MOTIF[k % len(MOTIF)]
        if s != '-': put('piano', t0 + k * step, piano(n(s) + tr, 2.4), g, 0.15)
        k += 1
def fsnare(t0, t1, g=1.0):   # distant military cadence
    k = 0
    while t0 + k * S16 < t1 - 0.03:
        p = k % 8
        if p in (0, 3, 4, 6, 7): put('perc', t0 + k * S16, snare(), g * (1.0 if p in (0, 4) else 0.55), 0.25)
        k += 1
TH = [('A4', 2), ('D5', 1), ('E5', 1), ('F5', 3), ('E5', 1), ('D5', 2), ('C5', 2), ('A4', 4)]   # the horn theme, in beats

# 1. Hook (0 - w16): the ostinato is already moving; the piano motif; a timpani on "German", a boom under "students"
ostinato(0.0, w(16), 0.8); bassline(0.0, w(16), 0.8); motif(0.0, w(16), 0.9)
put('perc', w(5), timp(n('D2')), 0.8); put('low', w(15), boom(2.4), 0.8)
# 2. Ridicule (w16 - w27): pulled back: muted ostinato every 8th, a lone piano line, a questioning chord on "BALLOONS"
ostinato(w(16), w(27), 0.45, bright=0.3, every=2)
for k, s in enumerate(('A4', 'G4', 'F4')): put('piano', w(16) + 0.3 + k * 0.6, piano(n(s), 2.0), 0.7, 0.15)
put('pad', w(26), strings([n('Bb3'), n('E4'), n('G4')], 1.4, 0.2, 0.7), 1.0)
# 3. Setup (w27 - w50): the strings enter, a distant field snare, the motif under
pads(w(27), w(50), 0.9); bassline(w(27), w(50), 0.9); ostinato(w(27), w(50), 0.7); fsnare(w(36), w(50), 0.8)
motif(w(40), w(50), 0.6)
# 4. Tools (w50 - w80): drive with a hit per tool: timpani on "rubber", a braam on "speakers", Morse on "radio"
ostinato(w(50), w(80), 0.85, bright=1.0); bassline(w(50), w(80), 1.0); pads(w(50), w(80), 0.7); fsnare(w(50), w(80), 0.7)
put('perc', w(53), timp(n('D2')), 1.0); put('low', w(64), braam([n('D2'), n('A2'), n('D3')], 1.6), 0.9); morse(w(73), '-.-. .-. .- --.', 1.0)
# 5. Spies (w80 - w97): intimate: piano motif and soft strings, telegraph ticks
pads(w(80), w(97), 0.6, cut=1100); motif(w(80), w(97), 0.9)
for k in range(int((w(97) - w(80)) / BT)): put('fx', w(80) + k * BT, tick(0.5), 1.0, 0.3)
# 6. Close call (w97 - w124): suspense: a drone and ticking, a riser to a hit on "tank"; silence on the shrug; one piano note on the quote
put('low', w(97), drone(n('D2'), w(112) - w(97) + 0.5), 1.0)
for k in range(int((w(112) - w(97)) / E8)): put('fx', w(97) + k * E8, tick(0.6 + 0.4 * k / 20), 1.0, 0.3)
put('fx', w(106), riser(w(112) - w(106)), 1.0); put('low', w(112), boom(2.2), 1.0); put('perc', w(112), timp(n('D2')), 1.0)
put('piano', w(120) + 0.1, piano(n('A5'), 2.0), 0.6, 0.2); put('piano', w(123), piano(n('D5'), 2.2), 0.5, 0.2)
# 7. Work (w124 - w151): nights of work: the full drive, the field snare, the horn theme
ostinato(w(124), w(151), 0.95, bright=1.0); bassline(w(124), w(151), 1.0); pads(w(124), w(151), 0.8); fsnare(w(124), w(151), 0.9)
t = w(128)
for s, b in TH:
    if t < w(151) - 0.2: put('horn', t, horn(n(s), b * BT * 0.98), 1.0, -0.1)
    t += b * BT
put('perc', w(141), timp(n('A1')), 0.8)
# 8. Turn (w151 - w162): the floor drops: a low drone, a timpani roll, a braam on "Rhine"
put('low', w(151), drone(n('D2'), w(162) - w(151) + 0.3), 1.0); troll(w(154), w(161) - w(154), n('D2'), 0.1, 0.8)
put('low', w(161), braam([n('D1'), n('A1'), n('D2'), n('F2')], 2.4), 1.1); put('low', w(161), boom(2.4), 0.8)
# 9. Reveal (w162 - w184): the battle: driving G-minor ostinato, booms on the roar and the artillery, a huge hit on "aimed"
GM = [('G1', ['G3', 'Bb3', 'D4']), ('Eb2', ['G3', 'Bb3', 'Eb4']), ('Bb1', ['F3', 'Bb3', 'D4']), ('F1', ['F3', 'A3', 'C4'])]
ostinato(w(162), w(184), 1.0, prog=GM, bright=1.2); bassline(w(162), w(184), 1.0, prog=GM); pads(w(162), w(184), 0.9, prog=GM, cut=2000); fsnare(w(162), w(184), 1.0)
for i in (171, 173): put('low', w(i), boom(1.8), 1.0); put('perc', w(i), timp(n('G1')), 0.9)
put('low', w(180), braam([n('G1'), n('D2'), n('G2'), n('Bb2')], 2.0), 1.2); put('low', w(180), boom(2.4), 1.1)
# the crossing (w184 - w197): hushed: the piano motif over soft strings, swelling into F major
pads(w(184), w(197), 0.7, prog=[('Bb1', ['D3', 'F3', 'Bb3']), ('F1', ['C3', 'F3', 'A3'])], cut=1200); motif(w(184), w(197), 0.8)
put('fx', w(192), riser(w(197) - w(192), 0.6), 1.0)
# 10. Payoff (w197 - w209): the horn theme, proud and warm, over F - C - Dm - Bb with timpani
PAY = [('F1', ['C3', 'F3', 'A3']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3'])]
seg = (w(209) - w(197)) / 4
for k, (r, ch) in enumerate(PAY):
    put('pad', w(197) + k * seg, strings([n(s) + 12 for s in ch], seg + 0.6, 0.3, 0.6, 1.3, 2200), 1.0)
    put('low', w(197) + k * seg, strings([n(r)], seg + 0.2, 0.1, 0.3, 1.6, 600), 1.0)
    put('perc', w(197) + k * seg, timp(n(r) + 12), 0.7)
for k, (s, b) in enumerate([('C5', 1.5), ('F5', 1.5), ('E5', 1.5), ('D5', 2.0), ('F5', 1.5)]):
    put('horn', w(197) + sum(x[1] for x in [('C5', 1.5), ('F5', 1.5), ('E5', 1.5), ('D5', 2.0), ('F5', 1.5)][:k]) * BT, horn(n(s), b * BT), 1.1, -0.1)
ostinato(w(197), w(209), 0.7, prog=PAY)
# 11. Closer (w209 - end): the motif alone on the piano, slow; a last low D that rings out
motif(w(209), w(228) - 0.3, 0.85, step=BT)
put('pad', w(209), strings([n('D4'), n('A4')], w(228) - w(209) + 0.5, 1.5, 1.2, 0.8, 1000), 1.0)
put('piano', W[-1]['e'] + 0.1, piano(n('D3'), 2.5) + piano(n('A3'), 2.5) + piano(n('D4'), 2.5), 0.6); put('low', W[-1]['e'] + 0.1, boom(2.0), 0.5)

# ---------------------------------------------------------------- mix
GAIN = {'ost': 2.2, 'pad': 3.2, 'piano': 1.4, 'horn': 5.0, 'perc': 0.8, 'low': 0.45, 'fx': 1.8}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(2.2 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 5500) * np.exp(-ti * 2.6) for _ in range(2)], 1)
ir[: int(0.02 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = np.tanh((dry + wet * 0.7)[: int(DUR * SR)] * 1.2) / 1.2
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
