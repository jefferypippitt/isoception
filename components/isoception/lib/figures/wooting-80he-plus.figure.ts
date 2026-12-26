// Wooting 80HE+, the zinc one with the knob, ANSI layout. x runs along the keyboard from the left, y from the back edge to you.
// The real one rises 2.8 degrees towards the back. Here it is level, at the height of its front edge.
// After a change: npm run figures
import { defineFigure, type Fact, type Mark, type Solid } from "../define-figure";

const SPECS = "https://wooting.io/wooting-80he-plus";
const CAD = "https://github.com/WootingKb/wooting-design";
const W = 346.34, D = 142.8, H = 19.4, LIP = 2.2, IN = 1.71;
const U = 19.05; // from one key to the next
const CAP = 16.6, RISE = 7.7, TRAVEL = 4;

const official = (value: number, name: string, source: `https://${string}` = SPECS): Fact => ({ value, name, source, status: "official" });
const measured = (value: number, name: string, why: string): Fact => ({ value, name, status: "estimated", why });

const well = (x: number, w: number, y = 13.96, d = 20.88): Mark => ({ type: "rect", at: [x, y], size: [w, d], r: 1.2, color: "hole" });

// The one large opening, around the letters and the arrows
const WELL = "M9.17 37.78H294.35L295.55 38.97V113.68L295.85 113.98H298.18L298.48 113.68V96.12L299.68 94.93H318.16L319.36 96.12V112.68L320.66 113.98H337.21L338.41 115.17V133.66L337.21 134.86H280.78L279.58 133.66V116.16L279.28 115.86H271.9L271.6 116.16V133.66L270.4 134.86H9.17L7.97 133.66V38.97Z";

const word = (text: string, x: number, fontSize = 4.4): Mark => ({ type: "text", text, at: [x, 5.6], fontSize, anchor: "middle", color: "muted", fine: true });
const sign = (d: string, x = 0): Mark => ({ type: "path", d, at: [x, 0], outline: true, color: "muted" });

// The keys that carry a sign instead of letters, drawn around the middle of the key
const SIGNS: Record<string, string> = {
  back: "M3 4H-3M-1 2L-3 4L-1 6",
  tab: "M-3 4H2M0 2L2 4L0 6M3.2 2V6",
  caps: "M0 5V1.4M-2 3.2L0 1.4L2 3.2M-2 6.4H2",
  enter: "M3 1.8V4.4H-3M-1.2 2.6L-3 4.4L-1.2 6.2",
  shift: "M0 6.2V1.6M-2.2 3.8L0 1.6L2.2 3.8",
  space: "M-4 3H4",
};

// Each row: how far its middle is from the back edge, then its keys: [where it starts, how wide it is, what is on it], in keys
type Key = [start: number, width: number, legend: string];
const run = (start: number, legends: string): Key[] => legends.split(" ").map((s, i): Key => [start + i, 1, s.replace("_", " ")]);
const ROWS: [y: number, keys: Key[]][] = [
  [24.4, [[0, 1, "Esc"], ...run(1.25, "F1 F2 F3 F4"), ...run(5.5, "F5 F6 F7 F8"), ...run(9.75, "F9 F10 F11 F12"), [14, 1, "Mode"], [15.25, 1, "Prt Sc"], [16.25, 1, "Pause"]]],
  [48.22, [...run(0, "`_~ 1_! 2_@ 3_# 4_$ 5_% 6_^ 7_& 8_* 9_( 0_) -_– =_+"), [13, 2, "back"]]],
  [67.27, [[0, 1.5, "tab"], ...run(1.5, "Q W E R T Y U I O P [_{ ]_}"), [13.5, 1.5, "\\ |"]]],
  [86.32, [[0, 1.75, "caps"], ...run(1.75, "A S D F G H J K L ;_: '_\""), [12.75, 2.25, "enter"]]],
  [105.37, [[0, 2.25, "shift"], ...run(2.25, "Z X C V B N M ,_< ._> /_?"), [12.25, 2.75, "shift"]]],
  // the key after Ctrl has Wooting's logo on it, which is left off
  [124.42, [[0, 1.25, "Ctrl"], [1.25, 1.25, ""], [2.5, 1.25, "Alt"], [3.75, 6.25, "space"], [10, 1.25, "Alt"], [11.25, 1.25, "Ctrl"], [12.5, 1.25, "Fn"]]],
];
const LEFT = 8.885; // the left edge of the first key

const cap = <Id extends string>(id: Id, x: number, y: number, w: number, on: (middle: number) => Mark[]): Solid<Id> => {
  const width = w * U - (U - CAP);
  return {
    id, at: [x - width / 2, y - CAP / 2, H], size: [width, CAP, RISE], r: 1.4, taper: [2.2, 0.8, 2.2, 2.6], press: TRAVEL, line: "soft",
    top: on((width - 4.4) / 2),
  };
};

const keys = ROWS.flatMap(([y, row], n) =>
  row.map(([start, w, legend]) => {
    const x = LEFT + (start + w / 2) * U;
    const on = (m: number) => (SIGNS[legend] ? [sign(SIGNS[legend], m)] : legend ? [word(legend, m, legend.length > 4 ? 3.8 : legend.length > 1 ? 4.2 : 5)] : []);
    return { ...cap(`key-${n}-${Math.round(x)}`, x, y, w, on), of: "key-0-18" as const };
  }),
);

