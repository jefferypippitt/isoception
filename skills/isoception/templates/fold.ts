// Draws a device that folds, from the isoception skill. It needs nothing: fold-figure.ts puts it on a page.
// One half lies still. x runs along the hinge, y away from it and towards you, z up. The other half turns over it.

export type Fact = { value: number; name: string } & (
  | { status: "official" | "reported"; source: `https://${string}` | `http://${string}`; why?: string }
  | { status: "given"; source?: `https://${string}`; why?: string }
  | { status: "estimated"; why: string; source?: `https://${string}` }
);
type P2 = [number, number];
type P3 = [number, number, number];
type Color = "ink" | "muted" | "edge" | "line" | "faint" | "accent" | "soft" | "page" | "top" | "front" | "side" | "hole" | "dark";

/** Something flat on a face, in mm. `color` fills it, or draws its outline with `outline`. `rim` is an outline around a filled one. */
export type Mark = { color?: Color; outline?: boolean; rim?: Color } & (
  | { type: "rect"; at: P2; size: P2; /** one, or the two at the start and the two at the end */ r?: number | P2 }
  | { type: "dot"; at: P2; r: number }
  | { type: "path"; d: string }
);
/** Something that stands out from a half: a camera, a foot, a dial. `at` and `size` are along the face, `from` and `to` are how far out. `bevel` rounds its outer edge. */
export type Raised = { on: "inside" | "outside" | "end"; at: P2; size: P2; r?: number | P2; from?: number; to: number; bevel?: number; tone?: "plain" | "accent" | "dark" | "grey"; line?: Color; top?: Mark[] };

/** One half. `u` counts away from the hinge, `v` along it from the far end to the near one, `w` from the outside to the inside. */
export type Half = {
  /** Where it starts and stops, away from the hinge. */
  from?: number;
  to: number;
  thick: number;
  /** Its corners: at the free edge, and at the hinge. */
  r: number;
  hingeR?: number;
  /** How round the edges of its two big faces are: outside, and inside. Less than `r` and `hingeR`. */
  bevel?: P2;
  /** Where two shells meet: a line all the way round, this far up from the outside. */
  seam?: number;
  /** Cut away under the free edge, so it stands on two legs: from where to where along the edge, how high and how deep, and the corners of the legs. */
  cut?: { from: number; to: number; high: number; deep: number; r: number };
  /** Marks at [u, v]. */
  inside?: Mark[];
  outside?: Mark[];
  /** Marks at [u, w], on the end you can see. */
  end?: Mark[];
  /** Marks at [v, w], on the free edge. */
  edge?: Mark[];
  raised?: Raised[];
};

export type Step = { /** 0 is shut, 180 is flat */ open: number; /** shut only: how far it is rolled over */ turn?: number; /** ms to get there */ move: number; /** ms it stays. 0 runs straight on into the next step */ rest: number };

export type Fold = {
  name: string;
  accent?: [light: string, dark: string];
  facts: Record<string, Fact>;
  /** Along the hinge. */
  length: number;
  still: Half;
  turning: Half;
  /** One screen across both halves. `edge` is the border around it, `r` its corners, `bend` how far the curve reaches from the fold. */
  screen?: { edge: number; r: number; bend: number };
  hinge: {
    /** A stiff lid turns about one point, [y, z] from the corner where the still half's outside meets the hinge. */
    pivot?: P2;
    /** What is left between the halves when shut. */
    gap?: number;
    /** From the maker: where one point of a half, `of` [u, w], is at 0, 10, 20 … 90 degrees. [across from the middle, up] */
    path?: { of: P2; at: P2[] };
    /** The back of the hinge, seen when it is shut: half its width, how far it sticks out, how far in from the ends. */
    spine?: { half: number; reach: number; inset: number };
    /** The hinge as you see it on the border, at each end: half its width, and from where to where from the end. */
    caps?: { half: number; from: number; to: number };
    /** A round hinge, for a lid: its radius, and where along the hinge its pieces are. The ones on the `still` half stand up from it. The ones on the `turning` half are joined to the lid, and turn with it. */
    barrel?: { r: number; still?: P2[]; turning?: P2[] };
  };
  /** How far open it is in the first picture, and with reduced motion. */
  rest: number;
  /** As far as it opens. */
  limit?: number;
  /** The loop, which runs from the last step back into the first. Empty: it only moves with `angle`. */
  steps: Step[];
  /** Which fact each of these has to agree with. */
  measure: { length: string; open?: string; shut: string; thin?: string; thick: string };
};
export const defineFold = (fold: Fold) => fold;

/** What is drawn, before it is React or text. */
export type Shape = { tag: string; attrs: Record<string, string | number>; children?: Shape[] };
const el = (tag: string, attrs: Shape["attrs"], children?: (Shape | false | undefined)[]): Shape => ({ tag, attrs, children: children?.filter((c): c is Shape => !!c) });
const path = (d: string, attrs: Shape["attrs"]) => el("path", { d, ...attrs });

