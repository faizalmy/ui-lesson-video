# Film and measure the real interface

The video shows pictures of the real interface, laid out by a real browser, and every number in it is read from that page. Nothing on the part is redrawn by hand. That's what makes the lesson believable, and it's also less work: CSS does the mistake and the fix.

Contents: [Choose the part](#choose-the-part) · [Film the part](#film-the-part) · [Something that scrolls](#something-that-scrolls) · [Plant the mistake](#plant-the-mistake) · [Claims](#claims) · [When something goes wrong](#when-something-goes-wrong)

## Choose the part

- One part of a screen: a card, a row, a form, a menu. Small enough that the mistake can fill half a phone's width.
- It really works. If the lesson is about clicking or typing, those have to do something.
- Use the user's own interface when you can: their site, their app running locally, a page of their design system. Only use somebody else's with permission, and never show private data. Swap in made-up names, or film a demo account.
- If there's nothing to film, build one small page for it, as `demo/index.html` does. Give it the user's typeface and colors, and content from a real job ("Kitchen ceiling 11:17", and never "Item 1"). Tell the user it's a made-up page, and don't let the video suggest otherwise.

## Film the part

`film/states.mjs` says what to film and `npm run film` does it. The example in it is complete; replace it piece by piece.

```js
export default {
  url: "http://localhost:3000/orders",        // anything your browser can open, a file too
  part: "#orders tbody tr:nth-child(2)",      // the one element the video shows
  viewport: { width: 390, height: 700 },      // near the part's own size
  scale: 8,                                   // at least the zoom of your closest shot
  ready: async (page) => { await page.click("text=Got it"); },
  measure: {
    icon: "td svg",                           // a box: [x, y, width, height, corner], from the part's top left
    label: { lines: "td .name" },             // each line of wrapped text
    price: { chars: "td .price" },            // each character
    cells: { box: "td", all: true },          // every match
    bend: ({ edge }) => edge(".card", [30, 30], [-1, -1]) - edge(".photo", [30, 30], [-1, -1]), // a number you work out
  },
  states: {
    wrong: { css: ".row{align-items:center}" },
    right: { css: ".row{align-items:flex-start}" },
    open:  { do: async (page) => { await page.click("button"); }, fresh: true },
    "narrow 260": { width: 260 },
  },
  moves: { opening: { from: "right", do: (page) => page.click("button"), ms: 400 } },
  cuts:  { icon: { state: "right", only: "td svg" } },
  claims: (m) => [["the icon sits 9 px too low", m.wrong.icon[1] - m.right.icon[1], 9, 0.5]],
};
```

- **States** are still pictures: some CSS, a width, something clicked, or all three. They run in order on one page. `fresh: true` reloads first, which you want after a click that can't be undone.
- **Many states make a movement.** For a part that gets narrower, film every width: `Object.fromEntries(Array.from({length: 80}, (_, i) => ["w" + (340 - i), {width: 340 - i}]))`. The text then wraps exactly as it does in the browser. Step through them in `src/Lesson.tsx`.
- **Moves** are filmed as they happen, one picture per video frame, with the page's clock stopped in between. Use them when the change itself is the lesson (a menu closing too early). In `src/Lesson.tsx`, `during("opening", n, beat("fix", 1.5))` is the right picture at beat `n` when the move starts 1.5 beats after the line `fix`. CSS is exact; a script that animates moves in steps of 16 ms.
- **A function in `measure`** runs in the page and gives a number or a list, for anything that isn't a box. It gets `part`, the element, and `edge(selector, [x, y], [dx, dy])`: how far that box reaches from a point inside it, in one direction, round corners included. The example is the space at the bend between a photo and the card around it. The function can't use anything from outside itself. In the film, `value("wrong", "bend")` reads the number.
- **Film every step a motion passes through.** When the voice says "one cell at a time", film one state per key press, so the box can be shown moving row by row: `"down 1": { do: (page) => page.keyboard.press("ArrowDown") }`. Film a hover as its own state, so the highlight shows before the click: `{ do: (page) => page.hover("text=Delete row") }`.
- **Measure after the page settles.** Each state already waits until its measurements come out the same twice, 40 ms apart. If a box still comes out off (an animation that starts late, or pauses partway), wait for it in `do`: `await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"))`.
- **Measure the thing the mark goes round.** For a mark round a table cell, measure the cell (`td`), not the text inside it.
- **Cuts** are single pieces on a clear background, for something that has to lift off the part.
- `do` gets a [Playwright page](https://playwright.dev/docs/api/class-page). If the page waits before it reacts (a search that runs after you stop typing), wait for the result in `do`: `await page.waitForSelector(".no-results")`.
- **A color-blind view:** `await (await page.context().newCDPSession(page)).send("Emulation.setEmulatedVisionDeficiency", { type: "deuteranopia" })` in `do`. It stays on until `type: "none"`. Other types look different (`protanopia` makes red much darker), so write on screen that it's simulated, and tell the user which one it is.
- Dark mode, a touch screen or a language: `context: { colorScheme: "dark", hasTouch: true, locale: "de-DE" }`. Try taps with `page.touchscreen.tap` and not with clicks: Chrome also accepts a touch that lands just beside a control. Of the same 100 spots on a settings row, 8 worked by touch and 2 by mouse.
- If the page needs a sign-in, ask the user to save one themselves with `npx playwright-core open --save-storage=film/signin.json <address>`, then add `context: { storageState: "film/signin.json" }`. That file signs anyone in as them: it stays out of git and out of anything you send.

Everything lands in `public/part`: the pictures, and `meta.json` with the measurements. Look at a few pictures before going on. Check that the text is the right text, the fonts loaded, and nothing is hovered or focused by accident.

## Something that scrolls

Film one picture for each video frame of the swipe, as states. Don't film the scroll as a move: a smooth scroll ignores the stopped clock and is over before the second picture.

```js
const to = (x) => ({
  css: `.row{scroll-snap-type:none}.row>*{translate:${-(x % 1)}px}`, // Chrome scrolls in whole px, so the cards carry the rest
  do: (page) => page.evaluate((x) => document.querySelector(".row").scrollTo({ left: x, behavior: "instant" }), Math.floor(x)),
});
const swipe = (name, from, end, frames) => Object.fromEntries(Array.from({ length: frames + 1 }, (_, i) => [`${name} #${i}`, to(from + (end - from) * (1 - (1 - i / frames) ** 3))]));
const scrolled = () => { const row = document.querySelector(".row"); return row.scrollLeft - (parseFloat(getComputedStyle(row.children[0]).translate) || 0); };
// measure: { x: scrolled }
// states: { ...swipe("swipe", 0, 132, 36) } is 0.6 seconds, fast at first. It plays like a move: during("swipe", n, beat("fix", 1))
```

- **Find out where it really rests** before you switch snapping off, and let the video stop only there. With snapping on, every position in between jumps back.
- A fade that follows the scroll in CSS (`animation-timeline`) is filmed as it is. If a script draws it, wait for it in `do`. Only things that fade in as the page itself is scrolled to them are filmed as if they're there already. To make it grow in, film its size in steps: `!important` in a state's `css` is stronger than an animation.
- **Show what's hidden.** Cards outside the row are measured too (`cards: { box: ".card", all: true }`). Film one state so wide that all of them are in view (`open: { width: 648 }`, with a `viewport` that's wider still), and take a cut of each from it. Then `<Cut name="card 4" x={-value(name, "x")} o={0.4} />` puts each one faintly where it really is. Draw it, and a dashed `Box` round it, before `Part`, so only what's outside shows.
- Show the start, the middle and the end. A rule about edges has a different answer at each.

## Plant the mistake

Most interfaces you'll film are already right. To show the mistake, change **one** setting and write down which:

- It has to be the mistake people really make, the way they make it: `align-items: center` on a row, and not an icon pushed down by 9 px.
- The fix puts that same setting right, on screen, in the same place.
- Change nothing else between wrong and right: same content, same width, same camera.
- Put the two pictures side by side at full size. Sometimes the fix changes a second thing: in the starter's example, the typeface also swaps in a wider 1 with a foot. Say so in the caption, or choose a part where it doesn't happen.
- Say what you planted in the caption: "I broke it on purpose to show you."

## Claims

Every number and every "same" in the video goes into `claims`, with how far off it may be. The film stops when one isn't true. Then change the lesson, never the number.

- Still finding out? Leave the claimed number off, and it only prints what it measures: `["how far the icon is off", m.wrong.icon[1] - m.right.icon[1]]`.
- Round the way a viewer would. 8.8 px can be "9 px" if everything else on screen adds up with 9.
- Measure in CSS px, at the size you film.
- Include the claims with no number: "nothing moves" is a difference of 0.
- Places and sizes are measured for you. Anything else, such as a word, a color or how many rows there are, you can read in a state's `do` and keep in a variable: `do: async (page) => { rows = await page.locator("tbody tr").count(); }`. Then claim it: `["the search finds nothing", rows, 0, 0]`.
- The kit's `Gap` and `mark` read the same file, so a number on screen is always the measured one. Only headlines are typed, which is why they need claims.

`node film/film.mjs --check` measures the live page again without filming. Run it before you hand over if the page could have changed.

## When something goes wrong

| You see | Try |
|---|---|
| "No browser found" | Install Chrome, or `npx playwright-core install chromium` |
| "never came out the same twice" | Something on the page keeps moving: a spinner, a video, a clock. Hide it in that state's `css` |
| A banner or chat bubble in the picture | Close it in `ready`, or hide it with `css` |
| Something isn't measured | It isn't on the page in that state, or it's hidden. The error names the state |
| The site is in the wrong theme | It keeps its own setting. In `ready`: `await page.evaluate(() => localStorage.setItem("theme", "dark")); await page.reload();`, with the name that site uses |
| "the window would cut its picture off" | A state is wider than the window. Make `viewport` wider, and check that the page doesn't switch to another layout |
| A menu is cut off | It opens outside the part. Choose a larger `part` that holds both |
| Soft pictures | Raise `scale`. The storyboard prints the zoom you need. A corner can need 40, which is fine for a small part, but the close shots then take about twice as long to draw |
| Huge files | Smaller `part`, or fewer states. 50 to 100 pictures are normal, 800 is a lot |
