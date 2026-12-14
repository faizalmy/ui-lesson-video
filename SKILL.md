---
name: ui-lesson-video
description: Make a short vertical video (Reels, TikTok, Shorts, X, LinkedIn) that teaches one UI or UX detail on a real interface - the mistake, why it happens, the fix, and proof, with every number measured in the browser. Covers finding a lesson that's true and worth teaching, writing the script, filming the live page, animating it with a moving camera and marks, music, effects, an optional voice, subtitles, cover, caption and checks. Use it whenever someone wants a UI tip, UX lesson, design tip, frontend tip or before-and-after video, wants to explain why an interface looks or feels off (spacing, alignment, corners, focus, forms, tables, states, touch, loading, motion), wants to turn a component or page into a teaching reel, or asks for UI lesson ideas or scripts, even if they never say "lesson" or "skill". Not for product launch films, full app demos or long courses.
---

# UI lesson video

One detail, one real interface, about 20 to 60 seconds. The viewer sees a mistake they have in their own work, learns why it happens, sees the fix, and leaves with lines they can use today.

What makes these work is the lesson, so most of the care goes there. The animation is the easier half: a starter project films the real page, measures it and draws the video.

## Two stops

Wait for the user at both. They're cheap to change before and expensive after.

1. **The script** (step 3): the lesson in one sentence and every line. Go on when a person says it's clear.
2. **The storyboard** (step 5): the frames. Go on when they say it looks right.

Anything that costs money and anything public needs its own yes, each time: a paid voice, a paid track, posting. If the user told you up front to go ahead without asking, do that for the two stops, send the script along with the storyboard, and still ask about money and posting.

## Steps

Keep a short task list, so the user can see where you are.

### 1. Find out what you need

Look before you ask: the repository, the link, their site and account. Then ask only what's missing, in one message:

- **Which interface** to show it on. Theirs is best.
- **Who watches, and what they build with.** This decides the words and the form of the fix: a line for an AI coding agent, a setting in a design tool, or a CSS property.
- **A lesson or a teaching video they like**, if they have one.

Don't ask about music, voice or length yet.

### 2. Choose the lesson and prove it

Read [references/lesson.md](references/lesson.md). [references/lesson-ideas.md](references/lesson-ideas.md) lists about 30 details, most with a source.

Find two or three, each with the lesson in one sentence, what goes wrong on their interface, and the source. Take the best one, open the real page in any browser you can drive, make the mistake and measure it. If the numbers don't support it, choose another. Better now than in the comments.

Don't stop here unless they asked for ideas. Write the script for the best one, and name the others under it.

No browser to drive? Set up the starter now (steps 3 and 4) and measure with `npm run film`.

### 3. Write the script, and stop

Copy the starter, because the script lives in it. Nothing has to be installed yet:

```bash
cp -R <this skill's folder>/assets/starter ./<lesson-name>
```

Write `lesson.json`: the sentence (`about`), each headline with its beat, what's on screen and the source (`lines`), the small lines (`tags`) and the last frame (`list`). What's in it now belongs to the example, so empty `sound.cues` and `sound.quiet` too. They come back in step 6. `python3 tools/lesson.py` prints the script in plain words, and warns about what's too long, too wide or left over. Write the voice as full sentences, every step spelled out, and test it on a cold listener before you send it ([how](references/lesson.md#spell-out-every-step)). What you measured, and the answers to the [seven questions](references/checks.md#the-seven-questions) with their evidence, go in `notes.md` beside it.

