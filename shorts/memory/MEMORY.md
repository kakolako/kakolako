# Shorts channel memory (sessions 1-2, 17-20 Dec 2026)

Read this first in every new session, on any computer (cloud or the owner's Windows PowerShell).
Start with "0. Current state", then the newest sections (20-22), which win where they differ; the rest is the history. The word-for-word conversations are in
`shorts/memory/SESSION_LOG.md` (session 1, then session 2 at the end).
All work is on the git branch `claude/awesome-curie-4g9oml` of `kakolako/kakolako` (it contains all of
`claude/charming-cray-9gxdia` plus session 2).

## !! NO PUBLISHING (owner's order, 24 Dec 2026, overrides everything below)
- The owner publishes every video BY HAND. Never publish, upload, schedule or offer to schedule. Forget the old schedule.
- Zapier workflow `01a2953c-9281-71f6-b70d-18a571c4ed1e` was DISABLED on 24 Dec after it posted Sandwich Heist at 18:00 as planned
  earlier. Do not enable it. Every note below about 9:00/18:00 uploads, `lib/schedule.ts` or dates for videos is history only.
- Our job ends with: the finished mp4 plus title and description text.

## 0. Current state (20 Dec 2026, end of session 2)

- **Channel:** the owner moved to a NEW channel **LanternFox** (@lantern_fox, id UCYQcjrBw7WYnMgz6Z0UETRw), opened
  20 Dec, 0 videos. Old channel FABLO (@fab_lo12) is abandoned. Branding kit: `shorts/channel/` (fox-with-lantern logo,
  tile banner, description in CHANNEL_KIT.md).
- **Videos ready:** Koepcke (`shorts/koepcke`, 40 s) and van Meegeren (`shorts/meegeren`, 52 s) are the newest, in
  the new style; plus six older cuts (Ghost Army, Heist, Syrup, Harrison, Spotify, Dead Spy). Renders are NOT in git;
  only Koepcke and van Meegeren renders existed in the cloud container (sent to the owner as attachments).
- **Zapier (owner's preferred tool for anything recurring):** connected apps YouTube (LanternFox), Gmail, Google Drive
  and Google Sheets, all on the channel's Google account ("novi yt").
- **Drive:** folder "Lantern Fox - za objavu" (id 1Q9QWDlw6e0lL9Q_ZkTu7ai_yqSbN_kQw). The owner uploaded 7 videos into
  its subfolder "VIdeo (1)", but as WhatsApp copies (576x1024, ~8 MB, blurry): van Meegeren, Spotify, Harrison, Syrup,
  Heist, Ghost Army, Dead Spy (Koepcke missing). File IDs and the planned order are in `shorts/channel/upload_queue.csv`.
  Advise re-uploading the full 1080x1920 originals.
- **Daily auto-upload: CANCELLED by the owner (24 Dec), see the top.** Old note: Old sheet "Lantern Fox - red
  objava" (id 1CAbjZPy7b4DLjF9IVPH5DJqdm5YUdc6wRex0I6n3-FA) has outdated rows; replace it with upload_queue.csv
  (rows keyed by Drive file ID). Then build the Zap workflow (Schedule everyDay 9:00 AM, timezone_override
  Europe/Rome = same time as Zagreb) per section 15, test one upload as PRIVATE, show the owner, then enable.
- **Open question to the owner:** re-render the six older videos in full quality (about 30 min each)?

---

## 1. Who and how

- The owner runs the YouTube channel **FABLO** (handle `@FAB_LO12`, link youtube.com/@fab_lo12), opened 5 Nov 2026.
- **Reply in Croatian.** Scripts, narration, titles and descriptions are in **English**.
- The owner likes short, clear answers, step by step ("korak po korak"), and says "ajmo dalje" / "kreni dalje" to
  move on. When they say "kreni sam" (go on your own), work through the queue without asking.
- Quality bar from the owner: scenes "like a multi-million animation and coding company".
- The owner uploads from a **phone**. In the YouTube app the Shorts caption field becomes the title, so they asked for
  descriptions of **at most 100 characters, hashtags included**.
- Never put the owner's email or personal details into external requests, files or commits.
- I cannot open the owner's YouTube Studio or computer. I can read public YouTube pages (www.youtube.com was added to
  this environment's allowed hosts on 19 Dec 2026), including the player API at
  `https://www.youtube.com/youtubei/v1/player` (gives length, views, publish date, isFamilySafe per video).

## 2. Standing rules for every new video

1. **The skill:** `master-animated-shorts` (copy in the repo at `.claude/skills/master-animated-shorts/`; its
   `brand.json`: no channel name in videos, no host, voice ElevenLabs "Alex" `yl2ZDV1MzN4HbQJbMihG`, model
   `eleven_v3`, English, American, commercial use confirmed; 1080x1920 at 30 fps; projects in `shorts/`, renders in
   `shorts/renders/`).
2. **Flash-forward structure (owner's rule from 19 Dec, see `shorts/CHANNEL_STYLE.md`):** the first line says what the
   video is about (the outcome as a headline, never how or why) and ends with a bridge like "...and it all went down
   like this." Then rewind with a time cue, tell the story with an open question or cliffhanger every 5-8 s, and
   explain everything only in the **last 10-15 s**. The closer echoes the first line.
   Owner's example: "They robbed the biggest diamond bank in Europe and it all went down like this."
3. **Length: about 45-50 s** for YouTube. (Earlier the owner asked for at least 62 s; on 19 Dec we moved to 45-50 s
   because viewers left around 36 s. YouTube Shorts have NO 60 s minimum for money; the over-1-minute rule is
   TikTok's Creator Rewards. If TikTok is ever used, make a second 62 s+ version.)
4. **Topics:** the owner wants gripping stories. War and history are fine, but they do not have to be: true
   anecdotes from life and recent events are welcome (they liked the Antwerp heist). Ideas that felt "boring" to the
   owner: the red paperclip trade, the Pepsi jet, McDonald's Monopoly fraud, the lottery couple, the Twitter hack, the
   Louvre heist. Best performers so far were weird secret military projects (pigeon-guided bomb, Iceworm).
5. **Music:** a new original score for every video, each in a different style from the last. The owner wants a
   steady pulse that keeps the viewer hooked ("stalna doza dopamina"), under the voice but clearly there. They said
   a score was "too happy" for a war topic and asked for "documentary type" instead; they asked twice to change a
   score that sounded like earlier ones. For Spotify they insisted on their own uploaded song.
   Mix: voice -14 LUFS, music ducked by the voice (sidechain 0.04 / 3:1 / 30 ms / 500 ms), music bed about
   11-12 LU under the voice, final -14 LUFS, true peak under -1 dBTP.
6. **Hashtags:** never #stickman (our characters are not stickmen). Use #history #truestory #ww2 #truecrime
   #science #animation #shorts as the topic fits.
7. **Upload advice given:** one Short per day at about the same time; a new upload only after the previous one has
   had 24 h alone; judge a video after 24-48 h, not after 1 h; for a re-upload, set the old copy to private (never
   delete); audience "not made for kids"; no age restriction.

## 3. The channel's videos (as of 19 Dec 2026, evening)

| Video | Project folder | v1 render | 45 s cut (upload file) | YouTube |
|---|---|---|---|---|
| Pigeon-guided bomb ("Birdbrain Bomb") | made in another chat, not in this repo | Birdbrain_Bomb_Alex_v1.mp4 | none | public, 1,389 views, published 17 Dec, title "Crazy story about pigeons and bombs!?!#story #stickman" |
| The City the Ice Ate (Camp Century / Iceworm) | `shorts/iceworm` | The_City_the_Ice_Ate_Alex_v1.mp4 (66.5 s) | none, keep as is | public, 1,391 views, published 18 Dec, title "The US army hid a nuclear city inside a glacier. #stories #stickman #story". Studio: 70.6 % viewed vs 29.4 % swiped, average view 0:36 of 1:06 |
| The Dead Spy (Operation Mincemeat) | `shorts/mincemeat` | The_Dead_Spy_Alex_v1.mp4 (66.5 s) | The_Dead_Spy_Alex_v2_45s.mp4 (46.8 s) | re-uploaded 19 Dec 17:52 UTC as video `wsvVjIUo4X0`, title "1943: Britain sent a dead man with fake secrets to fool Hitler. #history  #ww2 2 #truestory #shorts" (stray "2"). YouTube reports it as **67 s long**, i.e. the old v1 file; the owner says they uploaded the new one. Asked them to check the length in Studio (0:47 new, 1:07 old). 2 views after 1 h |
| The Army Made of Balloons (Ghost Army) | `shorts/ghost` | The_Ghost_Army_Alex_v1.mp4 | The_Ghost_Army_Alex_v2_45s.mp4 (45.5 s) | old copy private; cut not yet uploaded (day 2) |
| The Heist Ruined by a Sandwich (Antwerp 2003) | `shorts/heist` | The_Sandwich_Heist_Alex_v1.mp4 | The_Sandwich_Heist_Alex_v2_45s.mp4 (48.2 s) | old copy private; cut not yet uploaded (day 3) |
| The Deadly Wave of Syrup (Boston molasses 1919) | `shorts/molasses` | The_Wave_Made_of_Syrup_Alex_v1.mp4 | The_Wave_Made_of_Syrup_Alex_v2_45s.mp4 (47.8 s) | old copy private; cut not yet uploaded (day 4) |
| The Carpenter Who Beat the Stars (John Harrison) | `shorts/harrison` | The_Carpenter_Who_Beat_the_Stars_Alex_v1.mp4 | The_Carpenter_Who_Beat_the_Stars_Alex_v2_45s.mp4 (46.7 s) | old copy private; cut not yet uploaded (day 5) |
| Spotify's Secret Pirate Engine | `shorts/spotify` | Pirate_Engine_Alex_v1.mp4 (had black blocks in shot 7, frames 399-475) | **Pirate_Engine_Alex_v3_45s_song.mp4** (46.8 s, the owner's own song, black blocks fixed). v2_45s has an original electro-pop score instead, kept as an option | old copy private; cut not yet uploaded (day 6) |

Upload text for each cut is in `shorts/<project>/short/YOUTUBE.md`. The 100-character captions given to the owner:

1. `1943: Britain sent a dead man with fake secrets to fool Hitler. #history #ww2 #truestory #shorts`
2. `1944: US artists fooled the German army with rubber tanks. #history #ww2 #truestory #shorts`
3. `Thieves robbed Antwerp's diamond vault. A sandwich gave them away. #truecrime #history #shorts`
4. `1919: a wave of molasses flooded Boston and turned to glue. #history #truestory #shorts`
5. `Astronomers looked to the Moon. A carpenter built a clock instead. #history #science #shorts`
6. `Police raided a pirate site in 2006. Spotify was built just like it. #spotify #history #shorts`

**What the numbers taught us (19 Dec):** on 17-19 Dec the owner uploaded several Shorts per day; on each day only the
first one got the ~1,300-1,400 view test batch and the rest got 0-8. Both good videos stopped at ~1,390 because the
test audience did not watch long enough (29 % swiped away at once, average 36 of 66 s). The channel is NOT age
restricted (all public videos are isFamilySafe true, available in 249 countries, checked 19 Dec). The owner then
wanted to open a new channel; I advised against it (the channel is not penalised; a new one starts from zero with the
same retention problem) unless Studio shows a strike or a week of correct daily uploads all show 0 "shown in feed".

## 4. Brand

- Name FABLO, chosen by the owner after rejecting "Quirkory" (hard to say) and a list of 10 names.
- Logo and banner: `shorts/brand/out/Fablo_logo_800.jpg` and `Fablo_banner_2560x1440.jpg` (PNG versions were too big
  for the phone upload, JPGs worked). Sources: `shorts/brand/src`, `shorts/brand/tools/make.py`.
- Channel bio (no video titles in it, at the owner's request):
  "Weird true stories. Animated. / Fablo turns the strangest true stories from history into short animated films.
  Every video starts with something that looks impossible, and ends with the hidden reason it really happened. /
  Real facts, sourced, with a cartoon twist. / New Shorts every week."

## 5. Open items when session 1 ended

- **Next video:** the owner wants a new video in the flash-forward structure. Last ideas offered (owner had not
  picked yet): 1) a man trapped 3 days at the bottom of the ocean in an air pocket (Nigeria 2013); 2) the Thai cave
  rescue where divers sedated the boys (2018); 3) thieves with a fake lawn company tunnelling into Brazil's central
  bank (Fortaleza 2005); 4) the bank robber with lemon juice on his face (Pittsburgh 1995, Dunning-Kruger);
  5) a woman secretly living in a man's closet for a year (Japan 2008); 6) a 17-year-old who fell 3 km from a plane and
  walked 11 days through the Amazon (Peru 1971). If none fits, ask which kind they like (survival, heist, funny,
  creepy) and offer more of that kind.
