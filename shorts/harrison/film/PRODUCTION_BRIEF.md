# Production brief: "The Carpenter Who Beat the Stars" (v4 method)

John Harrison and the marine chronometer: the longitude problem, told as a Ridiculed Genius short (Type A), 65.9 s.

---

## 0. Standing instructions

| # | Instruction | Done? | Where it shows |
|---|---|---|---|
| 1 | Objects as close as possible to the originals | [x] | H4 (silver pair case, white enamel dial, pierced foliate hands, the curb), H1 on its rocking stand, H3 in its gimballed case, the 1714 Act, Georgian chairs and candelabra, the two-decker of S1/S5 and the 1707 red ensign |
| 2 | Inspiration taken from the web | [x] | Section 2 lists the references per object |
| 3 | Python + three.js, time taken | [x] | 4 still rounds plus per-set rounds (section 5); sound and contact sheets in Python |
| 4 | Detailed object renders | [x] | Lathe, tube and extruded geometry for chairs, candelabra, wheel trains, the hull and rig |
| 5 | Sky and relevant objects properly rendered | [x] | Sky shader per look (storm, moon, dawn); octagon room windows with moon/day views; the stern-window seascape |
| 6 | Additional details in the background | [x] | Almanac wall, clock parts on shelves, judges' papers, the globe, the cabin's gun under canvas, sea chest and bottle rack |
| 7 | Depth of field, always | [x] | Every camera key sets `ap` (and `fd` where focus is off the look point) |
| 8 | Proper textures | [x] | Procedural plates with bump: oak, mahogany, baize, chequer floor, plaster, the engraved pillar plate, hull paint and wales |

Extra instructions from the user (verbatim): "da su scene kao iz multimilionerske firme koja se bavi animacijom i kodiranjem"
(Spotify short, applied again here); "keep the score, start on the scenes".

---

## 1. Basics

