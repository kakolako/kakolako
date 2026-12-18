# Production brief: The Sandwich Heist (v1)

Antwerp diamond heist, 15-16 February 2003. Story type D (adapted, "he", past tense). 29 shots, 67.9 s, 1080x1920 at 30 fps.
Stack: Remotion 4 + @remotion/three + r3f 9 + three 0.180 (picture); Python + numpy (score, effects, checks).

## Standing instructions

| # | Instruction | Done how |
|---|---|---|
| 1 | Objects close to the originals | Round 3-ton vault door with bolts, combination dial and wheel; walls of numbered steel safe-deposit doors (vault had 160 boxes, 123 raided); heat/light sensors and camera in the approach; Flemish stepped-gable street; motorway E19 with the woods beside it |
| 2 | Web references | Listed below, per set and hero object |
| 3 | three.js + Python | Sets in `src/vault.tsx`, `src/city.tsx`, `src/woods.tsx`, `src/rooms.tsx`, `src/car.tsx`; props in `src/heistprops.ts`; score `../tools/score.py`; effects `tools/hmix.py` |
| 4 | Detailed objects | Door with 24 bolts, dial, wheel and key plate; banks of 240 box doors with numbers and hinges; ransack debris (instanced drawers, papers, ring boxes, stones); hatchback with opening tailgate; sandwich with layers; terrier built from parts |
| 5 | Sky, trees, objects | Night sky in the city; dawn sky and mist in the woods; bare oak and birch trees with bark textures |
| 6 | Background detail | Gabled houses with shop signs, parked cars, bicycles; motorway with traffic, barriers, lamps, fields and farms; lobby CCTV wall; lab corkboard |
| 7 | Depth of field | Every camera key sets `ap` and `fd` (`src/cues.ts`) |
| 8 | Textures | Canvas plates with bump: terrazzo, painted concrete, steel panels, box banks, wet setts, brick and plaster fronts, marble lobby, asphalt, bark, leaf litter |

## References (looked up before modelling)

- Vault, door, sensors, ransacked boxes: Wikipedia "Antwerp diamond heist"; Gizmodo "This is what a ransacked diamond vault looks like" (police photos of the floor covered in drawers and papers); Covert Instruments "Beat the Sensors, Not Steel" (hairspray on the heat/motion sensor, tape on the light sensor, the door's combination and key); National Geographic 2013 feature; TIME on "Stolen: Heist of the Century".
- Antwerp diamond district and the motorway dump: Vlaanderen Vroeger "The Antwerp diamond heist of 2003"; Soapcentral and Yahoo/AOL retrospectives (the trash bags dumped beside the E19, found by the landowner).
- Matched: the round door in a frame in the wall, numbered box doors in banks, drawers and papers thrown on the floor, the sensors, the narrow Hoveniersstraat-style street with a security booth, the bags in the woods beside the motorway with tapes, envelopes and a half-eaten sandwich.

## Still-review log

| Round | Found | Fixed |
|---|---|---|
| r1 (29 shots) | S1 stones too small; S7 turnstile hiding the man; S8 pen out of frame; S9-S13 crew too close to the lens or covering the sensors; S14 only a blank wall; S15 lens blocked by the open door; S19 gate in the foreground; S21 phone not visible; S23 washed out; S28 camera into the beacon | Stones enlarged; turnstiles moved; S8 aim; cast and cameras reworked, stepladder added; banks of boxes on three walls; S15 camera moved; gate moved; S21 widened; lab lamp dimmed; beacon moved, camera lowered |
| r2 (36 stills) | S13 crew backs covering the door; S27 too dark to read | S13 camera raised over the crew's heads to the top of the stairs; `empty` palette lifted (hemi 0.5, ambient 0.14, level 1.9) |
| r3 | S1 box of stones, S13 door, S14 ransacked banks, S27 all read | none |
| Camera check | `tools/hcam_check.ts` (vault, corridor, stairs, landing, door hole, open-door swing, woods ground, rooms) | CLEAN |

## Sound

Voice (Alex, ElevenLabs v3) -14 LUFS; approved hip-hop heist beat (`../tools/score.py`) +4 dB; effects (`tools/hmix.py`): whooshes into cuts; vault hum, city drizzle, motorway traffic, morning birds, room tones; diamond clink, sandwich flop, vault-door clunks and creak, dial clicks, loupe and pen clicks, footsteps on the stairs, hairspray hiss, tape rips, bag rustle, boxes clattering, boot slams, engine, bags thudding, the terrier barking, phone dial tones, evidence shutter, far siren, handcuff clicks, the cell gate, the bin lid. Ducked under the voice (sidechain 0.04 / 3:1). Mix -14.1 LUFS, LRA 1.5 LU, peak -1.5 dBFS.

## Not done or not verified

- Per-frame card overlap audit (`tools/audit.mjs`) not run; overlaps were checked on stills only.
- The voice and effects were checked by measurement only, not by ear; the narration was not transcribed word for word (no speech-to-text here).
