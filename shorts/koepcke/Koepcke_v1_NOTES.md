# Koepcke short, script v1 (19 Dec 2026): NOTES

Concept card (see `shorts/RESEARCH_VIRAL_SHORTS.md`):
1. Frame 1: a girl strapped to a row of seats falling through clouds, calm face.
2. Question: "what did her father say?" (spoken line 1, shown as a question mark on screen by 5 s).
3. Mechanism: "follow the water" (stream, bigger stream, river, people). Answer lands in the payoff, last ~15 s.
4. Obstacles with on-screen counters: DAY 1, DAY 4, DAY 8, DAY 11.
5. Loop: closer ("one sentence brought her home") echoes line 1 ("one thing her father said").
6. Title candidates: "She Fell 3 km. Her Father's One Rule Saved Her." / "The Rule That Brought Her Out of the Amazon."

Hybrid with CHANNEL_STYLE.md: line 1 is the outcome without the how or why (owner rule) AND a concrete image plus
an open question (new concept). "Rewind to 1971." replaces the long bridge. Owner has not yet confirmed the new
first-line rule.

## Sources checked (web search, 19 Dec 2026)
- 1971, LANSA Flight 508 over Peru, 17-year-old, sole survivor, about 92 aboard, storm broke the plane apart.
- Fell about 3,000 m (10,000 ft) strapped to her seat row; the row is thought to have landed in dense foliage.
- 11 days alone (Spektrum, Irish Times); one source says she followed the river for 10 days. Script says "eleven
  days after the fall".
- Her father's advice: follow water; a small stream joins a bigger one and finally you meet help.
- Wound on her arm was infested with maggots (botfly larvae in some accounts); she treated it with petrol, her father
  had done the same to the family dog. Not used in the script (kept out to stay family-friendly).
- Rescue: an empty palm-roof shelter built by forest workers; workers took her out by canoe. Sources differ on
  "fishermen" and "forest workers". Script says "men working in the forest".

## Not verified or dramatised (list for the delivery)
- Not found in the sources: "loggers", "Tournavista" (not used). Exact injuries (broken collarbone, swollen eye) are
  from memory and NOT in the script.
- "Day 1 / Day 4 / Day 8" counters are dramatised markers for time passing, not documented dates.
- Real person: unnamed in the film and the captions (owner's rule). Passengers shown only as silhouettes, nothing
  graphic. No real airline logo.
- Hook "lived because of one thing her father said" is a simplification: the fall itself she survived by luck;
  the rule is what got her out of the jungle. Say so in YOUTUBE.md description.

## Production (19 Dec 2026)
- Voice: ElevenLabs v3, one take (`voice/take_v1.mp3`), tightened (`voice/voice_tight.wav`, 39.0 s). Not checked word by word (no
  speech-to-text in this environment); the words in `film/src/words.json` come from the take's own alignment.
- Film: Remotion 4 + three.js, the locked flat-paint look (`film/`). 22 shots, three sets: open air (the turboprop, a storm, the
  tumbling seat row), the cabin, the rainforest (crash clearing, creek widening to stream and river, palm hut, dugout canoe, village).
  About 40.3 s, 1080x1920 at 30 fps.
- Score: original, fully synthesised, A minor at 96 bpm: soft kick pulse from 0.3 s that stops only for the one-second hush on
  "stopped", charango-style pluck arpeggio, strings, breathy pan-flute theme, storm toms, a rising major finish (`tools/score.py`).
- Mix: voice -14 LUFS, bed ducked about 11 LU under the voice (`film/tools/kmix.py`), loudnorm -14 LUFS, peak under -1.2 dBTP.

## Invented or dramatised in the picture (list for the delivery)
- The yellow dress (colour marker), the blond ponytail, the cabin layout and the two other passengers beside her.
- The day counters DAY 3 / 6 / 9 / 10 / 11 on screen (time passing, not documented dates).
- The wound is a stylised red graze with flies, nothing graphic; the "maggots" in the narration are not shown.
- Her father's memory scene (khaki clothes, slouch hat, by a creek) is imagined; the rule itself is from the sources.
- The place: a lowland tributary, a palm hut on stilts, a dugout canoe and a village. Not a real location.
- Rescuers are two unnamed men in simple clothes; sources differ on whether they were loggers or fishermen.
- Narration says "eleven days after the fall"; the film compresses her trudging, wading, swimming and resting into seconds.