- **Connectors:** the owner wants me to research which Shorts perform best and to upload to their channel when told.
  Recommended: **vidIQ** (research: trending, outliers, keywords, channel stats) and **Zapier** with the YouTube app
  (Upload Video action; needs the video at a link, to be tested; free plan has a monthly task limit). Windsor.ai for
  Social Media also claims YouTube posting (unverified for video files). Not recommended: uploading with an own YouTube
  API project (Google locks such uploads as private until an audit). Connectors are added at
  claude.ai/customize/connectors and are loaded only when a new session starts.
- **Dead Spy upload:** confirm whether the public video is the 47 s cut or the old 67 s file.
- **Upload plan:** one cut per day in the table's order (Dead Spy, Ghost Army, Heist, Syrup, Harrison, Spotify),
  old copies private, Pigeons and Iceworm untouched. After two days, check Analytics > Reach ("shown in feed",
  "viewed vs swiped away").

## 6. How the work is done (technical)

- Each film: `shorts/<name>/` with `script_v1.txt`, `voice/` (ElevenLabs take, `voice_tight_final.json` word timings),
  `tools/` (`gen_take.mjs` voice, `tighten3.py` pause trim and speed, `score.py` the synthesised score in Python),
  `audio/`, `film/` (Remotion 4 + three.js project copied from the previous film; `src/cues.ts` cuts and cameras,
  `src/cast.ts` acting, sets in their own .tsx files; `tools/stills.mjs`, `audit.mjs`, `cam_check.ts`,
  `overlap_check.ts`, `render_ranges.mjs`, `mix.py`), plus `<Title>_v1_NOTES.md` and `PRODUCTION_BRIEF.md`.