const tip = (d: string) => (): Mark[] => [{ type: "path", d, color: "muted" }];
const arrows = [
  cap("up", 308.92, 105.37, 1, tip("M6.1 1.4L7.7 7.4H4.5Z")),
  cap("left", 289.87, 124.42, 1, tip("M3.1 4.4L9.1 2.8V6Z")),
  cap("down", 308.92, 124.42, 1, tip("M6.1 7.4L7.7 1.4H4.5Z")),
  cap("right", 327.97, 124.42, 1, tip("M9.1 4.4L3.1 2.8V6Z")),
];

const KNOB = 36, KNOB_X = 318.45, KNOB_Y = 57.74, CAP_TOP = 19.5;
const BAR = 30.8, BAR_D = 4.31;
const circle = (c: number, r: number) => `M${c - r} ${c}A${r} ${r} 0 1 1 ${c + r} ${c}A${r} ${r} 0 1 1 ${c - r} ${c}Z`;

// The seam between the two halves of the case: low at the corners, high everywhere else
// (END keeps its far ends on the case, where the corner turns away.)
const LOW = 14.2, HIGH = 5, END = 1.2;
const seam = (y: number) => [
  `M${END} ${LOW + y}H54C68 ${LOW + y} 70 ${HIGH + y} 84 ${HIGH + y}H${W - 2 * IN - 84}C${W - 2 * IN - 70} ${HIGH + y} ${W - 2 * IN - 68} ${LOW + y} ${W - 2 * IN - 54} ${LOW + y}H${W - 2 * IN - 0.5}`,
  `M0.5 ${LOW + y}H30C46 ${LOW + y} 50 ${HIGH + y} 67 ${HIGH + y}H${D - 2 * IN - END}`,
];
const curve = (n: 0 | 1): Mark[] => [0, 2.2].map((y): Mark => ({ type: "path", d: seam(y)[n], outline: true, color: "edge" }));

export default defineFigure({
  name: "Wooting 80HE+",
  brief: { view: "closed", labels: "none", motion: "touch", about: "the knob and the light bar" },
  accent: ["#5EA500", "#9AE600"],
  facts: {
    width: official(W, "Width"),
    depth: official(D, "Depth"),
    front: {
      value: H,
      name: "Case height at the front",
      status: "estimated",
      source: "https://wooting.io/wooting-80he",
      why: "Wooting gives this for the 80HE before it, and a side photo of the 80HE+ agrees to about half a millimetre",
    },
    pitch: official(U, "Key to key", CAD),
    knob: measured(KNOB, "Knob diameter", "Measured off Wooting's photo from above, scaled from the opening it sits in"),
    bar: official(BAR, "Light bar length", CAD),
    travel: official(TRAVEL, "How far a key goes down"),
    rise: measured(RISE, "Keys above the case", "Measured off Wooting's side photo, scaled from the depth"),
  },
  parts: [
    {
      id: "body", of: "case", at: [IN, IN, 0], size: [W - 2 * IN, D - 2 * IN, H - LIP], r: 2, line: "soft",
      front: curve(0), side: curve(1),
    },
    {
      id: "case", name: "Case", at: [0, 0, H - LIP], size: [W, D, LIP], r: 5.7, line: "strong",
      facts: { x: "width", y: "depth" },
      top: [
        { type: "frame", pad: 1.2, r: 4.5 },
        well(7.97, 20.88), well(31.78, 78.03), well(112.74, 78.03), well(193.71, 78.03), well(274.67, 20.88), well(298.48, 39.93),
        { type: "path", d: WELL, color: "hole" },
        well(298.48, 39.93, 37.78, 39.93),
      ],
    },
    ...keys.map((k) => (k.id === "key-0-18" ? { ...k, of: undefined, name: "Keys", facts: { z: "rise" as const } } : k)),
    { id: "module", of: "dial", at: [KNOB_X - U, KNOB_Y - U, H], size: [U * 2, U * 2, 0.5], r: 1.2, line: "soft" },
    {
      id: "dial", name: "Knob", at: [KNOB_X - KNOB / 2, KNOB_Y - KNOB / 2, H + 0.5], size: [KNOB, KNOB, 8.5], r: KNOB / 2, tone: "accent", line: "strong",
      press: 1, turns: 270, lights: "light",
      facts: { x: "knob", y: "knob" },
      top: [
        {
          type: "path", d: `${circle(KNOB / 2, KNOB / 2 - 0.9)}M${KNOB / 2} 1.2V5`, outline: true, color: "edge",
        },
        { type: "path", d: circle(KNOB / 2, CAP_TOP / 2), outline: true, color: "edge" },
      ],
    },
    {
      id: "light", name: "Light bar", at: [303.05, 84.11, H], size: [BAR, BAR_D, 0.4], r: BAR_D / 2, tone: "accent", line: "strong",
      facts: { x: "bar" },
      top: Array.from({ length: 10 }, (_, i): Mark => ({ type: "dot", at: [2.9 + i * 2.78, BAR_D / 2], r: 0.95, color: "accent" })),
    },
    ...arrows.map((a, i) => (i ? { ...a, of: "up" as const } : { ...a, name: "Arrows" })),
  ],
  dims: [
    { part: "case", axis: "x", fact: "width" },
    { part: "case", axis: "y", fact: "depth" },
    { part: "body", axis: "z", fact: "front", from: 0, to: H },
    { part: "dial", axis: "x", fact: "knob", callout: "right" },
  ],
});
