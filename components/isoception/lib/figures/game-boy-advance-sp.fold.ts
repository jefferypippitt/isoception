// Game Boy Advance SP: a stiff lid on a round hinge. u runs from the back of the hinge towards you, v from left to right, w from the outside in.
// After a change: bun run figures
import { defineFold, type Fact, type Mark, type Raised } from "../fold";

const SPECS = "https://www.nintendo.com/en-gb/Support/Legacy-system/Technical-data-619375.html";
const HISTORY = "https://www.nintendo.com/en-gb/Hardware/Nintendo-History/Game-Boy-Advance-SP/Game-Boy-Advance-SP-627141.html";
const TOP = "https://commons.wikimedia.org/wiki/File:Game-Boy-Advance-SP-Mk1-Blue.jpg";
const SIDE = "https://gametrog.com/nintendo-game-boy-advance-information-specs/";
const official = (value: number, name: string, source: typeof SPECS | typeof HISTORY = SPECS): Fact => ({ value, name, status: "official", source });
const measured = (value: number, name: string, source: typeof TOP | typeof SIDE, why: string): Fact => ({ value, name, status: "estimated", source, why });
const ABOVE = "Measured on a photo of it open, corrected for its perspective and scaled from the 82 mm width";
const BESIDE = "Measured on a photo of its right side, scaled from Nintendo's 84.6 and 24.3 mm";

const facts = {
  width: official(82, "Width"),
  depth: official(84.6, "Depth, shut"),
  thick: official(24.3, "Thickness, shut"),
  screenWidth: official(61.2, "Screen width", HISTORY),
  screenHeight: official(40.8, "Screen height", HISTORY),
  base: measured(13.9, "Thickness of the base", SIDE, BESIDE),
  hinge: measured(9.8, "Hinge diameter", SIDE, BESIDE),
  lid: measured(11, "Back of the hinge to the lid", SIDE, BESIDE),
  pad: measured(18.6, "Control Pad, across", TOP, ABOVE),
  button: measured(7.6, "A and B, across", TOP, ABOVE),
} satisfies Record<string, Fact>;

const W = facts.width.value, D = facts.depth.value, H = facts.base.value, GAP = 0.5, LID = facts.thick.value - H - GAP;
const PIN = facts.hinge.value / 2, START = facts.lid.value;

const dot = (u: number, v: number, r: number, look: Pick<Mark, "color" | "outline" | "rim">): Mark => ({ type: "dot", at: [u, v], r, ...look });
const box = (u: number, v: number, w: number, d: number, r: number, look: Pick<Mark, "color" | "outline" | "rim">): Mark => ({ type: "rect", at: [u, v], size: [w, d], r, ...look });
const key = (u: number, v: number, r: number, to: number): Raised => ({ on: "inside", at: [u - r, v - r], size: [2 * r, 2 * r], r, to });

// The Control Pad stands out, and a raised part can't be a cross. Seen from here, something 1.4 mm higher is 1.4 mm further back both ways
const cross = ([u, v]: [number, number], size: number, arm: number, high: number): Mark[] => {
  const a = size / 2, b = arm / 2;
  const at: [number, number][] = [[-a, -b], [-b, -b], [-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b]];
  const p = ([x, y]: [number, number], lift = 0) => `${+(u + x - lift).toFixed(2)} ${+(v + y - lift).toFixed(2)}`;
  // the sides that face you: the ends of the arms, and the edges along them
  const walls = at.flatMap((from, i) => {
    const to = at[(i + 1) % at.length], front = from[0] === to[0] && to[1] > from[1], side = from[1] === to[1] && to[0] < from[0];
    if (!front && !side) return [];
    return [{ far: from[0] + from[1] + to[0] + to[1], mark: { type: "path", d: `M${p(from)}L${p(to)}L${p(to, high)}L${p(from, high)}Z`, color: front ? "front" : "side", rim: "edge" } satisfies Mark }];
  });
  return [...walls.sort((x, y) => x.far - y.far).map((x) => x.mark), { type: "path", d: `M${at.map((q) => p(q, high)).join("L")}Z`, color: "top", rim: "edge" }];
};

// how round the edges of the base are. A light wraps over that edge: like the pad, it is drawn flat, where you see it from here
const EDGE = 1.6;
const light = (u: number): Mark => {
  const over = [0, 1, 2, 3].map((i) => { const a = (Math.PI * i) / 6; return [W - EDGE + EDGE * Math.sin(a), EDGE * (1 - Math.cos(a))]; });
  const edge = [[W - 3, 0], ...over, [W, EDGE + 0.7]].map(([v, down]) => [down, v + down]);
  const side = (from: number, list: number[][]) => list.map(([du, v]) => `${+(from + du).toFixed(2)} ${+v.toFixed(2)}`).join("L");
  return { type: "path", d: `M${side(u, edge)}L${side(u + 2.4, [...edge].reverse())}Z`, color: "dark" };
};

