// A board of pins, like the toy on a desk. Nobody is here, and it is flat. Somebody lands on the app, and in half a second the pins come up
// under them; the push runs on through the board, and the database and the cache come up as well. Everybody who comes brings up what they need,
// and when the last one has gone it is flat again.
// From the project: the three names and 500 ms are the copy's own, and the pointer with a tag is like the two in terminal.ts.
import { C, clamp, defineIllustration, mix, mod, ramp, rounded, times, type Point } from "../illustration";

const LOOP = 13, HIT = 1.6, WAKE = 0.5;
const GAP = 8.8, R = 3.75, DEEP = 24, HIGH = 118; // from pin to pin, how thick one is, how many stand one behind another, and as high as they get
const LANES = [{ name: "App", from: 0, wide: 14 }, { name: "Database", from: 15, wide: 7 }, { name: "Cache", from: 23, wide: 6 }];
const LEFT = (-28 * GAP) / 2, BACK = (-(DEEP - 1) * GAP) / 2, EDGE = 9, THICK = 21;
const middle = (lane: number) => LEFT + (LANES[lane].from + (LANES[lane].wide - 1) / 2) * GAP;

// who comes: where they land on the app, how high they bring it, and when they come and go. The first one is the last to leave
const CROWD = [[-78, 52, 64], [-96, -58, 70], [-46, -6, 74], [-104, 8, 56], [-58, 84, 62], [-52, -86, 80], [-106, 88, 50], [-84, -20, 60], [-40, 38, 62], [-108, -92, 52], [-70, 18, 56]]
  .map(([x, y, high], i) => ({ x, y, high, at: i ? 3.7 + 2.7 * (1 - (1 - (i - 1) / 9) ** 1.3) : HIT, off: i ? 10 - i * 0.15 : 10.5 }));
/** What one visitor needs in each of the three: a wide hill in the app, and a smaller one straight across from it in the other two. */
const NEEDS = [{ much: 1, wide: 700, late: 0 }, { much: 0.72, wide: 520, late: 0.07 }, { much: 0.5, wide: 260, late: 0.12 }];
// every pin, from the back to the front, with how much each visitor lifts it and how far away they are
const PINS = LANES.flatMap(({ from, wide }, lane) => times(wide * DEEP, (n) => {
  const x = LEFT + (from + (n % wide)) * GAP, y = BACK + Math.floor(n / wide) * GAP, { much, wide: spread } = NEEDS[lane];
  return { x, y, lane, col: from + (n % wide), row: Math.floor(n / wide), lift: CROWD.map((c) => much * Math.exp(-(((x - (lane ? middle(lane) : c.x)) ** 2) + (y - c.y) ** 2) / spread)), far: CROWD.map((c) => Math.hypot(x - c.x, y - c.y)) };
})).sort((a, b) => a.col + a.row - b.col - b.row);
// the pin right in front of each, which hides the lower part of it. -1 when there is none
const FRONT = PINS.map((p) => PINS.findIndex((q) => q.col === p.col + 1 && q.row === p.row + 1));

const HOT = 8, LOW = 4, n2 = (n: number) => Math.round(n * 10) / 10;
// how a pin is painted: from grey to just woken, and while it is hardly up its rim is as pale as the flat ones. Named once, because there are hundreds of them
const INKS = times(HOT + 1, (i) => { const k = i / HOT; return [`--f${i}:${mix(C.accentFront, C.front, k)};--t${i}:${mix(C.accentTop, C.top, k)}`, ...times(LOW + 1, (j) => `--e${i}${j}:${mix(C.accent, mix(C.edge, C.line, j / LOW), k)}`)].join(";"); }).join(";") + ";--w:calc(var(--_weight)*.42)";
const RX = n2(R * 1.2247), RY = n2(R * 0.7071); // a circle on the ground, as it is seen from here

