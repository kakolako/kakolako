# The Ghost Army score v1: an original, fully synthesised 1940s march-and-boogie in B-flat at 116 bpm, timed to Alex's
# final word timings. Field snare with flams and rolls, bass drum, oom-pah tuba, a whistling fife, a brass section,
# boogie-woogie piano, a café accordion, Morse beeps, a rubber-balloon squeak and a last deflating raspberry.
# No beat machine, no jazz combo, no music box: a new palette for this film.
# python3 tools/score.py -> audio/score_v1.wav (48 kHz stereo) + audio/score_v1_stems/
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'voice/voice_tight_final.json')))
w = lambda i: W[i]['s']
DUR = round(W[-1]['e'] + 1.15, 2)
N = int(DUR * SR) + 2 * SR
BT = 60 / 116; E8 = BT / 2; S16 = BT / 4
rng = np.random.default_rng(1944)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    k = NM[s[0]]; i = 1
    if s[1] in '#b': k += 1 if s[1] == '#' else -1; i = 2
    return 12 * (int(s[i:]) + 1) + k
BUS = {k: np.zeros((N, 2)) for k in ['drum', 'tuba', 'fife', 'brass', 'piano', 'acc', 'fx']}
SEND = {'drum': 0.12, 'tuba': 0.05, 'fife': 0.3, 'brass': 0.3, 'piano': 0.22, 'acc': 0.25, 'fx': 0.25}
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
def sq(f, t, duty=0.5): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return np.where(ph % 1 < duty, 1.0, -1.0)
# ---------------------------------------------------------------- instruments
def snare(d=0.25, b=1.0):   # field snare: tight head, long rattle of snares
    t = tt(d); body = np.sin(2 * np.pi * 230 * t) * np.exp(-t * 30)
    nz = bp(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t * 13)
    return np.tanh((body * 0.5 + nz * 1.2) * 1.4) * 0.45 * b
def flam(t0, g=1.0, pan=0.08): put('drum', t0 - 0.018, snare(0.15), g * 0.4, pan); put('drum', t0, snare(), g, pan)
def roll(t0, d, g0=0.2, g1=1.0, pan=0.08):
    k = int(d / (S16 / 2))
    for i in range(k): put('drum', t0 + i * S16 / 2, snare(0.12), g0 + (g1 - g0) * i / max(1, k - 1), pan + (0.03 if i % 2 else -0.03))
def bass(d=0.5):
    t = tt(d); return np.tanh(np.sin(2 * np.pi * np.cumsum(55 + 50 * np.exp(-t * 30)) / SR) * np.exp(-t * 6) * 1.5) * 0.7
def crash(d=2.2):
    t = tt(d); return hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 2.2) * 0.25
def boom(d=1.6):   # artillery: deep thump with grit
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.5)
    return np.tanh((x + lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 6) * 0.6) * 1.6) * 0.7
def tuba(m, d, bend=0.0):
    t = tt(d); f = hz(m) * 2 ** (bend * t / max(d, 1e-3) / 12); x = saw(f, t) + 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(x, 650) * env(len(t), 0.03, 0.08) * 0.32
def fife(m, d, g=1.0):   # a whistling fife: sine with a little 2nd and 3rd, breath noise, late vibrato
    t = tt(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.08) / 0.1, 0, 1); f = hz(m) * vib
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    br = bp(rng.standard_normal(len(t)), hz(m) * 0.8, min(hz(m) * 3, 15000)) * 0.08
    return (x + br) * env(len(t), 0.02, min(0.06, d / 3)) * 0.16 * g
def brass(ms, d, g=1.0, swell=False):   # a brass section chord: detuned saws, a filter that opens on the attack
    t = tt(d); out = np.zeros(len(t))
    for m in ms:
        f = hz(m); out += sum(saw(f * (1 + dt), t) for dt in (-0.004, 0.0, 0.004)) / 3
    cut = 900 + 2600 * ((np.clip(t / d, 0, 1)) if swell else np.exp(-t * 6))
    y = np.zeros_like(out); seg = 480
    for k in range(0, len(out), seg): y[k:k + seg] = lp(out[max(0, k - 2400):k + seg], float(cut[k]))[-len(out[k:k + seg]):]
    return y * env(len(t), 0.03 if not swell else d * 0.7, 0.08) * 0.1 * g / max(1, len(ms)) ** 0.5
def piano(m, d=0.6, g=1.0):
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (2.5 + 2.2 * k)) / k for k in range(1, 7))
    hm = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 120) * 0.15
    return (x + hm) * env(len(t), 0.002, 0.05) * 0.14 * g
