// What every illustration is drawn with, from the isoception skill: a pen that knows the angle, the light and the colours, and a clock.
export type Point = [x: number, y: number, z?: number];
export type Art = { box: number[]; body: string };
/** A real logo, saved by the skill's logo script. */
export type Logo = { title: string; from?: string; rules?: string; light: Art; dark?: Art };

export type Illustration = {
  /** The copy it goes with. */
  section: { title: string; description?: string };
  /** Every part of that copy, word for word, and what shows it in the picture. */
  says: Record<string, string>;
  width: number;
  height: number;
  /** Where 0,0,0 is, in the drawing. */
  origin: [x: number, y: number];
  /** Pixels for one unit. */
  scale?: number;
  /** Seconds until it is back where it began. */
  loop: number;
  /** The moment that says it best: shown before it plays, and when nothing may move. */
  still: number;
  /** Moments worth looking at, by name. */
  moments: Record<string, number>;
  /** Left out, it loops. */
  motion?: "scroll" | "none";
  /** By scroll: the moments it starts and ends at. */
  scroll?: [from: number, to: number];
  /** Light and dark. */
  accent?: string | [light: string, dark: string];
  look?: Look;
  /** `class`: dark only when a parent says so. */
  dark?: "auto" | "class";
  /** For screen readers, when it stands alone. */
  label?: string;
  /** The whole picture at one moment. The same moment always gives the same picture. */
  draw: (t: number, pen: Pen) => string;
};
export const defineIllustration = (illustration: Illustration) => illustration;

// ---- numbers

export const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const mod = (n: number, by: number) => ((n % by) + by) % by;
/** 0 before `from`, 1 after `to`, and smooth in between. */
export const ramp = (t: number, from: number, to: number) => { const u = clamp((t - from) / (to - from)); return u * u * (3 - 2 * u); };
/** The same, and it goes a little past the end and comes back. */
export const spring = (t: number, from: number, to: number) => { const u = clamp((t - from) / (to - from)); return u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(8 * u) * (1 - u); };
/** A smooth line through [moment, value] pairs. */
export const through = (plan: [at: number, value: number][], t: number) => { for (let i = 1; i < plan.length; i++) if (t <= plan[i][0]) { const [a, v] = plan[i - 1], [b, w] = plan[i]; return lerp(v, w, 0.5 - 0.5 * Math.cos(Math.PI * clamp((t - a) / (b - a)))); } return plan[plan.length - 1][1]; };
export const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Always the same "random" number for the same seed. */
export const chance = (seed: number) => { const s = Math.sin(seed * 127.1) * 43758.5453; return s - Math.floor(s); };

/** A circle, or part of one, lying on the ground. `turns` go from x towards y. */
export const arc = (x: number, y: number, radius: number, z = 0, [from, to] = [0, 1], n = 28): Point[] => times(to - from >= 1 ? n : n + 1, (i): Point => { const a = 2 * Math.PI * lerp(from, to, i / n); return [x + radius * Math.cos(a), y + radius * Math.sin(a), z]; });
/** A rectangle with round corners, lying on the ground, from its back corner. */
export const rounded = (x: number, y: number, w: number, e: number, radius: number, z = 0): Point[] => { const q = Math.min(radius, w / 2, e / 2), n = q > 10 ? 10 : 5; return [arc(x + w - q, y + e - q, q, z, [0, 0.25], n), arc(x + q, y + e - q, q, z, [0.25, 0.5], n), arc(x + q, y + q, q, z, [0.5, 0.75], n), arc(x + w - q, y + q, q, z, [0.75, 1], n)].flat(); };
/** An outline turned round a place on the ground, by so many turns. */
export const turned = (outline: Point[], [x, y]: Point, turns: number): Point[] => { const c = Math.cos(2 * Math.PI * turns), s = Math.sin(2 * Math.PI * turns); return outline.map(([a, b, z = 0]) => [x + (a - x) * c - (b - y) * s, y + (a - x) * s + (b - y) * c, z]); };

/** Points turned round a line along x or y, which goes through `at` (its other two numbers): a lid, a key, a die. `turns` take what is up towards you. */
export const tilted = (points: Point[], axis: "x" | "y", [a, b]: [number, number], turns: number): Point[] => { const c = Math.cos(2 * Math.PI * turns), s = Math.sin(2 * Math.PI * turns); return points.map(([x, y, z = 0]) => { const p = (axis === "x" ? y : x) - a, q = z - b, u = a + p * c + q * s, v = b - p * s + q * c; return axis === "x" ? [x, u, v] : [u, y, v]; }); };