type View = { scale: number; x: number; y: number; width: number; height: number };
const COS = Math.sqrt(3) / 2, LINE = "var(--_edge)";
const n2 = (n: number) => +n.toFixed(2);
const line = (points: P2[], close = "Z") => "M" + points.map(([x, y]) => `${n2(x)} ${n2(y)}`).join("L") + close;
/** Whether something facing this way can be seen. */
const towards = ([y, z]: P2) => y + z > 1e-4;
const back = ([y, z]: P2): P2 => [-y, -z];
const pair = (r: number | P2 = 0): P2 => (typeof r === "number" ? [r, r] : r);

/** A colour between the figure's three, by which way the surface faces. */
function shade([x, y, z]: P3) {
  const [a, b, c] = [x, y, z].map((n) => Math.max(n, 0) ** 2);
  const front = Math.round((100 * b) / (a + b || 1));
  return `color-mix(in srgb,var(--_top) ${Math.round((100 * c) / (a + b + c || 1))}%,color-mix(in srgb,var(--_front) ${front}%,var(--_side)))`;
}

/** A rounded rectangle, with one radius where it starts and one where it ends. */
function rounded([u, v]: P2, [w, d]: P2, radius: number | P2 = 0, steps = 8): P2[] {
  const most = Math.min(w, d) / 2, [start, end] = pair(radius).map((r) => Math.min(r, most));
  const corner = (cu: number, cv: number, r: number, from: number): P2[] =>
    Array.from({ length: r ? steps + 1 : 1 }, (_, i) => {
      const a = ((from + (r ? (90 * i) / steps : 45)) * Math.PI) / 180;
      return [cu + r * Math.cos(a), cv + r * Math.sin(a)];
    });
  return [
    ...corner(u + w - end, v + d - end, end, 0),
    ...corner(u + start, v + d - start, start, 90),
    ...corner(u + start, v + start, start, 180),
    ...corner(u + w - end, v + end, end, 270),
  ];
}

/** A half that is cut away under its free edge, seen from above: a U. */
function legs(h: Half, L: number, steps = 8): P2[] {
  const { from, to, deep, r } = h.cut!, [a, b, c] = [h.from ?? 0, h.to, h.hingeR ?? 0.3];
  // each corner: where it is, how round, and the way it is entered and left
  const corners: [P2, number, P2, P2][] = [
    [[b, L], h.r, [0, 1], [-1, 0]], [[a, L], c, [-1, 0], [0, -1]], [[a, 0], c, [0, -1], [1, 0]], [[b, 0], h.r, [1, 0], [0, 1]],
    [[b, from], r, [0, 1], [-1, 0]], [[b - deep, from], 0, [-1, 0], [0, 1]], [[b - deep, to], 0, [0, 1], [1, 0]], [[b, to], r, [1, 0], [0, 1]],
  ];
  return corners.flatMap(([[u, v], size, i, o]) => Array.from({ length: size ? steps + 1 : 1 }, (_, k): P2 => {
    const t = (Math.PI * k) / steps / 2, [s, q] = size ? [size * (1 - Math.sin(t)), size * (1 - Math.cos(t))] : [0, 0];
    return [u - i[0] * s + o[0] * q, v - i[1] * s + o[1] * q];
  }));
}

/** The way each side of a shape faces, and the shape made smaller all round. */
const facing = (shape: P2[]) => shape.map(([u, v], i): P2 => { const [a, b] = shape[(i + 1) % shape.length], size = Math.hypot(a - u, b - v); return [(b - v) / size, (u - a) / size]; });
function inset(shape: P2[], by: number): P2[] {
  const out = facing(shape);
  return shape.map(([u, v], i) => {
    const [a, b] = [out[(i + shape.length - 1) % shape.length], out[i]], k = by / (1 + a[0] * b[0] + a[1] * b[1]);
    return [u - (a[0] + b[0]) * k, v - (a[1] + b[1]) * k];
  });
}
/** From one height to another with round edges: [how high, how far in], from the bottom up. */
function profile(from: number, to: number, [low, high]: P2, steps = 3): P2[] {
  const arc = (r: number) => Array.from({ length: r ? steps + 1 : 1 }, (_, i): P2 => { const a = (Math.PI * i) / steps / 2; return [r * (1 - Math.sin(a)), r * (1 - Math.cos(a))]; });
  return [...arc(low).reverse().map(([h, i]): P2 => [from + h, i]), ...arc(high).map(([h, i]): P2 => [to - h, i])];
}

