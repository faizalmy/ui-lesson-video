// The building blocks of a lesson video: the desk, the headline, the camera, the filmed part and the marks that point at it.
// Marks and cameras use the part's own pixels (the numbers in public/part/meta.json), so a mark can't drift off what it measures.
import React, {createContext, useContext, useId} from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import LESSON from "../lesson.json";
import META from "../public/part/meta.json";
import {beat, beats, blocks, bpm, ease, fps, mix, seg, useBeat, wordBeats} from "./clock";

export const LOOK = LESSON.look;
export type Rect = [x: number, y: number, w: number, h: number, corner?: number];
type State = {file: string; w: number; h: number; radius: number; marks: Record<string, number | number[] | number[][]>};
export const {scale: FILMED = 0, states: STATES = {}} = META as unknown as {scale?: number; states?: Record<string, State>};
export const state = (name: string): State => {
  if (STATES[name]) return STATES[name];
  throw new Error(Object.keys(STATES).length ? `no filmed state "${name}". Filmed: ${Object.keys(STATES).join(", ")}` : "Nothing is filmed yet. Run: npm run film");
};
/** the measured place of something in a filmed state: mark("wrong", "button") */
export const mark = (name: string, what: string) => { const m = state(name).marks[what]; if (m === undefined) throw new Error(`"${what}" was not measured in "${name}"`); return m as unknown as Rect; };
/** the same for things measured one by one, such as the characters of a number */
export const marks = (name: string, what: string) => mark(name, what) as unknown as Rect[];
/** the same for one number, measured with a function: value("wrong", "bend") */
export const value = (name: string, what: string) => mark(name, what) as unknown as number;

/** the middle of something measured, for a finger or a note */
export const middle = ([x, y, w, h]: Rect): [number, number] => [x + w / 2, y + h / 2];

// ---------------------------------------------------------------- the desk
/** The top of the headline. Instagram, TikTok and Shorts put their own buttons over the top of a video, and the block's top edge has to clear them. Everything below hangs from here */
const TOP = 214, LEFT = 116;
/** where those apps start to cover the frame: everything above top, below bottom, and right of right on the lower half. The most any of the three takes */
export const COVERED = {top: 220, bottom: 1440, right: 940};
const GRAIN = `url(${staticFile("grain.png")})`;
const DESK: React.CSSProperties = {backgroundColor: LOOK.desk[1], backgroundImage: `${GRAIN}, radial-gradient(130% 90% at 12% 0%, ${LOOK.desk[0]} 0%, ${LOOK.desk[1]} 100%)`, backgroundSize: "256px 256px, 100% 100%"};
export const Desk: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{...DESK, fontFamily: LOOK.font, color: LOOK.ink, textShadow: "0 0 4px transparent"}}>{children}</AbsoluteFill>; // the invisible shadow makes Chrome redraw a little past each word, or a word that goes can leave its last column of pixels behind
/** the desk once more over the top of the frame, so the part can pass under the headline without touching it */
export const DeskTop: React.FC = () => <AbsoluteFill style={{...DESK, maskImage: `linear-gradient(to bottom, #000 0, #000 ${TOP + 324}px, transparent ${TOP + 454}px)`}} />;

