# The lesson: find it, prove it, write it

Give this step the most time. The picture can be perfect, and a viewer can still ask what it was about.

Contents: [What's worth teaching](#whats-worth-teaching) · [Find one that already works](#find-one-that-already-works) · [Prove it on the real part](#prove-it-on-the-real-part) · [One sentence](#one-sentence) · [The story](#the-story) · [The words](#the-words) · [Lines to keep](#lines-to-keep) · [What to show the user](#what-to-show-the-user)

## What's worth teaching

A detail is worth a video when all of these are true:

- **The viewer has it in their own interface right now.** They can stop watching and go look.
- **It can be seen without sound**, in one part of a screen, on a phone.
- **It can be measured.** A number turns "looks a bit off" into a fact: the button moves 9 px, the corner is 14 px and should be 10 px.
- **One change fixes it**, and the viewer could ask for that change in a sentence.

Look across the whole job of building an interface: focus, forms, tables, empty and error states, touch, loading, motion, text that grows. Spacing and corners are only the part everybody films. [lesson-ideas.md](lesson-ideas.md) has a list with sources.

Two kinds need extra care. A **behavior** lesson (a menu that closes too early) needs a part that really works, because in a demo where nothing responds the viewer can't tell the mistake from the demo. A lesson about **the user's own product being good** is an advert; teach the detail and let the product be where it happens.

## Find one that already works

Don't invent lessons. Start from one that has taught people before, then teach it on the user's interface in the user's own look.

1. Ask if there's a teaching account or video the user likes. If so, start there.
2. Otherwise take one from [lesson-ideas.md](lesson-ideas.md), or search the platform for the detail in plain words ("why does my icon look off center").
3. Prefer proof from small accounts. A format that got **over 10,000 views and over 20 times the account's followers, in the last 14 days, on an account under 10,000 followers** worked by itself. A big account's view count mostly shows the account.
4. Open every video you'll cite today. Saved lists go stale: reels and whole accounts disappear within days.
5. Watch all of it and read the spoken words. Still frames alone give you the wrong steps. If it won't play without signing in, look for the same video on YouTube, where it often has subtitles, or ask the user what it says.

Borrow the lesson and the order of its steps. Leave the look, the words and the footage: those are theirs.

Keep a source beside every line that claims something (`source` in `lesson.json`): a link, or "measured". A claim with neither comes out. This catches the sentence that sounds right and isn't.

Be careful with what looks like proof. A list of winners never shows who failed with the same idea, so look for one. Nested corners got [about 3.6K plays](https://www.instagram.com/ariakitjs/reel/DfNtD_oiZr6/) explained with a formula on an empty shape, and [over a million](https://www.instagram.com/ariakitjs/reel/DgVq7kDSK1N/) on a real card with the problem first. That fits "show it on a real interface", but the account also grew a lot between the two (read 10 December 2026).

## Prove it on the real part

Measure before you write. Open the real page, make the mistake, and read the numbers from the browser. `film/film.mjs` does this and stops when a claim isn't true.

Things that looked like facts and weren't, in videos made this way:

- "The error mark pushes its neighbors." On the live part nothing moved.
- An icon that was level at 16 px was 4.5 px off at 24 px.
- A list of twelve dead buttons had ten when somebody clicked them.
- A rule from another video, reworded slightly, gave a different answer than the original.

So: try the rule on the source's own numbers and on your part. Measure at the size you film, in the run that films it. Test the limits too (the corner rule stops working when the space is more than about half the outer corner), because the first comment will. Say which browser you checked. If the fix uses something new in CSS, look up which browsers have it ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS) has a table for each property) and what people see in the others. If they lose something, the caption says so.

**Choose the example that shows it best.** Of the same button or label there are often ten on the page. Take one where the sum comes out in whole numbers at the size you film, and where the fixed version looks clearly right. On one map, the rule was correct for every label, but a long icon nearly touched the edge, so the fix would have looked like the mistake.

**Planting the mistake is fine, hiding that isn't.** If the part ships correct, change one visible setting to show the mistake, change it back on screen, and say so in the caption. If the user's own interface has the mistake for real, that's the best demo there is, if they're happy to show it.

Never say that a tool, an AI agent or other people get this wrong unless you ran it and saw it. Otherwise ask the viewer about their own: "Does your timer shake?"

## One sentence

Write the lesson as one plain sentence with no technical words, the way you'd say it to a friend who doesn't code:

> When a number keeps changing, give every digit the same width, so nothing beside it moves.

If it needs "and" twice, it's two videos. If it needs padding, flex or baseline, you haven't found the plain version yet. This sentence goes to the user first; everything else follows from it.

## The story

This order is put together from lessons that were watched a lot. Times are for a 30-second video.

| | What happens | Why |
|---|---|---|
| 0 to 1.5 s | The real interface, with the mistake happening. The headline asks about the viewer's own: "Does your timer shake?" | They need to know what they're looking at, and that it's theirs |
| to 3 s | The reason, said and shown: "A 1 is thinner." | A small surprise is a reason to stay |
| to 7 s | What it does, with a number: "So the button moves 9 px." | Now it's a fact |
| to 12 s | The fix most people try, and what's still wrong, measured | It answers "just put it in a box" before it's typed. One or two, or none if there's no tempting one |
| about 12 s | **The fix**, in one line the viewer can use | It should land before the middle. A run of failures gives people nothing to use or to send on |
| to 22 s | The same test again, now right. Then it holds somewhere else: another size, longer text, a list | Proof, and a second reason to care |
| the end | A plain last line ("Now check yours.") and three lines to keep | The frame worth saving |

- The second half shows **working** interface. One mistake, then the fix carries the video.
- Run the **same** test before and after. Showing the fix on easier content proves nothing.
- Stop after the proof. A second lesson is the next video.
- Let the lesson decide the length. Good ones ran from 20 seconds to 2 minutes.
- Use real time. A clock that runs four times too fast makes a mistake look staged.

## The words

- **One headline at a time, 7 words at most** on one or two lines of about 20 letters, and 14 words on screen while the interface is moving. The last frame may hold 28, with the headline, the small lines and "One, Two, Three" counted. People can't read and watch at once.
- No text panels, no code on screen, no paragraph under the headline.
- Headline and voice say the same thing. Where they must differ, the headline shows the short form: `9_px.{nine_pixels.}`
- **Every number says what it counts.** One video got as far as the upload with "6 beside the van" and "so 6 looks like 3", and its owner stopped it: viewers don't know what the 6 is.
  - Give it a unit or a thing: "9 px", "3 cards", "10% of the button's height". Say whose height, or an agent may take the text's. `tools/lesson.py` lists the numbers in the words that have neither. The ones drawn on the part you have to look at yourself. Keep the units in the script you send the user too: "measured: 12 px at each end".
  - For people who don't design or code, px may mean nothing either. Show the space filled in, and call it what it is the first time: "6 pixels of space". Or leave the number out and compare: "twice the space", "the same all round".
  - Say the unit in the voice too, `6_px{six_pixels}`. The picture can be changed later, a recording can't.
  - **Units aren't enough if there are too many numbers.** With a unit on all of that video's spoken numbers, a test listener was still lost. Three stayed in the voice, the ones that prove the mistake and the one to ask for. The other lines say what you see: "so the text looks squeezed", then "now it has room". The picture keeps its numbers, each with its unit: they show the sum while the voice says what it means. We took them off once, and the owner saw at once that something was missing. When someone asks for one fix on a finished video, change that and nothing else, and list anything else you think should go.
- Numbers must add up for someone who pauses: 27 px minus 18 px is 9 px, and the button moves 9 px.
- Plain words only. Write "space", "corner" or "line" where you'd say padding, radius or baseline.
- Change any sample data that looks like a second bug (a name cut off, a total that's wrong).
- Say who does what. "It shifts" needs an "it" the viewer can see. When the camera goes to another part, name that part: "By the text, the curve cuts in."
- The cause and the fix mustn't sound alike. "Even spacing is why", then "same space all around", tells people to do what caused it. "Match the space above" doesn't, and it says which space to copy.
- **The last line must make sense alone and be easy to answer.** "Now check yours." and "Got a row like this?" work. "Will anyone swipe yours?" was confusing, since nothing before it was about the viewer.

Most people speak about 2.5 words a second with pauses. Ten syllables fit before the 3-second mark, so the first two lines together are about eight words. `python3 tools/lesson.py` warns when a line has too little time, and estimates what a voice has said by 3 seconds.

Then read only the spoken words, without the headlines and the picture. Someone who's listening needs the same three things: a first line about them, the reason by 3 seconds, and a last line that makes sense.

## Lines to keep

Three short lines on the last frame, which also go in the caption in full:

1. the rule
2. its limit, or its second half
3. **a check that passes or fails**, and that the video itself ran

Base the rule on something people can see or ask for. "0.21 times the radius" is exact, and useless when the code says the radius is 9999px. "10% of the height" comes to about the same on a round end, and works whatever the code says. The exact sum can go in the caption.

Each line has to work when it's pasted somewhere on its own. "Same width for every digit" does. "None after the last one" doesn't: none of what?

Write them in the form the viewers would use. If they build with an AI coding agent, these are lines to tell it, and the third makes [the agent prove its own work](https://code.claude.com/docs/en/best-practices#give-claude-a-check-to-run). For designers, name the setting in their tool. For people who write the code themselves, give the property. Ask the user which; the default is lines for a coding agent, because they work for all three.

Before you print them, try them: give a fresh agent the broken page and only those lines. If it doesn't fix the page, rewrite them. If it does, that's one run, so don't promise viewers results. If you can't start one, say the lines are untested. Lines for a design tool have to be followed in that tool. If you can't open it, ask the user to try them, and say they're untested until then.

## What to show the user

Before anything is built, send one message they can read in two minutes: about 400 words, more than half of them the script.

1. the lesson in one sentence. They're waiting for it, so nothing comes before it
2. the script, a row for each line: the second it starts, the headline (and any words only the voice says), what's on screen (small lines and the lines to keep too), the source
3. what they should know before they say yes, a line each, and only what applies: what you staged, such as a planted mistake or a hidden column, what nobody has checked, the [video tool's license](../SKILL.md#good-to-know) if more than three people work there, which of the [seven questions](checks.md#the-seven-questions) got a no
4. the other lessons you found, one line each
5. what you need from them: whether every line is clear, and what only they can do, such as trying a line in their design tool or agreeing to show their own page. Something you ask for here doesn't go under 3 as well

The rest is in `notes.md`. Link it once, for whoever wants it.

Then **wait for them to say it's clear**. If they ask what a line means, the line is wrong; rewrite it and send it again instead of explaining it. An AI reader is good for finding mistakes but can't stand in for this: a finished video was once thrown away because its user couldn't follow it, after three AI readers could.