// ---- colours

const NAMES = ["page", "ink", "muted", "edge", "line", "faint", "top", "front", "side", "accent", "accentTop", "accentFront", "accentSide"] as const;
type Name = (typeof NAMES)[number];
/** They follow the theme and the site. `top`, `front` and `side` are the three faces a solid shows, and `edge`, `line` and `faint` its lines. */
export const C = Object.fromEntries(NAMES.map((n) => [n, `var(--_${n})`])) as Record<Name, string>;
/** `amount` of the first colour in the second. */
export const mix = (a: string, b: string, amount: number) => (amount <= 0.005 ? b : amount >= 0.995 ? a : `color-mix(in srgb,${a} ${Math.round(amount * 100)}%,${b})`);

type Palette = Record<Name, string> & { weight: string };
const tone = (page: string, accent: number[]): Partial<Palette> => ({ accentTop: `color-mix(in srgb,var(--_accent) ${accent[0]}%,${page})`, accentFront: `color-mix(in srgb,var(--_accent) ${accent[1]}%,${page})`, accentSide: `color-mix(in srgb,var(--_accent) ${accent[2]}%,${page})` });
const LIGHT = { weight: "1", page: "#fcfcfd", ink: "#1c1e22", muted: "#7b7f8a", edge: "#8b8f9a", line: "#d5d7de", faint: "#e6e7ec", top: "#ffffff", front: "#f5f5f8", side: "#e9eaee", accent: "#f04e16", ...tone("#fff", [9, 22, 36]) } as Palette;
const DARK = { weight: "1", page: "#0b0c0e", ink: "#f0f0f2", muted: "#8d919b", edge: "#6d717c", line: "#363941", faint: "#26282e", top: "#1f2126", front: "#17181c", side: "#101114", accent: "#ff6a35", ...tone("#0b0c0e", [26, 19, 12]) } as Palette;
const shades = (base: string, to: string, amounts: Partial<Record<Name, number>>) => Object.fromEntries(Object.entries(amounts).map(([n, v]) => [n, `color-mix(in srgb,${base} ${v}%,${to})`]));
/** Ways to paint the same drawing: what differs from the colours above. */
export const LOOKS = {
  plain: [{}, {}],
  outline: [{ top: "var(--_page)", front: "var(--_page)", side: "var(--_page)", edge: "#4b4f59", line: "#b3b6bf", accentTop: "var(--_page)", accentFront: "var(--_page)", accentSide: "var(--_page)" }, { top: "var(--_page)", front: "var(--_page)", side: "var(--_page)", edge: "#b4b8c2", line: "#4a4e58", accentTop: "var(--_page)", accentFront: "var(--_page)", accentSide: "var(--_page)" }],
  soft: [{ edge: "#c3c7d1", line: "#dfe1e8", front: "#eff0f5", side: "#dfe2ea", ...tone("#fff", [16, 30, 46]) }, { edge: "#4a4e59", line: "#363941", top: "#2a2d34", front: "#1f2227", side: "#15171b", ...tone("#0b0c0e", [40, 30, 20]) }],
  bold: [{ weight: "1.8", edge: "#1c1e22", line: "#9a9da7", front: "#eceef2", side: "#d2d5dd", ...tone("#fff", [45, 70, 92]) }, { weight: "1.8", edge: "#e4e5e8", line: "#6d717c", ...tone("#0b0c0e", [80, 60, 42]) }],
  tint: [shades("var(--_accent)", "#fff", { edge: 62, line: 32, faint: 20, top: 4, front: 12, side: 22 }), shades("var(--_accent)", "#0b0c0e", { edge: 52, line: 26, faint: 16, top: 14, front: 9, side: 5 })],
} satisfies Record<string, [Partial<Palette>, Partial<Palette>]>;
export type Look = keyof typeof LOOKS;

