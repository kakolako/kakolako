# Operation Mincemeat score v1: an original, fully synthesised 1940s espionage-thriller score in F minor at 100 bpm,
# timed to Alex's final word timings. A plucked low-string spy ostinato with a chromatic turn, a ticking pocket watch,
# a four-note celesta "secret" motif, a slinky bass-clarinet line, tremolo violins, a sad solo cello, a hesitant oboe,
# muted-trumpet and bassoon jokes for the ridicule, a sonar ping at sea, brass stabs and a warm brass chorale at the end.
# python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
we = lambda i: W[i]['e']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + 3 * SR
BT = 60 / 100; E8 = BT / 2; S16 = BT / 4; BAR = BT * 4
rng = np.random.default_rng(1943)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['ost', 'pad', 'cel', 'lead', 'brass', 'perc', 'low', 'fx']}
SEND = {'ost': 0.2, 'pad': 0.5, 'cel': 0.6, 'lead': 0.4, 'brass': 0.4, 'perc': 0.25, 'low': 0.1, 'fx': 0.45}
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
def sq(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return np.tanh(np.sin(2 * np.pi * ph) * 4)
def vib(m, t, depth=0.004, rate=5.2, delay=0.25): return hz(m) * (1 + depth * np.sin(2 * np.pi * rate * t) * np.clip((t - delay) / 0.3, 0, 1))

# ---------------------------------------------------------------- instruments
def pizz(m, g=1.0, d=0.5):   # a plucked low string: bright thump, fast decay
    t = tt(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k ** 1.1 for k in range(1, 7))
    return (x + lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 120) * 0.15) * env(len(t), 0.002, 0.05) * 0.3 * g
def celesta(m, d=1.8, g=1.0):   # bell-like: inharmonic partials, quick sparkle
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 4.07 * t) * np.exp(-t * 7) + 0.18 * np.sin(2 * np.pi * f * 9.8 * t) * np.exp(-t * 14)
    return x * env(len(t), 0.002, 0.2) * 0.16 * g
def bassclar(m, d, g=1.0):   # hollow woody reed: odd harmonics, soft attack
    t = tt(d); f = vib(m, t, 0.003, 4.8)
    return lp(sq(f, t) * 0.7 + saw(f, t) * 0.15, 1300) * env(len(t), 0.04, min(0.15, d / 3)) * 0.12 * g
def oboe(m, d, g=1.0):   # nasal reed for the dawn in Spain
    t = tt(d); f = vib(m, t, 0.005, 5.5)
    x = saw(f, t); x = bp(x, 700, 3200) + 0.3 * bp(x, 1100, 1500)
    return x * env(len(t), 0.05, min(0.2, d / 3)) * 0.2 * g
def cello(m, d, g=1.0):   # the sad solo cello
    t = tt(d); f = vib(m, t, 0.006, 5.0, 0.3)
    x = sum(saw(f * (1 + dt), t) for dt in (-0.002, 0.002)) / 2
    return lp(x, 1600) * env(len(t), min(0.25, d / 3), min(0.5, d / 3)) * 0.14 * g
def strings(ms, d, a=0.9, r=1.2, g=1.0, cut=1500, trem=0.0):   # section pad, optionally tremolo
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        f = hz(m) * (1 + 0.003 * np.sin(2 * np.pi * 5.0 * t + m))
        x += sum(saw(f * (1 + dt), t) for dt in (-0.006, -0.002, 0.002, 0.006)) / 4
    if trem: x *= 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * trem / 2 * t))
    return lp(x, cut) * env(len(t), a, r) * 0.08 * g / max(1, len(ms)) ** 0.5
def mtrumpet(m, d, g=1.0, wah=0.0):   # cup-muted trumpet, a wah on request
    t = tt(d); f = vib(m, t, 0.004, 5.6, 0.1); x = saw(f, t)
    lo = 900 + (700 * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t)) if wah else 600)
    y = np.zeros_like(x); seg = 480
    for k in range(0, len(x), seg):
        c = float(lo[k] if wah else lo)
        y[k:k + seg] = bp(x[max(0, k - 2400):k + seg], c, c * 2.2)[-len(x[k:k + seg]):]
    return y * env(len(t), 0.02, min(0.12, d / 3)) * 0.35 * g
