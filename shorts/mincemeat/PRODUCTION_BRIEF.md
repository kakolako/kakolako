# The Dead Spy: production brief (v4 method)

26 shots, 66.5 s, 1080x1920 at 30 fps. Remotion 4 + r3f + three.js (`film/`), sound in Python (`film/tools/mmix.py`, score `tools/score.py`).

## Standing instructions

| # | Instruction | How it was met |
|---|---|---|
| 1 | Objects close to the originals | S-class submarine (66 m hull, casing, conning tower with bridge bulwark, periscopes, 3-inch gun on its bandstand), Andalusian fishing boat, Panzer IV G/H (eight road wheels a side, return rollers, sprocket, idler, skirts, long 7.5 cm gun), LCVP (plywood hull, steel ramp, gun tubs), RM battledress, naval identity card, typed letters, sealed envelopes, a period telegram |
| 2 | Web references | Logged below |
| 3 | Built with three.js and Python | Sets in `sea.tsx`, `rooms.tsx`, `office.tsx`, `town.tsx`, `land.tsx`, map in `mapart.ts`; still-review rounds logged below |
| 4 | Detailed objects | Lofted hulls, a belt-wound track of instanced links that runs with the tank, bogies, ribbed ramp, stamp, cuff and chain, magnifier with a zoomed texture |
| 5 | Sky, trees, objects | A sky shader per time of day (dawn, moon, predawn, Greek afternoon, Sicilian sunrise, cemetery sunrise, rain), olives and cypresses, a palette per shot |
| 6 | Background detail | London terrace with sandbags and a pillar box, Huelva fronts with balconies and a bell tower, the Greek hillside with a chapel and telegraph line, the fleet off Gela with barrage balloons and gunfire, the cemetery wall of niches over the sea |
| 7 | Depth of field | Every camera key sets `ap` and `fd` |
| 8 | Textures | Parquet, oak panels, plaster, brick, stucco, flagstones, whitewash, dry stone, dirt road with ruts, sand ripples, dunkelgelb camouflage with dust, navy grey, map and paper textures |

## References

