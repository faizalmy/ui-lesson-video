// WHAT to film: the page, the part of it the lesson is about, every state you'll show, and what to measure in each.
// This is the worked example (a recorder whose button moves as its timer runs). Replace it with your own page and states.

const at = (time, css = "") => ({ css, do: (page) => page.evaluate((t) => { document.querySelector(".time").textContent = t; }, time) });
const all = (name, css, times) => Object.fromEntries(times.map((t) => [`${name} ${t}`, at(t, css)]));
const seconds = (min, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${min}:${String(from + i).padStart(2, "0")}`);

const BOX = (w) => `.time{width:${w}px;text-align:right}`;       // the fix that looks right and isn't
const TIME = ".time{font-variant-numeric:tabular-nums}";         // the fix
const LIST = "li span{font-variant-numeric:tabular-nums}";       // the same fix in the list

export default {
  url: new URL("../demo/index.html", import.meta.url).href,      // any address your browser can open: https://..., http://localhost:3000/..., or a file
  part: ".recorder",                                             // the one element the film shows
  viewport: { width: 390, height: 620 },                         // close to the part's own size, so it can be filmed large
  scale: 8,                                                      // picture px per page px. At least the zoom of your closest shot (the board prints it)
  ready: async (page) => {},                                     // after every load: close a banner, open a menu, go to another page, wait for data

  // the places the marks need, in px from the part's top left corner
  measure: {
    time: ".time",                                               // an element's box
    button: "button",
    digits: { chars: ".time" },                                  // the box of each character. { lines: ... } gives each line of a wrapped text
    durations: { chars: "li span", all: true },                  // the same, for every match
    // a function runs in the page and gives a number: gap: ({ part, edge }) => edge(".card", [30, 30], [-1, -1]) is how far .card reaches from 30, 30 towards its top left, round corner included
  },

  // name: { css: what's changed on the page, do: async (page) => what's clicked or typed, width: the part's width, fresh: true to reload first }
  states: {
    ...all("wrong", "", [...seconds(11, 9, 12), "11:21", "11:22", "11:31"]),
    ...Object.fromEntries(Array.from({ length: 28 }, (_, i) => [`box ${94 + i}`, at("11:31", BOX(94 + i))])), // the box opens, one picture per px
    ...all("box", BOX(122), ["11:31", "11:32"]),
    ...all("right", TIME, ["11:32", ...seconds(12, 9, 15)]),
    ...all("both", TIME + LIST, seconds(12, 15, 22)),
  },

  // a change filmed as it happens, one picture per video frame: name: { from: a state, do: async (page) => what starts it, ms: how long }
  moves: {},
  // pieces filmed alone on a clear background, for anything that has to move over the part: name: { state, only: selector }
  cuts: {},

  // every number and every "same" the video claims: what it says, the measured value, the claimed value, how far off it may be.
  // Leave out the last two while you're still finding out, and it only prints what it measured
  claims: (m) => [
    ["a 1 is 18 px wide", m["wrong 11:12"].digits[3][2], 18, 0.5],
    ["a 2 is 27 px wide", m["wrong 11:12"].digits[4][2], 27, 0.5],
    ["the button moves 9 px from 11:21 to 11:22", m["wrong 11:22"].button[0] - m["wrong 11:21"].button[0], 9, 0.5],
    ["in a fixed box the button stays", m["box 11:32"].button[0] - m["box 11:31"].button[0], 0, 0.01],
    ["in a fixed box the first digit still jumps 9 px", m["box 11:31"].digits[0][0] - m["box 11:32"].digits[0][0], 9, 0.5],
    ...[0, 1, 3, 4].map((c) => [`fixed, digit ${c + 1} is 28 px wide`, m["right 11:32"].digits[c][2], 28, 0.5]),
    ...seconds(12, 10, 15).map((t) => [`fixed, the button stays at ${t}`, m[`right ${t}`].button[0] - m["right 12:09"].button[0], 0, 0.01]),
    ...[1, 2, 3].flatMap((row) => [0, 1, 3, 4].map((c) => [`fixed, row ${row + 1} digit ${c + 1} is under row 1's`, m["both 12:15"].durations[row][c][0] - m["both 12:15"].durations[0][c][0], 0, 0.01])),
  ],
};
