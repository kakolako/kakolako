# Make a shorter cut of a finished short by dropping whole shots.
# Picture, clean voice and the effects stem are cut at the same shot boundaries, so they stay in sync and nothing
# is re-rendered; the score is then rebuilt by the project's own score script on the remapped word timings.
#
#   python3 shortcut.py cut  --cues film/voice/cues.json --words voice/voice_tight_final.json --voice voice/voice_tight.wav \
#                            --sfx film/voice/stems/sfx.wav --render ../renders/X_v1.mp4 --drop 2,5,8 --out short
#   python3 shortcut.py mix  --voice short/voice_short.wav --score short/score_short.wav --sfx short/sfx_short.wav \
#                            --dur 46.85 --out short/mix_short.wav
#   python3 shortcut.py mux  --picture short/picture_short.mp4 --mix short/mix_short.wav --dur 46.85 --out ../renders/X_v2.mp4
#
# cut writes: plan.json (dropped ranges, splice offsets, new duration), voice_short.wav, sfx_short.wav,
# words_short.json (same slots; dropped words keep their slot with "cut": true and a zero-length time at the splice),
# picture_short.mp4 (video only, h264 crf 16).
import argparse, json, math, os, subprocess, wave
import numpy as np

SR = 48000

def rd(p):
    with wave.open(p) as f:
        sr, ch, n = f.getframerate(), f.getnchannels(), f.getnframes()
        x = np.frombuffer(f.readframes(n), np.int16).astype(np.float64) / 32768
    assert sr == SR, (p, sr)
    return x.reshape(-1, ch)

def wr(p, x):
    x = np.atleast_2d(x.T).T
    with wave.open(p, 'wb') as f:
        f.setnchannels(x.shape[1]); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

def rms_db(x, t, win=0.012):
    i0, i1 = max(0, int((t - win) * SR)), min(len(x), int((t + win) * SR))
    if i1 <= i0: return -120.0
    return 10 * np.log10(np.mean(x[i0:i1] ** 2) + 1e-12)

def splice(x, ranges, xf):
    """Remove [s0, s0 + d) sample ranges from x. Each seam is an equal-power crossfade of 2h samples between the left
    side running on past the seam and the right side starting a little before it, so the length is exact."""
    h = int(xf * SR / 2); out, pos, seams = [], 0, []
    for s0, d in ranges:
        out.append(x[pos:s0]); pos = s0 + d; seams.append((sum(len(o) for o in out), s0, d))
    out.append(x[pos:]); y = np.concatenate(out).copy()
    k = np.linspace(0, np.pi / 2, 2 * h)[:, None]
    for at, s0, d in seams:
        if h == 0 or at - h < 0 or at + h > len(y) or s0 - h < 0 or s0 + d + h > len(x): continue
        y[at - h:at + h] = x[s0 - h:s0 + h] * np.cos(k) + x[s0 + d - h:s0 + d + h] * np.sin(k)
    return y

def build_picture(render, keep, fps, out, patch=None):
    """Concatenate the kept frame ranges of the render. Frames with a PNG <patch>/<frame>.png (source frame number)
    are replaced by that image (used to fix a burned-in caption that still showed a dropped word)."""
    pf = {}
    if patch and os.path.isdir(patch):
        for fn in os.listdir(patch):
            if fn.endswith('.png'): pf[int(fn[:-4])] = os.path.join(patch, fn)
    parts = []
    for x, y in keep:
        cur = x
        for f in sorted(k for k in pf if x <= k < y):
            if f > cur: parts.append(('src', cur, f))
            parts.append(('img', f)); cur = f + 1
        if cur < y: parts.append(('src', cur, y))
    inputs = ['-i', render]; fc = ''; labels = []; n_img = 0
    for k, pt in enumerate(parts):
        if pt[0] == 'src':
            fc += f'[0:v]trim=start_frame={pt[1]}:end_frame={pt[2]},setpts=PTS-STARTPTS,setsar=1[p{k}];'
        else:
            n_img += 1; inputs += ['-framerate', str(fps), '-i', pf[pt[1]]]
            fc += f'[{n_img}:v]format=yuv420p,setsar=1,trim=end_frame=1,setpts=PTS-STARTPTS[p{k}];'
        labels.append(f'[p{k}]')
    fc += ''.join(labels) + f'concat=n={len(parts)}:v=1:a=0,setpts=N/{fps}/TB[o]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, '-map', '[o]', '-c:v', 'libx264', '-crf', '16',
                    '-preset', 'slow', '-pix_fmt', 'yuv420p', '-fps_mode', 'passthrough', '-an', out], check=True)
    print('picture', out, len(parts), 'parts,', n_img, 'patched frames')

