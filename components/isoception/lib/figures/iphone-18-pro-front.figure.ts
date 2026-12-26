// iPhone 18 Pro turned over, with its screen up and plain. The sizes come from iphone-18-pro.figure.ts.
// The camera plateau is underneath, so it is left out. After a change: npm run figures
import { defineFigure } from "../define-figure";
import phone from "./iphone-18-pro.figure";

const body = phone.parts[0], [W, , T] = body.size;
const BEZEL = 2.4; // as in iphone-18-pro-inside.figure.ts: chosen by eye, not published

export default defineFigure({
  name: "iPhone 18 Pro, front",
  label: "iPhone 18 Pro, screen up",
  brief: { view: "closed", labels: "none", motion: "none", about: "its screen" },
  accent: phone.accent,
  // the apps, the weather and the charger are placed with it: components/skills
  space: true,
  facts: { width: phone.facts.width, length: phone.facts.length, depth: phone.facts.depth },
  parts: [
    {
      ...body,
      facts: { x: "width", y: "length", z: "depth" },
      top: [
        { type: "frame", pad: BEZEL, r: 10.6 },
        // where the front camera sits; its size is chosen by eye
        { type: "rect", at: [W / 2 - 9, 6], size: [18, 5.2], r: 2.6, color: "hole" },
      ],
      // turned over, its right edge faces us: no SIM tray
      side: body.side?.filter((m) => m.type === "line"),
    },
    { id: "side-button", of: "body", at: [W, 55.53 - 8.85, T / 2 - 1.33], size: [0.45, 17.7, 2.66], r: 1.33, axis: "x", line: "soft" },
    { id: "camera-control", of: "body", at: [W, 98.4 - 8.55, T / 2 - 1.515], size: [0.05, 17.1, 3.03], r: 1.515, axis: "x", line: "soft" },
  ],
});