function hull(points: P2[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

// — where everything is —

/** Where one half is: any point of it, and the way its u and its w point. */
export type Pose = { at: (u: number, v: number, w: number) => P3; u: P2; w: P2 };
type Move = (p: P3) => P3;
const LYING: Pose = { at: (u, v, w) => [v, u, w], u: [1, 0], w: [0, 1] };

/** Where the point `of` of a half is after `degrees`, from 0 (flat) to 90 (shut), seen from the middle of the hinge. */
function tipAt(f: Fold, degrees: number): { of: P2; at: P2 } {
  const { path: given, gap = 0.3 } = f.hinge;
  if (!given) {
    const a = (degrees * Math.PI) / 180, arm = f.still.to - gap / 2;
    return { of: [f.still.to, f.still.thick], at: [gap / 2 + arm * Math.cos(a), f.still.thick + arm * Math.sin(a)] };
  }
  const { of, at: tip } = given, place = Math.min(Math.max(degrees / 10, 0), 9), i = Math.min(Math.floor(place), 8), t = place - i;
  const between = (axis: 0 | 1) => {
    const [a, b, c, d] = [tip[Math.max(i - 1, 0)][axis], tip[i][axis], tip[i + 1][axis], tip[Math.min(i + 2, 9)][axis]];
    // a smooth curve through the points, so the fold never jerks as it passes one
    const [m, n] = [i === 0 ? c - b : (c - a) / 2, i === 8 ? c - b : (d - b) / 2];
    return (2 * t ** 3 - 3 * t ** 2 + 1) * b + (t ** 3 - 2 * t ** 2 + t) * m + (3 * t ** 2 - 2 * t ** 3) * c + (t ** 3 - t ** 2) * n;
  };
  return { of, at: [between(0), between(1)] };
}

/** The turning half. */
export function turningAt(f: Fold, open: number): Pose {
  if (f.hinge.pivot) {
    const [y0, z0] = f.hinge.pivot, a = (open * Math.PI) / 180, [cos, sin] = [Math.cos(a), Math.sin(a)];
    const spin = ([y, z]: P2): P2 => [y * cos - z * sin, y * sin + z * cos];
    const inner = f.still.thick + (f.hinge.gap ?? 0.3);
    return {
      at: (u, v, w) => { const [y, z] = spin([u - y0, inner + f.turning.thick - w - z0]); return [v, y + y0, z + z0]; },
      u: spin([1, 0]), w: spin([0, -1]),
    };
  }
  const a = ((180 - open) * Math.PI) / 360, [cos, sin] = [Math.cos(a), Math.sin(a)], { of, at: [x] } = tipAt(f, (180 - open) / 2);
  // from the hinge's own middle, where the halves mirror each other, to the half that lies still
  const tip: P2 = [-2 * x * cos + of[0], 2 * x * sin + of[1]];
  const u: P2 = [-Math.cos(2 * a), Math.sin(2 * a)], w: P2 = [Math.sin(2 * a), Math.cos(2 * a)];
  return { at: (pu, v, pw) => [v, tip[0] + (pu - of[0]) * u[0] + (pw - of[1]) * w[0], tip[1] + (pu - of[0]) * u[1] + (pw - of[1]) * w[1]], u, w };
}

/** Shut, how thick it is, and how far it reaches from the back of the hinge to the free edge. */
export function shutSize(f: Fold) {
  const pose = turningAt(f, 0), start = Math.min(f.still.from ?? 0, pose.at(f.turning.from ?? 0, 0, 0)[1]);
  return { thick: pose.at(0, 0, 0)[2], deep: Math.max(f.still.to, pose.at(f.turning.to, 0, 0)[1]) - start + (f.hinge.spine?.reach ?? 0) };
}

/** The shut device rolling over towards you, about its own middle, without sinking into the table. */
function rolled(f: Fold, turn: number): { move: Move; pose: (pose: Pose) => Pose } {
  const a = (turn * Math.PI) / 180, [cos, sin] = [Math.cos(a), Math.sin(a)], { thick, deep } = shutSize(f);
  const [y0, z0] = [f.still.to - deep / 2, thick / 2], lift = (deep / 2) * Math.abs(sin) + z0 * (Math.abs(cos) - 1);
  const spin = ([y, z]: P2): P2 => [y * cos + z * sin, z * cos - y * sin];
  const move: Move = ([x, y, z]) => { const [b, c] = spin([y - y0, z - z0]); return [x, b + y0, c + z0 + lift]; };
  return { move, pose: (pose) => ({ at: (u, v, w) => move(pose.at(u, v, w)), u: spin(pose.u), w: spin(pose.w) }) };
}

// — drawing it —

/** With `rough`, only the corners of each solid: enough to see how much room it takes, and much quicker. */
function painter(f: Fold, { scale, x: ox, y: oy }: View, rough = false) {
  const L = f.length;
  const flat = ([x, y, z]: P3): P2 => [(x - y) * COS * scale + ox, ((x + y) / 2 - z) * scale + oy];

  /** A flat shape made solid, from one height to another. */
  function solid(pose: Pose, shape: P2[], from: number, to: number, { face, wall, edge = LINE }: { face?: string; wall?: string; edge?: string } = {}) {
    const sign = towards(pose.w) ? 1 : -1; // which of its two flat sides you can see
    const low = shape.map(([u, v]) => flat(pose.at(u, v, from))), high = shape.map(([u, v]) => flat(pose.at(u, v, to)));
    if (rough) return path(line([...low, ...high]), {});
    return el("g", {}, [
      ...shape.map(([u, v], i) => {
        const j = (i + 1) % shape.length, [du, dv] = [shape[j][0] - u, shape[j][1] - v], size = Math.hypot(du, dv);
        if (size < 1e-6) return;
        const [nu, nv] = [dv / size, -du / size], normal: P3 = [nv, nu * pose.u[0], nu * pose.u[1]];
        if (normal[0] + normal[1] + normal[2] < 1e-3) return;
        const fill = wall ?? shade(normal);
        return path(line([low[i], low[j], high[j], high[i]]), { fill, stroke: fill, strokeWidth: 0.8 });
      }),
      path(line((sign > 0 ? Math.max(from, to) : Math.min(from, to)) === to ? high : low), { fill: face ?? shade([0, sign * pose.w[0], sign * pose.w[1]]), stroke: edge }),
      path(line(hull([...low, ...high])), { stroke: edge }),
    ]);
  }

  /**
   * A solid with round edges. `rings` are its outline at each height, `out` is the way each side faces, and `axis` is up.
   * One that is cut away has an outline that is not simple: `open` draws it side by side, and leaves out the end where it is joined to another.
   */
  function loft(rings: P3[][], levels: P2[], out: P3[], axis: P3, look: { tint?: string; edge?: string; face?: string; open?: "low" | "high" } = {}) {
    if (rough) return path(line(rings.flat().map(flat)), {});
    const { tint, edge = LINE, face = "var(--_line)", open } = look, n = out.length, sums = (p: P3) => p[0] + p[1] + p[2];
    const paint = (normal: P3) => (tint ? `color-mix(in srgb,${tint} 45%,${shade(normal)})` : shade(normal));
    const normal = (k: number, i: number): P3 | undefined => {
      if (k < 0 || k >= levels.length - 1) return;
      const up = levels[k + 1][0] - levels[k][0], more = levels[k + 1][1] - levels[k][1], size = Math.hypot(up, more) || 1;
      return [0, 1, 2].map((d) => (out[i][d] * up + axis[d] * more) / size) as P3;
    };
    const seen = (k: number, i: number) => { const v = normal(k, (i + n) % n); return !!v && sums(v) > 1e-3; };
    const strips = levels.slice(1).flatMap((_, k) => out.flatMap((_, i) => {
      if (!seen(k, i)) return [];
      const j = (i + 1) % n, [a, b, c, d] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]], fill = paint(normal(k, i)!);
      const ends: [boolean, P3, P3][] = open ? [[!seen(k, i - 1), a, d], [!seen(k, i + 1), b, c], [k === 0 ? open !== "low" : !seen(k - 1, i), a, b], [k === levels.length - 2 ? false : !seen(k + 1, i), d, c]] : [];
      const border = ends.filter(([on]) => on).map(([, p, q]) => line([flat(p), flat(q)], "")).join("");
      return [{ far: sums(a) + sums(b) + sums(c) + sums(d), border, shape: path(line([a, b, c, d].map(flat)), { fill, stroke: fill, strokeWidth: 0.8 }) }];
    }));
    const up = sums(axis) > 1e-4, last = rings[up ? rings.length - 1 : 0];
    return el("g", {}, [
      ...(open ? strips.sort((a, b) => a.far - b.far) : strips).map((s) => s.shape),
      open !== (up ? "high" : "low") && path(line(last.map(flat)), { fill: paint(up ? axis : (axis.map((c) => -c) as P3)), stroke: face }),
      path(open ? strips.map((s) => s.border).join("") : line(hull(rings.flat().map(flat))), { stroke: edge }),
    ]);
  }
  type Basis = { at: (u: number, v: number, w: number) => P3; u: P3; v: P3; w: P3 };
  const basis = (pose: Pose): Basis => ({ at: pose.at, u: [0, ...pose.u], v: [1, 0, 0], w: [0, ...pose.w] });
  /** The right end of a half, as a face to stand something on. */
  const ending = (pose: Pose): Basis => ({ at: (u, w, out) => pose.at(u, L + out, w), u: [0, ...pose.u], v: [0, ...pose.w], w: [1, 0, 0] });
  function round(b: Basis, shape: P2[], from: number, to: number, bevel: P2, look?: Parameters<typeof loft>[4]) {
    const clean = shape.filter(([u, v], i) => { const [a, c] = shape[(i + 1) % shape.length]; return Math.hypot(a - u, c - v) > 1e-6; }), levels = profile(from, to, bevel);
    return loft(levels.map(([w, by]) => inset(clean, by).map(([u, v]) => b.at(u, v, w))), levels, facing(clean).map(([u, v]) => [0, 1, 2].map((d) => u * b.u[d] + v * b.v[d]) as P3), b.w, look);
  }

  /** Marks, drawn flat in mm on a face. Neighbours that look the same are one path. */
  function marks(list: Mark[] | undefined, at: (a: number, b: number) => P3) {
    if (!list?.length || rough) return;
    const [o, p, q] = [flat(at(0, 0)), flat(at(1, 0)), flat(at(0, 1))], runs: { look: string; attrs: Shape["attrs"]; d: string }[] = [];
    for (const m of list) {
      const color = `var(--_${m.color === "dark" ? "eye" : (m.color ?? "edge")})`;
      const rim = m.rim ?? (!m.outline && (m.color === "hole" || m.color === "dark") ? "pit" : undefined);
      const attrs: Shape["attrs"] = { ...(m.outline ? {} : { fill: color }), ...(m.outline || rim ? { stroke: rim ? `var(--_${rim})` : color } : {}) };
      const d = m.type === "path" ? m.d : m.type === "dot" ? `M${n2(m.at[0] - m.r)} ${n2(m.at[1])}a${m.r} ${m.r} 0 1 0 ${n2(2 * m.r)} 0a${m.r} ${m.r} 0 1 0 ${n2(-2 * m.r)} 0Z` : line(rounded(m.at, m.size, m.r, 6));
      const look = JSON.stringify(attrs), last = runs[runs.length - 1];
      if (last?.look === look) last.d += d; else runs.push({ look, attrs, d });
    }
    const matrix = [p[0] - o[0], p[1] - o[1], q[0] - o[0], q[1] - o[1], ...o].map((n) => +n.toFixed(4)).join(" ");
    return el("g", { transform: `matrix(${matrix})` }, runs.map(({ d, attrs }) => path(d, attrs)));
  }

  const TONE = { plain: {}, accent: { face: "var(--_soft)", wall: "color-mix(in srgb,var(--_accent) 30%,var(--_side))", edge: "var(--_accent)" }, dark: { face: "var(--_dark)", wall: "var(--_dark2)" }, grey: { face: "color-mix(in srgb,var(--_edge) 30%,var(--_side))", wall: "color-mix(in srgb,var(--_edge) 40%,var(--_side))" } };
  const TINT = { plain: undefined, accent: "var(--_accent)", dark: "var(--_dark)", grey: "var(--_edge)" };
  const outline = (h: Half) => rounded([h.from ?? 0, 0], [h.to - (h.from ?? 0), L], [h.hingeR ?? 0.3, h.r]);

  /** The half itself: one block, or a deck on two legs. */
  function body(h: Half, pose: Pose) {
    const { bevel = [0, 0], cut } = h, on = basis(pose);
    if (!cut) return [h.bevel ? round(on, outline(h), 0, h.thick, bevel) : solid(pose, outline(h), 0, h.thick)];
    return [
      round(on, legs(h, L), 0, cut.high, [bevel[0], 0], { open: "high" }),
      round(on, outline(h), cut.high, h.thick, [0, bevel[1]], { open: "low" }),
      path(line([cut.from - cut.r, cut.to + cut.r].map((v) => flat(pose.at(h.to, v, cut.high))), ""), { stroke: LINE }),
    ];
  }
  function seam(h: Half, pose: Pose) {
    if (h.seam === undefined) return;
    const shape = outline(h), out = facing(shape), at = (i: number) => flat(pose.at(...shape[i % shape.length], h.seam!));
    // a corner with no radius has sides of no length, and those face nowhere
    return path(shape.map((_, i) => (out[i][1] + out[i][0] * (pose.u[0] + pose.u[1]) > 1e-3 ? line([at(i), at(i + 1)], "") : "")).join(""), { stroke: "var(--_line)" });
  }

  function half(h: Half, pose: Pose, part: string) {
    const inside = towards(pose.w);
    const raised = (on: Raised["on"]) => (h.raised ?? []).filter((r) => r.on === on).flatMap((r) => {
      const w = (n: number) => (on === "inside" ? h.thick + n : -n), tone = TONE[r.tone ?? "plain"];
      if (on === "end") return [round(ending(pose), rounded(r.at, r.size, r.r), r.from ?? 0, r.to, [0, r.bevel ?? 0], { tint: TINT[r.tone ?? "plain"], face: "var(--_edge)" })];
      return [
        solid(pose, rounded(r.at, r.size, r.r), w(r.from ?? 0), w(r.to), r.line ? { ...tone, edge: `var(--_${r.line})` } : tone),
        inside === (on === "inside") && marks(r.top, (u, v) => pose.at(r.at[0] + u, r.at[1] + v, w(r.to))),
      ];
    });
    const screen: Mark[] = f.screen ? [{ type: "rect", at: [0, f.screen.edge], size: [h.to - f.screen.edge, L - 2 * f.screen.edge], r: [0, f.screen.r], color: "page", rim: "edge" }] : [];
    return el("g", { "data-part": part }, [
      ...raised(inside ? "outside" : "inside"),
      ...body(h, pose),
      seam(h, pose),
      marks(h.end, (u, w) => pose.at(u, L, w)),
      towards(pose.u) && marks(h.edge, (v, w) => pose.at(h.to, v, w)),
      inside ? marks([...screen, ...(h.inside ?? [])], (u, v) => pose.at(u, v, h.thick)) : marks(h.outside, (u, v) => pose.at(u, v, 0)),
      ...raised("end"),
      ...raised(inside ? "inside" : "outside"),
    ]);
  }

  /** The screen where it bends from one half to the other, with a hinge on the border at each end. */
  function bend(pose: Pose, open: number) {
    const { edge, bend: size } = f.screen!, T = f.still.thick, N = 16, caps = f.hinge.caps;
    const [a, b] = [pose.at(size, 0, T), LYING.at(size, 0, T)], reach = size * 0.75;
    const c: P2 = [a[1] - pose.u[0] * reach, a[2] - pose.u[1] * reach], d: P2 = [b[1] - reach, b[2]];
    const curve = Array.from({ length: N + 1 }, (_, i): P2 => {
      const t = i / N, s = 1 - t, mix = (k: 0 | 1) => s ** 3 * a[k + 1] + 3 * s * s * t * c[k] + 3 * s * t * t * d[k] + t ** 3 * b[k + 1];
      return [mix(0), mix(1)];
    });
    const along = (v: number, points = curve) => points.map(([y, z]) => flat([v, y, z]));
    const quad = (i: number, from: number, to: number) => line([...along(from, curve.slice(i, i + 2)), ...along(to, curve.slice(i, i + 2)).reverse()]);
    const under = curve.filter((_, i) => caps && Math.abs(i / (N / 2) - 1) * size <= caps.half + 0.1);
    return el("g", { "data-part": "fold" }, [
      path(line([...along(L), flat(LYING.at(0, L, T)), flat(pose.at(0, L, T))]), { fill: "color-mix(in srgb,var(--_accent) 45%,var(--_top))", stroke: LINE }),
      ...curve.slice(1).map(([y, z], i) => {
        const [py, pz] = curve[i], far = Math.hypot(y - py, z - pz) || 1, fill = shade([0, (pz - z) / far, (y - py) / far]);
        return path(quad(i, 0, L), { fill, stroke: fill, strokeWidth: 0.8 });
      }),
      // flat, the screen is one plain sheet. It only darkens as it bends
      path(line([...along(edge), ...along(L - edge).reverse()]), { fill: "var(--_page)", stroke: "var(--_page)", strokeWidth: 1.6 }),
      ...(open < 180 ? curve.slice(1).map((_, i) => {
        const fill = `color-mix(in srgb,var(--_side) ${Math.round(75 * Math.sin((Math.PI * (i + 0.5)) / N) * Math.min((180 - open) / 90, 1))}%,var(--_page))`;
        return path(quad(i, edge, L - edge), { fill, stroke: fill, strokeWidth: 0.8 });
      }) : []),
      ...[0, edge, L - edge, L].map((v) => path(line(along(v), ""), { stroke: LINE })),
      ...(caps ? [[caps.from, caps.to], [L - caps.to, L - caps.from]].map(([from, to]) => path(line([...along(from, under), ...along(to, under).reverse()]), { fill: "var(--_accent)", stroke: "var(--_accent)" })) : []),
    ]);
  }

  /** A round hinge, piece by piece from the far end. Each is one solid shape: a round bar, with a foot on the base or an arm to the lid. */
  function barrel(lower: Pose, upper: Pose) {
    const { barrel: bar, pivot, gap = 0.3 } = f.hinge;
    if (!bar || !pivot) return;
    const { still, turning } = f, ring = Array.from({ length: 32 }, (_, i): P2 => [Math.cos((i * Math.PI) / 16), Math.sin((i * Math.PI) / 16)]);
    // the arms meet the lid below its round edge, and never reach into it. The two outer ends are as round as the base
    const start = turning.from ?? 0, high = turning.thick - (turning.bevel?.[1] ?? 0), soft = still.bevel?.[1] ?? 0, arm = Math.min(bar.r, turning.thick * 0.6);
    const pieces = [
      ...(bar.still ?? []).map((span) => ({ span, lid: false, joint: [[pivot[0] - bar.r, still.thick], [pivot[0] + bar.r, still.thick]].map(([u, w]) => lower.at(u, 0, w)) })),
      ...(bar.turning ?? []).map((span) => ({ span, lid: true, joint: [high, turning.thick - arm].map((w) => upper.at(start, 0, w)) })),
    ].sort((a, b) => a.span[0] - b.span[0]);
    const lid = still.thick + gap + turning.thick - pivot[1], [, y0, z0] = upper.at(pivot[0], 0, lid);
    const tint = (normal: P3) => `color-mix(in srgb,var(--_accent) 45%,${shade(normal)})`;
    return el("g", { "data-part": "hinge" }, pieces.flatMap(({ span: [from, to], lid: arms, joint }) => {
      const cap = Math.min(0.7, 0.94 - soft / bar.r), disc = (v: number) => path(line(ring.map(([c, s]) => flat([v, y0 + bar.r * cap * c, z0 + bar.r * cap * s]))), { fill: "var(--_accent)" });
      const ends: P2 = [from < 0.01 ? soft : 0, to > L - 0.01 ? soft : 0];
      if (!arms && (ends[0] || ends[1])) {
        // an ear: round on top, straight down to the base, and its foot follows the round edge of the base
        const levels = profile(from, to, ends), foot = lower.at(0, 0, still.thick)[2], half = ring.slice(0, 17);
        const side = (by: number): P2[] => [...half.map(([c, s]): P2 => [y0 + (bar.r - by) * c, z0 + (bar.r - by) * s]), [y0 - bar.r + by, foot - by], [y0 + bar.r - by, foot - by]];
        return [loft(levels.map(([v, by]) => side(by).map(([y, z]): P3 => [v, y, z])), levels, facing(side(0)).map(([y, z]): P3 => [0, y, z]), [1, 0, 0], { tint: "var(--_accent)", edge: "var(--_accent)", face: "color-mix(in srgb,var(--_accent) 60%,var(--_top))" }), disc(to)];
      }
      const side = hull([...ring.map(([c, s]): P2 => [y0 + bar.r * c, z0 + bar.r * s]), ...joint.map(([, y, z]): P2 => [y, z])]);
      const at = (v: number, points: P2[]) => points.map(([y, z]) => flat([v, y, z]));
      const [far, near] = [at(from, side), at(to, side)];
      return [
        ...side.map(([y, z], i) => {
          const j = (i + 1) % side.length, [dy, dz] = [side[j][0] - y, side[j][1] - z], size = Math.hypot(dy, dz);
          if (size < 1e-6 || dz - dy < 1e-6) return;
          const fill = tint([0, dz / size, -dy / size]);
          return path(line([far[i], far[j], near[j], near[i]]), { fill, stroke: fill, strokeWidth: 0.8 });
        }),
        path(line(near), { fill: tint([1, 0, 0]), stroke: "var(--_accent)" }),
        path(line(at(to, ring.map(([c, s]): P2 => [y0 + bar.r * cap * c, z0 + bar.r * cap * s]))), { fill: "var(--_accent)" }),
        path(line(hull([...far, ...near])), { stroke: "var(--_accent)" }),
        ...(arms ? [path(line([from, to].map((v) => flat(upper.at(start, v, high))), ""), { stroke: LINE })] : []), // the edge of the lid, where an arm meets it
      ];
    }));
  }

  /** The back of the hinge, on a screen that bends. */
  function hinge(open: number, move: Move) {
    const { spine, pivot } = f.hinge, parts: Shape[] = [];
    const bar = (ends: P2[][]) => parts.push(
      path(line(hull(ends.flat())), { fill: "color-mix(in srgb,var(--_accent) 45%,var(--_front))", stroke: "var(--_accent)" }),
      path(line(ends[1]), { fill: "var(--_accent)", stroke: "var(--_accent)" }));
    if (spine && !pivot) {
      const a = ((180 - open) * Math.PI) / 360, [cos, sin] = [Math.cos(a), Math.sin(a)], { of, at: [tx, tz] } = tipAt(f, (180 - open) / 2);
      const start = tipAt(f, 90).at[1] - of[0] + (f.still.from ?? 0); // where the halves start when it is shut
      const top = open < 1 ? start : Math.min(start + 1.2, f.still.thick - 0.5 + (f.hinge.path ? 1 : 0));
      const shape = rounded([-spine.half, start - spine.reach], [2 * spine.half, top - start + spine.reach], 0.9, 5);
      bar([spine.inset, L - spine.inset].map((v) => shape.map(([x, z]) => { const [p, q] = [x - tx, z - tz]; return flat(move([v, p * cos + q * sin + of[0], -p * sin + q * cos + of[1]])); })));
    }
    return parts.length ? el("g", { "data-part": "hinge" }, parts) : undefined;
  }

  let lying: Shape | undefined; // the still half, which looks the same however far the other one is open
  /** The whole device, furthest away first. */
  return (angle: number, turn = 0): Shape[] => {
    const open = Math.min(Math.max(angle, 0), f.limit ?? 180), shut = open < 1, roll = rolled(f, shut ? turn : 0);
    const [lower, upper] = [roll.pose(LYING), roll.pose(turningAt(f, open))];
    const still = shut && turn ? half(f.still, lower, "still") : (lying ??= half(f.still, lower, "still")), turning = half(f.turning, upper, "turning"), pin = f.hinge.pivot ? barrel(lower, upper) : hinge(open, roll.move);
    const joint = f.screen && !shut ? bend(upper, open) : undefined;
    let order: (Shape | undefined)[];
    if (f.hinge.pivot) {
      // The lid is always beyond the hinge, and both are always above the base. So which is nearer changes only when the
      // face between them is seen edge on, and nothing pops from behind to in front
      const above = towards(upper.u) ? [pin, turning] : [turning, pin];
      order = towards(lower.w) ? [still, ...above] : [...above, still];
    } else if (shut) {
      const halves = towards(back(lower.w)) ? [turning, still] : [still, turning];
      order = towards(back(lower.u)) ? [...halves, pin] : [pin, ...halves];
    } else order = [pin, ...(open > 90 ? [turning, still, joint] : towards(upper.w) ? [still, turning, joint] : [still, joint, turning])];
    return order.filter((s): s is Shape => !!s);
  };
}