def cmd_picture(a):
    P = json.load(open(os.path.join(a.out, 'plan.json')))
    build_picture(a.render, P['keep_frames'], P['fps'], os.path.join(a.out, 'picture_short.mp4'), a.patch)

def cmd_cut(a):
    C = json.load(open(a.cues)); W = json.load(open(a.words))
    fps = C.get('fps', 30); cuts = C['cuts']; dur = C['duration']; nfr = round(dur * fps)
    drop = sorted(int(s) for s in a.drop.split(','))
    # maximal runs of consecutive dropped shots -> [frame a, frame b)
    runs = []
    for k in drop:
        if runs and runs[-1][1] == k - 1: runs[-1][1] = k
        else: runs.append([k, k])
    F = lambda t: min(nfr, math.ceil(t * fps - 1e-6))
    ranges = []
    for k1, k2 in runs:
        fa = F(cuts[k1 - 1]); fb = F(cuts[k2]) if k2 < len(cuts) else nfr
        ranges.append((fa, fb, k1, k2))
    removed = lambda t: sum((fb - fa) / fps for fa, fb, *_ in ranges if fb / fps <= t + 1e-9)
    def remap(t):
        for fa, fb, *_ in ranges:
            if fa / fps <= t < fb / fps: return fa / fps - removed(fa / fps)
        return t - removed(t)
    new_dur = (nfr - sum(fb - fa for fa, fb, *_ in ranges)) / fps

    # voice: the TTS alignment runs up to ~0.2 s late, so find each real pause from the audio level. For every seam,
    # left = the pause between the last kept word and the first dropped word, right = the pause between the last dropped
    # word and the next kept word. The left audio ends early in its pause, the right audio starts late in its pause, and
    # digital silence fills the gap so the right side lands exactly where the picture puts it (lag stays 0 when it can).
    v = rd(a.voice)[:, 0]
    hop = 0.005; nh = len(v) // int(hop * SR)
    fr = v[: nh * int(hop * SR)].reshape(nh, -1)
    r = 10 * np.log10(np.convolve(np.mean(fr ** 2, 1), np.ones(2) / 2, 'same') + 1e-12)
    def pause(t0, t1):
        i0, i1 = max(0, int(t0 / hop)), min(nh, int(t1 / hop))
        seg = r[i0:i1]; thr = max(-38.0, seg.min() + 5)
        best, k = None, 0
        while k < len(seg):
            if seg[k] < thr:
                m = k
                while m < len(seg) and seg[m] < thr: m += 1
                score = (m - k) - 0.02 * abs(seg[k:m].mean() - seg.min())
                if best is None or score > best[0]: best = (score, k, m)
                k = m
            else: k += 1
        _, k, m = best
        return (i0 + k) * hop, (i0 + m) * hop
    seams, trims, out = [], [], []
    lag = 0.0   # how late the voice runs against the picture, in seconds
    def keep(s0, s1):
        # copy original audio [s0, s1) seconds. While the voice runs late, this stretch is played up to 3.5 % faster
        # (pitch kept) to win the time back; the picture is untouched.
        nonlocal lag
        if lag > 0.01 and (s1 - s0) * 0.035 > lag + 0.3:
            # long stretch: speed up only its start, up to the first pause after the time needed at 3.5 %
            k = int((s0 + lag / 0.035) / hop)
            while k < int(s1 / hop) - 8 and not all(r[k + m] < -40 for m in range(6)): k += 1
            if k < int(s1 / hop) - 8:
                mid = (k + 3) * hop
                c = min(lag, 0.035 * (mid - s0)); out.append(('src', s0, mid, c)); lag -= c
                if c: trims.append({'from': round(s0, 3), 'to': round(mid, 3), 'faster_pct': round(100 * c / (mid - s0 - c), 2), 'won_back': round(c, 3), 'late_after': round(lag, 3)})
                s0 = mid
        c = min(lag, 0.035 * (s1 - s0)) if lag > 0.01 else 0.0
        out.append(('src', s0, s1, c)); lag -= c
        if c: trims.append({'from': round(s0, 3), 'to': round(s1, 3), 'faster_pct': round(100 * c / (s1 - s0 - c), 2), 'won_back': round(c, 3), 'late_after': round(lag, 3)})
    pos = 0.0
    for fa, fb, k1, k2 in ranges:
        ta, tb = fa / fps, fb / fps; P = tb - ta
        kept_before = max([w for w in W if w['s'] < ta], key=lambda w: w['s'])
        drop_first = min([w for w in W if w['s'] >= ta], key=lambda w: w['s'])
        drop_last = max([w for w in W if w['s'] < tb], key=lambda w: w['s'])
        after = [w for w in W if w['s'] >= tb]
        Ls, Le = pause(kept_before['e'] - 0.2, drop_first['s'] + 0.03)
        Rs, Re = pause(drop_last['e'] - 0.2, min(w['s'] for w in after) + 0.03) if after else (tb, tb + 0.05)
        J = Ls + min(0.03, (Le - Ls) / 2); R = Re - min(0.03, (Re - Rs) / 2)
        keep(pos, J)
        z = R - P - J - lag
        if z >= 0: lag = 0.0
        else: lag = -z; z = 0.0
        out.append(('zero', z)); pos = R
        seams.append({'shots': [k1, k2], 'frames': [fa, fb], 't': [round(ta, 4), round(tb, 4)], 'left_pause': [round(Ls, 3), round(Le, 3)],
                      'right_pause': [round(Rs, 3), round(Re, 3)], 'join': [round(J, 3), round(R, 3)], 'silence_added': round(z, 3),
                      'voice_late_after': round(lag, 3),
                      'pause_db': [round(float(r[int(Ls / hop):int(Le / hop)].mean()), 1), round(float(r[int(Rs / hop):int(Re / hop)].mean()), 1)]})
    keep(pos, len(v) / SR)
    f5 = int(0.005 * SR); pieces = []
    import tempfile
    for o in out:
        if o[0] == 'src':
            seg = v[int(round(o[1] * SR)):int(round(o[2] * SR))].copy()
            if o[3] > 0:
                n_new = int(round((o[2] - o[1] - o[3]) * SR)); rate = len(seg) / n_new
                with tempfile.TemporaryDirectory() as td:
                    wr(os.path.join(td, 'i.wav'), seg[:, None])
                    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(td, 'i.wav'), '-af', f'atempo={rate:.6f}', '-ar', str(SR),
                                    os.path.join(td, 'o.wav')], check=True)
                    st = rd(os.path.join(td, 'o.wav'))[:, 0]
                seg = np.concatenate([st, np.zeros(max(0, n_new - len(st)))])[:n_new]
            if len(seg) > 2 * f5:
                if o[1] > 0: seg[:f5] *= np.linspace(0, 1, f5)
                if o[2] < len(v) / SR - 1e-3: seg[-f5:] *= np.linspace(1, 0, f5)
            pieces.append(seg)
        else: pieces.append(np.zeros(int(round(o[1] * SR))))
    os.makedirs(a.out, exist_ok=True)
    wr(os.path.join(a.out, 'voice_short.wav'), np.concatenate(pieces)[:, None])
    sx = rd(a.sfx)
    sr_ = [(int(round(s['t'][0] * SR)), int(round((s['t'][1] - s['t'][0]) * SR))) for s in seams]
    wr(os.path.join(a.out, 'sfx_short.wav'), splice(sx, sr_, 0.040))

    # words: same slots, dropped words flagged and collapsed onto their seam
    NW = []
    for w in W:
        q = dict(w); inside = any(fa / fps <= w['s'] < fb / fps for fa, fb, *_ in ranges)
        q['s'] = round(remap(w['s']), 3); q['e'] = round(remap(w['e']) if not inside else q['s'], 3)
        if inside: q['cut'] = True
        NW.append(q)
    json.dump(NW, open(os.path.join(a.out, 'words_short.json'), 'w'), indent=0)

    # picture: keep the complement of the dropped frame ranges
    keep, pos = [], 0
    for fa, fb, *_ in ranges:
        if fa > pos: keep.append((pos, fa))
        pos = fb
    if pos < nfr: keep.append((pos, nfr))
    build_picture(a.render, keep, fps, os.path.join(a.out, 'picture_short.mp4'), getattr(a, 'patch', None))
    plan = {'source_duration': dur, 'new_duration': round(new_dur, 4), 'fps': fps, 'dropped_shots': drop, 'seams': seams,
            'keep_frames': keep, 'pause_trims': trims, 'voice_late_at_end': round(lag, 3), 'new_cuts': sorted({round(remap(c), 4) for i, c in enumerate(cuts) if (i + 1) not in drop})}
    json.dump(plan, open(os.path.join(a.out, 'plan.json'), 'w'), indent=1)
    print(json.dumps({k: plan[k] for k in ('new_duration', 'seams', 'pause_trims', 'voice_late_at_end')}, indent=1))

