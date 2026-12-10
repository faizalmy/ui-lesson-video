// Films the real interface. Every state in states.mjs becomes one picture, laid out by the browser, and the places of everything
// the video points at are measured in the same moment. Stops if a claim in states.mjs isn't true on the page.
//   node film/film.mjs            film and measure everything
//   node film/film.mjs --check    take no pictures: measure the live page and compare it with the film
import fs from "node:fs";
import { chromium } from "playwright-core";
import film from "./states.mjs";

const OUT = new URL("../public/part/", import.meta.url), check = process.argv.includes("--check");
const { fps } = JSON.parse(fs.readFileSync(new URL("../lesson.json", import.meta.url))).clock;
const { part, scale = 6, viewport = { width: 800, height: 900 }, context = {}, measure = {}, states, moves = {}, cuts = {}, ready = async () => {}, claims = () => [] } = film;
fs.mkdirSync(OUT, { recursive: true });
const was = fs.existsSync(new URL("meta.json", OUT)) ? JSON.parse(fs.readFileSync(new URL("meta.json", OUT))).states ?? {} : {}, meta = {}; let taken = 0, page, opened, live;
const stop = (why) => { console.error(why); process.exit(1); };
const args = ["--disable-gpu-rasterization"]; // the graphics chip rounds colors a little differently each time, and then a page that didn't change looks as if it did
const browser = await chromium.launch({ channel: "chrome", args }).catch(() => chromium.launch({ args })).catch(() => stop("No browser found. Install Google Chrome, or run: npx playwright-core install chromium"));

