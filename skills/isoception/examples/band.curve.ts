// An example, made up: a fitness band standing up, closed, with one button on its side.
// 0, 0, 0 is the middle of the body: x to the right, y up, z out of the glass.
import { along, defineCurve, ellipse, onStrip, type P2, place, rounded, shell, strip } from "../templates/curve";

const W = 21, H = 46, T = 11, BAND = 16, THICK = 2.2, FRONT = T / 2;

// the body: one outline, further in towards the front and the back. [how far out, how far in]
const outline = rounded(W, H, 9, 2.4);
const EDGE: P2[] = [[-FRONT, 2.4], [-FRONT + 0.7, 0.8], [-FRONT + 2.2, 0], [2, 0], [3.8, 0.5], [4.9, 1.5], [FRONT, 3]];

// the band: one closed line, seen from the right side as [behind the body, up]. It starts at the top and goes round to the right
const line = along(Array.from({ length: 201 }, (_, i): P2 => { const t = 2.5 - (i / 200) * 5; return [24 + 27 * Math.cos(t), 31 * Math.sin(t)]; }));
const strap = strip(line, 0, line.length, { half: () => BAND / 2, thick: () => THICK });
const band = { type: "strip", axis: "x", domed: 0.7, rows: strap, fill: "rubber", inside: "rubber-in", rim: "rubber-rim", line: "edge" } as const;

const button = rounded(3, 10, 1.5);

export default defineCurve({
  name: "Example Band",
  accent: ["#0284c7", "#38bdf8"],
  colors: { rubber: ["#eceef1", "#24272d"], "rubber-in": ["#dfe1e6", "#1a1c21"], "rubber-rim": ["#f8f8fa", "#2f3239"] },
  facts: {
    height: { value: H, name: "Height", status: "given" },
    width: { value: W, name: "Width", status: "given" },
    depth: { value: T, name: "Depth", status: "given" },
    band: { value: BAND, name: "Band width", status: "estimated", why: "By eye, from a photo" },
  },
  view: { yaw: 38, pitch: 8 },
  parts: [
    {
      name: "Band",
      solids: [
        band,
        ...[-8, -2, 4].map((k) => ({ type: "patch" as const, fill: "hole", points: onStrip(line, line.length / 2 + k, -THICK, ellipse(1.4, 1)) })),
      ],
    },
    {
      name: "Body",
      solids: [
        { type: "hull", fill: "side", line: "edge", points: shell(outline, EDGE), facts: { x: "width", y: "height", z: "depth" } },
        { type: "hull", fill: "dark", line: "edge", points: shell(outline, EDGE.slice(4)) },
        { type: "patch", fill: "hole", points: place(ellipse(0.5), W / 2, "x", [0, -9, 0]) },
      ],
    },
    {
      name: "Button",
      press: [-0.4, 0, 0],
      solids: [
        { type: "hull", fill: "soft", line: "accent", points: shell(button, [[W / 2 - 0.1, 0], [W / 2 + 0.6, 0]], "x") },
        { type: "patch", fill: "soft", line: "accent", points: place(button, W / 2 + 0.6, "x") },
      ],
    },
  ],
});