/** The colours, for the svg with this id. A site changes any of them with `--il-accent`, `--il-page` and so on. */
export function styles(id: string, { accent, dark = "auto", look = "plain" }: Pick<Illustration, "accent" | "dark" | "look">) {
  const [light, night] = [accent ?? []].flat().length > 1 ? (accent as [string, string]) : [accent as string | undefined, accent as string | undefined], [a, b] = LOOKS[look], me = `#${id}`;
  const list = (p: Partial<Palette>, own?: string) => Object.entries({ ...p, ...(own ? { accent: own } : {}) }).map(([k, v]) => `--_${k}:var(--il-${k},${v})`).join(";");
  const day = list({ ...LIGHT, ...a }, light), dusk = list({ ...DARK, ...b }, night);
  return `${me}{${day}}${dark === "auto" ? `@media (prefers-color-scheme:dark){${me}{${dusk}}}` : ""}:is(.light,[data-theme=light]) ${me}{${day}}:is(.dark,[data-theme=dark]) ${me}{${dusk}}${me} path{stroke-width:var(--_weight);stroke-linejoin:round;stroke-linecap:round}${me} text{font-family:var(--il-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-weight:500}`
    + `${me} .il-dark{display:none}` + (dark === "auto" ? `@media (prefers-color-scheme:dark){${me} .il-dark{display:inline}${me} .il-dark~.il-light{display:none}}:is(.light,[data-theme=light]) ${me} .il-dark{display:none}:is(.light,[data-theme=light]) ${me} .il-dark~.il-light{display:inline}` : "") + `:is(.dark,[data-theme=dark]) ${me} .il-dark{display:inline}:is(.dark,[data-theme=dark]) ${me} .il-dark~.il-light{display:none}`;
}

// ---- the pen

