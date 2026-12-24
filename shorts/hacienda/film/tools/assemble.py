# py -3.12 tools/assemble.py [version] -> ../../renders/The_Spy_Paid_in_Fakes_Alex_v<N>.mp4 (+ a phone copy under 30 MB)
# Joins the video chunks out/v_*.mp4 in order and lays public/mix.wav under them. Never overwrites an earlier version.
import glob, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = sys.argv[1] if len(sys.argv) > 1 else '1'
ren = os.path.abspath(os.path.join(root, '..', '..', 'renders')); os.makedirs(ren, exist_ok=True)
out = os.path.join(ren, f'The_Spy_Paid_in_Fakes_Alex_v{v}.mp4')
if os.path.exists(out): sys.exit('exists, refusing to overwrite: ' + out)
parts = sorted(glob.glob(os.path.join(root, 'out', 'v_[0-9][0-9][0-9][0-9].mp4')))
lst = os.path.join(root, 'out', 'list.txt')
open(lst, 'w').write(''.join(f"file '{p.replace(os.sep, '/')}'\n" for p in parts))
allv = os.path.join(root, 'out', 'video_all.mp4')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', allv], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', allv, '-i', os.path.join(root, 'public', 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], check=True)
phone = out.replace('.mp4', '_phone.mp4')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-c:v', 'libx264', '-preset', 'slow', '-b:v', '3500k', '-maxrate', '4000k', '-bufsize', '8000k', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', phone], check=True)
print(len(parts), 'chunks ->', out, '|', phone)
