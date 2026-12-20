# Cicero short, v1 (20 Dec 2026): NOTES

Owner picked idea #1 of five (Cicero, Demara, Garbo, Onoda, Piltdown) on 20 Dec 2026.
Script: `script_v2.txt` (v1 with the owner's change: no "and it all went down like this"; line 1 is now
"He sold the Nazis Britain's biggest secrets for a fortune. Then came the catch."). 158 words.

## Production (20 Dec 2026, on the owner's Windows PC)
- Voice: ElevenLabs v3, Alex, one take (`voice/take_v1.mp3`, 50.4 s), tightened at tempo 1.04 (`voice/voice_tight.wav`,
  48.3 s). Not checked word by word (no speech-to-text set up here).
- Film: `film/` (Remotion 4 + three.js, the locked look), 18 shots, six sets in `film/src/sets.tsx` (room, residence,
  bath, office in three dressings, camp print shop, corridor). New hand props in `heistprops.ts`: keys+wax, camera, film,
  fivers, fiver, lantern, jacket. 1483 frames, 49.4 s, 1080x1920 at 30 fps.
- Sound: `tools/sound.py` (original synthesised score in E hijaz at 100 bpm: frame drum, oud-like plucks, cello drone,
  reed line; drop on "Or so he thinks"; heavy press pulse after the war). Mix -14 LUFS, music bed about 12 LU under voice.
- Checks: stills of every shot reviewed in 4 rounds (framing fixes logged in git history). The per-frame picture audit
  (`audit.mjs`), cam_check and overlap_check were NOT run on this film; sample frames of the final render were reviewed.
  Web references per object were not logged for this film (period details from general knowledge).
- Invented for the picture: the valet's room heaped with notes, the bath scene staging, the Berlin desk and stamp
  "TRAP?", the bank clerk scene (dramatises "after the war he learned the money was worthless"), the corridor run.

Concept card (see `shorts/RESEARCH_VIRAL_SHORTS.md`):
1. Frame 1: a valet in white gloves polishing shoes; a drawer behind him overflows with banknotes.
2. Question: "how did it all go down?" (and later: is the fortune real?), on screen by 5 s.
3. Mechanism: the payment itself was forged by the Nazis (Operation Bernhard).
4. Escalating obstacles with labels: WAX KEY -> ROLL 1, 2, 3... (film counter) -> "TOO GOOD TO BE TRUE" stamp ->
   "OVERLORD" -> "DEFECTED" -> "1945".
5. Loop: closer "They paid him in fakes" answers line 1's "for a fortune".
6. Title: "He Sold the Nazis Britain's Secrets. They Paid in Fakes." / "The Spy Who Was Paid in Fake Money."

Twist chain (owner's multi-twist rule): valet steals from his master -> Germans pay a fortune -> Germans do not
believe the real secrets -> they ignore the D-Day plan -> a German defects, he escapes uncaught -> the fortune was
fake, forged by the side he worked for.

## Sources checked (web search, 20 Dec 2026)
- Elyesa Bazna, code name Cicero, valet of Sir Hughe Knatchbull-Hugessen, British ambassador in Ankara, 1943-44
  (Wikipedia; Warfare History Network; CIA "Footnote to Cicero").
- Wax impression of the ambassador's keys, made while he was bathing; photographed documents from the safe / a leather
  box (several accounts; who cut the keys differs - script does not say).
- Paid in British pounds, about 300,000 GBP by common count; most of it counterfeit, made by prisoners at
  Sachsenhausen camp (Operation Bernhard). Bazna himself denied the forgery claim in 1969 (Papers Past, "Spy Wants
  a Pension"); the mainstream account says forged. Script says "they paid their star spy with them" without a share.
- Berlin (Kaltenbrunner, Schellenberg, Ribbentrop) suspected a plant; the word "Overlord" appeared; the Germans never
  used it (CIA review).
- Nele (Cornelia) Kapp, secretary at the German embassy, went over to the Americans in April 1944; Bazna left the
  embassy and was never caught.
- After the war: moved to Munich around 1960, night watchman, sued West Germany (1962) and sought a pension (1969,
  rejected); died 1970.

## Not verified or dramatised (list for the delivery)
- "Night after night", "stacks", the film-roll counter are dramatised. "Runs the bath" is the valet's ordinary duty,
  consistent with the bath-time wax story.
- "Too good to be true. A trap." condenses the documented suspicion of a plant.
- "The valet quits, and vanishes": he resigned and was not arrested; he did not literally disappear (stayed in Turkey).
- Real people unnamed on screen (owner rule). No Hitler, no swastikas, no real logos; German side shown as plain
  grey uniforms and an eagle-free embassy.