const measured = new WeakMap<Fold, View>();
/** A frame that holds every pose it takes, so it never jumps or gets cut off. */
export function viewOf(f: Fold): View {
  const known = measured.get(f);
  if (known) return known;
  const paint = painter(f, { scale: 1, x: 0, y: 0, width: 0, height: 0 }, true), box = [Infinity, Infinity, -Infinity, -Infinity];
  const take = (shapes: Shape[]) => {
    for (const { tag, attrs, children } of shapes) {
      if (tag === "path") (String(attrs.d).match(/-?[\d.]+/g) ?? []).map(Number).forEach((n, i) => { box[i % 2] = Math.min(box[i % 2], n); box[2 + (i % 2)] = Math.max(box[2 + (i % 2)], n); });
      if (children && !attrs.transform) take(children);
    }
  };
  const limit = f.limit ?? 180, most = Math.max(0, ...f.steps.map((s) => s.turn ?? 0));
  for (let i = 0; i <= 30; i++) take(paint((limit * i) / 30));
  for (let i = 1; i <= 24 && most; i++) take(paint(0, (most * i) / 24));
  const scale = Math.min(580 / (box[2] - box[0]), 620 / (box[3] - box[1])), pad = 10;
  const view = { scale, x: pad - box[0] * scale, y: pad - box[1] * scale, width: Math.ceil((box[2] - box[0]) * scale + 2 * pad), height: Math.ceil((box[3] - box[1]) * scale + 2 * pad) };
  measured.set(f, view);
  return view;
}

