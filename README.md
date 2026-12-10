# ui-lesson-video

A Claude Code skill that makes short vertical videos teaching one UI or UX detail, filmed on a real interface.

Each video shows a mistake, why it happens, the fix, and the same test again with the fix in place. Claude
opens the real page in a browser, films it and measures it. If a number you list as a claim isn't true on
the page, filming stops.

## Install

```bash
git clone https://github.com/faizalmy/ui-lesson-video.git ~/.claude/skills/ui-lesson-video
```

Then ask Claude for something like:

- "Make a 30 second video about why the button next to our timer keeps moving"
- "Find a UI detail worth teaching on our settings page and write the script"

Claude stops twice for your OK: once with the script, once with the storyboard. It's also told to ask before
anything that costs money and before posting.

## What you need

- Node 20 or newer, and Google Chrome
- Python 3.10 or newer with `numpy`, and `ffmpeg`
- For a voice only: `faster-whisper`, which finds the words in a recording on your own computer

It makes vertical video only (1080 by 1920). It has been tested on a Mac, with English.

## Try the example

The starter is a complete lesson: a recorder whose Stop button moves as its timer runs.

```bash
cp -R ~/.claude/skills/ui-lesson-video/assets/starter my-lesson && cd my-lesson
npm install
npm run film                              # films the page and checks the claims
npm run board                             # out/board.png, the storyboard
npm run picture                           # the film without sound, a few minutes
python3 tools/sounds.py                   # effects and a plain beat
python3 tools/mix.py
python3 tools/finish.py out/example.mp4   # the finished video
python3 tools/check.py out/example.mp4
```

## What's inside

- `SKILL.md`: the steps Claude follows
- `references/`: finding and writing a lesson, about 30 ideas with sources, filming, look, sound, checks
- `assets/starter/`: the project each video starts from
- `evals/`: test prompts for the skill, with made-up pages

## License

MIT, see `LICENSE`. Two things have their own terms:

- [Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), which draws the video, is free for
  individuals, non-profits and companies of up to three people. Larger companies need a license from Remotion.
- The Inter typeface in the starter is under the SIL Open Font License. Its text is in
  `assets/starter/public/fonts/inter-LICENSE.txt`.