- Voice: ElevenLabs is injected by the environment proxy (api.elevenlabs.io). Each project's gitignored `.env` holds
  only `ELEVENLABS_API_KEY=proxy_injected` and the voice id. Run node with `NODE_USE_ENV_PROXY=1
  NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`. Speech-to-text does NOT work here (the key lacks the permission and
  huggingface.co is blocked), so narration is not checked word by word; say so in deliveries.
- Cutting a finished film shorter, without re-rendering 3D: `shorts/tools/shortcut.py` (`cut` drops whole shots from
  picture, clean voice, effects and words; `picture`, `mix`, `mux`), `shorts/tools/capfix.py` (re-renders seam frames
  so no caption shows a dropped word), `shorts/tools/cutsheet.py` (seam and mid-shot contact sheets). Each film's
  `tools/score_short.py` rebuilds its score on the new timings.
- Renders, wav, m4a and mp4 files are **not in git** (too big). They live only in the session container and in the
  files sent to the owner in chat. In a new session, re-render from the film code, and fetch the voice take again from
  ElevenLabs history (the skill's `fetch_history.mjs`) instead of paying for a new one.
- Git: commit with `-c user.name=Claude -c user.email=noreply@anthropic.com`, end each message with the
  Co-Authored-By and Claude-Session lines from the session, no model names in commits or files, push only to the
  session's branch, no PR unless asked.
- Honesty rules kept in every film: dramatised real people unnamed, no Hitler or Churchill on screen, no swastikas or
  real logos, legends flagged ("the story goes"), invented details listed in the NOTES.

## 7. Music made in session 1 (so the next score is different)

| Film | Score style |
|---|---|
| Harrison | pizzicato and music-box chamber piece (harpsichord, glockenspiel, clock ticks) |
| Iceworm | cold-war chamber piece: celesta, pizzicato pulse, low strings, radar pings |
| Syrup | candy waltz turning to dread: music box, oom-pah-pah pizzicato |
| Heist | modern heist hip-hop beat, E minor, 92 bpm (owner: "savršena") |
| Ghost Army | documentary score, D minor, 95 bpm: spiccato strings, piano motif, horn (a happy march v1 was rejected) |
| Dead Spy | 1940s spy-thriller score, F minor, 100 bpm |
| Spotify (45 s v2) | Scandinavian electro-pop / house, A minor, 124 bpm (owner preferred their own song) |

## 8. Zapier (session 2, 19 Dec 2026)

- Zapier connector is attached. I enabled the **YouTube** app (`YouTubeV4CLIAPI`, 12 actions incl. `upload_video`
  tool `youtube_upload_video`, `upload_video_thumbnail`, `find_channel`, `get_report`).
- The owner's YouTube account still had to be connected in Zapier (link from `manage_zapier_connections`).
- `upload_video` needs: title, description, video (a **file**: give a public https link to the mp4), optional
  thumbnail, privacy_status (private/public/unlisted), tags, category, made_for_kids (always false),
  notify_subscribers. Plan: first a test upload as **private**, then public only when the owner says so.
- Renders are not in git, so a new session has no mp4: re-render, or the owner sends the file, and it needs a public
  link for Zapier.
- **Done 19 Dec 20:33 UTC:** the owner connected YouTube in Zapier. Connection id
  `02332801-f1ca-842d-8367-2d6dbfcb37be`, set as default. `find_channel` returns FABLO (`UCsYAFPq9KWkJIRA-VWHy8CA`,
  uploads playlist `UUsYAFPq9KWkJIRA-VWHy8CA`, 2 subscribers, 2,792 views). List all videos incl. private with
  `video_in_playlist` (tool `youtube_new_video_in_playlist`, playlist_id = uploads playlist, privacy_status all).
- **Dead Spy resolved:** the public copy is now `X46URg9D1n0`, **47 s** (the new cut), published 19 Dec 19:11 UTC,
  title without the stray "2". Old 67 s copy `DPqJtOIcH40` is private; `wsvVjIUo4X0` is no longer on the channel.
  Public now: Pigeons, Iceworm, Dead Spy (47 s). All others private.

## 9. Research on breakout Shorts (session 2, 19 Dec 2026)

- vidIQ is connected (free plan: 150 credits/month, renews 19 Jan 2027). Spent 40 (4 outlier searches + 4
  transcripts), 110 left. Findings are in `shorts/RESEARCH_VIRAL_SHORTS.md`: open on one strange concrete image plus a
  question, one puzzle with the answer in the last 10 s, escalating checkpoints, short punch last line, clean titles of
  4-10 words with a paradox and NO hashtag row, 33-60 s, 130-170 words.
- Open proposal for the owner (not yet decided, CHANNEL_STYLE.md not changed): make line 1 a concrete image/action
  instead of a headline + "and it all went down like this".
- Honest note given to the owner: these are single hits; no channel showed "millions a day". Small channels can get
  1-5M on one video, but it takes steady volume and judging at 28 days.
- **Part 2 (same day, 60 more credits, 50 left until 19 Jan):** vidIQ watched 4 winners and our pigeon Short. Concept in
  `shorts/RESEARCH_VIRAL_SHORTS.md` part 2: frame 1 is an absurd image = a question; the question is spoken by about
  5 s; ONE mechanism answers it; obstacles with on-screen counters; a loop ending (last words finish the first
  sentence) or a punch; title = same paradox. The winner pigeon Short sat at ~1,550 views after 5 h (same as our test
  batch) and then passed it; the first batch decides. Our pigeon Short asked its first question at 21 s and ended on a
  moral. Use the "concept card" at the end of that file before every script. CHANNEL_STYLE.md still unchanged until
  the owner agrees.

## 10. The Koepcke short (session 2, 19-20 Dec 2026): first video made with the concept card
- Idea: a 17-year-old falls 3 km strapped to her seat in 1971 and survives; what gets her out of the jungle after 11 days is
  her father's rule, "follow the water". Real person unnamed in the film. Folder `shorts/koepcke/` (script, NOTES with the
  checked sources and the list of invented details, `short/YOUTUBE.md`, `film/` engine, `tools/score.py`, `film/tools/kmix.py`).
