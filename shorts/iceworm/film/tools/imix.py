# python3 tools/imix.py -> public/mix.wav (and voice/stems/sfx.wav): the Iceworm soundtrack.
# Voice (voice/voice_tight.wav) + the approved score (../audio/score_v1.wav) + synthesised effects timed from voice/cues.json
# (run `node tools/dump_cues.mjs` first). Chain, as approved on the preview mix: voice loudnorm -14; score and effects +4 dB,
# ducked by the voice (sidechaincompress 0.04 / 3:1 / 30 ms / 500 ms); amix; limiter 0.89; loudnorm -14 LUFS, TP -1.2.
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
C = json.load(open(os.path.join(ROOT, 'voice/cues.json')))
DUR = C['duration']; N = int(DUR * SR); cuts = C['cuts']; A = C['anchors']
rng = np.random.default_rng(1761)
os.makedirs(os.path.join(ROOT, 'voice/stems'), exist_ok=True)

def bp(y, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), y)
def lp(y, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), y)
def hp(y, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), y)
def db(x): return 10 ** (x / 20)
def noise(d): return rng.standard_normal(int(d * SR))
def norm(y, peak_db): return y / (np.abs(y).max() + 1e-9) * db(peak_db)
bus = np.zeros(N)
def put(y, t, g=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(y)); a = max(0, i)
    bus[a:j] += y[a - i:j - i] * db(g)
def fade(y, a=0.05, b=0.2):
    n = len(y); e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] = np.linspace(1, 0, ib)
    return y * e

# shot n (1-based) runs from cuts[n-1] to cuts[n] (or the end)
def S(n): return cuts[n - 1]
def E(n): return cuts[n] if n < len(cuts) else DUR

# a soft air whoosh into every cut: band-passed noise swelling over 0.35 s
def whoosh(d=0.38):
    n = int(d * SR); x = np.linspace(0, 1, n)
    y = bp(noise(d), 300, 900) * (1 - x) + bp(noise(d), 900, 3200) * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -24)
for c in cuts[1:]: put(whoosh(), c - 0.34)

# beds -----------------------------------------------------------------
def wind(d, lvl=-26, gust=0.4, hi=False):
    m = np.linspace(0, d, int(d * SR))
    y = lp(noise(d), 420) * (1 - gust + gust * np.sin(m * 0.9 + 1.3) ** 2) * 3 + (hp(noise(d), 1800) * 0.25 * (0.5 + 0.5 * np.sin(m * 2.3)) if hi else 0)
    return fade(norm(y, lvl), 0.04, 0.08)
def hum(d, f=60, lvl=-30, buzz=0.2):   # generators and lights: a mains hum with a little buzz and room air
    t = np.linspace(0, d, int(d * SR))
    y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.2 for k in (1, 2, 3, 4, 6)) + buzz * bp(noise(d), 120, 600) + 0.15 * lp(noise(d), 300)
    return fade(norm(y, lvl), 0.03, 0.06)
for n in (1, 11): put(wind(E(n) - S(n), -28, 0.3), S(n))
put(wind(E(17) - S(17), -20, 0.55, True), S(17))        # the blizzard
put(wind(E(21) - S(21), -27, 0.2, True), S(21))         # high over the ice
put(wind(E(26) - S(26), -31, 0.2), S(26))               # summer: a breath of wind
for n in (2, 3, 4, 5, 7, 10, 12, 13, 15, 16): put(hum(E(n) - S(n), 60, -33), S(n))
for n in (8, 19): put(hum(E(n) - S(n), 60, -38, 0.05), S(n))
for n in (9, 14): put(hum(E(n) - S(n), 50, -33, 0.5), S(n))
# the reactor: a deep pump drone (S6), and in S18 the drone dying away under the crane's motor whine
def drone(d, lvl=-24, die=False):
    t = np.linspace(0, d, int(d * SR)); env = np.exp(-t * 1.1) if die else 1
    y = (np.sin(2 * np.pi * 41 * t) + 0.6 * np.sin(2 * np.pi * 82 * t) + 0.3 * np.sin(2 * np.pi * 123 * t)) * (1 + 0.1 * np.sin(2 * np.pi * 3 * t)) + 0.4 * lp(noise(d), 250)
    return fade(norm(y * env, lvl), 0.03, 0.1)
put(drone(E(6) - S(6)), S(6)); put(drone(E(18) - S(18), -26, True), S(18))
def whine(d):
    t = np.linspace(0, d, int(d * SR)); f = 180 + 60 * np.clip(t / 0.6, 0, 1)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 3) / SR) + 0.3 * bp(noise(d), 400, 2000)
    return fade(norm(y, -32), 0.2, 0.3)
