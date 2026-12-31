// Apple Watch Series 12, 42 mm, the aluminum and titanium case, standing up on a closed sport band.
// 0, 0, 0 is the middle of the case: x to the crown, y up, z out of the glass.
// After a change: npm run figures
import { along, defineCurve, ease, ellipse, type Fact, onStrip, type P2, place, ridges, rounded, shell, smooth, type Solid, strip, tip } from "../curve";

const DRAWING = "https://developer.apple.com/download/files/accessories/dimensional-drawings/apple-watch-series-12-42mm.pdf";
const L = 42.57, W = 36.95, T = 9.7, CROWN = 7, CROWN_TOP = 39.23, BUTTON = [3.1, 11.89] as const;
const BAND = 22, THICK = 2.4, LOOP = 67, PIN = 9.2, PRESS = 0.3;

const official = (value: number, name: string): Fact => ({ value, name, source: DRAWING, status: "official" });
const estimated = (value: number, name: string, why: string): Fact => ({ value, name, status: "estimated", why });

// — the case: one outline, further in towards the glass and the back —
const FRONT = T / 2, SIDE = W / 2;
const outline = rounded(W, L, 13.9, 2.7);
const EDGE = smooth([[0, 6.83], [0.01, 5.61], [0.1, 4.32], [0.41, 3.05], [1.07, 1.86], [2.09, 0.88], [3.39, 0.23], [4.85, 0], [6.31, 0.23], [7.61, 0.88], [8.63, 1.86], [9.29, 3.05], [9.6, 4.32], [9.69, 5.61], [9.7, 6.83]], 4);
/** The case from so far above the flat of its back, up to the front. */
const above = (height: number) => shell(outline, EDGE.filter(([h]) => h >= height).map(([h, by]): P2 => [h - FRONT, by]));

// — the band follows one closed curve, seen here from the crown side: [behind the middle of the case, up] —
const HALF = BAND / 2, START = Math.PI - 0.57;
const loop = along(Array.from({ length: 401 }, (_, i): P2 => {
  const t = START - (i / 200) * START, soft = (v: number) => Math.sign(v) * Math.abs(v) ** 0.94;
  return [26 + 29 * soft(Math.cos(t)), (LOOP / 2) * soft(Math.sin(t))];
}));
/** How far along the far side of the loop is at this height. */
const back = (y: number) => loop.where(([behind, up]) => behind > 30 && up <= y);
const SLOT = back(11), PIN_AT = back(-10.4), PIN_END = back(-20.4), TAIL = back(28.6), END = loop.length;
const wide = (s: number) => HALF + 2.2 * (1 - ease(s / 9)), thick = (s: number) => THICK + 1.2 * (1 - ease(s / 12));
// from the top of the case, down to the pin. It is widest at the slot
const pinned = strip(loop, 0, PIN_END, { thick, half: (s) => (wide(s) + 2.6 * Math.exp(-(((s - SLOT) / 6) ** 2))) * tip(s, PIN_END, 10) });
// from the bottom, up behind the pin and through the slot
const behindPin = (s: number) => THICK * (1 - ease((s - PIN_END - 2) / 30));
const holed = strip(loop, SLOT - 1, END, { thick: (s) => thick(END - s), outer: behindPin, half: (s) => wide(END - s) - 0.9 * (1 - ease((s - PIN_END) / 20)) });
// and its end, tucked inside. It comes out over the lower lip of the slot, so only the two ends of the slot show
const LIP = 0.9, tail = strip(loop, TAIL, SLOT + LIP, { thick: () => THICK * 0.9, outer: () => -THICK, half: (s) => (HALF - 0.4 - 1.6 * ease((s - TAIL) / (SLOT - TAIL))) * tip(s, TAIL, -12) });

const band = { type: "strip", axis: "x", domed: 1, fill: "band", inside: "band-in", rim: "band-rim", line: "band-line" } as const;
const hole = (s: number): Solid => ({ type: "patch", fill: "hole", points: onStrip(loop, s, behindPin(s) - THICK, ellipse(1.9, 1.15)) });
const pin = (r: number, out: number) => onStrip(loop, PIN_AT, -THICK - out, ellipse(r));
const IN = place([loop.on(PIN_AT).out], 0, "x")[0];

// — the crown side —
const MIC = FRONT - 5.07, CROWN_AT = [0, 7.55, MIC] as [number, number, number], CROWN_OUT = CROWN_TOP - SIDE, BUTTON_AT = [0, 0.47 - BUTTON[1] / 2, FRONT - 5.13] as [number, number, number];
const button = rounded(...BUTTON, BUTTON[0] / 2);

