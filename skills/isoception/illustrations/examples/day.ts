// A day, made solid. Time runs along x: visits stream in from the right, and where they arrive is now. What they need rises there, and moves on into the past.
import { C, clamp, defineIllustration, mix, mod, through, type Point } from "../templates/illustration";

const LOOP = 14, SPEED = 24, PAST = -240, NEXT = 104, FLAT = 3, WAKE = 0.5; // a second is 24 units long
type Plan = [at: number, height: number][];
// how much each of them needs through the day. It ends at 8.6 s: from there on nobody comes
const LANES: { name: string; y: number; deep: number; streams: number; plan: Plan }[] = [
  { name: "app", y: 0, deep: 58, streams: 6, plan: [[0, 0], [0.42, 40], [1.2, 46], [2.9, 104], [4.6, 50], [6.1, 78], [8.6, 0]] },
  { name: "database", y: 80, deep: 42, streams: 4, plan: [[0, 0], [0.42, 24], [1.5, 28], [3.4, 68], [5.2, 34], [6.5, 48], [8.6, 0]] },
  { name: "cache", y: 144, deep: 28, streams: 3, plan: [[0, 0], [0.42, 16], [1.2, 18], [2.6, 40], [4.4, 20], [6, 30], [8.6, 0]] },
];
const STEP = 3, RIB = 12; // how finely the shape is cut, and a line across it every so often
const need = (plan: Plan, t: number) => through(plan, mod(t, LOOP));

