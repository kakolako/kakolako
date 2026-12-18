# The City the Ice Ate, v1

- **Render:** `shorts/renders/The_City_the_Ice_Ate_Alex_v1.mp4` (1080x1920, 30 fps, 1994 frames, 66.47 s)
- **Story type:** B, Inside the System ("you", present tense).
- **Voice:** ElevenLabs Alex (eleven_v3), 212 wpm.
- **Music:** original score made for this video (`audio/score_v1.wav`).

## Topic check

- **Hidden mechanism:** a glacier is not solid rock but a very slow river. Under its own weight the ice flows into any hole cut in it and closes it.
- **What looks wrong:** the Army chose ice *because* it seemed perfect, solid and invisible.
- **Sources:**
  - Atomic Heritage Foundation, Camp Century: https://ahf.nuclearmuseum.org/ahf/history/camp-century/
  - Popular Science: https://www.popsci.com/environment/us-army-arctic-city/
  - Task & Purpose: https://taskandpurpose.com/history/us-army-camp-century-greenland-cold-war.md
  - Wikipedia, Camp Century: https://en.wikipedia.org/wiki/Camp_Century
  - NASA JPL on the 2024 radar flight
  - Colgan et al. 2016 (GRL) on the waste and melt.

## Hooks

1. **Picked:** "The US Army hid a nuclear city inside a glacier, and the glacier started eating it."
2. "A glacier looks solid. In Greenland, one slowly crushed a secret nuclear city."
3. "The Army built a city under the ice so no one could find it. The ice found it first."

## Titles

The City the Ice Ate · The Base That Ice Swallowed · Why the Army's Ice City Was Doomed

## Script

| Time | Beat | Line |
|---:|---|---|
| 0-4 s | Hook | The US Army hid a nuclear city inside a glacier, and the glacier started eating it. |
| 4-13 s | Imagine | Imagine it's 1960. You're a soldier in Greenland, and home is a tunnel under the ice, with a cinema, a chapel, a barber, and a nuclear reactor humming down the hall. |
| 13-22 s | Offer | They call it a science station. The real plan is secret: four thousand kilometres of tunnels, and six hundred nuclear missiles nobody could find. |
| 22-25 s | False good | Ice is perfect, the engineers say. Cold, solid, invisible from the sky. |
| 25-35 s | Evidence | But something's wrong. The ceiling over your bunk is a little lower. The doorways are a little narrower. And the rails for the missile train start to bend. So you cut the walls back, and a few weeks later, you cut them again. |
| 35-39 s | Mockery | Your sergeant just laughs. "It's ice, kid. Ice doesn't move." |
| 39-46 s | Turn | Then, a few winters later, the Army gives up. They pull out the reactor and walk away, and the real plan stays secret for thirty years. |
| 46-56 s | Reveal | Here's what they missed. A glacier isn't rock. It's a river, flowing too slowly to see. Under its own weight, the ice creeps into every hole you dig, and slowly squeezes it shut. |
| 56-62 s | Found | Decades later, a NASA plane flew over with radar, and found the city still down there, a hundred feet under the ice. |
| 62-66 s | Closer | They left their waste in the ice, buried forever. But forever is melting. |

## Honesty note

**Real:**
- Camp Century, 1959-1967, with its cinema, chapel, barber and the PM-2A reactor (removed in 1964).
- Project Iceworm's plan for some 4,000 km of tunnels and about 600 missiles. It was a plan only, kept secret until 1997.
- The tunnels closing in, the walls being trimmed, and the rails deforming.
- The 2024 NASA radar flight.
- The waste left in the ice.

**Invented or simplified for the drama:**
- The soldier, the sergeant and his line, the engineer and the technician.
- The missile train scenes. The trains and missiles were never built; they're shown as the plan, with invented missile designs and no markings beyond a stencil.
- The ICEWORM folder, its stamp and the drawer.
- The reactor vessel lifted straight up on a crane.
- The crushed-tunnel interior "today".
- The radar picture. It's a stylised glowing grid, not the real radar image.
- The camp's layout is approximate.

**Not verified:** how often the walls were trimmed.

## Checks

- **Camera bounds**, every frame (`film/tools/icam_check.ts`): CLEAN.
- **Still review:** 6 rounds. Every shot was checked at its start and middle, and the problem shots at their ends (log in `film/PRODUCTION_BRIEF.md`).
- **Per-frame card overlap audit:** not run. Overlaps were checked on stills only.
- **Mix:** -14.0 LUFS integrated, peak -1.6 dBFS. Score and effects are ducked under the voice.
- **Not checked:** how the voice and effects sound (they were checked by measurement only), and word-for-word transcription of the narration.
