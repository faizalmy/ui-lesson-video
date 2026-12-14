# Look and motion

`src/Lesson.tsx` is the film: what the camera looks at, which picture is up and what's drawn on it, beat by beat. `src/kit.tsx` has the pieces. The words are in `lesson.json`.

Contents: [Make it theirs](#make-it-theirs) · [The frame](#the-frame) · [Plan it as a table](#plan-it-as-a-table) · [Camera](#camera) · [Marks](#marks) · [Pace](#pace) · [Storyboard](#storyboard) · [Cover](#cover)

## Make it theirs

The starter's green desk and Inter are stand-ins. Before the first storyboard, change `look` in `lesson.json` to the user's brand, so it looks like their account and not like this skill:

- **Typeface:** the one their product or site uses. Put the file in `public/fonts` and set `font` and `fontFile`, or leave `fontFile` empty for one that's installed on this computer. It needs a bold weight, and they need the right to use it in video. The headline's block and the numbers fit themselves to its letters. `tracking` is the space between the headline's letters: -0.035em suits Inter, and most others want about -0.01em.
- **Desk:** two close tones, light at the top left. Let it differ enough from the part that the part's edge shows.
- **Ink:** one dark color does the headline, its block and every mark. A second accent color usually competes with the interface, which brings its own.
- `waiting` is for words not said yet, `label` for the small line. `tools/check.py` stops if any of them is too weak to read.
- A dark look works too: a light `ink`, a dark `desk`, and `card` as the part's own background.

Leave out what makes these videos look alike: glows, gradients on text, a window frame with three dots, emoji, a pill around every word, confetti on the fix. The part is the picture, so keep the rest quiet.

If the user shows a video they like, take its order and its movement, and keep their own look. Copying someone's look is the fastest way to be seen as a copy.

## The frame

1080 by 1920, 60 frames a second. Instagram, TikTok and YouTube Shorts cover parts of it with their own buttons and text. Keep everything that must be read inside **y 220 to 1440**, and left of **x 940** below y 1000. Those are the largest covered areas we found for the three. We haven't measured them on a phone, and apps change, so look at a private upload on a real one once.

The kit puts the headline at the top, a small line under it, and the part below, passing under the headline when the camera goes close. It fades out between y 670 and 540, so keep what a shot is about below that. The last frame has the headline, three lines, and the whole part again.

Headlines are 84 px, about 20 letters to a line, two lines at most, and one line for the last one. A line to keep holds about 35 letters. `tools/lesson.py` guesses the widths from Inter, so with a wider typeface look at the storyboard. If something doesn't fit, use fewer words.

## Plan it as a table

Before touching `Lesson.tsx`, write one row per headline:

| Beat | Headline | Camera | Picture | Drawn on it | Sound |
|---|---|---|---|---|---|
| 0 | Does your timer *shake?* | the whole recorder | 11:09 to 11:11, running | where the button was | tock on each second |
| 3.2 | A 1 is *thinner.* | close on the digits | 11:11 to 11:12 | 18 px under the 1, 27 px under the 2 | tock |
| 9 | So the button moves *9 px.* | timer and button | 11:21 to 11:22 | the 9 px it moved | drop |

**One thing happens at a time.** The camera arrives, then the picture changes, then the mark comes in. If two things move together, the viewer sees neither.

The film runs on beats so that picture, voice and music share one clock: at 120 beats a minute, two beats are a second. Put big changes on a whole or half beat.

In the code every time hangs on a line: `beat("effect", 2.5)` is 2.5 beats after the line `effect` comes in, and `beat("effect", "moves")` is when that word lights up, with or without a voice. Don't type beats as plain numbers, or the film falls apart when a line moves.

## Camera

One camera, no cuts. `SHOTS` is a list of places to look at, in the part's own px:

```tsx
{at: beat("effect", -0.2), on: mark("wrong", "row"), wide: 990, y: 900}
// just before the line "effect" comes in, go and look at the row, so that it's 990 px wide in the frame, its middle at y 900
```

- Start on the whole part, so people know what they're looking at. Then go where the sentence is.
- **Go close.** The mistake should be at least a third of the frame's width. Details that are clear on your monitor disappear on a phone.
- Show wrong and right from the same place, at the same size.
- Hold still and flat for the proof. `tilt` is for wide shots only.
- Frames cut words off. Look at the edges of every shot: a name that's half outside looks like a mistake. Move the shot, or use `Faint` to quiet everything that isn't the point.
- A small `drift` is on by default, so a held shot is never frozen.

## Marks

Draw as little as possible, next to the thing, at the moment it's said. Take it away before the camera leaves.

| To say | Use |
|---|---|
| this is how wide, or how far | `Gap`: a filled block with the measured number and its unit, 9 px. What doesn't fit inside is cut off: use a smaller `text`, `under` to put it below, or `stack` in a narrow, tall block, which puts the px under the number. A text shows as it is, such as `n="same"`. Two side by side look like one bar, so make each a px narrower at both ends |
| this is the space, and it goes round a corner | `Between` two measured boxes, with a `Gap` on it for the number (no `swell`, or its block shows) |
| these line up, or don't | `Line` along the edge, never through letters. For columns of digits, a light lane behind each one, as at the end of the example |
| it was here, it should be here | `Box` with `dash` |
| look only at this | `Faint` over everything else. In a close shot, `left={0}` makes the rest disappear, so no half words stand at the edges |
| what it does now | `Note`: "moves 0 px" |
| somebody taps | `Finger`, where it doesn't hide what changes, and beside the words unless tapping them is the point. `at={middle(mark("wrong", "button"))} press={hit(n, beat("fix", 1.5))}`. In a swipe it travels exactly as far as the cards, `at={[210 - value(name, "x"), 90]}`, and lifts off while they're still moving |
| this piece goes there | `Cut`, filmed on its own |
| it moves one step per press | `Box`, its rect mixed (`mix`) from one measured cell to the next over about 0.3 beat on each press, then the next state's picture takes over. A jump between pictures hides the step |
| it's gone | `Box` on its last place, growing a few px with `pad` and fading over about 1.5 beats, while the camera holds still. A dashed `Box` there looks like it's still there |
| this is the one the voice means | `Box` round it, drawn as the word is said, gone before the camera moves on |
| say this to the agent | No kit piece: write it in `Lesson.tsx`. The line types itself out under its label as the voice reads it, like a prompt. It counts toward the 14 words on screen |

Positions and numbers come from `mark("state", "name")`, or from `value` if a function measured them, never typed by hand. If you need a new kind of mark, write it in `Lesson.tsx` with the same ink. Inside `Stage`, `useContext(Scale)` is the camera's zoom: divide by it, and a line stays 5 px thick however close the camera is.

## Pace

- About **2 seconds for each thing to look at**. One second feels rushed, and four feels stuck.
- Camera moves take 1.3 to 1.6 beats. A mark draws itself in about half a beat.
- Let the picture change **before** the voice explains it, so people see it first.
- The fix has to be seen happening: close up, in about half a second. A fade that grew slowly in a wide shot went unnoticed.
- The last frame is for reading, so it needs longer: about 4 seconds after its last line has come in.
- Without a voice, the headline's block moves at a reading pace. `"land": 3` on a line brings it to the word marked `*` 3 beats after the line comes in, so a number lights up as it appears in the picture.
- Something should always be moving a little, but more movement isn't better. Of three videos we measured, the one that moved most got the fewest views.
- A press needs an answer: the finger dips, the part changes, a click sounds, all on the same beat.
- No shaking, no flashing.

## Storyboard

```
npm run board                                               one frame per headline
npx remotion still Board out/board.png --props='{"at":[0,2.6,4.6,12],"covered":true}'
npx remotion still Lesson out/frame.png --frame=360         one frame at full size. At 120 beats a minute a beat is 30 frames, so this is beat 12
```

`covered` tints what the apps cover. Draw every shot with it once, because a list or a number on the right ends up under their buttons easily. Look at the board at phone size, and ask of every frame: could a stranger say what this shows without the frames around it? Is every number next to what it measures, and does it say what it counts? Is anything cut off, touching, or on top of text?

Choose moments where a mark has just landed and where the camera is furthest in, and not only the calm ones. Then show the user the board and wait for their OK. Changing a frame now takes a minute. After the voice is recorded it can cost a new recording.

`npm run studio` plays it in the browser. Open it in Chrome, which also draws the final video. In other browsers the headline's block may sit wrong.

## Cover

`npm run cover` makes one from a frame of the film. `"cover": { "beat": ["hook", 3], "down": 90 }` is the frame 3 beats after `hook`, with everything moved down 90 px. Choose a moment with the viewer's problem in the headline and the mistake visible: "Does your timer shake?" beats "UI tip #4". Profile grids crop covers to 3:4, so the headline and the part have to sit between y 240 and 1680. That's what `down` is for.