- Script `script_v1.txt`: 130 words, about 40 s (shorter than the 45-50 s style default but inside the researched 33-60 s).
  Line 1 states the outcome and the open question ("lived because of one thing her father said"), "Rewind to 1971." replaces
  the long bridge, the payoff "follow the water" lands at 22-27 s, the closer completes line 1. The owner has NOT yet agreed
  to change `CHANNEL_STYLE.md`; this film is the trial of the new first-line rule.
- Voice: ElevenLabs v3, voice id `yl2ZDV1MzN4HbQJbMihG`, one take. Not checked word by word (no speech-to-text).
- Look: three sets (open air + turboprop + tumbling seat row; cabin; rainforest with creek-to-river, hut, canoe, village).
  The hero's yellow dress is an invented colour marker. Day counters DAY 3/6/9/10/11 are dramatised (see NOTES).
- Score: A minor 96 bpm, soft kick pulse that stops only on "stopped", charango-style plucks, pan-flute theme, storm toms.
- Lessons for the engine (so they are not repeated): (1) every set object uses world x = origin + local x: the water ribbon
  and the leaf were first drawn at x near 0 and the camera never saw them; (2) a terrain mesh moved with `position` must
  get the same offset in its height/colour callbacks; (3) the `stills.mjs` render of a jungle frame takes 1-2 minutes
  because trees and shadows are built per page; full render about 14 chunks of 90 frames, three processes in parallel,
  about 30-40 min; (4) tools copied from another film (`cam_check`, `overlap_check`, other mixers) were deleted because
  they import that film's names; (5) `pip install scipy` is needed in a fresh container for the score and the mix.