export type Paint = { fill?: string; stroke?: string; /** Times the usual line. */ width?: number; opacity?: number; dash?: string };
export type Pen = ReturnType<typeof makePen>;
const r = (n: number) => { const v = Math.round(n * 100) / 100; return v === 0 ? "0" : String(v); };
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function makePen({ origin, scale = 1, width, height }: Pick<Illustration, "origin" | "scale" | "width" | "height">, id: string, kept = new Map<string, string>()) {
  let n = 0;
  const name = () => `${id}-${n++}`;
  /** Where a point is on the page. x runs right and down, y left and down, both towards you, and z is up. */
  const at = ([x, y, z = 0]: Point): [number, number] => [origin[0] + (x - y) * 0.866 * scale, origin[1] + ((x + y) * 0.5 - z) * scale];
  const d = (points: Point[], close: boolean) => "M" + points.map((p) => at(p).map(r).join(" ")).join("L") + (close ? "Z" : "");
  const paint = ({ fill = "none", stroke = "none", width: w = 1, opacity = 1, dash }: Paint) => `style="fill:${fill};stroke:${stroke}${w === 1 ? "" : `;stroke-width:calc(var(--_weight)*${r(w)})`}"${opacity < 1 ? ` opacity="${r(Math.max(0, opacity))}"` : ""}${dash ? ` stroke-dasharray="${dash}"` : ""}`;
  /** A closed shape through these points. More than one list: the others are holes, or islands. */
  const shape = (points: Point[] | Point[][], p: Paint = {}) => (p.opacity !== undefined && p.opacity <= 0.004 ? "" : `<path d="${(Array.isArray(points[0][0]) ? (points as Point[][]) : [points as Point[]]).map((q) => d(q, true)).join("")}" fill-rule="evenodd" ${paint({ fill: C.top, stroke: C.edge, ...p })}/>`);
  /** An open line through these points, or several of them in one. */
  const line = (points: Point[] | Point[][], p: Paint = {}) => (p.opacity !== undefined && p.opacity <= 0.004 ? "" : `<path d="${(Array.isArray(points[0][0]) ? (points as Point[][]) : [points as Point[]]).map((q) => d(q, false)).join("")}" ${paint({ stroke: C.edge, ...p })}/>`);
  /** The colour of a face that looks this way: up it is `top`, towards y `front`, towards x `side`, and in between a mix. */
  const lit = ([x, y, z]: number[], [top, front, side] = [C.top, C.front, C.side]) => { const [a, b, c] = [x, y, z].map((v) => Math.max(0, v) ** 2), sum = a + b + c || 1, six = (v: number) => Math.round(v * 8) / 8; return mix(top, mix(side, front, six(a / (a + b || 1))), six(c / sum)); };
  /** Any flat outline, pushed along `by` towards you: a gear, a letter, a rounded plate, a turned wheel. Only what you would see is drawn. */
  const solid = (from: Point[], to: Point, { tones = [C.top, C.front, C.side] as [string, string, string], stroke = C.edge, near, ...p }: Omit<Paint, "fill"> & { tones?: [top: string, front: string, side: string]; near?: string } = {}) => {
    // pushed away from you is the same thing, seen from its other end
    const away = to[0] + to[1] + (to[2] ?? 0) < 0, by: Point = away ? [-to[0], -to[1], -(to[2] ?? 0)] : to, outline = away ? from.map((q): Point => [q[0] + to[0], q[1] + to[1], (q[2] ?? 0) + (to[2] ?? 0)]) : from;
    const three = (q: Point) => [q[0], q[1], q[2] ?? 0], move = (q: Point): Point => [q[0] + by[0], q[1] + by[1], (q[2] ?? 0) + (by[2] ?? 0)], n = outline.length, flat = outline.map(at), [ox, oy] = [at(by)[0] - at([0, 0])[0], at(by)[1] - at([0, 0])[1]], b = three(by);
    // which way round it goes, in space: on the page that is lost when it is seen from its edge
    const turn = Math.sign(outline.reduce((sum, q, i) => { const [x, y, z] = three(q), [u, v, w] = three(outline[(i + 1) % n]); return sum + (y * w - z * v) * b[0] + (z * u - x * w) * b[1] + (x * v - y * u) * b[2]; }, 0));
    const faces = outline.map((q, i) => { const w = outline[(i + 1) % n], [fx, fy] = flat[i], [gx, gy] = flat[(i + 1) % n], e = three(w).map((v, k) => v - three(q)[k]), c = [e[1] * b[2] - e[2] * b[1], e[2] * b[0] - e[0] * b[2], e[0] * b[1] - e[1] * b[0]], l = Math.hypot(...c) || 1, seen = ((gx - fx) * oy - (gy - fy) * ox) * turn > 1e-6, m = c.map((v) => v / l), out = m[0] + m[1] + m[2] < 0 ? m.map((v) => -v) : m; return { q, w, seen, out }; });
    const deep = ({ q, w }: { q: Point; w: Point }) => three(q).reduce((sum, v) => sum + v, 0) + three(w).reduce((sum, v) => sum + v, 0);
    const sides = faces.filter((f) => f.seen).sort((f, g) => deep(f) - deep(g)).map(({ q, w, out }) => { const fill = lit(out, tones); return shape([q, w, move(w), move(q)], { fill, stroke: fill, width: 0.6 }); }).join("");
    // a line where it turns away from you, and at a real corner, but not between the pieces of a curve
    const ribs = faces.flatMap((f, i): Point[][] => { const g = faces[(i + n - 1) % n]; return f.seen !== g.seen || (f.seen && f.out[0] * g.out[0] + f.out[1] * g.out[1] + f.out[2] * g.out[2] < 0.8) ? [[f.q, move(f.q)]] : []; }), foot = faces.filter((f) => f.seen).map(({ q, w }): Point[] => [q, w]), l = Math.hypot(...b) || 1;
    // in an outline with a hollow in it, a nearer side can cover a line
    const bent = outline.some((q, i) => { const [f, g] = [three(q), three(outline[(i + 1) % n])], h = three(outline[(i + 2) % n]), [e, d] = [g.map((v, k) => v - f[k]), h.map((v, k) => v - g[k])]; return ((e[1] * d[2] - e[2] * d[1]) * b[0] + (e[2] * d[0] - e[0] * d[2]) * b[1] + (e[0] * d[1] - e[1] * d[0]) * b[2]) * turn < -1e-6; });
    const covered = ([from, to]: Point[]) => { const m = three(from).map((v, k) => (v + three(to)[k]) / 2), [x, y] = at(m as Point);
      // by the end that faces you
      const end = three(move(outline[0])); let under = false; flat.forEach(([fx, fy], i) => { const [gx, gy] = flat[(i + 1) % n], v = y - oy; if (fy > v !== gy > v && x - ox < ((gx - fx) * (v - fy)) / (gy - fy) + fx) under = !under; });
      if (under && b.reduce((sum, v, k) => sum + v * (end[k] - m[k]), 0) / b.reduce((sum, v) => sum + v, 0) > 0.5) return true;
      return faces.some((f, i) => { if (!f.seen) return false; const q = three(f.q), nearer = f.out.reduce((sum, v, k) => sum + v * (q[k] - m[k]), 0) / f.out.reduce((sum, v) => sum + v, 0); if (nearer < 0.5) return false; const [fx, fy] = flat[i], [gx, gy] = flat[(i + 1) % n], [ex, ey, dx, dy] = [gx - fx, gy - fy, x - fx, y - fy], det = ex * oy - ey * ox, u = (dx * oy - dy * ox) / det, v = (ex * dy - ey * dx) / det; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }); };
    const lines = bent ? [...ribs.flatMap(([q, w]) => { const parts = times(8, (i): Point[] => [i, i + 1].map((k) => three(q).map((v, d) => lerp(v, three(w)[d], k / 8)) as Point)); return parts.some(covered) ? parts.filter((part) => !covered(part)) : [[q, w]]; }), ...foot.filter((part) => !covered(part))] : [...ribs, ...foot];
    const all = sides + (lines.length ? line(lines, { stroke, width: p.width, dash: p.dash }) : "") + shape(outline.map(move), { fill: near ?? lit(b.map((v) => v / l), tones), stroke, width: p.width, dash: p.dash });
    return p.opacity === undefined || p.opacity >= 0.996 ? all : p.opacity <= 0.004 ? "" : `<g opacity="${r(p.opacity)}">${all}</g>`;
  };
  /** Anything flat, on a plane: from `o`, its x runs along `u` and its y along `v`. */
  const plane = (o: Point, u: Point, v: Point, inner: string, opacity = 1) => { const [a, b, c] = [at(o), at([o[0] + u[0], o[1] + u[1], (o[2] ?? 0) + (u[2] ?? 0)]), at([o[0] + v[0], o[1] + v[1], (o[2] ?? 0) + (v[2] ?? 0)])]; return opacity <= 0.004 ? "" : `<g transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], ...a].map((q) => +q.toFixed(4)).join(" ")})"${opacity < 1 ? ` opacity="${r(opacity)}"` : ""}>${inner}</g>`; };
  /** Its two directions, when it is none of the four. */
  type On = "ground" | "across" | "front" | "side" | [u: Point, v: Point];
  const PLANES: Record<"ground" | "across" | "front" | "side", [Point, Point]> = { ground: [[1, 0], [0, 1]], across: [[0, -1], [1, 0]], front: [[1, 0], [0, 0, -1]], side: [[0, -1], [0, 0, -1]] };
  return {
    at, shape, line, plane, lit, solid,
    /** A box from its back corner: three faces. For anything else, draw its faces yourself. */
    box: ([x, y, z = 0]: Point, [w, e, h]: [number, number, number], { top = C.top, front = C.front, side = C.side, ...p }: Omit<Paint, "fill"> & { top?: string; front?: string; side?: string } = {}) =>
      shape([[x, y + e, z + h], [x + w, y + e, z + h], [x + w, y + e, z], [x, y + e, z]], { fill: front, ...p }) + shape([[x + w, y + e, z + h], [x + w, y, z + h], [x + w, y, z], [x + w, y + e, z]], { fill: side, ...p }) + shape([[x, y, z + h], [x + w, y, z + h], [x + w, y + e, z + h], [x, y + e, z + h]], { fill: top, ...p }),
    /** A word or two, lying on the ground along x (`ground`) or y (`across`), or on an upright face (`front`, `side`). `p` is where its line starts. */
    text: (words: string, p: Point, { on = "ground", size = 9.5, color = C.muted, opacity = 1 }: { on?: On; size?: number; color?: string; opacity?: number } = {}) => plane(p, ...(typeof on === "string" ? PLANES[on] : on), `<text font-size="${r(size)}" style="fill:${color}">${escape(words)}</text>`, opacity),
    /** A real logo, `size` wide and high, on a plane. */
    logo: ({ light, dark }: Logo, p: Point, size: number, on: On = "ground") => { const one = ({ box, body }: Art, cls: string) => { const q = `${name()}-`; return `<svg class="${cls}" width="${size}" height="${size}" viewBox="${box.join(" ")}">${body.replace(/\bid="/g, `id="${q}`).replace(/url\((&quot;|')?#/g, (_, t = "") => `url(${t}#${q}`).replace(/href="#/g, `href="#${q}`)}</svg>`; }; return plane(p, ...(typeof on === "string" ? PLANES[on] : on), dark ? one(dark, "il-dark") + one(light, "il-light") : one(light, "il-light")); },
    /** A colour that changes from one place to another, to use as `fill` or `stroke`. Put `defs` in the picture as well. */
    blend: (from: Point, to: Point, stops: [offset: number, color: string, opacity?: number][]) => { const q = name(), [a, b] = [at(from), at(to)]; return { defs: `<linearGradient id="${q}" gradientUnits="userSpaceOnUse" x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}">${stops.map(([o, c, v = 1]) => `<stop offset="${o}" style="stop-color:${c}" stop-opacity="${v}"/>`).join("")}</linearGradient>`, color: `url(#${q})` }; },
    /** Lets a picture dissolve along x or y: gone at `from`, there at `full`, still there at `until` and gone at `to`. */
    fade: (axis: "x" | "y", [from, full, until, to]: [number, number, number, number], inner: string) => { const q = name(), a = at(axis === "x" ? [from, 0] : [0, from]), l = (to - from) * scale, s = axis === "x" ? 1 : -1, o = (v: number) => r((v - from) / (to - from)); return `<linearGradient id="${q}g" gradientUnits="userSpaceOnUse" x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(a[0] + s * 0.433 * l)}" y2="${r(a[1] + 0.75 * l)}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${o(full)}" stop-color="#fff"/><stop offset="${o(until)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${q}" maskUnits="userSpaceOnUse" x="${-width}" y="${-height}" width="${3 * width}" height="${3 * height}"><rect x="${-width}" y="${-height}" width="${3 * width}" height="${3 * height}" fill="url(#${q}g)"/></mask><g mask="url(#${q})">${inner}</g>`; },
    /** What stands still, drawn once and used again in every frame. Not for `blend`, `fade` or `logo`. */
    keep: (key: string, make: () => string) => { let s = kept.get(key); if (s === undefined) kept.set(key, (s = make())); return s; },
    group: (opacity: number, inner: string) => (opacity <= 0.004 ? "" : opacity >= 0.996 ? inner : `<g opacity="${r(opacity)}">${inner}</g>`),
  };
}
const KEPT = new WeakMap<Illustration["draw"], Map<string, string>>();
/** The picture at one moment. */
export function frame(drawing: Illustration, t: number, id: string) { let kept = KEPT.get(drawing.draw); if (!kept) KEPT.set(drawing.draw, (kept = new Map())); return drawing.draw(t, makePen(drawing, id, kept)); }

// ---- the clock

/** Plays a drawing in its `<g>`: by the clock while it is in view, or by the scroll. Gives back what stops it. */
export function play(target: SVGGElement, drawing: Illustration, id: string, motion = drawing.motion) {
  const svg = target.ownerSVGElement;
  if (!svg || motion === "none") return () => {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, seen = false, t = drawing.still, last = 0;
  const [from, to] = drawing.scroll ?? [0, drawing.loop], show = () => { target.innerHTML = frame(drawing, t, id); };
  // a tall parent with data-il-story holds the drawing while its story is told
  const story = svg.closest("[data-il-story]"), scroller = (() => { for (let e = svg.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; })();
  const goal = () => {
    const box = (story ?? svg).getBoundingClientRect(), view = scroller?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight, height: innerHeight };
    return lerp(from, to, story ? clamp((view.top - box.top) / Math.max(1, box.height - view.height)) : clamp(((view.bottom - box.top) / (view.height + box.height) - 0.25) / 0.4));
  };
  const tick = (now: number) => {
    raf = 0;
    if (!seen || calm.matches) return;
    if (motion === "scroll") {
      // a wheel jumps: it follows a little behind
      const g = goal(), next = Math.abs(g - t) < 0.004 ? g : lerp(t, g, 0.2);
      if (next === t) return;
      t = next;
    } else { t += Math.min(0.1, last ? (now - last) / 1000 : 0); last = now; }
    show();
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const rest = () => { if (calm.matches) { t = drawing.still; show(); } else { if (motion === "scroll") { t = goal(); show(); } wake(); } };
  const eye = new IntersectionObserver(([e]) => { const first = !seen && e.isIntersecting; seen = e.isIntersecting; if (first) rest(); });
  eye.observe(svg); calm.addEventListener("change", rest);
  if (motion === "scroll") { addEventListener("scroll", wake, { capture: true, passive: true }); addEventListener("resize", wake); }
  return () => { cancelAnimationFrame(raf); eye.disconnect(); calm.removeEventListener("change", rest); removeEventListener("scroll", wake, { capture: true }); removeEventListener("resize", wake); };
}