export default defineIllustration({
  section: {
    title: "Scale from zero to enterprise.",
    description: "You don't have to choose between cost-effective and production-ready. Your apps scale to zero when they're quiet and scale up the moment traffic hits. Apps, databases, and cache automatically scale with traffic, sleep when idle, and wake in a median of 500 ms.",
  },
  says: {
    "scale from zero to enterprise": "an empty, flat board becomes a whole landscape of pins",
    "don't have to choose between cost-effective and production-ready": "the same board does both: only the pins that somebody stands on are up, and there are enough for everybody",
    "your apps scale to zero when they're quiet": "the last one goes, and every pin sinks back",
    "scale up the moment traffic hits": "the pins come up under a pointer as it lands",
    "apps, databases, and cache": "the three fields of the board, with their names on its front",
    "automatically scale with traffic": "a push runs from where somebody lands through all three, and each comes up as far as it is needed",
    "sleep when idle": "nobody there, and the flat board breathes",
    "wake in a median of 500 ms": "the tag on the first visitor counts to 500 ms, and the pins take just that long",
  },
  layout: "a board of pins",
  view: "iso", width: 460, height: 352, origin: [226, 204], loop: LOOP, still: 7.3,
  moments: { asleep: 0.5, lands: HIT + 0.12, waking: HIT + 0.26, awake: 2.7, "more come": 4.5, crowd: 7.3, "they go": 9.5, "the last one": 11 },
  draw(t, { at, solid, line, text, facing, group, keep }) {
    const time = mod(t, LOOP);
    const spring = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-3.4 * u) * (Math.cos(4.6 * u) + 0.74 * Math.sin(4.6 * u)));
    const here = CROWD.map((c) => ({ up: NEEDS.map(({ late }) => c.high * spring((time - c.at - late) / (WAKE - 0.12)) * (1 - ramp(time, c.off, c.off + 0.8))), age: time - c.at, fresh: 1 - ramp(time, c.at + 0.9, c.at + 2.3) }));
    const quiet = 1 - ramp(time, HIT - 0.5, HIT - 0.1) + ramp(time, 11.5, 12.3), slow = ((2 * Math.PI) / LOOP) * 4;

    // the board, with the three names on its front. It stands still
    const wide = 28 * GAP + 2 * EDGE, deep = (DEEP - 1) * GAP + 2 * EDGE;
    let art = keep("board", () => solid(rounded(LEFT - EDGE, BACK - EDGE, wide, deep, 9, -THICK), [0, 0, THICK])
      + line([14, 22].map((n): Point[] => [[LEFT + n * GAP, BACK - EDGE], [LEFT + n * GAP, BACK - EDGE + deep]]), { stroke: C.line, width: 0.8 })
      + LANES.map(({ name, from, wide: across }) => text(name, [LEFT + (from + (across - 1) / 2) * GAP, BACK - EDGE + deep, -14.8], { on: "front", size: 12.5, color: C.ink, align: "middle" })).join("")
      + `<path d="${PINS.map(({ x, y }) => { const [a, b] = at([x, y]); return `M${n2(a - RX)} ${n2(b)}a${RX} ${RY} 0 1 0 ${2 * RX} 0a${RX} ${RY} 0 1 0 ${-2 * RX} 0z`; }).join("")}" style="fill:${C.top};stroke:${C.line};stroke-width:calc(var(--_weight)*.36)"/>`);

    // the pins that are up, from the back to the front
    const tall = ({ lane, lift, far, x, y }: (typeof PINS)[number]) => {
      let sum = 0, hot = 0, push = 0;
      for (let i = 0; i < here.length; i++) {
        const { up, age, fresh } = here[i]; if (age <= 0) continue;
        sum += up[lane] * lift[i]; hot = Math.max(hot, clamp(up[lane] / 30) * lift[i] * fresh / NEEDS[lane].much);
        if (age < 1.1) { const ring = Math.exp(-(((far[i] - 250 * age) / 15) ** 2)) * Math.exp(-2.6 * age); push += 8 * ring; hot = Math.max(hot, 0.8 * ring); }
      }
      const breath = quiet > 0 ? 3.4 * quiet * Math.max(0, Math.sin(slow * (time - HIT) - (x + y) / 75)) : 0;
      return { z: HIGH * (1 - Math.exp(-Math.max(0, sum) / HIGH)) + push + breath, hot };
    };
    // Pins that stand side by side, in one diagonal, never touch: those of one colour are one path. And what the pin in front hides is left out
    const now = PINS.map(tall), sides = new Map<string, string>(), tops = new Map<string, string>();
    const flush = () => { for (const [key, d] of sides) art += `<path d="${d}" style="fill:var(--f${key[0]});stroke:var(--e${key});stroke-width:var(--w)"/>`; for (const [key, d] of tops) art += `<path d="${d}" style="fill:var(--t${key[0]});stroke:var(--e${key});stroke-width:var(--w)"/>`; sides.clear(); tops.clear(); };
    art += `<g style="${INKS}">`;
    PINS.forEach((pin, n) => {
      if (n && pin.col + pin.row !== PINS[n - 1].col + PINS[n - 1].row) flush();
      const { z, hot } = now[n]; if (z < 0.3) return;
      const cover = FRONT[n] < 0 || now[FRONT[n]].z < 0.3 ? 0 : Math.max(0, now[FRONT[n]].z - GAP); if (cover > z + 2 * RY + 1) return;
      const [a, b] = at([pin.x, pin.y]), key = `${Math.round(clamp(hot * 1.35 - 0.15) * HOT)}${Math.round(clamp(z / 9) * LOW)}`, h = n2(z - Math.max(0, cover - 1)), x = n2(a - RX), y = n2(b - z);
      if (h > 0) sides.set(key, (sides.get(key) ?? "") + `M${x} ${y}v${h}a${RX} ${RY} 0 0 0 ${2 * RX} 0v${-h}z`);
      tops.set(key, (tops.get(key) ?? "") + `M${x} ${y}a${RX} ${RY} 0 1 0 ${2 * RX} 0a${RX} ${RY} 0 1 0 ${-2 * RX} 0z`);
    });
    flush();
    art += "</g>";

    // who is there: a pointer over the pins that it brought up
    const ground = (i: number) => { const c = CROWD[i]; let sum = 0; for (let k = 0; k < here.length; k++) if (here[k].age > 0) sum += here[k].up[0] * Math.exp(-((c.x - CROWD[k].x) ** 2 + (c.y - CROWD[k].y) ** 2) / NEEDS[0].wide); return HIGH * (1 - Math.exp(-Math.max(0, sum) / HIGH)); };
    CROWD.map((c, i) => ({ c, i })).sort((p, q) => p.c.x + p.c.y - q.c.x - q.c.y).forEach(({ c, i }) => {
      const come = clamp((time - c.at + 0.6) / 0.6), go = ramp(time, c.off - 0.2, c.off + 0.5); if (come <= 0 || go >= 1) return;
      const size = i ? 0.82 : 1.05, high = ground(i) + 190 * (1 - come * come) + 120 * go, seen = clamp(come * 3) * (1 - go) * clamp((at([c.x, c.y, high])[1] - 20) / 25), card = facing([c.x, c.y, high]);
      art += group(seen, card.shape([[0, 0], [0, 17], [4.6, 13], [8, 20], [11, 18.6], [7.8, 11.8], [13.4, 11.4]].map(([a, b]) => [(a - 6) * size, (b - 21) * size]), { fill: C.edge, stroke: C.page, width: 1.1 }));
      if (i) return;
      const ms = Math.round(clamp((time - HIT) / WAKE) * 50) * 10, tag = ramp(time, HIT - 0.05, HIT + 0.08) * (1 - go);
      art += group(tag, card.shape(rounded(-70, -24, 58, 21, 6), { fill: C.accent, stroke: C.page, width: 1 }) + card.text(`${ms} ms`, [-41, -9.2], { font: "sans", size: 12.5, align: "middle", color: C.page }));
    });
    return art;
  },
});
