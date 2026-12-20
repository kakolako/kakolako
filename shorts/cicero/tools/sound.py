# The Cicero soundtrack, fully synthesised (original, no samples): py -3.12 tools/sound.py
#  score: a 1940s Ankara spy thriller in E hijaz (E F G# A B C D) at 100 bpm. A frame-drum pulse (doum / tek) that never
#  lets go, an oud-like plucked ostinato, a low cello drone, a reedy clarinet line on the scheme, a tape rewind on
#  "Back in 1943", hits on "catch", "trap", "Overlord", "truth" and "fakes". Everything drops out on "Or so he thinks";
#  after the war the pulse comes back heavy and metallic (the press), then thins to a lone oud for the watchman.
#  effects: whooshes on cuts, money riffles, bath water, shutter clicks, a rubber stamp, a drawer, running heels, a door,
#  the press, falling paper.
#  mix: voice -14 LUFS; music + effects ducked by the voice (sidechain 0.04 / 3:1 / 30 ms / 500 ms), bed ~11-12 LU under;
#  limiter; loudnorm -14 LUFS, TP -1.2 -> film/public/mix.wav (stems kept in audio/).
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'film/voice/cues.json')))
DUR = C['duration']; A = C['anchors']; CUT = C['cuts']; SOFT = set(C.get('soft', []))
N = int((DUR + 0.5) * SR)
rng = np.random.default_rng(1943)
BT = 60 / 100; T0 = 0.05
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
def noise(d): return rng.standard_normal(max(1, int(d * SR)))
def env(L, a, r):
    e = np.ones(L); Aa = min(L, max(1, int(a * SR))); R = min(L, max(1, int(r * SR))); e[:Aa] = np.linspace(0, 1, Aa); e[L - R:] *= np.linspace(1, 0, R); return e
def saw(f, t): ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR; return 2 * (ph % 1) - 1
def norm(y, peak_db): return y / (np.abs(y).max() + 1e-9) * 10 ** (peak_db / 20)
MUS = np.zeros(N); FX = np.zeros(N)
def put(bus, t0, x, g=1.0):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0: return
    a = max(0, i); j = min(N, i + len(x)); bus[a:j] += x[a - i:j - i] * g

# ---------------------------------------------------------------- instruments
def doum(g=1.0):
    t = tt(0.45); f = 62 + 60 * np.exp(-t * 30); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + lp(noise(0.45), 500) * np.exp(-t * 60) * 0.2) * 0.6 * g
def tek(g=1.0):
    t = tt(0.12); return (bp(noise(0.12), 1800, 7000) * np.exp(-t * 70) * 0.5 + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 90) * 0.3) * 0.5 * g
def clank(g=1.0):   # the press: a metallic hit
    t = tt(0.6); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((310, 9), (537, 12), (811, 15), (1290, 20)))
    return (x * 0.25 + bp(noise(0.6), 500, 4000) * np.exp(-t * 40) * 0.4) * 0.6 * g
def oud(m, d=0.7, g=1.0):   # Karplus-Strong pluck, darkened
    f = hz(m); L = int(SR / f); buf = rng.uniform(-1, 1, L); n = int(d * SR); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % L]; buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.996
    return lp(y, 2600) * env(n, 0.002, 0.08) * 0.35 * g
def cello(m, d, g=1.0):
    t = tt(d); f = hz(m) * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * t)); x = saw(f, t) * 0.7 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    return lp(x, 700) * env(len(t), 0.4, min(0.8, d / 2)) * 0.16 * g
def reed(m, d, g=1.0):   # a clarinet-ish line: odd harmonics, vibrato in after the attack
    t = tt(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.15) / 0.3, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.33 * np.sin(3 * ph) + 0.14 * np.sin(5 * ph) + 0.06 * np.sin(7 * ph)
    return lp(x, 3000) * env(len(t), 0.05, min(0.25, d / 2)) * 0.12 * g
def boom(g=1.0):
    t = tt(2.0); return (np.sin(2 * np.pi * np.cumsum(40 + 45 * np.exp(-t * 7)) / SR) * np.exp(-t * 2.2) + lp(noise(2.0), 350) * np.exp(-t * 9) * 0.5) * 0.8 * g
