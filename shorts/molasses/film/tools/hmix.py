# python3 tools/hmix.py -> public/mix.wav (and voice/stems/sfx.wav): the Harrison soundtrack.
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

# a soft air whoosh into every cut: band-passed noise swelling over 0.35 s, the band rising with it
def whoosh(d=0.38):
    n = int(d * SR); x = np.linspace(0, 1, n)
    lo, hi = bp(noise(d), 300, 900), bp(noise(d), 900, 3200)
    y = lo * (1 - x) + hi * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -24)
for c in cuts[1:]: put(whoosh(), c - 0.34)

# storm: rain hiss and a wind roar on deck (S1, S5); muffled through the hull in the cabin (S4)
def storm(d, inside=False):
    m = np.linspace(0, d, int(d * SR))
    rain = hp(noise(d), 2500) * 0.5
    drops = np.zeros(len(m)); idx = rng.integers(0, len(m), int(d * 140)); drops[idx] = rng.uniform(0.3, 1, len(idx)); drops = bp(drops, 2000, 7000)
    wind = lp(noise(d), 380) * (0.6 + 0.4 * np.sin(m * 1.7 + 0.4)) * 3
    y = rain + drops * 2 + wind
    if inside: y = lp(y, 500) * 2.2
    return fade(norm(y, -22 if not inside else -30), 0.02, 0.06)
put(storm(cuts[1]), 0.0)
put(storm(cuts[4] - cuts[3], True), cuts[3])
put(storm(cuts[5] - cuts[4]), cuts[4])
# the strike (S5, "rocks"): a deep thump, splintering wood, the sea bursting over the bow
def crash():
    d = 1.4; t = np.linspace(0, d, int(d * SR))
    thump = np.sin(2 * np.pi * (48 + 30 * np.exp(-t * 9)) * t) * np.exp(-t * 4.5)
    crack = bp(noise(d), 600, 4000) * np.exp(-t * 7) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 23 * t)))
    burst = lp(noise(d), 1800) * np.exp(-((t - 0.25) / 0.35) ** 2) * 0.8
    return norm(thump * 1.4 + crack * 0.5 + burst, -12)
put(crash(), A['rocks'] + 0.06 - 0.01)
# the cabin creaks (S4, S15, S16): a slow wooden groan
def creak(d=0.9, f0=110):
    t = np.linspace(0, d, int(d * SR)); f = f0 * (1 + 0.15 * np.sin(2 * np.pi * 1.3 * t))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (1 + 0.5 * np.sin(2 * np.pi * 37 * t))
    return fade(norm(bp(y, 300, 1400) * np.sin(np.pi * t / d) ** 2, -30), 0.05, 0.1)
put(creak(), cuts[3] + 1.1); put(creak(0.8, 95), cuts[14] + 0.4); put(creak(0.7, 125), cuts[15] + 0.6)
# guineas (S6, "fortune"): a few bright clinks into the chest
def clink(f):
    d = 0.35; t = np.linspace(0, d, int(d * SR))
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (18 + 6 * k)) / k for k in (1, 2.76, 5.4))
for i, dt in enumerate([0.0, 0.11, 0.19, 0.33, 0.41]): put(norm(clink(2900 + 370 * i), -26), A['fortune'] - 0.05 + dt)
# open sea under the moon (S14) and at dawn (S25, S26): a slow swell on the hull
def swell(d):
    t = np.linspace(0, d, int(d * SR))
    y = lp(noise(d), 700) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.35 * t) ** 2) + hp(noise(d), 3000) * 0.08
    return fade(norm(y, -28), 0.08, 0.12)
put(swell(cuts[14] - cuts[13]), cuts[13]); put(swell(cuts[26] - cuts[24]), cuts[24])
# the watch on the bench, last line: two soft ticks under "watch"
def tick():
    d = 0.06; t = np.linspace(0, d, int(d * SR))
    return bp(noise(d), 2500, 6000) * np.exp(-t * 120) + np.sin(2 * np.pi * 3400 * t) * np.exp(-t * 90) * 0.4
for k in range(3): put(norm(tick(), -26), A['watch2'] + 0.25 + k * 0.5)

def w(p, y):
    d = (np.clip(np.repeat(y[:, None], 2, 1), -1, 1) * 32767).astype(np.int16)
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
sfx = os.path.join(ROOT, 'voice/stems/sfx.wav'); w(sfx, bus)
voice = os.path.join(ROOT, '../voice/voice_tight.wav'); score = os.path.join(ROOT, '../audio/score_v1.wav')
out = os.path.join(ROOT, 'public/mix.wav')
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=7,apad=whole_dur={DUR + 3:.3f},asplit=2[v][key];"
      f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume=4dB,apad=whole_dur={DUR + 3:.3f}[m];[2:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={DUR + 3:.3f}[x];"
      f"[m][x]amix=inputs=2:normalize=0[bed];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500:knee=4[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,atrim=0:{DUR:.3f},aresample={SR}[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', score, '-i', sfx, '-filter_complex', fc, '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_s16le', out], check=True)
r = subprocess.run(['ffmpeg', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))
