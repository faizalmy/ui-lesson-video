# Check it and hand it over

Contents: [The seven questions](#the-seven-questions) · [What the tool checks](#what-the-tool-checks) · [What only eyes can check](#what-only-eyes-can-check) · [Hand it over](#hand-it-over) · [If they ask you to post it](#if-they-ask-you-to-post-it) · [After it's posted](#after-its-posted)

## The seven questions

Ask them about the **script**, before anything is built, and again about the finished video. They're adapted from [April Wang's checklist](https://x.com/April_Wangtong/status/2129243735141818505). Write the evidence beside each answer. "Partly" and "didn't check" count as no.

1. **Has this way of telling it worked lately for a small account?** A video with one lesson in the same order: over 10,000 views and 20 times its followers, under 10,000 followers, in the last 14 days, opened today. Write down the link, the numbers, and how yours differs.
2. **Are the first three seconds about the viewer, and clear?** Read the headline, the small line and the first spoken words, each on its own. Then ask a person who hasn't seen the script what it's about. This is the one most often marked yes when it's no.
3. **Take the product out: what does the viewer get by about 3 seconds?** A belief corrected, a number measured on screen, or a free fix. Time the picture and the voice.
4. **Are these the account's people?** They'd meet this mistake in their own work. Say who, and where.
5. **Is there something to keep?** Three to five lines that each make sense alone, one of them a check.
6. **Who would save it, and who would send it to whom?** "A designer sends it to the developer who builds her forms" is an answer. "Everyone" isn't.
7. **Does the profile say what the account teaches?** Read the live profile. This is about the account, so a no here doesn't hold the video up.

Tell the user about every no. They may go ahead anyway: the list finds weak spots, and can't promise views. Never call a video proven because it passed.

If the platform won't let you search, look at YouTube Shorts, which can be searched without signing in, or ask the user to search and send you what they find. If that fails too, question 1 is "didn't check". Say so instead of guessing.

## What the tool checks

```
npm run picture                              draws the film without sound (some minutes)
python3 tools/mix.py
python3 tools/finish.py out/my-lesson.mp4    adds the sound and makes the file to post
python3 tools/check.py out/my-lesson.mp4     add --listen if there's a voice
```

After a change to the sound only, `mix.py` and `finish.py` are enough. After a change to the words, the times, the colors or the film, start from `npm run picture`; the tools stop and say so if you forget.

| It says | It means |
|---|---|
| the picture stands still | Nothing moved for 0.7 seconds or longer. Fine on purpose, dull by accident |
| a frame unlike both its neighbors | Something flashed for one frame. Look at it: `python3 tools/sheet.py <file> <from beat> <to beat>` |
| a standing headline flickers | The file wasn't made by `finish.py`, something moves behind the words, or pixels of an earlier word stayed behind (the invisible `textShadow` in `Desk` prevents that) |
| a lot to read at once | Over 7 words in a headline, 14 on screen, or 28 on the last frame |
| a number nobody can place | A number in the words without a unit or a thing ("6 beside the icon"), or px on screen that the voice never calls pixels. It can't see the numbers drawn on the part |
| gone quickly | Over 14 letters a second |
| hard to read | Two colors are too close |
| the sound isn't the latest mix | Run `finish.py` again |

A sheet can catch a motion halfway, such as a box sliding between two cells that looks like two boxes. Before fixing it, render the few frames around that moment: `npx remotion still Lesson out/f.png --frame=N` for each. If each one is right, it's the motion.

During fast camera moves the one-frame check sees only big mistakes. If the picture changes while the camera moves, make a sheet of that moment.

## What only eyes can check

Make a sheet of every moment where something changes. Then look at every held shot at full size, with one beat instead of two: `python3 tools/sheet.py <file> <beat>`. Ask:

- Is anything cut off at the edges, or touching?
- Is every number beside the thing it measures, and centered in its block? Do the numbers add up?
- Pause on each number. Would someone who has never measured a screen know what it counts?
- Does a line run through letters?
- Does the same test run before and after the fix?
- Is every word on screen true for what's on screen at that moment?
- Is anything private visible: names, addresses, an account?

Then the user watches it on a phone, once without sound and once with. If they can say the lesson in one sentence, it works. If not, the script is wrong, and better animation won't save it.

If you can start a second agent, give it a sheet of the frames and the subtitles, nothing else, and ask what the video teaches, what each number on screen means, and what's wrong with it. It finds real mistakes. It can't tell you that people will understand.

## Hand it over

- the video, and its length and size. Give every version you send its own name (`-v2`), so people can compare them and nothing that was posted gets overwritten
- the cover
- subtitles, if there's a voice (`out/captions.srt`)
- a caption
- what was planted or made up, what each claim is based on, and **what you didn't check**

The caption, in this order:

1. what you'll learn, as a how-to, with the words people would search for: "How to stop a timer from pushing the button next to it"
2. the lines to keep, numbered and written out in full, so they work without the video. The video has the short forms
3. one sentence on what was staged
4. one easy question, or none

Plain words. Don't ask people to like or save, and don't trade the fix for a comment: if it's useful, they will anyway. Three to five hashtags are enough.

**Never post, schedule or upload it without a yes for that exact post.** Liking the video isn't that yes.

## If they ask you to post it

Some of this can't be put right later, so go through it before the last click.

- **One yes per site.** Show the text and the cover for each. A yes for Instagram isn't one for TikTok, and a yes for one version isn't one for the next. Check that it's the right account, and that the video isn't already there or scheduled. If it asks for a password, the user signs in.
- **A voice made with AI may need a label. Ask the user before you upload.** None of the three rules mentions a narrator (read 10 December 2026, so read them again), which makes it their decision:
  - [Instagram](https://transparency.meta.com/enforcement/taking-action/transparency-for-ai-generated-media) wants a label on "realistic-sounding audio". If it finds a post without one, it stops recommending it to new people until the label is there.
  - [TikTok](https://www.tiktok.com/support/faq_detail?id=7636670084747893268) wants one on realistic AI audio. On its website, the switch is only there before you post.
  - [YouTube](https://support.google.com/youtube/answer/14328491) lists the cases that need one, and a voice-over isn't among them. The small print where you upload does say "realistic sounds".
- **Turn scheduling on before you fill anything in.** On Instagram's website the same button says Share, and posts at once, until "Schedule content" is on. It then suggests today.
- Instagram's website opens a video cropped to a square. Choose Original, and check that the whole frame is there.
- **Upload the cover.** The frame a site chooses can cut the headline off.
- **Read the date, the time and the time zone back** after you've set them. YouTube starts at midnight tomorrow.
- On TikTok a scheduled post can't be edited. On its website a hashtag is only a link if it was picked from the list that opens while you type; a pasted one stays plain text.
- YouTube takes the subtitles as a file, during the upload.

Then find it in the site's own list of scheduled posts, and tell the user where it is and when it goes out.

## After it's posted

Open the post where you're signed out, and read it: the caption, the cover, the sound, the subtitles, and whether the hashtags are links. A scheduled reel of ours once went out without its caption.

Compare videos at the same age (a day, a week), by saves and sends per 1,000 views as well as views. One good result doesn't prove a format, and one bad one doesn't end it. Keep a list of lessons already done.