// ---------------------------------------------------------------- words
const PEN = new OffscreenCanvas(1, 1).getContext("2d")!;
/** How far letters reach above and below the line they stand on, and left of where they start, and how far a line of them has to move down until they're in its middle, all in em. Every typeface is different, so it's measured (src/index.ts has loaded it by then) */
const reach = (text: string, weight: number) => {
  PEN.font = `${weight} 1000px ${LOOK.font}`;
  const m = PEN.measureText(text), up = m.actualBoundingBoxAscent / 1000, down = m.actualBoundingBoxDescent / 1000;
  return {up, down, left: m.actualBoundingBoxLeft / 1000, lower: (up - down) / 2 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2000};
};
/** a word's box goes from the top of its capitals to the line its letters stand on, whatever the typeface */
const TRIM: React.CSSProperties = {display: "inline-block", textBox: "trim-both cap alphabetic"};
/** A block of ink rides the words as they're read, and the word marked * keeps it */
export const Headline: React.FC = () => {
  const n = useBeat(), L = LESSON.lines;
  let i = 0; while (i < L.length - 1 && n >= L[i + 1].at) i++;
  const first = i === 0, rise = first ? 1 : seg(n, L[i].at, L[i].at + 0.45, ease.out), words = blocks(L[i].text), at = wordBeats(i);
  return (
    <div style={{position: "absolute", left: LEFT, top: TOP + 20, width: 880, fontSize: 84, fontWeight: 800, letterSpacing: LOOK.tracking, lineHeight: 1.2, wordSpacing: "0.08em", textBox: "trim-start cap alphabetic", transform: `translateY(${(1 - rise) * 30}px)`, opacity: rise}}>
      {words.map(({br, key, word}, k) => {
        const on = seg(n, at[k], at[k] + 0.27, ease.out), leave = at[k + 1] ?? at[k] + 0.8, off = key ? 0 : seg(n, leave, leave + 0.27, (u) => u * u);
        const {up, down, left} = reach(word, 800), px = (em: number) => Math.round(em * 84), room = {left: Math.max(10, px(left) + 5), top: Math.max(13, px(up - reach("H", 800).up) + 5), bottom: Math.max(14, px(down) + 8)}; // the block grows for letters that reach out of the word's box, such as g, j or Ä
        return (
          <React.Fragment key={k}>
            {br && <br />}
            <span style={{...TRIM, position: "relative", color: first || n >= at[k] ? LOOK.ink : LOOK.waiting}}>
              {word}
              {/* the block carries its own light copy of the word, so a letter is never ink on ink while it wipes */}
              <span style={{position: "absolute", left: -room.left, right: -10, top: -room.top, bottom: -room.bottom, borderRadius: 12, background: LOOK.ink, color: LOOK.onInk, clipPath: `inset(0 ${(1 - on) * 100}% 0 ${off * 100}% round 12px)`, visibility: on < 0.1 || off > 0.9 ? "hidden" : undefined /* less of it would be a stray line beside the word */}}>
                <span style={{...TRIM, position: "absolute", left: room.left, top: room.top, whiteSpace: "nowrap"}}>{word}</span>
              </span>
            </span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};
const Tag: React.FC<{top: number; icon?: string; opacity: number; dy: number; children: React.ReactNode}> = ({top, icon, opacity, dy, children}) => (
  <div style={{position: "absolute", left: LEFT, top, height: 44, display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", color: LOOK.label, whiteSpace: "nowrap", opacity, transform: `translateY(${dy}px)`}}>
    {icon && <Img src={staticFile(icon)} style={{height: 38}} />}<span>{children}</span>
  </div>
);
/** the small line under the headline: who does this, or what we're looking at */
export const Tags: React.FC = () => {
  const n = useBeat();
  return <>{(LESSON.tags as {from: string; to: string; text: string}[]).map((t) => { const from = beat(t.from), to = beat(t.to), p = from === 0 ? 1 : seg(n, from + 0.2, from + 0.75, ease.out), q = seg(n, to - 0.15, to + 0.25); return p <= 0 || q >= 1 ? null : <Tag key={t.from} top={TOP + 256} icon={LOOK.tagIcon} opacity={p * (1 - q)} dy={(1 - p) * 24 - q * 18}>{t.text}</Tag>; })}</>;
};
/** the last frame: the lines to hand over, as the one picture worth keeping */
export const List: React.FC = () => {
  const n = useBeat(), {tag, items, by, link} = LESSON.list, at = LESSON.lines.at(-1)!.at + 1, pop = (a: number) => { const p = seg(n, a, a + 0.6, ease.out); return {opacity: p, dy: (1 - p) * 24}; };
  if (n < at) return null;
  return (
    <>
      <Tag top={TOP + 176} icon={LOOK.tagIcon} {...pop(at)}>{tag}</Tag>
      {items.map((text, i) => { const p = pop(at + 1 + i * 0.5); return (
        <div key={i} style={{position: "absolute", left: LEFT, top: TOP + 236 + i * 62, display: "flex", fontSize: 40, lineHeight: "62px", fontWeight: 700, letterSpacing: "-0.025em", whiteSpace: "nowrap", opacity: p.opacity, transform: `translateY(${p.dy}px)`}}>
          <span style={{width: 150, fontWeight: 600, color: LOOK.label}}>{["One", "Two", "Three", "Four"][i]}</span><span>{text}</span>
        </div>); })}
      {by && <Tag top={TOP + 504} icon={LOOK.byIcon} {...pop(at)}>{by}</Tag>}
      {link && <div style={{position: "absolute", right: LEFT, top: TOP + 504, height: 44, lineHeight: "44px", fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em", opacity: pop(at).opacity}}>{link}</div>}
    </>
  );
};

// ---------------------------------------------------------------- the camera
/** Look at `on` (a place in the part's px) so that it becomes `wide` frame px, centered on x, y. One camera, no cuts: each shot starts from wherever the last one is. `drift` keeps it alive (share of the size per beat). */
export type Shot = {at: number; beats?: number; go?: (u: number) => number; on: Rect; wide: number; x?: number; y?: number; tilt?: [number, number]; drift?: number};
type Cam = {x: number; y: number; s: number; rx: number; rz: number; cx: number; cy: number};
const MID = {x: 540, y: 1060};
/** the camera's zoom. A mark's line is 5 px thick in the frame at any zoom when it's drawn 5 / useContext(Scale) thick */
export const Scale = createContext(1);
const view = (q: Shot, n: number): Cam => {
  const cx = q.on[0] + q.on[2] / 2, cy = q.on[1] + q.on[3] / 2, s = (q.wide / q.on[2]) * (1 + (q.drift ?? 0.004) * (n - q.at)), [rx, rz] = q.tilt ?? [0, 0];
  return {x: (q.x ?? MID.x) - cx * s, y: (q.y ?? MID.y) - cy * s, s, rx: rx * (1 - 0.02 * (n - q.at)), rz: rz * (1 - 0.04 * (n - q.at)), cx, cy};
};
/** the last shot: the whole part under the list, hung from its top left corner so it stays on the words' edge while it drifts, and clear of what the apps cover */
export const underList = (at: number, name: string): Shot => { const {w, h} = state(name), drift = 0.004, size = Math.min((COVERED.right - LEFT) / w, (COVERED.bottom - TOP - 588) / h) / (1 + drift * (beats - at)); return {at, on: [-0.5, -0.5, 1, 1], wide: size, x: LEFT, y: TOP + 588, drift}; };
export const cameraAt = (shots: Shot[], n: number): Cam => shots.slice(1).reduce((a, q) => {
  if (n < q.at) return a;
  const z = view(q, n), w = seg(n, q.at, q.at + (q.beats ?? 1.6), q.go ?? ease.go), s = a.s * (z.s / a.s) ** w;
  const [cx, cy] = z.s > a.s ? [z.cx, z.cy] : [a.cx, a.cy]; // the closer shot's subject travels in a straight line, whichever way the camera goes
  return {x: mix(a.x + cx * a.s, z.x + cx * z.s, w) - cx * s, y: mix(a.y + cy * a.s, z.y + cy * z.s, w) - cy * s, s, rx: mix(a.rx, z.rx, w), rz: mix(a.rz, z.rz, w), cx: z.cx, cy: z.cy};
}, view(shots[0], n));
export const Stage: React.FC<{shots: Shot[]; children: React.ReactNode}> = ({shots, children}) => {
  const c = cameraAt(shots, useBeat()), K = Math.ceil(c.s * 1.35); // Chrome draws a tilted layer at its own size and then resamples it, which softens it, so everything is laid out K times as big and scaled down
  return (
    <Scale.Provider value={c.s}>
      <div style={{position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: `${MID.x}px ${MID.y}px`}}>
        <div style={{position: "absolute", left: MID.x, top: MID.y, width: 0, height: 0, transformOrigin: "0 0", transform: `rotateX(${c.rx}deg) rotateZ(${c.rz}deg) translate(${c.x - MID.x}px, ${c.y - MID.y}px) scale(${c.s / K})`}}>
          <div style={{position: "absolute", left: 0, top: 0, width: 0, height: 0, zoom: K}}>{children}</div>
        </div>
      </div>
    </Scale.Provider>
  );
};

// ---------------------------------------------------------------- the part, and what points at it
const box = ([left, top, width, height]: Rect): React.CSSProperties => ({position: "absolute", left, top, width, height});
/** a filmed state of the real interface */
export const Part: React.FC<{show: string}> = ({show}) => {
  const s = state(show);
  // the invisible outline keeps a tilted edge smooth: Chrome leaves the outer edge of what it tilts jagged
  return <div style={{...box([0, 0, s.w, s.h]), borderRadius: s.radius, background: LOOK.card, boxShadow: "0 0.5px 0 rgba(10,20,16,0.08), 0 9px 12px -9px rgba(10,20,16,0.3)", outline: "4px solid transparent", overflow: "hidden"}}><Img src={staticFile(`part/${s.file}`)} style={{position: "absolute", left: 0, top: 0, width: s.w, maxWidth: "none"}} /></div>;
};
/** the picture of a filmed move (film/states.mjs, moves) at beat n, when the move starts at beat `from` */
export const during = (move: string, n: number, from: number) => { const last = Object.keys(STATES).filter((k) => k.startsWith(`${move} #`)).length - 1; return `${move} #${Math.min(last, Math.max(0, Math.round(((n - from) * 60 * fps) / bpm)))}`; };
/** a piece filmed on its own (film/states.mjs, cuts), so it can move over the part */
export const Cut: React.FC<{name: string; x?: number; y?: number; scale?: number; o?: number}> = ({name, x = 0, y = 0, scale = 1, o = 1}) => {
  const s = state(name), [l, t, w, h] = s.marks.at as unknown as Rect;
  return <Img src={staticFile(`part/${s.file}`)} style={{...box([l + x, t + y, w, h]), maxWidth: "none", opacity: o, transform: `scale(${scale})`}} />;
};
/** everything goes faint except what's being talked about. left: how much of it stays, 0 to make it disappear */
export const Faint: React.FC<{of: string; except: Rect[]; p: number; pad?: number; left?: number}> = ({of, except, p, pad = 4, left = 0.12}) => {
  const {w, h, radius} = state(of), id = useId().replace(/\W/g, "");
  return p <= 0 ? null : <svg width={w} height={h} style={{position: "absolute", left: 0, top: 0, opacity: p * (1 - left)}}><mask id={id}><rect width={w} height={h} fill="#fff" />{except.map(([x, y, a, b], k) => <rect key={k} x={x - pad} y={y - pad} width={a + 2 * pad} height={b + 2 * pad} />)}</mask><rect width={w} height={h} rx={radius} fill={LOOK.card} mask={`url(#${id})`} /></svg>;
};
/** a straight line that draws itself: an edge (vertical) or a level (horizontal) */
export const Line: React.FC<{from: [number, number]; to: [number, number]; p: number; o?: number; px?: number; dash?: boolean}> = ({from, to, p, o = 1, px = 5, dash}) => {
  const t = px / useContext(Scale);
  return p <= 0 || o <= 0 ? null : <svg width={1} height={1} style={{position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o}}><line x1={from[0]} y1={from[1]} x2={mix(from[0], to[0], p)} y2={mix(from[1], to[1], p)} stroke={LOOK.ink} strokeWidth={t} strokeLinecap="round" strokeDasharray={dash ? `${t * 2} ${t * 2.6}` : undefined} /></svg>;
};
/** an outline round something. Dashed: where it was, or where it should be */
export const Box: React.FC<{r: Rect; p: number; o?: number; pad?: number; round?: number; dash?: boolean; px?: number}> = ({r: [x, y, w, h], p, o = 1, pad = 0, round = 3, dash, px = 5}) => {
  const t = px / useContext(Scale), a = pad - (1 - p) * 3;
  return p <= 0 || o <= 0 ? null : <svg width={1} height={1} style={{position: "absolute", left: 0, top: 0, overflow: "visible", opacity: Math.min(1, p * 2) * o}}><rect x={x - a} y={y - a} width={w + 2 * a} height={h + 2 * a} rx={round} fill="none" stroke={LOOK.ink} strokeWidth={t} strokeLinecap="round" strokeDasharray={dash ? `${t * 2} ${t * 2.6}` : undefined} /></svg>;
};
/** a measured space or width, filled with ink, with its number and unit inside (or `under` it when it's too small). `stack` puts the unit below the number, for a block that's narrow and tall. `n` is read from the part, never typed. A text as `n` brings its own unit */
export const Gap: React.FC<{r: Rect; n: number | string; p: number; o?: number; from?: "left" | "top" | "bottom" | "right"; swell?: number; text?: number; under?: boolean; unit?: string; stack?: boolean}> = ({r, n, p, o = 1, from = "left", swell = 0, text = 72, under, unit = "px", stack}) => {
  const s = useContext(Scale), hide = (1 - p) * 100, clip = {left: `inset(0 ${hide}% 0 0)`, right: `inset(0 0 0 ${hide}%)`, top: `inset(0 0 ${hide}% 0)`, bottom: `inset(${hide}% 0 0 0)`}[from], size = text / s;
  const shows = typeof n === "number" ? String(Math.round(n)) : n, small: React.CSSProperties = stack ? {display: "block", fontSize: "0.64em", lineHeight: 1, marginTop: "-0.12em"} : {fontSize: "0.64em", marginLeft: "0.2em"};
  const number = <span style={{fontSize: size, fontWeight: 750, letterSpacing: "-0.03em", lineHeight: 1, textAlign: "center", whiteSpace: "nowrap", opacity: seg(p, 0.7, 1), transform: under || stack ? undefined : `translateY(${reach(shows, 750).lower}em)`}}>{shows}{typeof n === "number" && unit && <span style={small}>{unit}</span>}</span>;
  return p <= 0 || o <= 0 ? null : (
    <div style={{...box(r), opacity: o, transform: `scale(${1 + 0.04 * swell})`}}>
      <div style={{position: "absolute", inset: 0, background: LOOK.ink, color: LOOK.onInk, borderRadius: 6 / s, clipPath: clip, display: "flex", alignItems: "center", justifyContent: "center"}}>{!under && number}</div>
      {under && <div style={{position: "absolute", left: "50%", top: r[3] + 14 / s, transform: "translateX(-50%)", whiteSpace: "nowrap"}}>{number}</div>}
    </div>
  );
};
/** The space between a box and the one inside it, filled with ink, round corners included. Put a Gap on it for a number: they're the same ink, so leave out its swell, which would stick out */
export const Between: React.FC<{outer: Rect; inner: Rect; p: number; o?: number}> = ({outer, inner, p, o = 1}) => {
  const path = ([x, y, w, h, r = 0]: Rect) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  return p <= 0 || o <= 0 ? null : <svg width={1} height={1} style={{position: "absolute", left: 0, top: 0, overflow: "visible", opacity: p * o}}><path fill={LOOK.ink} fillRule="evenodd" d={path(outer) + path(inner)} /></svg>;
};
/** a few words beside what they describe, such as "moves 0 px" */
export const Note: React.FC<{at: [number, number]; p: number; o?: number; size?: number; children: React.ReactNode}> = ({at, p, o = 1, size = 56, children}) => {
  const s = useContext(Scale);
  return p <= 0 || o <= 0 ? null : <div style={{position: "absolute", left: at[0], top: at[1], fontSize: size / s, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1, whiteSpace: "nowrap", opacity: p * o, transform: `translate(-50%, ${((1 - p) * 24) / s}px)`}}>{children}</div>;
};
/** the fingertip that taps or drags. press: 0 to 1. It dips, and lets go of a ring */
export const Finger: React.FC<{at: [number, number]; o: number; press?: number; px?: number}> = ({at: [x, y], o, press = 0, px = 92}) => {
  const s = useContext(Scale), r = (px / 2 / s) * (mix(1.35, 1, o) - 0.18 * press), t = 5 / s;
  return o <= 0 ? null : (
    <svg width={1} height={1} style={{position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o}}>
      {press > 0.02 && press < 1 && <circle cx={x} cy={y} r={(px / 2 / s) * (1.9 - press)} fill="none" stroke={LOOK.ink} strokeWidth={t} opacity={0.7 * press} />}
      <circle cx={x} cy={y} r={r + t} fill="none" stroke={LOOK.card} strokeWidth={t} />
      <circle cx={x} cy={y} r={r} fill={LOOK.ink} fillOpacity={0.2 + 0.2 * press} stroke={LOOK.ink} strokeWidth={t} />
    </svg>
  );
};
