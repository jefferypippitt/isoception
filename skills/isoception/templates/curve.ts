// Shapes for a device with curves, seen from any angle, from the isoception skill. scripts/curve.ts draws what is made here.
// Millimetres: x to the right, y up, z out of the front. Pick the middle of the device as 0, 0, 0.

export type Fact = { value: number; name: string } & (
  | { status: "official" | "reported"; source: `https://${string}` | `http://${string}`; why?: string }
  | { status: "given"; source?: `https://${string}`; why?: string }
  | { status: "estimated"; why: string; source?: `https://${string}` }
);
export type P2 = [number, number];
export type P3 = [number, number, number];
export type Axis = "x" | "y" | "z";
/** One of the figure's colors, or one you add under `colors`. */
type Color = "ink" | "muted" | "edge" | "line" | "faint" | "accent" | "soft" | "page" | "top" | "front" | "side" | "hole" | "dark" | (string & {});

/** One place along a strip: where it is, which way is out, half its width, how far its outside is from the line, and how thick it is. */
export type Row = { at: P2; out: P2; half: number; outer: number; thick: number };
export type Solid = { line?: Color } & (
  /** Any solid at all, as outlines one after another: from lathe(), sweep(), tube() or loft(). It may have hollows. `fill` is one color, or three: what faces up, what faces you, and what faces sideways. */
  | { type: "skin"; fill?: Color | [top: Color, front: Color, side: Color]; rings: P3[][]; /** The last outline joins the first: a ring, a handle that goes all the way round. */ loop?: boolean; /** Where it turns more than this, in degrees, there is an edge: 24. */ crease?: number; facts?: Sizes }
  /** A solid with no hollows, from the points on it: a case, a knob, a button. */
  | { type: "hull"; fill?: Color; points: P3[]; facts?: Sizes }
  /** A flat shape, or a line when `open`: a screen, a hole, a seam. With `faces`, it is left out when that side is turned away. With `onto`, it is moved that way until it lies on something, and follows its curves: on the solids before it in its part, or on any if there are none. */
  | { type: "patch"; fill?: Color; points: P3[]; open?: boolean; faces?: P3; onto?: P3 }
  /** A strap, from strip(). `fill` is its outside. */
  | { type: "strip"; fill?: Color; axis: Axis; rows: Row[]; domed?: number; inside?: Color; rim?: Color }
);
/** Which fact its size along each axis has to agree with. */
type Sizes = { [axis in Axis]?: string };
/** Words beside the drawing: the name of what is at a place, or a size between two. A size stands just outside the drawing, on the side you say, or `off` moves its line away from what it measures, in mm. */
export type Label = { at: P3; say: string; side?: "left" | "right" } | { fact: string; from: P3; to: P3; off?: P3; side?: "left" | "right" | "above" | "below" };
/** What becomes a component of its own. `press` is how far it goes in under the pointer, in mm along each axis. */
export type Part = { name: string; solids: Solid[]; press?: P3 };
export type Curve = {
  name: string;
  accent?: [light: string, dark: string];
  /** Colors of your own, or other shades of the usual ones: [light, dark]. */
  colors?: Record<string, [light: string, dark: string]>;
  facts: Record<string, Fact>;
  /** Where it is seen from. `yaw` turns the camera to the right, `pitch` lifts it, in degrees. `far` is how far away it is, in mm: less is more perspective, and "flat" is none. Left out, it suits the size of the thing. */
  view: { yaw: number; pitch: number; far?: number | "flat" };
  /** In any order: what is in front is worked out. Only where two things touch, the later one is on top. */
  parts: Part[];
  labels?: Label[];
  /** What the sizes are written in: mm. */
  unit?: "mm" | "in";
};
export const defineCurve = (curve: Curve) => curve;
/** The angle of the other figures, with no perspective. */
export const isometric = { yaw: 45, pitch: 35.264, far: "flat" } as const;

// — flat shapes: [to the right, up], as you see them when that side faces you —

