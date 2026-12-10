# Details worth teaching

A starting list. Pick one the user's viewers have in their own interface, then prove it on a real part ([lesson.md](lesson.md#prove-it-on-the-real-part)).

**Taught before** links a video or post that taught it, with its views when it was read on 10 December 2026. Open it again before you cite it. A name without a number is a source for the fact only. A dash means nobody was found teaching it: that can be an opening, or a sign that nobody cares, so look again before you build.

**Film it as:** *states* (CSS changed between pictures), *widths* (the part gets narrower), *actions* (clicks and typing), *moves* (a change filmed as it happens), *positions* (one picture for each place it's [scrolled to](film.md#something-that-scrolls)). See [film.md](film.md#film-the-part).

| | Detail | Show it going wrong | Measure | Film it as | Taught before |
|---|---|---|---|---|---|
| **Corners** | A rounded box close inside another needs a smaller corner: the outer corner minus the space | Both corners the same | The space at the side and at the bend (two corners of 14 px with 4 px between them: 4 px at the side, 5.7 px at the bend). Stops working when the space is over about half the outer corner | states | [1.2M](https://www.instagram.com/ariakitjs/reel/DgVq7kDSK1N/), [the math](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/) |
| | On a button with round ends, text needs more room than an icon | The same space on both ends, so the letters sit in the curve | The space at both ends. The curve takes about a tenth of the height from the text's side: 3 px on a label 28 px high. The icon wants the same space beside it as above it | states | [363K](https://www.instagram.com/ariakitjs/reel/DgQdaYhCFeA/) |
| **Alignment** | An icon stays level with its text's first line | The text wraps and the icon drops to the middle of it | Middle of the icon against middle of the first line | widths | [21K](https://www.instagram.com/ariakitjs/reel/DgJCtjkCLIQ/) |
| | The top bar lines up with the page under it | Logo and headline start at different places | Both left edges | states | [26K](https://x.com/MichaelFilipiuk/status/2127389205055848570) |
| | Buttons in nested cards share one right edge | Each level adds its own padding and border, so the buttons step inward | Every button's right edge | states | - |
| **Spacing** | A button needs a little less space on its icon side | Equal space looks heavier beside the icon | Space on both sides | states | [55K](https://www.instagram.com/ariakitjs/reel/DgbZ9n4ResX/) |
| | A label sits nearest its own field | It floats halfway between two fields | Label to its field, label to the one above | states | [2K](https://www.instagram.com/ariakitjs/reel/DfJFi0Ii2XM/) |
| | Messages from one person sit closer than a change of person | Every gap is the same | Gap within a turn and between turns | states | [41K](https://x.com/MichaelFilipiuk/status/2121588227476017624) |
| | Menu links leave no dead strip between them | The pointer rests between two links and a click does nothing | Height that answers against the distance between rows | actions | [37K](https://www.instagram.com/ariakitjs/reel/DgpxtjKIS_q/) |
| **Scrolling** | A sideways row fades only on the side that has more | It ends exactly at the last whole card, so it looks finished | Cards in view against cards there are | positions | [12K](https://www.instagram.com/ariakitjs/reel/Df0BXjQi2MW/), [NN/g](https://www.nngroup.com/articles/illusion-of-completeness/) |
| | In a wide table, the name column stays put | Scroll right and nobody knows whose number it is | Can you still name the row? | positions | - |
| **Zoom** | Everything still works at 200% | Zoom in and the save button is gone | Buttons you can reach | widths | [WCAG](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) |
| **Text** | Long file names are cut in the middle | Cut at the end, "report-final-v2" and "report-final-v3" look the same | Names that can be told apart | widths | [282K](https://x.com/MichaelFilipiuk/status/2129564538362290230) |
| | A keyboard key in a sentence is slightly smaller than the text | At full size its box pushes the lines apart | Line distance with and without it | states | [58K](https://www.instagram.com/ariakitjs/reel/Dghpl7ai8bb/) |
| | Dates spell the month | 04/05/26 is April or May, depending on who reads it | Two readers, two dates | states | [W3C](https://www.w3.org/International/questions/qa-date-format.en.php) |
| | Changing digits keep one width | A timer pushes the button beside it | The button's left edge, second by second | states | [a tip](https://jakub.kr/writing/details-that-make-interfaces-feel-better). This is the starter's example |
| **States** | The page you're on has a strong mark in the menu | A slightly different gray | Contrast between the current link and the rest | states | [10K](https://www.instagram.com/ariakitjs/reel/Df5keXnClXV/) |
| | Every status color comes with a word | Red and green dots in a [simulated](film.md#film-the-part) red-green color-blind view | Statuses that can be told apart | states | [NEI](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness) |
| | Empty and failed states get designed too | Search for something that isn't there: a blank box | What the screen tells you to do next | actions | - |
| **Data** | A new search starts on page 1 | Go to the last page, search, and get nothing | Rows shown against rows that match | actions | - |
| | The total covers every page | The total changes when you turn the page | Shown total against the real one | actions | - |
| | Amounts sort as numbers | 1, 10, 100, 2 | Where the biggest ends up | actions | - |
| **Forms** | The phone opens the right keyboard | Letters for a code made of digits | Taps to type it | states | [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode) |
| | Scrolling never changes a number | Scroll past a focused number field and it changes | The value before and after | actions | [GOV.UK](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/) |
| | A confirm button says what it does | "Are you sure?" with OK and Cancel | Can you answer without reading the question? | states | [2.8K](https://www.instagram.com/reel/DgkgHEctNd-/), [NN/g](https://www.nngroup.com/articles/confirmation-dialog/) |
| | Moving the start time moves the end | Move the start and the meeting ends before it begins | The length before and after | actions | - |
| **Focus** | Removing a row keeps your place | Delete with the keyboard, press Tab, and you're at the top of the page | Where the focus ring is after | actions | - |
| **Pointer** | A side menu stays open while you head for it | Move diagonally and it closes | How long the pointer is outside, and when it closes | moves | [220K](https://www.instagram.com/ariakitjs/reel/DgdtYwuCZlV/) |
| | A button that opens the sidebar stays where you clicked | It moves, so closing needs a second aim | Its place before and after | actions | [66K](https://www.instagram.com/ariakitjs/reel/DgAudA9CJwl/) |
| **Touch** | Close buttons are always there | They appear on hover, and a phone has no hover | Buttons you can see without a mouse | states | [10.5K](https://www.instagram.com/ariakitjs/reel/DgNkLyhvAyp/) |
| | The whole settings row flips its switch | Tap the words and nothing happens | How many of 100 taps, spread over the row, work | actions | [Vercel](https://vercel.com/design/guidelines), [Android](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) |
| **Motion** | The page doesn't jump while it loads | The picture arrives and the button you were about to press moves | How far the button moves | moves | [235K](https://x.com/aidenybai/status/2111991261540528454) |
| | A panel clicked halfway turns around | It finishes opening first, then closes | Time from the second click to the first movement | moves | [79K](https://x.com/emilkowalski/status/2130408379206033658) |

Facts change with versions and browsers. A side menu that forgave a 1.3-second detour in one version of a library closed after 0.4 seconds in another, so measure the one you film.