def bassoon(m, d=0.2, g=1.0):   # staccato comic bassoon
    t = tt(d); f = hz(m); x = bp(saw(f, t), 200, 1400) + 0.4 * lp(sq(f, t), 800)
    return x * env(len(t), 0.01, 0.06) * 0.22 * g
def brass(ms, d, g=1.0, cut=2200):   # a brass section stab or chord
    t = tt(d); x = sum(saw(hz(m) * (1 + dt), t) for m in ms for dt in (-0.003, 0.003)) / (2 * len(ms))
    return np.tanh(lp(x, cut) * 2.2) * env(len(t), 0.015, min(0.3, d / 2)) * 0.2 * g
def horn(m, d, g=1.0):
    t = tt(d); f = vib(m, t, 0.004, 5.2); x = saw(f, t) * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6
    return lp(x, 1100) * env(len(t), min(0.18, d / 3), min(0.35, d / 3)) * 0.13 * g
def timp(m, d=1.6, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.04 * np.exp(-t * 20)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * 4)
    return (x * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.6) * 0.45 * g
def troll(t0, d, m, g0=0.2, g1=1.0):
    k = int(d / (S16 / 2))
    for i in range(k): put('perc', t0 + i * S16 / 2, timp(m, 0.4), (g0 + (g1 - g0) * i / max(1, k - 1)) * 0.5, (-0.1, 0.1)[i % 2])
def brush(d=0.25, g=1.0):   # brushed snare swish
    t = tt(d); return bp(rng.standard_normal(len(t)), 2500, 9000) * env(len(t), 0.03, 0.15) * 0.07 * g
def tap(g=1.0):   # brush tap
    t = tt(0.12); return bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 40) * 0.14 * g
def snare(d=0.2):
    t = tt(d); return lp(bp(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t * 14) + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 30) * 0.4, 6000) * 0.2
def tick(hi=True, g=1.0):   # the pocket watch: tick and tock
    t = tt(0.03); f = 3200 if hi else 2400
    return (bp(rng.standard_normal(len(t)), f * 0.8, f * 1.3) + 0.5 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 260) * 0.25 * g
def boom(d=2.5, g=1.0):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t * 7)) / SR) * np.exp(-t * 1.6)
    return np.tanh((x + lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 5) * 0.4) * 1.6) * 0.75 * g
def braam(ms, d=2.4, g=1.0):
    t = tt(d); x = sum(saw(hz(m) * (1 + dt), t) for m in ms for dt in (-0.004, 0.004)) / (2 * len(ms))
    cut = 300 + 1700 * np.exp(-t * 1.5) * np.clip(t / 0.08, 0, 1)
    y = np.zeros_like(x); seg = 480
    for k in range(0, len(x), seg): y[k:k + seg] = lp(x[max(0, k - 2400):k + seg], float(cut[k]))[-len(x[k:k + seg]):]
    return np.tanh(y * 2) * env(len(t), 0.03, 0.8) * 0.3 * g
def riser(d, g=1.0):
    t = tt(d); u = t / d
    return (bp(rng.standard_normal(len(t)), 600, 9000) * u ** 2.5 * 0.35 + np.sin(2 * np.pi * np.cumsum(120 + 900 * u ** 2) / SR) * u ** 2 * 0.08) * g
def drone(m, d, g=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in (1, 2, 3)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t))
    return lp(x, 500) * env(len(t), 1.0, 1.0) * 0.18 * g
def sonar(g=1.0):   # a ping with a long underwater echo
    t = tt(2.6); x = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 2.8) * env(len(t), 0.004, 0.4)
    x = x + 0.35 * np.concatenate([np.zeros(int(0.42 * SR)), x[: len(x) - int(0.42 * SR)]])
    return lp(x, 3000) * 0.09 * g