def acc(ms, d, g=1.0):   # a café accordion: two reeds slightly apart, bellows tremolo
    t = tt(d); x = sum(sq(hz(m) * 0.998, t, 0.3) + sq(hz(m) * 1.003, t, 0.3) for m in ms) / (2 * len(ms))
    return lp(x, 2600) * (0.85 + 0.15 * np.sin(2 * np.pi * 6.5 * t)) * env(len(t), 0.03, 0.06) * 0.09 * g
def morse(t0, code, g=1.0):
    t = t0
    for c in code:
        d = 0.06 if c == '.' else 0.18 if c == '-' else 0
        if d: put('fx', t, np.sin(2 * np.pi * 820 * tt(d)) * env(int(d * SR), 0.004, 0.006) * 0.08, g, 0.3)
        t += d + 0.06 if d else 0.14
def squeak(d=0.45, up=True):   # rubber balloon squeak
    t = tt(d); f = (500 + 500 * (t / d if up else 1 - t / d)) * (1 + 0.12 * np.sin(2 * np.pi * 23 * t))
    x = saw(f, t); return bp(x, 400, 3000) * env(len(t), 0.02, 0.05) * 0.16
def inflate(d=0.9):
    t = tt(d); u = t / d; x = bp(rng.standard_normal(len(t)), 600, 5000) * (0.3 + u) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.5 * t)))
    return x * env(len(t), 0.05, 0.08) * 0.14 + squeak(d, True) * 0.4
def raspberry(d=1.1):   # a balloon letting go: falling, flapping
    t = tt(d); f = 260 * (1 - 0.6 * t / d) * (1 + 0.25 * np.sign(np.sin(2 * np.pi * 34 * t)))
    return bp(saw(f, t), 120, 2200) * env(len(t), 0.01, 0.2) * 0.2
def whoosh(d=0.5):
    t = tt(d); u = t / d; return bp(rng.standard_normal(len(t)), 400, 4000) * u ** 2 * (1 - u ** 8) * 0.15