| Subject | Sources | Matched |
|---|---|---|
| The operation | [Wikipedia](https://en.wikipedia.org/wiki/Operation_Mincemeat), [NPR](https://www.npr.org/2010/06/12/127742365/dead-man-floating-world-war-iis-oddest-operation), [National WWII Museum](https://www.nationalww2museum.org/war/articles/secret-agents-secret-armies-operation-mincemeat), [IWM](https://www.iwm.org.uk/history/the-war-on-paper-operation-mincemeat), [History.com](https://www.history.com/articles/what-was-operation-mincemeat), [History.co.uk](https://www.history.co.uk/article/operation-mincemeat), [LRB](https://www.lrb.co.uk/v32/n14/charles-glass/whose-body), [Mental Floss](https://www.mentalfloss.com/history/world-war-ii/corpse-fooled-hitler) | the homeless man who died in London; the invented officer, his uniform, love letters, photo of a fiancée, theatre stubs, a bank's overdraft letter; the briefcase chained to him; HMS Seraph off Huelva on 30 April 1943; a fisherman found him; the case returned; the letters had been opened and resealed; German forces sent to Greece and Sardinia; "Mincemeat swallowed rod, line and sinker"; Sicily taken in 38 days; buried in Huelva under the false name |
| HMS Seraph (S-class) | [Wikipedia](https://en.wikipedia.org/wiki/HMS_Seraph_(P219)), [Royal Navy Museums](https://www.royalnavymuseums.org.uk/news/operation-mincemeat-hms-seraphs-special-operations-and-man-who-never-was), [RMG](https://www.rmg.co.uk/collections/objects/rmgc-object-13041), [naval-encyclopedia](https://naval-encyclopedia.com/ww2/uk/s-class-submersible.php) | 66.1 m, casing deck, conning tower aft of the gun, the 3-inch gun on a bandstand, periscope standards, guard wires and jumping wire |
| Naval Intelligence and the Admiralty | [Wikipedia](https://en.wikipedia.org/wiki/British_Naval_Intelligence), [Historic England: Admiralty Board Room](https://historicengland.org.uk/images-books/photos/item/DP150096) | oak panelling, the wind dial over the fireplace, long table, green-shaded lamps, taped windows |
| Royal Marines battledress | [BAMF Style](https://bamfstyle.com/2023/05/04/operation-mincemeat-macfadyen-cholmondeley-rm-battledress/), [Wikipedia](https://en.wikipedia.org/wiki/British_Battledress) | the uniform on its hanger in S9 |
| Huelva cemetery | [Atlas Obscura](https://atlasobscura.com/places/grave-of-the-man-who-never-was), [andalucia.com](https://andalucia.com/cities/huelva/nuestra-senora-de-la-soledad-cemetery), [CWGC](https://www.cwgc.org/find-a-cemetery/cemetery/2086519/Huelva%20Roman%20Catholic%20Cemetery) | white walls of niches, marble headstone and kerb, white chippings, cypresses; the inscription kept illegible |
| Panzer IV G/H | [Wikipedia](https://en.wikipedia.org/wiki/Panzer_IV), [History of War: Ausf G](https://www.historyofwar.org/articles/weapons_panzer_IV_ausf_G.html) | hull 5.89 x 2.88 m, 2.68 m tall, eight road wheels in four bogies, four return rollers, front sprocket, rear idler, side and turret skirts, cupola, long 7.5 cm gun with double-baffle muzzle brake, dunkelgelb with olive and brown bands; no markings shown |
| LCVP at Gela, Sicily | NHHC photos via ibiblio (s181041c, d01788c, s180443c), [Combined Ops: Husky](https://www.combinedops.com/husky.htm) | 10.97 x 3.29 m, flat bottom, slab sides, steel bow ramp, coxswain aft, two gun tubs; transports with barrage balloons and destroyers off the beach |

## Still-review log

- Round 1 (all 26 middle frames): papers in S10-S12 hidden under the leather desk top (lowered the leather); brass coat hooks in S8 glowing white (non-metal material); sleeve crossing the lens in S6 (hand reversed, steeper camera); the Huelva houses back-culled and the agent floating in S15 (houses turned round, balcony rebuilt under him, a quay lamp added); the magnifier lens black in S19 (rougher glass plus emission); brick-like marble in S25 (new marble texture and fills); sky too bright in S14 (moon glow lowered, framing closer); hazy Sicily in S24 (sky, sun, fog and DOF reduced, camera closer); washed-out letter in S13 (lamp and exposure lowered); framing in S2, S3, S11, S17, S18 (new camera keys and planner positions).
- Round 2 (23 frames): S2, S4, S6, S8, S10, S11, S15 and S17 passed. Still wrong: one planner too big in S3, faces too close at the ends of S11 and S18, the start of S12 dark, S13 washed, sailors tiny in S14, the S19 lens black, S24 hazy, the S25 wall dark. All re-keyed or relit.
- Round 3 (16 frames): S11, S15, S18, S19, S24, S25 and S26 passed. Still wrong: the left face cut by the frame edge in S3 (planners brought 0.3 m nearer and 0.07 m closer together for this shot, wider lens; the room's back wall stops the camera going further); the cuff and chain in S12 black with white speckled edges (steel no longer treated as a mirror, so the lamps light it); the letter in S13 washed out and its body text nonsense words (dimmer lamp and real sentences on the letter and the bank letter); S14 night sky as bright as day, the sea reading as snow and the body leaving frame right (darker moon palette and sea, camera moved onto the moon line so the body drifts up the middle under the sailors).
- Round 4 (24 frames, including every shot not re-checked since round 1): S3 whole faces, S11 bank letter, S12 cuff and chain, S13 letter, S14 framing, S5, S7, S9, S16, S17, S20, S22 and S23 passed. Still wrong: S1 and S26 washed out (median 200-223, far over the 150 limit; dawn and grave skies, sun glow and exposure lowered); the end of S1 a sideways face filling the frame (push stops at head and life jacket); dark inkwells behind the S12 cuff with speckled white edges (glass roughness raised so the light post stops treating them as mirrors); the S14 sea still reading as snow (moon light on the water halved, the cards keep their own light); in S3 the laughing table hidden behind the planners (camera raised to 2.8 m so the table shows above their heads).
- Rounds 5-8 (S1, S3, S12, S14, S16, S24-S26): the sky colours were being shown as linear values, so every dawn and night sky came out near white or bright blue; dawn, night, Sicily and grave skies converted, and the sea's reflected sky warmed to match. S1 now median 143, S24 129, S25 124, S14 a dark night (median 31) with the moonlit water and the men readable. The closing sunrise (S26) stays at median 161-166 with the sun and its glitter path in frame; kept on purpose. The S3 wide lit up so the laughing table reads above the planners.
- Rounds 9-11 (after the audit fixes): S2, S16 and S17 passed; in S3 the nearer planner had moved to the frame edge and in S16 the body's head left frame right, both re-framed and passed in round 11.

## Checks before the render

- Camera bounds (`tools/mcam_check.ts`, camera plus probes against floors, walls, water, ground, desks and the map, every frame): CLEAN, closest 0.12 m (S18, desk).
- Numeric overlap check (`tools/overlap_check.ts`, written for this film: feet on the floor, casing, deck, balcony or sea bed; seated cards on chairs; the commander in his cupola; nobody inside the table or a desk): 1994 frames, 2900 poses, CLEAN.
- Picture audit (`tools/audit.mjs`, every third frame): first pass 214 of 665 frames flagged. Fixed: the S3 planners standing in the end of the table (moved back to 3.42 m); the two planners overlapping in depth in S2-S3 (the partner 0.3 m further back); the S16 body against the boat's hull (moved 0.3 m out); the S17 officers at the desk corners (moved behind the desk). Re-audit of S2-S3 and S16-S17 confirms.
- Flags kept on purpose: the major floating in the sea (S1, S14, S16) and the briefcase, chain and cuff at his wrist; the seated officers' cards against their chairs, the table, papers and runner in S2-S3; the fisherman's legs behind the gunwale (S16); the agent's mitten on the envelope (S20); the commander standing in the cupola (S22); the soldiers wading in the surf (S24); the agent touching the open shutter on the balcony (S15, contact only).

## Honesty items

- Some accounts say the chain ran through the coat's belt loop; the script and picture put it at the wrist.
- The life jacket follows the common retelling of the committal; my sources do not confirm it.
- The bank, theatre, fiancée's face, the fishing boat's name, the letters' wording and the telegram layout are invented. The real telegram wording is quoted in spirit ("the fish had swallowed the bait").
- The Huelva cemetery is inland; the sea view in the closing crane is invented.
- The dead man is never named. Hitler and Churchill are not shown; the German map room's general is a generic officer with no insignia.
- The panzers carry no markings and no flags appear on German vehicles or uniforms.