def chain(g=1.0):   # a few metal links clinking
    out = np.zeros(int(0.5 * SR))
    for k, (dt, f) in enumerate(((0, 3100), (0.07, 4300), (0.15, 3700), (0.24, 5200))):
        t = tt(0.22); x = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 30)
        i = int(dt * SR); out[i:i + len(x)] += x * (1 - 0.15 * k)
    return out * 0.08 * g

# ---------------------------------------------------------------- patterns
# the spy ostinato: root, root, minor third, root, flat fifth, fifth, chromatic turn
OST = [0, 0, 3, 0, 6, 7, 6, 5]
def ostinato(t0, t1, root='F1', g=1.0, step=E8, roots=None):
    k = 0
    while t0 + k * step < t1 - 0.03:
        t = t0 + k * step; r = n(roots[int((t - t0) / (BAR * 2)) % len(roots)]) if roots else n(root)
        put('ost', t, pizz(r + OST[k % 8], g * (1.0 if k % 4 == 0 else 0.7)), 1.0, (-0.2, 0.2)[k % 2]); k += 1
def watch(t0, t1, g=1.0, step=BT / 2):
    k = 0
    while t0 + k * step < t1 - 0.02:
        put('perc', t0 + k * step, tick(k % 2 == 0, g), 1.0, 0.35); k += 1
def brushes(t0, t1, g=1.0):
    k = 0
    while t0 + k * BT < t1 - 0.05:
        put('perc', t0 + k * BT, brush(BT * 0.9, g), 1.0, -0.2)
        if k % 2 == 1: put('perc', t0 + k * BT, tap(g), 1.0, -0.2)
        k += 1
def lowpad(t0, t1, chs, g=1.0, cut=1300, trem=0.0):
    b = 0
    while t0 + b * BAR < t1 - 0.05:
        ch = [n(s) for s in chs[b % len(chs)]]; d = min(BAR, t1 - t0 - b * BAR)
        put('pad', t0 + b * BAR, strings(ch, d + 0.6, 0.5, 0.6, 1.0, cut, trem), g); b += 1
MOTIF = ['C6', 'Db6', 'Ab5', 'G5']   # the secret: four notes on the celesta
def motif(t0, g=1.0, step=E8, tr=0, pan=0.25):
    for k, s in enumerate(MOTIF): put('cel', t0 + k * step, celesta(n(s) + tr, 1.8), g, pan)
FM = [['F3', 'Ab3', 'C4'], ['Db3', 'F3', 'Ab3'], ['Bb2', 'Db3', 'F3'], ['C3', 'E3', 'G3']]

# 1. Hook (0 - w8): the spy ostinato and the watch already going, the celesta secret, a dark brass stab on "dead"
ostinato(0.0, w(8) - 0.1, 'F1', 0.9); watch(0.0, w(8)); motif(0.15, 0.9)
put('brass', w(7), brass([n('F2'), n('Cb3'), n('F3')], 0.9, cut=1400), 1.2); put('low', w(7), boom(1.8), 0.6)
# 2. Ridicule (w8 - w22): the pulse stops; a cheeky bassoon, a muted-trumpet wah on "CORPSE?", a falling plonk on "buy it"
for k, s in enumerate(('F2', 'Ab2', 'F2', 'C3')): put('lead', w(8) + 0.1 + k * E8, bassoon(n(s)), 0.9, -0.15)
put('lead', w(13), mtrumpet(n('Ab4'), 0.5, wah=1) , 1.0, 0.2); put('lead', w(13) + 0.45, mtrumpet(n('G4'), 0.6, wah=1), 0.9, 0.2)
for k, s in enumerate(('C3', 'B2', 'Bb2', 'F2')): put('lead', w(17) + k * 0.16, bassoon(n(s), 0.16 if k < 3 else 0.4), 0.9, -0.15)
put('perc', w(20), timp(n('F2'), 0.8), 0.5)
# 3. The plan (w22 - w50): the spy theme: ostinato, tremolo violins, the bass clarinet line, brushes, the watch
ostinato(w(22), w(50), roots=['F1', 'F1', 'Db1', 'C1'], g=0.95); lowpad(w(22), w(50), FM, 0.7, 1400, 12); brushes(w(22), w(50), 0.8); watch(w(22), w(50), 0.6)
LINE = [('F4', 1), ('Ab4', 1), ('Bb4', 0.5), ('Cb5', 1.5), ('Bb4', 1), ('Ab4', 1), ('F4', 2), ('-', 1), ('C5', 1), ('Db5', 1), ('C5', 0.5), ('Ab4', 1.5), ('G4', 2)]
t = w(26)
for s, b in LINE:
    if s != '-' and t < w(50) - 0.3: put('lead', t, bassclar(n(s) - 12, b * BT * 0.95), 1.0, -0.1)
    t += b * BT