# ---------------------------------------------------------------- patterns
Bb, F, Eb, Cm, Gm, D = n('Bb1'), n('F1'), n('Eb2'), n('C2'), n('G1'), n('D2')
def march(t0, t1, roots=(n('Bb1'), n('F1')), g=1.0, snare_on=True, chords=None):
    beats = int((t1 - t0) / BT)
    for b in range(beats):
        t = t0 + b * BT; r = roots[(b // 2) % len(roots)]
        put('tuba', t, tuba(r if b % 2 == 0 else r + 7, E8 * 0.9), g)
        if b % 2 == 0: put('drum', t, bass(), g * 0.8)
        if chords: put('brass', t + E8, brass(chords[(b // 2) % len(chords)], E8 * 0.6), g * 0.6, 0.15)
        if snare_on:   # a parade cadence: accent, two 16ths, a flam on 2
            if b % 2 == 0: put('drum', t, snare(), g * 0.8); put('drum', t + S16 * 2, snare(0.15), g * 0.4); put('drum', t + S16 * 3, snare(0.15), g * 0.45)
            else: flam(t, g * 0.75); put('drum', t + S16 * 2, snare(0.15), g * 0.35)
TUNE = ['Bb4', 'D5', 'F5', 'D5', 'Eb5', 'C5', 'A4', 'F4', 'G4', 'Bb4', 'D5', 'Bb4', 'C5', 'A4', 'Bb4', '-']
def melody(t0, t1, notes=TUNE, step=E8, g=1.0, tr=0, inst='fife'):
    k = 0
    while t0 + k * step < t1 - 0.05:
        s = notes[k % len(notes)]
        if s != '-': put(inst, t0 + k * step, fife(n(s) + tr, step * 0.92, g), 1.0, -0.15)
        k += 1
def boogie(t0, t1, root, g=1.0):   # left hand boogie in swung 8ths, right hand offbeat chords
    pat = [0, 4, 7, 9, 10, 9, 7, 4]; k = 0
    while True:
        t = t0 + (k // 2) * BT + (0 if k % 2 == 0 else BT * 0.62)
        if t >= t1 - 0.05: break
        put('piano', t, piano(root + 24 + pat[k % 8], 0.3), g * 0.8, -0.2)
        if k % 4 == 1: put('piano', t, sum(piano(root + 36 + i, 0.25) for i in (4, 7, 10)) * 0.5, g * 0.6, 0.2)
        if k % 2 == 1: put('drum', t, snare(0.08) * 0.35, g * 0.5, 0.1)
        k += 1
def brushes(t0, t1, g=1.0):
    k = 0
    while t0 + k * E8 < t1:
        t = t0 + k * E8; d = tt(E8)
        put('drum', t, bp(rng.standard_normal(len(d)), 1500, 8000) * np.exp(-d * 18) * (0.12 if k % 2 else 0.2), g, 0.1); k += 1

# 1. Hook (0 - w16): the march is already going on frame one; balloon squeak, speaker wah, a cymbal for the students
march(0.0, w(16) - 0.05, g=1.0, chords=[[n('Bb3'), n('D4'), n('F4')], [n('A3'), n('C4'), n('F4')]]); melody(0.0, w(16) - 0.05)
put('fx', w(8) - 0.05, squeak(0.4), 1.0); put('brass', w(9), brass([n('F3'), n('Bb3')], 0.45, 1.0, swell=True), 1.0, -0.1)
put('drum', w(15), crash(), 0.8); put('piano', w(15) + 0.05, sum(piano(n('Bb4') + i, 0.5) for i in (0, 4, 7, 12)) * 0.5, 1.0)
# 2. Ridicule (w16 - w27): the band stops; a trombone laughing "wah-wah", snare rimshot taps; a squeak on BALLOONS
for k, m in enumerate(('F3', 'E3', 'Eb3')): put('brass', w(16) + 0.35 + k * 0.33, brass([n(m)], 0.3, 1.2), 1.0)
for k in range(int((w(26) - w(16)) / BT)): put('drum', w(16) + k * BT, snare(0.06) * 0.6, 0.5, 0.2)
put('tuba', w(21), tuba(n('F1'), 0.3), 1.0); put('tuba', w(26) - 0.1, tuba(n('Bb1'), 0.6, bend=-3), 1.0); put('fx', w(26), squeak(0.5), 1.0)
# 3. Setup (w27 - w50): a sly boogie-woogie piano with brushes; a walking tuba
boogie(w(27), w(50), n('Bb0') + 12, 0.95); brushes(w(27), w(50), 0.9)
for k in range(int((w(50) - w(27)) / BT)): put('tuba', w(27) + k * BT, tuba(n('Bb1') + [0, 4, 7, 9][k % 4], BT * 0.7), 0.8)
put('fx', w(49) - 0.25, whoosh(0.5), 1.0)
# 4. Tools (w50 - w80): march under, a sting per tool: inflate on rubber, a speaker roar, Morse code on the radio
march(w(50), w(80), g=0.75, snare_on=True); melody(w(50), w(80), g=0.6, step=BT)
put('fx', w(53), inflate(1.0), 1.0)
put('brass', w(61), brass([n('Bb2'), n('F3'), n('Bb3')], 1.1, 1.3, swell=True), 1.0); put('drum', w(64), boom(1.0), 0.6)
morse(w(73), '-.-. .-. .- --.', 1.0)
# 5. Spies (w80 - w97): a café accordion in quick waltz time, wrong battle, a pizzicato... no: a piano tick on "fake"
WB = BT * 0.75
for k in range(int((w(97) - w(80)) / WB)):
    t = w(80) + k * WB; r = (n('Eb2'), n('Bb1'))[(k // 3) % 2]
    put('tuba', t, tuba(r, WB * 0.6), 0.7) if k % 3 == 0 else put('acc', t, acc([r + 24 + 4, r + 24 + 7, r + 24 + 12], WB * 0.7), 0.9)
for k, s in enumerate(['G5', 'F5', 'Eb5', 'D5', 'Eb5', 'G5', 'Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'Ab5']):
    if w(80) + k * WB < w(96): put('acc', w(80) + k * WB, acc([n(s)], WB * 0.9), 0.8, -0.2)
# 6. Close call (w97 - w124): a soft snare roll swelling, low tuba pedal, brass straining as they lift; a hit on "tank"; silence on the shrug; then the fife giggles
roll(w(97), w(109) - w(97), 0.08, 0.5); put('tuba', w(97), tuba(n('F1'), w(109) - w(97)), 0.7)
put('brass', w(106), brass([n('F3'), n('Bb3'), n('D4')], w(112) - w(106), 1.4, swell=True), 1.0)
put('drum', w(112), boom(1.2), 0.9); put('drum', w(112), crash(1.5), 0.6)
for k, s in enumerate(('F6', 'G6', 'F6', 'G6', 'F6', 'D6')): put('fife', w(120) + 0.05 + k * 0.07, fife(n(s), 0.08), 0.8, 0.1)
put('tuba', w(123), tuba(n('F1'), 0.2), 1.0); put('tuba', w(123) + 0.25, tuba(n('Bb1'), 0.3), 1.0)
# 7. Work (w124 - w151): the night march: full band, brass stabs on "fake army" and "sunrise"
march(w(124), w(151) - 0.1, g=0.95, chords=[[n('Bb3'), n('D4'), n('F4')], [n('C4'), n('Eb4'), n('F4')]]); melody(w(124), w(151) - 0.1, g=0.85)
for i in (131, 141): put('brass', w(i), brass([n('Bb3'), n('D4'), n('F4'), n('Bb4')], 0.5, 1.4), 1.0)
put('drum', w(150), crash(), 0.5)
# 8. Turn (w151 - w162): the band drops; a low drum roll; a dark minor chord on "Rhine"
roll(w(151) + 0.2, w(161) - w(151) - 0.2, 0.05, 0.4, -0.1); put('tuba', w(151), tuba(n('G1'), w(162) - w(151)), 0.6)
put('brass', w(161), brass([n('G2'), n('D3'), n('Bb3'), n('D4')], 1.6, 1.4, swell=False), 1.0); put('drum', w(161), boom(1.6), 0.7)
# 9. Reveal (w162 - w197): G minor build with booms on the roar and artillery, a big hit on "aimed"; then the sneaky crossing that warms to major
march(w(162), w(178), roots=(n('G1'), n('D2')), g=0.85, chords=[[n('G3'), n('Bb3'), n('D4')], [n('F#3'), n('A3'), n('D4')]])
for k, s in enumerate(['G4', 'Bb4', 'D5', 'Bb4', 'C5', 'A4', 'F#4', 'D4']):
    for rep in range(3):
        t = w(162) + (rep * 8 + k) * E8
        if t < w(178) - 0.05: put('fife', t, fife(n(s), E8 * 0.9, 0.9), 1.0, -0.15)
for i in (171, 173): put('drum', w(i), boom(1.4), 1.0)
put('drum', w(180), boom(1.8), 1.1); put('drum', w(180), crash(2.0), 0.8); put('brass', w(180), brass([n('G2'), n('D3'), n('G3'), n('Bb3')], 1.0, 1.6), 1.0)
for k in range(int((w(197) - w(184)) / BT)): put('tuba', w(184) + k * BT, tuba([n('Bb1'), n('F1')][k % 2], BT * 0.5), 0.6)
melody(w(184), w(191), notes=['Bb4', '-', 'D5', '-', 'F5', '-', 'Eb5', 'D5', 'C5', '-', 'A4', '-', 'Bb4', '-', '-', '-'], g=0.7)
brushes(w(184), w(197), 0.7)
put('brass', w(191), brass([n('Bb3'), n('D4'), n('F4')], w(197) - w(191), 1.3, swell=True), 1.0)
# 10. Payoff (w197 - w209): a proud brass chorale in B-flat with snare and a cymbal on "thousand"
CH = [[n('Bb3'), n('D4'), n('F4')], [n('Eb3'), n('G3'), n('Bb3')], [n('F3'), n('A3'), n('C4')], [n('Bb3'), n('D4'), n('F4'), n('Bb4')]]
seg = (w(209) - w(197)) / 4
for k, c in enumerate(CH): put('brass', w(197) + k * seg, brass(c, seg * 1.05, 1.5), 1.0); put('tuba', w(197) + k * seg, tuba(c[0] - 24, seg * 0.9), 0.8)
roll(w(197), 1.2, 0.1, 0.5); put('drum', w(206), crash(2.4), 0.8); put('drum', w(206), bass(), 0.9)
# 11. Closer (w209 - end): the tune once more on a lone fife, slow, soft snare taps; a balloon lets go after the last word
melody(w(209), w(228), g=0.7, step=BT)
for k in range(int((w(228) - w(209)) / (BT * 2))): put('drum', w(209) + k * BT * 2, snare(0.1) * 0.5, 0.6)
put('fx', W[-1]['e'] + 0.15, raspberry(1.0), 1.0)

# ---------------------------------------------------------------- mix
GAIN = {'drum': 0.55, 'tuba': 1.3, 'fife': 1.7, 'brass': 3.0, 'piano': 2.4, 'acc': 3.8, 'fx': 1.6}
dry = sum(BUS[k] * GAIN[k] for k in BUS); send = sum(BUS[k] * GAIN[k] * SEND[k] for k in BUS)
L = int(1.2 * SR); ti = np.arange(L) / SR
ir = np.stack([lp(rng.standard_normal(L), 6000) * np.exp(-ti * 4.5) for _ in range(2)], 1)
ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = np.tanh((dry + wet * 0.6)[: int(DUR * SR)] * 1.2) / 1.2
mix = hp(mix.T, 30).T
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