const PAD: [number, number] = [39.9, 19.2], B: [number, number] = [42, 51.6], A: [number, number] = [38.4, 64.4];
const SELECT: [number, number] = [76, 31], BEGIN: [number, number] = [76, 44.6], LIGHT: [number, number] = [22.4, 39.5];
const SCREEN: [number, number] = [30.1, (W - facts.screenWidth.value) / 2];

const sp = defineFold({
  name: "Game Boy Advance SP",
  accent: ["#5EA500", "#9AE600"],
  facts,
  measure: { length: "width", shut: "depth", thick: "thick", thin: "base" },
  length: W,

  // the half with the buttons. It stands on two legs at the front, and the game goes in between them
  still: {
    to: D, thick: H, r: 6, hingeR: 2, bevel: [EDGE, EDGE], seam: 9,
    cut: { from: 8.5, to: W - 8.5, high: 7.6, deep: 10, r: 2.4 },
    inside: [
      dot(...PAD, 12.6, { outline: true, color: "line" }),
      dot(...PAD, 11.4, { outline: true, color: "line" }),
      ...cross(PAD, facts.pad.value, 6.2, 1.4),
      // the hollow round A and B
      { type: "path", d: "M48.16 53.33L44.56 66.13A6.4 6.4 0 0 1 32.24 62.67L35.84 49.87A6.4 6.4 0 0 1 48.16 53.33Z", color: "line", outline: true },
      dot(...SELECT, 4.6, { outline: true, color: "line" }),
      dot(...BEGIN, 4.6, { outline: true, color: "line" }),
      dot(...LIGHT, 2.9, { outline: true, color: "line" }),
      // the speaker
      ...[51.7, 55.6, 59.6, 63.5].flatMap((u) => [32, 35.9, 39.7, 43.6].map((v) => dot(u, v, 0.6, { color: "hole" }))),
      // the power and charging lights
      light(18),
      light(24),
    ],
    raised: [
      // the R button wraps round the back corner
      { on: "end", at: [-1, 0], size: [8.4, 9.2], r: 1.6, to: 1.3, bevel: 0.9, tone: "grey" },
      key(...LIGHT, 1.7, 0.9), key(...B, facts.button.value / 2, 1.4), key(...A, facts.button.value / 2, 1.4), key(...SELECT, 2.1, 1), key(...BEGIN, 2.1, 1),
    ],
    end: [
      box(51.4, 1.9, 16.2, 7.4, 1, { color: "side", rim: "edge" }), // the power switch, which is off: the gap is behind it
      box(53, 5, 13.2, 3, 0.4, { color: "hole" }),
      box(56.2, 5, 10, 3, 0.4, { color: "line" }),
      box(59.4, 4.6, 3.8, 3.8, 0.5, { color: "top", rim: "edge" }),
    ],
  },

  // the half with the screen
  turning: {
    from: START, to: D, thick: LID, r: 6, hingeR: 3, bevel: [2, 1], seam: 3.7,
    inside: [
      box(22.3, 6.2, 53.9, W - 12.4, 2.6, { outline: true, color: "line" }), // the lip round the glass
      box(23.7, 7.6, 51.1, W - 15.2, 1.4, { color: "dark", rim: "edge" }),
      box(...SCREEN, facts.screenHeight.value, facts.screenWidth.value, 0.4, { color: "page", rim: "edge" }),
      dot(80.2, 41, 1.9, { color: "front", rim: "edge" }), // five rubber feet, which the lid shuts on
      dot(80.2, 7.2, 2.2, { color: "front", rim: "edge" }),
      dot(80.2, W - 7.2, 2.2, { color: "front", rim: "edge" }),
      dot(17.8, 7.2, 2, { color: "front", rim: "edge" }),
      dot(17.8, W - 7.2, 2, { color: "front", rim: "edge" }),
    ],
    outside: [
      box(75.2, 29.5, 5.6, 23, 2.8, { color: "front", rim: "edge" }), // the badge
    ],
    end: [
      box(18.2, 3.9, 2.8, 1.1, 0.2, { color: "hole" }),
      box(76.3, 3.9, 2.8, 1.1, 0.2, { color: "hole" }),
    ],
  },

  // three pieces stand up from the base, and the two between them are part of the lid
  hinge: { pivot: [PIN, facts.thick.value - PIN], gap: GAP, barrel: { r: PIN, still: [[0, 6.8], [41.2, 69.6], [75.4, W]], turning: [[7, 41], [69.8, 75.2]] } },

  rest: 145,
  limit: 160,
  steps: [
    { open: 0, move: 2000, rest: 1700 },
    { open: 145, move: 2100, rest: 2800 },
  ],
});
export default sp;
