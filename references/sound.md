# Sound and voice

The video has to work without sound first, because many people watch that way. Then sound makes it better. Build the picture, add music and effects, and only then a voice.

Contents: [Music and effects](#music-and-effects) · [A voice](#a-voice) · [Putting the voice in](#putting-the-voice-in) · [Other languages](#other-languages)

## Music and effects

```
python3 tools/sounds.py      once: makes the effects and a plain beat at the lesson's speed
python3 tools/mix.py         after every change
```

Everything `sounds.py` makes is calculated from nothing, so nobody else owns it. The beat is a stand-in: fine to post, but a real track is better. For a real one, put the file in `sound/` and set `sound.music` in `lesson.json` (`from` is the second in the track to start at).

- **Use music the user may use.** A license for one platform may not cover another, and business accounts may not be allowed to use an app's own music library. Ask what they have. Never take a track from another video.
- Match the clock: set `clock.bpm` to the track's speed and `from` to a beat. Film times are in beats, so the picture follows; check that the voice still fits.
- The effects are `tick click tock snap drop thump swish whoosh`. A cue says when, what and how loud: `["fix", 1.5, "snap", 9, "the digits take their places"]` is a snap 1.5 beats after the line `fix` comes in, 9 dB over the music. Its loudest moment lands there. A word of the headline works in place of the beats: `["fix", "digit", "snap", 9, "..."]` lands when "digit" is said.
- Put hits on a whole or half beat of the music, counted from the start of the video (the line's own beat plus the beats after it). Just beside the beat sounds like a mistake. With a voice, a hit may land on its word instead.
- One quiet effect for each change you can see, and none for what you can't. About one every two seconds is plenty.
- Keep a hit off the end of a word. A click right after "why" made a speech program hear "wide". Moved 0.15 seconds later, four of five programs got the word right. `check.py --listen` reads the voice back with the effects in.
- Give wrong and right different sounds (`drop` and `snap`), and don't use a buzzer.
- `quiet` takes the bass out while something is wrong: `[["jump", 1.5, "fix", 1.5]]` is from 1.5 beats after `jump` to 1.5 beats after `fix`. It comes back on the fix, and people feel that without noticing.

`mix.py` sets the levels: final loudness -15 LUFS, music 10 dB under a voice (15 under was tried, and was too quiet to notice). It lists effects that get lost. Change those or drop them.

Then ask the user to listen. You can measure sound, but you can't hear it.

## A voice

Ask if they want one. The lesson works without. A voice helps when the reason is hard to see, and an account people know by voice should use that voice.

1. **Their own voice** costs nothing and fits best. A phone in a quiet room with soft furniture is enough. `python3 tools/lesson.py` prints the script. Ask for one read of the whole thing, with a short pause after each sentence.
2. **A voice service** they already use.
3. **The computer's own voice**, for timing only. It's free, and it shows whether the words fit: `say -o take.aiff "..."` on a Mac, `espeak-ng -w take.wav "..."` on Linux. Say clearly that it's a stand-in, and don't post it unless they want to.

With a paid service:

- **Go over the words before you ask.** Answer questions 2, 3 and 5 of the [seven](checks.md#the-seven-questions) again, from the spoken words alone. Changing one line afterwards means paying for another recording, which is how we learned this: the first line wasn't about the viewer, and the last one couldn't be answered. Then give the words without the picture to a person or a fresh AI. Ask what each number counts and whether two lines disagree. If one line needs a new recording, review them all first, and show the user old and new side by side.
- **Say the price and wait for a yes, every time.** One yes is one recording. No test voices, no extra versions, and no second try because the first wasn't perfect: report what's wrong and let them decide.
- Use the voice they've already chosen. Don't choose a new one for them.
- Record after the picture is approved, the whole script in one go, so it sounds like one person talking.
- Keep every recording. Never overwrite a file somebody paid for.
- Don't copy a real person's voice without their permission.

Calm and a little slower than normal works best. People are looking while they listen.

Write numbers the way they're said, unit included: `9_px.{nine_pixels.}` in `lesson.json` shows 9 px and says nine pixels. A voice that says only "nine" leaves the listener guessing, and it takes a new recording to change.

A voice can only be moved where it pauses. If the picture changes in the middle of a sentence, put a full stop there in the text you send ("The curve cuts in. So it looks tight."), even where the headline has a comma.

Some words can be read in two ways: row, live, lead, read. Spell such a word by its sound ("roe"), but only in the text you send to the service. `lesson.json` keeps the real spelling, because the subtitles are made from it.

## Putting the voice in

```
python3 tools/place.py take.m4a
python3 tools/mix.py
```

`place.py` listens on this computer (nothing is uploaded), finds every word, cuts only in the pauses and puts each line on its headline. The headline's block then moves with the voice, and `out/captions.srt` has the subtitles. The recording itself isn't touched.

A sentence can run over two or three headlines. Where the voice doesn't pause, the recording stays in one piece and the next headline comes in on its first word.

It stops if what it hears isn't the script, or if a line doesn't fit. If it's the time that doesn't fit, run it again with `--fit`: it moves the lines in `lesson.json` as far as the voice needs. Each line keeps at least the room it had, and its picture and sounds go with it. Where the voice runs on there can be less; it names those lines, so you can look at them again. Never speed the voice up instead.

**Look at "said by 3 seconds" in what it prints.** If the reason isn't there yet, bring the second line in earlier (`at` in `lesson.json`) and place the voice again. A pause of 0.3 seconds after the question is enough. At 0.16, two of four speech programs heard question and answer as one sentence. If it's still late, tell the user. As a last resort those two lines can run a few percent faster at the same pitch, in a copy of the recording (`atempo` in ffmpeg), and the user listens before it stays. We did that once, by 7%, and it sounded fine to them.

Then go through the big moments. **Each should happen on the word that names it, or just before.** Time them on the word, `beat("fix", "Same")` in `Lesson.tsx` and `["fix", "Same", ...]` in the cues, and they stay right with any recording. In the example the voice starts with "Tell your coding agent", so with a voice the digits should wait for "Same width".

To do it the other way round and put a word on a fixed beat, add `"land": 2` to its line: the word marked `*` is then said 2 beats after the line comes in. That needs a pause before the line.

It needs Whisper: `pip install faster-whisper` (free, downloads a model of about 500 MB once). Ask before installing.

After the voice is in, make the beat again if the video got longer (`tools/sounds.py`), and draw the picture again (`npm run picture`), because the words now light up at other times.

## Other languages

Set `"language": "de"` in `lesson.json`, and write headlines and speech in that language. `place.py` then uses the general Whisper model. It writes digits out in English only, so use the `{}` form for every number: `9.{neun.}`. The headline's block needs spaces between words and reads left to right, so it doesn't suit every language. Only English has been tested.