const load = async (moving) => {
  await page?.context().close(); live = moving;
  page = await (await browser.newContext({ viewport, deviceScaleFactor: scale, bypassCSP: true, ...context })).newPage(); // bypassCSP: a page with strict security rules would ignore the film's css without a word
  if (moving) await page.clock.install({ time: (opened = Date.now()) });
  await page.goto(film.url, { waitUntil: "load" }).catch((e) => stop(`Can't open ${film.url}. Is it running?\n${e.message.split("\n")[0]}`));
  await ready(page); // first, because the part may only be there once something is clicked
  await page.waitForSelector(part, { timeout: 30000 }).catch(() => stop(`Nothing on ${page.url()} matches "${part}"`));
  await page.evaluate(() => document.fonts.ready.then(() => {}));
};
const set = async ({ css = "", width }) => { // for filming only: the text cursor is hidden, and nothing animates by itself. Put in again each time, because a click may have opened another page
  await page.evaluate((all) => { for (const [id, css] of Object.entries(all)) (document.getElementById(id) ?? document.head.appendChild(Object.assign(document.createElement("style"), { id }))).textContent = css; }, {
    "film-still": `*{caret-color:transparent!important}${live ? "" : "*,*::before,*::after{transition:none!important}"}`,
    "film-timed": live ? "" : ["", "::before", "::after"].map((x) => `:not([data-film-scrolls])${x}`) + "{animation:none!important}",
    "film-state": css + (width ? `${part}{width:${width}px!important;max-width:none!important;min-width:0!important;flex:none!important}` : ""),
  });
  await page.evaluate(() => { // an animation that follows the scroll, such as a fade at the edge of a row, stands still by itself and belongs in the picture. CSS can't tell it from one that runs on time, so it's marked here. What fades in when the page is scrolled to it is filmed as if it's there already: it would be half there at the bottom of the window
    const timed = document.getElementById("film-timed"); timed.disabled = true; for (const e of document.querySelectorAll("[data-film-scrolls]")) e.removeAttribute("data-film-scrolls");
    for (const a of document.getAnimations()) if (a.timeline instanceof ViewTimeline && a.timeline.source === document.scrollingElement) a.cancel(); else if (!(a.timeline instanceof DocumentTimeline)) a.effect?.target?.setAttribute("data-film-scrolls", ""); timed.disabled = false;
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
};
const enter = async (name, loaded) => { const s = states[name] ?? stop(`There is no state "${name}"`); if (s.fresh && !loaded) await load(); await set(s); if (s.do) { await s.do(page); await set(s); } if (await fit()) await set(s); await still(name); return s; };
const still = async (name) => { // a script may still be moving something: wait until everything measures the same twice
  let a, b = JSON.stringify(await read()), n = 0; do { a = b; await page.waitForTimeout(40); b = JSON.stringify(await read()); } while (a !== b && ++n < 100);
  if (n === 100) console.warn(`  "${name}" never stands still: what's measured may not be what's in the picture`);
};
const fit = async () => { const bottom = await page.evaluate((s) => Math.ceil(document.querySelector(s).getBoundingClientRect().bottom), part), v = page.viewportSize(); if (bottom > v.height) { await page.setViewportSize({ width: v.width, height: bottom + 24 }); return true; } };
const asked = Object.fromEntries(Object.entries(measure).map(([name, want]) => [name, typeof want === "function" ? { run: String(want) } : want])); // a function travels to the page as text
const read = () => page.evaluate(([part, measure]) => {
  const P = document.querySelector(part), O = P.getBoundingClientRect(), round = (v) => Math.round(v * 1000) / 1000, rel = (q) => [q.left - O.left, q.top - O.top, q.width, q.height].map(round);
  const texts = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) if (w.currentNode.data.trim()) out.push(w.currentNode); return out; };
  const corners = (el) => { // top left, top right, bottom right, bottom left, each [across, down], as they're drawn: round ends are often written as 9999px
    const c = getComputedStyle(el), { width: w, height: h } = el.getBoundingClientRect(), px = (v, side) => (parseFloat(v) || 0) * (v.endsWith("%") ? side / 100 : 1);
    const [a, b, d, e] = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((k) => { const [x, y = x] = c[`border${k}Radius`].split(" "); return [px(x, w), px(y, h)]; }), fit = Math.min(1, w / (a[0] + b[0]), w / (d[0] + e[0]), h / (a[1] + e[1]), h / (b[1] + d[1])) || 1;
    return [a, b, d, e].map((r) => r.map((v) => v * fit));
  };
  const edge = (sel, [x, y], [dx, dy]) => { // how far a box reaches from a point inside it, in one direction, round corners included
    const el = document.querySelector(sel); if (!el) return NaN; // it isn't there in this state
    if (!["round", "superellipse(1)", undefined].includes(getComputedStyle(el).cornerShape)) throw new Error(`edge: "${sel}" has a corner-shape, and only round corners can be measured`);
    const q = el.getBoundingClientRect(), shape = new Path2D(), pen = new OffscreenCanvas(1, 1).getContext("2d"), l = Math.hypot(dx, dy);
    shape.roundRect(q.left - O.left, q.top - O.top, q.width, q.height, corners(el).map(([x, y]) => ({ x, y }))); const on = (d) => pen.isPointInPath(shape, x + (dx / l) * d, y + (dy / l) * d);
    if (!on(0)) throw new Error(`edge: ${x}, ${y} isn't inside "${sel}"`);
    let a = 0, z = q.width + q.height; for (let i = 0; i < 30; i++) { const m = (a + z) / 2; if (on(m)) a = m; else z = m; } return a;
  };
  const how = {
    box: (el) => [...rel(el.getBoundingClientRect()), round(corners(el)[0][0])],
    chars: (el) => texts(el).flatMap((t) => [...t.data].map((_, i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return rel(r.getBoundingClientRect()); })).filter((q) => q[2] > 0),
    lines: (el) => { const r = document.createRange(); r.selectNodeContents(el); const L = []; for (const q of r.getClientRects()) { const last = L.at(-1); if (q.width < 0.5) continue; if (last && Math.abs(last.top - q.top) < q.height / 2) { last.right = Math.max(last.right, q.right); last.left = Math.min(last.left, q.left); last.width = last.right - last.left; } else L.push({ left: q.left, right: q.right, top: q.top, width: q.width, height: q.height }); } return L.map(rel); },
  };
  const marks = {};
  for (const [name, want] of Object.entries(measure)) {
    if (want.run) { const v = (0, eval)(`(${want.run})`)({ part: P, edge }); if (v != null && ![v].flat().some(Number.isNaN)) marks[name] = Array.isArray(v) ? v.map(round) : round(v); continue; }
    const kind = typeof want === "string" ? "box" : Object.keys(want).find((k) => how[k]), sel = typeof want === "string" ? want : want[kind];
    const found = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length); // anywhere on the page: menus and dialogs are often drawn outside the part
    if (found.length) marks[name] = want.all ? found.map(how[kind]) : how[kind](found[0]); // else it isn't there in this state, such as a menu that's closed
  }
  return { at: [O.left, O.top], w: round(O.width), h: round(O.height), radius: round(corners(P)[0][0]), marks };
}, [part, asked]);
const judge = await (await browser.newContext()).newPage();
const same = async (a, b, few = 1) => a.equals(b) || judge.evaluate(async ([few, ...two]) => { // a browser may round a color a little differently each time, and a few pixels on an edge more than a little. Nobody can see that, so it doesn't count. few: how much of the picture may differ at all
  const [p, q] = await Promise.all(two.map(async (data) => { const i = await createImageBitmap(await (await fetch(`data:image/*;base64,${data}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
  if (p.length !== q.length) return false; for (let i = 0, any = 0, far = 0; i < p.length; i++) { const d = Math.abs(p[i] - q[i]); if ((d && ++any > p.length * few) || (d > 8 && ++far > 24)) return false; } return true;
}, [few, a.toString("base64"), b.toString("base64")]);
const shoot = async (file, opt) => { // until two pictures in a row look the same: a font or an image can still be on its way
  const to = new URL(file, OUT), had = fs.existsSync(to) && fs.readFileSync(to); let a, b, n = 0;
  do { a = b; b = await page.screenshot(opt); if (had && (await same(had, b, 1e-4))) return; /* the one we have. Writing it again would make a finished film look out of date */ } while (!(a && (await same(a, b))) && ++n < 9);
  if (n === 9) console.warn(`  ${file} never came out the same twice: something on the page keeps changing`); fs.writeFileSync(to, b); taken++;
};
const keep = async (name) => {
  const { at, ...m } = await read(), file = name.replace(/[^a-z0-9_]+/gi, "-") + ".jpg"; if (Object.values(meta).some((q) => q.file === file)) stop(`Two states would both be saved as ${file}. Rename one`);
  const { width } = page.viewportSize(); if (at[0] < -1 || at[1] < -1 || at[0] + m.w > width + 1) stop(`In "${name}" the part is ${m.w} wide and starts at ${at.map(Math.round).join(", ")}, so the window, ${width} wide, would cut its picture off. Change viewport in film/states.mjs`);
  meta[name] = { file, ...m }; if (!check) await shoot(file, { type: "jpeg", quality: 96, clip: { x: at[0], y: at[1], width: m.w, height: m.h } });
};

await load();
for (const name of Object.keys(states)) { await enter(name); await keep(name); }
for (const [name, c] of Object.entries(cuts)) { // one piece alone: everything else is hidden, and the page has no background
  const s = await enter(c.state), { at } = await read(), q = await page.evaluate((sel) => { const e = document.querySelector(sel); e.dataset.film = "cut"; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, c.only);
  await set({ ...s, css: (s.css || "") + "html,body{background:none!important}body *{visibility:hidden!important}[data-film=cut],[data-film=cut] *{visibility:visible!important}" });
  const file = `cut-${name.replace(/[^a-z0-9_]+/gi, "-")}.png`; meta[name] = { file, w: q[2], h: q[3], radius: 0, marks: { at: [q[0] - at[0], q[1] - at[1], q[2], q[3]] } };
  if (!check) await shoot(file, { omitBackground: true, clip: { x: q[0], y: q[1], width: q[2], height: q[3] } });
  await page.evaluate(() => document.querySelector("[data-film=cut]").removeAttribute("data-film"));
}
for (const [name, v] of Object.entries(moves)) { // the page's clock and its CSS animations are stopped, and moved on one video frame at a time
  await load(true); await enter(v.from, true); const passed = await page.evaluate((t) => Date.now() - t, opened); await page.clock.pauseAt(opened + Math.ceil((passed + 1000) / 1600) * 1600); /* always the same distance from a script's next frame, so filming again gives the same pictures */ await keep(`${name} #0`); await v.do(page);
  for (let i = 1; i <= Math.ceil((v.ms / 1000) * fps); i++) {
    const now = Math.round((i * 1000) / fps), before = Math.round(((i - 1) * 1000) / fps); await page.clock.runFor(now - before);
    await page.evaluate(([now, before]) => { const seen = (window.filmSeen ??= new Map()); for (const a of document.getAnimations()) { if (!(a.timeline instanceof DocumentTimeline)) continue; /* it follows the scroll by itself */ if (!seen.has(a)) { seen.set(a, before); a.pause(); } const t = now - seen.get(a); if (t >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = t; } }, [now, before]);
    await keep(`${name} #${i}`);
  }
}
await browser.close();

const M = Object.fromEntries(Object.entries(meta).map(([k, v]) => [k, { w: v.w, h: v.h, ...v.marks }])), all = claims(M), wrong = all.filter(([, got, said, off]) => said !== undefined && !(Math.abs(got - said) <= off));
for (const c of all) console.log(`${wrong.includes(c) ? "NOT TRUE" : c[2] === undefined ? "        " : "true    "}  ${c[0]}: measured ${Math.round(c[1] * 100) / 100}`);
if (check) {
  const near = (a, b) => (typeof a === "number" ? Math.abs(a - b) < 0.06 : a && b && typeof a === "object" ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => near(a[k], b[k])) : a === b), off = Object.keys(meta).filter((k) => !near(meta[k], was[k]));
  console.log(off.length ? `The page no longer matches the film in: ${off.join(", ")}` : `The film matches the live page in all ${Object.keys(meta).length} states`); process.exit(off.length || wrong.length ? 1 : 0);
}
if (wrong.length) stop(`\n${wrong.length} claim(s) aren't true on this page. Change the lesson, never the number.`);
const files = new Set(Object.values(meta).map((m) => m.file)); for (const { file } of Object.values(was)) if (!files.has(file)) fs.rmSync(new URL(file, OUT), { force: true }); // its own old pictures, of states that are gone
fs.writeFileSync(new URL("meta.json", OUT), JSON.stringify({ scale, states: meta }, null, 1)); console.log(`${Object.keys(meta).length} pictures, ${taken} new or changed`);
