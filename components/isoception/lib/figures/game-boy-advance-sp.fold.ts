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

const PAD: [number, number] = [39.9, 19.2], B: [number, number] = [42, 51.6], A: [number, number] = [38.4, 64.4];
const SELECT: [number, number] = [76, 31], BEGIN: [number, number] = [76, 44.6], LIGHT: [number, number] = [22.4, 39.5];
const SCREEN: [number, number] = [31.6, (W - facts.screenWidth.value) / 2];

const sp = defineFold({
  name: "Game Boy Advance SP",
  accent: ["#5EA500", "#9AE600"],
  facts,
  measure: { length: "width", shut: "depth", thick: "thick", thin: "base" },
  length: W,

  // the half with the buttons. Lines on its sides stop where the corners start to turn
  still: {
    to: D, thick: H, r: 6, hingeR: 1,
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
      box(18, 79, 2.4, 3, 0.4, { color: "dark" }),
      box(24, 79, 2.4, 3, 0.4, { color: "dark" }),
    ],
    raised: [key(...LIGHT, 1.7, 0.9), key(...B, facts.button.value / 2, 1.4), key(...A, facts.button.value / 2, 1.4), key(...SELECT, 2.1, 1), key(...BEGIN, 2.1, 1)],
    end: [
      { type: "path", d: `M7.4 9H${D - 6}`, color: "line", outline: true },
      box(18, H - 1.6, 2.4, 1.6, 0.2, { color: "dark" }),
      box(24, H - 1.6, 2.4, 1.6, 0.2, { color: "dark" }),
      box(0, 0.4, 7.4, 8.9, 1.4, { color: "front", rim: "edge" }), // the R button
      box(49.8, 1.8, 15.6, 8, 1, { color: "side", rim: "edge" }), // the power switch
      box(52.8, 5, 11, 3, 0.4, { color: "hole" }),
      box(56.6, 4.8, 4.2, 3.4, 0.4, { color: "top", rim: "edge" }),
    ],
    edge: [
      { type: "path", d: `M6 11H${W - 6}`, color: "line", outline: true },
      { type: "path", d: "M8.5 0V7.8Q8.5 9.3 10 9.3H72Q73.5 9.3 73.5 7.8V0Z", color: "side", rim: "edge" }, // where the game goes in
      box(12, 1.6, 58, 5.8, 0.6, { color: "hole" }),
    ],
  },

  // the half with the screen
  turning: {
    from: START, to: D, thick: LID, r: 6, hingeR: 3,
    inside: [
      box(22.8, 6.2, 54.8, W - 12.4, 2.6, { outline: true, color: "line" }), // the lip round the glass
      box(24.2, 7.6, 52, W - 15.2, 1.4, { color: "dark", rim: "edge" }),
      box(...SCREEN, facts.screenHeight.value, facts.screenWidth.value, 0.4, { color: "page", rim: "edge" }),
      dot(81, 41, 1.9, { color: "front", rim: "edge" }), // five rubber feet, which the lid shuts on
      dot(80.4, 5, 2.2, { color: "front", rim: "edge" }),
      dot(80.4, W - 5, 2.2, { color: "front", rim: "edge" }),
      dot(17.6, 5.6, 2, { color: "front", rim: "edge" }),
      dot(17.6, W - 5.6, 2, { color: "front", rim: "edge" }),
    ],
    outside: [
      box(START + 2, 2, D - START - 4, W - 4, 4.4, { color: "line", outline: true }),
      box(75.2, 29.5, 5.6, 23, 2.8, { color: "front", rim: "edge" }), // the badge
    ],
    end: [
      { type: "path", d: `M${START + 3} 3.7H${D - 6}`, color: "line", outline: true },
      box(18.2, 3.9, 2.8, 1.1, 0.2, { color: "hole" }),
      box(75.6, 3.9, 2.8, 1.1, 0.2, { color: "hole" }),
    ],
    edge: [{ type: "path", d: `M6 3.7H${W - 6}`, color: "line", outline: true }],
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
