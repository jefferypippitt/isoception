// iPhone 18 Pro, lying on its screen. x runs across the back from the left, y from the top edge down, as in the back view of Apple's drawing.
// After a change: npm run figures
import { defineFigure, type Fact, type Mark, type Solid } from "../define-figure";

const DRAWING = "https://developer.apple.com/download/files/accessories/dimensional-drawings/iphone-18-pro.pdf";
const W = 71.85, L = 150.01, T = 8.75, RISE = 2.78, GLASS = 2.11, LENS = 16.58, MID = T / 2;

const official = (value: number, name: string): Fact => ({ value, name, source: DRAWING, status: "official" });
const measured = (value: number, name: string): Fact => ({
  value,
  name,
  status: "estimated",
  why: `Measured off the back view of Apple's drawing, scaled from the ${W} mm width`,
});

const ring = (d: number, r: number): Mark => ({ type: "rect", at: [d / 2 - r, d / 2 - r], size: [r * 2, r * 2], r, outline: true, color: "edge" });
const hole = (x: number): Mark => ({ type: "dot", at: [x, MID], r: 0.75, color: "edge" });

const RIM = 1.6, EYE = 14.3;
const lens = <Id extends string>(id: Id, x: number, y: number): Solid<Id | `${Id}-glass`, "lens">[] => [
  { id, at: [x - LENS / 2, y - LENS / 2, T + RISE], size: [LENS, LENS, RIM], r: LENS / 2, tone: "accent", line: "strong", facts: { x: "lens", y: "lens" } },
  {
    id: `${id}-glass`,
    at: [x - EYE / 2, y - EYE / 2, T + RISE + RIM], size: [EYE, EYE, GLASS - RIM], r: EYE / 2, tone: "ink", line: "soft",
    top: [ring(EYE, 5.4), ring(EYE, 3.4), { type: "dot", at: [EYE / 2, EYE / 2], r: 1.7, color: "edge" }],
  },
];

// Apple gives a button's centre and half its length
const button = <Id extends string>(id: Id, y: number, half: number): Solid<Id> => ({
  id, at: [W, y - half, MID - 1.33], size: [0.45, half * 2, 2.66], r: 1.33, axis: "x", line: "soft",
});

export default defineFigure({
  name: "iPhone 18 Pro",
  brief: { view: "closed", labels: "none", motion: "none", about: "the three cameras" },
  accent: ["#5EA500", "#9AE600"],
  facts: {
    length: official(L, "Length"),
    width: official(W, "Width"),
    depth: official(T, "Thickness"),
    lens: official(LENS, "Camera diameter"),
    rise: official(RISE, "Back to camera plateau"),
    corner: {
      value: 13,
      name: "Corner radius",
      status: "estimated",
      why: "The real corner is not a circle. This one passes through the middle point of its profile, 3.80 mm in from both edges",
    },
    plateauWidth: measured(61.9, "Camera plateau width"),
    plateauLength: measured(38, "Camera plateau length"),
  },
  parts: [
    {
      id: "body", name: "Body", at: [0, 0, 0], size: [W, L, T], r: 13, line: "strong",
      facts: { x: "width", y: "length", z: "depth" },
      top: [{ type: "rect", at: [3.85, 48.6], size: [64.15, 97.6], r: 10, outline: true, color: "edge" }],
      front: [
        ...[15.4, 17.65, 19.91, 22.16, 24.42, 47.43, 49.69, 51.94, 54.2, 56.45].map(hole),
        ...[29, 42.85].map((x): Mark => ({ type: "dot", at: [x, MID], r: 0.75, color: "line" })),
        { type: "rect", at: [35.92 - 4.5, MID - 1.57], size: [9, 3.14], r: 1.57, color: "hole" },
        { type: "rect", at: [35.92 - 3, MID - 0.35], size: [6, 0.7], r: 0.35, color: "edge" },
      ],
      // marks on the side count from the near end, so the SIM tray is at L - y
      side: [
        ...[15.5, 17, L - 17, L - 15.5].map((y): Mark => ({ type: "line", points: [[y, 0], [y, T]], color: "line" })),
        { type: "rect", at: [L - 111.97 - 8.72, MID - 1.29], size: [17.44, 2.58], r: 1.29, outline: true, color: "edge" },
      ],
    },
    // the plateau rises in a curve: its foot, then its flat top
    { id: "foot", of: "plateau", at: [0.75, 0.8, T], size: [70.35, 47.1, 0.8], r: 12.5, line: "soft" },
    {
      id: "plateau", name: "Plateau", at: [4.95, 4.95, T + 0.8], size: [61.9, 38, RISE - 0.8], r: 9.5, line: "strong",
      facts: { x: "plateauWidth", y: "plateauLength" },
      top: [{ type: "dot", at: [58.03 - 4.95, 23.99 - 4.95], r: 0.58, color: "edge" }],
    },
    ...lens("camera-1", 14.37, 14.37).map((p) => (p.id === "camera-1" ? { ...p, name: "Cameras" } : { ...p, of: "camera-1" as const })),
    ...lens("camera-3", 32.49, 23.99).map((p) => ({ ...p, of: "camera-1" as const })),
    ...lens("camera-2", 14.37, 33.61).map((p) => ({ ...p, of: "camera-1" as const })),
    { id: "flash", of: "plateau", at: [58.03 - 3.45, 13.82 - 3.45, T + RISE], size: [6.9, 6.9, 0.2], r: 3.45, line: "soft", top: [ring(6.9, 2.2)] },
    { id: "sensor", of: "plateau", at: [58.03 - 3.45, 34.16 - 3.45, T + RISE], size: [6.9, 6.9, 0.2], r: 3.45, tone: "ink", line: "soft" },
    { ...button("action", 34.28, 3.45), name: "Buttons" },
    { ...button("volume-up", 48.43, 5.6), of: "action" },
    { ...button("volume-down", 62.63, 5.6), of: "action" },
    // the far edge: out of sight here, but not when the phone is turned. Camera Control is flush, so it is only just proud of the wall
    { id: "side-button", of: "body", at: [-0.45, 55.53 - 8.85, MID - 1.33], size: [0.45, 17.7, 2.66], r: 1.33, axis: "x", line: "soft" },
    { id: "camera-control", of: "body", at: [-0.05, 98.4 - 8.55, MID - 1.515], size: [0.05, 17.1, 3.03], r: 1.515, axis: "x", line: "soft" },
  ],
  // not drawn while labels is "none", but the homepage viewport shows them
  dims: [
    { part: "body", axis: "x", fact: "width" },
    { part: "body", axis: "y", fact: "length" },
    { part: "body", axis: "z", fact: "depth" },
    { part: "camera-1", axis: "x", fact: "lens", callout: "right" },
  ],
});
