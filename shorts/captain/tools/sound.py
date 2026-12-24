# The captain's soundtrack, fully synthesised (original, no samples): python3 tools/sound.py
#  score: Japanese-tinged sea drama in D hirajoshi (D E F A Bb) at 104 bpm. A taiko pulse that hooks from the first word, a
#  koto ostinato, low strings that swell with the water and a breathy bamboo flute. Full drums on the climb with a big hit on each
#  crest; one held flute note for the lost house; the koto comes back on "that's why"; it opens into D major pentatonic at the end.
#  effects: running feet, the ground's rumble and rattling cups, radio static and two plain beeps (not the real Japanese alarm),
#  the boat's engine, the wall of water, spray on each crest, gulls, night lapping, footsteps on the plank, soft whooshes on cuts.
#  mix: voice -14 LUFS; music + effects ducked by the voice (0.04 / 3:1 / 30 ms / 500 ms), bed ~11-12 LU under, -14 LUFS, TP < -1.
import json, os, re, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'film/voice/cues.json'))); W = json.load(open(os.path.join(ROOT, 'film/src/words.json')))
DUR = C['duration']; CUT = C['cuts'] + [C['duration']]; SOFT = set(C['soft']); A = C['anchors']
cut = lambda n: CUT[n - 1]
N = int((DUR + 0.5) * SR); rng = np.random.default_rng(2011); BT = 60 / 104
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(max(1, int(d * SR))) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
noise = lambda d: rng.standard_normal(max(1, int(d * SR)))
def env(L, a, r):
    e = np.ones(L); a = min(L, max(1, int(a * SR))); r = min(L, max(1, int(r * SR))); e[:a] = np.linspace(0, 1, a); e[L - r:] *= np.linspace(1, 0, r); return e
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
MUS = np.zeros((N, 2)); REV = np.zeros((N, 2)); FX = np.zeros((N, 2))
def put(bus, t0, x, g=1.0, pan=0.0, send=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; s = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    bus[i:i + len(x)] += s
    if send: REV[i:i + len(x)] += s * send
# ---- instruments
def taiko(m=38, d=0.9, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.7 * np.exp(-t * 26)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) + lp(noise(d), 900) * np.exp(-t * 55) * 0.5) * 0.6 * g
def rim(g=1.0): t = tt(0.09); return (np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 75) + bp(noise(0.09), 1500, 6000) * np.exp(-t * 95) * 0.4) * 0.22 * g
def koto(m, d=1.3, g=1.0):   # plucked string with a quick downward bend at the attack
    t = tt(d); f = hz(m) * (1 + 0.012 * np.exp(-t * 24)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k * (1 + 0.0003 * k * k)) * np.exp(-t * (2.6 + 1.7 * k)) / k ** 0.9 for k in range(1, 11)) + hp(noise(d), 3000) * np.exp(-t * 220) * 0.12
    return x * env(len(t), 0.0015, 0.2) * 0.17 * g
def flute(m, d, g=1.0, slide=0.0):   # bamboo flute: breath, slow vibrato, a small scoop into the note
    t = tt(d); f = hz(m) * 2 ** ((-slide * np.exp(-t * 9)) / 12) * (1 + 0.009 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - 0.35) / 0.5, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.24 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph); b = bp(noise(d), hz(m) * 0.8, hz(m) * 3) * 0.22
    return (x + b) * env(len(t), 0.09, min(0.45, d / 2)) * 0.12 * g
def strings(ms, d, a=0.6, r=0.8, g=1.0, c=1100):
    t = tt(d); x = sum(saw(hz(m) * (1 + dt) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t + m)), t) for m in ms for dt in (-0.005, 0.0, 0.005)) / (3 * len(ms))
    return lp(x, c) * env(len(t), min(a, d / 2), min(r, d / 2)) * 0.3 * g
