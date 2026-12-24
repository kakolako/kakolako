# Fablo channel style: the owner's rules for every new short

These rules apply to every new video for the Fablo channel. Where they disagree with the beat sheets of the
`master-animated-shorts` skill, these rules win. The skill's other rules (look, light, voice, honesty, checks) still apply.

## Story structure: flash-forward, rewind, open loops, payoff at the end

The viewer must know from the first second what the video is about, and then keep asking "and now what?" until the
last 10-15 seconds, where everything is finally explained.

1. **Flash-forward (0-3 s).** The first line says what the video is about: the big outcome, as a headline. It never
   says how or why. It ends with a bridge that promises the story.
   - **Owner rule 20 Dec 2026, replaces the bridge examples below:** no "and it all went down like this" or similar
     bridge. End line 1 with a short hook instead (e.g. "Then came the catch.") or with nothing.
   - Example: "They robbed the biggest diamond vault in Europe, and it all went down like this."
   - Other bridges: "...and this is how." / "Here's how it happened." / "...and nobody saw it coming."
   - Under 20 words. One strangely specific detail if it fits (a number, a material, a place).
   - Picture: the most dramatic moment from the end of the story, already moving on frame one.
2. **Rewind (3-5 s).** Jump back to the start with a time cue: "Back in 1943." (owner's wording; never "Rewind to")
   - Picture: the flash-forward shot runs backwards fast (a tape-rewind effect and sound) into the first scene.
3. **The story, with open loops (5 s to about 33 s).** Tell it in order. Every 5-8 seconds, end a beat with a new
   unanswered question or a cliffhanger:
   - "But there was one problem." / "Then someone noticed." / "That's when it went wrong." / "Nobody knew why yet."
     / "And that was the easy part."
   - Open the next question before answering the previous one, so at least one question is always open.
   - Never give away the ending, the trick or the answer that the flash-forward promised.
   - The skill's rules still hold here: something goes the wrong way, a turn with a time cue, a rule of three.
4. **Payoff (the last 10-15 s).** Only now explain fully what happened: how it was done, how it ended, the hidden
   trick. Answer every question that was opened.
5. **Closer (last line).** Under 15 words and quotable. It echoes the first line, so the end flows back into the start
   when the short loops. No call to action.

### Timing for a 47 s short (the default length for YouTube Shorts)

| Time | Beat |
|---:|---|
| 0-3 s | Flash-forward: the outcome + "and it all went down like this" |
| 3-5 s | Rewind: time cue back to the start |
| 5-33 s | The story in order, an open loop every 5-8 s (4-5 loops) |
| 33-45 s | Payoff: the full answer |
| 45-47 s | Closer that echoes the opening |

### Check before the voice is recorded
- [ ] The first line says what the video is about, without the how or why, and ends with a bridge
- [ ] A rewind with a time cue follows within 5 s
- [ ] A new open question or cliffhanger at least every 8 s, and never zero open questions before the payoff
- [ ] The ending is not given away before the last 15 s
- [ ] Every opened question is answered in the payoff
- [ ] The closer echoes the first line
- [ ] Everything said in the flash-forward is true (the skill's honesty rules)

## Owner's wording rules (20 Dec 2026)
- The time cue after the opening line is **"Back in <year>."**, never "Rewind to <year>."
- No technical words the average viewer doesn't know; say it plainly or leave it out.

## The hidden fox (owner's rule, confirmed 24 Dec 2026: every video)
- Hide the channel's fox (orange, white muzzle, small lantern, as in the logo) once in every film: small, half behind something,
  on screen 2-4 s, never pointed at. Code: `shorts/captain/film/src/fox.tsx` (`<HiddenFox>`); a different hiding place each time.
- The narrator's last line, after a beat of about 0.8 s, is "Did you find the fox?" (or a close variant). Write it into the script
  from the start so it is recorded in the same take.

## Growth rules (24 Dec 2026, from RESEARCH Part 4)
- One format: true stories where someone does something that looks mad, and the end shows why. Same look, same voice, same fox.
- First-frame test before every render: sound off, frame 1 only, a stranger must see what is strange.
- After a hit (3x the channel's median) the next 5 videos use the same kind of story and title.
- Judge the format at 20-30 videos, not earlier. Posting hour is not worth optimising.
- Before picking a story, count recent copies: if everyone is telling it, it needs a part nobody tells, or skip it.
- After each upload ask the owner for two Studio numbers: "stayed to watch" and average percentage viewed. Rough guide from one channel
  (RESEARCH Part 5): 82% and more stayed on its hits, 78% stopped at 98K, 73% stopped at 30K; about 80% watched on average.
  Low "stayed" = fix frame 1 and line 1. Good "stayed" but low percentage = fix the middle or shorten.
- Frame 1 must already be in motion, not setting up. The last picture leads back into the first (loop).
- Change one thing per video, leave a working hook alone.
- Outsider test for every idea: a viewer who knows nothing about the subject must care within the first line (RESEARCH Part 6).
- Where we are stuck decides what to change: up to 1,000 = format or topic, 3,000-10,000 = a wider way into the story, 20,000-40,000 = cut the
  exact second where people leave.
- The story ends on its last line; nothing after it except the fox question (owner's rule), kept as short as possible.