put(whine(E(18) - S(18) - 0.1), S(18) + 0.1)
# the jet (S23): a far turbine roar and whistle
def jet(d):
    t = np.linspace(0, d, int(d * SR))
    y = lp(noise(d), 600) * 2 + 0.25 * np.sin(2 * np.pi * 2300 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) + hp(noise(d), 4000) * 0.2
    return fade(norm(y, -24), 0.15, 0.15)
put(jet(E(23) - S(23)), S(23))

# events ---------------------------------------------------------------
def crack(big=1.0):   # ice cracking: a sharp splintering snap with a low boom behind it
    d = 1.2; t = np.linspace(0, d, int(d * SR))
    snap = hp(noise(d), 1500) * np.exp(-t * 26) * (1 + np.sign(np.sin(2 * np.pi * 31 * t)))
    tw = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((1900, 18), (3100, 25), (720, 9))) * 0.25   # the ringing "ping" ice makes
    boom = np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 10)) * t) * np.exp(-t * 3.2) * big
    return norm(snap * 0.6 + tw + boom, -12 - 4 * (1 - big))
def groan(d=1.6, f0=70, lvl=-24):   # ice moving: a slow grinding groan
    t = np.linspace(0, d, int(d * SR)); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.6 * t))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (1 + 0.6 * bp(noise(d), 30, 90) * 4)
    return fade(norm(bp(y, 60, 900) * np.sin(np.pi * t / d) ** 1.5, lvl), 0.05, 0.1)
put(crack(1.0), A['eating'] + 0.02)                      # S2: the crack runs up the wall
put(groan(1.2, 80, -27), A['ceiling'] - 0.1); put(groan(1.0, 95, -26), A['lower'] - 0.05)   # S12
put(groan(0.9, 120, -27), S(13) + 0.25)                  # S13: the warped door frame
def ping(f=900, d=0.9):   # steel under stress
    t = np.linspace(0, d, int(d * SR)); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in (1, 2.4, 3.9))
put(norm(ping(640), -22), A['bend'] + 0.05); put(norm(ping(820), -26), A['bend'] + 0.55); put(groan(1.4, 60, -25), A['rails'])
def rasp(d=0.9, strokes=4):   # the ice saw: rough strokes
    t = np.linspace(0, d, int(d * SR)); env = np.abs(np.sin(np.pi * strokes * t / d)) ** 0.7
    return fade(norm(bp(noise(d), 1200, 6000) * env * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t))), -24), 0.02, 0.05)
put(rasp(), A['cut1'] + 0.05); put(rasp(0.8, 3), A['cut2'] + 0.05)
def paper(d=0.3):
    t = np.linspace(0, d, int(d * SR)); return fade(norm(bp(noise(d), 2000, 8000) * np.exp(-((t - 0.1) / 0.08) ** 2), -28), 0.005, 0.05)
put(paper(), S(8) + 0.15)
def thump(f=90, lvl=-16):
    d = 0.4; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
put(thump(120, -18), S(19) + 0.35)                       # the stamp
put(thump(70, -14) + 0, A['secret2'] + 0.23)             # the drawer slams
put(norm(ping(1600, 0.5), -30), A['secret2'] + 0.26)    # its latch
put(wind(1.0, -30, 0.0, True), A['flowing'] - 0.2)
# S22: the squeeze, a long grinding groan building to the crunch on "shut"
put(groan(A['shut'] - A['weight'] + 0.2, 45, -22), A['weight'])
put(crack(0.8), A['shut'] + 0.1)
# S25: drips in the dark tunnel
def drip(f):
    d = 0.25; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * (f + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 22), -27)
for i, dt in enumerate([0.4, 1.3, 2.1, 2.9]): put(drip(1300 + 220 * (i % 3)), S(25) + dt)
# S26: the melt stream trickling into the crack
def trickle(d):
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 800, 5000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 1.3 * t))))
    return fade(norm(y, -30), 0.1, 0.3)
put(trickle(E(26) - S(26)), S(26))

def w(p, y):
    d = (np.clip(np.repeat(y[:, None], 2, 1), -1, 1) * 32767).astype(np.int16)
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
sfx = os.path.join(ROOT, 'voice/stems/sfx.wav'); w(sfx, bus)
voice = os.path.join(ROOT, '../voice/voice_tight_lead1s.wav'); score = os.path.join(ROOT, '../audio/score_v1_lead1s.wav')
out = os.path.join(ROOT, 'public/mix.wav')
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=7,apad=whole_dur={DUR + 3:.3f},asplit=2[v][key];"
      f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume=4dB,apad=whole_dur={DUR + 3:.3f}[m];[2:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={DUR + 3:.3f}[x];"
      f"[m][x]amix=inputs=2:normalize=0[bed];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500:knee=4[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,atrim=0:{DUR:.3f},aresample={SR}[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', score, '-i', sfx, '-filter_complex', fc, '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_s16le', out], check=True)
r = subprocess.run(['ffmpeg', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))