const painters = new WeakMap<Fold, ReturnType<typeof painter>>();
/** What to draw at `open` degrees, from 0 (shut) to 180 (flat). `turn` rolls the shut device over. */
export function drawFold(f: Fold, open: number, turn = 0) {
  const paint = painters.get(f) ?? painter(f, viewOf(f));
  painters.set(f, paint);
  return paint(open, turn);
}

// — moving it —

export const loopOf = (f: Fold) => f.steps.reduce((sum, { move, rest }) => sum + move + rest, 0);
/** Slow at both ends. Next to a step with no rest it keeps its speed, so the two run on as one movement. */
function ease(t: number, runsIn: boolean, runsOn: boolean) {
  if (runsIn && runsOn) return t;
  if (runsIn) return 1 - (1 - t) ** 2;
  if (runsOn) return t ** 2;
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}
/** Where it is after `time` ms of the loop. */
export function poseAt(f: Fold, time: number): { open: number; turn: number } {
  let left = time % (loopOf(f) || 1), from = f.steps[f.steps.length - 1];
  for (const step of f.steps) {
    const { open, turn = 0, move, rest } = step;
    if (left < move) {
      const t = ease(left / move, !from.rest, !rest), was = from.turn ?? 0;
      return { open: from.open + (open - from.open) * t, turn: was + (turn - was) * t };
    }
    if (left < move + rest) return { open, turn };
    left -= move + rest;
    from = step;
  }
  return { open: f.rest, turn: 0 };
}
/** The same, from when it is first seen: a moment as it rests, then on to where the loop ends, then the loop. */
export function playAt(f: Fold, time: number) {
  const last = f.steps[f.steps.length - 1], HOLD = 1200, way = last.open === f.rest ? 0 : 1400;
  if (time < HOLD) return { open: f.rest, turn: 0 };
  if (time < HOLD + way) return { open: f.rest + (last.open - f.rest) * ease((time - HOLD) / way, false, false), turn: 0 };
  return poseAt(f, time - HOLD - way + loopOf(f) - (way ? last.rest : 0));
}