export default defineIllustration({
  section: { title: "Grows with your traffic.", description: "Your app, its database and its cache rise when people come, sleep when nobody does, and wake in half a second." },
  says: {
    "grows with your traffic": "each shape is as tall as the visits that arrive",
    "your app, its database and its cache": "three long shapes, side by side",
    "rise when people come": "visits stream in, and the shape goes up where they land",
    "sleep when nobody does": "no visits: it lies flat, with \"asleep\" on it",
    "wake in half a second": "a marker from the first visit to the moment it stands, to scale",
  },
  width: 524, height: 322, origin: [324, 174], loop: LOOP, still: 3.7,
  moments: { waking: 0.35, morning: 1.7, busy: 3, afternoon: 6.2, asleep: 12.2 },
  draw(t, { line, shape, text, blend, fade, group }) {
    const when = (x: number) => t + x / SPEED, place = (time: number) => (time - t) * SPEED, rib = mod(t * SPEED, RIB);
    let art = "";
    // the ground goes on where nothing is built yet
    for (const { y, deep } of LANES) art += line([[[0, y], [NEXT, y]], [[0, y + deep], [NEXT, y + deep]]], { stroke: C.line, dash: "2 4" });

    for (const { y, deep, plan } of LANES) {
      const near = y + deep, xs = [0];
      for (let x = -mod(t * SPEED, STEP); x > PAST; x -= STEP) if (xs[xs.length - 1] - x > 0.01) xs.push(x);
      xs.reverse();
      const hs = xs.map((x) => FLAT + need(plan, when(x)));
      // what has just happened is still warm
      const heat = (x: number, h: number) => clamp(1 + x / 70) ** 1.4 * clamp((h - FLAT) / 10);
      // from the past to now, so that what is nearer covers what is behind it
      for (let i = 1; i < xs.length; i++) {
        const [a, b, h, k] = [xs[i - 1], xs[i], hs[i - 1], hs[i]], slope = (k - h) / (b - a), next = i + 1 < xs.length ? (hs[i + 1] - k) / (xs[i + 1] - b) : 0, warm = heat(b, k), down = clamp(-slope / 1.7);
        const fill = mix(C.accentSide, mix(C.accentTop, mix(C.side, C.top, down), warm), warm * down * 0.6), edge = mix(C.accent, C.edge, warm);
        art += shape([[a, y, h], [b, y, k], [b, near, k], [a, near, h]], { fill, stroke: fill, width: 0.8 });
        if (slope > 1 && next <= 1) art += line([[b, y, k], [b, near, k]], { stroke: edge }); // a crest: the far side is hidden from here on
        else if (i < xs.length - 1 && Math.round((-b - rib) / STEP) % (RIB / STEP) === 0) art += line([[b, y, k], [b, near, k]], { stroke: mix(C.accent, C.line, warm * 0.45) });
        art += line([...(i > 1 ? [[xs[i - 2], y, hs[i - 2]] as Point] : []), [a, y, h], [b, y, k]], { stroke: edge });
      }
      // its long side is in front of all that, in one piece
      const rim = xs.map((x, i): Point => [x, near, hs[i]]), foot: Point[] = [[0, near], [xs[0], near]], hot = clamp((Math.max(...hs.slice(-22)) - FLAT) / 10);
      const glow = blend([-70, near], [0, near], [[0, C.accent, 0], [0.5, C.accent, 0.25], [1, C.accent]]);
      art += glow.defs + shape([...rim, ...foot], { fill: C.front, stroke: "none" }) + shape([...rim, ...foot], { fill: glow.color, stroke: "none", opacity: hot * 0.3 }) + line([rim, foot]) + line([rim, foot], { stroke: glow.color, opacity: hot });
      // now: the cut, as tall as it has to be at this moment
      const h = hs[hs.length - 1], cut = (m: number): Point[] => [[0, near - m, h - m], [0, y + m, h - m], [0, y + m, m], [0, near - m, m]];
      art += shape(cut(0), { fill: C.side }) + group(clamp((h - FLAT) / 8), shape(cut(0), { fill: C.accentSide, stroke: C.accent, width: 1.4 }) + (h > 16 ? shape(cut(4), { fill: "none", stroke: mix(C.accent, C.accentSide, 0.4) }) : ""));
    }

    for (const day of [Math.floor(t / LOOP), Math.floor(t / LOOP) - 1]) {
      const dusk = place(day * LOOP + 8.6), dawn = Math.min(0, place((day + 1) * LOOP)), first = place(day * LOOP - WAKE), up = place(day * LOOP), y = 183;
      if (dusk < 0) art += text("asleep", [dusk + 20, 34, FLAT], { opacity: clamp((dawn - dusk - 66) / 12) });
      // how long it took to wake, to scale
      if (up < 0 && first > PAST) art += line([[[first, y - 4], [first, y + 4]], [[up, y - 4], [up, y + 4]], [[first, y], [up, y]]], { stroke: C.accent, width: 1.25, opacity: clamp(-up / 12) }) + text("0.5 s", [up + 6, y + 3.5], { color: C.ink, opacity: clamp((-up - 24) / 10) });
    }
    for (const { name, y, deep } of LANES) art += text(name, [7, y + deep + 11]);

    // the visits: the more there are, the more streams they fill
    const GAP = 0.7;
    for (const { y, deep, streams, plan } of LANES) for (let k = 0; k < streams; k++) {
      const most = Math.max(...plan.map((p) => p[1])), row = [2, 4, 1, 5, 0, 3].filter((n) => n < streams)[k], lane = y + (deep * (row + 0.5)) / streams, shift = mod(k * 0.29, GAP);
      for (let c = Math.floor((t - shift) / GAP) - 1; c * GAP + shift < t + NEXT / SPEED + GAP; c++) {
        const arrives = c * GAP + shift, hour = mod(arrives + WAKE, LOOP), wants = need(plan, arrives + 0.42);
        if (hour > 9 || !(k === 0 ? wants > 0 || hour < 0.9 : wants / most > (k + 0.3) / streams)) continue;
        const a = Math.max(0, place(arrives)), b = Math.min(NEXT, place(arrives) + 8);
        if (b - a > 0.5) art += line([[a, lane], [b, lane]], { stroke: C.accent, width: 2.2 });
      }
    }
    return fade("x", [PAST + 44, -104, 56, NEXT], art);
  },
});
