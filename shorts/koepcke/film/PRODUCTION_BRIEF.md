# Koepcke v1 - production brief

- Script: `../script_v1.txt` (131 words). Voice: ElevenLabs v3, tightened to 39.03 s. Film 40.2 s, 1080x1920, 30 fps.
- Look: flat-paint characters in lit 3D sets (sky, cabin, jungle). Contract is `src/cues.ts`.
- Render: `node tools/render_ranges.mjs v 0-89 90-179 ...` (chunks of 90 frames, three processes in parallel, ~35-50 min),
  last chunk `1170-1207` (the composition has 1208 frames, 0-1207). Then `bash tools/assemble.sh`.
- Mix: `tools/kmix.py` (voice -14 LUFS, ducked score, limiter). Final file measured -14.2 LUFS, LRA 2.6, sample peak -0.9 dBFS.
- Narration was NOT checked word by word (no speech-to-text available).

## Lesson: black water in the aerial shot
Water with roughness 0.12 rendered pure black with a white glow edge when the camera looked straight down (S16) under
`--gl=angle`, and a render that started before that shot stayed black into the next shot. Fix: roughness 0.4, envMapIntensity 0.6.
If a chunk looks wrong, check a fresh still AND a chunk that starts earlier; a render of frames 838+ alone hid the bug.
Also: a chunk range past the last frame (1208) crashes `render_ranges.mjs`; the last chunk is 1170-1207.
