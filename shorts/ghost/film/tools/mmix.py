# python3 tools/imix.py -> public/mix.wav (and voice/stems/sfx.wav): the molasses-flood soundtrack.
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
rng = np.random.default_rng(1919)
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
def room(d, lvl=-38):   # an indoor room tone: low air and a faint radiator tick
    t = np.linspace(0, d, int(d * SR)); y = lp(noise(d), 260) * 2 + 0.05 * bp(noise(d), 2000, 5000)
    return fade(norm(y, lvl), 0.03, 0.06)
def city(d, lvl=-32):   # a far street: murmur, a cart, a far tram bell
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 180, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t)) + 0.4 * lp(noise(d), 120)
    return fade(norm(y, lvl), 0.05, 0.1)
def lap(d, lvl=-32):    # harbour water lapping the pier
    t = np.linspace(0, d, int(d * SR)); y = bp(noise(d), 300, 1600) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t) ** 4)
    return fade(norm(y, lvl), 0.05, 0.1)
for n in (3, 4, 5, 6, 7, 8, 10, 11, 12): put(wind(E(n) - S(n), -30, 0.3, True), S(n))
for n in (9, 16): put(lap(E(n) - S(n)), S(n)); put(wind(E(n) - S(n), -33, 0.2), S(n))
put(wind(E(13) - S(13), -33, 0.5, True), S(13))
for n in (14, 15): put(room(E(n) - S(n)), S(n))
for n in (17, 18): put(city(E(n) - S(n)), S(n))
put(room(E(24) - S(24), -40), S(24)); put(wind(E(25) - S(25), -28, 0.3, True), S(25)); put(wind(E(26) - S(26), -32, 0.2), S(26))
put(wind(E(27) - S(27), -31, 0.4), S(27))
for n in (28, 29): put(room(E(n) - S(n), -37), S(n))
put(city(E(30) - S(30), -36), S(30)); put(wind(E(30) - S(30), -34, 0.2), S(30))

# events ---------------------------------------------------------------
def rumble(d, lvl=-16, rise=0.3):   # the wave: a deep rolling roar with a sticky slosh on top
    t = np.linspace(0, d, int(d * SR)); env = np.clip(t / rise, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    y = lp(noise(d), 140) * 3 + bp(noise(d), 200, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t) ** 2) + 0.4 * np.sin(2 * np.pi * 38 * t)
    return norm(y * env, lvl)
def gloop(f=180, lvl=-24):   # a thick bubble pop: a falling sine with a soft click
    d = 0.3; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 2.5 * np.exp(-t * 30))) / SR) * np.exp(-t * 14), lvl)
def drip(f, lvl=-28):
    d = 0.25; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * (f + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 22), lvl)
def ping(f=900, d=0.9):   # steel under stress
    t = np.linspace(0, d, int(d * SR)); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in (1, 2.4, 3.9))
def groan(d=1.6, f0=70, lvl=-24):   # steel straining: a slow grinding groan
    t = np.linspace(0, d, int(d * SR)); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.6 * t))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (1 + 0.6 * bp(noise(d), 30, 90) * 4)
    return fade(norm(bp(y, 60, 900) * np.sin(np.pi * t / d) ** 1.5, lvl), 0.05, 0.1)
def pop(lvl=-14):   # a rivet shearing: a sharp crack with a metal ring, like a gunshot down the street
    d = 0.6; t = np.linspace(0, d, int(d * SR))
    y = hp(noise(d), 900) * np.exp(-t * 60) * 1.4 + 0.3 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 14) for f in (2300, 3700)) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25)
    return norm(y, lvl)
def thump(f=90, lvl=-16):
    d = 0.4; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
def crackle(d, lvl=-30):   # syrup stiffening in the cold: fine ticks
    y = np.zeros(int(d * SR)); k = rng.integers(0, len(y) - 200, int(d * 40))
    for i in k: y[i:i + 120] += hp(noise(120 / SR), 2500) * np.exp(-np.arange(120) / 25) * rng.uniform(0.3, 1)
    return fade(norm(y, lvl), 0.2, 0.2)
def steps(d, per=0.133, lvl=-26):   # running feet on setts
    y = np.zeros(int(d * SR))
    for i in range(int(d / per)): s = int(i * per * SR); y[s:s + 2400] += (bp(noise(0.05), 200, 2500) * np.exp(-np.arange(2400) / 300))[:len(y) - s]
    return norm(y, lvl)
