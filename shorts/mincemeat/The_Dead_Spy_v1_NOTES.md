# The Dead Spy v1: notes

Render: `shorts/renders/The_Dead_Spy_Alex_v1.mp4`. 1080x1920, 30 fps, 66.5 s. Voice: Alex (ElevenLabs v3). Score: original spy-thriller score (`tools/score.py`).
Full production brief: `PRODUCTION_BRIEF.md`. Shot list: `SHOTLIST.md`.

## Topic check

- **Hidden mechanism:** a lie is believed when it is turned into a whole life. Britain did not forge one letter; it forged a man, down to small details nobody would bother to invent (love letters, used theatre tickets, a bank's complaint about an overdraft). The enemy's own spies did the rest.
- **What looks wrong:** Britain's most important "agent" of 1943 was a corpse.
- **Verified:**
  - **The body:** a homeless man who died in London and whom nobody claimed was given a false identity as a Royal Marines officer.
  - **The pocket litter:** love letters and a photograph of an invented fiancée, theatre ticket stubs, and a letter from a bank about an overdraft.
  - **The briefcase:** chained to the body, carrying letters between senior British generals that named Greece (and Sardinia) as the target and Sicily as the cover.
  - **The drop:** the submarine HMS Seraph put the body into the sea off Huelva, Spain, on 30 April 1943; a local fisherman found it.
  - **Spain:** officially neutral, with German intelligence officers active in Huelva and Madrid. The Spanish authorities returned the briefcase to the British about two weeks later, apparently unopened.
  - **The check:** British examination showed the letters had been taken out, read and resealed.
  - **The result:** German forces were sent to Greece and Sardinia; the message to Churchill read "Mincemeat swallowed rod, line and sinker". The Allies landed in Sicily on 10 July 1943 and took the island in 38 days.
  - **The grave:** the man is buried in Huelva under his false name.
- **Sources:** Wikipedia "Operation Mincemeat"; NPR "Dead Man Floating"; National WWII Museum; Imperial War Museums "The war on paper"; History.com; History.co.uk; London Review of Books "Whose Body?"; Mental Floss; Royal Navy Museums (HMS Seraph); CWGC (Huelva cemetery). Every URL, and the object references, are in `PRODUCTION_BRIEF.md`.

## Hooks

1. **(used)** "In 1943, Britain's best spy was already dead."
2. "To fool Hitler, Britain gave a dead man a fake name, a fiancée and a briefcase full of lies."
3. "The most important British officer of 1943 never existed. Only his body was real."

## Titles

- The Dead Spy (used)
- The Corpse That Fooled Hitler
- Why Hitler Trusted a Dead Man

## Script

| Beat | Line |
|---|---|
| Hook | In 1943, Britain's best spy was already dead. |
| Ridicule | The plan sounded insane. A corpse? Carrying fake secrets? Hitler would never buy it. |
| Setup | You see, the Allies were about to invade Sicily, and it was so obvious, anyone but a fool would guess it. So Britain needed Hitler looking somewhere else. |
| Body | They found a homeless man who had died alone in London. Nobody claimed him. So they gave him a new name, a uniform, and a whole life. |
| Life | Love letters from a fiancée who didn't exist. Used tickets from a London theatre. An angry letter from his bank about money he owed. |
| Briefcase | And chained to his wrist, a briefcase with secret letters between generals: the real target was Greece. Sicily was just a trick. |
| Drop | One night in April, a submarine slipped him into the sea off Spain. Spain was neutral, but full of German spies. |
| Wrong | A fisherman found him at dawn. But two weeks later, Spain handed the briefcase back to the British, still sealed. Had nobody read it? |
| Turn | Then the British checked the letters. They had been opened, read, and carefully sealed again. |
| Reveal | Hitler fell for it. He sent tanks and troops to Greece and Sardinia. A message reached Churchill: the fish had swallowed the bait. |
| Payoff | In July, the Allies landed in Sicily and took the island in thirty-eight days. |
| Closer | He was buried in Spain under a name that wasn't his. Nobody noticed him alive. Dead, he fooled Hitler. |

The wrong-way beat (the fisherman, then "still sealed. Had nobody read it?") runs from 61% to 67% of the film, and the turn ("Then the British checked") lands at 70%. The last word ends about 1.0 s before the film does.

## Honesty note

- **Unnamed on purpose:** the dead man is never named, and neither is his false identity. Hitler and Churchill are not shown; the German general in the map room is a generic officer with no insignia, and no swastikas appear anywhere. The panzers carry no markings.
- **Simplified:** some accounts say the chain ran through the coat's belt loop; the script and picture put it at the wrist. The real telegram's wording ("swallowed rod, line and sinker") is shown on the telegram; the narration paraphrases it as "the fish had swallowed the bait".
- **Not confirmed in my sources:** the life jacket on the body follows the common retelling.
- **Invented or dramatized:**
  - All characters are invented and unnamed: the two planners, the admiral and his officers, the submarine's crew, the fisherman, the German agent in Huelva, the Spanish naval officer, the British attaché, the German general, the panzer commander and the soldiers at Gela.
  - The laughter at the meeting, the bank's name and wording, the theatre, the fiancée's face, the letters' wording and the telegram layout.
  - The Huelva cemetery is inland; the sea view in the closing crane is invented.
- **Rounded:** "two weeks later" for the return of the briefcase in mid-May.

## Checks

- **Still reviews:** eleven rounds, logged in `PRODUCTION_BRIEF.md`; a still of every shot was reviewed after the last fixes.
- **Camera bounds:** `film/tools/mcam_check.ts` found no camera inside a floor, wall, desk, the map, the ground or the water (closest 0.12 m).
- **Overlap checks:** `film/tools/overlap_check.ts` is clean; `film/tools/audit.mjs` ran on every third frame. The real faults (planners in the table end, the planners overlapping each other, the body against the boat, the officers at the desk corners) are fixed; the flags kept on purpose are listed in the brief.
- **Final video:** h264 1080x1920 at 30 fps, 1994 frames, 66.47 s; AAC 256k. Loudness -14.2 LUFS, LRA 2.0 LU, true peak -1.5 dBFS. 26 frames sampled across the film (one per shot) match the words spoken at those moments.
- **Not verified:**
  - The narration word for word (no transcription available here).
  - How the voice, the score and the effects sound (checked only by measurement).
  - Motion, seen only in stills and sampled frames.
