// One command line, and two who type in it. You deploy and tail the logs, and something breaks. The agent's caret jumps in, onto
// the line that broke, runs what is missing, deploys again and looks whether it holds. What was written rolls away over a drum.
import { C, clamp, defineIllustration, lerp, mix, mod, ramp, rounded, type Point } from "../templates/illustration";

const LOOP = 13.2;
// what is written, when the drum brings its line, and for a command who types it and from when to when
const LINES: { at: number; words: string; by?: "you" | "agent"; type?: [from: number, to: number] }[] = [
  { at: -0.7, words: "cloud deploy", by: "you", type: [0.25, 1.05] },
  { at: 1.45, words: "  live" },
  { at: 1.95, words: "cloud logs --tail", by: "you", type: [2.25, 3.2] },
  { at: 3.5, words: "GET   /           200" },
  { at: 3.8, words: "GET   /pricing    200" },
  { at: 4.1, words: "POST  /checkout   500" },
  { at: 4.3, words: '  no column "total"' },
  { at: 6, words: "cloud artisan migrate", by: "agent", type: [6.5, 7.05] },
  { at: 7.3, words: "  column added" },
  { at: 7.7, words: "cloud deploy", by: "agent", type: [8.15, 8.45] },
  { at: 8.7, words: "  live" },
  { at: 9.05, words: "cloud logs --tail", by: "agent", type: [9.45, 9.85] },
  { at: 10.1, words: "GET   /           200" },
  { at: 10.4, words: "POST  /checkout   200" },
];
const N = LINES.length, BROKE = 5, HOLDS = 13, STATUS = 18, SIZE = 18, CELL = 0.6 * SIZE, LEFT = -158;
const R = 172, STEP = 0.2, FRONT = 0.5, WIDE = 200; // the drum: how large, how far apart its lines are, and where the last one stands
/** How much of a command is there. You type unevenly, the agent doesn't. */
const typed = ({ words, by, type }: (typeof LINES)[number], t: number) => { if (!type) return words.length; const k = clamp((t - type[0]) / (type[1] - type[0])); return Math.round(words.length * clamp(by === "you" ? k + 0.035 * Math.sin(k * 19) * (1 - k) : k)); };

