# The Ghost Army: production brief (v4 method)

29 shots, 65.5 s, 1080x1920 at 30 fps. Remotion 4 + r3f + three.js (`film/`), sound in Python (`film/tools/gmix.py`, score `tools/score.py`).

## Standing instructions

| # | Instruction | How it was met |
|---|---|---|
| 1 | Objects close to the originals | M4 Sherman (and its rubber decoy, softer, with seams and a skirt), M3 half-track with a four-cell horn on a turntable, Willys jeep, GMC-type cargo truck, compressor trailer, M1934 pyramidal tents, a light field howitzer (generic, no markings), an M2-style treadway pontoon bridge, a ruined truss bridge |
| 2 | Web references | Logged below |
| 3 | Built with three.js and Python | Sets in `field.tsx`, `interiors.tsx`, `rhine.tsx`, `vehicles.tsx`; three still-review rounds; projection probe `tools/proj.ts` |
| 4 | Detailed objects | Many-part vehicles (road wheels, tracks, fenders, louvres, hatches, horn cells with lips and drivers) |
| 5 | Sky, trees, objects | Nature kit oaks and hedgerows, per-shot grass sectors, a palette per shot (dawn, day, morning, night, first light, Rhine night and dawn) |
| 6 | Background detail | Decoy park under nets, camp, village spire, far front flashes, burning town at the far bridgehead, the broken bridge |
| 7 | Depth of field | Every camera key sets `ap` and `fd` |
| 8 | Textures | Olive-drab paint plates with bump, canvas, cobbles, brick, duckboards, lino, map and patch textures |

## References

| Subject | Sources | Matched |
|---|---|---|
| The unit (1,100 men; 603rd Camouflage Engineers, 3132 Signal Service Co., signal company special, 406th engineers) | [ghostarmy.org history](https://ghostarmy.org/about/history), [Wikipedia](https://en.wikipedia.org/wiki/Ghost_Army), [National WWII Museum](https://www.nationalww2museum.org/war/articles/wwii-museum-exhibit-ghost-army) | the camp sign "23RD HQ SPECIAL TROOPS", artists in the ranks, sketching between jobs |
| Inflatable M4 Sherman decoy | [Smithsonian](https://www.smithsonianmag.com/history/how-the-ghost-army-of-wwii-used-art-to-deceive-the-nazis-180980336/), [Live Science](https://www.livescience.com/wwii-ghost-army.html), [History.com](https://www.history.com/articles/ghost-army-world-war-ii) | full-size, rubberised fabric, pumped up with compressors, four men can lift one (the famous photo), nets over them |
| Sonic deception half-tracks | [Wikipedia: Sonic deception](https://en.wikipedia.org/wiki/Sonic_deception), [Hackaday](https://hackaday.com/2015/12/16/rubber-tanks-and-sonic-trucks-the-ghost-army-of-world-war-ii) | M3A1 half-track, 500 W speakers raised from the bed, heard up to 15 miles, wire recorders inside |
| Artists and patches | [National Gallery of Art](https://www.nga.gov/stories/articles/ghost-armys-artists-war), [Slate](https://www.slate.com/blogs/the_eye/2015/04/23/the_ghost_army_of_world_war_ii_by_rick_beyer_and_elizabeth_sayles_tells.html) | sketchbooks, fake unit patches sewn on, "special effects" in cafés |
| Operation Viersen (Rhine, March 1945) | [Wikipedia](https://en.wikipedia.org/wiki/Ghost_Army), [ghostarmy.org](https://ghostarmy.org/about/23rd-headquarters-special-troops) | about 600 inflatables, sound and flash simulation, Ninth Army crossing elsewhere |

## Still-review log

- Round 1 (all 29 shots): S1 tank read as floating; S3 tent pole across the lens; S7 dolly sat between stations; S8 map dull, flags tiny; S10 horns read as black boxes; S11 and S28 faces cut by the frame; S13 sleeve through the lens; S14 talker cut; S16 gap between helmets and hull; S19 lamp glow over a face; S21 flashes hidden; S22 aerial empty and dark; S25 officer and guns out of frame; S26 sun blown to white; S29 imprints too faint.
- Round 2: fixed by camera keys (longer lens and belly-height lens for the carried tanks, holds per station, re-aimed aerial), carriers moved to the track edges, the burning town moved to the far bridgehead, guns and officer re-sited with `tools/proj.ts`, map repainted, horn lips and drivers, dawn glow tamed, pressed-grass texture.
- Round 3: S11, S13, S19, S21, S22 end, S25 light, S26, S28, S29 rechecked.
- Round 4: S22 end showed white glare on metal and black water. Cause: the light kit's environment probe on the Rhine set (confirmed with `nopost`, `nodof` and `nobloom` debug stills); the probe is now off on the Rhine. S9, S22, S25, S27 and S29 clean.
- Round 5: S5 sergeant's head was cut at the frame edge and the barrel gag did not read. He now stands by the decoy's nose; its soft barrel is a tube from the mantlet over the glacis to his mitten (`handWorld`), and on "BALLOONS" it slips out and falls off the nose. S13: a spare easel stood where the macro camera sits and showed as an orange bar; the easel moved. S26 and S27: the dawn sky glow was too wide and too high above the sun disc; glow colour lowered, aligned with the disc, bloom 0.34, exposure 1.0. Bunker bulb shadow off removed the wall triangles in S12.
- Round 6 (a still of every shot, 29 frames): clean.

## Checks before the render

- Camera bounds (`film/tools/gcam_check.ts`): every camera above the ground and the water, inside its room or at its open side.
- Picture overlap audit (`film/tools/audit.mjs`, every 3rd frame, 656 frames): the feet in the workshop tent sank 5 cm into the duckboards; tent actors now stand at 0.05 m and the tent shots re-audit clean of it. Remaining flags are kept on purpose (below).

## Kept on purpose

- Cards face the lens, so the clerk's hand rests at the hero box's side while the box slides in depth (S28).
- The four lift the decoy on their helmets with raised arms: the card arm cannot reach 2.1 m, and the script says "over their heads".
- Grass blades in front of legs flag as "buried" on every field and riverbank shot: the cards stand in the grass on purpose.
- Held or carried things touch their holder: the sergeant's barrel (S5), the rolled skin (S20), the decoy on the helmets (S16-S17).
- Seated cards are lowered 0.42 m so they sit on chairs, a desk or a saddle; the chair, desk or bike passes through the flat card (S11, S14, S15). On the stills they read as sitting.

