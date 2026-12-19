# python3 tools/mmix.py -> public/mix.wav (and voice/stems/sfx.wav): The Dead Spy soundtrack.
# Voice (../voice/voice_tight.wav) + the approved spy-thriller score (../audio/score_v1.wav) + synthesised effects timed from
# voice/cues.json (run `node tools/dump_cues.mjs` first). Chain as on the approved preview: voice loudnorm -14; score and effects
# +4 dB, ducked by the voice (sidechaincompress 0.04 / 3:1 / 30 ms / 500 ms); amix; limiter 0.89; loudnorm -14 LUFS, TP -1.2.
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
C = json.load(open(os.path.join(ROOT, 'voice/cues.json')))
DUR = C['duration']; N = int(DUR * SR); cuts = C['cuts']; A = C['anchors']
rng = np.random.default_rng(1943)
os.makedirs(os.path.join(ROOT, 'voice/stems'), exist_ok=True)

def bp(y, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), y)
def lp(y, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), y)
def hp(y, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), y)
def db(x): return 10 ** (x / 20)
def noise(d): return rng.standard_normal(int(d * SR))
def norm(y, peak_db): return y / (np.abs(y).max() + 1e-9) * db(peak_db)
def tt(d): return np.linspace(0, d, int(d * SR), endpoint=False)
bus = np.zeros(N)
def put(y, t, g=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(y)); a = max(0, i)
    bus[a:j] += y[a - i:j - i] * db(g)
def fade(y, a=0.05, b=0.2):
    n = len(y); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] = np.minimum(e[-ib:], np.linspace(1, 0, ib))
    return y * e
def add(*ys):
    n = max(len(y) for y in ys); o = np.zeros(n)
    for y in ys: o[:len(y)] += y
    return o
def S(n): return cuts[n - 1]
def E(n): return cuts[n] if n < len(cuts) else DUR

# a soft air whoosh into every cut
def whoosh(d=0.38):
    x = np.linspace(0, 1, int(d * SR)); y = bp(noise(d), 300, 900) * (1 - x) + bp(noise(d), 900, 3200) * x
    return norm(y * (x ** 2.2) * (1 - x ** 12), -25)
for c in cuts[1:]: put(whoosh(), c - 0.34)

# ------------------------------------------------------------------ beds, one per place
def room(d, lvl=-40):
    return fade(norm(lp(noise(d), 260) * 2 + 0.05 * bp(noise(d), 2000, 5000), lvl), 0.03, 0.06)
def sea(d, lvl=-32, surf=0.0, seed=0):   # open water: a low wash with slow swells; surf adds breaking hiss
    t = tt(d); sw = 0.55 + 0.45 * np.sin(2 * np.pi * 0.14 * t + seed) ** 2
    y = lp(noise(d), 500) * 1.4 * sw + bp(noise(d), 700, 2600) * 0.35 * sw ** 3
    if surf: y += hp(noise(d), 1500) * surf * np.clip(np.sin(2 * np.pi * 0.16 * t + seed + 0.5), 0, 1) ** 4
    return fade(norm(y, lvl), 0.05, 0.1)
def lap(d, lvl=-34, seed=1):   # water lapping on a hull or a quay
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * 2.2)):
        s = int(r.uniform(0, max(0.01, d - 0.4)) * SR); k = bp(noise(0.35), 250, 1400) * np.exp(-tt(0.35) * 9); y[s:s + len(k)] += k[:len(y) - s]
    return fade(norm(y, lvl), 0.05, 0.1)
def gull(lvl=-32, f0=1500):
    d = 0.42; t = tt(d); f = f0 * (1 + 0.35 * np.sin(np.pi * t / d)) * (1 - 0.2 * t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(bp(y, 900, 5000) * np.sin(np.pi * t / d) ** 0.7, lvl)
def gulls(d, n, seed=0, lvl=-34):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(n):
        c = gull(lvl - r.uniform(0, 6), r.uniform(1200, 1900)); s = int(r.uniform(0, max(0.01, d - 0.5)) * SR); y[s:s + len(c)] += c[:len(y) - s]
    return y
def rain(d, lvl=-30):
    t = tt(d); y = hp(noise(d), 1800) * 0.7 + bp(noise(d), 300, 1200) * 0.3
    r = np.random.default_rng(5)
    for i in range(int(d * 40)):
        s = int(r.uniform(0, d - 0.02) * SR); y[s:s + 240] += hp(noise(0.005), 2500) * r.uniform(0.6, 2.2)
    return fade(norm(y, lvl), 0.08, 0.1)
def wind(d, lvl=-36):
    t = tt(d); return fade(norm(bp(noise(d), 120, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + 1) ** 2), lvl), 0.05, 0.1)