export default defineIllustration({
  section: { title: "Command line meets coding agent", description: "Deploy, tail logs, run framework commands, or let an agent manage it all through the Cloud CLI and MCP server." },
  says: {
    "command line meets coding agent": "two carets in one command line: yours, and the agent's",
    "deploy": "the first command you type, and the agent types it again after the fix",
    "tail logs": "the log comes in line by line and rolls away over the drum",
    "run framework commands": "the agent runs the migration that was missing",
    "or let an agent manage it all": "it jumps onto the line that broke, mends it, deploys and looks whether it holds, and you don't touch a key",
    "through the cloud cli and mcp server": "the tags on the two carets: you by CLI, the agent by MCP",
  },
  layout: "a drum of lines",
  view: "flat", width: 452, height: 316, origin: [226, 162], loop: LOOP, still: 5.75,
  moments: { "you deploy": 0.8, "you tail the logs": 3, "it breaks": 4.6, "the agent jumps in": 5.15, "onto the error": 5.75, migrate: 6.9, "to the next line": 7.95, "it holds": 11.6, "and off": 12.45 },
  draw(t, { shape, line, text, group }) {
    const time = mod(t, LOOP);
    // the agent's landings give the drum a push
    const push = [5.35, 6.42, 8.05, 9.38, 11].reduce((sum, hit) => sum + (time > hit ? 0.22 * Math.exp(-(time - hit) * 7) * Math.sin((time - hit) * 20) : 0), 0);
    const last = [-1, 0, 1].reduce((sum, c) => sum + LINES.reduce((n, { at }) => n + ramp(time, at + c * LOOP, at + c * LOOP + 0.3), 0), -N - 1) + push;
    /** A line on the drum: how far round it is, how large it looks from here, and its place on the page. */
    const drum = (i: number) => { const turn = (i - last) * STEP + FRONT, c = Math.cos(turn), s = 1 / (1 + 0.42 * (1 - c)); return { turn, c, s, y: R * Math.sin(turn) * s }; };
    const seenAt = (c: number) => clamp((c - 0.36) * 2.4), ink = (color: string, c: number) => mix(color, C.page, seenAt(c)); // gone before the lines run into each other at the top

    // its two rims, in fine marks
    let art = "";
    const marks = new Map<string, Point[][]>();
    for (let m = Math.ceil((last - (1.5 + FRONT) / STEP) * 5); m / 5 < last + (1.5 - FRONT) / STEP; m++) {
      const { c, s, y } = drum(m / 5), whole = m % 5 === 0, key = `${whole ? 1 : 0}${Math.ceil(c * 6)}`;
      for (const side of [-1, 1]) marks.set(key, [...(marks.get(key) ?? []), [[side * WIDE * s, y], [side * (WIDE + (whole ? 15 : 8)) * s, y]]]);
    }
    for (const [key, lines] of marks) art += line(lines, { stroke: mix(key[0] === "1" ? C.edge : C.line, C.page, clamp(+key[1] / 6)), width: key[0] === "1" ? 1.1 : 0.6 });

    // the drum itself: a grain of small marks, wherever nothing is written
    const grain = new Map<number, Point[][]>();
    for (let i = Math.floor(last) - 6; i < last + 6; i++) {
      const { c, s, y } = drum(i), n = mod(i, N), dim = Math.ceil(seenAt(c) * 5);
      if (!dim) continue;
      const wrote = i <= last + 1 && time - Math.floor(i / N) * LOOP >= LINES[n].at, until = wrote ? LINES[n].words.length + (LINES[n].by ? 3 : 1) : -1;
      for (let col = 0; col < 31; col += 2) if (col > until) { const x = LEFT + (col + 0.5) * CELL; grain.set(dim, [...(grain.get(dim) ?? []), [[(x - 1.6) * s, y], [(x + 1.6) * s, y]]]); }
    }
    for (const [dim, dashes] of grain) art += line(dashes, { stroke: mix(C.line, C.page, dim / 5), width: dim < 5 ? 0.5 : 0.9 });

    // what is written on it
    for (let i = Math.floor(last) - 11; i <= last + 1; i++) {
      const n = mod(i, N), one = LINES[n], now = time - Math.floor(i / N) * LOOP, { turn, c, s, y } = drum(i);
      if (Math.abs(turn) > 1.45 || now < one.at) continue;
      const put = (words: string, col: number, color: string, opacity = 1) => text(words, [(LEFT + col * CELL) * s, y + 6.2 * s * c], { on: [[s, 0], [0, s * c]], font: "mono", size: SIZE, color: ink(color, c), opacity });
      const shown = ramp(now, one.at, one.at + 0.2);
      if (one.by) { art += put(">", 0, one.by === "agent" ? C.accent : C.ink, shown) + put(one.words.slice(0, typed(one, now)), 2, C.ink); continue; }
      // the status that it is about stands out: dark from when it breaks until it is mended, and in the accent from when it holds until you deploy again
      const seen = n === BROKE ? 1 - ramp(now, 7.3, 7.6) : ramp(now, 10.95, 11.15) - ramp(now, LOOP - 0.5, LOOP), log = n === BROKE || n === HOLDS;
      if (!log) { art += put(one.words, 0, C.muted, shown); continue; }
      const from = (LEFT + (STATUS - 0.45) * CELL) * s, to = (LEFT + (STATUS + 3.45) * CELL) * s, h = 12.5 * s * c, chip = mix(n === BROKE ? C.edge : C.accent, C.page, seen);
      art += group(shown, shape(rounded(from, y - h, to - from, 2 * h, 4), { fill: ink(chip, c), stroke: "none" })) + put(one.words.slice(0, STATUS), 0, seen > 0.5 ? C.ink : C.muted, shown) + put(one.words.slice(STATUS), STATUS, seen > 0.5 ? C.page : C.muted, shown);
    }

    // the two carets. `low` is how far it is squashed
    type Spot = { x: number; y: number; s: number; c: number };
    const on = (i: number, col: number): Spot => { const { y, s, c } = drum(i); return { x: (LEFT + (col + 0.5) * CELL) * s, y, s, c }; };
    const caret = ({ x, y, s, c }: Spot, color: string, name: string, { low = 0, lean = 0, opacity = 1, tag = 1, block = 1 } = {}) => {
      const tall = 25 * s * Math.max(0.2, c) * (1 - low), w = (11 * s) / Math.sqrt(1 - low), foot = y + 12.5 * s * c, wide = name.length * 6.1 + 15;
      const bend = (points: Point[]) => points.map(([a, b]): Point => [x + (a - x) * Math.cos(lean) - (b - foot) * Math.sin(lean), foot + (a - x) * Math.sin(lean) + (b - foot) * Math.cos(lean)]);
      const mid = [x + w / 2 + 6 + wide / 2, foot - tall / 2], flag = rounded(mid[0] - wide / 2, mid[1] - 9.5, wide, 19, 6);
      return group(opacity, group(block, shape(bend(rounded(x - w / 2, foot - tall, w, tall, 2)), { fill: ink(color, c), stroke: C.page, width: 1 })) + group(tag, shape(flag, { fill: ink(color, c), stroke: C.page, width: 1 }) + text(name, [mid[0], mid[1] + 4], { font: "sans", size: 11.5, align: "middle", color: C.page })));
    };
    // yours: it types two commands, then stays on the last one and blinks, and goes over the top with it
    const blink = (from: number) => (time > from && mod(time - from, 1.1) > 0.55 ? 0 : 1);
    for (const c of [0, 1]) {
      const now = time - c * LOOP, hop = ramp(now, 1.9, 2.2), at = hop < 0.5 ? 0 : 2, one = LINES[at];
      if (now < -0.55 || now > 9) continue;
      const a = on(c * N + at, 2 + typed(one, now)), rest = now < 0.25 || now > 3.5;
      if (a.c > 0.36) art += caret(a, C.edge, "You · CLI", { block: rest ? blink(c ? LOOP - 0.55 : 3.5) : 1, opacity: ramp(now, -0.55, -0.35) * (1 - Math.sin(Math.PI * hop)) * clamp((a.c - 0.36) * 4) });
    }
    // the agent's: from one place to the next in a jump, and along with what it types in between
    const JUMPS: { from: number; to: number; high: number; a: Spot; b: Spot }[] = [
      { from: 4.85, to: 5.35, high: 30, a: { x: 150, y: -250, s: 1, c: 1 }, b: on(BROKE, STATUS + 3.6) },
      { from: 6, to: 6.42, high: 46, a: on(BROKE, STATUS + 3.6), b: on(7, 2) },
      { from: 7.68, to: 8.05, high: 40, a: on(7, 23), b: on(9, 2) },
      { from: 9.05, to: 9.38, high: 36, a: on(9, 14), b: on(11, 2) },
      { from: 10.55, to: 11, high: 46, a: on(11, 19), b: on(HOLDS, STATUS + 3.6) },
      { from: 12.2, to: 12.7, high: 10, a: on(HOLDS, STATUS + 3.6), b: { x: 160, y: -250, s: 1, c: 1 } },
    ];
    if (time > JUMPS[0].from && time < JUMPS[5].to) {
      const next = JUMPS.findIndex((j) => time < j.to), jump = JUMPS[next], before = JUMPS[next - 1], k = clamp((time - jump.from) / (jump.to - jump.from));
      const place = (v: number): Spot => ({ x: lerp(jump.a.x, jump.b.x, v), y: lerp(jump.a.y, jump.b.y, v) - jump.high * 4 * v * (1 - v), s: lerp(jump.a.s, jump.b.s, v), c: lerp(jump.a.c, jump.b.c, v) });
      if (k > 0) {
        for (const back of [0.3, 0.2, 0.1]) if (k > back) art += caret(place(k - back), C.accent, "", { tag: 0, opacity: 0.32 - back });
        art += caret(place(k), C.accent, "Agent · MCP", { tag: next > 0 && next < 5 ? clamp(Math.abs(k - 0.5) * 6 - 2) : 1, low: -0.35 * Math.sin(Math.PI * k), lean: 0.3 * Math.sin(Math.PI * 2 * k) * Math.sign(jump.b.x - jump.a.x || 1) });
      } else {
        const row = [0, BROKE, 7, 9, 11, HOLDS][next], one = LINES[row], col = one.by ? 2 + typed(one, time) : STATUS + 3.6, since = time - before.to;
        art += caret(on(row, col), C.accent, "Agent · MCP", { low: 0.5 * Math.exp(-since * 9) * Math.cos(since * 20) + 0.3 * ramp(time, jump.from - 0.16, jump.from - 0.02) });
      }
    }
    return art;
  },
});
