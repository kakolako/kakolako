# Contact sheets for a shot-drop cut: frames on both sides of every seam, and one mid-frame per kept shot.
#   python3 cutsheet.py <project dir> <cut mp4> <out prefix>
import json, os, subprocess, sys
proj, mp4, pre = sys.argv[1:4]
P = json.load(open(os.path.join(proj, 'short/plan.json')))
rem, fr = 0, []
for s in P['seams']:
    f = s['frames'][0] - rem; rem += s['frames'][1] - s['frames'][0]; fr += [f - 1, f, f + 1]
def sheet(frames, cols, w, out):
    sel = '+'.join(f'eq(n\\,{f})' for f in frames); rows = -(-len(frames) // cols)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-vf', f"select='{sel}',scale={w}:-1,tile={cols}x{rows}", '-frames:v', '1', out], check=True)
sheet(fr, 12, 180, pre + '_seams.jpg')
cuts = P['new_cuts'] + [P['new_duration']]
sheet([round((cuts[i] + cuts[i + 1]) / 2 * P['fps']) for i in range(len(cuts) - 1)], 10, 216, pre + '_mids.jpg')
print('seam frames', fr)
