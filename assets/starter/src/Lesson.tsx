// The worked example: what the camera looks at, which filmed state is up, and what's drawn on it.
// Keep the structure and replace the content. The words are in lesson.json, the pictures and places come from film/states.mjs.
// Every time is "some beats after a line comes in", beat("fix", 1.5), so the film follows when a voice needs a line to move.
import React from "react";
import {Box, Desk, DeskTop, Faint, Gap, Headline, Line, List, LOOK, mark, marks, Note, Part, Rect, Shot, Stage, state, Tags, underList} from "./kit";
import {beat, ease, hit, mix, seg, shown, useBeat} from "./clock";

/** the timer runs at its real speed: a second is two beats */
const runs = (n: number, from: number, min: number, sec: number, last: number) => `${min}:${String(Math.min(last, sec + Math.max(0, Math.floor((n - from) / 2) + 1))).padStart(2, "0")}`;
/** the filmed state on screen at beat n */
const stateAt = (n: number) =>
  n < beat("reason", 1.3) ? `wrong ${runs(n, beat("hook", 0.5), 11, 9, 11)}`
  : n < beat("effect", 0.6) ? "wrong 11:12"
  : n < beat("effect", 2.5) ? "wrong 11:21"
  : n < beat("box") ? "wrong 11:22"
  : n < beat("box", 0.8) ? "wrong 11:31"
  : n < beat("box", 1.6) ? `box ${Math.round(94 + 27 * seg(n, beat("box", 0.8), beat("box", 1.6)))}` // the box opens
  : n < beat("jump", 1.5) ? "box 11:31"
  : n < beat("fix", 1.5) ? "box 11:32"
  : n < beat("proof", 0.5) ? "right 11:32"
  : n < beat("columns", 2) ? `right ${runs(n, beat("proof", 1.5), 12, 9, 15)}`                       // the seconds that shook at the start, a minute later
  : `both ${runs(n, beat("last"), 12, 15, 22)}`;

const first = state("wrong 11:09"), card: Rect = [0, 0, first.w, first.h];
const time = mark("wrong 11:21", "time"), was = mark("wrong 11:21", "button"), now = mark("wrong 11:22", "button"), started = mark("wrong 11:09", "button");
const ones = marks("wrong 11:11", "digits"), mixed = marks("wrong 11:12", "digits"), jumpA = marks("box 11:31", "digits")[0], jumpB = marks("box 11:32", "digits")[0], even = marks("right 11:32", "digits");
const list = marks("both 12:15", "durations") as unknown as Rect[][], boxed = mark("box 11:31", "time"), held = mark("box 11:31", "button"), fixed = mark("right 12:09", "button");
const foot = time[1] + time[3] - 5, row: Rect = [14, time[1] - 8, held[0] + held[2] + 10 - 14, time[3] + 16];
const timer: Rect = [0, time[1] - 6, first.w, time[3] + 12], column: Rect = [list[0][0][0], list[0][0][1], list[0][4][0] + list[0][4][2] - list[0][0][0], list[3][0][1] + list[3][0][3] - list[0][0][1]];
const under = (d: Rect): Rect => [d[0] + 0.5, foot, d[2] - 1, 12]; // a block as wide as a digit, right below it

export const SHOTS: Shot[] = [
  {at: beat("hook"), on: card, wide: 800, x: 530, y: 1120, tilt: [9, -3], drift: 0.01},                                      // the whole recorder, while its button shakes
  {at: beat("reason", -0.4), beats: 1.3, on: mark("wrong 11:12", "time"), wide: 715, y: 900},                                // its digits
  {at: beat("effect", -0.2), on: row, wide: 990, y: 900},                                                                    // the timer and the button
  {at: beat("box", -0.2), on: row, wide: 1010, y: 900},                                                                      // a little closer, for the box
  {at: beat("jump", -0.2), on: [boxed[0] - 6, row[1], held[0] + 22 - boxed[0], row[3]], wide: 1010, y: 890},                 // the digits in their box, and the button's edge
  {at: beat("fix", -0.2), on: [even[0][0], time[1], even[4][0] + even[4][2] - even[0][0], time[3]], wide: 830, x: 520, y: 900}, // every digit
  {at: beat("proof", -0.2), on: row, wide: 990, y: 900},                                                                     // the timer and the button again
  {at: beat("columns", -0.3), on: column, wide: 216, x: 620, y: 1056},                                                        // the list's numbers, clear of the app's buttons
  underList(beat("last", -0.4), "both 12:15"),                                                                               // all of it, under the list
];

