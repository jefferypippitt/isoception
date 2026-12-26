// The iPhone figure as solids that can be drawn from any side. Every size comes from the figure file.
import source from "@/components/isoception/lib/figures/iphone-18-pro.figure";

type Vec = [number, number, number];
type Pt = [number, number];
type Mark = {
  type: string;
  at?: Pt;
  size?: Pt;
  r?: number;
  outline?: boolean;
  color?: string;
  points?: Pt[];
  weight?: number;
};
type Part = {
  id: string;
  at: Vec;
  size: Vec;
  r?: number;
  axis?: "x" | "y" | "z";
  tone?: string;
  line?: string;
  inside?: boolean;
  top?: Mark[];
  front?: Mark[];
  side?: Mark[];
};
type Dim = { part: string; axis: "x" | "y" | "z"; fact?: string; from?: number; to?: number; callout?: string };
type Figure = {
  name: string;
  parts: Part[];
  dims?: Dim[];
  facts?: Record<string, { value: number; status: string }>;
};

const figure = source as unknown as Figure;

export type View = {
  /** degrees, turntable */
  yaw: number;
  pitch: number;
  zoom: number;
  /** drawing units, before zoom */
  panX: number;
  panY: number;
  /** 0 is orthographic, 1 is perspective */
  persp: number;
};
export type Shape = { d: string; fill?: string; stroke?: string; width?: number; opacity?: number };

/** The isometric view the figure is drawn in. */
export const REST: View = { yaw: 45, pitch: 35.264, zoom: 1, panX: 0, panY: 0, persp: 0 };
/** The frame, scale and origin the static figure uses, so the first frame lands on the same pixels. */
export const FRAME = { w: 760, h: 407 };
const SCALE = 3.6654; // drawing units per mm
const ORIGIN: Pt = [518.785, 35.137]; // where [0, 0, 0] falls in the frame
const CENTER: Pt = [FRAME.w / 2, FRAME.h / 2];
/** Distance from the eye to the middle of the phone in the perspective view, in mm. */
const EYE = 320;
const MARGIN = 28;
// The figure file says nothing about the screen side, so it only gets a plain line this far in from the edge.
const SCREEN_INSET = 2.5;

const AX = { x: 0, y: 1, z: 2 } as const;
const COLORS: Record<string, string> = { shade: "side" };
const ink = (name: string) => `var(--_${COLORS[name] ?? name})`;
const n2 = (v: number) => String(+v.toFixed(2));
const path = (pts: Pt[], close = true) =>
  "M" + pts.map((p) => `${n2(p[0])} ${n2(p[1])}`).join("L") + (close ? "Z" : "");

function hull(points: Pt[]) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Pt[]) => {
    const h: Pt[] = [];
    for (const q of list) {
      while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
}

const bounds = (pts: Pt[]) => {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) {
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], y);
    b[2] = Math.max(b[2], x);
    b[3] = Math.max(b[3], y);
  }
  return b;
};

/** A rounded rectangle as points. */
function outline(x: number, y: number, w: number, h: number, radius: number): Pt[] {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const n = r ? Math.max(6, Math.min(18, Math.ceil(r * SCALE * 0.6))) : 0;
  const pts: Pt[] = [];
  const corners = [
    [x + w - r, y + h - r],
    [x + r, y + h - r],
    [x + r, y + r],
    [x + w - r, y + r],
  ];
  corners.forEach(([cx, cy], q) => {
    for (let i = 0; i <= n; i++) {
      const a = ((q + (n ? i / n : 0)) * Math.PI) / 2;
      const p: Pt = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const last = pts[pts.length - 1] ?? [NaN, NaN];
      if (!(Math.hypot(p[0] - last[0], p[1] - last[1]) < 1e-6)) pts.push(p);
    }
  });
  if (Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6) pts.pop();
  return pts;
}

// 1. The parts, with everything that doesn't depend on the view worked out once

type Face = { normal: Vec; on: Vec; marks: { pts: Vec[]; close: boolean; shape: Omit<Shape, "d"> }[] };
type Solid = {
  id: string;
  lo: Vec;
  hi: Vec;
  axis: 0 | 1 | 2;
  sharp: boolean;
  tone?: string;
  line: string;
  /** the outline at the low and the high end of the axis it was pushed along */
  ends: [Vec[], Vec[]];
  walls: { normal: Vec; axis: number }[];
  faces: Face[];
};