// — its colours. The site's --iso-… variables win —
// `eye` fills a small lens, and `pit` goes round a hole: black on black would not show in dark

const LIGHT = { ink: "#1c1e22", muted: "#70747e", edge: "#878b96", line: "#c9cbd3", faint: "#e3e4e9", page: "#fcfcfd", top: "#fefefe", front: "#f5f5f8", side: "#e7e8ed", soft: "color-mix(in srgb,var(--_accent) 11%,var(--_top))", hole: "#2b2d33", dark: "#25272c", dark2: "#15161a", eye: "var(--_dark)", pit: "transparent" };
const DARK = { ink: "#f2f2f3", muted: "#9a9ea8", edge: "#7c808b", line: "#454852", faint: "#2c2e35", page: "#0c0d0f", top: "#212329", front: "#191b1f", side: "#121317", soft: "color-mix(in srgb,var(--_accent) 15%,var(--_top))", hole: "#050506", dark: "#0d0e10", dark2: "#060607", eye: "#343741", pit: "var(--_edge)" };
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export function cssOf(f: Fold) {
  const [day, night] = f.accent ?? ["#e5484d", "#ff6369"], at = `[data-figure="${slug(f.name)}"]`;
  const vars = (all: Record<string, string>, accent: string) => Object.entries({ accent, ...all }).map(([k, v]) => `--_${k}:var(--iso-${k},${v})`).join(";");
  return `${at}{${vars(LIGHT, day)}}
@media (prefers-color-scheme:dark){${at}{${vars(DARK, night)}}}
:is(.light,[data-theme=light]) ${at}{${vars(LIGHT, day)}}
:is(.dark,[data-theme=dark]) ${at}{${vars(DARK, night)}}
${at} path{vector-effect:non-scaling-stroke}`;
}
