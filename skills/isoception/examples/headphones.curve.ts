// An example, made up: headphones, for a shape that changes along a line, soft shells, a pair of the same thing, and a mark laid on a curved side.
// 0, 0, 0 is between the two ears: x to the right, y up, z towards you.
import { defineCurve, ellipse, loft, mirror, move, type P2, type P3, place, rounded, smooth, sweep } from "../templates/curve";

const W = 184, H = 80, DEEP = 66, INNER = 68;

const arc = Array.from({ length: 73 }, (_, i): P3 => { const t = (Math.PI * i) / 72; return [-78 * Math.cos(t), 20 + 92 * Math.sin(t), 0]; });
// one outline, again and again: [how far out, how far in from it]
const steps = (w: number, h: number, list: P2[]) => loft(list.map(([out, by]) => ({ shape: rounded(w - 2 * by, h - 2 * by, w / 2 - by, 2.1), out })), "x");
const cup = move(steps(DEEP, H, [[0, 3], [2, 1], [5, 0], [17, 0], [21, 2], [24, 6]]), [INNER, -10, 0]);
// the last two go back into it: that is the hollow for the ear
const pad = move(steps(62, 76, [[0, 0], [-4, -2], [-12, -2], [-16, 2], [-16.1, 14], [-6, 16]]), [INNER, -10, 0]);
const fork = sweep(smooth<P3>([[79, 22, 0], [82, 34, 0], [80, 45, 0]]), rounded(9, 5, 2), { up: [0, 0, 1] });
const touch = place(ellipse(16), INNER + 40, "x", [0, -10, 0]);

const side = (name: string, left: boolean) => {
  const on = <T extends P3 | P3[] | P3[][]>(points: T) => (left ? mirror(points) : points);
  return {
    name,
    solids: [
      { type: "skin" as const, rings: on(cup), fill: "top", line: "edge", facts: { y: "height", z: "deep" } } as const,
      { type: "skin" as const, rings: on(pad), fill: "side", line: "edge" } as const,
      { type: "skin" as const, rings: on(fork), fill: "side", line: "edge" } as const,
      // from outside, laid on the shell under it. It isn't there when that side is turned away
      { type: "patch" as const, points: on(touch), onto: on([-1, 0, 0] as P3), faces: on([1, 0, 0] as P3), fill: "soft", line: "accent" } as const,
    ],
  };
};

export default defineCurve({
  name: "Example Headphones",
  accent: ["#7c3aed", "#a78bfa"],
  facts: {
    width: { value: W, name: "Width", status: "given" },
    height: { value: H, name: "Cup height", status: "given" },
    deep: { value: DEEP, name: "Cup width", status: "estimated", why: "By eye, from a photo" },
  },
  view: { yaw: 38, pitch: 14 },
  parts: [
    { name: "Headband", solids: [{ type: "skin", rings: sweep(arc, (t) => rounded(8, 14 + 14 * Math.sin(Math.PI * t), 3.5), { up: [0, 0, 1] }), fill: "front", line: "edge" }] },
    side("Right cup", false),
    side("Left cup", true),
  ],
});
