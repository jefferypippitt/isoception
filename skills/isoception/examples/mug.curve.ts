// An example, made up: a mug of tea, for what is hollow, what goes through something, and words and sizes beside it.
// 0, 0, 0 is the middle of its foot: x to the right, y up, z towards you.
import { defineCurve, ellipse, isometric, lathe, type P2, place, smooth, soften, tube } from "../templates/curve";

const R = 41, H = 95, WALL = 3.6, FULL = 80;

// half of it, cut through: [how far from the middle, how far up]. Up the outside, over the lip, and down the inside
const half: P2[] = [...soften<P2>([[0, 0], [R, 0], [R, H]], 5), [R - WALL, H], ...soften<P2>([[R - WALL, H], [R - WALL, 4], [0, 4]], 5)];
// both of its ends stop inside the wall, so they are flush with it
const handle = smooth([[R - 2, 76, 0], [R + 20, 78, 0], [R + 28, 55, 0], [R + 20, 28, 0], [R - 2, 22, 0]]);

export default defineCurve({
  name: "Example Mug",
  accent: ["#c2410c", "#fb923c"],
  colors: { tea: ["#a4673a", "#7a4a28"] },
  facts: {
    height: { value: H, name: "Height", status: "given" },
    across: { value: 2 * R, name: "Diameter", status: "estimated", why: "By eye, from a photo" },
  },
  view: isometric,
  parts: [
    { name: "Cup", solids: [{ type: "skin", rings: lathe(half), fill: "front", line: "edge", facts: { x: "across", y: "height" } }] },
    { name: "Tea", solids: [{ type: "patch", points: place(ellipse(R - WALL, R - WALL, 72), FULL, "y"), fill: "tea", line: "edge" }] },
    { name: "Handle", solids: [{ type: "skin", rings: tube(handle, 5.5), fill: "soft", line: "accent" }] },
    // it goes through the tea, and is cut off there by itself
    { name: "Spoon", solids: [{ type: "skin", rings: tube([[-10, 20, 0], [-38, 130, -12]], 2.2, { round: true }), fill: "side", line: "edge" }] },
  ],
  labels: [
    { say: "Tea", at: [0, FULL, 0], side: "left" },
    { say: "Handle", at: [R + 28, 55, 0] },
    { fact: "height", from: [-R * 0.707, 0, R * 0.707], to: [-R * 0.707, H, R * 0.707] },
    { fact: "across", from: [-R, 0, 0], to: [R, 0, 0] },
  ],
});