Send the user the short message that [lesson.md](references/lesson.md#what-to-show-the-user) describes, and wait. If they only wanted an idea or a script, you're done here.

### 4. Film the real interface

This is where the starter needs its packages: `npm install`, with Node 20 or newer, and Chrome. Step 6 needs `ffmpeg` and Python 3.10 or newer with `numpy`. Check what's there, and ask before installing anything.

Read [references/film.md](references/film.md). Fill in `film/states.mjs`, with every number the script says under `claims`, then `npm run film`. It stops if a claim isn't true.

### 5. Build the picture, and stop

Read [references/look.md](references/look.md). Put the user's typeface and colors in `lesson.json`, plan the film as a table, then rewrite `src/Lesson.tsx`. Draw storyboards (`npm run board`) and fix what you see until every frame can be understood alone. Run `npm run types`.

Show the user the storyboard and wait.

### 6. Sound

Read [references/sound.md](references/sound.md). Make the effects and the beat, set the cues, mix. Ask whether they want a voice, and whose. Their own is free. For a paid one, go over the spoken words once more, say the price and wait.

### 7. Render and check

Read [references/checks.md](references/checks.md). Render, finish, run `tools/check.py`, look at sheets of every change, answer the seven questions again. Fix what's broken before the user sees it.

### 8. Hand over

The video, cover, subtitles and caption, with what was staged and what you didn't check. Ask them to watch it on a phone. Posting is their call. If they ask you to do it, read [this first](references/checks.md#if-they-ask-you-to-post-it): some of it can't be changed afterwards.

## What matters most

- **Never make up a lesson, a number or a source.** Every claim in the script has a link or a measurement behind it, or it goes.
- **One lesson.** When a second good point turns up, it's the next video.
- **Show it, don't write it.** Seven words in a headline at most, and no text panels. If the picture needs a paragraph, choose another picture.
- **Spell out every step in the voice.** Explain the setting before the mistake (what the thing is, what each mark means, what the keys do), then say each action and its result as a full sentence, with one name per thing. Keep it general: "a product in the middle of the list", never the demo's own data. Short headlines on screen, full sentences spoken. Test the spoken words on a cold listener step by step before filming: [lesson.md](references/lesson.md#spell-out-every-step).
- **Every number says what it counts**, on the mark, in the headline and in the voice: "9 px", "3 cards", "twice the space". You've been measuring for an hour and know what the 6 is. The viewer sees a 6.
- **Start with the viewer.** The first frame shows the mistake happening and asks about their own interface. Logos and greetings can wait.
- **The fix carries the video.** It lands before the middle, and then people see it work.
- **Be honest about staging.** If you broke the part to show the mistake, the caption says so.
- **The user's look, never the starter's.** The example is there to show how the pieces fit.

## The starter

`assets/starter` is a complete example: a recorder whose button moves as its timer runs. To see it, or to check that everything works on this computer, run the whole chain on a copy of it before you change anything:

```bash
npm install
npm run film                              # takes the pictures and checks the claims
npm run board                             # out/board.png, the storyboard
npm run picture                           # the film without sound, a few minutes
python3 tools/sounds.py                   # effects and a plain beat
python3 tools/mix.py
python3 tools/finish.py out/example.mp4   # the file to post
python3 tools/check.py out/example.mp4
```

| File | What's in it | Change it? |
|---|---|---|
| `lesson.json` | words, times, colors, sound cues | always |
| `film/states.mjs` | the page, its states, what's measured, the claims | always |
| `src/Lesson.tsx` | camera, pictures and marks, beat by beat | always |
| `src/kit.tsx`, `src/clock.ts` | headline, camera, marks, timing | rarely |
| `film/film.mjs`, `tools/` | filming, voice, mix, export, checks | rarely |
| `demo/index.html` | the example's page | replace or delete |

**Everything is timed from its line.** `beat("fix", 1.5)` in the film and `["fix", 1.5, "snap", ...]` in the sound both mean one and a half beats after the line `fix` comes in. A word of the headline works too: `beat("fix", "digit")` and `["fix", "digit", "snap", ...]` are when it's said. Move a line, and its picture and sounds go with it.

A headline is one string that holds what's shown and what's said: `"{Tell_your_coding_agent:} Same width for / every *digit."`

- `/` starts a new line, and `*` marks the word that keeps the block of ink
- `_` joins words into one block
- `{}` holds what's said when it differs from what's shown: `9_px.{nine_pixels.}`

If the user has their own way of making videos, use that. The lesson, the measuring and the checks work with any editor.

## Good to know

- The starter uses [Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), which is free for individuals, non-profits and companies of up to three people. Larger companies need a license. Tell the user before you build.
- It makes vertical video only, and has been tested on a Mac.
- The starter's typeface is Inter, under the Open Font License (the text is beside it).
- How well a video does is never certain. This way of telling a lesson has worked for some accounts and not for others, so don't promise views.