def chirp(f, lvl=-34):
    d = 0.16; t = tt(d); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(2 * np.pi * 20 * t))) / SR) * np.sin(np.pi * t / d), lvl)
def birds(d, seed=0, rate=1.6):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for i in range(int(d * rate)):
        c = chirp(r.uniform(2800, 4200)); s = int(r.uniform(0, max(0.01, d - 0.2)) * SR); y[s:s + len(c)] += c[:len(y) - s]
    return y
def clock(d, lvl=-36, per=0.5):
    y = np.zeros(int(d * SR))
    for i in range(int(d / per)):
        s = int(i * per * SR); k = bp(noise(0.02), 2500 if i % 2 else 1900, 6000) * np.exp(-tt(0.02) * 220); y[s:s + len(k)] += k[:len(y) - s]
    return norm(y, lvl)
def hum(d, f=100, lvl=-42):
    t = tt(d); return fade(norm(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.3 * lp(noise(d), 200), lvl), 0.05, 0.1)

put(sea(E(1) - S(1), -30, 0.0, 1), S(1)); put(lap(E(1) - S(1), -32, 2), S(1)); put(gulls(E(1) - S(1), 2, 3), S(1), -4)
for n in (2, 3): put(room(E(n) - S(n), -38), S(n)); put(clock(E(n) - S(n), -38, 1.0), S(n))
for n in (4, 5, 6): put(room(E(n) - S(n), -40), S(n)); put(clock(E(n) - S(n), -42, 0.5), S(n))
put(rain(E(7) - S(7), -28), S(7)); put(hum(E(7) - S(7), 60, -46), S(7))
for n in (8, 9, 10, 11, 12, 13, 18, 19): put(room(E(n) - S(n), -40), S(n)); put(clock(E(n) - S(n), -44, 0.5), S(n))
put(sea(E(14) - S(14), -32, 0.0, 4), S(14)); put(lap(E(14) - S(14), -30, 5), S(14))
put(sea(E(15) - S(15), -36, 0.0, 6), S(15)); put(lap(E(15) - S(15), -38, 7), S(15)); put(gulls(E(15) - S(15), 1, 8), S(15), -6)
put(sea(E(16) - S(16), -30, 0.0, 9), S(16)); put(lap(E(16) - S(16), -28, 10), S(16)); put(gulls(E(16) - S(16), 2, 11), S(16), -2)
put(room(E(17) - S(17), -38), S(17)); put(wind(E(17) - S(17), -44), S(17))
put(room(E(20) - S(20), -40), S(20))
put(room(E(21) - S(21), -38), S(21)); put(clock(E(21) - S(21), -40, 0.5), S(21))
put(wind(E(22) - S(22), -34), S(22))
put(room(E(23) - S(23), -40), S(23)); put(clock(E(23) - S(23), -40, 1.0), S(23))
put(sea(E(24) - S(24), -28, 0.8, 12), S(24))
for n in (25, 26): put(wind(E(n) - S(n), -38), S(n)); put(birds(E(n) - S(n), n, 1.3), S(n), -6); put(sea(E(n) - S(n), -42, 0.4, n), S(n))

# ------------------------------------------------------------------ events
def ping(f=900, d=0.9):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in (1, 2.4, 3.9))
def thump(f=90, lvl=-16, d=0.4):
    t = tt(d); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + bp(noise(d), 400, 3000) * np.exp(-t * 40) * 0.5, lvl)
def tick(lvl=-28):
    d = 0.03; return norm(hp(noise(d), 3000) * np.exp(-tt(d) * 200), lvl)
def paper(d=0.4, lvl=-32):
    t = tt(d); y = bp(noise(d), 1800, 7000) * np.abs(bp(noise(d), 6, 30)) * 6
    return fade(norm(y, lvl), 0.02, 0.08)
def slide(d=0.5, lvl=-30, lo=200, hi=1600):
    return fade(norm(bp(noise(d), lo, hi) * np.linspace(0.5, 1, int(d * SR)), lvl), 0.03, 0.08)
