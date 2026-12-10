// One clock for the film, the words and the sound. Everything is timed in beats from its own line, never in frames.
import {Easing, useCurrentFrame} from "remotion";
import LESSON from "../lesson.json";
import VOICE from "./voice.json";

export const {bpm, beats, fps} = LESSON.clock;
export const FRAMES = Math.round(((beats * 60) / bpm) * fps);
export const frameOf = (beat: number) => Math.min(FRAMES - 1, Math.round(((beat * 60) / bpm) * fps));
/** "Moves / *9.{nine.}" on screen is: Moves, a new line, 9. in the block that stays. {} holds what's said when it isn't what's shown, and "_" keeps words together. tools/lesson.py reads it the same way */
export const blocks = (text: string) => text.replace(/ \/ /g, " /").split(" ").map((raw) => { const [, br, key, word] = raw.match(/^(\/?)(\*?)([^{]*)(?:\{[^}]*\})?$/)!; return {br: !!br, key: !!key, word: word.replace(/_/g, " ")}; }).filter((b) => b.word);
/** the beat each block of a headline is said on: from the voice if there is one, else at a reading pace that brings the key word in on the line's "land". lights() in tools/lesson.py counts the same way */
export const wordBeats = (line: number) => {
  const spoken = (VOICE as {words: number[][]}).words, {text, at, land} = LESSON.lines[line] as {text: string; at: number; land?: number}, words = blocks(text), key = words.map((w) => w.key).lastIndexOf(true), lands = (key >= 0 && land) || 0.3 + key * 0.5;
  if (!spoken.length) return words.map((_, k) => at + (k > key ? lands + (k - key) * 0.5 : key ? mix(0.3, lands, k / key) : lands));
  if (spoken[line]?.length !== words.length) throw new Error(`src/voice.json has ${spoken[line]?.length ?? 0} times for headline ${line + 1}, which shows ${words.length} blocks. Run tools/place.py again`);
  return spoken[line];
};
/** some beats after a line comes in: beat("fix", 1.5). Or when a word of its headline is said: beat("fix", "digit"). When a line moves, whatever is timed from it moves too */
export const beat = (line: string, after: number | string = 0) => {
  const i = LESSON.lines.findIndex((l) => l.id === line); if (i < 0) throw new Error(`There is no line "${line}" in lesson.json`);
  if (typeof after === "number") return LESSON.lines[i].at + after;
  const words = blocks(LESSON.lines[i].text).map((b) => b.word), k = words.findIndex((w) => after === w || after === w.replace(/[.,:;?!]+$/, ""));
  if (k < 0) throw new Error(`The headline "${line}" doesn't show "${after}". It shows: ${words.join(" | ")}`);
  return wordBeats(i)[k];
};
export const useBeat = () => ((useCurrentFrame() / fps) * bpm) / 60;

type Ease = (u: number) => number;
export const ease = {
  io: Easing.inOut(Easing.cubic) as Ease,      // most moves
  out: Easing.out(Easing.cubic) as Ease,       // things arriving
  go: Easing.inOut(Easing.exp) as Ease,        // the camera going somewhere
  back: ((u) => 1 - (1 - u) ** 2 * (2.5 * (1 - u) - 1.5)) as Ease, // a little past, then home: a part of the interface snapping into place
};
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 before `from`, 1 after `to`, eased between (beats) */
export const seg = (n: number, from: number, to: number, e: Ease = ease.io) => e(Math.min(Math.max((n - from) / (to - from), 0), 1));
/** up at `from`, gone at `to` */
export const shown = (n: number, from: number, to: number, up = 0.5, down = 0.4) => seg(n, from, from + up, ease.out) * (1 - seg(n, to - down, to));
/** a value with keyframes: [from beat, to beat, value, ease?] */
export const keys = (n: number, start: number, list: [number, number, number, Ease?][]) => list.reduce((v, [a, z, to, e]) => mix(v, to, seg(n, a, z, e)), start);
/** a short swell on a hit, 1 at the beat and gone about half a beat later */
export const hit = (n: number, beat: number) => (n < beat ? Math.max(0, 1 - (beat - n) / 0.1) : Math.exp((beat - n) * 5));