function face(marks: Mark[], normal: Vec, on: Vec, place: (u: number, v: number) => Vec, base: string): Face {
  const out: Face["marks"] = [];
  for (const m of marks) {
    const color = ink(m.color ?? base);
    const [x, y] = m.at ?? [0, 0];
    let pts: Pt[] = [];
    if (m.type === "dot") pts = outline(x - (m.r ?? 2), y - (m.r ?? 2), 2 * (m.r ?? 2), 2 * (m.r ?? 2), m.r ?? 2);
    else if (m.type === "rect" && m.size) pts = outline(x, y, m.size[0], m.size[1], m.r ?? 2);
    else if (m.type === "line" && m.points) pts = m.points;
    else continue;
    out.push({
      pts: pts.map(([u, v]) => place(u, v)),
      close: m.type !== "line",
      shape:
        m.type === "line" ? { stroke: color, width: m.weight ?? 1.25 } : m.outline ? { stroke: color } : { fill: color },
    });
  }
  return { normal, on, marks: out };
}

function solid(p: Part): Solid {
  const [x, y, z] = p.at;
  const [w, d, h] = p.size;
  const axis = AX[p.axis ?? "z"];
  const [u, v] = [[1, 2], [0, 2], [0, 1]][axis];
  const flat = outline(p.at[u], p.at[v], p.size[u], p.size[v], p.r ?? 0);
  const at = (q: Pt, end: number) => {
    const t: Vec = [0, 0, 0];
    t[u] = q[0];
    t[v] = q[1];
    t[axis] = end;
    return t;
  };
  const walls = flat.map((a, i) => {
    const b = flat[(i + 1) % flat.length];
    let n: Pt = [b[1] - a[1], a[0] - b[0]];
    const out =
      n[0] * ((a[0] + b[0]) / 2 - p.at[u] - p.size[u] / 2) + n[1] * ((a[1] + b[1]) / 2 - p.at[v] - p.size[v] / 2);
    if (out < 0) n = [-n[0], -n[1]];
    const normal: Vec = [0, 0, 0];
    normal[u] = n[0];
    normal[v] = n[1];
    return { normal, axis: Math.abs(n[0]) >= Math.abs(n[1]) - 1e-9 ? u : v };
  });
  const base = p.tone === "ink" ? "muted" : "ink";
  const faces: Face[] = [];
  if (p.top) faces.push(face(p.top, [0, 0, 1], [x, y, z + h], (a, b) => [x + a, y + b, z + h], base));
  if (p.front) faces.push(face(p.front, [0, 1, 0], [x, y + d, z], (a, b) => [x + a, y + d, z + h - b], base));
  if (p.side) faces.push(face(p.side, [1, 0, 0], [x + w, y, z], (a, b) => [x + w, y + d - a, z + h - b], base));
  return {
    id: p.id,
    lo: p.at,
    hi: [x + w, y + d, z + h],
    axis,
    sharp: !p.r,
    tone: p.tone,
    line: p.line ?? "strong",
    ends: [flat.map((q) => at(q, p.at[axis])), flat.map((q) => at(q, p.at[axis] + p.size[axis]))],
    walls,
    faces,
  };
}

const parts = figure.parts.filter((p) => !p.inside);
const solids = parts.map(solid);
const lo = [0, 1, 2].map((a) => Math.min(...solids.map((s) => s.lo[a]))) as Vec;
const hi = [0, 1, 2].map((a) => Math.max(...solids.map((s) => s.hi[a]))) as Vec;
const MID = lo.map((v, a) => (v + hi[a]) / 2) as Vec;
const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => lo.map((v, a) => ((i >> a) & 1 ? hi[a] : v)) as Vec);

// The part it lies on: its underside is the screen
const base = parts
  .filter((p) => p.at[2] < lo[2] + 1e-6)
  .sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])[0];
const baseSolid = solids[parts.indexOf(base)];
{
  const { at, size, r = 0 } = base;
  const s = SCREEN_INSET;
  baseSolid.faces.push(
    face(
      [{ type: "rect", at: [s, s], size: [size[0] - 2 * s, size[1] - 2 * s], r: r - s, outline: true, color: "edge" }],
      [0, 0, -1],
      at,
      (a, b) => [at[0] + a, at[1] + b, at[2]],
      "ink"
    )
  );
}