def hit(g=1.0):   # orchestral-ish stab: low boom + bright noise burst + an E minor-ish cluster
    t = tt(1.2); cl = sum(saw(hz(m), t) for m in (40, 52, 55, 59)) / 4
    return boom(0.7 * g)[:len(t)] * 1.0 + lp(cl, 1800) * np.exp(-t * 3.5) * 0.25 * g + hp(noise(1.2), 2000) * np.exp(-t * 25) * 0.15 * g
def rewind(d=0.9):
    t = tt(d); f = 2400 * (1 - 0.8 * t / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 + bp(noise(d), 1200, 6000) * 0.25
    return x * env(len(t), 0.02, 0.1) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)) * 0.7
def riser(d, g=1.0):
    t = tt(d); return bp(noise(d), 600, 5000) * (t / d) ** 2 * 0.25 * g

# ---------------------------------------------------------------- the score
E2, E3, F3, Gs3, A3, B3, C4, D4, E4 = 40, 52, 53, 56, 57, 59, 60, 62, 64
RIFF = [E3, F3, Gs3, F3, E3, Gs3, A3, Gs3]            # one bar of 8ths: the hijaz turn
RIFF2 = [A3, B3, C4, B3, A3, Gs3, F3, E3]
silent0, silent1 = A['or'] - 0.05, A['after'] - 0.1     # the drop on "Or so he thinks"
dark0 = A['after'] - 0.1
watch0 = CUT[16]                                        # S17: the watchman
end_t = A['fakes']
beat = T0; k = 0
while beat < DUR + 0.3:
    bar_pos = k % 8                                      # 8 eighths per bar (4/4 at 100 bpm)
    t = beat
    quiet = silent0 <= t < silent1
    dark = t >= dark0 and t < watch0
    lone = t >= watch0
    if not quiet and t < end_t + 0.05:
        # the frame drum: maqsum (D T . T D . T .) in eighths
        if not lone:
            if bar_pos in (0, 4): put(MUS, t, doum(1.1 if dark else 0.9))
            if bar_pos in (1, 3, 6): put(MUS, t, tek(0.8 if t > A['back'] else 0.5))
            if dark and bar_pos in (0, 4): put(MUS, t, clank(0.5))
        # the oud ostinato from the rewind on (before it, just drum + drone: the flash-forward)
        if t >= A['back'] - 0.2:
            r = RIFF2 if (k // 16) % 2 and not dark else RIFF
            m = r[bar_pos] - (12 if dark else 0)
            put(MUS, t, oud(m, 0.6, 0.9 if not lone else 0.7))
    beat += BT / 2; k += 1
# the low drone, by section
for a, b, m in ((0, A['back'], E2), (A['back'], A['but'], E2), (A['but'], A['or'], E2 + 1), (dark0, watch0, E2 - 2), (watch0, DUR, E2)):
    if b - a > 0.3: put(MUS, a, cello(m, b - a + 0.6, 1.0))
# the reed line over the scheme: a rising hijaz phrase while he photographs and sells, a falling one in Berlin
def phrase(t0, notes, step=BT):
    for i, m in enumerate(notes): put(MUS, t0 + i * step, reed(m, step * 1.1, 1.0))
phrase(A['night'], [E4, F3 + 12, Gs3 + 12, A3 + 12, B3 + 12, A3 + 12], BT)
phrase(A['berlin'], [B3 + 12, A3 + 12, Gs3 + 12, F3 + 12, E4], BT)
phrase(watch0 + 0.2, [E4, D4, C4, B3, Gs3, A3, E3 + 12], BT * 1.2)
# stingers
put(MUS, CUT[2] - 0.75, rewind(0.9))
for key, g in (('catch', 1.0), ('trap', 1.0), ('overlord', 0.9), ('truth', 1.1), ('fakes', 1.2)):
    put(MUS, A[key] - 0.02, hit(g))
put(MUS, A['secretary'] - 1.2, riser(1.2, 0.8))
put(MUS, A['after'] - 1.0, riser(0.9, 0.6))

# ---------------------------------------------------------------- effects
def whoosh(d=0.3):
    n = int(d * SR); x = np.linspace(0, 1, n); y = bp(noise(d), 300, 900) * (1 - x) + bp(noise(d), 900, 3200) * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -26)
for i, c in enumerate(CUT[1:], 2):
    if i not in (3, 15) and i not in SOFT: put(FX, c - 0.26, whoosh())   # v2: no whoosh where the take runs on without a cut