const turn = (n: number, at: (a: number) => P2) => Array.from({ length: n }, (_, i) => at((2 * Math.PI * i) / n));
export const ellipse = (a: number, b = a, n = 48): P2[] => turn(n, (t) => [a * Math.cos(t), b * Math.sin(t)]);
/** A rounded rectangle about its middle. `bend` 2 is a plain round corner, and about 2.6 the softer one that phones and watches have. */
export function rounded(w: number, h: number, r: number, bend = 2, n = 16): P2[] {
  const most = Math.min(r, w / 2, h / 2), curve = (v: number) => Math.abs(v) ** (2 / bend);
  const quarter = Array.from({ length: n + 1 }, (_, i): P2 => { const t = (Math.PI * i) / n / 2; return [w / 2 - most + most * curve(Math.cos(t)), h / 2 - most + most * curve(Math.sin(t))]; });
  const back = [...quarter].reverse();
  return [...quarter, ...back.map(([x, y]): P2 => [-x, y]), ...quarter.map(([x, y]): P2 => [-x, -y]), ...back.map(([x, y]): P2 => [x, -y])];
}
/** A smooth line through points, flat or in space. */
export function smooth<P extends P2 | P3>(points: P[], steps = 12): P[] {
  const out: P[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps, on = (j: number) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push(b.map((_, j) => on(j)) as P);
    }
  }
  return [...out, points[points.length - 1]];
}
/** Rounds the corners of a line, `r` mm before and after each: for a profile with soft edges. */
export const soften = <P extends P2 | P3>(points: P[], r: number, steps = 8): P[] => points.flatMap((p, i): P[] => {
  const [a, b] = [points[i - 1], points[i + 1]]; if (!a || !b) return [p];
  const off = (q: P2 | P3) => { const far = Math.hypot(...q.map((n, k) => n - p[k])), t = Math.min(r, far * 0.499) / (far || 1); return p.map((n, k) => n + (q[k] - n) * t); }, [from, to] = [off(a), off(b)];
  return Array.from({ length: steps + 1 }, (_, k) => { const t = k / steps; return p.map((n, j) => from[j] * (1 - t) ** 2 + 2 * n * t * (1 - t) + to[j] * t * t) as P; });
});
/** The same outline, in by so much all round. It goes round to the left, as the ones above do. */
export const inset = (outline: P2[], by: number): P2[] => outline.map(([x, y], i) => {
  const n = outline.length; let [a, b] = [i, i];
  // past any points that lie on each other
  do a = (a + n - 1) % n; while (a !== i && Math.hypot(outline[a][0] - x, outline[a][1] - y) < 1e-6);
  do b = (b + 1) % n; while (b !== i && Math.hypot(outline[b][0] - x, outline[b][1] - y) < 1e-6);
  const [dx, dy] = [outline[b][0] - outline[a][0], outline[b][1] - outline[a][1]], size = Math.hypot(dx, dy) || 1;
  return [x - (dy / size) * by, y + (dx / size) * by];
});

// — into space —

/** Puts a flat shape on the side that faces along an axis, so far out from `at`. */
export const place = (shape: P2[], out = 0, axis: Axis = "z", [x, y, z]: P3 = [0, 0, 0]): P3[] =>
  shape.map(([a, b]) => (axis === "z" ? [x + a, y + b, z + out] : axis === "x" ? [x + out, y + b, z - a] : [x + a, y + out, z - b]));
/** The points of a solid with round edges: one outline, repeated at each `[how far out, how far in from the outline]`. */
export const shell = (outline: P2[], edge: P2[], axis: Axis = "z", at: P3 = [0, 0, 0]): P3[] => edge.flatMap(([out, by]) => place(by ? inset(outline, by) : outline, out, axis, at));
/** Fine lines round a knob, from so far out to so far out. Only the ones on this side are drawn. */
export const ridges = (n: number, r: number, [from, to]: P2, axis: Axis, at: P3, line: Color): Solid[] => ellipse(r, r, n).map((p) => ({
  type: "patch", open: true, line, points: [...place([p], from, axis, at), ...place([p], to, axis, at)], faces: place([[p[0] / r, p[1] / r]], 0, axis)[0],
}));

// — any solid: outlines one after another, for a skin —

