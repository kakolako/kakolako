# The Ghost Army v1: notes

Render: `shorts/renders/The_Ghost_Army_Alex_v1.mp4`. 1080x1920, 30 fps, 65.5 s. Voice: Alex (ElevenLabs v3). Score: original documentary score in D minor at 95 bpm (`tools/score.py`).
Full production brief: `PRODUCTION_BRIEF.md`. Shot list: `SHOTLIST.md`.

## Topic check

- **Hidden mechanism:** an army can be faked for the enemy's senses one at a time. Eyes see rubber tanks, ears hear recorded engines, radio intercepts hear fake orders, and spies overhear staged café talk. Each fake is cheap, and together they make the enemy aim at the wrong place.
- **What looks wrong:** a war fought with balloons, loudspeakers and art students, and it worked.
- **Verified:**
  - **The unit:** the 23rd Headquarters Special Troops, about 1,100 men, many of them recruited from art schools and advertising, including painters, designers and sound engineers.
  - **The tools:** inflatable tanks, trucks and guns; sound trucks playing recordings of units moving, audible for miles; fake radio traffic; fake shoulder patches and vehicle markings, and staged loose talk in towns.
  - **The work:** more than 20 deceptions across Europe, often close to the front.
  - **The Rhine, March 1945 (Operation Viersen):** about 600 inflatables plus sound and flash simulation drew German attention while the Ninth Army crossed elsewhere with little resistance.
  - **Lives saved:** historians' estimates of 15,000 to 30,000.
  - **Secrecy:** the unit stayed classified until 1996.
- **Sources:**
  - ghostarmy.org (history; 23rd Headquarters Special Troops)
  - Wikipedia "Ghost Army" and "Sonic deception"
  - National WWII Museum
  - Smithsonian Magazine
  - Live Science
  - History.com
  - Hackaday (rubber tanks and sound trucks)
  - National Gallery of Art (the unit's artists)
  - Slate (Beyer and Sayles' book)

## Hooks

1. **(used)** "In 1944, America fooled the German army with balloons, loudspeakers and a bunch of art students."
2. "Two French farmers watched four American soldiers lift a tank over their heads."
3. "The bravest unit in the US Army had no real weapons. Just rubber, speakers and paint."

## Titles

- The Ghost Army (used)
- The Army Made of Balloons
- How Art Students Fooled the German Army

## Script

| Beat | Line |
|---|---|
| Hook | In 1944, America fooled the German army with balloons, loudspeakers and a bunch of art students. |
| Ridicule | Real soldiers laughed at them. Artists? Fighting a war with balloons? |
| Setup | You see, this secret unit was eleven hundred men: painters, designers, sound engineers. Their job was to be an army that didn't exist. |
| Tools | Their tanks were rubber, pumped up with air. Their engines were recordings, blasting from speakers you could hear for miles. Their orders were fake radio messages, sent for German ears. |
| Spies | They even sewed on fake patches, and sat in French cafés, chatting loudly about the wrong battle. |
| Close call | But one morning, the story goes, two French farmers saw four Americans lift a thirty-ton tank over their heads. A soldier just shrugged. "Americans are very strong." |
| Work | Night after night, they set up a fake army, then folded it up and drove away before sunrise. More than twenty times, often right at the front. |
| Turn | Then, in March 1945, came the biggest job: the river Rhine. |
| Reveal | The ghosts inflated six hundred vehicles and played the roar of artillery in the wrong place. The Germans aimed everything at them. A few miles away, the real army crossed the river with little resistance. |
| Payoff | Historians estimate the ghosts saved between fifteen and thirty thousand American lives. |
| Closer | Then the whole thing stayed secret for fifty years. The Ghost Army was so good, even history didn't see them. |

## Honesty note

- **A legend, flagged:** the farmers who saw soldiers lift a tank, and the "Americans are very strong" reply, is a story the veterans told. The script marks it with "the story goes".
- **Rounded:** "fifty years" stands for 1945 to 1996. "Thirty-ton" is the weight of the real tank the decoy imitated, not of the decoy.
- **An estimate:** the lives-saved figure is historians' estimate, and the script says so.
- **Invented or dramatized:**
  - All characters are unnamed and invented: the artist with the red paint mark, the sergeant, the designers, the radio operator, the spy, the farmers, the German listener and officer, and the archive clerk.
  - So are the dialogue (apart from the legend's reply), the café, the bunker and the archive.
  - The patch design (a "7" on a shield) and the map labels are invented.
  - The German uniforms carry no insignia, and there are no swastikas anywhere.
- **Simplified:**
  - The decoys are shown in one field and one riverbank.
  - The real crossing is shown on one treadway bridge at dawn.
  - The far town and the guns are generic.
  - The sound truck's speaker is a stylized horn cluster on a half-track.

## Checks

- **Still reviews:** a still of every shot was reviewed after the last fixes (six rounds, logged in `PRODUCTION_BRIEF.md`).
- **Camera bounds:** `film/tools/gcam_check.ts` found no camera inside the ground, the water or a wall.
- **Overlap audit:** `film/tools/audit.mjs` ran on every 3rd frame. The one real fault, feet sinking into the tent's duckboards, is fixed. The remaining flags are kept on purpose and listed in the brief.
- **Final video:** h264 1080x1920 at 30 fps, 1966 frames, 65.53 s; AAC 256k. Loudness -14.2 LUFS, LRA 1.3 LU, peak -1.7 dBFS. 16 frames sampled across the film match the words spoken at those moments.
- **Not verified:**
  - The narration word for word (no transcription available here).
  - How the voice, the score and the effects sound (checked only by measurement).
  - Motion, seen only in stills.