def splash(d=0.9, lvl=-20):
    t = tt(d); return norm(bp(noise(d), 400, 6000) * np.exp(-t * 5) * (1 - np.exp(-t * 60)) + 0.6 * lp(noise(d), 300) * np.exp(-t * 8), lvl)
def boom(lvl=-20, f=45, d=1.6):
    t = tt(d); return norm(lp(noise(d), 160) * np.exp(-t * 3) * 2 + np.sin(2 * np.pi * f * t) * np.exp(-t * 6), lvl)
def chain(d=0.5, lvl=-28):
    y = np.zeros(int(d * SR)); r = np.random.default_rng(13)
    for i in range(10):
        s = int(r.uniform(0, d - 0.1) * SR); c = norm(ping(r.uniform(2200, 4200), 0.08), -4 - r.uniform(0, 8)); y[s:s + len(c)] += c[:len(y) - s]
    return norm(y, lvl)
# S3: the admiral splutters his tea on CORPSE; the table chuckles after "carrying"
put(splash(0.35, -28), A['CORPSE'] + 0.02); put(norm(bp(noise(0.3), 300, 2500) * np.exp(-tt(0.3) * 9), -26), A['CORPSE'])
def chuckles(d, lvl=-32):
    t = tt(d); g = (np.sin(2 * np.pi * 5.2 * t) > 0.1) * np.clip(np.sin(np.pi * t / d), 0, 1)
    v = np.sin(2 * np.pi * np.cumsum(170 + 30 * np.sin(2 * np.pi * 0.7 * t)) / SR)
    return fade(norm(bp(v + 0.5 * noise(d), 200, 1800) * g, lvl), 0.1, 0.3)
put(chuckles(E(3) - A['carrying'] - 0.2, -32), A['carrying'] + 0.2)
put(norm(ping(2600, 0.3), -36), A['CORPSE'] + 0.35)   # the cup back on its saucer
# S4: the models pushed across the map; S5: nothing; S6: the flag plucked out and pressed in
put(slide(E(4) - S(4) - 0.4, -34, 300, 2200), S(4) + 0.2)
put(tick(-30), A['so'] + 0.25); put(norm(add(tick(0), thump(300, 0, 0.1)), -28), A['somewhere'] + 0.35)
# S7: footsteps hurrying past in the wet on "Nobody"
def steps(d, per=0.32, lvl=-30):
    y = np.zeros(int(d * SR))
    for i in range(int(d / per)):
        s = int(i * per * SR); k = add(bp(noise(0.06), 200, 1800) * np.exp(-tt(0.06) * 60), 0.5 * hp(noise(0.08), 2500) * np.exp(-tt(0.08) * 30)); y[s:s + len(k)] += k[:len(y) - s]
    return fade(norm(y, lvl), 0.2, 0.3)
put(steps(E(7) - A['nobody'] + 0.4), A['nobody'] - 0.35)
# S8: the rubber stamp comes down on "name"
put(norm(add(thump(120, 0, 0.25), 0.4 * bp(noise(0.05), 1000, 4000)), -18), A['name'] - 0.02)
put(paper(0.3, -34), A['whole'] + 0.2)
# S9-S11: paper handled
put(paper(0.5, -32), S(9) + 0.15); put(paper(0.35, -34), S(10) + 0.2); put(paper(0.45, -32), S(11) + 0.15)
# S12: the cuff snaps shut on "chained", the chain rattles; the envelopes slide into the case
put(norm(add(ping(3200, 0.12), tick(0)), -20), A['chained'] + 0.05); put(chain(0.5, -30), A['chained'] + 0.12)
put(slide(0.45, -32, 1500, 6000), A['secret'] - 0.1); put(slide(0.45, -33, 1500, 6000), A['generals'] - 0.1)
# S13: the lamp's soft hum as the light moves across the letter
put(hum(E(13) - S(13), 120, -44), S(13))
# S14: the submarine's diesels idling, the body slipped into the sea on "slipped"
def diesel(d, lvl=-30):
    t = tt(d); y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(23 + 1.5 * np.sin(2 * np.pi * 0.3 * t)) / SR)), 180) + 0.3 * lp(noise(d), 150)
    return fade(norm(y, lvl), 0.2, 0.3)
