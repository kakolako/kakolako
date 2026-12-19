# The Pirate Engine: 47 s YouTube cut (v3, the user's song)

Render to upload: `shorts/renders/Pirate_Engine_Alex_v3_45s_song.mp4` (46.8 s, 1080x1920, 30 fps, -14.3 LUFS, true peak
-1.7 dBFS). At the user's request it uses their own song again, as in v1: the track from 0:00, fading out from 45.5 s
(on "rent"), ducked by the voice about 12 LU under it (`shortcut.py mix --score short/song_bed.wav --score_db -5`).
Licensing of the track is the user's responsibility.

v2 (`Pirate_Engine_Alex_v2_45s.mp4`) is the same cut with an original electro-pop score instead; kept as an option.

Built from v1 by dropping whole shots (8, 10-13, 19, 20) with `shorts/tools/shortcut.py`. In v2 the song of v1 was
replaced by an original synthesised electro-pop score in A minor at 124 bpm (`tools/score_short.py`), mixed about
11 LU under the voice. Four seam frames were re-rendered so no caption shows a dropped word (`shorts/tools/capfix.py`).
Frames 399-475 (shot 7, "Free music is STOLEN music") had black blocks in the v1 render; they were re-rendered and
patched in. Details: `plan.json`.

Dropped lines: "And the story goes, his first test version played songs grabbed straight off pirate sites." / "Even the
name was an accident. His partner shouted one across the office, and he misheard it. Spotify." / "For two years, the big
labels stalled, and his partner's money kept burning." / "The four biggest labels got eighteen percent of the company,
for about eight thousand eight hundred euros."

## Upload
- Title: **Spotify's Secret Pirate Engine** (alternatives: "The App That Ran on Pirates", "The Song That Started in 0.25 Seconds")
- Description: In 2006, police raided Sweden's biggest pirate site. That same year, a music app was born that secretly worked just like it. #spotify #history #truestory #tech #animation #shorts
- Hashtags: #spotify #history #truestory #tech #animation #shorts
