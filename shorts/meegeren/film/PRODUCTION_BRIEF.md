# Van Meegeren v1 - production brief

- Script `../script_v3.txt`; voice ElevenLabs v3, tempo 1.08 (the take had almost no pauses, so tighten3 cut nothing).
- Sets in `src/rooms.tsx` (studio, hoard, hall, office, museum); paintings drawn in `src/paintings.ts`; cast `src/chars.ts`, `src/cast.ts`.
- New hand props: 'brush', 'scraper' (in `src/heistprops.ts`).
- Score `../tools/score.py` (D minor noir caper), effects and mix `tools/kmix.py`.
- Render: `node tools/render_ranges.mjs v ...` in 90-frame chunks, last chunk 1530-1552 (1553 frames). Then `bash tools/assemble.sh`.
- Lesson from Koepcke still applies: never pass a frame range past the last frame; check a fresh still AND a chunk.