put(diesel(E(14) - S(14), -32), S(14)); put(splash(1.0, -24), A['slipped'] + 0.25)
# S15: a church bell far off over the roofs before dawn
def bell(f=420, lvl=-34, d=2.2):
    t = tt(d); return norm(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k)) / (1 + k) for k in (1, 2.0, 2.76, 5.4)), lvl)
put(bell(), S(15) + 0.3)
# S16: an oar knocks the gunwale; the fisherman's start on "found"
put(norm(add(thump(220, 0, 0.2), 0.3 * ping(700, 0.2)), -28), S(16) + 0.15); put(splash(0.5, -32), A['foundHim'] + 0.1)
# S17: the ceiling fan; the briefcase slid across the desk on "handed"
def fan(d, lvl=-40):
    t = tt(d); return fade(norm(bp(noise(d), 200, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t)), lvl), 0.1, 0.1)
put(fan(E(17) - S(17)), S(17)); put(slide(0.9, -26, 150, 1200), A['handed'] - 0.05); put(thump(160, -30, 0.2), A['back'] + 0.05)
# S18: the planner's chair creaks on "Had"; S19: the magnifier set on the paper
put(norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(np.full(int(0.4 * SR), 140.0)) / SR)), 200, 1500) * np.sin(np.pi * tt(0.4) / 0.4), -36), A['had'])
put(tick(-34), S(19) + 0.3)
# S20: the kettle's steam, the camera flash and shutter on "read", the flap pressed on "sealed"
def steam(d, lvl=-30):
    t = tt(d); return fade(norm(hp(noise(d), 3000) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t)), lvl), 0.1, 0.2)
put(steam(E(20) - S(20), -32), S(20))
put(norm(add(hp(noise(0.05), 3000) * np.exp(-tt(0.05) * 80), 0.5 * ping(4200, 0.15)), -20), A['read2'] + 0.05)
put(norm(add(tick(0), 0.6 * tick(0)), -26), A['read2'] + 0.12); put(thump(240, -28, 0.15), A['sealed2'] + 0.02)
# S21: the pins slammed in on "tanks" and "troops"
for a in (A['tanks'], A['troops']):
    put(norm(add(thump(110, 0, 0.3), 0.6 * tick(0), 0.3 * ping(900, 0.2)), -16), a + 0.02)
# S22: the panzers: engine roar and the clatter of tracks
def panzer(d, lvl=-22):
    t = tt(d); y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(29 + 3 * np.sin(2 * np.pi * 0.5 * t)) / SR)), 260) * 1.2
    cl = np.zeros(len(t))
    for i in range(int(d / 0.045)):
        s = int(i * 0.045 * SR); k = bp(noise(0.03), 900, 3500) * np.exp(-tt(0.03) * 120) * (0.6 + 0.4 * (i % 3 == 0)); cl[s:s + len(k)] += k[:len(cl) - s]
    return fade(norm(y + cl * 1.4 + 0.4 * lp(noise(d), 120), lvl), 0.15, 0.25)
put(panzer(E(22) - S(22) + 0.3, -20), S(22) - 0.05)
# S23: the cigar's faint crackle and the telegram's paper
put(paper(0.4, -34), S(23) + 0.2)
for i in range(6): put(norm(hp(noise(0.01), 3000), -42), S(23) + 0.5 + i * 0.27)
# S24: the naval guns far off, the ramps crash down and splash on "landed", men in the water
for k, a in enumerate((S(24) + 0.3, S(24) + 1.4, A['took'] + 0.2, A['days'] - 0.3)):
    put(boom(-28 - 2 * (k % 2), 40, 1.8), a)
for d0 in (0.25, 0.0, 0.4):
    a = A['landed'] - 0.1 + d0 + 0.38
    put(norm(add(thump(70, 0, 0.6), 0.5 * ping(260, 0.6), 0.3 * ping(410, 0.5)), -20 - (0 if d0 == 0 else 5)), a)
    put(splash(1.0, -24 - (0 if d0 == 0 else 5)), a + 0.03)
for i in range(6): put(norm(bp(noise(0.4), 300, 2000) * np.sin(np.pi * tt(0.4) / 0.4), -34), A['landed'] + 0.4 + i * 0.35)
# S26: a far church bell as the camera rises over the wall, then the last tone
put(bell(380, -36, 3.0), A['nobody3'] + 0.1)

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