# S1-S2: the wave rolling, then slowing and stiffening round the boot
put(rumble(E(1) - S(1), -17), S(1)); put(rumble(E(2) - S(2), -24, 0.05)[: int((E(2) - S(2)) * SR)] * np.linspace(1, 0.2, int((E(2) - S(2)) * SR)), S(2))
put(crackle(E(2) - A['cold'], -28), A['cold']); put(gloop(140, -24), A['glue'] + 0.05)
# S6: the boss pats the steel twice
for a in (A['company'] + 0.12, A['safe'] + 0.05): put(norm(ping(420, 0.4) + 0.5 * thump(110, -6), -24), a)
# S7, S8, S10: drips
for i, dt in enumerate([0.3, 1.2, 2.1]): put(drip(1100 + 200 * i), S(7) + dt)
for i, dt in enumerate([0.2, 0.7, 1.1, 1.5]): put(drip(900 + 150 * (i % 3), -26), S(10) + dt)
# S9: the tank groans as the pipe fills it
put(groan(1.6, 55, -22), A['groans'] - 0.1); put(norm(ping(300, 1.2), -28), A['filled'])
# S11-S12: rollers on steel
def roll(d):
    t = np.linspace(0, d, int(d * SR)); return fade(norm(bp(noise(d), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.1 * t) ** 2), -32), 0.1, 0.2)
put(roll(E(12) - S(11)), S(11))
# S13: a knuckle knock on the steel, then the ear to it, a far groan inside
put(norm(thump(160, -8) + ping(500, 0.4), -24), A['checks'] - 0.1); put(groan(1.1, 48, -30), A['night'])
# S16: the pump and the pipe gurgling
for i in range(6): put(gloop(110 + 25 * (i % 3), -28), S(16) + 0.2 + 0.35 * i)
# S17: an icicle drips as it melts
for i, dt in enumerate([0.3, 0.9, 1.4]): put(drip(1500 + 180 * i, -27), S(17) + dt)
# S18: the rivets go like gunshots, five of them
for dt in (0.0, 0.35, 0.62, 1.0, 1.25): put(pop(-15), A['rivets'] + dt)
# S19: the tank splits: a long tearing shriek of steel, a boom, the rush of syrup
put(groan(1.2, 140, -18), A['splits'] - 0.2); put(pop(-10), A['splits']); put(thump(50, -10), A['splits'] + 0.05)
put(rumble(E(22) - A['open'], -15, 0.6), A['open'])
# S21: running feet
put(steps(E(21) - S(21)), S(21))
# S22: the El bending: steel pings and a deep groan
put(norm(ping(520, 1.4), -18), A['bending'] + 0.05); put(groan(1.4, 45, -20), A['bending'] + 0.1); put(norm(ping(780, 0.9), -24), A['railway'])
# S23: the warm flow, a smooth sticky rush
def flow(d, lvl=-26):
    t = np.linspace(0, d, int(d * SR)); return fade(norm(lp(noise(d), 500) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.8 * t)), lvl), 0.2, 0.3)
put(flow(E(23) - S(23)), S(23)); [put(gloop(160 + 30 * i, -27), S(23) + 0.6 + 0.8 * i) for i in range(3)]
# S24: the spoon in the jar: one stiff tap on the glass
put(norm(ping(2400, 0.5), -28), A['solid'] + 0.05)
# S25-S26: the wave stiffening: crackle; the wheel stuck, a creak
put(crackle(E(26) - A['cools'], -27), A['cools']); put(groan(0.9, 200, -30), A['sets'] + 0.1)
# S27: a lantern creak, a far bell
put(norm(ping(660, 2.0), -34), S(27) + 0.4)
# S29: the gavel on the photo
put(thump(150, -12), A['tank3'] + 0.02); put(norm(ping(1200, 0.25), -30), A['tank3'] + 0.03)
# S30: summer birds
def chirp(f):
    d = 0.18; t = np.linspace(0, d, int(d * SR)); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(2 * np.pi * 18 * t))) / SR) * np.sin(np.pi * t / d), -34)
for i, dt in enumerate([0.5, 0.75, 1.9, 2.1, 3.2]): put(chirp(3200 + 400 * (i % 2)), S(30) + dt)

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