export const Lesson: React.FC<{dy?: number}> = ({dy = 0}) => {
  const n = useBeat(), name = stateAt(n);
  /** p of something that comes in some beats after a line, and o of something that's gone when another line comes */
  const come = (line: string, after: number, takes = 0.5) => seg(n, beat(line, after), beat(line, after + takes)), gone = (line: string, after = 0) => 1 - seg(n, beat(line, after - 0.4), beat(line, after));
  const edge = (x: number, p: number, o: number) => <Line from={[x, time[1] - 8]} to={[x, time[1] + time[3] + 12]} p={p} o={o} />;
  const one = ones[4], two = mixed[4], grown: Rect = [one[0], one[1], one[2] + (two[2] - one[2]) * seg(n, beat("reason", 1.3), beat("reason", 1.6), ease.out), one[3]];
  return (
    <Desk>
      <div style={{position: "absolute", inset: 0, transform: dy ? `translateY(${dy}px)` : undefined}}>
        <Stage shots={SHOTS}>
          <Part show={name} />
          <Faint of={name} except={[timer]} p={shown(n, beat("reason", -0.2), beat("columns", 0.1), 0.8, 0.6)} />
          {/* the frame would cut the list's numbers in half, so those go completely */}
          <Faint of={name} except={[timer, [0, 0, list[1][0][0] - 10, first.h]]} left={0} p={shown(n, beat("reason", -0.2), beat("columns", 0.1), 0.8, 0.6)} />
          <Faint of={name} except={[[0, column[1] - 4, first.w, first.h]]} left={0} p={shown(n, beat("columns", -0.1), beat("last", -0.1), 0.8, 0.6)} />
          {/* in the close shots everything that would be cut off by the frame goes completely */}
          <Faint of={name} except={[timer]} left={0} p={shown(n, beat("jump", -0.2), beat("fix", 0.6), 0.8, 0.8)} />
          <Faint of={name} except={[[time[0], time[1] - 6, mark(name, "time")[2], time[3] + 12]]} left={0} p={shown(n, beat("reason", -0.2), beat("effect", 0.6), 0.8, 0.8) + shown(n, beat("fix", -0.1), beat("proof", 0.8), 0.8, 0.8)} />
          {/* hook: where the button was when the film started */}
          <Box r={started} p={come("hook", 0.2, 0.3)} o={gone("reason", 0.1)} dash round={12} px={4} />
          {/* reason: a 1, and the same place a second later */}
          <Gap r={under(grown)} n={grown[2]} p={come("reason", 0.2, 0.6)} o={gone("effect")} text={54} />
          <Gap r={under(mixed[3])} n={mixed[3][2]} p={come("reason", 1.6)} o={gone("effect")} text={54} />
          {/* effect: so the button moves */}
          <Box r={was} p={come("effect", 1.2)} o={gone("box", -0.1)} dash round={12} px={4} />
          <Gap r={[was[0], was[1] + was[3] + 5, now[0] - was[0], 9]} n={now[0] - was[0]} p={come("effect", 2.7, 0.6)} o={gone("box", -0.1)} swell={hit(n, beat("effect", 4))} text={76} under />
          {/* box and jump: a fixed box keeps the button, and the digits still jump. The line marks their old edge, and steps back so it doesn't cross the 1 */}
          <Box r={[boxed[0], boxed[1], n < beat("box", 1.6) ? mark(name, "time")[2] : boxed[2], boxed[3]]} p={come("box", 0.5, 0.4)} o={gone("fix")} pad={3} round={5} />
          {edge(held[0], come("box", 1.9, 0.6), gone("fix"))}
          <Line from={[jumpA[0], mix(time[1] - 1, foot + 2, seg(n, beat("jump", 1.5), beat("jump", 1.8), ease.out))]} to={[jumpA[0], foot + 20]} p={come("jump", 0.4, 0.6)} o={gone("fix")} dash />
          <Gap r={[jumpB[0], foot + 11, jumpA[0] - jumpB[0], 9]} n={jumpA[0] - jumpB[0]} p={come("jump", 1.6)} o={gone("fix")} from="right" swell={hit(n, beat("jump", 3.5))} text={76} under />
          {/* fix: the same width for every digit */}
          {[0, 1, 3, 4].map((c, i) => <Gap key={c} r={under(even[c])} n={even[c][2]} p={come("fix", 2.2 + i * 0.25)} o={gone("proof", -0.1)} swell={hit(n, beat("fix", 4.5))} text={64} />)}
          {/* proof: the same seconds again, and nothing moves */}
          {edge(fixed[0], come("proof", 0.9, 0.6), gone("columns"))}
          <Note at={[fixed[0], time[1] + time[3] + 17]} p={come("proof", 3.6)} o={gone("columns")}>moves 0 px</Note>
          {/* columns: a lane for each digit. They stand beside their lanes, and then in them */}
          {[0, 1, 3, 4].map((c, i) => <div key={c} style={{position: "absolute", left: list[0][c][0] + 0.3, top: column[1] - 5, width: list[0][c][2] - 0.6, height: (column[3] + 10) * come("columns", 0.6 + i * 0.2, 0.7), borderRadius: 2.5, background: LOOK.ink, opacity: 0.13 * gone("last", -0.1)}} />)}
        </Stage>
        <DeskTop />
        <Tags /><List /><Headline />
      </div>
    </Desk>
  );
};