export default defineCurve({
  name: "Apple Watch Series 12",
  accent: ["#5EA500", "#9AE600"],
  colors: {
    band: ["#34373d", "#24272d"], "band-in": ["#26282d", "#1a1c21"], "band-rim": ["#43464e", "#2f3239"], "band-line": ["#5b5f69", "#4a4e58"],
    top: ["#fefefe", "#3a3d45"], front: ["#f5f5f8", "#2b2e35"], side: ["#e7e8ed", "#1d1f24"], crown: ["#ecf4e2", "#33470f"],
  },
  facts: {
    height: official(L, "Height"),
    width: official(W, "Width"),
    withCrown: official(CROWN_TOP, "Width with the crown"),
    depth: official(T, "Depth, without the dome on the back"),
    crown: official(CROWN, "Digital Crown diameter"),
    button: official(BUTTON[1], "Side button length"),
    buttonWidth: official(BUTTON[0], "Side button width"),
    corner: estimated(3.15, "Corner, in from both edges", "Where the middle of the rounded corner is. The curve through it was fitted to that"),
    bandWidth: estimated(BAND, "Band width", "By eye, from a photo: no official size was found"),
    bandDepth: estimated(THICK, "Band thickness", "By eye, from a photo: no official size was found"),
    loop: estimated(LOOP, "Height of the closed band", "By eye, from a photo. It depends on the wrist"),
    pin: estimated(PIN, "Pin diameter", "By eye, from a photo: no official size was found"),
    press: estimated(PRESS, "How far the crown and the button go in", "Chosen by eye: Apple gives no number"),
  },
  view: { yaw: 41, pitch: 0, far: 330 },
  parts: [
    {
      name: "Band",
      solids: [
        { ...band, rows: holed },
        ...[2.5, 8, 13.5].map((k) => hole(PIN_END + k)),
        { ...band, rows: pinned },
        { type: "patch", fill: "hole", points: onStrip(loop, SLOT, -THICK, rounded(BAND + 0.6, 2 * LIP, LIP)) },
        { ...band, domed: 0, rows: tail },
        { type: "hull", fill: "side", line: "edge", points: [...pin(PIN / 2, 0), ...pin(PIN / 2, 0.7)] },
        { type: "patch", fill: "top", line: "edge", points: pin(PIN / 2 - 0.02, 3), onto: IN },
        { type: "patch", line: "line", points: pin(PIN / 2 - 0.8, 3), onto: IN },
      ],
    },
    {
      name: "Case",
      solids: [
        { type: "hull", fill: "side", line: "edge", points: above(0), facts: { x: "width", y: "height", z: "depth" } },
        { type: "hull", fill: "front", line: "line", points: above(5.2) },
        { type: "patch", fill: "hole", points: place(ellipse(0.42), SIDE, "x", [0, 2.35, MIC]) },
      ],
    },
    // off, with nothing on it
    { name: "Glass", solids: [{ type: "hull", fill: "dark", line: "edge", points: above(6.9) }] },
    {
      name: "Digital Crown",
      press: [-PRESS, 0, 0],
      solids: [
        { type: "hull", fill: "crown", line: "accent", points: shell(ellipse(CROWN / 2), [[SIDE - 0.1, 0], [CROWN_OUT - 0.3, 0], [CROWN_OUT, 0.35]], "x", CROWN_AT), facts: { y: "crown", z: "crown" } },
        ...ridges(30, CROWN / 2, [SIDE + 0.5, CROWN_OUT - 0.35], "x", CROWN_AT, "accent"),
        { type: "patch", fill: "crown", line: "accent", points: place(ellipse(CROWN / 2 - 0.35), CROWN_OUT, "x", CROWN_AT) },
        { type: "patch", line: "accent", points: place(ellipse(2.4), CROWN_OUT, "x", CROWN_AT) },
      ],
    },
    {
      name: "Side button",
      press: [-PRESS, 0, 0],
      solids: [
        { type: "hull", fill: "front", line: "edge", points: shell(button, [[SIDE, 0], [SIDE + 0.3, 0]], "x", BUTTON_AT), facts: { y: "button", z: "buttonWidth" } },
        { type: "patch", fill: "side", line: "line", points: place(button, SIDE + 0.3, "x", BUTTON_AT) },
      ],
    },
  ],
});