- Status at the end of this session: see section 11 (render and upload status).

## 11. Koepcke short: render and upload status (19 Dec 2026)
- Film is rendered: `shorts/renders/Koepcke_v1_40s.mp4` (40.2 s, -14.2 LUFS). Not in git. Narration not checked word by word.
- Uses the new first-line rule (outcome + open question, then "Rewind to 1971"). `CHANNEL_STYLE.md` is still unchanged until the owner decides.
- Title and description are in `shorts/koepcke/short/YOUTUBE.md`. Private first.
- Zapier test upload (private) NOT done yet: needs the owner's yes and a public https link to the mp4. Zapier connection id
  `02332801-f1ca-842d-8367-2d6dbfcb37be`, tool `youtube_upload_video`.
- Render lesson (black water seen from above) is in `shorts/koepcke/film/PRODUCTION_BRIEF.md`.
- vidIQ credits left: 50 (reset 2027-01-19).

## 12. Owner's rule for story choice (20 Dec 2026), applies to every future idea
- The owner found Koepcke too simple ("she remembered what her father said and they found her"). From now on pick
  stories with **several twists in a chain**: each step causes the next, at least 3 surprising turns, and an ending
  that **explains a lot at once** (the last 10-15 s reveals how the pieces fit, ideally flipping what the viewer
  believed). The test: can the story be told in one sentence without losing the surprise? If yes, it is too simple.
- Facts must be right ("nemoj nigdje pogriješiti"): verify every claim in sources before the script, and flag legends.
- Ideas offered on 20 Dec (owner to pick): Garbo the double agent who invented 27 fake spies; van Meegeren who sold a
  fake Vermeer to Goering and had to forge one in custody to escape a treason charge; Victor Lustig who sold the
  Eiffel Tower; Eddie Chapman (Agent Zigzag) and the faked factory explosion; the Cardiff Giant and Barnum's fake of a fake.
- Owner's wording rule (20 Dec 2026): the time cue after the first line is "Back in <year>." Never "Rewind to <year>."
- Owner's rule: no technical words most viewers don't know (e.g. "Bakelite"). If a word needs an explanation, swap it
  for something plain or drop it.

## 13. Van Meegeren short (20 Dec 2026)
- The owner picked van Meegeren from the multi-twist ideas. Script v3 (Vermeer explained in the find line, no "Bakelite",
  "Back in 1945"). Rendered `shorts/renders/Van_Meegeren_v1_52s.mp4` (51.8 s, -14.0 LUFS), project `shorts/meegeren`.
- New engine pieces: `src/rooms.tsx` (studio, hoard, hall, office, museum), `src/paintings.ts`, props 'brush' and 'scraper'.
- Score: D minor noir caper (pizzicato, harpsichord, celesta) - different from Koepcke's Andean survival score.
- Not uploaded: Zapier needs a public file link; the container cannot host one (file hosts blocked, releases not allowed).
  The owner uploads by hand. Upload text in `shorts/meegeren/short/YOUTUBE.md`.

## 14. Google Drive "Master animation" (20 Dec 2026)
- Owner asked to use the Drive folder "Master animation" as reference. Drive (connector "Shorts acc") has no such folder; its only file is `master-animated-shorts.zip` (id 1nLQwPE9hKFBtgVFhALnjwLTu1QWvLj1b).
- The zip is the same skill as `.claude/skills/master-animated-shorts/`: all 128 files identical, except our repo copy adds the owner's flash-forward rule in SKILL.md and `brand.json`. Nothing new to adopt; the repo copy stays the one to follow.

## 15. New channel (20 Dec 2026)
- Owner is opening a fresh YouTube channel instead of FABLO (FABLO had GTA 6, then Roblox history). I said honestly the
  history barely matters for Shorts reach, but a clean start now (before Koepcke/van Meegeren go up) costs nothing.