put('cel', w(39), celesta(n('C6'), 1.5), 0.7, 0.3); motif(w(46), 0.7)
# 4. The body (w50 - w77): everything drops away: a sad solo cello over soft strings; the secret returns, warmer
lowpad(w(50), w(77), [['Db3', 'F3', 'Ab3'], ['Bb2', 'Db3', 'F3'], ['Gb2', 'Bb2', 'Db3'], ['Ab2', 'C3', 'Eb3']], 0.6, 1000)
t = w(50) + 0.2
for s, b in [('Ab3', 2), ('F3', 1), ('Db3', 1), ('Eb3', 2), ('C3', 2), ('Db3', 3)]:
    if t < w(77) - 0.3: put('lead', t, cello(n(s), b * BT * 0.97), 1.1, -0.05)
    t += b * BT
motif(w(64), 0.6, step=BT, tr=0)
# 5. A fake life (w77 - w101): playful: pizzicato and celesta trade; one accent per item, a grumpy bassoon on "angry"
ostinato(w(77), w(101), roots=['F1', 'Db1'], g=0.65, step=E8); watch(w(77), w(101), 0.7)
motif(w(77), 0.9, step=S16 * 1.5); put('ost', w(85), pizz(n('C3'), 1.0) + pizz(n('F3'), 0.8) + pizz(n('Ab3'), 0.8), 1.0, 0.2)
for k, s in enumerate(('Gb2', 'F2')): put('lead', w(92) + k * 0.22, bassoon(n(s), 0.22 if k == 0 else 0.45), 1.0, -0.15)
for k in range(3): put('cel', w(97) + k * S16, celesta(n('F6') - 2 * k, 1.0), 0.5, 0.3)
# 6. The briefcase (w101 - w123): low and secret: tremolo low strings, a dark low piano-like thud, the chain on "chained"
put('fx', w(102), chain(), 1.0, 0.25)
lowpad(w(101), w(123), [['F2', 'Ab2', 'Cb3'], ['F2', 'Ab2', 'C3']], 0.8, 900, 14)
put('low', w(101), drone(n('F1'), w(123) - w(101) + 0.3), 0.8)
put('perc', w(117), timp(n('F2'), 1.2), 0.6); motif(w(118), 0.55, step=E8 * 1.2, tr=-12)
# 7. The submarine (w123 - w144): night at sea: a deep drone, sonar pings, a timpani rumble rising; a braam on "German spies"
put('low', w(123), drone(n('Db1'), w(144) - w(123) + 0.4), 1.2)
for k, tp in enumerate((w(123) + 0.2, w(128), w(133), w(138))): put('fx', tp, sonar(), 1.0 - 0.15 * k, 0.4 - 0.25 * k)
troll(w(131), w(142) - w(131), n('F2'), 0.1, 0.7)
put('low', w(142), braam([n('F1'), n('C2'), n('F2'), n('Ab2')], 1.8), 1.0)
# 8. Spain (w144 - w164): dawn, cautious: a hesitant oboe over a quiet ostinato; it stops dead before "Had nobody read it?"
ostinato(w(144), w(163) - 0.25, roots=['F1', 'F1', 'Db1', 'C1'], g=0.55); watch(w(150), w(163) - 0.25, 0.5)
t = w(144) + 0.1
for s, b in [('C5', 1.5), ('Db5', 0.5), ('C5', 1), ('Ab4', 2), ('G4', 1), ('Ab4', 1), ('F4', 2), ('E4', 3)]:
    if t < w(163) - 0.5: put('lead', t, oboe(n(s), b * BT * 0.95), 1.0, 0.1)
    t += b * BT