/** Turned on a lathe: a bottle, a cup, a lens, a wheel. The profile is [how far from the middle, how far along], from one end to the other. For a hollow one, go up the outside and back down the inside. */
export const lathe = (profile: P2[], axis: Axis = "y", at: P3 = [0, 0, 0], n = 72): P3[][] => profile.map(([r, along]) => place(ellipse(Math.max(0, r), Math.max(0, r), n), along, axis, at));
/** From one flat shape to the next: a mouse, a grip, a bottle that starts square and ends round. Each is `out` along the axis, and `at` moves it. */
export function loft(shapes: { shape: P2[]; out: number; at?: P3 }[], axis: Axis = "z"): P3[][] {
  const same = shapes.every((s) => s.shape.length === shapes[0].shape.length), n = 96;
  // shapes of different kinds get as many points as each other, from the right and round to the left
  const even = (shape: P2[]): P2[] => {
    const i = shape.reduce((best, [x, y], k) => (x - Math.abs(y) * 1e-3 > shape[best][0] - Math.abs(shape[best][1]) * 1e-3 ? k : best), 0), round = [...shape.slice(i), ...shape.slice(0, i + 1)], far = [0];
    for (let k = 1; k < round.length; k++) far.push(far[k - 1] + Math.hypot(round[k][0] - round[k - 1][0], round[k][1] - round[k - 1][1]));
    return Array.from({ length: n }, (_, j) => { const s = (far[far.length - 1] * j) / n, k = Math.max(1, far.findIndex((f) => f >= s)), t = (s - far[k - 1]) / (far[k] - far[k - 1] || 1); return [round[k - 1][0] + (round[k][0] - round[k - 1][0]) * t, round[k - 1][1] + (round[k][1] - round[k - 1][1]) * t]; });
  };
  return shapes.map(({ shape, out, at }) => place(same ? shape : even(shape), out, axis, at));
}
const minus = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: P3): P3 => { const s = Math.hypot(...a) || 1; return [a[0] / s, a[1] / s, a[2] / s]; };
/** A flat shape along a line in space: a headband, a handle, the arm of a pair of glasses. The shape may change on the way, from 0 to 1. `up` is which way its top stays. */
export function sweep(path: P3[], shape: P2[] | ((t: number) => P2[]), { up, loop = false }: { up?: P3; loop?: boolean } = {}): P3[][] {
  const n = path.length; let side: P3 | undefined;
  return path.map((p, i) => {
    const way = unit(minus(path[i < n - 1 ? i + 1 : loop ? 0 : i], path[i ? i - 1 : loop ? n - 1 : 0]));
    // without `up` it turns as little as it can
    const from: P3 = up ? cross(way, up) : side ?? cross(way, Math.abs(way[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), k = from[0] * way[0] + from[1] * way[1] + from[2] * way[2], s = unit([from[0] - way[0] * k, from[1] - way[1] * k, from[2] - way[2] * k]), over = cross(s, way); side = s;
    return (typeof shape === "function" ? shape(i / Math.max(1, n - 1)) : shape).map(([a, b]): P3 => [p[0] + s[0] * a + over[0] * b, p[1] + s[1] * a + over[1] * b, p[2] + s[2] * a + over[2] * b]);
  });
}
/** A round one: a cable, a leg, a wire. Its ends are flat, or `round`. */
export function tube(path: P3[], r: number | ((t: number) => number), { round = false, loop = false, n = 24 }: { round?: boolean; loop?: boolean; n?: number } = {}): P3[][] {
  const at = (t: number) => (typeof r === "function" ? r(t) : r), rings = sweep(path, (t) => ellipse(at(t), at(t), n), { loop }); if (!round || loop) return rings;
  const cap = (ring: P3[], end: P3, way: P3, size: number) => [0.2, 0.4, 0.6, 0.8, 0.95, 1].map((q) => { const wide = Math.sqrt(1 - q * q); return ring.map((p): P3 => [end[0] + (p[0] - end[0]) * wide + way[0] * size * q, end[1] + (p[1] - end[1]) * wide + way[1] * size * q, end[2] + (p[2] - end[2]) * wide + way[2] * size * q]); }), last = path.length - 1;
  return [...cap(rings[0], path[0], unit(minus(path[0], path[1])), at(0)).reverse(), ...rings, ...cap(rings[last], path[last], unit(minus(path[last], path[last - 1])), at(1))];
}
type Points = P3 | P3[] | P3[][];
const each = <T extends Points>(points: T, to: (p: P3) => P3): T => (typeof points[0] === "number" ? to(points as P3) : (points as P3[]).map((p) => each(p, to))) as T;
/** The same thing somewhere else. All three take a place, a shape or a whole solid. */
export const move = <T extends Points>(points: T, by: P3) => each(points, ([x, y, z]) => [x + by[0], y + by[1], z + by[2]]);
/** Turned about an axis through `about`, in degrees: to the left, when the axis points at you. */
export const spin = <T extends Points>(points: T, axis: Axis, degrees: number, about: P3 = [0, 0, 0]) => {
  const a = (degrees * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)];
  return each(points, (p) => { const [x, y, z] = minus(p, about), q: P3 = axis === "x" ? [x, y * c - z * s, y * s + z * c] : axis === "y" ? [x * c + z * s, y, z * c - x * s] : [x * c - y * s, x * s + y * c, z]; return [q[0] + about[0], q[1] + about[1], q[2] + about[2]]; });
};
/** The other one of a pair. */
export const mirror = <T extends Points>(points: T, axis: Axis = "x") => each(points, ([x, y, z]) => (axis === "x" ? [-x, y, z] : axis === "y" ? [x, -y, z] : [x, y, -z]));

// — straps: a strip that follows a line, which you see from its side —

/** A line to follow, from its points. Go round to the right: what is on the left of the line is outside. */
export function along(points: P2[]) {
  const far = [0]; for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = far[far.length - 1], last = points.length - 1, shut = Math.hypot(points[0][0] - points[last][0], points[0][1] - points[last][1]) < 1e-6;
  // which way it goes at each point, between the ones beside it: so that it turns evenly, and a strap has no steps in it
  const ways = points.map((_, i): P2 => { const a = points[i ? i - 1 : shut ? last - 1 : 0], b = points[i < last ? i + 1 : shut ? 1 : last], size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / size, (b[1] - a[1]) / size]; });
  const on = (s: number): { at: P2; out: P2 } => {
    let i = far.findIndex((f) => f >= s); if (i < 1) i = s <= 0 ? 1 : points.length - 1;
    const [a, b, p, q] = [points[i - 1], points[i], ways[i - 1], ways[i]], t = (s - far[i - 1]) / (far[i] - far[i - 1]), x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, size = Math.hypot(x, y) || 1;
    return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out: [-y / size, x / size] };
  };
  /** How far along the first point is that this is true for. */
  const where = (yes: (p: P2) => boolean) => { const i = points.findIndex(yes); return i < 0 ? length : far[i]; };
  return { length, on, where };
}
type Line = ReturnType<typeof along>;
/** From 0 to 1, slow at both ends. */
export const ease = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
/** Multiply half the width by this for an end that is round: the last `r` mm before `end` come in to nothing. For the end it starts at, `r` is below 0. */
export const tip = (s: number, end: number, r: number) => Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - (end - s) / r) ** 2.2));
/** The rows of a strap from one place along the line to another. They lie closer together at the ends, which may be round. */
export const strip = (line: Line, from: number, to: number, { half, thick, outer = () => 0 }: { half: (s: number) => number; thick: (s: number) => number; outer?: (s: number) => number }, n = 100): Row[] =>
  Array.from({ length: n + 1 }, (_, i) => { const s = from + ((to - from) * (1 - Math.cos((Math.PI * i) / n))) / 2; return { ...line.on(s), half: Math.max(0, half(s)), outer: outer(s), thick: thick(s) }; });
/** Puts a flat shape, [across, along], on a strap: a hole, a pin. `out` is how far it is from the line. */
export const onStrip = (line: Line, s: number, out: number, shape: P2[], axis: Axis = "x"): P3[] => shape.map(([across, ahead]) => { const p = line.on(s + ahead); return place([[p.at[0] + p.out[0] * out, p.at[1] + p.out[1] * out]], across, axis)[0]; });