def cmd_mix(a):
    D = a.dur
    fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=7,apad=whole_dur={D + 3:.3f},asplit=2[v][key];"
          f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume={a.score_db}dB,apad=whole_dur={D + 3:.3f}[m];"
          f"[2:a]aresample={SR},aformat=channel_layouts=stereo,volume={a.sfx_db}dB,apad=whole_dur={D + 3:.3f}[x];"
          f"[m][x]amix=inputs=2:normalize=0[bed];"
          f"[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=500:knee=4[duck];"
          f"[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=7,atrim=0:{D:.3f},aresample={SR}[o]")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', a.voice, '-i', a.score, '-i', a.sfx, '-filter_complex', fc, '-map', '[o]',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', a.out], check=True)
    r = subprocess.run(['ffmpeg', '-nostats', '-i', a.out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print('\n'.join(l.strip() for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))

def cmd_mux(a):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', a.picture, '-i', a.mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', 'volume=-0.25dB,apad', '-c:a', 'aac', '-b:a', '256k', '-t', f'{a.dur:.4f}', '-movflags', '+faststart', a.out], check=True)
    r = subprocess.run(['ffmpeg', '-nostats', '-i', a.out, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print('\n'.join(l.strip() for l in r.splitlines()[-14:] if any(k in l for k in ('I:', 'LRA:', 'Peak:'))))
    print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration',
                          '-of', 'compact', a.out], capture_output=True, text=True).stdout)

p = argparse.ArgumentParser(); sp = p.add_subparsers(dest='c', required=True)
c = sp.add_parser('cut')
for k in ('cues', 'words', 'voice', 'sfx', 'render', 'drop', 'out'): c.add_argument('--' + k, required=True)
m = sp.add_parser('mix')
for k in ('voice', 'score', 'sfx', 'out'): m.add_argument('--' + k, required=True)
m.add_argument('--dur', type=float, required=True); m.add_argument('--score_db', type=float, default=4.0); m.add_argument('--sfx_db', type=float, default=0.0)
pc = sp.add_parser('picture')
for k in ('render', 'out', 'patch'): pc.add_argument('--' + k, required=True)
x = sp.add_parser('mux')
for k in ('picture', 'mix', 'out'): x.add_argument('--' + k, required=True)
x.add_argument('--dur', type=float, required=True)
a = p.parse_args(); {'cut': cmd_cut, 'mix': cmd_mix, 'mux': cmd_mux, 'picture': cmd_picture}[a.c](a)
