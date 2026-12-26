// iPhone 18 Pro taken apart. The outside is iphone-18-pro.figure.ts, so a correction there reaches this one too.
// After a change: npm run figures
import { defineFigure, type Fact, type Solid } from "../define-figure";
import phone from "./iphone-18-pro.figure";

const MANUAL = "https://support.apple.com/en-us/127390";
const TEARDOWN = "https://www.ifixit.com/News/119329/inside-the-tiny-unfixable-eye-iphone-18-pro-and-pro-max-teardown";
const [W, L, T] = phone.parts[0].size, SCREEN = 1.3, CHAMBER = 0.7, FLOOR = SCREEN + CHAMBER;
const LIFT = { chamber: 26, inside: 52, enclosure: 148 };

// Apple's internal view looks in from the screen, so x is mirrored here. Placed by scaling it to the 71.85 mm width
type Span = [from: number, to: number];
const inside = <Id extends string>(id: Id, x: Span, y: Span, height: number, more?: Partial<Omit<Solid<string, "batteryLength">, "id">>): Solid<Id, "batteryLength"> => ({
  at: [x[0], y[0], FLOOR],
  size: [x[1] - x[0], y[1] - y[0], height],
  r: 1,
  lift: LIFT.inside,
  inside: true,
  top: [{ type: "frame", pad: 1.2, r: 0.6 }],
  ...more,
  id,
});
const barrel = <Id extends string>(id: Id, camera: "camera-1" | "camera-2" | "camera-3"): Solid<Id> => {
  const { at, size } = phone.parts.find((p) => p.id === camera)!;
  return {
    id, at: [at[0] + size[0] / 2 - 7, at[1] + size[1] / 2 - 7, FLOOR + 4.2], size: [14, 14, 1.4], r: 7, line: "strong", lift: LIFT.inside, inside: true,
    top: [{ type: "dot", at: [7, 7], r: 4.6, color: "hole" }, { type: "dot", at: [7, 7], r: 1.8, color: "edge" }],
  };
};
const guess = (value: number, name: string, why: string, source?: Fact["source"]): Fact => ({ value, name, status: "estimated", why, source });

const BUTTONS: Record<string, string> = { action: "Action button", "volume-up": "Volume up", "volume-down": "Volume down" };
// the buttons on the far edge can't be seen from here
const [body, ...outside] = phone.parts.filter((p) => p.at[0] >= 0);

export default defineFigure({
  name: "iPhone 18 Pro, inside",
  label: "iPhone 18 Pro taken apart: display, vapor chamber, battery, logic board and cameras, and the enclosure",
  brief: { view: "exploded", labels: "parts", motion: "live", about: "the three cameras" },
  accent: phone.accent,
  facts: {
    ...phone.facts,
    screen: guess(SCREEN, "Display thickness", "Not published. Chosen to show the seam"),
    chamber: guess(CHAMBER, "Vapor chamber thickness", "Not published. Its outline follows the layout photo in iFixit’s teardown, without the cutouts", TEARDOWN),
    batteryWidth: guess(60.7, "Battery width", `Measured off the internal view in Apple’s repair manual, scaled from the ${W} mm width`, MANUAL),
    batteryLength: guess(67.5, "Battery length", `Measured off the internal view in Apple’s repair manual, scaled from the ${W} mm width`, MANUAL),
  },
  parts: [
    {
      id: "display", name: "Display", at: [0, 0, 0], size: [W, L, SCREEN], r: body.r, line: "strong",
      facts: { x: "width", y: "length", z: "screen" }, top: [{ type: "frame", pad: 2.4, r: 10.6 }],
    },
    {
      id: "chamber", name: "Vapor chamber", at: [5.8, 13.5, SCREEN], size: [60.7, 117.5, CHAMBER], r: 2, lift: LIFT.chamber, inside: true,
      facts: { z: "chamber" },
      top: [{ type: "frame", pad: 2, r: 1 }, ...Array.from({ length: 12 }, (_, i) => ({ type: "line" as const, points: [[6, 8 + i * 9.2], [54.7, 8 + i * 9.2]] as [number, number][], color: "faint" as const }))],
    },

    inside("front-camera", [25, 66], [3.2, 12.5], 3.2, { name: "Front camera" }),
    inside("camera", [4.7, 24.6], [6, 45], 4.2, { name: "Camera" }),
    { ...inside("camera-wide", [24.6, 50], [13.6, 36], 4.2), of: "camera" },
    { ...barrel("barrel-1", "camera-1"), of: "camera" }, { ...barrel("barrel-2", "camera-3"), of: "camera" }, { ...barrel("barrel-3", "camera-2"), of: "camera" },
    inside("board", [5.3, 66.9], [46.5, 62.7], 2.6, { name: "Logic board" }),
    { ...inside("board-middle", [34, 66.9], [37, 46.5], 2.6), of: "board" },
    { ...inside("board-arm", [52.5, 66.9], [14, 37], 2.6), of: "board" },
    inside("battery", [5.8, 55.5], [63.5, 131], 4.6, { name: "Battery", line: "strong", facts: { y: "batteryLength" }, top: [{ type: "frame", pad: 2, r: 0.6 }] }),
    { ...inside("battery-step", [55.5, 66.5], [63.5, 102.5], 4.6, { line: "strong", top: [] }), of: "battery" },
    inside("sim", [56.1, 69.5], [103.3, 123], 2, { name: "SIM assembly" }),
    inside("speaker", [44.6, 66.9], [132, 147.4], 4, { name: "Bottom speaker" }),
    inside("taptic", [10.5, 30.2], [132.7, 142.5], 4, { name: "Taptic Engine" }),
    inside("usb", [26.7, 43.3], [143, 147.4], 3.2, { name: "USB-C connector", r: 0.6, top: [] }),
    inside("microphone", [8, 26.7], [143, 147.4], 1.6, { name: "Main microphone", r: 0.6, top: [] }),

    {
      ...body, id: "enclosure", name: "Enclosure", at: [0, 0, SCREEN], size: [W, L, T - SCREEN], facts: { x: "width", y: "length" }, lift: LIFT.enclosure,
      side: body.side?.map((m) => (m.type === "line" ? { ...m, points: m.points.map(([a, b]): [number, number] => [a, Math.min(b, T - SCREEN)]) } : m)),
    },
    ...outside.map((p) => {
      const name = BUTTONS[p.id];
      return { ...p, lift: LIFT.enclosure, name, ...(name ? { press: 0.4, of: undefined, label: false as const } : { of: "enclosure" as const }) };
    }),
  ],
  dims: [],
});