def riffle(d=0.5, g=1.0):   # notes flicked: a fast train of paper ticks
    y = np.zeros(int(d * SR))
    for j in range(int(d * 40)):
        tk = bp(noise(0.012), 2500, 8000) * np.exp(-tt(0.012) * 300); s = int(j / 40 * SR); y[s:s + len(tk)] += tk * (0.5 + 0.5 * rng.random())
    return norm(y, -22) * g
def shutter():
    t = tt(0.09); a = bp(noise(0.03), 1500, 6000) * np.exp(-tt(0.03) * 200); b = bp(noise(0.05), 800, 4000) * np.exp(-tt(0.05) * 120)
    y = np.zeros(len(t)); y[:len(a)] += a; y[int(0.04 * SR):int(0.04 * SR) + len(b)] += b * 0.8; return norm(y, -18)
def thud(lo=60, g=0.0):
    t = tt(0.35); return norm(np.sin(2 * np.pi * np.cumsum(lo + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 14) + lp(noise(0.35), 1200) * np.exp(-t * 50), -12 + g)
def water(d, lvl=-26):
    return norm(bp(noise(d), 400, 6000) * (0.7 + 0.3 * np.abs(bp(noise(d), 3, 12)) * 4), lvl) * env(int(d * SR), 0.2, 0.3)
def steps(t0, t1, per, lvl=-20):
    t = t0
    while t < t1:
        s = tt(0.07); put(FX, t, norm(bp(noise(0.07), 1500, 6000) * np.exp(-s * 80) + np.sin(2 * np.pi * 1100 * s) * np.exp(-s * 120) * 0.3, lvl)); t += per
def creak(d=0.6):
    t = tt(d); f = 280 + 90 * np.sin(2 * np.pi * 1.3 * t); x = saw(f, t) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)); return norm(bp(x, 300, 2500), -24) * env(len(t), 0.05, 0.1)
def flutter(d):
    return norm(bp(noise(d), 1500, 7000) * np.abs(np.sin(2 * np.pi * 9 * tt(d))), -26) * env(int(d * SR), 0.05, 0.2)
put(FX, 0.2, riffle(0.6)); put(FX, A['fortune'] - 0.1, riffle(0.5))
put(FX, CUT[4], water(CUT[5] - CUT[4] + 0.2))
put(FX, A['presses'], thud(220, -10))
for j in range(5): put(FX, A['photographs'] + j * 0.55, shutter())
put(FX, A['stacks'], riffle(0.7)); put(FX, A['stacks'] + 0.25, thud(90, -6))
put(FX, A['trap'], thud(70, 0))
put(FX, A['ignores'] - 0.1, thud(120, -6)); put(FX, A['ignores'] - 0.35, norm(bp(noise(0.3), 300, 2000), -28))
steps(CUT[11] + 0.05, CUT[12] - 0.1, 0.27)
put(FX, A['quits'] + 0.1, creak()); put(FX, A['vanishes'] + 0.6, thud(80, -4))
put(FX, A['rich'] - 0.05, riffle(0.8))
put(FX, CUT[17] + 0.05, flutter(1.6))
put(FX, A['star'], norm(bp(noise(0.25), 2000, 7000) * np.exp(-tt(0.25) * 20), -26))

# ---------------------------------------------------------------- write and mix
def wr(path, y):
    y = np.clip(y, -1, 1); w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
mus = os.path.join(ROOT, 'audio/score_v1.wav'); fx = os.path.join(ROOT, 'audio/sfx_v1.wav')
wr(mus, norm(MUS, -3)); wr(fx, norm(FX, -3))
voice = os.path.join(ROOT, 'voice/voice_tight_lead1s.wav'); out = os.path.join(ROOT, 'film/public/mix.wav')   # v2: 1 s of silence before the first word
os.makedirs(os.path.dirname(out), exist_ok=True)
MUSG = float(os.environ.get('MUSG', '-15')); FXG = float(os.environ.get('FXG', '-13'))
fc = (f"[0:a]aresample=48000,apad=whole_dur={DUR + 0.2:.3f},loudnorm=I=-14:TP=-2:LRA=7,asplit=2[v][sc];"
      f"[1:a]volume={MUSG}dB[m];[2:a]volume={FXG}dB[f];[m][f]amix=inputs=2:normalize=0[bed];"
      f"[bed][sc]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', mus, '-i', fx, '-filter_complex', fc, '-map', '[o]', '-ac', '2', '-t', f'{DUR:.3f}', out], check=True)
print('mix', out)