- Name rounds: "Twistory" and "Twist Tales" rejected (no "twist" in the name, be more creative; logo not so close to
  FABLO's). Current proposal: **Lantern Fox**, fox-with-lantern logo, FABLO-style tile banner in night teal.
  Kit, description and generator: `shorts/channel/` (CHANNEL_KIT.md). Waiting for the owner's pick and new handle;
  then reconnect Zapier and vidIQ to the new channel.

## 16. Owner preference: automation lives in Zapier (20 Dec 2026)
- When the owner wants something to repeat or run on its own, build it in Zapier (a Zap workflow), not a cron job,
  scheduled cloud task or script here.
- The Zapier MCP was reconnected on 20 Dec with no apps yet (the earlier YouTube connection is gone); onboarding started.
- New channel is live: **LanternFox** (@lantern_fox, id UCYQcjrBw7WYnMgz6Z0UETRw), connected to Zapier YouTube.
- Daily auto-upload (owner said yes, 20 Dec): Zap workflow, every day 9:00 Europe/Zagreb, takes the first row with
  status "ceka" in the Sheet "Lantern Fox - red objava" (id 1CAbjZPy7b4DLjF9IVPH5DJqdm5YUdc6wRex0I6n3-FA, columns
  datoteka, naslov, opis, status, youtube_link, objavljeno), finds that file in the Drive folder "Lantern Fox - za objavu"
  (id 1Q9QWDlw6e0lL9Q_ZkTu7ai_yqSbN_kQw), uploads it public (not for kids), marks the row "objavljeno" with the link.
  Publishes at 9:00 directly because publish_at is Partner-only. The owner drops the mp4s in the folder by hand: the
  Drive connector cannot upload 50 MB files from this container. Test first as private.

## 17. Cicero short (20 Dec 2026, session 3 on the owner's Windows PC)
- Owner picked Cicero (Elyesa Bazna, valet-spy in Ankara 1943-44, paid in Nazi-forged pounds) from five multi-twist
  ideas (others offered: Demara the fake navy surgeon, Garbo, Onoda, Piltdown). Project `shorts/cicero`, sources and
  dramatised details in `Cicero_v1_NOTES.md`.
- **Owner rule (20 Dec): no bridge "and it all went down like this" in line 1** (also in CHANNEL_STYLE.md). Line 1 is
  the outcome plus a short hook ("He sold the Nazis Britain's biggest secrets for a fortune. Then came the catch.")
  or nothing. Title approved: "He Sold the Nazis Britain's Secrets. They Paid in Fakes."
- **Rendered 20 Dec:** `shorts/renders/The_Spy_Paid_in_Fakes_Alex_v1.mp4` (49.4 s, 1080x1920, -14.3 LUFS) and a
  `_phone.mp4` copy (21.7 MB), on the owner's PC only (renders are not in git). Score: E hijaz spy thriller, 100 bpm
  (frame drum, oud-like plucks) - different from every earlier score. Upload text in `shorts/cicero/short/YOUTUBE.md`.
  Not uploaded. Picture audit/cam_check were not run; stills of every shot were reviewed.
- Local session: repo at Desktop\kakolako, python is `py -3.12`, ElevenLabs key from
  Desktop\animated-shorts\chess-turk\.env. Do not write repo files with PowerShell Get/Set-Content (it broke UTF-8).

## 18. Engine v2: better picture quality (20 Dec 2026, owner's request)
Owner: "better colours, a richer environment, more detail, better shapes, fewer cuts, 60 fps, best quality, no mistakes".
Built and tested in `shorts/cicero/film` (copy this film folder as the template for every new short from now on):
- **60 fps**: `FPS = 60` in `cues.ts`; acting, blinks and jolts stay on a 30 fps grid in seconds (`BASE_FPS`, used by
  `lookmotion.ts` and the jolts). Render is ~2967 frames for 49 s.
- **Fewer cuts**: `SOFT` shots in `cues.ts` are not cuts: the camera flows on from the shot before (keys without
  `cut: true`), the cast keeps one id per take (`takeOf`), `dump_cues.mjs` writes `soft` and `sound.py` puts no whoosh
  there. Cicero went from 18 shots to 14 takes (merged: bed push-in + "catch"; study + hiring with the valet walking
  in; Berlin doubt + crane down to OVERLORD; print shop + "paid with them", the bank shot dropped).
- **Colour**: new grade in `lightkit.tsx` FIN (+14 % light, vibrance, cool shadows / warm highlights, softer vignette).
- **Depth**: screen-space ambient occlusion pass in `LightPost` (corners, contacts, under furniture).
- **Shapes**: `Box` (icekit.tsx) uses bevelled RoundedBoxGeometry for anything under 2.5 m; wood has a grain texture.
- **Detail**: `src/dress.tsx` dressing kit: wallpaper (damask / stripe / diamond), skirting, cornice, dado rail, folded
  curtains, radiators, shelves with books and bottles, plants, clocks, mirrors, coat stand, telephone, typewriter,
  book piles, pipes, paper reams, tins. Every set should use it; give each set its own wall colour so rooms differ.
- Camera rule still holds: no over-zoom, check stills at start/mid/end of each take.
- Render: `node tools/render_ranges.mjs v a-b ...` in 3 parallel processes on the RTX 4070 is fast (a few minutes).
- Owner's fixes on Cicero v2 (20 Dec 2026): never show a bather clothed (`AMB_BATH`, `bare: true` in draw.ts); no character
  may walk through a chair or a closed door: move props off every walk path and give doors a real opening with a hall.
- **1 s voice lead (owner's rule)**: the narrator starts 1 s into every video so the hook is heard whole. Words +1.0 s in
  `film/src/words.json`, the voice padded with `adelay=1000:all=1` (`voice/voice_tight_lead1s.wav`), the mixer pointed at it.

## 19. All older films moved to engine v2 (20 Dec 2026, owner's request before leaving)
Tools in `shorts/tools/v2/` (run from `shorts/`):
- `rebuild_voice.py <p>`: rebuilds `voice/voice_tight.wav` from the ElevenLabs take (finds take + tempo whose timings match
  `voice_tight_final.json`; all 9 matched within 1 ms: ghost take_v2 1.14, heist 1.11, molasses 1.06, harrison 1.16,
  spotify 1.14, mincemeat 1.06, iceworm 1.03, koepcke 1.00, meegeren 1.08).
- `upgrade_engine.cjs <p>`: 60 fps + BASE_FPS, Cicero's lightkit/icekit/lookmotion/dress, node_modules junction to cicero,
  captions and jolts skip words flagged `cut`. Harrison and Spotify got `src/bevel.ts` for their own Box.
- `audio_short.sh <p> <mixer>` (the six films uploaded as 45 s cuts: ghost heist molasses harrison spotify mincemeat):
  cut voice + effects by `shortcut.py` (identical to the uploaded cut), score rebuilt on words +1 s, mixed with the lead.
  `lead_words.cjs` writes the full words +1 s with the dropped words flagged `cut`. Spotify has no effects mixer (earshot not
  installed) and the owner's song is not on this PC: its v2 uses the synthesised `score_short.py` and no effects.
- `audio_full.sh <p> <mixer> <delay score>` for iceworm, koepcke, meegeren (full length).
- `render_film.sh <p>` (full film, 3 browsers) then `finish.sh <p> <Name>` (cuts the dropped shots' 60 fps frames with
  `keep60.cjs`, muxes) -> `shorts/renders/<Name>_v2_60fps.mp4` + `_phone.mp4`.
- Dead Spy: the map's landing-ship models are now shaped hulls with bridge, funnel, ramp and cargo (`rooms.tsx`).
- Not done for the older films (needs per-film camera and staging work): merging shots into fewer cuts and dressing
  every set with `dress.tsx`; they got the grade, occlusion, bevels, wood grain, 60 fps and the 1 s lead.

## 20. Daily 18:00 auto-upload: SWITCHED OFF 24 Dec 2026, history only
- Zapier workflow "Lantern Fox - dnevna objava u 18:00", id `01a2953c-9281-71f6-b70d-18a571c4ed1e`
  (https://zapier.com/workflow/01a2953c-9281-71f6-b70d-18a571c4ed1e), private, was enabled until 24 Dec, Schedule everyDay 6:00 PM
  Europe/Berlin (= Zagreb). Each run takes today's Zagreb date, looks it up in `lib/schedule.ts` (date -> Drive file id,
  title, description, tags), gets the file from Drive (connection claudeshorts52) and uploads it PUBLIC, not for kids.
  No entry for the date = skip. Manual test input: {testDate, testPrivacy}.
- Plan (owner's order): 21 Dead Spy, 22 Ghost Army, 23 van Meegeren, 24 Sandwich Heist, 25 Molasses, 26 Harrison,
  27 Cicero (all `*_v2_60fps.mp4`, full quality, in Drive folder "Lantern Fox - za objavu").
- Test upload done as PRIVATE: Dead Spy v2 = `aXm3XAVkLxo`. Old public Dead Spy `X46URg9D1n0` should go private.
- To add videos: owner drops mp4 in the Drive folder, I add dates to `lib/schedule.ts` (new draft, publish).
- The old 9:00 sheet plan (section 15/16) is replaced by this.
- Checked 20 Dec late evening: workflow enabled, trigger status active, no error. Nothing shows as "scheduled" in
  YouTube Studio, and that is expected: Zapier uploads at 18:00, YouTube doesn't know about the video before then.
- NEXT (21 Dec after 18:00): check the run with list_workflow_runs, then confirm Dead Spy is public on the channel.
  Still open: make old Dead Spy `X46URg9D1n0` private, delete test `aXm3XAVkLxo`. Schedule ends 27 Dec, so new videos are needed.
- Owner now writes and dictates in Croatian (Claude Code Language = croatian). Always reply in Croatian.

## 21. State on 23 Dec 2026
- Zapier published Dead Spy (21 Dec) and Ghost Army (22 Dec); both are public on LanternFox.
- 23 Dec, van Meegeren: left out of `lib/schedule.ts` on purpose, the owner uploads it BY HAND from YouTube Studio as a
  test. Do not publish it for them. Best version: `Van_Meegeren_Alex_v2_60fps.mp4` in Drive "Lantern Fox - za objavu"
  (id 10vmkrpGBhjeOkYUX4H8_FGwVzE4eSOGk, 1080x1920, 52.7 s, 71 MB). Zapier continues on 24 Dec with Sandwich Heist.
- The Drive connector cannot download files over 10 MB; Zapier's file link needs zapier.com in the allowed hosts.

## 22. New story research and ideas (23 Dec 2026)
- Owner rejected these ideas, do not offer again: Alves dos Reis banknotes, Robert Smalls, Captain of Köpenick, Lazowski
  fake typhus, Mike Malloy. They want ideas that can reach millions, found by deep research.
- Finding (details and numbers in `shorts/RESEARCH_VIRAL_SHORTS.md`, Part 3): on small channels the winner is "someone does
  the opposite of common sense and the end shows why they were right". Heist and war titles do slightly below average.
  The typical small-channel version of any story still ends near 1,000-1,700 views, so never promise millions.
- Check every future idea on channels under 10K subscribers, flops included, with
  `shorts/tools/research/story_check.py` (free, no vidIQ credits) before offering it.
- **OWNER PICKED IDEA 1 (captain and the tsunami) on 23 Dec: start on it the next morning.** Order: settle the open
  facts in Part 3, fill in the concept card, write the script, show it to the owner, produce only after their OK.
- Offered 23 Dec: 1 captain who ran toward the tsunami (recommended, picked), 2 town where car keys
  stopped working, 3 Ken Allen the escaping orangutan, 4 Mole Man of Hackney, 5 eleven shells that didn't explode; reserve
  Lake Peigneur. Open fact points are listed in Part 3 and must be settled before a script.
- The Zapier schedule ends on 27 Dec, so the next video is needed by 28 Dec.

## 23. Captain short "He Ran Toward the Tsunami" (24 Dec 2026)
- Script v2 approved ("super je kreni dalje"). Project `shorts/captain/`: 55.2 s, 60 fps, 23 shots. Notes, invented details and
  upload text are in `captain/NOTES.md` and `captain/short/YOUTUBE.md`. Score: D hirajoshi taiko + koto + bamboo flute, 104 bpm.
- New kit worth reusing: `sea.tsx` (ocean shader with tsunami waves, boat, wake, spray), `harbor.tsx` (Japanese houses, ferries,
  wrecked version), `chart.tsx` (model island), `tools/sound.py` (whole soundtrack + mix in one script, about 12 s).
- Rendering in the cloud container works WITHOUT a GPU: `gl: swangle`, BROWSER = chrome-headless-shell, 3 workers, about 1.3 s
  per frame, about 70 min for a film. `film/tools/render_all.sh <frames>` (60-frame pieces, can be resumed),
  `film/tools/pstills.sh <name> <frames...>` (contact sheet), `mid_frames.py <0-1> [shots]` (frame numbers per shot).
  Bundle once and share it (SERVE), parallel bundling races.
- Lessons: put the hero of the opening above the caption line (y about 0.62); value noise in shaders looks like blocks close up,
  use warped, rotated octaves (`fb`); a turn of more than 90 degrees is better as a cut.
- STATUS 24 Dec: finished; v1 had the word "By" cut in two at 28 s (found by the owner), fixed in v2; FINAL is `Captain_v3_57s_upload.mp4` (46 MB, with the hidden fox). Waiting for their verdict. The owner publishes it by hand.
- LESSON (voice): never add a pause at the aligner's word start, it can be late and cuts the word. `captain/tools/tighten3.py`
  now puts it at the quietest point between the words. Check every edit in the voice on a spectrogram before sending a film.
- **HIDDEN FOX + "Did you find the fox?" IN EVERY VIDEO** (owner's rule, see CHANNEL_STYLE.md). It was agreed in a session on the
  owner's PC and was missing from this memory, so the captain short was first made without it. If the PC has another fox design,
  ask for it. Captain v3 (57 s): fox behind the second house while the family leaves, about 9-11 s.

## 24. Plane with the painted tires (24 Dec 2026)
- Owner picked it from five ideas (others offered: Krikalev, Danish own-choice tax, Lake Peigneur, Ohio car keys; still open).
  `shorts/hacienda/`: script_v1 + NOTES sent, waiting for the OK. The topic is trending now, so finish it quickly.
- 24 Dec: owner sent the video "Why Your Shorts Get Stuck at 1K Views" to learn from; findings checked on our own data are in
  RESEARCH Part 4. Transcript received too; the rules drawn from it are in CHANNEL_STYLE.md (Growth rules). vidIQ has 0 credits until 20 Jan.
- Painted tires short: DONE 24 Dec, sent as `Painted_Tires_v1_60s_upload.mp4` (52 MB, 59.6 s). Fox: behind the yellow drum under the
  record board, 13-17.5 s. Score: E blues swing, 132 bpm. The owner publishes it by hand.
- New reusable kit in `shorts/hacienda/film/src/`: plane.tsx (plane, convertible, truck, wheel with paint states), world.tsx (desert
  road, canyon, casino outside and inside, airfield).
- LESSON (voice): ElevenLabs can stop the file in the middle of the LAST sound. Always measure the last 0.3 s of a new take; a clean
  "Did you find the fox?" in the channel voice is `shorts/captain/voice/fox_v1.mp3`, reuse it.
- v1 of the painted tires short was sent back by the owner (24 Dec): the near side of the nose and of the truck was see-through, the
  hotel name was cut off, the slot screens flickered with the star over them, the front wheel was unpainted. Fixed in v2.
- LESSONS (3D): (1) every hand-built shape must have its faces outward: check the signed volume is positive (`tube()` in plane.tsx now
  turns itself round); (2) flat layers need at least 1 cm between them or they flicker; (3) before a full render, render 3 frames in a
  row in every shot and look at the second difference: only edges may light up; (4) look at each model at full size, not only at
  contact sheets; (5) a name on an object must fit the frame whenever it is shown.
- 24 Dec: second learning video (30 days of daily Shorts) is in RESEARCH Part 5; the rules from it are in CHANNEL_STYLE.md, Growth rules.
  To read YouTube videos here: page access asks for a robot check and vidIQ is empty until 20 Jan, so the owner pastes the transcript.
- Painted tires FINAL so far: `Painted_Tires_v2_60s_upload.mp4` (52 MB), sent 24 Dec evening. The owner publishes it by hand.
- 24 Dec: third learning video (vidIQ, view jails) is in RESEARCH Part 6. Open: does the fox question at the end lose viewers? Compare the
  last seconds of the Studio retention graph once the captain and painted tires shorts are public.