def boom(g=1.0): t = tt(2.2); return (np.sin(2 * np.pi * np.cumsum(34 + 50 * np.exp(-t * 7)) / SR) * np.exp(-t * 2) + lp(noise(2.2), 400) * np.exp(-t * 7) * 0.6) * 0.85 * g
def swell(d, g=1.0): t = tt(d); return bp(noise(d), 300, 3800) * (t / d) ** 2.4 * env(len(t), 0.01, 0.05) * 0.3 * g
# ---- the score
D2, D3 = 38, 50
R1 = [62, 69, 70, 69, 65, 69, 64, 65]; R2 = [57, 65, 69, 65, 64, 65, 62, 64]; R3 = [58, 65, 70, 65, 62, 70, 69, 65]   # hirajoshi turns
MAJ = [62, 66, 69, 71, 74, 71, 69, 66]; MAJ2 = [59, 66, 69, 71, 66, 71, 69, 66]
climb0, night0, why0, end0 = cut(10), cut(12), A['why2'], cut(22)
hush0, hush1 = A['made'] - 0.6, A['why2'] - 0.1
k = 0; t = 1.05 - BT * 1.5
while t < DUR - 1.0:
    b = k % 8; bar = (k // 8)
    s1 = t < cut(2) - 0.1; climb = climb0 <= t < night0; hush = hush0 <= t < hush1; warm = t >= why0; gold = t >= end0; work = cut(18) - 0.1 <= t < end0
    q = 1.0
    if t > 0 and not hush:
        dr = 1.0 if s1 else 1.15 if climb else 0.55 if t < A['shakes'] else 0.85 if t < climb0 else 0.5 if t < cut(18) else 0.8
        if b in (0, 3, 6) or (climb and b in (4, 7)): put(MUS, t, taiko(D2 if b in (0, 6) else 41, g=dr * (1 if b == 0 else 0.7)), 1, -0.1, 0.12)
        if b in (2, 5, 7) or climb: put(MUS, t, rim(0.9 * dr), 1, 0.35, 0.15)
        if climb: put(MUS, t + BT / 4, rim(0.5), 1, -0.35, 0.1)
        R = [R1, R1, R2, R3][bar % 4] if not (work or gold) else [MAJ, MAJ2][bar % 2]
        if not (s1 and b % 2): put(MUS, t, koto(R[b] + (12 if climb and b % 2 == 0 else 0), g=0.75 if s1 else 0.95), 1, 0.25 if b % 2 else -0.25, 0.25)
    k += 1; t += BT / 2
def st(t0, t1, ms, g=1.0, **kw): put(MUS, t0, strings(ms, t1 - t0, g=g, **kw), 1, 0, 0.3)
st(0.0, cut(2), [38, 50, 57], 1.0, a=0.3); st(cut(3), cut(4), [38, 45, 53], 0.9); st(cut(4), cut(6), [41, 48, 57], 0.9); st(cut(6), cut(8), [34, 46, 53, 62], 0.95)
st(cut(8), cut(9), [38, 50, 51], 1.25, a=1.5); st(cut(9), climb0, [34, 46, 53, 57], 0.9); st(climb0, A['c1'], [38, 50, 57, 62], 1.2, c=1800); st(A['c1'], A['c2'], [41, 53, 60, 65], 1.2, c=1900); st(A['c2'], A['c3'] + 0.4, [43, 55, 62, 70], 1.3, c=2100)
st(night0, cut(13) + 0.3, [38, 45, 57], 0.55, a=1); st(cut(13), cut(15), [34, 41, 50], 0.6, a=1); st(cut(15), why0 + 0.4, [36, 43, 52], 0.75, a=1)
st(why0, A['lose'], [41, 48, 57, 60], 0.85); st(A['lose'], cut(18), [34, 46, 53, 58], 1.0); st(cut(18), cut(20), [38, 50, 57, 66], 0.8); st(cut(20), cut(21), [43, 50, 59, 66], 0.8); st(cut(21), end0, [45, 52, 57, 64], 0.9); st(end0, A['he2'], [43, 50, 59, 66], 1.0); st(A['he2'], DUR, [38, 50, 57, 62, 66], 1.35, a=0.35, r=1.1, c=1700)
for a, m, d, g in [(cut(7), 81, 1.2, 0.8), (cut(12) + 0.1, 74, 1.1, 0.9), (cut(13) + 0.05, 69, 1.7, 1.0), (cut(14) + 0.35, 65, 1.6, 0.9), (cut(15) + 0.2, 64, 1.1, 0.8), (cut(15) + 1.35, 62, 1.0, 0.8), (A['cut'], 70, 0.9, 0.8), (cut(21) + 0.1, 78, 1.1, 0.7), (cut(21) + 1.25, 76, 1.0, 0.7), (end0 + 0.1, 74, 1.3, 0.8), (A['he2'], 78, 0.7, 0.9), (A['he2'] + 0.65, 81, 1.4, 1.0)]: put(MUS, a, flute(m, d, g, 1.0), 1, 0.12, 0.5)
for a, g in [(1.05, 0.55), (A['he'], 0.9), (A['tsunami'], 0.7), (A['sees'], 0.8), (A['c1'], 1), (A['c2'], 1), (A['c3'], 1.1), (A['gone'], 0.6), (A['cut'], 0.7), (A['them'], 0.75)]: put(MUS, a, boom(g * 0.8), 1, 0, 0.15)
for i in range(5): put(MUS, A['end'] + 0.05 + i * 0.09, koto([62, 66, 69, 74, 78][i], 1.4, 0.8), 1, -0.3 + i * 0.15, 0.35)
fox = W[-1]['s']   # a small bright answer under "Did you find the fox?"
for i, m in enumerate([74, 78, 81]): put(MUS, fox + i * 0.11, koto(m + 12, 1.0, 0.7), 1, 0.2, 0.4)
ir = rng.standard_normal((int(1.8 * SR), 2)) * np.exp(-tt(1.8) * 3.6)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
MUS += np.stack([lp(fftconvolve(REV[:, i], ir[:, i])[:N], 5000) for i in (0, 1)], 1) * 0.7
# ---- effects
def bed(a, b, x, g, fi=0.15, fo=0.2): x = x[:int((b - a) * SR)]; put(FX, a, x * env(len(x), fi, fo), g)
def sea(d, lo=150, hi=1400, r=0.25): t = tt(d); return bp(noise(d), lo, hi) * (0.7 + 0.3 * np.sin(2 * np.pi * r * t))
def roar(d): t = tt(d); return lp(noise(d), 260) * 1.6 + bp(noise(d), 300, 2600) * 0.35 * (1 + 0.3 * np.sin(2 * np.pi * 0.9 * t))
def engine(d, f0=27, f1=27): # an old diesel: thumps per stroke and exhaust noise
    t = tt(d); f = np.linspace(f0, f1, len(t)); ph = np.cumsum(f) / SR; p = np.exp(-(ph % 1) * 7); return lp(p - p.mean(), 420) * 0.8 + bp(noise(d), 150, 900) * p * 0.35
def step(g=1): t = tt(0.09); return (bp(noise(0.09), 250, 2200) * np.exp(-t * 60) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 45) * 0.8) * 0.3 * g
def splash(d=1.1, g=1): t = tt(d); return (hp(noise(d), 900) * np.exp(-t * 3.6) * np.clip(t / 0.04, 0, 1) * 0.35 + lp(noise(d), 500) * np.exp(-t * 6) * 0.9) * g
def gull(g=1): t = tt(0.42); f = 1500 + 700 * np.sin(np.pi * t / 0.42) ; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph)) * env(len(t), 0.05, 0.2) * 0.05 * g
def whoosh(d=0.35, g=1): t = tt(d); return bp(noise(d), 350, 3200) * np.sin(np.pi * t / d) ** 2 * 0.22 * g
def pop(g=1): t = tt(0.12); return np.sin(2 * np.pi * np.cumsum(500 + 500 * t / 0.12) / SR) * np.exp(-t * 28) * 0.2 * g
def clink(f=2300, g=1): t = tt(0.3); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.52 * t)) * np.exp(-t * 26) * 0.1 * g
for n in range(2, 24):
    if n not in SOFT: put(FX, cut(n) - 0.17, whoosh(), 0.8)
