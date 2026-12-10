import React from "react";
import {AbsoluteFill, Composition, Freeze} from "remotion";
import LESSON from "../lesson.json";
import {beat, bpm, fps, frameOf, FRAMES} from "./clock";
import {cameraAt, COVERED, FILMED, LOOK} from "./kit";
import {Lesson, SHOTS} from "./Lesson";

/** The storyboard: one small frame per headline, or per beat with --props='{"at":[0,4.5,9]}'. covered: red where the apps put their own buttons and text. */
const Board: React.FC<{at: number[]; covered: boolean}> = ({at, covered}) => {
  const L = LESSON.lines, when = at.length ? at : L.map((l, i) => l.at + ((L[i + 1]?.at ?? LESSON.clock.beats) - l.at) * 0.8), W = 360, k = W / 1080, zoom = Math.max(...Array.from({length: LESSON.clock.beats * 4}, (_, i) => cameraAt(SHOTS, i / 4).s));
  return (
    <AbsoluteFill style={{background: "#2a2d2b", color: "#fff", font: `600 22px ${LOOK.font}`}}>
      {when.map((b, i) => (
        <div key={i} style={{position: "absolute", left: 24 + (i % 5) * (W + 24), top: 24 + Math.floor(i / 5) * (640 + 64)}}>
          <div style={{position: "relative", width: W, height: 640, overflow: "hidden"}}><div style={{position: "absolute", width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: "0 0"}}>
            <Freeze frame={frameOf(b)}><Lesson /></Freeze>
            {covered && [[0, 0, 1080, COVERED.top], [0, COVERED.bottom, 1080, 1920 - COVERED.bottom], [COVERED.right, 1000, 1080 - COVERED.right, COVERED.bottom - 1000]].map(([x, y, w, h]) => <div key={`${x}-${y}`} style={{position: "absolute", left: x, top: y, width: w, height: h, background: "rgba(200,40,40,0.35)"}} />)}
          </div></div>
          <div style={{marginTop: 10}}>beat {Math.round(b * 100) / 100}, {((b * 60) / bpm).toFixed(1)} s</div>
        </div>
      ))}
      <div style={{position: "absolute", left: 24, bottom: 16, color: zoom > FILMED ? "#ff9c8a" : "#fff"}}>The closest shot is {zoom.toFixed(1)}x, the part was filmed at {FILMED}x{zoom > FILMED && ": film it larger (film/states.mjs, scale) or stay further away, or it will be soft"}</div>
    </AbsoluteFill>
  );
};
const rows = (at: number[]) => Math.ceil((at.length || LESSON.lines.length) / 5);

export const Root: React.FC = () => (
  <>
    <Composition id="Lesson" component={Lesson} durationInFrames={FRAMES} fps={fps} width={1080} height={1920} />
    {/* Cover and Board are single pictures, but Remotion never freezes past a composition's own length, so they're as long as the film */}
    {/* the cover: one frame, moved down so that a profile grid, which shows only y 240 to 1680, keeps the headline */}
    <Composition id="Cover" component={() => <Freeze frame={frameOf(beat(...(LESSON.cover.beat as [string, number | string])))}><Lesson dy={LESSON.cover.down} /></Freeze>} durationInFrames={FRAMES} fps={fps} width={1080} height={1920} />
    <Composition id="Board" component={Board} defaultProps={{at: [] as number[], covered: false}} durationInFrames={FRAMES} fps={fps} width={1944} height={728} calculateMetadata={({props}) => ({height: 70 + rows(props.at) * 704})} />
  </>
);