put('fx', w(164) - 0.05, tick(True, 0.9), 1.0, 0.3)
# 9. The turn (w168 - w183): a lone tick, then tremolo violins creep upward to a hit as Hitler falls for it
watch(w(168), w(183), 0.45, step=BT)
for k, s in enumerate(('C4', 'Db4', 'D4', 'Eb4', 'E4')):
    put('pad', w(168) + 0.3 + k * (w(183) - w(168) - 0.3) / 5, strings([n(s), n(s) + 12], (w(183) - w(168)) / 5 + 0.5, 0.3, 0.4, 0.9, 2500, 16), 1.0)
put('fx', w(176), riser(w(183) - w(176)), 0.9)
# 10. Hitler fell for it (w183 - w206): the spy theme in full: ostinato, snare, brass stabs, the celesta on top, a big hit on "bait"
put('low', w(183), boom(2.0), 1.0); put('brass', w(183), brass([n('F2'), n('C3'), n('F3'), n('Ab3')], 0.6), 1.3)
ostinato(w(183), w(205), roots=['F1', 'F1', 'Db1', 'C1'], g=1.1); lowpad(w(183), w(205), FM, 0.9, 2000, 12)
k = 0
while w(183) + k * S16 < w(205) - 0.05:
    if k % 8 in (0, 3, 6): put('perc', w(183) + k * S16, snare(), 0.9 if k % 8 == 0 else 0.55, 0.2)
    k += 1
for i in (189, 191, 193, 195): put('brass', w(i), brass([n('F3'), n('Ab3'), n('C4')], 0.25), 1.0, -0.1)
motif(w(197), 0.8); motif(w(200), 0.8, tr=12)
put('brass', w(205), brass([n('Db3'), n('F3'), n('Ab3'), n('Db4')], 1.4), 1.3); put('low', w(205), boom(2.2), 1.0); put('perc', w(205), timp(n('Db2')), 1.0)
# 11. Sicily (w206 - w220): a proud, warm brass chorale in A-flat major with timpani
CH = [('Ab1', ['Eb3', 'Ab3', 'C4']), ('Eb2', ['Eb3', 'G3', 'Bb3']), ('Db2', ['Db3', 'F3', 'Ab3']), ('Ab1', ['C3', 'Eb3', 'Ab3'])]
seg = (w(220) - w(206)) / 4
for k, (r, ch) in enumerate(CH):
    put('brass', w(206) + k * seg, brass([n(s) for s in ch], seg + 0.3, cut=1600), 0.8, 0.0)
    put('low', w(206) + k * seg, strings([n(r)], seg + 0.2, 0.1, 0.3, 1.6, 600), 1.0)
    put('perc', w(206) + k * seg, timp(n(r) + 12), 0.6)
put('brass', w(206), horn(n('Ab4'), seg * 2), 1.0); put('brass', w(206) + seg * 2, horn(n('Bb4'), seg), 1.0); put('brass', w(206) + seg * 3, horn(n('C5'), seg + 0.4), 1.0)
# 12. Closer (w220 - end): the celesta secret alone, slow, over soft strings; a last low cello F rings out after "Hitler."
lowpad(w(220), DUR, [['F3', 'Ab3', 'C4'], ['Db3', 'F3', 'Ab3']], 0.6, 900)
motif(w(220) + 0.2, 0.75, step=BT); motif(w(231), 0.65, step=BT * 1.2, tr=-12)
put('lead', we(238) + 0.05, cello(n('F2'), DUR - we(238) + 0.5), 1.1); put('cel', we(238) + 0.05, celesta(n('F5'), 2.0), 0.5)

# ---------------------------------------------------------------- mix
GAIN = {'ost': 2.0, 'pad': 3.0, 'cel': 1.6, 'lead': 2.2, 'brass': 2.2, 'perc': 1.0, 'low': 0.5, 'fx': 1.6}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(2.0 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 5000) * np.exp(-ti * 3.0) for _ in range(2)], 1)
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
