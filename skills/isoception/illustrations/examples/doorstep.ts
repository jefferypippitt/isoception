// One order, all the way. Press buy, and its slip runs along to the shelf, where the mug comes out. The mug drops into a box, the box shuts,
// the slip becomes its label, and a van takes it to the door with the same number. You are close to it all the time, and see the whole way at the end.
import { arc, C, clamp, defineIllustration, lerp, mix, ramp, rounded, through, times, type Point } from "../templates/illustration";

const NUMBER = "12"; // on the slip, on the box and on the door
const HIGH = 52, LOW = 22, ROAD = 3; // the first belt, which is as high as a box on the second, and the second, which is as high as the van and the step
const END = 212, LANE = 236, STOP = 112; // where the first belt ends, the middle of the second, and where that one ends
const BOX = 22, FLAP = 22, SHELF = 100, SLIP = 62; // half a box, its lids, and where the mug and the slip meet
const BED = 142, DOOR = 238, STEP = 180; // the box on the van, in front of the door, and on the step
const PRESS = 0.7;
const WIDE = 480, TALL = 490;

export default defineIllustration({
  section: { title: "From click to doorstep", description: "Every order is picked, packed and delivered, and you can follow it all the way." },
  says: {
    "from click": "a pointer presses BUY",
    "to doorstep": "the box lies on the step, and the door opens",
    "every order": "the one slip with its number: it is on the box, and on the door",
    "picked": "the mug comes out of the shelf, and its place stays empty",
    "packed": "it drops into a box, which shuts",
    "delivered": "a van takes it to the door",
    "and you can follow it all the way": "the picture goes along with it, and a line stays behind from the button to the door",
  },
  layout: "along a track",
  view: "iso", width: WIDE, height: TALL, origin: [186, 158], loop: 12, still: 11.6, motion: "scroll", scroll: [0, 12],
  moments: { click: 0.7, slip: 1.5, picked: 2.5, drop: 4.15, shutting: 4.8, label: 5.5, riding: 6.5, van: 8, unloading: 9.4, there: 11.6 },
  draw(t, { at, shape, line, solid, box, text, keep, fade, group, facing, camera }) {
    const ride = 136 * ramp(t, 2.65, 4.05), out = ramp(t, 1.95, 2.7), fall = clamp((t - 3.98) / 0.3) ** 2;
    const mug: [number, number, number] = [SHELF + ride, lerp(-43, 0, out), lerp(HIGH, LOW + 2, fall)];
    const onto = ramp(t, 5.15, 5.75), slip = lerp(Math.min(lerp(-24, SLIP, ramp(t, 0.95, 2)) + ride, END - 14), LANE, onto);
    const shut = (from: number) => lerp(218, 0, ramp(t, from, from + 0.6));
    const van = (DOOR - BED) * ramp(t, 7.15, 8.9) + 62 * ramp(t, 9.7, 11.1), y = lerp(0, BED, ramp(t, 5.7, 7.1)) + (DOOR - BED) * ramp(t, 7.15, 8.9), x = lerp(LANE, STEP, ramp(t, 9, 9.75)), open = ramp(t, 10, 10.9);
    let art = "";

    // the shelf, with a place for everything
    art += keep("shelf", () => {
      const X = 37, W = 42, D = 20, Y = -32, TOP = HIGH + 77, w = W - 4, h = 33, corner = (n: number) => [X + 4 + (n % 3) * W, HIGH + 1 + Math.floor(n / 3) * 37];
      // what nobody has asked for yet. The middle of the bottom is where the mug is
      const thin = { width: 0.8 }, things = [
        (a: number, b: number, c: number) => [[-11, 22], [-3, 18], [4, 21]].map(([d, e]) => box([a + d, b - 8, c], [7, 15, e], thin)).join(""),
        () => "",
        (a: number, b: number, c: number) => solid(arc(a, b, 9, c), [0, 0, 9], thin) + solid(arc(a, b, 4, c + 9), [0, 0, 9], thin),
        (a: number, b: number, c: number) => box([a - 11, b - 9, c], [22, 18, 11], thin) + box([a - 8, b - 7, c + 11], [16, 14, 7], thin),
        (a: number, b: number, c: number) => line([[[a, b, c + 9], [a, b, c + 25]], [[a, b, c + 14], [a + 6, b, c + 21]], [[a, b, c + 12], [a - 6, b, c + 19]]], { width: 0.9 }) + solid(arc(a, b, 7, c), [0, 0, 10], thin),
        (a: number, b: number, c: number) => solid(arc(a, b, 10, c), [0, 0, 20], thin),
      ];
      // from the back: each place hides what sticks out of the one before, and the front hides the rest
      const places = things.map((thing, n) => {
        const [a, b] = corner(n), p = (u: number, v: number): Point => [a + u, Y, b + v];
        return shape([p(0, 0), p(w, 0), p(w, h), p(0, h)], { fill: C.front, stroke: "none" }) + shape([p(0, 0), p(D, D), p(D, h), p(0, h)], { fill: C.side, stroke: "none" }) + shape([p(0, 0), p(w, 0), p(w, D), p(D, D)], { stroke: "none" })
          + line([[p(0, 0), p(D, D), p(w, D)], [p(D, D), p(D, h)]], { stroke: C.line }) + thing(a + 14, Y - 11, b);
      }).join("");
      const holes = things.map((_, n): Point[] => { const [a, b] = corner(n); return [[a, Y, b], [a + w, Y, b], [a + w, Y, b + h], [a, Y, b + h]]; }), E = X + 3 * W + 4;
      return places + shape([[[X, Y, 0], [E, Y, 0], [E, Y, TOP], [X, Y, TOP]], ...holes], { fill: C.front }) + shape([[E, Y, 0], [E, -74, 0], [E, -74, TOP], [E, Y, TOP]], { fill: C.side }) + shape([[X, Y, TOP], [E, Y, TOP], [E, -74, TOP], [X, -74, TOP]]);
    });

    /** The mug, which is what was ordered. */
    const cup = ([a, b, c]: [number, number, number]) => {
      const ring = (q: number): Point[] => times(18, (i): Point => [a - 10 + q * Math.cos((i / 18) * 2 * Math.PI), b, c + 10 + q * Math.sin((i / 18) * 2 * Math.PI)]);
      return shape([ring(7), ring(3.6)], { fill: C.accentFront, stroke: C.accent, width: 0.8 }) + solid(arc(a, b, 10, c), [0, 0, 20], { stroke: C.accent, tones: [C.accentTop, C.accentFront, C.accentSide] }) + shape(arc(a, b, 7.6, c + 20), { fill: C.accentSide, stroke: C.accent, width: 0.7 });
    };
    if (mug[1] < -26) art += cup(mug);

    // the first belt, and the line that stays behind
    art += keep("first", () => solid(rounded(-118, -24, END + 118, 48, 4), [0, 0, HIGH]) + text("picked", [66, 24, 17], { on: "front", size: 19, color: C.ink }));
    const went = Math.min(END - 2, Math.max(slip, 0));
    if (t > 0.95) art += shape([[0, -2.5, HIGH], [went, -2.5, HIGH], [went, 2.5, HIGH], [0, 2.5, HIGH]], { fill: C.accent, stroke: "none" });
    /** The slip: paper first, and then a label. */
    const paper = (a: number, b: number, c: number) => solid(rounded(a - 13, b - 10, 26, 20, 2, c), [0, 0, 0.8], { near: C.accentTop, stroke: C.accent, width: 0.8 }) + text(NUMBER, [a, b + 5, c + 0.8], { size: 11, align: "middle", color: C.ink });
    if (t > 0.9 && !onto) art += paper(slip, 0, HIGH);
    if (mug[1] >= -26 && mug[0] < 203) art += cup(mug);

    // where it is ordered
    const down = 5 * (ramp(t, PRESS - 0.15, PRESS) - ramp(t, PRESS + 0.1, PRESS + 0.35)), top = HIGH + 10;
    art += keep("order", () => solid(rounded(-108, -38, 104, 76, 9, HIGH), [0, 0, top - HIGH]) + text("mug", [-95, -11, top], { size: 19, color: C.ink }));
    art += solid(rounded(-95, 1, 78, 28, 8, top), [0, 0, 8 - down], { stroke: C.edge, tones: [C.accent, C.accentFront, C.accentSide] }) + text("buy", [-56, 21, top + 8 - down], { size: 16, align: "middle", color: C.page });
    const hover = 20 * (1 - ramp(t, 0.2, PRESS)) + 30 * ramp(t, PRESS + 0.2, 1.5), hand = facing([-36, 16, top + 8 - down + hover], 1.5);
    art += group(1 - ramp(t, 1, 1.5), hand.shape([[0, 0], [0, 17], [4, 13.4], [6.7, 19.4], [9.6, 18.1], [7, 12.3], [12.4, 12.3]], { fill: C.ink, stroke: C.page, width: 1.1 }));

    // the house, and its step
    art += keep("house", () => solid([[104, 272, 0], [104, 272, 76], [104, 216, 118], [104, 160, 76], [104, 160, 0]], [46, 0, 0]) + solid(rounded(150, 164, 54, 106, 3), [0, 0, LOW])
      + text("delivered", [204, 232, 6], { on: "side", size: 11, color: C.ink }) + shape([[150, 230, 54], [150, 256, 54], [150, 256, 78], [150, 230, 78]], { width: 0.8 }) + line([[[150, 243, 54], [150, 243, 78]], [[150, 230, 66], [150, 256, 66]]], { width: 0.7 }) + text(NUMBER, [150, 194, 84], { on: "side", size: 12, align: "middle", color: C.ink }));
    const [wide, tall, hinge] = [36, 56, 176], turn = -open * 1.9, leaf = (a: number, v: number): Point => [150 - a * Math.sin(turn), hinge + a * Math.cos(turn), LOW + v];
    art += shape([[150, hinge, LOW], [150, hinge + wide, LOW], [150, hinge + wide, LOW + tall], [150, hinge, LOW + tall]], { fill: mix(C.accentTop, C.side, open) });
    art += shape([leaf(0, 0), leaf(wide, 0), leaf(wide, tall), leaf(0, tall)], { fill: open > 0.5 ? C.front : C.top }) + line([leaf(wide - 6, 24), leaf(wide - 6, 31)], { width: 1.6 });

    // the second belt, and the road
    art += fade("y", [0, 1, 330, 425], keep("road", () => solid(rounded(206, STOP + 4, 62, 330, 4), [0, 0, ROAD], { stroke: C.line })));
    art += keep("second", () => solid(rounded(END, -28, 50, STOP + 28, 4), [0, 0, LOW]) + text("packed", [END + 50, 92, 5], { on: "side", size: 14, color: C.ink }));
    const along = (from: number, to: number, z: number) => (to > from ? shape([[LANE - 2.5, from, z], [LANE - 2.5, to, z], [LANE + 2.5, to, z], [LANE + 2.5, from, z]], { fill: C.accent, stroke: "none" }) : "");
    if (t > 5.7) art += along(0, Math.min(y, STOP), LOW) + along(STOP + 6, y, ROAD);
    if (x < LANE - 1) art += shape([[LANE + 2.5, DOOR - 2.5, ROAD], [LANE + 2.5, DOOR + 2.5, ROAD], [206, DOOR + 2.5, ROAD], [206, DOOR - 2.5, ROAD]], { fill: C.accent, stroke: "none" });

    // the van: what the box stands on, then the box, then the cab in front
    const wheel = (b: number) => solid(arc(0, 0, 9).map(([p, q]): Point => [255, b + p, ROAD + 9 + q]), [7, 0, 0], { tones: [C.side, C.side, C.side] }) + line([0, 0.25].map((k) => [-5, 5].map((q): Point => [262, b + q * Math.cos(2 * Math.PI * k - van / 9), ROAD + 9 + q * Math.sin(2 * Math.PI * k - van / 9)])), { width: 0.8 });
    const back = STOP + 5 + van;
    art += solid(rounded(END, back, 48, 54, 2, 11), [0, 0, LOW - 11]) + wheel(back + 14);

    // the box: what is behind the mug, the mug, and what is in front of it
    const wall = (a: Point, b: Point, fill: string) => shape([[a[0], a[1], LOW], [b[0], b[1], LOW], [b[0], b[1], HIGH], [a[0], a[1], HIGH]], { fill });
    const [l, r, n, f] = [x - BOX, x + BOX, y - BOX, y + BOX], far = shut(4.35), nearer = shut(4.6);
    const lid = (side: 1 | -1, turn: number) => { const a = (turn * Math.PI) / 180, h = side > 0 ? n : f, e = h + side * FLAP * Math.cos(a), up = HIGH + FLAP * Math.sin(a); return shape([[l, h, HIGH], [r, h, HIGH], [r, e, up], [l, e, up]], { fill: mix(C.front, C.top, clamp((turn - 40) / 50)) }); };
    if (far > 90) art += lid(1, far);
    if (nearer > 1) art += wall([l, n], [r, n], C.front) + wall([l, n], [l, f], C.side);
    if (mug[0] >= 203 && nearer > 1) art += cup(mug);
    art += wall([l, f], [r, f], C.front) + wall([r, f], [r, n], C.side);
    if (far <= 90) art += lid(1, far);
    art += lid(-1, nearer);
    if (onto) art += paper(slip + x - LANE, y, HIGH);

    art += solid(([[56, 9], [56, 50], [78, 50], [88, 30], [88, 9]] as const).map(([b, z]): Point => [END, back + b, z]), [48, 0, 0])
      + shape([[260, back + 61, 30], [260, back + 61, 45], [260, back + 75, 45], [260, back + 82, 30]], { fill: C.side, width: 0.8 }) + wheel(back + 72);

    // the one who looks: close by, along with it, and then far enough away for all of it
    const keyed = (k: [number, number][]) => through(k, t), [fx, fy] = at([keyed([[0, -40], [0.9, -30], [2.2, 85], [2.9, 110], [4.1, 215], [5.8, LANE], [8.9, LANE], [9.8, STEP], [12, STEP]]), keyed([[0, 10], [5.7, 0], [7.1, BED], [8.9, DOOR], [12, DOOR]]), 50]);
    const all = ramp(t, 9.6, 11.3), zoom = lerp(lerp(2.15, 1.75, ramp(t, 0.9, 2.4)), 1, all), [cx, cy] = [lerp(fx, WIDE / 2, all), lerp(fy, TALL / 2, all)];
    // it dissolves towards the edges of the picture while you are close
    return camera([cx, cy], zoom).see(art, lerp(46, 6, all));
  },
});