- **Topic:** the longitude problem; John Harrison's sea clocks H1-H4; the 1761-62 Jamaica trial; the bimetallic compensation curb.
- **Story type / length:** Type A, Ridiculed Genius, 65.9 s, 28 shots.
- **Era, place:** England 1714-1773 (Harrison's workshop, the octagon room), HMS Deptford 1761-62, Cook's Resolution 1772-75.
- **Voice:** ElevenLabs "Alex" (eleven_v3), 226 wpm after a 1.16x speed-up; score original, synthesised in Python.
- **Project folder:** `shorts/harrison/film`.
- **Output file:** `renders/The_Carpenter_Who_Beat_the_Stars_Alex_v1.mp4`.

---

## 2. Hero objects: reference research

| Object | References looked at | Real size | Parts modelled | Materials | Period details | Changed for the story |
|---|---|---|---|---|---|---|
| H4 / K1 | RMG H4 PDF (rmg.co.uk/sites/default/files/import/media/pdf/H4.pdf); RMG K1 (rmg.co.uk/collections/objects/rmgc-object-79143); Quill & Pad on K1 | 13.2 cm across | silver pair case, bow and pendant, white enamel dial with Roman hours and Arabic minutes, pierced foliate hour/minute hands, seconds hand | silver (metal 0.9), enamel, blued steel | the foliate centre ornament on the dial | K1 drawn with the same model as H4 (Kendall's copy was close to identical) |
| H4 movement (S21-S22) | RMG H4 PDF; blogs.rmg.co.uk/longitude/2014/06/30/decoding-harrison; Wikipedia "Hairspring" | (scaled up as a set) | pillar plate with perlage and signature, pillars, train wheels with jewels, fusee and chain, balance with 3 arms, flat spiral spring, crown wheel, pierced cock with diamond endstone, the curb (brass outside, steel inside, riveted) and its two pins | brass, steel, blued screws, rubies | "John Harrison & Son A.D. 1759" engraved | the balance and spring scaled up for reading; heat drawn as a glow |
| H1 | RMG "Harrison's clocks" (rmg.co.uk/stories/time/harrisons-clocks-longitude-problem); Smithsonian "Innovation in England" | about 0.6 m tall | linked bar balances, four dials, brass frame | brass, mahogany case | grasshopper-era wooden-wheel lineage | the rocking cradle that shows "at sea" is invented |
| H3 | RMG Harrison stories; EBSCO John Harrison (19 years) | about 0.6 m | gimballed glass and brass case, two large wheels-balances, dial plate | brass, glass | | |
| Longcase clock (workshop) | Science Museum Group co8557977 (oak and lignum vitae) | 2 m | hood, trunk, dial, pendulum window | oak | wooden movement maker's trade | |
| The 1714 Act | Wikipedia "Longitude rewards"; St Andrews MacTutor "English attack on the Longitude Problem" | foolscap | title, REWARD £20,000, "to be determined to Half a Degree", LONDON 1714 | paper with printed text | long-s style title, Anne Regina | layout simplified |
| Octagon room | waymarking: Octagon Room, Flamsteed House | about 9 m across | eight faces, tall sash windows, pilasters, sconces, coffered ceiling rings | plaster, white paint, parquet with mirror pass | Wren interior | used as both the Board's hall and the King's test (the King tested H5 at Kew, not here) |
| Chairs, candelabra | Chippendale and Georgian silver references (design-library images) | seat 0.45 m | Marlborough legs, H-stretchers, cupid's-bow crest, pierced splat; candelabra with gadroons, scrolled arms, drip pans | mahogany, damask, brass nails, silver | | |
| HMS Deptford / two-decker | Wikipedia HMS Deptford; shipindex; USNI museum report; RMG 1707 Scilly blog | 32-36 m | lofted hull, wales, gunports, quarter galleries, transom with lanterns, lion figurehead, masts, yards, shrouds with ratlines, stays, square sails, jibs, spanker | ochre and black paint, canvas | red ensign 1707-1801 (first Union, no St Patrick's saltire) | liveries simplified; the S1/S5 ship stands in for Shovell's fleet |
| Chart, dividers, log | storymaps arcgis (longitude history); worldhistory.org/article/2197 | | the chart with degree grid, dividers with steel points, parallel rule, the open log with dated entries | paper, brass, ebony | "H.M.S. Deptford, Novr. 18th 1761" | log text written for the story |

---

## 3. Sets

| Set | Shots | Realism effects | Checked |
|---|---|---|---|
| Sea (storm, moon, dawn) | S1, S5, S14, S25, S26 | rain, spray, whitecaps, hull foam and wake, lightning, glitter path | [x] round 4 |
| Workshop (day, night, low, dawn) | S3, S8, S9, S11, S12, S13, S28 | sunbeam on the noon line, dust motes, candle | [x] |
| Octagon room (night, day) | S2, S6, S7, S10, S18, S19, S23, S24, S27 | mirror floor, candles, the globe's glowing wedge | [x] |
| Great cabin (night, day) | S4, S15, S16, S17, S20 | the roll, the swinging lantern, stern windows | [x] round 4 |
| Inside the watch | S21, S22 | heat glow, the curb bending, motes | [x] |

---

## 4. Shots, light and depth of field

Every key sets `ap` (8-16); wides on the sea 5 (focus 42-50 m). Each shot's visible light: S1 stern lanterns; S2 candle and the
Moon; S3 workshop candle; S4 cabin lantern; S5 lightning; S6-S7 candelabra; S8-S13 the workshop window or candle; S14 the Moon;
S15-S16 the lantern; S17 Jamaica sun in the windows; S18-S19 candelabra; S20 the lantern pool on the chart; S21-S22 the hot spring
and the cock's jewel; S23-S24 the day windows; S25-S26 the dawn sun; S27 the stars; S28 first light.
No POV shots. No small-space shots below 1 m (the cabin is 6.8 x 4.4 m).

---

## 5. Still-review log

| Round | Frames | Problems found | Fixes made |
|---|---|---|---|
| hall2 | hall shots | S6 the fortune read as a wall; S18 back of head hid the judge; S23 Harrison at the edge, the King's watch over his mouth | S6 re-aimed; S18 wider over-the-shoulder; S23 moved |
| S23 black | 1640, 1700 | 95% black frames | the per-shot environment probe captured NaN: NaN guard in the depth-of-field pass, fixed probe points per set |
| shop3 | S3, S8, S9, S28 | S9 sun not visible | sun disc placed in front of the view backdrop, low camera |
| sea1 | S1, S5, S14, S25, S26 | grid glitter, huge foreground caps, S5 too close, spray a cloud, S26 skylight and boom in the lens | procedural ripple normals, caps reduced, camera pulled back, droplet spray, deck furniture moved |
| r3 (watch) | 1465-1615 | heat turned everything red; the curb read as a yellow beam | heat toned down; S22 staged from above, layers thickened |
| cab1 | cabin | faces cut, the lantern in front of faces, S20 missed the watches | lantern raised to 2.12 m over the log end; S4/S15/S17 pulled back to 1.9-3 m; S20 re-laid with both watches and labels |
| cab2, sw2 | cabin, sea, watch | S17 push cut both faces; quill over the SHIP watch; S26 Cook held no watch; S5 blotchy foam | S17 push reduced; quill moved; K1 added to Cook's hand; lacy whitecaps |
| r4 | every shot | S2 astronomer, S8 Harrison and S10 the judge cut at the frame edge; S23 King's watch | S2, S8, S10 reframed; King holds the watch out beside his face, Harrison moved right |

Checks: `tools/cam_check.ts` (camera against rooms, tables, plates, water and the moving hull, every frame): clean.

---

## 6. Sound

- [x] `node tools/dump_cues.mjs` → `voice/cues.json`
- [x] `python3 tools/hmix.py`: the approved score, whooshes into every cut, storm beds (muffled in the cabin), the strike on "rocks", creaks, guineas, sea swell, watch ticks
- [x] Voice -14 LUFS; full mix -13.9 LUFS, true peak -1.3 dBTP, LRA 1.4
- [x] Stems kept: `voice/stems/sfx.wav`, `../audio/score_v1_stems`, the clean voice `../voice/voice_tight.wav`

---

## 7. Honesty note (what is invented)

- The 1707 wreck is shown as one ship on rocks; the Scilly disaster's link to longitude is debated (RMG blog says so).
- The mocking astronomer's line and the judges' lines are dramatised; the Board members are left unnamed.
- H1's rocking cradle, the King's test staged in the octagon room (George III tested H5 at his Kew observatory), the sun disc on
  the workshop backdrop, ship liveries and the cabin layout are invented or simplified.
- "Parliament finally paid" refers to the 1773 award of £8,750; Harrison never received the Board's full prize.
- K1 is drawn with the H4 model.