bed(0, cut(2), roar(cut(2)), 0.42, 0.02); bed(0, cut(2), engine(cut(2), 30, 36), 0.35, 0.02)
for i in range(18): put(FX, 0.08 + i * 0.17, step(0.8), 1, -0.6 if i % 2 else 0.6)
bed(cut(2), cut(3), sea(1.3), 0.12)
for a in (0.1, 0.55): put(FX, cut(2) + a, gull(), 1, 0.4 - a)
q0, q1 = A['shakes'] - 0.1, cut(4)
bed(q0, q1 + 0.3, lp(noise(q1 - q0 + 0.3), 90) * 3.2 + lp(noise(q1 - q0 + 0.3), 240) * 0.7, 0.42, 0.1, 0.9)
for i in range(26): put(FX, q0 + 0.1 + i * 0.105 + rng.uniform(0, 0.04), clink(1700 + rng.uniform(0, 1500), 0.5 * (1 - i / 40)), 1, -0.4)
put(FX, A['shakes'] + 0.72, clink(1500, 1.4), 1, -0.3)
bed(A['radio'] - 0.05, q1, bp(noise(q1 - A['radio'] + 0.05), 900, 3400), 0.05)
for a in (0.0, 0.28): t = tt(0.17); put(FX, A['radio'] + a, bp(np.sign(np.sin(2 * np.pi * 760 * t)), 500, 2600) * env(len(t), 0.01, 0.03), 0.09, -0.2)
for i in range(8): put(FX, A['sends'] + i * 0.19, step(0.6), 1, 0.4)
for i in range(6): put(FX, A['then'] + 0.15 + i * 0.17, step(1.1), 1, -0.2)
bed(cut(6), cut(7), engine(cut(7) - cut(6), 20, 38), 0.6); bed(cut(6), cut(8), sea(cut(8) - cut(6)), 0.14); put(FX, cut(7) + 0.4, gull(0.7), 1, 0.5)
bed(cut(8), climb0, roar(climb0 - cut(8)) * np.linspace(0.35, 1, int((climb0 - cut(8)) * SR)), 0.34); bed(cut(8), climb0, engine(climb0 - cut(8), 27, 27), 0.32)
bed(climb0, night0, roar(night0 - climb0), 0.42); bed(climb0, night0, engine(night0 - climb0, 36, 46), 0.42)
for c in (A['c1'], A['c2'], A['c3']): put(MUS, c - 0.75, swell(0.75, 0.9)); put(FX, c, splash(1.2, 0.9)); put(FX, c + 0.35, splash(0.9, 0.6), 1, 0.4)
bed(night0, cut(15), sea(cut(15) - night0, 120, 800, 0.4), 0.13, 0.3, 0.3); bed(night0, cut(13), engine(cut(13) - night0, 15, 13), 0.3)
t = tt(1.6); put(FX, A['ferry'] - 0.3, bp(saw(70 + 14 * np.sin(2 * np.pi * 1.1 * t), t), 150, 900) * env(len(t), 0.5, 0.7), 0.07)   # a hull groans
bed(cut(15), cut(17), sea(cut(17) - cut(15), 120, 900), 0.09); bed(cut(17), cut(18), sea(cut(18) - cut(17), 200, 1800), 0.07)
put(FX, A['lose'], whoosh(0.5, 1.2)); [put(FX, A['cut'] + i * 0.045, clink(900 + 130 * i, 0.9), 1, -0.3 + 0.1 * i) for i in range(6)]
bed(cut(18), cut(19), engine(cut(19) - cut(18), 13, 13), 0.32); bed(cut(19), cut(20), engine(cut(20) - cut(19), 27, 29), 0.38); bed(cut(20), cut(21), engine(cut(21) - cut(20), 13, 13), 0.25)
bed(cut(18), cut(21), sea(cut(21) - cut(18)), 0.1); [put(FX, cut(18) + 0.3 + i * 0.36, step(0.8), 1, 0.3) for i in range(5)]
[put(FX, A['free'] + i * 0.08, clink([1175, 1480, 1760][i], 1.0), 1, 0.2) for i in range(3)]
for i in range(13): put(FX, cut(21) + (i + 1) * (end0 - cut(21) - 0.35) / 13, pop(0.55), 1, 0.2 if i % 2 else -0.2)
bed(end0, DUR, engine(DUR - end0, 22, 14), 0.26, 0.2, 0.8); bed(end0, DUR, sea(DUR - end0), 0.11, 0.2, 0.9); put(FX, end0 + 0.7, gull(0.8), 1, 0.4); put(FX, A['them'] + 0.3, gull(0.8), 1, -0.4)
for a in (cut(2) + 0.05, A['ferry'], cut(15), A['twelve']): put(FX, a, pop(0.9))
# ---- mix
os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True); os.makedirs(os.path.join(ROOT, 'film/public'), exist_ok=True)
def wav(p, x): x = np.clip(x[:int(DUR * SR)], -1, 1); f = wave.open(p, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes()); f.close()
MUS *= 0.7 / np.abs(MUS).max(); FX = np.tanh(FX * 1.2) * 0.7
mu, fx, bedp, vo, out = [os.path.join(ROOT, p) for p in ('audio/score.wav', 'audio/sfx.wav', 'audio/bed.wav', 'voice/voice_tight_lead1s.wav', 'film/public/mix.wav')]
wav(mu, MUS); wav(fx, FX)
def lufs(p): r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
gv, gm, gf = -14 - lufs(vo)[0], -19.8 - lufs(mu)[0], -23.8 - lufs(fx)[0]
pre = os.path.join(ROOT, 'audio/pre.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', vo, '-i', mu, '-i', fx, '-filter_complex', f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={gv}dB,apad,asplit=2[v][k];[1:a]volume={gm}dB[m];[2:a]volume={gf}dB[f];[m][f]amix=2:normalize=0[b];[b][k]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500[d];[d]asplit=2[d1][d2];[v][d1]amix=2:normalize=0:duration=longest,atrim=0:{DUR}[o];[d2]atrim=0:{DUR}[bb]", '-map', '[o]', '-c:a', 'pcm_f32le', pre, '-map', '[bb]', '-c:a', 'pcm_f32le', bedp], check=True)
g = -14 - lufs(pre)[0]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', pre, '-af', f'volume={g}dB,alimiter=limit=0.82:level=false:attack=3:release=60', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('voice gain %.1f' % gv, 'bed LUFS/peak', lufs(bedp), 'mix', lufs(out), 'dur', DUR)