// 2. The camera

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Unit vector from the phone to the eye, and what a direction looks like on the page: right, down, towards you. */
export function camera(yaw: number, pitch: number) {
  const ca = Math.cos(rad(yaw)), sa = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));
  return {
    eye: [sa * cp, ca * cp, sp] as Vec,
    turn: ([x, y, z]: Vec): Vec => {
      const d = x * sa + y * ca;
      return [x * ca - y * sa, d * sp - z * cp, d * cp + z * sp];
    },
  };
}

const rest = camera(REST.yaw, REST.pitch);
const restMid = rest.turn(MID);
/** Where the middle of the phone sits in the resting drawing, from the middle of the frame. */
export const REST_OFF: Pt = [ORIGIN[0] + SCALE * restMid[0] - CENTER[0], ORIGIN[1] + SCALE * restMid[1] - CENTER[1]];
const extent = (points: Vec[]) => [0, 1].map((a) => Math.max(...points.map((p) => Math.abs(p[a])))) as Pt;
const REST_EXT = extent(CORNERS.map((c) => rest.turn(c.map((v, a) => v - MID[a]) as Vec)));

/** The space there is, in drawing units, and whether the labels are left out for being too small to read. */
export type Room = { w: number; h: number; bare?: boolean };

/** How the phone is placed for a view: its size to fit the room, and where its middle goes. */
function placing(v: View, room: Room) {
  const cam = camera(v.yaw, v.pitch);
  const project = (p: Vec): Pt => {
    const [x, y, z] = cam.turn([p[0] - MID[0], p[1] - MID[1], p[2] - MID[2]]);
    const s = EYE / (EYE - v.persp * z);
    return [x * s, y * s];
  };
  // Seen from above the phone is taller than the page band, so it steps back just enough to fit
  const ext = extent(CORNERS.map((c) => [...project(c), 0]));
  const fit = Math.min(
    SCALE,
    Math.max(room.w / 2 - MARGIN, REST_EXT[0] * SCALE) / ext[0],
    Math.max(room.h / 2 - MARGIN, REST_EXT[1] * SCALE) / ext[1]
  );
  // With the labels gone the whole frame is shifted instead (see the component).
  // The resting drawing is off centre, to leave space for its labels. Turned, the phone moves to the middle
  const away = Math.min(1, Math.acos(Math.min(1, cam.eye.reduce((t, e, a) => t + e * rest.eye[a], 0))) / rad(40));
  const off = 1 - away * away * (3 - 2 * away);
  return { cam, project, fit, ext, off: [REST_OFF[0] * (room.bare ? 1 : off), REST_OFF[1] * off] as Pt };
}

/** Keeps the zoom in range, and some of the phone on the page. */
export function clamp(v: View, room: Room): View {
  const zoom = Math.min(5, Math.max(0.5, v.zoom));
  const { fit, ext } = placing(v, room);
  const reach = [room.w, room.h].map((side, a) => ext[a] * fit * 0.7 + (side * 0.2) / zoom);
  const over = Math.hypot(v.panX / reach[0], v.panY / reach[1]);
  const k = over > 1 ? 1 / over : 1;
  return { ...v, zoom, panX: v.panX * k, panY: v.panY * k };
}

// 3. The drawing

const TONES: Record<string, string[]> = {
  accent: ["soft", "soft", "soft"],
  ink: ["dark2", "dark2", "dark"],
  plain: ["side", "front", "top"],
};

