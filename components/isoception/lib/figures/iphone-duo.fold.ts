// iPhone Duo. u runs from the hinge to the free edge, v from the top of the phone to its bottom, w from the outside to the screen.
// After a change: bun run figures
import { defineFold, type Fact, type Mark } from "../fold";

const DRAWING = "https://developer.apple.com/download/files/accessories/dimensional-drawings/iphone-duo.pdf";
const SPECS = "https://www.apple.com/iphone-duo/specs/";

const official = (value: number, name: string, source: `https://${string}` = DRAWING): Fact => ({ value, name, source, status: "official" });
const estimated = (value: number, name: string, why: string): Fact => ({ value, name, status: "estimated", why });

const facts = {
  length: official(117.8, "Length"),
  open: official(164.6, "Width, open"),
  closed: official(84.1, "Width, closed"),
  thin: official(5.2, "Thickness, open", SPECS),
  thick: official(11.3, "Thickness, closed"),
  lens: official(16.2, "Camera diameter"),
  plateau: official(3.64, "Back to camera plateau"),
  glass: official(5.72, "Back to camera glass"),
  corner: estimated(12.4, "Corner radius", "The real corner is not a circle. This one passes through the middle point of its profile, 3.6 mm in from both edges"),
  bend: estimated(8, "Bend in the screen, each side of the fold", "Apple doesn't give the shape of the bent screen. Chosen by eye"),
} satisfies Record<string, Fact>;

const L = facts.length.value, U = facts.open.value / 2, T = facts.thin.value, R = facts.corner.value;
const EDGE = 3.45; // from the edge of the phone to the lit part of the screen
const SPINE = 1.8; // how far the hinge reaches past the two halves. Apple's shut views count from there
const MID = 2.67;

const seams = (...at: number[]) => at.map((x): Mark => ({ type: "path", d: `M${x} 0V${T}M${x + 1.4} 0V${T}`, color: "line", outline: true }));
const screws = [35.35, 50.04].map((x): Mark => ({ type: "dot", at: [x - SPINE, MID], r: 0.75, color: "line", outline: true }));
const holes = [17.78, 20.03, 22.29, 24.54, 60.85, 63.1, 65.36, 67.61].map((x): Mark => ({ type: "dot", at: [x - SPINE, MID], r: 0.77, color: "hole" }));
const pill = (x: number, y: number, w: number, h: number, look: Pick<Mark, "color" | "outline" | "rim">): Mark => ({ type: "rect", at: [x - w / 2, y - h / 2], size: [w, h], r: h / 2, ...look });
const eye = (x: number, y: number, r: number): Mark[] => [
  { type: "dot", at: [x, y], r, color: "dark", rim: "edge" },
  { type: "dot", at: [x, y], r: r * 0.45, outline: true },
];

const LENS = facts.lens.value, RIM = facts.glass.value - 0.4, EYE = LENS - 2.2;
// a point on the back: across from the free edge and down, as in Apple's back view
const lens = (x: number, y: number) => [
  { on: "outside" as const, at: [U - x - LENS / 2, y - LENS / 2] as [number, number], size: [LENS, LENS] as [number, number], r: LENS / 2, from: facts.plateau.value, to: RIM },
  {
    on: "outside" as const, at: [U - x - EYE / 2, y - EYE / 2] as [number, number], size: [EYE, EYE] as [number, number], r: EYE / 2, from: RIM, to: facts.glass.value, tone: "dark" as const,
    top: [
      { type: "dot", at: [EYE / 2, EYE / 2], r: 5.2, outline: true },
      { type: "dot", at: [EYE / 2, EYE / 2], r: 3.3, outline: true },
      { type: "dot", at: [EYE / 2, EYE / 2], r: 1.6 },
    ] satisfies Mark[],
  },
];

const duo = defineFold({
  name: "iPhone Duo",
  accent: ["#5EA500", "#9AE600"],
  facts,
  measure: { length: "length", open: "open", shut: "closed", thin: "thin", thick: "thick" },
  length: L,
  screen: { edge: EDGE, r: R - EDGE, bend: facts.bend.value },

  // the half with the port, and the small screen on its outside
  still: {
    to: U, thick: T, r: R,
    outside: [
      { type: "rect", at: [0.5, 1.38], size: [U - 1.83, L - 2.76], r: [1.5, R - 1.33], color: "line", outline: true },
      { type: "rect", at: [4.13 - SPINE, 2.76], size: [U - 2.71 - 4.13 + SPINE, L - 5.52], r: [2.5, R - 2.71], color: "page", rim: "edge" },
      ...eye(73.39 - SPINE, 10.62, 3.03),
    ],
    end: [...seams(28), ...screws, pill(42.7 - SPINE, 2.6, 8.59, 2.7, { color: "hole" }), pill(42.7 - SPINE, 2.6, 6, 0.6, { color: "edge" })],
    edge: seams(15.5, L - 17),
  },

  // the half with the cameras and the buttons
  turning: {
    to: U, thick: T, r: R,
    // the light sensors, then the camera
    inside: [pill(107.88 - U, L - 107.22, 3.11, 5.52, { color: "front", rim: "line" }), ...eye(115.8 - U, L - 107.25, 2.16)],
    outside: [{ type: "rect", at: [1.6, 1.4], size: [U - 3, L - 2.8], r: [1, R - 1.4], color: "line", outline: true }],
    end: [...seams(28), ...screws, ...holes],
    edge: [...seams(15.5, L - 17), pill(42.87, 2.6, 18.68, 2.9, { color: "front", rim: "edge" }), pill(84.97, 2.6, 17.1, 2.8, { outline: true })],
    raised: [
      { on: "outside", at: [U - 69.4, 0.9], size: [68.5, 33.7], r: [16, 12], to: 1.4, line: "line" },
      {
        on: "outside", at: [U - 60.56, 4.7], size: [55.62, 21.1], r: 10.55, from: 1.4, to: facts.plateau.value,
        top: [{ type: "dot", at: [60.56 - 49.58, 15], r: 1.88, color: "front", rim: "edge" }, pill(60.56 - 49.58, 6.25, 3.32, 1.5, { color: "hole" })],
      },
      ...lens(32.98, 15.25),
      ...lens(15.25, 15.25),
    ],
  },

  hinge: {
    path: {
      of: [82.21, 2.78],
      at: [
        [82.21, 1.03], [81.39, 14.94], [78.18, 28.56], [72.63, 41.48], [64.89, 53.3],
        [55.15, 63.64], [43.69, 72.13], [30.87, 78.49], [17.77, 82.2],
        [facts.thick.value / 2 - 2.78, 84.01], // Apple rounds this one to 2.73, which would leave the closed phone 0.3 mm too thin
      ],
    },
    spine: { half: 3.85, reach: SPINE, inset: 1.23 },
    caps: { half: 5.65, from: 1, to: 2.95 },
  },

  rest: 102, // leaning back a little, as you would leave it on a table
  steps: [
    { open: 0, move: 2300, rest: 1600 }, // shut, cameras up
    { open: 0, turn: 180, move: 1900, rest: 2200 }, // over, to the small screen
    { open: 0, move: 1700, rest: 0 }, // back, and on into opening without a stop
    { open: 180, move: 2200, rest: 2400 },
  ],
});
export default duo;
