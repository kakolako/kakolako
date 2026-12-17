# The App That Ran on Pirates — v1 notes

**Render:** `/home/user/kakolako/shorts/renders/Pirate_Engine_Alex_v1.mp4`, 1080x1920, 30 fps, 63.4 s, h264 crf 17, AAC 256k.
**Type:** A, Ridiculed Genius. **Voice:** ElevenLabs "Alex" (eleven_v3), tightened 1.14x to 224 wpm.
**Music:** the user's own track, 0:00–63.4 s, fading out from 61.9 s, before its vocal at 1:05. Licensing of the track is the user's responsibility.

## Topic check (sources)
- P2P engine: Kreitz & Niemelä, *Spotify — Large Scale, Low Latency, P2P Music-on-Demand Streaming*, KTH 2010. Only 8.8% of data came from Spotify's servers; median start-up latency was 265 ms.
- P2P removed from the desktop client in 2014 (TechCrunch, 17 Apr 2014).
- Founded in 2006 by Daniel Ek and Martin Lorentzon; launched in October 2008.
- The major labels got about 18% of the company for about €8,800 (Network World; Music Business Worldwide).
- The name came from Ek mishearing Lorentzon (How-To Geek, citing Ek).
- The beta reportedly used pirated MP3s, some from The Pirate Bay. This comes from the book *Spotify Untold* (Carlsson & Leijonhufvud) via TorrentFreak and Gizmodo. Narrated as "the story goes".
- Pirate Bay raid: 31 May 2006. Afterwards the site grew from about 1M to 2.7M users (TorrentFreak; Wikipedia, "The Pirate Bay raid").

## Honesty note
- Invented, for drama: the bosses' lines ("Pirate Bay... in a suit", "Fine. Take the songs."), the laughing scene, the cake, the cash piles, the stopwatch, the whiteboard of names, the calendar.
- "Two years stalled" is approximate (2006 founding to the 2008 launch).
- The founders are not named or drawn as likenesses. No Spotify or Pirate Bay logos appear: the word "Spotify" is set in a generic hand-written font, and the green is a generic green.
- Nothing is taken from Netflix's *The Playlist*: no scenes, no dialogue, no structure.

## Hooks offered
1. "The app that saved the music industry started out playing songs grabbed from pirate sites."
2. "A 23-year-old built a music app that secretly turned your computer into a pirate."
3. **(chosen)** "Police raided Sweden's biggest pirate site in 2006. That same year, two guys started a company built like it."

## Titles
*The App That Ran on Pirates* · *Spotify's Secret Pirate Engine* · *The Song That Started in 0.25 Seconds*

## Shots (25)
S1 server-hall raid · S2–3 the coder's office at night · S4–7 the label boardroom at dusk (laughter, the pitch slides, STOLEN) · S8 pirate files on the CRT · S9 "in a suit" · S10–12 the whiteboard of names → SPOTIFY · S13 the calendar flips and the cash burns · S14–15 the hall grows, the user counter · S16 the CD tower falls · S17 the contract slides down the table · S18 launch · S19 the cake with an 18% slice · S20 €8,800 · S21–22 into the PC tower, the 0.25 s stopwatch · S23–24 old-town Stockholm, green P2P arcs window to window, the server building's thin trickle · S25 dawn.

## Sound
- Voice normalised and mixed with the music, which is ducked by sidechain from the voice (-5.5 dB, threshold 0.04, ratio 3, attack 30 ms, release 500 ms). The music sits about 12 LU under the voice.
- Soft pink-noise whooshes, felt more than heard, at -27 dB on each cut.
- Final mix: -13.9 LUFS integrated, true peak -2.5 dBFS, LRA 1.3.

## Checklist
| Check | Result |
|---|---|
| Hook in under 6 s | pass (5.2 s) |
| Twist near the middle | pass (32 s, 51%) |
| Pace 200–230 wpm | pass (224) |
| Captions one word, Inter 900 | pass |
| Camera never inside a solid (`cam_check`) | pass, all frames |
| Picture overlap audit (`audit.mjs`) | **not completed**: it hit the time limit in this container |
| Transcription check of the voice take | **not possible**: no STT permission on the key, and Whisper is blocked |
| Loudness -14 LUFS, true peak under -1 dBFS | pass |
| Stills reviewed for every set | pass (server hall, office, boardroom, city) |