/** Every shape to paint, back to front. */
export function draw(v: View, room: Room): Shape[] {
  const { cam, project, fit, off } = placing(v, room);
  const { eye } = cam;
  const P = (p: Vec): Pt => {
    const [x, y] = project(p);
    return [
      CENTER[0] + v.zoom * (v.panX + off[0] + fit * x),
      CENTER[1] + v.zoom * (v.panY + off[1] + fit * y),
    ];
  };
  // Does the eye see the front of a plane through `on`?
  const seen = (normal: Vec, on: Vec) =>
    normal.reduce((t, n, a) => t + n * (eye[a] - (v.persp * (on[a] - MID[a])) / EYE), 0) > 1e-6 * Math.hypot(...normal);

  const shapes: Shape[] = [];

  // A flat plane fits between any two parts that don't overlap, and the part on the eye's side of it is in front
  const flat = new Map(solids.map((s) => [s, hull(s.ends.flat().map(P))]));
  const box = new Map(solids.map((s) => [s, bounds(flat.get(s)!)]));
  const over = (a: Solid, b: Solid) => {
    const p = box.get(a)!, q = box.get(b)!;
    if (p[0] >= q[2] || q[0] >= p[2] || p[1] >= q[3] || q[1] >= p[3]) return false;
    let best = 0;
    for (const k of [2, 0, 1]) {
      const up = a.lo[k] >= b.hi[k] - 1e-6, down = b.lo[k] >= a.hi[k] - 1e-6;
      if (up === down) continue;
      const plane = up ? (a.lo[k] + b.hi[k]) / 2 : (b.lo[k] + a.hi[k]) / 2;
      const side = (eye[k] - (v.persp * (plane - MID[k])) / EYE) * (up ? 1 : -1);
      if (Math.abs(side) > Math.abs(best)) best = side;
    }
    return best > 0;
  };
  const order: Solid[] = [];
  const done = new Set<Solid>();
  const visit = (s: Solid) => {
    if (done.has(s)) return;
    done.add(s);
    for (const t of solids) if (t !== s && !done.has(t) && over(s, t)) visit(t);
    order.push(s);
  };
  solids.forEach(visit);

  for (const s of order) {
    const [low, high] = s.ends.map((e) => e.map(P));
    const accent = s.tone === "accent", dark = s.tone === "ink";
    const tones = TONES[s.tone ?? "plain"] ?? TONES.plain;
    const body = path(flat.get(s)!);
    const count = low.length;
    const facing = s.walls.map((w, i) => seen(w.normal, s.ends[1][i]));
    shapes.push({ d: body, fill: ink(tones[s.axis === 2 ? 1 : s.axis]) });

    // Walls, joined up where neighbours share a tone
    const start = facing.findIndex((f, i) => {
      const j = (i + count - 1) % count;
      return f && (!facing[j] || s.walls[j].axis !== s.walls[i].axis);
    });
    for (let i = 0; start >= 0 && i < count; ) {
      const from = (start + i) % count;
      if (!facing[from]) {
        i++;
        continue;
      }
      const run = [from];
      while (++i < count) {
        const j = (start + i) % count;
        if (!facing[j] || s.walls[j].axis !== s.walls[from].axis) break;
        run.push(j);
      }
      run.push((run[run.length - 1] + 1) % count);
      const d = path([...run.map((j) => high[j]), ...run.reverse().map((j) => low[j])]);
      shapes.push({ d, fill: ink(tones[s.walls[from].axis]) });
      if (accent && s.walls[from].axis === 0) shapes.push({ d, fill: "url(#viewport-hatch)" });
    }

    // The end that faces you, then the edges
    const normal: Vec = [0, 0, 0];
    normal[s.axis] = 1;
    const cap = seen(normal, s.ends[1][0]) ? high : seen(normal.map((n) => -n) as Vec, s.ends[0][0]) ? low : null;
    const inner = accent ? "accent" : dark ? "muted" : s.line === "strong" ? "line" : "faint";
    const edge = accent
      ? "accent"
      : dark
        ? s.line === "faint" ? "line" : "edge"
        : { strong: "edge", soft: "line" }[s.line] ?? "faint";
    let creases = cap ? path(cap) : "";
    if (s.sharp)
      for (let i = 0; i < count; i++)
        if (facing[i] && facing[(i + count - 1) % count]) creases += path([low[i], high[i]], false);
    if (cap) shapes.push({ d: path(cap), fill: ink(tones[s.axis]) });
    if (creases) shapes.push({ d: creases, stroke: ink(inner), opacity: accent ? 0.45 : undefined });
    shapes.push({ d: body, stroke: ink(edge) });

    for (const f of s.faces)
      if (seen(f.normal, f.on))
        for (const m of f.marks) shapes.push({ d: path(m.pts.map(P), m.close), ...m.shape });
  }
  return shapes;
}

