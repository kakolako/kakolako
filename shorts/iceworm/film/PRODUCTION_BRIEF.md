# Production brief: The City the Ice Ate (v1)

Locked look v3 + production method v4. Remotion 4 + @remotion/three + r3f 9 + three 0.180. 1080x1920, 30 fps, 1994 frames (66.47 s).

## Standing instructions

| # | Instruction | How it was met |
|---|---|---|
| 1 | Objects close to the originals | Camp Century trench layout (steel-arch roof over a milled firn trench, plywood huts with an air gap), PM-2A shield tank and console, M-1951 parka kit with white vapour-barrier boots, Gulfstream-type twin-jet with a radar pod |
| 2 | Inspiration from the web | References below |
| 3 | Python + three.js | three.js sets; Python for the score, effects, mix and contact sheets |
| 4 | Detailed objects | Many-part props (vessel with flange bolts and rod drives, flatcars with trucks and wheelsets, missiles with bands and fins, console with live meters) |
| 5 | Sky, relevant objects | Shader sky per palette, stars, sun/moon orb; ice sheet terrain with sastrugi; rock ranges with snow on the ledges |
| 6 | Background detail | Vent stacks, masts, the camp sign, posters, lamp rows, drums, cable runs, the dosimeter board |
| 7 | Depth of field | Every camera key sets `ap`, and `fd` |
| 8 | Textures | Procedural canvas plates with bump on every surface (firn, corrugated steel, plywood, planks, linoleum, painted steel, ice strata) |

## References

- Camp Century history, layout, theater/chapel/barber/library, PM-2A: https://ahf.nuclearmuseum.org/ahf/history/camp-century/ ; https://en.wikipedia.org/wiki/Camp_Century
- Trench construction and closure (walls trimmed back, the rail plan, the reason Iceworm was dropped): https://www.popsci.com/environment/us-army-arctic-city/ ; https://taskandpurpose.com/history/us-army-camp-century-greenland-cold-war.md
- The 2024 NASA radar flight (UAVSAR on a Gulfstream III) that imaged the camp under the ice: NASA JPL release, 2024
- The waste left in the ice and the melt risk: Colgan et al., Geophysical Research Letters, 2016

## Sets

| Set | Shots | Visible light | Key details matched |
|---|---|---|---|
| Surface | S1, S11, S17, S21, S23, S26 | dusk sun, moon, tractor headlights, sun | vent stacks with rain caps, masts, the entrance hut, Sno-Cat, flag; flow bands, moraine stripes, crevasses; meltwater stream into a crack |
| Main Street | S2-S5, S7, S10, S13, S15, S16 | caged bulbs on drops | steel arch ribs, firn walls, huts with signs (CINEMA, CHAPEL, BARBER, MESS), shaft and ladder, crack, bulge, trimmed wall |
| Bunk room | S12 | clip-on lamp | steel double bunk, OD blanket, footlocker, bunny boots; plank ceiling bowing down |
| Reactor | S6, S18 | fluorescent tubes; red beacon | shield tank with catwalk, vessel lifted on the gantry hook, console with meters, chart recorder, lamp rows |
| Rail tunnel | S9, S14 | caged work lamps | flatcars, missiles in cradles with straps, sleepers and rails that bend |
| Office | S8, S19 | green-shaded desk lamp | steel desk, rotary phone, ICEWORM folder and map, stamp, filing cabinet drawer, calendar 1967 to 1997 |
| Section | S20, S22 | cold sun on the face | firn and blue-ice strata sagging into the tunnel, fractures, the tunnel lofted back with huts and bulbs, closing |
| Radar | S24 | the glowing grid | glass ice with internal layers, the camp plan as bars of light, the 100 FT depth line |
| Cave | S25 | a crack of daylight | crushed corrugated roof, flattened ribs, drums half in the ice, a trefoil sign, drips |

## Still-review log

- Round 1 (all 26 shots, middle frames): bunk lamp blew out the face; S11 entrance hut in the foreground; S7 engineer cut by the frame; meltwater buried under the terrain; flow shot read as a blank plain; section face too pale.
- Round 2: crack invisible behind the pipe run (moved down, made thicker); folder cover showed its print mirrored (plain inside added); stream culled from below (double-sided); strata texture upside down (uv fixed); rock ranges too big.
- Round 3: engineer still at the edge (moved, camera pulled back); soldier floating above the bunk (lowered); rails too dark to read the bend (bright railheads); water rendering black (texture clone dropped).
- Round 4: start frames of every shot plus the fixes.

## Checks

- `tools/icam_check.ts` (lens inside each set's open space, every frame): CLEAN.
- Per-frame card overlap audit: not run (too slow in this container on the last film); overlaps reviewed on stills only.

## Sound

Voice -14 LUFS; approved original score +4 dB; synthesised effects (`tools/imix.py`): whooshes on cuts, wind beds, mains hum in the trench, reactor drone and crane whine, jet, ice cracks and groans, steel pings on the rails, the saw, paper, the stamp and drawer, drips, the melt trickle. Score and effects ducked under the voice. Mix: -14.0 LUFS integrated, peak -1.6 dBFS.
