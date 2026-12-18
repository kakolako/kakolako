# Production brief: The Wave Made of Syrup (v1)

Great Molasses Flood, Boston, 15 January 1919. Story type B ("you", present tense). 30 shots, 65.6 s, 1080x1920 at 30 fps.
Stack: Remotion 4 + @remotion/three + r3f 9 + three 0.180 (picture); Python + numpy/scipy (score, effects, checks).

## Standing instructions

| # | Instruction | Done how |
|---|---|---|
| 1 | Objects close to the originals | Tank 50 ft tall, 90 ft across (TR 13.7 m, TH 15.2 m), riveted courses, roof cone with hatch and vent, ladder; Atlantic Avenue El as steel lattice columns and girders beside it; brick tenements with Italian shop signs; 1919 office and court |
| 2 | Web references | Listed below, per set and hero object |
| 3 | three.js + Python | Sets in `src/street.tsx`, `src/rooms.tsx`; textures in `src/mtex.ts`; score `../tools/score.py`; effects `tools/mmix.py` |
| 4 | Detailed objects | 128-segment tank with bulge, torn panels, rivets; El with bracing, ties and rails; wagon, horse, gas lamps, scaffold, thermometer, icicles |
| 5 | Sky, trees, objects | Sky per palette (winter, grey, night, warm, flow, cool, dusk, summer) |
| 6 | Background detail | Harbour, pier, tanker, pump house, firehouse, freight shed, frame house, five-storey block |
| 7 | Depth of field | Every camera key sets `ap` and `fd` (`src/cues.ts`) |
| 8 | Textures | Canvas plates with bump: tank steel (grey, leaky, brown), setts (snow, slush, dry), brick fronts, clapboard, corrugated iron, El steel |

## References (looked up before modelling)

- Tank, site and El: Wikipedia "Great Molasses Flood"; Boston.gov archives "The Great Molasses Flood"; Mass.gov State House "Molasses Flood"; History.com; Historic New England photos of the Atlantic Avenue El; Boston City Archives photos of the torn tank and the bent El.
- Matched: tank height and width, riveted steel courses, the El running past the tank on Commercial Street, the North End brick tenements, the harbour behind, the El bent north of Battery Street, waist-deep syrup with rescuers, the tank painted brown.

## Still-review log

| Round | Found | Fixed |
|---|---|---|
| r1 (30 shots) | Camera under the flood surface in S22, S23, S26 (flood invisible); flood reading blue from sky reflection; S2 a brown wall; half faces in S7, S11, S18, S29; S11 view blocked by the sign's back; S13 worker burned out by the lantern; S14 a huge head at the lens; five-storey block hiding the burst seam | Flood tail decays faster behind the front; wave radius per shot retuned (S2 creeping low front, S21 66+6t, S22 50+6t, S23 54+3t); brighter syrup colours, less clearcoat and reflection, a little amber emission; cameras reframed (S7, S11, S14, S18, S29); seated lunch men raised onto the crates; block moved to z -82; sign hidden in S11; lantern card light 0.35 |
| r2-r5 | S11 painters off the paint edge; office worker hidden | Painters moved onto the brown edge; office over-the-shoulder from the right |
| Camera check | S12 pull-back entered the tenements (10 frames) | End key pulled in; `tools/mcam_check.ts` CLEAN |

## Sound

Voice (Alex, ElevenLabs v3) -14 LUFS; approved candy-waltz score +4 dB; effects (`tools/mmix.py`): whooshes into cuts, winter wind, harbour lapping, room tones, wave rumble, syrup gloops and freeze crackle, drips, steel groans and pings, five rivet "gunshots", the tank splitting, running feet, the gavel, summer birds. Ducked under the voice (sidechain 0.04 / 3:1). Final -13.9 LUFS, LRA 1.8 LU, peak -1.6 dBFS.

## Not done or not verified

- Per-frame card overlap audit (`tools/audit.mjs`) not run; overlaps were checked on stills only.
- The voice and effects were checked by measurement only, not by ear.