/** Moves the labels with the phone while it is panned or zoomed at the resting angle. */
export const wordsTransform = (v: View) =>
  `translate(${n2(CENTER[0] + v.zoom * (v.panX - CENTER[0]))} ${n2(CENTER[1] + v.zoom * (v.panY - CENTER[1]))}) scale(${+v.zoom.toFixed(4)})`;

// 4. The dimensions, laid out as the static figure lays them out. They are only right from the resting angle

export type Words = {
  lines: { d: string; color: string }[];
  dots: Pt[];
  tags: { x: number; y: number; w: number; h: number; text: string }[];
};

const FS = 12;
const textWidth = (t: string) =>
  [...t].reduce(
    (w, c) => w + (/[ilI.,:;'|! ]/.test(c) ? 0.3 : /[MWmw@%]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.64 : 0.54),
    0
  ) * FS;

function dimensions(): Words {
  const out: Words = { lines: [], dots: [], tags: [] };
  const S = (p: Vec): Pt => {
    const [x, y] = rest.turn(p);
    return [ORIGIN[0] + SCALE * x, ORIGIN[1] + SCALE * y];
  };
  const line = (color: string, ...pts: Pt[]) => out.lines.push({ d: path(pts, false), color: ink(color) });
  const px = 1 / SCALE, th = FS * 2.3, gap = 5 * px;
  const level = { x: 0, y: 0, z: 0 };
  for (const q of figure.dims ?? []) {
    const p = parts.find((s) => s.id === q.part);
    if (!p) continue;
    const from = q.from ?? 0, to = q.to ?? p.size[AX[q.axis]];
    const about = q.fact && figure.facts?.[q.fact]?.status === "estimated" ? "≈ " : "";
    const [x, y, z] = p.at, [w, d, h] = p.size;
    let text = `${about}${n2(to - from)} mm`;
    if (q.callout) {
      const right = q.callout === "right";
      const round = q.axis !== "z" && (p.axis ?? "z") === "z" && Math.abs(w - d) < 0.05 && (p.r ?? 0) > w / 2 - 0.05;
      if (round) text = `Ø ${text}`;
      const e = (round ? Math.SQRT1_2 : 1) * (right ? 0.5 : -0.5), tw = textWidth(text) + FS * 1.8;
      const pin = S([x + w * (0.5 + e), y + d * (0.5 - e), z + h]);
      // as far as the drawing reaches at that height
      const xs = solids.flatMap((s) => {
        const c = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => S(s.lo.map((v, a) => ((i >> a) & 1 ? s.hi[a] : v)) as Vec));
        return c.flatMap((a) =>
          c
            .filter((b) => a[1] < b[1] && a[1] <= pin[1] && b[1] >= pin[1])
            .map((b) => a[0] + ((b[0] - a[0]) * (pin[1] - a[1])) / (b[1] - a[1]))
        );
      });
      const left = right ? Math.max(...xs) + 34 : Math.min(...xs) - 34 - tw;
      line("edge", pin, [right ? left : left + tw, pin[1]]);
      out.dots.push(pin);
      out.tags.push({ x: left, y: pin[1] - th / 2, w: tw, h: th, text });
      continue;
    }
    const tw = textWidth(text) + FS * 1.8;
    const lv = level[q.axis]++, away = (42 + 40 * lv) * px, y1 = y + d;
    const put = (v: number, e: number): Vec =>
      q.axis === "x" ? [x + v, e, z] : q.axis === "y" ? [e, y + v, z] : [e, y1, z + v];
    const [edge, at, past] =
      q.axis === "x"
        ? [y1 + gap, hi[1] + away, hi[1] + away + gap]
        : q.axis === "y"
          ? [x + w + gap, hi[0] + away, hi[0] + away + gap]
          : [x - gap, lo[0] - away, lo[0] - away - gap];
    for (const v of [from, to]) line("line", S(put(v, edge)), S(put(v, past)));
    line("edge", S(put(from, at)), S(put(to, at)));
    const pin = S(put(from + (to - from) * (lv % 2 ? 0.28 : 0.5), at));
    out.tags.push({ x: q.axis === "z" ? pin[0] - tw - 6 : pin[0] - tw / 2, y: pin[1] - th / 2, w: tw, h: th, text });
  }
  return out;
}

export const words = dimensions();
export const label = `Isometric drawing of ${figure.name}`;
export const name = figure.name;
